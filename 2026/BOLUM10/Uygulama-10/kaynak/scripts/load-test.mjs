// Açılış hızı testi (V3_4_HIZ.md § 3). dist/multi, Cloudflare'i taklit eden küçük bir Node sunucusuyla sunulur: gzip/brotli
// sıkıştırma, ETag + 304 ve _headers'taki Cache-Control kuralları (kural yoksa Cloudflare Pages gibi "max-age=0,
// must-revalidate"). Chrome boş önbellekle ve kısıtlı ağla (1,6 Mbps, 150 ms) açılır; üç kez ölçülüp ortanca yazılır.
// Ardından aynı bağlamda ikinci (önbellekli) açılış ölçülür. Sonuçlar dist/load-results.json'a etiketle eklenir.
// Kullanım: node scripts/load-test.mjs [--label önce|sonra] [--dir dist/multi]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const LABEL = arg('--label', 'sonra'), DIR = path.resolve(ROOT, arg('--dir', 'dist/multi'));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const NET = { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.75e6 / 8 };
const RUNS = 3, TIMEOUT = 30000;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// _headers: "/yol*" satırı + girintili "Ad: değer" satırları.
const rules = [];
{
  let cur = null;
  for (const l of (fs.existsSync(path.join(DIR, '_headers')) ? fs.readFileSync(path.join(DIR, '_headers'), 'utf8') : '').split('\n')) {
    if (/^\S/.test(l)) rules.push(cur = { pat: new RegExp('^' + l.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'), h: {} });
    else if (cur && l.includes(':')) { const [k, ...v] = l.trim().split(':'); cur.h[k.trim().toLowerCase()] = v.join(':').trim(); }
  }
}
const cache = new Map();
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]), rel = u === '/' ? '/index.html' : u;
  const f = path.join(DIR, rel);
  if (!f.startsWith(DIR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  let e = cache.get(f);
  if (!e) { const b = fs.readFileSync(f); e = { b, tag: '"' + crypto.createHash('sha1').update(b).digest('hex').slice(0, 16) + '"', br: zlib.brotliCompressSync(b), gz: zlib.gzipSync(b, { level: 9 }) }; cache.set(f, e); }
  const h = { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', etag: e.tag, 'cache-control': 'public, max-age=0, must-revalidate', vary: 'accept-encoding' };
  for (const r of rules) if (r.pat.test(rel)) for (const [k, v] of Object.entries(r.h)) if (k === 'cache-control') h[k] = v;
  if (req.headers['if-none-match'] === e.tag) { res.writeHead(304, h); return res.end(); }
  const ae = req.headers['accept-encoding'] || '', packable = !/\.(jpg|png|woff2)$/.test(f);
  let body = e.b;
  if (packable && /\bbr\b/.test(ae)) { body = e.br; h['content-encoding'] = 'br'; } else if (packable && /gzip/.test(ae)) { body = e.gz; h['content-encoding'] = 'gzip'; }
  h['content-length'] = body.length;
  res.writeHead(200, h); res.end(body);
}).listen(0);
const BASE = `http://127.0.0.1:${server.address().port}/`;

// Sayfada: başlık, ad kutusu ve küre ilk görüldüğü an (performance.now, gezinme başından ms).
const PROBE = () => {
  const t = window.__lt = {};
  const vis = e => !!e && e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true });
  const tick = () => {
    const now = performance.now();
    if (t.title == null) { const h = document.querySelector('#stage h1'); if (vis(h) && /Siber Saldırılar/.test(h.textContent)) t.title = now; }
    if (t.name == null) { const i = document.querySelector('#stage #nb-name, #stage .namebox__saved'); if (vis(i) && !i.closest('[data-skeleton]')) t.name = now; }
    if (t.globe == null && document.querySelector('#stage .step--intro[data-globe]')) t.globe = now;
    if (t.title == null || t.name == null || t.globe == null) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  new MutationObserver(tick).observe(document, { childList: true, subtree: true, attributes: true });
};

async function measure(page, cdp, warm = false) {
  const reqs = [];
  let bytes = 0;
  const onResp = e => reqs.push(e.response.url);
  const onDone = e => { bytes += e.encodedDataLength; };
  cdp.on('Network.responseReceived', onResp); cdp.on('Network.loadingFinished', onDone);
  const t0 = Date.now();
  // İkinci açılış gerçek bir yenilemedir (aynı adrese goto aynı belgede kalır, sayfa yenilenmez).
  if (warm) await page.reload({ waitUntil: 'domcontentloaded', timeout: TIMEOUT });
  else await page.goto(BASE + '#acilis', { waitUntil: 'domcontentloaded', timeout: TIMEOUT });
  await page.waitForFunction(() => window.__lt && window.__lt.name != null && window.__lt.globe != null, { timeout: TIMEOUT, polling: 50 }).catch(() => {});
  await sleep(300);
  const t = await page.evaluate(() => ({ ...window.__lt, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null }));
  // Başlık en erken ilk çizimde (FCP) görünür: DOM'a girdiği an ile ilk çizimin büyüğü.
  if (t.title != null && t.fcp != null) t.title = Math.max(t.title, t.fcp);
  cdp.off('Network.responseReceived', onResp); cdp.off('Network.loadingFinished', onDone);
  return { ...t, bytes, wall: Date.now() - t0, gfonts: reqs.filter(u => /fonts\.(googleapis|gstatic)\.com/.test(u)).length, pixi: reqs.some(u => /pixi/i.test(u)), reqs: reqs.length };
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const cold = [], warm = [];
for (let k = 0; k < RUNS; k++) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.evaluateOnNewDocument(PROBE);
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', NET);
  cold.push(await measure(page, cdp));
  warm.push(await measure(page, cdp, true));
  await ctx.close();
}
await browser.close();
server.close();

const med = (a, k) => { const v = a.map(x => x[k]).filter(x => x != null).sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : null; };
const s = ms => (ms == null ? '—' : (ms / 1000).toFixed(2).replace('.', ',') + ' sn');
const kb = b => Math.round(b / 1024) + ' KB';
const R = {
  label: LABEL, date: new Date().toISOString(), dir: path.relative(ROOT, DIR), net: '1,6 Mbps · 150 ms · gzip/brotli',
  fcp: med(cold, 'fcp'), title: med(cold, 'title'), name: med(cold, 'name'), globe: med(cold, 'globe'), bytes: med(cold, 'bytes'),
  gfonts: Math.max(...cold.map(x => x.gfonts)), pixi: cold.some(x => x.pixi), warmName: med(warm, 'name'), runs: cold.map(x => [x.title, x.name, x.globe, x.bytes].map(v => (v == null ? null : Math.round(v)))),
};
const rows = [
  ['İlk çizimde başlık görünür (FCP)', `${s(R.title)} (FCP ${s(R.fcp)})`, R.title != null && R.title <= 1500, '≤ 1,5 sn'],
  ['Ad kutusu kullanılabilir', s(R.name), R.name != null && R.name <= 3000, '≤ 3 sn'],
  ['Küre görünür', s(R.globe), R.globe != null && R.globe <= 5000, '≤ 5 sn'],
  ['Google Fonts isteği', String(R.gfonts), R.gfonts === 0, '0'],
  ['Açılışta aktarılan (sıkıştırılmış)', kb(R.bytes), R.bytes <= 600 * 1024, '≤ 600 KB'],
  ['Pixi açılışta yüklenmez', R.pixi ? 'yüklendi' : 'yüklenmedi', !R.pixi, '✓'],
  ['İkinci açılış ad kutusu hazır', s(R.warmName), R.warmName != null && R.warmName <= 1000, '≤ 1 sn'],
];
let fail = 0;
console.log(`test:load · ${LABEL} · ${R.dir} · ${R.net} · ${RUNS} ölçümün ortancası`);
for (const [name, val, ok, goal] of rows) { if (!ok) fail++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'} ${name}: ${val} (hedef ${goal})`); }
const out = path.join(ROOT, 'dist/load-results.json');
const all = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
all[LABEL] = R;
fs.writeFileSync(out, JSON.stringify(all, null, 1));
console.log(fail ? `\n${fail} ölçüt kaldı` : '\nHepsi geçti');
process.exit(fail ? 1 : 0);
