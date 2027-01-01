// Olay fotoğrafları (V3_8 A.2, DUZELTME_LISTESI madde 4): beş Wikimedia Commons fotoğrafının dist/multi ve dist/single
// çıktısında yüklendiğini; fotoğrafın altında yazı olmadığını; “Temsilî” etiketinin yalnızca Panix, Kaminsky ve WannaCry'da
// bulunduğunu; ⓘ'ye basınca tek satır künyenin (yazar · lisans bağlantısı · Wikimedia Commons bağlantısı) açıldığını, ekranda
// kaldığını ve Esc'in yalnızca baloncuğu kapattığını; Ayarlar → Görsel kaynakları listesinde beş künyenin, GSAP, PixiJS,
// three.js ve yazı tipi (OFL) satırlarının bulunduğunu 1280×720, 1920×1080 ve 390×844'te dener. Ekran görüntüleri:
// dist/shots/photo-*.png.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist'), SHOTS = path.join(DIST, 'shots');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Konu → [dosya, Temsilî mi, künyedeki yazar].
const PHOTOS = { syn: ['panix-vt100', true, 'Jason Scott'], spoof: ['quanta-hwaya', false, 'Padai'], dns: ['k-root-amsix', true, 'Bas van Schaik'],
  zeroday: ['royal-london-hospital', true, 'ClippednPinned'], bellek: ['cra-connaught', false, 'Jcart1534'] };
const SIZES = [[1280, 720], [1920, 1080], [390, 844]];

const base = path.join(DIST, 'multi');
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/favicon.ico') { res.writeHead(204); return res.end(); }
  const f = path.join(base, u === '/' ? 'index.html' : u);
  if (!f.startsWith(base) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const BUILDS = { multi: `http://127.0.0.1:${server.address().port}/`, single: pathToFileURL(path.join(DIST, 'single/index.html')).href };

let pass = 0, fail = 0;
const report = (ok, msg) => { ok ? pass++ : fail++; console.log(`${ok ? '✓' : '✗'} ${msg}`); };
fs.mkdirSync(SHOTS, { recursive: true });
const linkOk = links => links.length === 2 && links.every(([, href, tg, rel]) => /^https:\/\//.test(href) && tg === '_blank' && /noopener/.test(rel))
  && /creativecommons\.org\/licenses\//.test(links[0][1]) && /commons\.wikimedia\.org\/wiki\/File:/.test(links[1][1]);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
for (const [build, url] of Object.entries(BUILDS)) {
  for (const [w, h] of SIZES) {
    const p = await browser.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.setViewport({ width: w, height: h, hasTouch: w < 760, isMobile: w < 760 });
    await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await p.goto(url + '#acilis', { waitUntil: 'networkidle0' });
    for (const [id, [file, rep, author]] of Object.entries(PHOTOS)) {
      const hash = `#${id}-olay`;
      await p.evaluate(x => { location.hash = x; }, hash);
      await p.waitForFunction(x => location.hash === x && [...document.querySelectorAll('.iphoto')].some(f => f.checkVisibility()), { timeout: 8000 }, hash).catch(() => {});
      await sleep(400);
      const r = await p.evaluate(async () => {
        const fig = [...document.querySelectorAll('.iphoto')].find(f => f.checkVisibility());
        if (!fig) return null;
        const img = fig.querySelector('img');
        img.loading = 'eager';
        try { await img.decode(); } catch { /* naturalWidth 0 kalır */ }
        fig.scrollIntoView({ block: 'center' });
        const fr = fig.getBoundingClientRect();
        // Fotoğrafta yazı yok: figcaption yok, figürün görünen metni yalnızca “Temsilî” ve ⓘ.
        const shown = [...fig.querySelectorAll('*')].filter(e => e.checkVisibility() && !e.children.length).map(e => e.textContent.trim()).filter(Boolean);
        return {
          nw: img.naturalWidth, src: img.getAttribute('src').slice(0, 40), alt: img.alt,
          cap: !!fig.querySelector('figcaption'), shown, rep: !!fig.querySelector('.iphoto__rep')?.checkVisibility(),
          wide: document.documentElement.scrollWidth > innerWidth + 1, figOut: fr.left < -1 || fr.right > innerWidth + 1,
        };
      });
      const tag = `${build} ${w}×${h} ${id}`;
      if (!r) { report(false, `${tag}: fotoğraf görünmüyor`); continue; }
      const srcOk = build === 'multi' ? r.src === `assets/olaylar/${file}.jpg` : r.src.startsWith('data:image/jpeg;base64,');
      const bare = !r.cap && r.shown.every(t => t === 'ⓘ' || t === 'Temsilî');
      report(r.nw >= 900 && srcOk && r.alt && bare && r.rep === rep && !r.wide && !r.figOut,
        `${tag}: ${r.nw ? r.nw + ' px yüklendi' : 'YÜKLENMEDİ'}${srcOk ? '' : ' · kaynak ' + r.src}${bare ? ' · altında yazı yok' : ' · fotoğrafta yazı var: ' + r.shown.join(' | ')} · Temsilî ${r.rep ? 'var' : 'yok'}${r.rep === rep ? '' : ' (BEKLENEN ' + (rep ? 'var' : 'yok') + ')'}${r.wide || r.figOut ? ' · taşıyor' : ''}`);
      // ⓘ → künye baloncuğu; ekranda kalır; Esc yalnızca baloncuğu kapatır (sayfa değişmez, konu haritası açılmaz).
      await p.evaluate(() => [...document.querySelectorAll('.iphoto__info')].find(b => b.checkVisibility())?.click());
      await sleep(150);
      const c = await p.evaluate(() => {
        const el = [...document.querySelectorAll('.iphoto__credit')].find(x => !x.hidden);
        if (!el) return null;
        const b = el.getBoundingClientRect();
        return { text: el.innerText.replace(/\s+/g, ' ').trim(), links: [...el.querySelectorAll('a')].map(a => [a.textContent, a.href, a.target, a.rel]),
          out: b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1 };
      });
      const credOk = c && c.text.startsWith('Fotoğraf: ' + author + ' · ') && /CC BY(-SA)? \d\.0/.test(c.text) && c.text.endsWith('Wikimedia Commons') && linkOk(c.links) && !c.out;
      if (build === 'multi' || id === 'syn') await p.screenshot({ path: path.join(SHOTS, `photo-${build}-${w}-${id}.png`) });
      await p.keyboard.press('Escape'); await sleep(150);
      const after = await p.evaluate(() => ({ open: [...document.querySelectorAll('.iphoto__credit')].some(x => !x.hidden), hash: location.hash }));
      report(credOk && !after.open && after.hash === hash,
        `${tag}: ⓘ künyesi ${c ? '“' + c.text + '”' : 'AÇILMADI'}${c && c.out ? ' · ekrandan taşıyor' : ''}${c && !linkOk(c.links) ? ' · bağlantı hatası' : ''}${after.open ? ' · Esc kapatmadı' : ''}${after.hash !== hash ? ' · sayfa değişti ' + after.hash : ''}`);
    }
    // Ayarlar → Görsel kaynakları.
    await p.click('#btn-settings'); await sleep(150);
    await p.click('#settings [data-sources]'); await sleep(150);
    const s = await p.evaluate(() => {
      const box = document.querySelector('#settings-src');
      if (!box) return null;
      const b = document.querySelector('#settings').getBoundingClientRect();
      return { photos: [...box.querySelectorAll('[data-photo]')].map(li => ({ text: li.innerText.replace(/\s+/g, ' '), links: [...li.querySelectorAll('a')].map(a => [a.textContent, a.href, a.target, a.rel]) })),
        text: box.innerText.replace(/\s+/g, ' '), out: b.bottom > innerHeight + 1 || b.left < -1 || b.right > innerWidth + 1 };
    });
    const authors = Object.values(PHOTOS).map(x => x[2]);
    const listOk = s && s.photos.length === 5 && s.photos.every((x, i) => x.text.includes('Fotoğraf: ' + authors[i] + ' · ') && linkOk(x.links))
      && ['GSAP', 'PixiJS', 'three.js', 'MIT', 'OFL', 'Inter', 'Space Grotesk', 'JetBrains Mono'].every(k => s.text.includes(k)) && !s.out;
    if (build === 'multi') await p.screenshot({ path: path.join(SHOTS, `photo-${build}-${w}-kaynaklar.png`) });
    report(listOk, `${build} ${w}×${h}: Ayarlar → Görsel kaynakları ${s ? s.photos.length + ' fotoğraf künyesi, kütüphane ve yazı tipi satırları' : 'AÇILMADI'}${s && s.out ? ' · panel ekrandan taşıyor' : ''}`);
    report(!errs.length, `${build} ${w}×${h}: konsol hatası ${errs.length ? errs[0] : 'yok'}`);
    await p.close();
  }
}
await browser.close();
server.close();
console.log(`\n${pass} geçti, ${fail} kaldı`);
process.exit(fail ? 1 : 0);
