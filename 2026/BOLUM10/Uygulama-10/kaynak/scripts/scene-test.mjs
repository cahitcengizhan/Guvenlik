// Sahne testi (yerel Chrome, 1280×720, hareket açık): her anlatım adımının beat'lerini → ile oynatır,
// süreleri ölçer (bütün beat'ler ≤ 40 sn), kamera ve efektlerin çalıştığına bakar, ← ile geri sarınca sahnenin
// beat başındaki duruma döndüğünü karşılaştırır, beat çizgisini sürükler ve konsol hatası arar.
// Kullanım: node scripts/scene-test.mjs [adım-eki …]   (boşsa sahnesi olan bütün saldırı/önlem adımları)
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SHOTS = path.join(DIST, 'shots');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };

const { STEPS } = await import(pathToFileURL(path.join(ROOT, 'src/js/deck/steps.js')).href);
const { SCENES } = await import(pathToFileURL(path.join(ROOT, 'src/js/scenes/catalog.js')).href).catch(() => ({ SCENES: {} }));
const engineStep = s => (s.type === 'scene' && SCENES[(s.phase === 'attack' ? s.topic.attack : s.topic.defense).scene] && Array.isArray(s.topic.attack.beats))
  || ['concept', 'incident', 'chain', 'intro'].includes(s.type);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : STEPS.filter(s => s.type === 'scene' && engineStep(s)).map(s => s.id);

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/favicon.ico') { res.writeHead(204); return res.end(); }
  const f = path.join(DIST, u.endsWith('/') ? u + 'index.html' : u);
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const BASE = `http://localhost:${server.address().port}/multi/`;
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
let fail = 0;
const report = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'} ${msg}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Sahnenin karşılaştırılabilir özeti: SVG öğeleri (sınıf, genişlik, metin, opaklık), efektler, balon, kamera.
const snap = page => page.evaluate(() => {
  const r2 = v => (v === '' || v == null ? '' : (Math.round(parseFloat(v) * 100) / 100).toString());
  const sc = document.querySelector('#stage .step:not(.is-leaving) .scene');
  if (!sc) return 'sahne yok';
  const out = [];
  for (const el of sc.querySelectorAll('.scene__base *, .scene__fx *')) {
    const cls = (el.getAttribute('class') || '').replace(/\bglitch\b/, '').trim();
    const t = el.tagName === 'text' ? el.textContent : '';
    out.push(`${el.tagName}.${cls}|${el.getAttribute('width') || ''}|${r2(el.style.opacity)}|${t}`);
  }
  const b = sc.querySelector('.balloon');
  out.push('balon:' + (b && !b.hidden ? b.textContent : '-'));
  out.push('panel:' + document.querySelectorAll('#panel .narr__list li:not(.is-later)').length + (document.querySelector('#panel .narr__why.is-on') ? '+why' : ''));
  out.push('kamera:' + (sc.querySelector('svg').getAttribute('viewBox') || '').split(' ').map(x => Math.round(+x)).join(','));
  return out.join('\n');
});
const diff = (a, b) => { const A = a.split('\n'), B = b.split('\n'); for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) return `satır ${i}: “${A[i]}” ≠ “${B[i]}”`; return ''; };

for (const id of ids) {
  const step = STEPS.find(s => s.id === id);
  if (!step) { report(false, `${id}: adım yok`); continue; }
  const page = await browser.newPage();
  const errs = [];
  page.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) errs.push(m.text()); });
  page.on('pageerror', e => errs.push(e.message));
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto(BASE, { waitUntil: 'networkidle0' });
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.goto(BASE + '#' + id, { waitUntil: 'networkidle0' });
  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(300);
  const playing = () => page.evaluate(() => document.querySelector('#stagewrap').dataset.playing === '1');
  const size = await page.evaluate(() => { const r = document.querySelector('#stage .scene')?.getBoundingClientRect(); return r ? [Math.round(r.width), Math.round(r.height)] : [0, 0]; });
  report(size[0] > 300 && size[1] > 160, `${id} · sahne görünür (${size.join('×')})`);
  const snaps = [await snap(page)], cams = new Set([snaps[0].split('\n').pop()]), times = [];
  for (let k = 1; k <= step.beats; k++) {
    const t0 = Date.now();
    await page.keyboard.press('ArrowRight');
    await sleep(60);
    while (await playing()) { await sleep(50); if (Date.now() - t0 > 30000) break; }
    times.push((Date.now() - t0) / 1000);
    await sleep(150);
    const s = await snap(page);
    snaps.push(s); cams.add(s.split('\n').pop());
    await page.screenshot({ path: path.join(SHOTS, `scene-${id}-b${k}.png`) });
  }
  const total = times.reduce((a, b) => a + b, 0);
  if (step.type === 'scene') {
    const says = (step.phase === 'attack' ? step.topic.attack : step.topic.defense).beats.filter(b => b.say).length;
    const listOk = snaps.every((x, k) => x.includes('panel:' + k));
    const whyOk = step.phase === 'attack' || snaps[snaps.length - 1].includes('+why');
    report(listOk && whyOk && says === step.beats, `${id} · panelde her beat'te 1 adım birikiyor${step.phase === 'defense' ? ', son beat’te “Neden işe yarar?”' : ''} (${says}/${step.beats})`);
  }
  report(total <= 40, `${id} · ${step.beats} beat, toplam ${total.toFixed(1)} sn (${times.map(t => t.toFixed(1)).join(' · ')})`);
  const fx = await page.evaluate(() => document.querySelectorAll('#stage .scene__fx > *').length);
  if (step.type === 'scene') {
    report(cams.size > 1 || step.beats < 2, `${id} · kamera ${cams.size} farklı konumda`);
    report(fx > 0 || step.phase === 'attack', `${id} · ${fx} efekt öğesi${fx ? '' : ' (içerikte kritik an efekti yok)'}`);
  }
  // Geri sarma: ← her basışta bir önceki beat'in sonundaki hâle dönmeli.
  let rewindOk = true, why = '';
  for (let k = step.beats - 1; k >= 0; k--) {
    await page.keyboard.press('ArrowLeft');
    await sleep(120);
    const d = diff(await snap(page), snaps[k]);
    if (d) { rewindOk = false; why = `beat ${k}: ${d}`; break; }
  }
  report(rewindOk, `${id} · ← geri sarınca sahne beat başındaki duruma dönüyor${why ? ' · ' + why : ''}`);
  // İleri ← geri tutarlılık: yeniden oynatınca aynı son hâl (deterministik).
  for (let k = 1; k <= step.beats; k++) { await page.keyboard.press('ArrowRight'); await sleep(40); await page.keyboard.press('ArrowRight'); await sleep(40); if (k === step.beats) break; }
  // Beat çizgisini sürükle: ortadan sona.
  const line = await page.$('#beatline');
  const box = line && await line.boundingBox();
  if (box) {
    await page.keyboard.press('r'); await sleep(150);
    await page.mouse.move(box.x + 2, box.y + box.height / 2);
    await page.mouse.down();
    for (let x = 0; x <= 1; x += 0.1) { await page.mouse.move(box.x + box.width * x, box.y + box.height / 2); await sleep(30); }
    await page.mouse.up();
    await sleep(200);
    const played = await page.evaluate(() => document.querySelectorAll('#beatline .notch.is-played').length);
    const d = diff(await snap(page), snaps[step.beats]);
    report(played === step.beats && !d, `${id} · beat çizgisi sürüklenince sona yaslanıyor (${played}/${step.beats})${d ? ' · ' + d : ''}`);
  }
  report(!errs.length, `${id} · konsol ${errs.length ? errs.slice(0, 3).join(' | ') : 'temiz'}`);
  await page.close();
}

await browser.close();
server.close();
console.log(fail ? `\n${fail} madde kaldı` : '\nHepsi geçti');
process.exit(fail ? 1 : 0);
