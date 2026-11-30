"""Publica dist/ en Netlify (https://xv-de-juanita.netlify.app). El link no cambia entre publicaciones.

Uso: python3 tools/build.py && node tools/portada.js && python3 tools/publicar.py
El token de Netlify lo agrega el proxy de la sesión en la nube; si se corre en otra máquina, poner NETLIFY_TOKEN.
"""
import io
import json
import os
import pathlib
import time
import urllib.request
import zipfile

SITE_ID = "be01e87f-b7ab-4adf-8819-6db572ccbc08"  # xv-de-juanita
DIST = pathlib.Path(__file__).resolve().parent.parent / "dist"
HEADERS = "/*\n  X-Robots-Tag: noindex, nofollow\n/index.html\n  Cache-Control: public, max-age=0, must-revalidate\n"
TOKEN = os.environ.get("NETLIFY_TOKEN", "proxy-injected")

buf = io.BytesIO()
with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
    for name in ("index.html", "portada.jpg"):  # el generador de links no se publica
        z.write(DIST / name, name)
    z.writestr("_headers", HEADERS)


def api(path, data=None, ctype=None):
    req = urllib.request.Request(f"https://api.netlify.com/api/v1/{path}", data=data,
                                 headers={"Authorization": f"Bearer {TOKEN}", **({"Content-Type": ctype} if ctype else {})})
    with urllib.request.urlopen(req) as r:
        return json.load(r)


d = api(f"sites/{SITE_ID}/deploys", buf.getvalue(), "application/zip")
for _ in range(30):
    d = api(f"deploys/{d['id']}")
    if d["state"] in ("ready", "error"):
        break
    time.sleep(3)
print(d["state"], d.get("ssl_url"), d.get("error_message") or "")
