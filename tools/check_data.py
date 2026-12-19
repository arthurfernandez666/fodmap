"""Vérifie les fichiers data/niveau-*.txt : format, catégories, sous-groupes,
doublons et alternatives introuvables.

Usage : python3 tools/check_data.py
"""
import os
import re
import sys
import unicodedata

CATS = {"legumes", "fruits", "feculents", "proteines", "laitiers",
        "legumineuses", "condiments", "sucres", "boissons", "plats"}
GROUPS = {"fru", "gos", "lac", "fx", "sor", "man"}
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")


def norm(s):
    s = s.lower().replace("œ", "oe").replace("æ", "ae")
    s = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def main():
    errors, foods = [], []
    for level in (1, 2, 3):
        path = os.path.join(DATA, "niveau-%d.txt" % level)
        cat = "legumes"
        with open(path, encoding="utf-8") as fh:
            for n, line in enumerate(fh, 1):
                t = line.strip()
                where = "niveau-%d.txt:%d" % (level, n)
                if not t or t.startswith("#"):
                    continue
                if t.startswith("@"):
                    cat = t[1:].strip()
                    if cat not in CATS:
                        errors.append("%s catégorie inconnue « %s »" % (where, cat))
                    continue
                f = [x.strip() for x in t.split("|")]
                if len(f) < 3:
                    errors.append("%s ligne incomplète" % where)
                    continue
                alts = []
                for x in f[3:]:
                    if x.startswith("alt:"):
                        alts = [a.strip() for a in re.split(r",(?![^()]*\))", x[4:]) if a.strip()]
                    if x.startswith("régime:") and x[7:].strip() not in ("omnivore", "piscivore", "végétarien"):
                        errors.append("%s régime inconnu « %s »" % (where, x[7:].strip()))
                for p in f[2].split(";"):
                    p = p.strip()
                    if "=" not in p:
                        errors.append("%s portion sans « = » : %s" % (where, p))
                        continue
                    spec = p.rsplit("=", 1)[1].split(":")
                    if spec[0] not in ("v", "o", "r"):
                        errors.append("%s feu inconnu « %s »" % (where, spec[0]))
                    if len(spec) > 1:
                        for g in spec[1].split(","):
                            if g.strip() not in GROUPS:
                                errors.append("%s sous-groupe inconnu « %s »" % (where, g))
                    if spec[0] != "v" and len(spec) == 1:
                        errors.append("%s portion non verte sans sous-groupe : %s" % (where, p))
                foods.append((f[0], level, alts, where))

    names = {}
    for name, level, _, where in foods:
        k = norm(name)
        if k in names:
            errors.append("%s doublon de « %s » (%s)" % (where, name, names[k]))
        names[k] = where
    for name, level, alts, where in foods:
        for a in alts:
            k = norm(a)
            if k not in names and not any(n.startswith(k) for n in names):
                errors.append("%s alternative introuvable « %s »" % (where, a))

    n_recipes = check_recipes(names, errors)
    check_versions(errors)

    counts = [sum(1 for f in foods if f[1] <= lv) for lv in (1, 2, 3)]
    print("Essentiel : %d · Courant : %d · Complet : %d · Recettes : %d" % (tuple(counts) + (n_recipes,)))
    for e in errors:
        print("  ✗", e)
    print("OK" if not errors else "%d problème(s)" % len(errors))
    return 1 if errors else 0


def check_versions(errors):
    """index.html (?v=N) et service-worker.js (fodmap-vN) doivent porter le même numéro."""
    root = os.path.dirname(DATA)
    html = open(os.path.join(root, "index.html"), encoding="utf-8").read()
    sw = open(os.path.join(root, "service-worker.js"), encoding="utf-8").read()
    m = re.search(r"VERSION = 'fodmap-v(\d+)'", sw)
    found = set(re.findall(r"(?:app\.js|styles\.css|\.txt)\?v=(\d+)", html + sw))
    if not m or found != {m.group(1)}:
        errors.append("versions désassorties : service worker %s, fichiers ?v=%s"
                      % (m.group(1) if m else "?", ", ".join(sorted(found)) or "?"))


RECIPE_TYPES = {"petit-dejeuner", "plat", "entree", "dessert", "en-cas", "base"}


def check_recipes(names, errors):
    """Vérifie data/recettes.txt : champs obligatoires, types et ingrédients connus."""
    path = os.path.join(DATA, "recettes.txt")
    if not os.path.exists(path):
        return 0
    recipes, cur = [], None
    with open(path, encoding="utf-8") as fh:
        for n, line in enumerate(fh, 1):
            t = line.strip()
            where = "recettes.txt:%d" % n
            if not t or (t.startswith("#") and not t.startswith("## ")):
                continue
            if t.startswith("## "):
                cur = {"title": t[3:].strip(), "where": where, "meta": {}, "ing": 0, "steps": 0}
                recipes.append(cur)
            elif cur is None:
                errors.append("%s ligne hors recette" % where)
            elif t.startswith("- "):
                parts = [x.strip() for x in t[2:].split("|")]
                if len(parts) < 2:
                    errors.append("%s ingrédient mal formé : %s" % (where, t))
                elif norm(parts[1]) not in names:
                    errors.append("%s ingrédient inconnu « %s »" % (where, parts[1]))
                cur["ing"] += 1
            elif re.match(r"^\d+\.\s", t):
                cur["steps"] += 1
            elif ":" in t:
                k, v = t.split(":", 1)
                cur["meta"][k.strip()] = v.strip()
            else:
                errors.append("%s ligne non reconnue : %s" % (where, t))
    for r in recipes:
        for k in ("emoji", "type", "temps", "portions"):
            if k not in r["meta"]:
                errors.append("%s « %s » : champ « %s » manquant" % (r["where"], r["title"], k))
        if r["meta"].get("type") and r["meta"]["type"] not in RECIPE_TYPES:
            errors.append("%s « %s » : type inconnu « %s »" % (r["where"], r["title"], r["meta"]["type"]))
        if not r["ing"] or not r["steps"]:
            errors.append("%s « %s » : ingrédients ou étapes manquants" % (r["where"], r["title"]))
    return len(recipes)


if __name__ == "__main__":
    sys.exit(main())
