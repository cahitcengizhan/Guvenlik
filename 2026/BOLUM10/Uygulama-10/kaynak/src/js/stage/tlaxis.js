// Ortak zaman çizgisi (DUZELTME_LISTESI madde 2, V3_6_ZERODAY_LAB.md § 3.1). Zero-Day kavramı ve Zero-Day Sen dene aynı
// bileşeni kullanır. Kurallar: olay etiketlerinin hepsi tek sırada, her biri kendi noktasına ortalı, en çok iki satır;
// etiket genişliği nokta aralığını aşmaz (gerekirse yazı bir kademe küçülür, en küçük boyutun altına inmez). Bantlar
// eksenin üzerine ortalıdır (eksen bandın ortasından geçer), noktalar bandın üstünde durur. Bant adı bandın ortasında:
// bandın hemen üstünde (above) ya da içinde (inside; sığmazsa hemen altında), bant renginde. Dikey biçimde (telefon)
// eksen yukarıdan aşağı iner, etiketler noktaların sağındadır.
import { T } from './icons.js';
import { esc } from '../core/util.js';

const CW = 0.56; // ortalama harf genişliği / yazı boyu

// Etiketi en dengeli iki satıra böler (tek kelimeyse tek satır).
export function twoLines(s) {
  const w = String(s).split(' ');
  let best = [s], m = String(s).length;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), L = Math.max(a.length, b.length);
    if (L < m) { m = L; best = [a, b]; }
  }
  return best;
}
export const textW = (s, size) => String(s).length * size * CW;

// o: { x, y, len, d0, d1, vertical, equal, events: [{ d, text, id, big }], labels: 'above' | 'below', s, min, bandH,
//      ticks: { every, labelEvery } }. Dönen: { at(d), svg (eksen + çentikler + olaylar), band(b), size }.
export function makeAxis(o) {
  const { x, y, len, d0 = 0, d1 = 100, vertical = false, bandH = 22 } = o;
  const ev = o.events || [];
  const at = o.equal ? (d => (vertical ? y : x) + (ev.length > 1 ? (d / (ev.length - 1)) * len : 0)) : (d => (vertical ? y : x) + ((d - d0) / (d1 - d0)) * len);
  // Yazı boyu: komşu iki etiketin yarı genişlikleri aralarına sığana kadar bir kademe (2 birim) küçülür.
  const gaps = ev.slice(1).map((e, i) => Math.abs(at(o.equal ? i + 1 : e.d) - at(o.equal ? i : ev[i].d)));
  let s = o.s || 18;
  const wOf = e => Math.max(...twoLines(e.text).map(l => textW(l, s)));
  const crowded = () => gaps.some((g, i) => (wOf(ev[i]) + wOf(ev[i + 1])) / 2 > g - 10);
  if (!vertical) while (crowded() && s > (o.min || 13)) s -= 2;
  const pt = (e, i) => at(o.equal ? i : e.d);
  let svg = vertical ? `<path class="axis" d="M${x} ${y} V${y + len}"/>` : `<path class="axis" d="M${x} ${y} H${x + len}"/>`;
  if (o.ticks) {
    const { every, labelEvery = every } = o.ticks;
    for (let d = d0; d <= d1; d += every) {
      const p = at(d), big = d % labelEvery === 0;
      svg += vertical ? `<path class="tick" d="M${x - (big ? 8 : 5)} ${p} H${x + (big ? 8 : 5)}"/>` : `<path class="tick" d="M${p} ${y - (big ? 8 : 5)} V${y + (big ? 8 : 5)}"/>`;
      if (big) svg += vertical ? T(x - 18, p + 5, String(d), { s: s - 3, c: 't-mute', a: 'end' }) : T(p, y + bandH / 2 + s + 6, String(d), { s: s - 3, c: 't-mute' });
    }
  }
  const up = o.labels !== 'below';
  ev.forEach((e, i) => {
    const p = pt(e, i), r = e.big ? 11 : 7, lines = twoLines(e.text);
    const cls = 'tl-ev' + (e.big ? ' tl-ev--big' : '') + (e.cls ? ' ' + e.cls : '');
    if (vertical) {
      svg += `<g class="${cls}" id="${e.id || 'ev' + i}" data-ev="${i}"><circle class="tl-ev__dot" cx="${x}" cy="${p}" r="${r}"/>` +
        lines.map((l, k) => T(x + 22, p + 6 + (k - (lines.length - 1) / 2) * (s + 3), esc(l), { s, w: 600, a: 'start' })).join('') + '</g>';
    } else {
      const lineY = up ? y - bandH / 2 - 8 : y + bandH / 2 + 8, top = up ? lineY - 12 - (lines.length - 1) * (s + 3) : lineY + 12 + s;
      svg += `<g class="${cls}" id="${e.id || 'ev' + i}" data-ev="${i}"><path class="tl-ev__line" d="M${p} ${y} V${lineY + (up ? -6 : 6)}"/>` +
        `<circle class="tl-ev__dot" cx="${p}" cy="${y}" r="${r}"/>` + lines.map((l, k) => T(p, top + k * (s + 3), esc(l), { s, w: 600 })).join('') + '</g>';
    }
  });
  // Bant: eksenin üzerine ortalı dikdörtgen; adı bandın üstünde ya da içinde (sığmazsa altında).
  const band = b => {
    const a = at(b.from), z = at(b.to), w = Math.max(0, z - a), ls = b.s || s - 4;
    if (!w) return `<g id="${b.id}"></g>`;
    const rect = vertical ? `<rect class="tl-band ${b.cls}" x="${x - bandH / 2}" y="${a}" width="${bandH}" height="${w}" rx="4"/>` : `<rect class="tl-band ${b.cls}" x="${a}" y="${y - bandH / 2}" width="${w}" height="${bandH}" rx="4"/>`;
    if (!b.label) return `<g id="${b.id}">${rect}</g>`;
    const fits = textW(b.label, ls) + 8 <= w;
    const tx = vertical ? x - bandH / 2 - 10 : (a + z) / 2;
    const ty = vertical ? (a + z) / 2 + 5 : b.place === 'above' ? y - bandH / 2 - 8 : fits ? y + ls * 0.36 : y + bandH / 2 + ls + 4;
    const txt = T(tx, ty, esc(b.label), { s: ls, w: 700, c: `tl-band__t ${b.cls}${fits && b.place !== 'above' && !vertical ? ' is-in' : ''}`, a: vertical ? 'end' : 'middle' });
    return `<g id="${b.id}">${rect}${txt}</g>`;
  };
  return { at, svg, band, size: s };
}
