// v3.1 kabul testleri (V3_1_ANLATIM.md § 5): tanım adımı (soru, tanım, 4 kart), saldırı/önlem paneli (amaç, biriken
// numaralı adımlar, ← ile geri dönüş, son önlem beat'inde "Neden işe yarar?"), sahnede balon yerine numara, panelin
// 1280×720 ve 1920×1080'de kaydırmadan sığması, 390 px telefonda panelin sahnenin altında olması.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist'), SHOTS = path.join(DIST, 'shots');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
const { STEPS, TOPICS } = await import(pathToFileURL(path.join(ROOT, 'src/js/deck/steps.js')).href);
const server = http.createServer((req, res) => {
  if (req.url === '/favicon.ico') { res.writeHead(204); return res.end(); }
  const f = path.join(DIST, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(DIST) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const BASE = `http://localhost:${server.address().port}/multi/`;
let fail = 0;
const report = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'GEÇTİ' : 'KALDI'} ${msg}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

async function open(w, h, rm = true) {
  const p = await browser.newPage();
  p.errs = [];
  p.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type())) p.errs.push(m.text()); });
  p.on('pageerror', e => p.errs.push(e.message));
  await p.setViewport({ width: w, height: h, hasTouch: w < 760, isMobile: w < 760 });
  if (rm) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(BASE + '#acilis', { waitUntil: 'networkidle0' });
  return p;
}
const go = async (p, id) => { await p.evaluate(x => { location.hash = x; }, '#' + id); await p.waitForFunction(x => location.hash === x, {}, '#' + id); await sleep(250); };
const key = async (p, k, n = 1) => { for (let i = 0; i < n; i++) { await p.keyboard.press(k); await sleep(60); } await sleep(150); };

report(STEPS.length === 85 && TOPICS.every(t => STEPS[STEPS.findIndex(s => s.topic === t)].id === t.id + '-tanim'), `her konu -tanim adımıyla başlıyor; adım sayısı ${STEPS.length}`);

// 1) Tanım adımı: soru, tanım ve 4 kart (10 konu).
{
  const p = await open(1280, 720);
  for (const t of TOPICS) {
    await go(p, t.id + '-tanim'); await key(p, 'ArrowRight', 2);
    const r = await p.evaluate(() => { const el = document.querySelector('#stage .step--define'); const vis = e => e && getComputedStyle(e).visibility !== 'hidden'; return { q: el?.querySelector('.title')?.textContent, def: vis(el?.querySelector('.define__def')), facts: [...(el?.querySelectorAll('.fact') || [])].filter(vis).length, eye: el?.querySelector('.eyebrow')?.textContent, over: el ? el.scrollHeight > el.clientHeight + 2 : true }; });
    report(r.q === t.define.q && r.def && r.facts === 4 && /Nedir\?/.test(r.eye) && !r.over, `${t.id}-tanim · “${r.q}”, tanım, ${r.facts} kart, “${r.eye}”${r.over ? ' · TAŞIYOR' : ''}`);
    if (t.id === 'syn') await p.screenshot({ path: path.join(SHOTS, 'anlatim-syn-tanim.png') });
  }
  report(!p.errs.length, `tanım adımlarında konsol ${p.errs.length ? p.errs.slice(0, 2).join(' | ') : 'temiz'}`);
  await p.close();
}

// 2) Panel: 1280×720 ve 1920×1080, bütün saldırı/önlem adımları.
for (const [w, h] of [[1280, 720], [1920, 1080]]) {
  const p = await open(w, h);
  let bad = [];
  for (const s of STEPS.filter(x => x.type === 'scene')) {
    await go(p, s.id);
    const n = s.beats, counts = [];
    for (let k = 1; k <= n; k++) { await key(p, 'ArrowRight'); counts.push(await p.evaluate(() => document.querySelectorAll('#panel .narr__list li:not(.is-later)').length)); }
    const end = await p.evaluate(() => {
      const box = document.querySelector('#panel'), b = document.querySelector('#stage .balloon');
      const font = parseFloat(getComputedStyle(document.querySelector('#panel .narr__list li')).fontSize);
      return { goal: !!document.querySelector('#panel .narr__goal')?.textContent, why: !!document.querySelector('#panel .narr__why.is-on'), fits: box.scrollHeight <= box.clientHeight + 1, font,
        balloonText: b && !b.hidden && !b.classList.contains('balloon--num'), num: b && !b.hidden ? b.textContent : '' };
    });
    await key(p, 'ArrowLeft');
    const back = await p.evaluate(() => document.querySelectorAll('#panel .narr__list li:not(.is-later)').length);
    const ok = end.goal && counts.every((c, i) => c === i + 1) && back === n - 1 && (s.phase === 'attack' || end.why) && end.fits && !end.balloonText && (w < 1900 || end.font >= 22);
    if (!ok) bad.push(`${s.id} (${JSON.stringify({ ...end, counts, back })})`);
    if (w === 1280 && ['dos-saldiri', 'spoof-onlem'].includes(s.id)) { await key(p, 'ArrowRight'); await p.screenshot({ path: path.join(SHOTS, `anlatim-${s.id}-${w}.png`) }); }
  }
  report(!bad.length, `${w}×${h} · 20 saldırı/önlem adımında amaç, biriken adımlar, ← ile geri dönüş, “Neden işe yarar?”, balon yok, panel kaydırmadan sığıyor${w > 1900 ? ' (yazı ≥ 22 px)' : ''}${bad.length ? ' · ' + bad.slice(0, 2).join(' | ') : ''}`);
  report(!p.errs.length, `${w}×${h} · konsol ${p.errs.length ? p.errs.slice(0, 2).join(' | ') : 'temiz'}`);
  await p.close();
}

// 3) Hareket açıkken numara düğümün yanında görünüyor.
{
  const p = await open(1280, 720, false);
  await go(p, 'syn-saldiri'); for (let k = 0; k < 2; k++) { await p.keyboard.press('ArrowRight'); await sleep(6000); }
  const r = await p.evaluate(() => { const b = document.querySelector('#stage .balloon'); return { num: b && !b.hidden && b.classList.contains('balloon--num') ? b.textContent : null }; });
  report(r.num === '2', `sahnede balon yerine aktif adımın numarası (“${r.num}”)`);
  await p.close();
}

// 4) Telefon: panel sahnenin altında.
{
  const p = await open(390, 844);
  await go(p, 'arp-saldiri'); await key(p, 'ArrowRight', 2);
  const r = await p.evaluate(() => { const st = document.querySelector('#stage').getBoundingClientRect(), pn = document.querySelector('#panel').getBoundingClientRect(); return { below: pn.top >= st.bottom - 1, w: Math.round(pn.width) }; });
  report(r.below, `390×844 · panel sahnenin altında (genişlik ${r.w} px)`);
  await p.screenshot({ path: path.join(SHOTS, 'anlatim-390-arp-saldiri.png'), fullPage: true });
  report(!p.errs.length, `390×844 · konsol ${p.errs.length ? p.errs.slice(0, 2).join(' | ') : 'temiz'}`);
  await p.close();
}

// V3_8 B.5: terimler. Replay kavramında NTLM, Zero-Day kavramında Exploit tıklanınca kart açılır; her konunun Nedir?
// adımında terim kutusu; Terimler sözlüğü Esc ile açılır ve arama çalışır; kart koyu temada okunur, telefonda taşmaz.
{
  const { TOPIC_TERMS } = await import(pathToFileURL(path.join(ROOT, 'src/js/content/glossary.js')).href);
  for (const [w, h, dark] of [[1280, 720, false], [1280, 720, true], [390, 844, false]]) {
    const p = await open(w, h);
    if (dark) { await p.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); }
    const tag = `${w}×${h}${dark ? ' koyu' : ''}`;
    for (const [id, term, name] of [['replay-kavram', 'ntlm', 'NTLM'], ['zeroday-kavram', 'exploit', 'Exploit']]) {
      await go(p, id); await key(p, 'ArrowRight', 4); await go(p, id); await key(p, 'ArrowRight', 4);
      const r = await p.evaluate(t => {
        const b = document.querySelector(`#stage .term[data-term="${t}"], #panel .term[data-term="${t}"]`);
        if (!b) return null;
        b.scrollIntoView({ block: 'center' }); b.click();
        const pop = document.querySelector('#termpop'), r = pop.getBoundingClientRect(), cs = getComputedStyle(pop);
        return { open: !pop.hidden, name: pop.querySelector('b')?.textContent, def: pop.querySelector('span')?.textContent.length, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, w: Math.round(r.width), fg: cs.color, bg: cs.backgroundColor };
      }, term);
      report(r && r.open && r.name === name && r.def > 20 && r.inside && r.w <= 320 && r.fg !== r.bg, `${tag} · ${id}: “${name}” tıklanınca kart açılıyor${r ? ` (${r.w} px, ekranda ${r.inside ? 'tam' : 'TAŞIYOR'})` : ' · TERİM YOK'}`);
      await p.keyboard.press('Escape'); await sleep(150);
    }
    if (!dark && w === 1280) {
      let boxes = 0;
      for (const [t, ids] of Object.entries(TOPIC_TERMS)) {
        if (t === 'final') continue;
        await go(p, `${t}-tanim`); await key(p, 'ArrowRight', 2);
        const got = await p.evaluate(() => { const b = document.querySelector('#stage .tbox'), s = document.querySelector('#stage .step').getBoundingClientRect(); return b ? { ids: [...b.querySelectorAll('.term')].map(x => x.dataset.term), out: b.getBoundingClientRect().bottom > s.bottom + 1 } : null; });
        if (got && got.ids.join() === ids.join() && !got.out) boxes++; else console.log('  terim kutusu:', t, JSON.stringify(got));
      }
      report(boxes === Object.keys(TOPIC_TERMS).length - 1, `${tag} · 10 konunun Nedir? adımında B.4 terim kutusu, taşmasız (${boxes}/10)`);
      await p.keyboard.press('Escape'); await sleep(300);
      await p.click('#overview [data-gloss]'); await sleep(300);
      const all = await p.evaluate(() => document.querySelectorAll('.gl__row').length);
      await p.type('#gl-q', 'nonce'); await sleep(200);
      const hit = await p.evaluate(() => [...document.querySelectorAll('.gl__row')].filter(r => !r.hidden).map(r => r.querySelector('b').textContent));
      await p.click('.gl__part[data-part="1"]'); await sleep(100);
      report(all >= 100 && hit.includes('Nonce'), `${tag} · Terimler sözlüğü Esc → “Terimler sözlüğü” ile açılıyor: ${all} terim; “nonce” araması → ${hit.join(', ')}`);
      await p.keyboard.press('Escape'); await sleep(200);
    }
    report(!p.errs.length, `${tag} · terimler · konsol ${p.errs.length ? p.errs.slice(0, 2).join(' | ') : 'temiz'}`);
    await p.close();
  }
}

await browser.close();
server.close();
console.log(fail ? `\n${fail} madde kaldı` : '\nHepsi geçti');
process.exit(fail ? 1 : 0);
