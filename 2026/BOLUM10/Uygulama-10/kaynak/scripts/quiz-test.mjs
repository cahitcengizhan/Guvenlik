// V3_5_QUIZ_SON.md § 3 kabul testleri: quiz en sonda ve QR kod. Kullanım: npm run test:quiz
// A) Varsayılan derleme (QUIZ_URL boş): sıra ve süreler, #ozet ve #quiz doğrudan açılıyor, geçiş düğmeleri, quiz son adım
//    (→, Boşluk ve sola kaydırma bir şey yapmıyor, sayaç 85 / 85), konu haritası sırası, QR yok + yer tutucu, konsol temiz.
// B) QUIZ_URL geçici olarak https://forms.gle/test123 yapılıp derlenir: QR multi ve single'da görünüyor ve jsQR ile
//    çözülünce aynı adres çıkıyor; açık ve koyu temada siyah-beyaz; 1024, 1280, 1920 ve 390 px'te boyut ve taşma; tek dosya
//    internetsiz; bu derlemede smoke da geçiyor (ekran görüntüleri dist/shots-quiz). Sonunda closing.js eski hâline döner ve yeniden derlenir.
//    B bölümü qrcode ve jsqr devDependency'lerini ister (yoksa test kalır ve kurulum komutunu yazar).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Ekran görüntüleri ayrı klasörde: bu test sonunda smoke'u çalıştırır, smoke da dist/shots'u baştan siler.
const DIST = path.join(ROOT, 'dist'), SHOTS = path.join(DIST, 'shots-quiz');
const CLOSING = path.join(ROOT, 'src/js/content/closing.js'), BAK = path.join(DIST, '.closing.js.bak');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' };
const TEST_URL = 'https://forms.gle/test123', SHOWN = 'forms.gle/test123';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const build = () => execFileSync(process.execPath, [path.join(ROOT, 'scripts/build.mjs')], { cwd: ROOT, stdio: 'pipe' });

let fail = 0;
const report = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'} ${msg}`); };
fs.mkdirSync(SHOTS, { recursive: true });
// Önceki çalıştırma yarıda kaldıysa test adresi kaynakta kalmasın.
if (fs.existsSync(BAK)) { fs.copyFileSync(BAK, CLOSING); fs.rmSync(BAK); console.log('BİLGİ önceki çalıştırmadan kalan closing.js geri yüklendi'); }
build();

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/favicon.ico') { res.writeHead(204); return res.end(); }
  const f = path.join(DIST, 'multi', u === '/' ? 'index.html' : u);
  if (!f.startsWith(path.join(DIST, 'multi')) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const URLS = { multi: `http://127.0.0.1:${server.address().port}/`, single: pathToFileURL(path.join(DIST, 'single/index.html')).href };
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

async function open(build, w, h, { theme = 'light', rm = true, offline = false, hash = 'acilis' } = {}) {
  const p = await browser.newPage();
  p.errs = []; p.hosts = new Set();
  p.on('pageerror', e => p.errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !(offline && /Failed to load resource/.test(m.text()))) p.errs.push(m.text()); });
  p.on('request', r => { const u = new URL(r.url()); if (/^https?:$/.test(u.protocol)) p.hosts.add(u.hostname); });
  if (offline) { await p.setRequestInterception(true); p.on('request', r => (/^(file|data):/.test(r.url()) ? r.continue() : r.abort())); }
  await p.setViewport({ width: w, height: h, hasTouch: w < 760, isMobile: w < 760 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: rm ? 'reduce' : 'no-preference' }]);
  await p.evaluateOnNewDocument(t => { try { if (!sessionStorage.getItem('qt')) { localStorage.clear(); localStorage.setItem('bt3051sim3', JSON.stringify({ v: 3, prefs: { theme: t } })); sessionStorage.setItem('qt', '1'); } } catch (e) {} }, theme);
  await p.goto(URLS[build] + '#' + hash, { waitUntil: 'networkidle0' });
  await sleep(300);
  return p;
}
const hashOf = p => p.evaluate(() => location.hash);
const visible = (p, sel) => p.evaluate(s => !!document.querySelector(s)?.checkVisibility(), sel);

// ---------- A) Sıra, geçişler, son adım, yer tutucu ----------
const { STEPS } = await import(pathToFileURL(path.join(ROOT, 'src/js/deck/steps.js')).href);
const tail = STEPS.slice(-3).map(s => s.id), oz = STEPS.find(s => s.id === 'ozet'), qz = STEPS.find(s => s.id === 'quiz');
report(tail.join(',') === 'matris,ozet,quiz' && STEPS.length === 85, `sıra: … ${tail.join(' → ')} · ${STEPS.length} adım`);
report(oz.min === 0.75 && qz.min === 4 && oz.seg === 'ozet' && /11 konunun/.test(oz.note) && /QR kodu okutun/.test(qz.note), `süreler: özet ${oz.min} dk, quiz ${qz.min} dk; özet kendi bölümü (${oz.seg}); konuşmacı notları yeni`);
{
  const p = await open('multi', 1280, 720, { hash: 'ozet' });
  report((await hashOf(p)) === '#ozet' && await visible(p, '.step--summary'), '#ozet doğrudan açılıyor');
  const nextText = await p.evaluate(() => document.querySelector('.card__next')?.textContent);
  await p.click('.card__next'); await sleep(400);
  report((await hashOf(p)) === '#quiz' && await visible(p, '.step--quiz') && nextText === 'Ders sonu quiz’ine geç →', `özetteki “${nextText}” quiz’e gidiyor`);
  for (const k of ['ArrowRight', 'Space', 'PageDown']) { await p.keyboard.press(k); await sleep(250); }
  const st = await p.evaluate(() => ({ pos: document.querySelector('#bb-pos').textContent, dis: document.querySelector('#btn-next').disabled }));
  report((await hashOf(p)) === '#quiz' && st.pos === '85 / 85' && st.dis, `quiz son adım: →, Boşluk, PageDown bir şey yapmıyor; sayaç ${st.pos}; ileri düğmesi ${st.dis ? 'kapalı' : 'AÇIK'}`);
  const ph = await p.evaluate(() => ({ qr: !!document.querySelector('.step--quiz .qr'), go: !!document.querySelector('.step--quiz .quiz__go'), pend: document.querySelector('.quiz__pending')?.textContent }));
  // Kaynaktaki QUIZ_URL dolu olabilir (gerçek quiz adresi girildiyse): o zaman varsayılan derlemede QR ve düğme beklenir.
  const { QUIZ_URL: url } = await import(`${pathToFileURL(CLOSING).href}?t=${Date.now()}`);
  if (url) report(ph.qr && ph.go && !ph.pend, `QUIZ_URL dolu (${url.replace(/^https:\/\//, '')}): QR ${ph.qr ? 'var' : 'YOK'}, düğme ${ph.go ? 'var' : 'YOK'}${ph.pend ? ', yer tutucu VAR' : ''}`);
  else report(!ph.qr && !ph.go && ph.pend === 'Bağlantı ders sırasında paylaşılacak.', `QUIZ_URL boş: QR yok, düğme yok, “${ph.pend}”`);
  await p.click('.quiz__back'); await sleep(400);
  report((await hashOf(p)) === '#ozet', '“← Final özet kartı” özete dönüyor');
  await p.keyboard.press('Escape'); await sleep(400);
  const ov = await p.evaluate(() => [...document.querySelectorAll('.ov__col')].pop()?.innerText || '');
  report(ov.indexOf('Final özet kartı') > 0 && ov.indexOf('Final özet kartı') < ov.indexOf('Ders sonu quiz’i'), 'konu haritasında son iki: Final özet kartı → Ders sonu quiz’i');
  await p.goto(URLS.multi + '#quiz', { waitUntil: 'networkidle0' }); await sleep(300);
  report((await hashOf(p)) === '#quiz' && await visible(p, '.step--quiz'), '#quiz doğrudan açılıyor');
  report(!p.errs.length, `QUIZ_URL boş · konsol ${p.errs.length ? p.errs[0] : 'temiz'}`);
  await p.close();
}
{ // Telefonda sola kaydırma: özette ileri gider, quiz'de bir şey yapmaz.
  const p = await open('multi', 390, 844, { hash: 'ozet' });
  const swipe = () => p.evaluate(() => {
    const s = document.querySelector('#stage'), o = { pointerId: 7, pointerType: 'touch', bubbles: true, clientY: 400 };
    s.dispatchEvent(new PointerEvent('pointerdown', { ...o, clientX: 320 })); s.dispatchEvent(new PointerEvent('pointerup', { ...o, clientX: 80 }));
  });
  await swipe(); await sleep(400); const a = await hashOf(p);
  await swipe(); await sleep(400); const b = await hashOf(p);
  report(a === '#quiz' && b === '#quiz', `sola kaydırma: özetten ${a}, quiz’de ${b} (değişmiyor)`);
  await p.close();
}

// ---------- B) QR kod ----------
const req = createRequire(import.meta.url);
let JSQR = null, hasQr = false;
try { JSQR = req.resolve('jsqr/dist/jsQR.js'); req.resolve('qrcode'); hasQr = true; } catch { /* aşağıda raporlanır */ }
if (!hasQr) report(false, 'QR testleri yapılamadı: qrcode ve jsqr kurulu değil (v3 klasöründe: npm install --save-dev --save-exact qrcode@1.5.4 jsqr@1.4.0)');
else {
  const orig = fs.readFileSync(CLOSING, 'utf8');
  const restore = () => { if (fs.existsSync(BAK)) { fs.copyFileSync(BAK, CLOSING); fs.rmSync(BAK); } };
  process.on('SIGINT', () => { restore(); process.exit(130); });
  fs.writeFileSync(BAK, orig);
  try {
    fs.writeFileSync(CLOSING, orig.replace(/export const QUIZ_URL = '[^']*';/, `export const QUIZ_URL = '${TEST_URL}';`));
    build();
    const dec = await browser.newPage();
    await dec.goto('about:blank'); await dec.addScriptTag({ path: JSQR });
    // QR'ın piksele hizalı ekran görüntüsü (kesirli kesim yeniden örnekleyip gri kenar katmasın) jsQR ile çözülür.
    // Siyah-beyaz ölçümü: renkli (temadan sızan) piksel yok denecek kadar az (yalnızca ince çerçevenin yuvarlak köşesi),
    // modüllerin %20–45'i saf siyaha yakın, sessiz bölge saf beyaz. Modül kenarlarındaki nötr gri yumuşatma (33 modül
    // ekran pikseline tam bölünmeyince) renk sayılmaz; %10'u geçmemeli.
    const snap = async (p, sel) => {
      const b = await (await p.$(sel)).boundingBox();
      const x = Math.ceil(b.x), y = Math.ceil(b.y);
      return p.screenshot({ encoding: 'base64', clip: { x, y, width: Math.floor(b.x + b.width) - x, height: Math.floor(b.y + b.height) - y } });
    };
    const decode = b64 => dec.evaluate(async src => {
      const im = new Image(); im.src = 'data:image/png;base64,' + src; await im.decode();
      const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), x = c.getContext('2d');
      x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), n = d.data.length / 4;
      let tint = 0, black = 0, grey = 0;
      for (let i = 0; i < d.data.length; i += 4) {
        const v = Math.max(d.data[i], d.data[i + 1], d.data[i + 2]), m = Math.min(d.data[i], d.data[i + 1], d.data[i + 2]);
        if (v - m > 12) tint++; if (v < 30) black++; else if (m < 225) grey++;
      }
      return { text: window.jsQR(d.data, c.width, c.height, { inversionAttempts: 'dontInvert' })?.data ?? null, tint: tint / n, black: black / n, grey: grey / n, quiet: [...d.data.slice((2 * c.width + (c.width >> 1)) * 4, (2 * c.width + (c.width >> 1)) * 4 + 3)].join(',') };
    }, b64);
    for (const bld of ['multi', 'single']) for (const theme of ['light', 'dark']) for (const [w, h] of [[1024, 768], [1280, 720], [1920, 1080], [390, 844]]) {
      const tag = `${bld} ${theme} ${w}×${h}`;
      const p = await open(bld, w, h, { theme, hash: 'quiz' });
      const r = await p.evaluate(() => {
        const q = document.querySelector('.step--quiz .qr'), img = q?.querySelector('.qr__img'), go = document.querySelector('.step--quiz .quiz__go'), step = q?.closest('.step');
        if (!q || !q.checkVisibility()) return null;
        const R = e => e.getBoundingClientRect(), qi = R(img), gr = R(go), sr = R(step), main = R(document.querySelector('.quiz__main'));
        const cut = [...step.querySelectorAll('.quiz__main > *, .quiz__qr')].filter(e => e.checkVisibility()).some(e => { const b = R(e); return b.right > sr.right + 1 || b.left < sr.left - 1 || (innerWidth >= 760 && (b.bottom > sr.bottom + 1 || b.top < sr.top - 1)); });
        return {
          w: qi.width, qTop: qi.top, goBottom: gr.bottom, qLeft: qi.left, mainRight: main.right, cut, wide: document.documentElement.scrollWidth > innerWidth + 1,
          label: img.getAttribute('aria-label'), role: img.getAttribute('role'), href: q.href, target: q.target, rel: q.rel, goHref: go.href,
          url: document.querySelector('.quiz__url')?.textContent, bg: getComputedStyle(q).backgroundColor, theme: document.documentElement.dataset.theme,
        };
      });
      if (!r) { report(false, `${tag}: QR görünmüyor`); await p.close(); continue; }
      const d = await decode(await snap(p, '.step--quiz .qr__img'));
      const svgCol = await p.evaluate(() => [...document.querySelectorAll('.step--quiz .qr svg path')].map(e => [getComputedStyle(e).fill, getComputedStyle(e).stroke]));
      const bw = d.tint < 0.001 && d.black > 0.2 && d.black < 0.45 && d.grey < 0.1 && d.quiet === '255,255,255' && svgCol[0]?.[0] === 'rgb(255, 255, 255)' && svgCol[1]?.[1] === 'rgb(0, 0, 0)';
      const want = Math.min(420, Math.max(260, h * 0.45));
      const sizeOk = w >= 700 ? Math.abs(r.w - want) < 3 && r.qLeft > r.mainRight : r.w <= 222 && r.qTop >= r.goBottom;
      const a11y = r.role === 'img' && r.label === `Ders sonu quiz’i için QR kod: ${SHOWN}` && r.href === TEST_URL && r.goHref === TEST_URL && r.target === '_blank' && /noopener/.test(r.rel) && r.url === SHOWN;
      report(d.text === TEST_URL && bw && r.bg === 'rgb(255, 255, 255)' && r.theme === theme && sizeOk && a11y && !r.cut && !r.wide && !p.errs.length,
        `${tag}: çözülen “${d.text}” · renkli piksel %${(d.tint * 100).toFixed(2)}, siyah %${(d.black * 100).toFixed(0)}, kenar grisi %${(d.grey * 100).toFixed(1)} · zemin ${r.bg} · QR ${Math.round(r.w)} px${w >= 700 ? ` (beklenen ${Math.round(want)}, sağda)` : ' (düğmenin altında)'}` +
        `${a11y ? '' : ' · ERİŞİLEBİLİRLİK/BAĞLANTI HATASI'}${r.cut || r.wide ? ' · TAŞIYOR' : ''}${p.errs.length ? ' · konsol ' + p.errs[0] : ''}`);
      if (theme === 'dark' || w === 1280 || w === 390) await p.screenshot({ path: path.join(SHOTS, `quiz-qr-${bld}-${theme}-${w}.png`) });
      if (bld === 'multi' && theme === 'light' && w === 1280) {
        const ext = [...p.hosts].filter(x => !['127.0.0.1', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(x));
        report(!ext.length, `dış istek yok (yalnızca site ve Google Fonts)${ext.length ? ': ' + ext.join(', ') : ''}`);
      }
      await p.close();
    }
    { // Hareketi azalt kapalıyken QR bir kez yumuşakça belirir.
      const p = await open('multi', 1280, 720, { rm: false, hash: 'ozet' });
      await p.click('.card__next');
      // Opaklık 1 sn boyunca örneklenir: bir kez 1'in altına inip sonunda 1'de kalmalı.
      const seen = await p.evaluate(async () => { const o = []; for (let k = 0; k < 40; k++) { const q = document.querySelector('.step--quiz .qr'); o.push(q ? +getComputedStyle(q).opacity : -1); await new Promise(r => setTimeout(r, 25)); } return o; });
      const lo = Math.min(...seen.filter(v => v >= 0)), end = seen[seen.length - 1];
      report(lo < 0.9 && end === 1, `QR belirme animasyonu (hareketi azalt kapalı): en düşük opaklık ${lo.toFixed(2)} → ${end}`);
      const r2 = await open('multi', 1280, 720, { rm: true, hash: 'ozet' });
      await r2.click('.card__next'); await sleep(30);
      const still = await r2.evaluate(() => +getComputedStyle(document.querySelector('.step--quiz .qr')).opacity);
      report(still === 1, `hareketi azalt açıkken QR doğrudan görünüyor (opaklık ${still})`);
      await r2.close();
      await p.close();
    }
    { // Tek dosya, internetsiz.
      const p = await open('single', 1280, 720, { offline: true, hash: 'quiz' });
      const el = await p.$('.step--quiz .qr__img');
      const d = el ? await decode(await snap(p, '.step--quiz .qr__img')) : { text: null };
      report(d.text === TEST_URL && !p.errs.length, `dist/single internetsiz: QR ${el ? 'görünüyor' : 'YOK'}, çözülen “${d.text}”${p.errs.length ? ' · ' + p.errs[0] : ''}`);
      await p.close();
    }
    const headers = fs.readFileSync(path.join(DIST, 'multi/_headers'), 'utf8');
    report(headers.includes("img-src 'self' data:; connect-src 'self'") && !/qr|forms\.gle/i.test(headers), 'CSP değişmedi (img-src self data:, connect-src self)');
    try { execFileSync(process.execPath, [path.join(ROOT, 'scripts/smoke.mjs')], { cwd: ROOT, stdio: 'pipe' }); report(true, 'QR’lı derlemede smoke geçti'); }
    catch (e) { report(false, 'QR’lı derlemede smoke: ' + String(e.stdout).split('\n').filter(l => l.startsWith('KALDI')).slice(0, 3).join(' | ')); }
    await dec.close();
  } finally {
    restore();
    build();
  }
  report(fs.readFileSync(CLOSING, 'utf8') === orig, 'closing.js eski hâline döndü; yeniden derlendi');
}

await browser.close();
server.close();
console.log(fail ? `\n${fail} kontrol kaldı` : '\nHepsi geçti');
process.exit(fail ? 1 : 0);
