// Zero-Day · Sen dene sahnesi (V3_6_ZERODAY_LAB.md § 3): “İki saldırı, bir zaman çizgisi”. Üstte ortak zaman çizgisi
// (stage/tlaxis.js, gün 0–200): altı olay eksenin üstünde tek sırada, bantlar eksene ortalı; eksenin altında ayrı satırlarda
// sığmayan bant adı, 50'şer günlük sayılar, “Bugün” göstergesi ve “Yaman” bayrağı (hiçbiri birbirine binmez). Ortada kurum
// ağı (4 bölüm × 10 bilgisayar; telefonda 2 × 2), sağda İnternet; altta iki sonuç satırı. Bütün durum paint() ile st'den
// yeniden çizilir (geri sarılabilir): day gün, x/y sonuçlar (-1 = —), seg, edr, patch (yama günü), flash, end.
import { T } from '../stage/icons.js';
import { makeAxis, textW } from '../stage/tlaxis.js';
import { esc } from '../core/util.js';

const PHONE = () => typeof matchMedia === 'function' && matchMedia('(max-width: 759px)').matches;
export const EVENTS = [[0, 'Hata koda girer', 'Hata'], [30, 'Saldırgan bulur', 'Bulur'], [60, 'Hedefli saldırı', 'Saldırı'], [100, 'Yama çıkar', 'Yama'], [131, 'Exploit açılır', 'Exploit'], [159, 'Solucan gelir', 'Solucan']];
export const END = 170;
// Önlemlere göre kayıp (V3_6 § 4): hiçbiri 40, ağ bölümleme 10 (yalnız Bölüm 1), EDR 4, ikisi 1.
export const loss = (seg, edr) => (seg && edr ? 1 : seg ? 10 : edr ? 4 : 40);

function geo(ph) {
  return ph
    ? { W: 720, H: 1180, ax: { x: 50, y: 170, len: 620, s: 26, min: 18 }, sec: [[40, 420], [380, 420], [40, 660], [380, 660]], sw: 300, sh: 200, cloud: [620, 380], res: [920, 1030], gx: [40], fs: 22 }
    : { W: 1280, H: 720, ax: { x: 90, y: 150, len: 1060, s: 24, min: 18 }, sec: [[70, 370], [310, 370], [550, 370], [790, 370]], sw: 220, sh: 150, cloud: [1130, 440], res: [574, 636], gx: [70, 500], fs: 20 };
}
// Bilgisayarlar: her bölümde 2 sıra × 5.
const pcs = g => Array.from({ length: 40 }, (_, i) => { const s = Math.floor(i / 10), k = i % 10, [bx, by] = g.sec[s], cw = (g.sw - 12) / 5; return { s, x: bx + cw * (k % 5) + cw / 2, y: by + 44 + Math.floor(k / 5) * (g.sh > 160 ? 70 : 54) }; });

// “yaman gün Z’deydi”: Z’deydi / ’daydı / ’teydi / ’taydı (son okunan kelimeye göre).
const U = { 0: 'da', 1: 'de', 2: 'de', 3: 'te', 4: 'te', 5: 'te', 6: 'da', 7: 'de', 8: 'de', 9: 'da' };
const D = { 1: 'da', 2: 'de', 3: 'da', 4: 'ta', 5: 'de', 6: 'ta', 7: 'te', 8: 'de', 9: 'da' };
export const loc = n => `${n}’${n % 10 ? U[n % 10] : n % 100 ? D[(n % 100) / 10] : 'de'}`;
export const zday = n => loc(n) + (/a$/.test(loc(n)) ? 'ydı' : 'ydi');

export default {
  id: 'zdlab',
  get w() { return PHONE() ? 720 : 1280; },
  get h() { return PHONE() ? 1180 : 720; },
  label: 'Zero-Day laboratuvarı: zaman çizgisi ve 40 bilgisayarlı kurum ağı',
  layout: { net: [560, 400], tl: [620, 150], cloud: [1130, 405], b1: [180, 400] },
  radius: { net: 260 },
  state: () => ({ day: 0, x: -1, y: -1, seg: 0, edr: 0, patch: 190, flash: 0, end: 0, fin: 0 }),

  render(sc) {
    const ph = sc.W < 1000, g = geo(ph), L = sc.opts.labels || {};
    sc.n.cloud = g.cloud; sc.n.b1 = [g.sec[0][0] + g.sw / 2, g.sec[0][1] + g.sh / 2]; sc.n.net = ph ? [360, 620] : [560, 400];
    const ax = makeAxis({ ...g.ax, d0: 0, d1: 200, bandH: 22, labels: 'above', ticks: { every: 20, labelEvery: 50 },
      events: EVENTS.map(([d, full, short], i) => ({ d, text: ph ? short : full, id: 'zev' + i, big: d === 60 || d === 159 })) });
    // Eksenin altındaki satırlar yazı boyundan: sayılar (bileşen) → sığmayan bant adı → Bugün → Yaman bayrağı.
    const num = g.ax.y + 11 + ax.size + 6;
    sc.rows = [num + ax.size + 2, num, num + ax.size + 46, num + ax.size + 86];
    sc.ax = ax; sc.g = g; sc.pcs = pcs(g);
    const sec = g.sec.map(([x, y], s) => `<rect class="zsec" id="zsec${s}" x="${x}" y="${y}" width="${g.sw - 12}" height="${g.sh}" rx="10"/>${T(x + (g.sw - 12) / 2, y + g.sh + 22, `Bölüm ${s + 1}`, { s: g.fs - 3, c: 't-mute' })}`).join('');
    const pc = sc.pcs.map((p, i) => `<g class="zpc" id="zp${i}" transform="translate(${p.x},${p.y})"><rect class="zpc__b" x="-15" y="-13" width="30" height="21" rx="3"/><path class="zpc__s" d="M-19 10h38l-4 5h-30z"/><text class="zpc__i" y="2" text-anchor="middle" font-size="13" font-weight="700"></text></g>`).join('');
    const [cx, cy] = g.cloud;
    const res = r => { const [ax0, bx, by, cx, cy] = g.gx.length > 1 ? [g.gx[0], g.gx[1], 0, g.gx[1], 26] : [g.gx[0], g.gx[0], 30, g.gx[0], 60];
      return `<g id="zres${r}" class="zres">${T(ax0, g.res[r], '', { s: g.fs, w: 700, a: 'start', id: `zr${r}a` })}${T(bx, g.res[r] + by, '', { s: g.fs, w: 700, a: 'start', id: `zr${r}b` })}${T(cx, g.res[r] + cy, '', { s: g.fs - 3, a: 'start', id: `zr${r}c` })}</g>`; };
    return `<g id="zbands"></g>${ax.svg}` +
      `<g id="ztoday"><path class="ztoday__m" d="M0 -9 L8 4 H-8 Z"/>${T(0, 26, '', { s: g.fs - 2, w: 700, c: 't-m', id: 'ztoday-t' })}</g>` +
      `<g id="zflag" class="zflag"><path class="zflag__p" d="M0 -14 V12"/><path class="zflag__f" d="M0 -14 L16 -8 L0 -2 Z"/>${T(22, 2, '', { s: g.fs - 2, w: 700, c: 't-m t-def', a: 'start', id: 'zflag-t' })}${T(22, 24, L.late || '', { s: g.fs - 5, c: 't-mute', a: 'start', id: 'zflag-n' })}</g>` +
      T(g.sec[0][0], g.sec[0][1] - 20, L.net || 'Kurum ağı', { s: g.fs - 3, w: 700, c: 't-mute', a: 'start' }) + sec + `<g id="zspread"></g>` + pc +
      `<path id="zpath" class="zpath" d="M${cx - 40} ${cy - 6} C${cx - 260} ${cy - 150}, ${sc.n.b1[0] + 180} ${g.sec[0][1] - 90}, ${sc.n.b1[0]} ${g.sec[0][1] - 4}" style="opacity:0"/>` +
      `<g class="zcloud"><ellipse cx="${cx}" cy="${cy}" rx="62" ry="34"/>${T(cx, cy + 6, L.internet || 'İnternet', { s: g.fs - 2, w: 700 })}</g>` +
      res(0) + res(1) +
      `<g id="zreal" class="zreal" role="button" tabindex="0" aria-label="${L.realLabel || 'Gerçekte'}">${T(g.W - 24, g.H - 20, `ⓘ ${L.realLabel || 'Gerçekte'}`, { s: g.fs - 3, w: 700, a: 'end', c: 't-con' })}</g>`;
  },

  paint(sc, st) {
    const g = sc.g, ax = sc.ax, L = sc.opts.labels || {}, day = Math.max(0, Math.min(END, st.day)), Z = st.patch;
    // Bantlar: gri 0–30 · kırmızı 30–100 · amber 100 → yaman · yeşil yaman → 200. Eksendeki olay noktaları bandın içinde
    // olduğu için adlar sığmaz; hepsi eksenin hemen altındaki kendi satırında, bandın ortasında (çakışırsa sağa kayar).
    const bands = [[0, 30, 'is-gray', L.b0], [30, 100, 'is-atk', L.b1], [100, Z, 'is-warn', L.b2], [Z, 200, 'is-def', L.b3]];
    let html = bands.map(([from, to, cls], i) => ax.band({ id: 'zb' + i, from, to, cls, label: '' })).join('');
    const ls = Math.max(13, ax.size - 4);
    let lastR = -Infinity;
    for (const [from, to, cls, lab] of bands) {
      if (to <= from || !lab) continue;
      const w = textW(lab, ls), left = Math.max((ax.at(from) + ax.at(to)) / 2 - w / 2, lastR + 12);
      lastR = left + w;
      html += T(left + w / 2, sc.rows[0], esc(lab), { s: ls, w: 700, c: 'tl-band__t ' + cls });
    }
    sc.q('#zbands').innerHTML = html;
    const tx = ax.at(day), tt = sc.q('#ztoday-t');
    sc.q('#ztoday').setAttribute('transform', `translate(${tx},${sc.rows[2] - 20})`);
    tt.textContent = st.end ? `${L.end || 'Senaryo sonu'} · ${L.day || 'gün'} ${END}` : `${L.today || 'Bugün'}: ${L.day || 'gün'} ${Math.round(day)}`;
    tt.setAttribute('text-anchor', tx < g.ax.x + 100 ? 'start' : tx > g.ax.x + g.ax.len - 150 ? 'end' : 'middle');
    const late = Z > END, fx = ax.at(Z), right = fx > g.ax.x + g.ax.len - 220, flag = sc.q('#zflag');
    flag.setAttribute('transform', `translate(${fx},${sc.rows[3]})`);
    flag.classList.toggle('is-late', late);
    for (const id of ['#zflag-t', '#zflag-n']) { const t = sc.q(id); t.setAttribute('x', right ? -8 : 22); t.setAttribute('text-anchor', right ? 'end' : 'start'); }
    sc.q('#zflag-t').textContent = `${L.mine || 'Yaman'}: ${L.day || 'gün'} ${Z}`;
    sc.q('#zflag-n').style.opacity = late ? 1 : 0;
    for (let s = 0; s < 4; s++) sc.q('#zsec' + s).classList.toggle('is-wall', !!st.seg);
    // Bilgisayarlar: ele geçirildi (gün 60–100), şifrelendi (gün 159+), EDR durdurdu (yayılmanın kesildiği ilk bilgisayar),
    // yamalı (yaman ≤ bugün).
    const owned = st.x >= 0 && day >= 60 && day < 100 ? st.x : 0, enc = st.y >= 0 && day >= 159 ? st.y : 0, patched = day >= Z;
    const stop = n => st.edr && n > 0 && n < 40 && !(st.seg && n === 10) ? n : -1, s60 = stop(owned), s159 = stop(enc);
    sc.pcs.forEach((p, i) => {
      const el = sc.q('#zp' + i), isEnc = i < enc, isOwned = i < owned, edrStop = i === s60 || i === s159;
      const cls = isEnc ? 'is-enc' : isOwned ? 'is-owned' : edrStop ? 'is-edr' : patched ? 'is-patched' : st.edr ? 'has-edr' : '';
      el.setAttribute('class', 'zpc' + (cls ? ' ' + cls : ''));
      el.querySelector('text').textContent = isEnc ? '🔒' : isOwned ? '👁' : edrStop ? '✕' : patched ? '✓' : st.edr ? 'E' : '';
    });
    sc.q('#zpath').style.opacity = (day >= 60 && day < 66) || (day >= 159 && day < 165) ? 0.9 : 0;
    // Sonuç satırları (oynatılmadan önce —).
    const x = st.x >= 0 && (day >= 60 || !!st.fin), y = st.y >= 0 && (day >= 159 || !!st.fin);
    const rows = [
      [L.r60, x ? `${st.x} / 40 ${L.owned}` : '—', x ? `· ${L.nopatch}` : '', x ? (st.x >= 40 ? 'atk' : st.x > 1 ? 'warn' : 'def') : 'mute', 'mute'],
      [L.r159, y ? `${st.y} / 40 ${L.enc}` : '—', y ? `· ${(Z <= 158 ? L.before : L.after).replace('{z}', zday(Z))}` : '', y ? (st.y > 0 ? 'atk' : 'def') : 'mute', y ? (Z <= 158 ? 'def' : 'atk') : 'mute'],
    ];
    rows.forEach(([a, b, c, tone, ctone], r) => {
      sc.q(`#zr${r}a`).textContent = a || '';
      const bb = sc.q(`#zr${r}b`); bb.textContent = b; bb.setAttribute('class', 't-m t-' + tone);
      const cc = sc.q(`#zr${r}c`); cc.textContent = c; cc.setAttribute('class', 't-' + ctone);
      sc.q('#zres' + r).classList.toggle('is-flash', st.flash === r + 1);
    });
  },
};
