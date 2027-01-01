// Sen dene testi (V3_3 § 5). Her konu yeni bir tarayıcıda (temiz localStorage, ad girilmeden):
// 1) Ana akış (1280×720 ve 1920×1080): yönlendirici görevde hedef kontrol nabız atar, hedef görevde atmaz; görev
//    tamamlanır; balon görevin (hedef görevde kullanılan kontrolün) done metnini kesmeden gösterir, sahne dışına taşmaz,
//    sahnedeki metinlerin üstüne binmez; görev sonrası durum etiketi beklenen durumda. Görevler bitince kontroller
//    toplanmaz, liste tek satıra katlanır, Serbest deney ve 2 meydan okuma görünür, "Cevabı gör" çalışır; kontrol
//    sorusu ve Tamamlandı kartı. Her görevden sonra ekran görüntüsü (lab-<konu>-<görev>-<genişlik>.png).
// 2) Hedef görevin kabul edilen her yolu ayrı bir tarayıcıda (önceki görevler hazır sayılır): kendi done balonu ve
//    durum etiketi.
// 3) lab-live.mjs: her kontrol 1 sn içinde sahnede görünür değişiklik ve günlük satırı; Secure senaryosu; sıfırlama;
//    ⓘ kartı; kod incelemesi (yalnızca paint() çağıran işleyici ve sessiz prep() yok).
// Kullanım: node scripts/lab-test.mjs [konu …]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { RECIPES } from './lab-recipes.mjs';
import { scanText } from './text-scan.mjs';
import { liveChecks } from './lab-live.mjs';
import { acceptChecks } from './lab-accept.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SHOTS = path.join(DIST, 'shots');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
const { TOPICS, FINAL } = await import(pathToFileURL(path.join(ROOT, 'src/js/deck/steps.js')).href);
const ALL = [...TOPICS, FINAL];
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ALL.map(t => t.id).filter(id => RECIPES[id]);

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

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
let fail = 0;
const report = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'} ${msg}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// lab.js'teki doneText ile aynı kural.
function doneText(spec, task, via) {
  if (task.done && typeof task.done === 'object') return task.done[via] || task.done.default || '';
  const c = via && (spec.controls || []).find(k => k.id === via);
  return (task.goal && c?.done) || task.done || '';
}

// Yeni sayfa; pre verilirse o görevler localStorage'da tamamlanmış sayılır.
async function open(ctx, id, size, pre) {
  const page = await ctx.newPage();
  page.errs = [];
  page.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) page.errs.push(m.text()); });
  page.on('pageerror', e => page.errs.push(e.message));
  await page.setViewport({ width: size[0], height: size[1], hasTouch: size[0] < 760, isMobile: size[0] < 760 });
  await page.goto(BASE + `#${id}-dene`, { waitUntil: 'networkidle0' });
  if (pre) {
    await page.evaluate((id, tasks) => {
      const s = JSON.parse(localStorage.getItem('bt3051sim3') || 'null') || { v: 3, name: '', no: '', done: {}, last: '', prefs: { theme: 'light', rm: false, sound: true, quality: 'auto' } };
      s.done[id] = { tasks, quiz: 0, at: 0, ch: [] };
      localStorage.setItem('bt3051sim3', JSON.stringify(s));
    }, id, pre);
    await page.reload({ waitUntil: 'networkidle0' });
  }
  await sleep(500);
  return page;
}

function helpers(page) {
  const sel = s => (s.startsWith('[') || s.startsWith('.') || s.startsWith('#') ? s : `[data-ctl="${s}"]`);
  const h = {
    page, sleep,
    click: s => page.click(sel(s)),
    seg: (id, v) => page.click(`[data-ctl="${id}"] [data-v="${v}"]`),
    range: (id, v) => page.evaluate((id, v) => { const i = document.querySelector(`[data-ctl="${id}"] input`); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, id, v),
    type: (s, t) => page.type(s, t),
    state: () => page.evaluate(() => document.querySelector('.labstatus')?.dataset.state || ''),
    waitState: (want, ms = 3000) => page.waitForFunction(w => document.querySelector('.labstatus')?.dataset.state === w, { timeout: ms }, want).then(() => true).catch(() => false),
    waitDone: (tid, ms) => page.waitForFunction(x => document.querySelector(`.task[data-t="${x}"]`)?.classList.contains('is-done'), { timeout: ms }, tid).then(() => true).catch(() => false),
    // Sahnede iki düğüm arasındaki çizgi boyunca fareyi gezdirir (paketin üzerine gelmek için).
    async sweep(a, b, until, ms = 15000) {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        const pts = await page.evaluate((a, b) => {
          const r = id => { const e = document.querySelector(`#stage .scene [data-n="${id}"]`)?.getBoundingClientRect(); return e ? [e.left + e.width / 2, e.top + e.height / 2] : null; };
          return [r(a), r(b)];
        }, a, b);
        if (!pts[0] || !pts[1]) return false;
        for (let k = 0.1; k <= 0.9; k += 0.04) {
          await page.mouse.move(pts[0][0] + (pts[1][0] - pts[0][0]) * k, pts[0][1] + (pts[1][1] - pts[0][1]) * k);
          if (await until()) return true;
        }
      }
      return false;
    },
  };
  return h;
}

// Görev bitince: balon beklenen metni tam gösteriyor, kesik değil, sahnenin içinde ve sahnedeki metinlerin üstünde değil.
async function checkBalloon(page, want, file) {
  await sleep(450);
  const bal = await page.evaluate(() => {
    const b = [...document.querySelectorAll('#stage .balloon:not(.balloon--num), #stage .mail__toast')].find(x => !x.hidden && x.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
    if (!b) return null;
    const cs = getComputedStyle(b), r = b.getBoundingClientRect(), st = document.querySelector('#stage .scene-host').getBoundingClientRect();
    return {
      text: b.textContent, strip: b.classList.contains('balloon--strip'),
      cut: b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1 || cs.textOverflow === 'ellipsis' || (!!cs.webkitLineClamp && cs.webkitLineClamp !== 'none'),
      out: r.left < st.left - 1 || r.right > st.right + 1 || r.top < st.top - 1 || r.bottom > st.bottom + 1,
    };
  });
  const all = await page.evaluate(scanText, { svg: true });
  const hits = all.filter(f => f.k === 'balon' || /balloon|mail__toast/.test(f.el));
  const scene = all.filter(f => f.k === 'çakışma' && f.el.startsWith('text'));
  if (file) await page.screenshot({ path: path.join(SHOTS, file) });
  const ok = !!bal && bal.text === want && !bal.cut && !bal.out && !hits.length && !scene.length;
  const msg = `balon “${bal?.text ?? '—'}”${bal && bal.text !== want ? ` · BEKLENEN “${want}”` : ''}${bal?.cut ? ' · KESİK' : ''}${bal?.out ? ' · SAHNE DIŞINDA' : ''}${bal?.strip ? ' · alt şerit' : ''}${hits.length ? ' · ÇAKIŞMA ' + hits.map(f => f.el).join(' | ') : ''}${scene.length ? ' · SAHNE METNİ ÇAKIŞMASI ' + scene.map(f => f.el + ' “' + f.t + '”').join(' | ') : ''}`;
  return { ok, msg };
}

// 1) Ana akış.
for (const size of [[1280, 720], [1920, 1080]]) for (const id of ids) {
  const t = ALL.find(x => x.id === id), recipe = RECIPES[id], spec = t.lab;
  const tag = size[0] === 1280 ? id : `${id} @${size[0]}`;
  const ctx = await browser.createBrowserContext();
  const page = await open(ctx, id, size);
  const h = helpers(page);
  const t0 = Date.now();
  for (const task of spec.tasks) {
    const act = recipe.seq[task.id];
    if (!act) { report(false, `${tag} · ${task.id}: tarif yok`); continue; }
    const pre = await page.evaluate(tid => ({ active: document.querySelector(`.task[data-t="${tid}"]`)?.classList.contains('is-active'), pulse: !!document.querySelector('.is-target') }), task.id);
    const ok = await act(h).then(() => h.waitDone(task.id, recipe.timeout || 25000)).catch(e => { page.errs.push(String(e)); return false; });
    const pulseOk = task.goal ? !pre.pulse : pre.pulse;
    report(ok && pre.active && pulseOk, `${tag} · ${task.id}${task.goal ? ' (hedef)' : ''} “${task.text.replace(/\*\*/g, '')}” ${ok ? 'tamamlandı' : 'TAMAMLANMADI'}${pulseOk ? '' : task.goal ? ' · hedef görevde kontrol parlamamalı' : ' · hedef vurgusu yok'}`);
    const b = await checkBalloon(page, doneText(spec, task, recipe.via?.[task.id]), `lab-${id}-${task.id}-${size[0]}.png`);
    report(ok && b.ok, `${tag} · ${task.id} ${b.msg}`);
    const want = recipe.after?.[task.id];
    if (want) { const got = await h.waitState(want, 4000) ? want : await h.state(); report(got === want, `${tag} · ${task.id} sonrası durum etiketi “${got}” (beklenen “${want}”)`); }
  }
  if (size[0] === 1280) await page.screenshot({ path: path.join(SHOTS, `lab-${id}.png`) });
  // Görevler bitti: kontroller açık, liste katlandı, Serbest deney ve meydan okumalar görünür, "Cevabı gör" çalışır.
  const free = await page.evaluate(n => {
    const vis = e => !!e && !e.hidden && e.getClientRects().length > 0;
    const fold = document.querySelector('.tasks__fold'), ch = [...document.querySelectorAll('.chal__i')];
    const r = { ctl: vis(document.querySelector('.tasks__ctl')) && document.querySelectorAll('.tasks__ctl .ctl').length > 0, fold: vis(fold) && fold.textContent.startsWith(`${n} / ${n} görev ✓`), list: !vis(document.querySelector('.tasks__list')), free: vis(document.querySelector('.tasks__free')), ch: ch.length };
    const btn = ch[0]?.querySelector('[data-show]');
    btn?.click();
    r.answer = vis(ch[0]?.querySelector('.chal__a'));
    return r;
  }, spec.tasks.length);
  const freeOk = free.ctl && free.fold && free.list && free.free && free.ch === (spec.challenges || []).length && free.ch === 2 && free.answer;
  report(freeOk, `${tag} · görevler bitince kontroller açık, liste “${spec.tasks.length} / ${spec.tasks.length} görev ✓” satırına katlandı, Serbest deney (${free.ch} meydan okuma) ve “Cevabı gör” çalışıyor${freeOk ? '' : ' · ' + JSON.stringify(free)}`);
  // Kontrol sorusu: doğru seçenek.
  const quizOk = await page.evaluate(a => {
    const q = document.querySelector('.tasks__quiz');
    if (!q || q.hidden) return false;
    q.querySelector(`[data-o="${a}"]`).click();
    return true;
  }, spec.quiz.a);
  await sleep(300);
  const cardBtn = await page.evaluate(() => { const b = document.querySelector('.tasks__card'); return !!b && !b.hidden; });
  report(quizOk && cardBtn, `${tag} · kontrol sorusu çıktı, cevaplandı; “Kartını göster →” görünür`);
  const secs = (Date.now() - t0) / 1000;
  report(secs < 150, `${tag} · görevler ${secs.toFixed(0)} sn'de bitti (sınır 2,5 dk)`);
  await page.keyboard.press('ArrowRight');
  await sleep(700);
  const card = await page.evaluate(() => ({
    hash: location.hash, done: [...document.querySelectorAll('.card__tasks li')].map(li => li.classList.contains('is-done')),
    quiz: document.querySelector('.card__quiz b')?.textContent, name: document.querySelector('.card__placeholder')?.textContent,
    chal: document.querySelector('.card__chal')?.textContent || '',
  }));
  report(card.hash === `#${id}-kart` && card.done.length === spec.tasks.length && card.done.every(Boolean) && card.quiz === 'İlk denemede doğru',
    `${tag} · kart: ${card.done.filter(Boolean).length}/${card.done.length} ✓, soru “${card.quiz}”, ad yerinde “${card.name}”${card.chal ? ' · ' + card.chal : ''}`);
  if (size[0] === 1280) await page.screenshot({ path: path.join(SHOTS, `card-${id}.png`) });
  report(!page.errs.length, `${tag} · konsol ${page.errs.length ? page.errs.slice(0, 3).join(' | ') : 'temiz'}`);
  await ctx.close();
}

// 2) Hedef görevin kabul edilen her yolu (1280×720).
for (const id of ids) {
  const t = ALL.find(x => x.id === id), recipe = RECIPES[id], spec = t.lab;
  for (const [name, p] of Object.entries(recipe.paths || {})) {
    const task = spec.tasks.find(x => x.id === (p.task || spec.tasks.find(k => k.goal)?.id));
    const ctx = await browser.createBrowserContext();
    const page = await open(ctx, id, [1280, 720], p.pre);
    const h = helpers(page);
    const ok = await p.run(h).then(() => h.waitDone(task.id, recipe.timeout || 25000)).catch(e => { page.errs.push(String(e)); return false; });
    const via = p.via || name;
    const b = await checkBalloon(page, doneText(spec, task, via), `lab-${id}-yol-${via}.png`);
    const got = await h.waitState(p.state, 4000) ? p.state : await h.state();
    report(ok && b.ok && got === p.state && !page.errs.length, `${id} · hedef ${task.id} yolu “${name}”: ${ok ? 'tamamlandı' : 'TAMAMLANMADI'} · ${b.msg} · durum “${got}” (beklenen “${p.state}”)${page.errs.length ? ' · konsol ' + page.errs[0] : ''}`);
    await ctx.close();
  }
}

// 3) Canlılık, Secure, sıfırlama, ⓘ kartı ve kod incelemesi.
await liveChecks({ browser, base: BASE, report, ids, topics: ALL, root: ROOT, sleep });
// V3_6 / V3_7 kabul ölçütleri (yeniden kurgulanan Zero-Day ve Password laboratuvarları).
await acceptChecks({ browser, base: BASE, report, sleep, ids });

await browser.close();
server.close();
console.log(fail ? `\n${fail} madde kaldı` : '\nHepsi geçti');
process.exit(fail ? 1 : 0);
