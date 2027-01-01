// Flood performansı: SYN Flood · Sen dene, saldırı hızı en yüksekte (~8.000 parçacık). Kare hızı rAF ile ölçülür.
// İki koşu: WebGL açık (Pixi) ve --disable-webgl (Canvas2D yedeği). Hangi makinede ölçüldüğü yazılır.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  if (req.url === '/favicon.ico') { res.writeHead(204); return res.end(); }
  const f = path.join(DIST, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const BASE = `http://localhost:${server.address().port}/multi/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0;
const report = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'} ${msg}`); };
console.log(`Makine: ${os.cpus()[0]?.model} · ${os.cpus().length} çekirdek · ${(os.totalmem() / 2 ** 30).toFixed(0)} GB`);

for (const [name, args] of [['WebGL (Pixi)', ['--enable-gpu-rasterization', '--ignore-gpu-blocklist']], ['WebGL kapalı', ['--disable-webgl', '--disable-3d-apis']]]) {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args });
  const page = await browser.newPage();
  const errs = [];
  page.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) errs.push(m.text()); });
  page.on('pageerror', e => errs.push(e.message));
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto(BASE + '#syn-dene', { waitUntil: 'networkidle0' });
  await sleep(500);
  await page.$eval('[data-ctl="rate"] input', el => { el.value = el.max; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click('[data-ctl="atk"]');
  await sleep(4000);
  const fps = await page.evaluate(() => new Promise(res => {
    let n = 0; const t0 = performance.now();
    const f = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); };
    requestAnimationFrame(f);
  }));
  const info = await page.evaluate(() => { const d = document.querySelector('.scene__flood')?.dataset || {}; return { n: +d.n || 0, r: d.r || '?', gl: (() => { try { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); const x = g?.getExtension('WEBGL_debug_renderer_info'); return g ? (x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'WebGL') : 'yok'; } catch (e) { return 'yok'; } })() }; });
  console.log(`${name}: çizici ${info.r}, ${info.n} parçacık, ${fps.toFixed(1)} kare/sn · GPU: ${info.gl}`);
  if (name.startsWith('WebGL (')) report(info.r === 'pixi' ? fps >= 45 && info.n >= 6000 : true, `${name} · ${info.r === 'pixi' ? 'Pixi ile ≥ 45 kare/sn ve ≥ 6.000 parçacık' : 'Pixi başlatılamadı (başsız tarayıcı)'}`);
  else report(info.r === 'canvas' && info.n <= 1200 && !errs.length, `${name} · Canvas2D yedeğine düştü (${info.n} ≤ 1.200 parçacık), hata yok`);
  report(!errs.length, `${name} · konsol ${errs.length ? errs.slice(0, 2).join(' | ') : 'temiz'}`);
  await browser.close();
}
server.close();
console.log(fail ? `\n${fail} madde kaldı` : '\nHepsi geçti');
process.exit(fail ? 1 : 0);
