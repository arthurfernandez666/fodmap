"""Convertit un fichier Markdown simple en HTML mis en page, puis en PDF
avec Google Chrome en mode headless (aucune dépendance Python externe).

Usage : python3 tools/md_to_pdf.py docs/DOCUMENTATION.md
        -> docs/DOCUMENTATION.html (intermédiaire) et docs/DOCUMENTATION.pdf

Markdown géré : titres, paragraphes, listes (imbriquées, numérotées),
tableaux, blocs de code, citations, lignes horizontales, gras, italique,
code en ligne, liens et URL nues.
"""
import html
import os
import re
import subprocess
import sys

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

CSS = """
@page { size: A4; margin: 18mm 16mm 18mm 16mm; }
* { box-sizing: border-box; }
body { font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; font-size: 10.5pt;
       line-height: 1.5; color: #1b1f1c; margin: 0; }
h1 { font-size: 22pt; margin: 0 0 6pt; color: #2f6f4f; }
h2 { font-size: 15pt; margin: 22pt 0 8pt; padding-bottom: 4pt; border-bottom: 2px solid #2f6f4f;
     color: #2f6f4f; break-after: avoid; }
h3 { font-size: 12pt; margin: 16pt 0 6pt; break-after: avoid; }
h4 { font-size: 10.5pt; margin: 12pt 0 4pt; break-after: avoid; }
p { margin: 0 0 8pt; }
ul, ol { margin: 0 0 8pt; padding-left: 20pt; }
li { margin: 2pt 0; }
li > ul, li > ol { margin: 2pt 0; }
a { color: #2f6f4f; text-decoration: none; word-break: break-word; }
hr { border: 0; border-top: 1px solid #dde1db; margin: 16pt 0; }
code { font-family: Menlo, Consolas, monospace; font-size: 9pt; background: #eef0ec;
       padding: 1pt 4pt; border-radius: 3pt; }
pre { background: #eef0ec; padding: 8pt 10pt; border-radius: 6pt; overflow: hidden;
      white-space: pre-wrap; break-inside: avoid; margin: 0 0 10pt; }
pre code { background: none; padding: 0; font-size: 8.5pt; }
blockquote { margin: 0 0 10pt; padding: 8pt 12pt; border-left: 4px solid #e08a00;
             background: #fdf6e8; border-radius: 0 6pt 6pt 0; }
blockquote p { margin: 0; }
table { width: 100%; border-collapse: collapse; margin: 0 0 12pt; font-size: 9.5pt; break-inside: auto; }
tr { break-inside: avoid; }
th, td { border: 1px solid #dde1db; padding: 5pt 7pt; text-align: left; vertical-align: top; }
th { background: #e3f4ea; }
td:last-child:not(:first-child) { }
"""


def inline(text):
    codes = []

    def keep_code(m):
        codes.append(html.escape(m.group(1)))
        return "\x00%d\x00" % (len(codes) - 1)

    text = re.sub(r"`([^`]+)`", keep_code, text)
    text = html.escape(text, quote=False)
    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: '<a href="%s">%s</a>' % (m.group(2), m.group(1)), text)
    text = re.sub(r'(?<!href=")(?<!">)(https?://[^\s<)]+[^\s<).,;:])', r'<a href="\1">\1</a>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    text = re.sub(r"\x00(\d+)\x00", lambda m: "<code>%s</code>" % codes[int(m.group(1))], text)
    return text


LIST_RE = re.compile(r"^(\s*)([-*]|\d+\.)\s+(.*)$")


def convert(md):
    lines = md.split("\n")
    out = []
    stack = []  # [(indent, tag)]
    para = []
    i = 0

    def flush_para():
        if para:
            out.append("<p>%s</p>" % inline(" ".join(para)))
            del para[:]

    def close_lists(to_indent=-1):
        while stack and stack[-1][0] > to_indent:
            out.append("</li></%s>" % stack.pop()[1])

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        # bloc de code (éventuellement indenté dans une liste)
        if stripped.startswith("```"):
            flush_para()
            ind = len(line) - len(line.lstrip())
            if not stack or ind == 0:
                close_lists()
            buf = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                buf.append(lines[i][ind:] if lines[i][:ind].strip() == "" else lines[i])
                i += 1
            out.append("<pre><code>%s</code></pre>" % html.escape("\n".join(buf)))
            i += 1
            continue

        if not stripped:
            flush_para()
            # une ligne vide ne ferme la liste que si la suite n'est pas indentée / une liste
            j = i + 1
            while j < len(lines) and not lines[j].strip():
                j += 1
            nxt = lines[j] if j < len(lines) else ""
            if stack and not (LIST_RE.match(nxt) or nxt.startswith("   ")):
                close_lists()
            i += 1
            continue

        m = LIST_RE.match(line)
        if m:
            flush_para()
            ind = len(m.group(1))
            tag = "ol" if m.group(2)[0].isdigit() else "ul"
            if stack and ind > stack[-1][0]:
                start = ' start="%s"' % m.group(2)[:-1] if tag == "ol" and m.group(2) != "1." else ""
                out.append("<%s%s><li>" % (tag, start))
                stack.append((ind, tag))
            else:
                close_lists(ind)
                if stack and stack[-1][0] == ind and stack[-1][1] == tag:
                    out.append("</li><li>")
                else:
                    close_lists(ind - 1)
                    start = ' start="%s"' % m.group(2)[:-1] if tag == "ol" and m.group(2) != "1." else ""
                    out.append("<%s%s><li>" % (tag, start))
                    stack.append((ind, tag))
            out.append(inline(m.group(3)))
            i += 1
            continue

        if stack and line.startswith("   "):
            out.append(" " + inline(stripped))
            i += 1
            continue

        close_lists()

        if stripped == "---":
            flush_para()
            out.append("<hr>")
        elif stripped.startswith("#"):
            flush_para()
            level = len(stripped) - len(stripped.lstrip("#"))
            out.append("<h%d>%s</h%d>" % (level, inline(stripped[level:].strip()), level))
        elif stripped.startswith(">"):
            flush_para()
            buf = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                buf.append(lines[i].strip()[1:].strip())
                i += 1
            out.append("<blockquote><p>%s</p></blockquote>" % inline(" ".join(buf)))
            continue
        elif stripped.startswith("|"):
            flush_para()
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            head, body = rows[0], [r for r in rows[1:] if not all(re.match(r"^:?-+:?$", c) for c in r)]
            t = ["<table><thead><tr>%s</tr></thead><tbody>" % "".join("<th>%s</th>" % inline(c) for c in head)]
            for r in body:
                t.append("<tr>%s</tr>" % "".join("<td>%s</td>" % inline(c) for c in r))
            t.append("</tbody></table>")
            out.append("".join(t))
            continue
        else:
            # ligne terminée par deux espaces ou ligne « **Clé :** valeur » : saut de ligne
            if para and (para[-1].endswith("  ") or stripped.startswith("**")):
                out.append("<p>%s</p>" % inline(" ".join(para)))
                del para[:]
            para.append(stripped)
        i += 1

    flush_para()
    close_lists()
    return "\n".join(out)


def main(src):
    with open(src, encoding="utf-8") as fh:
        md = fh.read()
    title = re.search(r"^# (.+)$", md, re.M)
    body = convert(md)
    page = ("<!DOCTYPE html><html lang=\"fr\"><head><meta charset=\"utf-8\"><title>%s</title>"
            "<style>%s</style></head><body>%s</body></html>") % (
        html.escape(title.group(1) if title else "Documentation"), CSS, body)
    base = os.path.splitext(src)[0]
    html_path, pdf_path = base + ".html", base + ".pdf"
    with open(html_path, "w", encoding="utf-8") as fh:
        fh.write(page)
    subprocess.check_call([CHROME, "--headless", "--disable-gpu", "--no-pdf-header-footer",
                           "--print-to-pdf=" + os.path.abspath(pdf_path),
                           "file://" + os.path.abspath(html_path)],
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(pdf_path)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "docs/DOCUMENTATION.md")
