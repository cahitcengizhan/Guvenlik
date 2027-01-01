// Duman testi (yerel Chrome): dersi yalnızca → ile baştan sona gezer, kısayolları dener,
// dört boyutta taşma ve konsol hatası arar, ekran görüntülerini dist/shots/ altına koyar.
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
const SIZES = [[390, 844], [1024, 768], [1280, 720], [1366, 768], [1920, 1080]];
import { textOverlap } from './lab-accept.mjs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SVG_CHECK = [['zeroday-kavram', '#stage .concept__visual svg'], ['zeroday-olay', '#stage .incident__mini svg'], ['dns-olay', '#stage .incident__visual']];
const SHOT_IDS = ['acilis', 'gundem', 'b101', 'syn-kavram', 'syn-saldiri', 'syn-olay', 'syn-dene', 'syn-kart', 'ozet101', 'matris', 'ozet', 'quiz'];

const { STEPS, totalMinutes, TOPICS, FINAL } = await import(pathToFileURL(path.join(ROOT, 'src/js/deck/steps.js')).href);

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/favicon.ico') { res.writeHead(204); return res.end(); }
  const f = path.join(DIST, u.endsWith('/') ? u + 'index.html' : u);
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const BASE = `http://localhost:${server.address().port}`;

fs.rmSync(SHOTS, { recursive: true, force: true });
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
let fail = 0;
const report = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'} ${msg}`); };

async function open(variant, w, h, { rm = false } = {}) {
  const page = await browser.newPage();
  page.errs = [];
  page.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) page.errs.push(m.text()); });
  page.on('pageerror', e => page.errs.push(e.message));
  page.on('requestfailed', r => page.errs.push('istek başarısız: ' + r.url()));
  await page.setViewport({ width: w, height: h, hasTouch: w < 760, isMobile: w < 760 });
  if (rm) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(`${BASE}/${variant}/`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} });
  await page.goto(`${BASE}/${variant}/#acilis`, { waitUntil: 'networkidle0' });
  return page;
}

const hashOf = page => page.evaluate(() => location.hash.slice(1));
// Projeksiyonda kaydırma yok: sayfa yatay kaymamalı, adım içeriği sahneden taşmamalı.
const overflow = page => page.evaluate(() => {
  const out = [];
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('sayfa yatay kayıyor');
  const st = document.querySelector('#stage .step');
  const phone = innerWidth < 760;
  if (st && !phone && st.scrollHeight > st.clientHeight + 2) out.push(`adım taşıyor (${st.scrollHeight} > ${st.clientHeight})`);
  const p = document.querySelector('#panel:not([hidden])');
  // V3_3 § 5: Sen dene panelinde içeride kaydırma serbest; panel kaydırılabilir olmalı (metin kırpılmaz).
  const lab = document.querySelector('#stagewrap')?.dataset.mode === 'lab';
  if (p && !phone && p.scrollHeight > p.clientHeight + 2 && !(lab && /auto|scroll/.test(getComputedStyle(p).overflowY))) out.push(`panel taşıyor (${p.scrollHeight} > ${p.clientHeight})`);
  return out;
});

// 1) Bütün ders yalnızca → ile, her boyutta. Her adım sırayla ziyaret edilmeli, taşma olmamalı.
for (const [w, h] of SIZES) {
  const page = await open('multi', w, h, { rm: true });
  const seen = [], problems = [];
  // Hareket azaltılmışken her → tam bir beat ya da adım ilerletir.
  const expected = STEPS.length - 1 + STEPS.reduce((a, s) => a + s.beats, 0);
  let presses = 0;
  for (; presses <= expected; presses++) {
    const id = await hashOf(page);
    if (seen[seen.length - 1] !== id) {
      seen.push(id);
      for (const o of await overflow(page)) problems.push(`${id}: ${o}`);
      if (SHOT_IDS.includes(id)) await page.screenshot({ path: path.join(SHOTS, `${w}x${h}-${id}.png`) });
    }
    if (presses < expected) await page.keyboard.press('ArrowRight');
  }
  presses = expected;
  const order = seen.join(',') === STEPS.map(s => s.id).join(',');
  report(order && !problems.length && !page.errs.length,
    `${w}×${h} · → ile ${seen.length}/${STEPS.length} adım, ${presses} basış · ${order ? 'sıra doğru' : 'SIRA YANLIŞ'}` +
    `${problems.length ? ' · ' + problems.slice(0, 6).join(' | ') + (problems.length > 6 ? ` (+${problems.length - 6})` : '') : ''}` +
    `${page.errs.length ? ' · konsol: ' + page.errs.slice(0, 3).join(' | ') : ''}`);
  await page.close();
}

// 1b) Zaman çizgisi ve harita sahnelerinde (DUZELTME madde 2, “Ortak”) SVG etiketleri birbirine binmez, sahneden taşmaz;
// bütün beat'ler oynadıktan sonra, her boyutta. Zero-Day Sen dene laboratuvar testinde (lab-accept.mjs) denetlenir.
// WannaCry haritası (madde 3): kıta path'i ile NHS kutusu arasında ≥ 16 px; nokta kutunun ya da köşe fotoğrafının altında
// kalmaz; fotoğraf haritaya ve kutuya binmez; İngiltere'den kutuya inen çizgi hiçbir yazının üstünden geçmez.
const mapGap = () => {
  const q = s => document.querySelector('#stage ' + s), out = [];
  const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const land = q('.wc-land')?.getBoundingClientRect(), box = q('.wc-box')?.getBoundingClientRect(), ph = q('.iphoto--inset')?.getBoundingClientRect();
  if (!land || !box) return ['harita ya da NHS kutusu yok'];
  if (box.top - land.bottom < 16) out.push(`kutu–harita arası ${Math.round(box.top - land.bottom)} px`);
  for (const c of document.querySelectorAll('#stage .incident__mini .pulse')) {
    const r = c.getBoundingClientRect();
    if (hit(r, box)) out.push('nokta kutunun altında');
    if (ph && hit(r, ph)) out.push('nokta fotoğrafın altında');
  }
  if (ph && (hit(ph, box) || hit(ph, land))) out.push('fotoğraf haritaya ya da kutuya biniyor');
  const link = q('.uk-link')?.getBoundingClientRect();
  if (!link) out.push('İngiltere bağlantı çizgisi yok');
  else for (const t of document.querySelectorAll('#stage .incident__mini text')) if (hit(link, t.getBoundingClientRect())) out.push(`çizgi yazının üstünde: ${t.textContent}`);
  return out;
};
for (const [w, h] of SIZES) {
  const page = await open('multi', w, h, { rm: true }), bad = [];
  for (const [id, sel] of SVG_CHECK) {
    await page.evaluate(x => { location.hash = x; }, '#' + id); await sleep(600);
    const n = STEPS.find(s => s.id === id)?.beats || 0;
    for (let k = 0; k < n; k++) { await page.keyboard.press('ArrowRight'); await sleep(120); }
    await sleep(400);
    for (const o of await page.evaluate(textOverlap, sel)) bad.push(`${id}: ${o}`);
    if (id === 'zeroday-olay') for (const o of await page.evaluate(mapGap)) bad.push(`${id}: ${o}`);
  }
  report(!bad.length && !page.errs.length, `${w}×${h} · zaman çizgisi ve harita sahnelerinde etiket çakışması ve taşma yok (${SVG_CHECK.length} sahne)${bad.length ? ' · ' + bad.slice(0, 4).join(' | ') : ''}`);
  await page.close();
}

// 2) Kısayollar ve geri sarma (1280×720, hareket açık).
{
  const page = await open('multi', 1280, 720);
  // Tuştan sonra beat bitene kadar bekler (gerçek beat'ler birkaç saniye sürer).
  const k = async key => {
    await page.keyboard.press(key);
    await new Promise(r => setTimeout(r, 120));
    await page.waitForFunction(() => !document.querySelector('#stagewrap').dataset.playing, { timeout: 15000 }).catch(() => {});
    await new Promise(r => setTimeout(r, 200));
  };
  // Adres ekini değiştirip yeni ek yerleşince yeniden yükler (goto ile reload arasında yarış olmasın).
  const go = async h => {
    await page.evaluate(x => { location.hash = x; }, h);
    await page.waitForFunction(x => location.hash === x, {}, h);
    await page.reload({ waitUntil: 'networkidle0' });
  };
  const beatOf = () => page.evaluate(() => document.querySelectorAll('#beatline .notch.is-played').length);
  const checks = [];
  await go('#syn-saldiri');
  checks.push(['adres eki #syn-saldiri ile açılır', await hashOf(page) === 'syn-saldiri']);
  await k('ArrowRight'); await k('ArrowRight');
  checks.push(['→ beat oynatır (2 beat)', await beatOf() === 2]);
  await k('ArrowLeft');
  checks.push(['← bir beat geri sarar', await beatOf() === 1]);
  await k('ArrowLeft'); await k('ArrowLeft');
  checks.push(['adım başında ← önceki adımın son beat’ine gider', await hashOf(page) === 'syn-kavram' && await beatOf() === STEPS.find(s => s.id === 'syn-kavram').beats]);
  await k('PageDown');
  checks.push(['PageDown ileri gider', await hashOf(page) === 'syn-saldiri']);
  await k('PageUp');
  checks.push(['PageUp geri gider', await hashOf(page) === 'syn-kavram']);
  // PageUp önceki adımın son beat'ine iner; R ile adımın başına dönülür.
  await k('r');
  checks.push(['R adımı baştan alır', await beatOf() === 0 && await hashOf(page) === 'syn-kavram']);
  // Beat sürerken →: o beat biter, sonraki başlamaz.
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
  await new Promise(r => setTimeout(r, 50));
  checks.push(['beat sürerken → yalnızca bitirir', await beatOf() === 1 && await hashOf(page) === 'syn-kavram']);
  const before = await hashOf(page);
  await page.reload({ waitUntil: 'networkidle0' });
  const after = await hashOf(page);
  checks.push([`yenileyince aynı adım (${before} → ${after})`, before === 'syn-kavram' && after === before]);
  await k('Escape');
  checks.push(['Esc konu haritasını açar', await page.$eval('#overview', e => !e.hidden)]);
  await page.screenshot({ path: path.join(SHOTS, 'overview-1280x720.png') });
  await page.click('#overview [data-i="' + STEPS.findIndex(s => s.id === 'dns-tanim') + '"]');
  await new Promise(r => setTimeout(r, 500));
  checks.push(['haritada konuya tek tıkla gidilir', await hashOf(page) === 'dns-tanim' && await page.$eval('#overview', e => e.hidden)]);
  await k('n');
  checks.push(['N not panelini açar', await page.$eval('#notes', e => !e.hidden && /konuşmacı/.test(e.textContent))]);
  await page.screenshot({ path: path.join(SHOTS, 'notes-1280x720.png') });
  await k('n');
  await k('t');
  checks.push(['T koyu temaya geçer', await page.evaluate(() => document.documentElement.dataset.theme) === 'dark']);
  await page.screenshot({ path: path.join(SHOTS, 'dark-1280x720-dns-kavram.png') });
  await k('t');
  await k('0');
  checks.push(['0 tuşu Konu 10’a gider', await hashOf(page) === 'bellek-tanim']);
  await k('2');
  checks.push(['2 tuşu Konu 2’ye gider', await hashOf(page) === 'syn-tanim']);
  await k('p');
  checks.push(['P duraklatır', await page.$eval('#btn-pause', e => e.getAttribute('aria-pressed') === 'true')]);
  await k('p'); await k('s');
  checks.push(['S yavaşlatır (0,5×)', await page.evaluate(() => window.gsap.globalTimeline.timeScale()) === 0.5]);
  await k('s');
  await page.click('#btn-settings');
  checks.push(['ayarlar açılır', await page.$eval('#settings', e => !e.hidden && /Görsel kalite/.test(e.textContent))]);
  await page.screenshot({ path: path.join(SHOTS, 'settings-1280x720.png') });
  await k('Escape');
  // Ad yazarken kısayollar çalışmaz.
  await go('#acilis');
  await page.click('#nb-name'); await page.keyboard.type('Ali Veli');
  await page.keyboard.press('ArrowRight');
  checks.push(['girdi kutusundayken → gezinmez', await hashOf(page) === 'acilis']);
  await page.click('#nb-no'); await page.keyboard.type('100223001'); await page.keyboard.press('Enter');
  await new Promise(r => setTimeout(r, 200));
  await go('#syn-kart');
  checks.push(['ad kaydedilince kartta görünür', await page.$eval('.card__name', e => e.textContent.includes('Ali Veli'))]);
  await page.screenshot({ path: path.join(SHOTS, 'card-named-1280x720.png') });
  for (const [m, ok] of checks) report(ok, `kısayol · ${m}`);
  report(!page.errs.length, `kısayol testinde konsol ${page.errs.length ? page.errs.join(' | ') : 'temiz'}`);
  await page.close();
}

// 3) Tek dosya çıktısı da açılıyor mu?
{
  const page = await open('single', 1280, 720);
  await page.keyboard.press('ArrowRight');
  report(await hashOf(page) === 'acilis' && !page.errs.length, `dist/single açılıyor · konsol ${page.errs.length ? page.errs.join(' | ') : 'temiz'}`);
  await page.close();
}

// 4) İçerik sayıları
const tasks = [...TOPICS, FINAL].reduce((a, t) => a + t.lab.tasks.length, 0);
report(totalMinutes() === 60, `hedef sürelerin toplamı ${totalMinutes()} dk`);
// V3_6: Zero-Day laboratuvarı üç görev (t1 adım, t2 ve t3 hedef); toplam 32.
report(tasks === 32, `görev sayısı ${tasks}`);

await browser.close();
server.close();
console.log(fail ? `\n${fail} madde kaldı` : '\nHepsi geçti');
process.exit(fail ? 1 : 0);
