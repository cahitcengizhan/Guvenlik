// Açılış küresi testi (Aşama 6): WebGL açıkken three.js küresi (nokta sayısı, kare hızı), WebGL kapalıyken ve hareketi
// azalt açıkken 2D harita; açılıştan çıkınca kürenin temizlendiği; konsol hatası. Kullanım: node scripts/globe-test.mjs
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist'), SHOTS = path.join(DIST, 'shots');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
const CSP = fs.readFileSync(path.join(DIST, 'multi/_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)[1].trim();
const server = http.createServer((req, res) => {
  if (req.url === '/favicon.ico') { res.writeHead(204); return res.end(); }
  const f = path.join(DIST, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'content-security-policy': CSP });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const BASE = `http://localhost:${server.address().port}/multi/`;
let fail = 0;
const report = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'} ${msg}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fpsOf = p => p.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); }; requestAnimationFrame(f); }));

for (const [name, args, rm] of [['WebGL açık', ['--ignore-gpu-blocklist'], false], ['WebGL kapalı', ['--disable-webgl', '--disable-3d-apis'], false], ['Hareketi azalt', [], true]]) {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: true, args });
  const p = await b.newPage();
  const errs = [];
  p.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) errs.push(m.text()); });
  p.on('pageerror', e => errs.push(e.message));
  await p.setViewport({ width: 1280, height: 720 });
  if (rm) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(BASE + '#acilis', { waitUntil: 'networkidle0' });
  await p.keyboard.press('ArrowRight');
  await sleep(2500);
  const g = await p.evaluate(() => { const e = document.querySelector('.step--intro'); return { mode: e?.dataset.globe || '', n: +(e?.dataset.points || 0), canvas: !!document.querySelector('.globe-host canvas'), svg: !!document.querySelector('.globe-host svg') }; });
  const fps = await fpsOf(p);
  await p.screenshot({ path: path.join(SHOTS, `globe-${name.replace(/\s+/g, '-')}.png`) });
  if (name === 'WebGL açık') report(g.mode === '3d' && g.canvas && g.n >= 9000 && g.n <= 12500 && fps >= 45, `${name} · three.js küresi, ${g.n} nokta, ${fps.toFixed(0)} kare/sn`);
  else report(g.mode === '2d' && g.svg && !g.canvas, `${name} · 2D harita (${g.mode}), ${g.n} nokta`);
  // Beat 3: küre küçülüp sola kayar, üç alt bölüm gelir; sonra açılıştan çıkınca küre temizlenir.
  await p.keyboard.press('ArrowRight'); await sleep(1500); await p.keyboard.press('ArrowRight'); await sleep(1500);
  const parts = await p.evaluate(() => document.querySelector('.step--intro')?.classList.contains('is-parts'));
  await p.keyboard.press('ArrowRight'); await sleep(900);
  const gone = await p.evaluate(() => !document.querySelector('.globe-host'));
  report(parts && gone, `${name} · 3. beat'te küre kenara kayıyor; açılıştan çıkınca temizleniyor`);
  report(!errs.length, `${name} · konsol ${errs.length ? errs.slice(0, 2).join(' | ') : 'temiz'}`);
  await b.close();
}
server.close();
console.log(fail ? `\n${fail} madde kaldı` : '\nHepsi geçti');
process.exit(fail ? 1 : 0);
