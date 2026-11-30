"""Arma la invitación en un solo archivo (fotos y música incluidas).

Uso: python3 tools/build.py   ->  dist/index.html y dist/generador.html
"""
import base64
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
OUT = ROOT / "dist" / "index.html"
MIME = {".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp3": "audio/mpeg"}

html = (SRC / "index.html").read_text(encoding="utf-8")
cache = {}

def inline(match):
    attr, path = match.group(1), match.group(2)
    if path not in cache:
        f = SRC / path
        cache[path] = f"data:{MIME[f.suffix]};base64," + base64.b64encode(f.read_bytes()).decode()
    return f'{attr}="{cache[path]}"'

html = re.sub(r'(src)="((?:img/[^"]+)|musica\.mp3)"', inline, html)
OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html, encoding="utf-8")
print(f"{OUT}  {OUT.stat().st_size / 1024:.0f} KB")
(OUT.parent / "generador.html").write_text((SRC / "generador.html").read_text(encoding="utf-8"), encoding="utf-8")
