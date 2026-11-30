// Arma la imagen de vista previa del link (la que muestra WhatsApp): dist/portada.jpg, 1200x630.
// Uso: node tools/portada.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const root = path.resolve(__dirname, '..');
  const foto = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(root, 'src/img/hero.jpg')).toString('base64');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<!doctype html><html><head>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,400&family=Jost:wght@400&family=Pinyon+Script&display=swap" rel="stylesheet">
  <style>
    *{margin:0;box-sizing:border-box}
    body{width:1200px;height:630px;display:grid;grid-template-columns:520px 1fr;background:#2e1d17;overflow:hidden}
    .ph{background:url('${foto}') 50% 14%/cover}
    .tx{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#f7f0e7;position:relative}
    .tx::before{content:"";position:absolute;inset:28px;border:1px solid rgba(201,160,103,.5);border-radius:6px}
    .xv{font:500 34px 'Cormorant Garamond';letter-spacing:.55em;text-indent:.55em}
    .n{font:400 150px/1.15 'Pinyon Script';padding:0 .35em;background:linear-gradient(115deg,#9c7440,#e8cf9f 35%,#c9a067 55%,#f3e2bf 75%,#9c7440);-webkit-background-clip:text;color:transparent}
    .d{font:italic 400 38px 'Cormorant Garamond';color:#e8cf9f}
    .l{margin-top:18px;font:400 17px Jost;letter-spacing:.32em;text-transform:uppercase;color:#d9c3a8}
  </style></head><body><div class="ph"></div><div class="tx"><p class="xv">MIS XV</p><p class="n">Juanita</p><p class="d">20 · 12 · 2026</p><p class="l">Te espero</p></div></body></html>`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(root, 'dist', 'portada.jpg'), type: 'jpeg', quality: 88 });
  await b.close();
})();
