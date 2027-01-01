// Aşama 7 denetimi (V3_SPEC.md § 11): kaldırılanlar, kartların tek ekrana sığması, final özet kartı, CSP ile sunum,
// dış istek, iki tam geçişte bellek, koyu tema, kesik/taşan metin taraması (v3.2) ve (kuruluysa) Edge. Kullanım: node scripts/audit.mjs
import puppeteer from 'puppeteer-core';
import { textAudit } from './text-audit.mjs';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src'), DIST = path.join(ROOT, 'dist'), SHOTS = path.join(DIST, 'shots');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
const { STEPS } = await import(pathToFileURL(path.join(SRC, 'js/deck/steps.js')).href);
const CSP = fs.readFileSync(path.join(DIST, 'multi/_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)[1].trim();
let fail = 0;
const report = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'} ${msg}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// 1) Kaldırılanlar: kaynakta (vendor hariç) arama sonucu sıfır olmalı.
const files = [];
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'vendor') walk(p); } else if (/\.(js|html|css)$/.test(e.name)) files.push(p); } };
walk(SRC);
const REMOVED = [['Öğretmen modu', /ogretmen|öğretmen modu/i], ['PIN', /\bPIN(_H)?\b/],['Tamamlama kodu', /codeFor|\bPRE\b|tamamlama kodu/], ['QR', /qrcode|\bQR\b/, /content[\\/](closing|flow)\.js$|step-types[\\/]quizlink\.js$/], ['Sunum modu', /\bpresent\b|setPresent|sunum modu/i], ['Parola kartları', /\bnist\b(?!\.gov)|pwcard/], ['Puan ve rozet', /HINT_COST|scoreOf|BADGES|rozet|\bpuan\b/i, /content[\\/]glossary\.js$/]];
// Sözlükteki CVSS tanımı (V3_8 B.3, aynen) “puan” kelimesini içerir; kaldırılan puan/rozet özelliğiyle ilgisi yok.
// QR yalnızca ders sonu quiz'inin bağlantısı için var (V3_5_QUIZ_SON.md): closing.js (metinler), flow.js (quiz'in
// konuşmacı notu) ve quizlink.js dışında çıkarsa v2'nin kaldırılan QR'ı sayılır.
for (const [name, re, allow] of REMOVED) {
  const hits = files.filter(f => !allow?.test(f)).flatMap(f => fs.readFileSync(f, 'utf8').split('\n').map((l, i) => (re.test(l) && !/^\s*(\/\/|\/?\*)/.test(l) && !/puan yok|Puan yok/.test(l) ? `${path.relative(SRC, f)}:${i + 1}` : null)).filter(Boolean));
  report(!hits.length, `kaldırılan · ${name}: ${hits.length} sonuç${hits.length ? ' (' + hits.slice(0, 3).join(', ') + ')' : ''}`);
}
// Tipografik tırnak ve kesme: içerikte düz kesmeyle yazılmış Türkçe ek arama ("Backlog'da" gibi).
const straight = files.filter(f => f.includes(path.join('js', 'content'))).flatMap(f => fs.readFileSync(f, 'utf8').split('\n').map((l, i) => (!/^\s*\/\//.test(l) && /[A-Za-zÇĞİÖŞÜçğıöşü]\\?'[a-zçğıöşü]{1,4}\b/.test(l.replace(/'[^']*'/g, m => (m.length > 3 ? m.replace(/'/g, '') : m))) ? `${path.relative(SRC, f)}:${i + 1}` : null)).filter(Boolean));
report(!straight.length, `tipografik kesme: içerikte düz kesmeli ek ${straight.length}${straight.length ? ' (' + straight.slice(0, 3).join(', ') + ')' : ''}`);

// Yerel sunucu: _headers'taki CSP ve diğer başlıklarla sunar.
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/favicon.ico') { res.writeHead(204); return res.end(); }
  const f = path.join(DIST, u.endsWith('/') ? u + 'index.html' : u);
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const ORIGIN = `http://localhost:${server.address().port}`, BASE = ORIGIN + '/multi/';

async function page(browser, w, h, { rm = true, theme } = {}) {
  const p = await browser.newPage();
  p.errs = []; p.ext = new Set();
  p.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) p.errs.push(m.text()); });
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('request', r => { const u = new URL(r.url()); if (u.origin !== ORIGIN && !/^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname) && u.protocol !== 'data:') p.ext.add(u.hostname); });
  await p.setViewport({ width: w, height: h, hasTouch: w < 760, isMobile: w < 760 });
  if (rm) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(BASE, { waitUntil: 'networkidle0' });
  await p.evaluate(t => { try { localStorage.clear(); if (t) localStorage.setItem('bt3051sim3', JSON.stringify({ v: 3, name: '', no: '', done: {}, last: '', prefs: { theme: t, rm: false, sound: false, quality: 'auto' } })); } catch (e) {} }, theme);
  return p;
}
const go = async (p, id) => { await p.evaluate(x => { location.hash = x; }, '#' + id); await p.waitForFunction(x => location.hash === x, {}, '#' + id); await sleep(250); };
const walkAll = async p => { await go(p, STEPS[0].id); const n = STEPS.length - 1 + STEPS.reduce((a, s) => a + s.beats, 0); for (let i = 0; i < n; i++) { await p.keyboard.press('ArrowRight'); await sleep(35); } };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

// 2) Kartlar tek ekrana sığıyor (1366×768 ve 390×844; ad girilmiş hâl dahil).
for (const [w, h] of [[1366, 768], [390, 844]]) {
  const p = await page(browser, w, h);
  for (const [id, named] of [['syn-kart', false], ['syn-kart', true], ['ozet', true]]) {
    if (named) await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('bt3051sim3') || '{}'); localStorage.setItem('bt3051sim3', JSON.stringify({ v: 3, done: {}, last: '', prefs: { theme: 'light', rm: false, sound: false, quality: 'auto' }, ...s, name: 'Ayşe Yılmaz', no: '220601001' })); });
    await p.goto(BASE + '#' + id, { waitUntil: 'networkidle0' }); await p.reload({ waitUntil: 'networkidle0' }); await sleep(300);
    const r = await p.evaluate(() => { const c = document.querySelector('#stage .card'); const b = c.getBoundingClientRect(); const bar = document.querySelector('.bottombar').getBoundingClientRect(); return { top: b.top, bottom: b.bottom, limit: Math.min(innerHeight, bar.top), rows: document.querySelectorAll('.card__rows li').length, total: document.querySelector('.card__total')?.textContent || '' }; });
    report(r.top >= 40 && r.bottom <= r.limit + 1, `${w}×${h} · ${id}${named ? ' (adlı)' : ''} kart kaydırmadan sığıyor (alt ${Math.round(r.bottom)} ≤ ${Math.round(r.limit)})`);
    if (id === 'ozet') report(r.rows === 11 && /\/ 11/.test(r.total), `${w}×${h} · final özet kartı 11 satır (${r.rows}) · “${r.total.trim()}”`);
    await p.screenshot({ path: path.join(SHOTS, `audit-${w}x${h}-${id}${named ? '-ad' : ''}.png`) });
  }
  report(!p.errs.length, `${w}×${h} · kart testinde konsol ${p.errs.length ? p.errs.slice(0, 2).join(' | ') : 'temiz'}`);
  await p.close();
}

// 3) CSP ile bütün ders, 4) dış istek, 5) bellek: iki tam geçiş.
{
  const p = await page(browser, 1280, 720);
  const cdp = await p.createCDPSession();
  await cdp.send('Performance.enable');
  const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); await sleep(300); await cdp.send('HeapProfiler.collectGarbage'); const m = await cdp.send('Performance.getMetrics'); return m.metrics.find(x => x.name === 'JSHeapUsedSize').value; };
  await walkAll(p); const h1 = await heap();
  await walkAll(p); const h2 = await heap();
  await walkAll(p); const h3 = await heap();
  const csp = p.errs.filter(e => /Content Security Policy|Refused to/i.test(e));
  report(!csp.length, `CSP (${CSP.slice(0, 40)}…) ile bütün ders: engelleme ${csp.length}${csp.length ? ' · ' + csp[0].slice(0, 120) : ''}`);
  report(!p.ext.size, `dış istek yok (yalnızca kendi dosyaları ve Google Fonts)${p.ext.size ? ': ' + [...p.ext].join(', ') : ''}`);
  const inc = (h3 - h1) / h1;
  report(inc <= 0.3, `bellek: 1. geçiş ${(h1 / 2 ** 20).toFixed(1)} MB, 2. ${(h2 / 2 ** 20).toFixed(1)} MB, 3. ${(h3 / 2 ** 20).toFixed(1)} MB (1→3 artış %${(inc * 100).toFixed(0)}, sınır %30)`);
  report(!p.errs.length, `üç tam geçişte konsol ${p.errs.length ? p.errs.slice(0, 2).join(' | ') : 'temiz'}`);
  await p.close();
}

// 6) Koyu tema: bütün ders, konsol temiz; birkaç ekran görüntüsü.
{
  const p = await page(browser, 1280, 720, { theme: 'dark' });
  await p.goto(BASE + '#acilis', { waitUntil: 'networkidle0' }); await p.reload({ waitUntil: 'networkidle0' });
  const dark = await p.evaluate(() => document.documentElement.dataset.theme);
  for (const id of ['dos-saldiri', 'parola-saldiri', 'bellek-onlem', 'final-anlatim', 'matris']) { await go(p, id); for (let k = 0; k < 5; k++) { await p.keyboard.press('ArrowRight'); await sleep(40); } await sleep(300); await p.screenshot({ path: path.join(SHOTS, `audit-dark-${id}.png`) }); }
  await walkAll(p);
  report(dark === 'dark' && !p.errs.length, `koyu tema (${dark}) · bütün ders gezildi, konsol ${p.errs.length ? p.errs.slice(0, 2).join(' | ') : 'temiz'}`);
  await p.close();
}

// 8) Kesik ve taşan metin (V3_2_DUZELTME.md § 5): 85 adımın her beat'i, konu haritası ve notlar; 1280×720, 1366×768,
// 1920×1080 ve 390×844. Ayrıntı scripts/text-scan.mjs; bulunanlar dist/shots/text-scan.json.
await textAudit({ browser, base: BASE, report });
await browser.close();

// 7) Edge (Chromium) kuruluysa bütün ders.
if (EDGE) {
  const b = await puppeteer.launch({ executablePath: EDGE, headless: true });
  const p = await page(b, 1366, 768);
  await walkAll(p);
  const last = await p.evaluate(() => location.hash);
  report(last === '#quiz' && !p.errs.length, `Edge · bütün ders → ile gezildi (son: ${last}), konsol ${p.errs.length ? p.errs.slice(0, 2).join(' | ') : 'temiz'}`);
  await b.close();
} else console.log('BİLGİ Edge bulunamadı; Edge testi yapılmadı.');

server.close();
console.log(fail ? `\n${fail} madde kaldı` : '\nHepsi geçti');
process.exit(fail ? 1 : 0);
