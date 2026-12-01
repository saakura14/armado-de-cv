// Graba un video de la invitación recorriéndose sola (para mostrar o compartir).
// Uso: node tools/grabar.js dist/index.html carpeta-salida   (guarda cuadros JPG + frames.txt para ffmpeg)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const [file, out] = process.argv.slice(2);
  // la ventana real a 2x hace que el screencast salga en 810x1440 (con emulación de viewport sale a 1x)
  const b = await chromium.launch({ args: ['--force-device-scale-factor=2', '--window-size=405,720'] });
  const ctx = await b.newContext({ viewport: null });
  const p = await ctx.newPage();
  fs.mkdirSync(out, { recursive: true });
  const cdp = await ctx.newCDPSession(p), frames = [];
  cdp.on('Page.screencastFrame', f => {
    const name = `f${String(frames.length).padStart(5, '0')}.jpg`;
    fs.writeFileSync(path.join(out, name), Buffer.from(f.data, 'base64'));
    frames.push([name, f.metadata.timestamp]);
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await p.goto('file://' + path.resolve(file));
  const wait = ms => p.waitForTimeout(ms);
  const glide = (y, ms) => p.evaluate(([y, ms]) => new Promise(res => {
    const s = scrollY, d = y - s, t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, s + d * e); k < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  }), [y, ms]);
  const top = sel => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top + scrollY; }, sel);
  const center = async sel => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top + scrollY + r.height / 2 - innerHeight / 2; }, sel);

  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 810, maxHeight: 1440 });
  await wait(4200);
  await glide(await top('.count') - 300, 2200); await wait(1600);
  await glide(await center('.quote'), 1800); await wait(1500);
  for (const i of [0, 1, 2]) { await glide(await center(`.card:nth-of-type(${i + 1})`), 1700); await wait(1700); }
  await glide(await center('#compare') + 40, 1800); await wait(3400);
  const c = await (await p.$('#compare')).boundingBox();
  const drag = async (from, to, steps) => { for (let k = 0; k <= steps; k++) { const v = from + (to - from) * k / steps; await p.evaluate(v => { const r = document.querySelector('#compare input'); r.value = v; r.dispatchEvent(new Event('input')); }, v); await wait(16); } };
  await drag(50, 92, 45); await wait(700); await drag(92, 8, 80); await wait(700); await drag(8, 50, 40); await wait(600);
  await glide(await center('#polaroid'), 1700); await wait(900);
  await p.click('#polaroid'); await wait(2400); await p.click('#polaroid'); await wait(1000);
  await glide(await center('.slides'), 1700); await wait(1000);
  for (const i of [1, 2, 0]) { await p.evaluate(i => { const s = document.querySelector('#slides'); s.scrollTo({ left: s.children[i].offsetLeft - 28, behavior: 'smooth' }); }, i); await wait(1500); }
  await glide(await center('#ticket') - 110, 1700); await wait(600);
  await p.click('#askInput'); await p.type('#askInput', 'Martina López', { delay: 110 }); await wait(500);
  await p.click('#askName button'); await wait(1300);
  const t = await (await p.$('#ticket')).boundingBox();
  for (let y = t.y + 18; y < t.y + t.height; y += 26) {
    await p.mouse.move(t.x + 12, y); await p.mouse.down();
    await p.mouse.move(t.x + t.width - 12, y + 8, { steps: 6 }); await p.mouse.up();
  }
  await wait(2600);
  await glide(await center('.gift'), 1600); await wait(900);
  await p.click('#giftBtn'); await wait(400); await glide(await center('#alias'), 900); await wait(2200);
  await glide(await top('#rsvp') - 20, 1800); await wait(500);
  await p.type('[name=nombre]', 'Ana', { delay: 90 }); await p.type('[name=apellido]', 'Gómez', { delay: 90 });
  await p.click('[data-q="1"]'); await wait(300); await p.click('[data-q="1"]');
  await glide(await center('#form button[type=submit]') - 120, 1200);
  await p.type('[name=cancion]', 'Tusa', { delay: 90 }); await wait(1500);
  await glide(await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), 2200); await wait(3600);
  await cdp.send('Page.stopScreencast');
  const end = frames[frames.length - 1][1] + 0.5;
  const lines = frames.map(([n, ts], i) => `file '${n}'\nduration ${((frames[i + 1]?.[1] ?? end) - ts).toFixed(4)}`);
  fs.writeFileSync(path.join(out, 'frames.txt'), lines.join('\n') + `\nfile '${frames[frames.length - 1][0]}'\n`);
  console.log(frames.length, 'cuadros,', (end - frames[0][1]).toFixed(1), 's');
  await b.close();
})();
