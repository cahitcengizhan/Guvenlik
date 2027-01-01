// Kesik ve taşan metin denetimi (V3_2_DUZELTME.md § 5): 85 adımın her beat'i, konu haritası ve konuşmacı notları
// 1280×720, 1366×768, 1920×1080 ve 390×844'te taranır (scripts/text-scan.mjs). Bulunanlar dist/shots/text-scan.json'a yazılır.
// Sahnelerin kendi SVG metinlerinin birbirine binmesi de aranır (svg seçeneği).
// audit.mjs bunu çağırır; tek başına da çalışır: node scripts/text-audit.mjs [genişlikxyükseklik …]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { scanText } from './text-scan.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist'), SHOTS = path.join(DIST, 'shots');
const { STEPS } = await import(pathToFileURL(path.join(ROOT, 'src/js/deck/steps.js')).href);
export const SIZES = [[1280, 720], [1366, 768], [1920, 1080], [390, 844]];
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Öz sınama: tarayıcı bilinen hatalı örnekleri (ellipsis, taşma, yarım satır, üst üste metin) bulmalı; "0 sonuç" boş bir
// tarayıcıdan gelmesin.
async function selfTest(browser, base, report) {
  const p = await browser.newPage();
  await p.setViewport({ width: 1280, height: 720 });
  await p.goto(base + '#syn-tanim', { waitUntil: 'networkidle0' });
  await p.evaluate(() => {
    const d = document.createElement('div');
    d.innerHTML = `<p style="position:fixed;left:10px;top:200px;width:80px;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Öz sınama uzun cümle</p>
      <div style="position:fixed;left:10px;top:260px;width:120px;height:20px;overflow:hidden"><p style="margin:0">Öz sınama birinci ikinci üçüncü satır</p></div>
      <p style="position:fixed;left:300px;top:320px;margin:0">Öz sınama üst</p><p style="position:fixed;left:304px;top:323px;margin:0">Öz sınama alt</p>`;
    document.body.append(d);
  });
  const kinds = new Set((await p.evaluate(scanText)).filter(f => /Öz sınama/.test(f.t)).map(f => f.k));
  const want = ['ellipsis', 'taşma', 'kırpılma', 'çakışma'];
  report(want.every(k => kinds.has(k)), `tarayıcı öz sınaması: bilinen hatalı örneklerde ${want.filter(k => kinds.has(k)).join(', ') || 'hiçbiri'} bulundu (beklenen ${want.join(', ')})`);
  await p.close();
}

export async function textAudit({ browser, base, report, sizes = SIZES }) {
  const found = [];
  await selfTest(browser, base, report);
  for (const [w, h] of sizes) {
    const p = await browser.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.setViewport({ width: w, height: h, hasTouch: w < 760, isMobile: w < 760 });
    await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await p.goto(base + '#acilis', { waitUntil: 'networkidle0' });
    const at = [];
    const scan = async where => { for (const f of await p.evaluate(scanText, { svg: true })) at.push({ size: `${w}×${h}`, where, ...f }); };
    let n = 0;
    for (const s of STEPS) {
      await p.evaluate(x => { location.hash = x; }, '#' + s.id);
      await p.waitForFunction(x => location.hash === x, {}, '#' + s.id);
      await sleep(s.type === 'lab' ? 700 : 300);
      await scan(s.id); n++;
      for (let b = 1; b <= (s.beats || 0); b++) { await p.keyboard.press('ArrowRight'); await sleep(140); await scan(`${s.id} b${b}`); n++; }
    }
    // Konu haritası ve konuşmacı notları.
    await p.evaluate(() => { location.hash = '#syn-saldiri'; }); await sleep(400);
    await p.keyboard.press('Escape'); await sleep(400); await scan('konu haritası'); await p.keyboard.press('Escape'); await sleep(200);
    await p.keyboard.press('n'); await sleep(300); await scan('konuşmacı notları'); await p.keyboard.press('n'); await sleep(200);
    n += 2;
    // Aynı öğe birden çok beat'te çıkarsa bir kez sayılır.
    const uniq = new Map();
    for (const f of at) { const k = f.k + f.el + f.t; if (!uniq.has(k)) uniq.set(k, f); }
    const list = [...uniq.values()];
    found.push(...list);
    report(!list.length && !errs.length, `${w}×${h} · kesik/taşan metin taraması: ${n} görünüm, ${list.length} sonuç${list.length ? ' · ' + list.slice(0, 4).map(f => `${f.where} ${f.k} ${f.el} “${f.t.slice(0, 40)}”`).join(' | ') : ''}${errs.length ? ' · hata ' + errs[0] : ''}`);
    await p.close();
  }
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.writeFileSync(path.join(SHOTS, 'text-scan.json'), JSON.stringify(found, null, 1));
  return found;
}

// Tek başına çalıştırma.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/favicon.ico') { res.writeHead(204); return res.end(); }
    const f = path.join(DIST, u.endsWith('/') ? u + 'index.html' : u);
    if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  }).listen(0);
  const sizes = process.argv.slice(2).map(a => a.split('x').map(Number)).filter(a => a.length === 2);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
  let fail = 0;
  await textAudit({ browser, base: `http://localhost:${server.address().port}/multi/`, report: (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'} ${msg}`); }, sizes: sizes.length ? sizes : SIZES });
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
}
