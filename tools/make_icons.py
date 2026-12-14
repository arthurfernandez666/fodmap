"""Génère les icônes PNG de l'appli (aucune dépendance externe).

Usage : python3 tools/make_icons.py
Dessin : fond vert, feu tricolore vertical (rouge / orange / vert).
Le contenu tient dans la « zone sûre » des icônes maskable (80 % central).
"""
import os
import struct
import zlib

BG = (47, 111, 79)
BODY = (27, 31, 28)
LIGHTS = [(214, 56, 58), (224, 138, 0), (31, 157, 85)]


def clamp(x):
    return 0.0 if x < 0 else 1.0 if x > 1 else x


def rrect_sdf(px, py, cx, cy, hw, hh, r):
    qx = abs(px - cx) - hw + r
    qy = abs(py - cy) - hh + r
    ox, oy = max(qx, 0), max(qy, 0)
    return (ox * ox + oy * oy) ** 0.5 + min(max(qx, qy), 0) - r


def mix(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def render(size):
    s = size / 512.0
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            px, py = x + 0.5, y + 0.5
            col = BG
            # corps du feu
            d = rrect_sdf(px, py, 256 * s, 256 * s, 82 * s, 160 * s, 46 * s)
            col = mix(col, BODY, clamp(0.5 - d))
            for i, lc in enumerate(LIGHTS):
                cy = (156 + i * 100) * s
                dd = ((px - 256 * s) ** 2 + (py - cy) ** 2) ** 0.5 - 36 * s
                col = mix(col, lc, clamp(0.5 - dd))
            row += bytes(int(round(c)) for c in col)
        rows.append(bytes(row))
    raw = b"".join(rows)

    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    return (b"\x89PNG\r\n\x1a\n"
            + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 9))
            + chunk(b"IEND", b""))


if __name__ == "__main__":
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "icons")
    os.makedirs(out, exist_ok=True)
    for name, size in [("icon-192.png", 192), ("icon-512.png", 512), ("apple-touch-icon.png", 180)]:
        with open(os.path.join(out, name), "wb") as fh:
            fh.write(render(size))
        print("écrit", name)
