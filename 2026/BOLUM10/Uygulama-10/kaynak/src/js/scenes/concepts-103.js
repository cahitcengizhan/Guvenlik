// Kavram animasyonları · 10.3 (Hijacking, Zero-Day, Memory / Buffer). Etiketler içerikten (concept.labels).
import { IC, T, W, pill } from '../stage/icons.js';
import { esc } from '../core/util.js';
import { makeAxis } from '../stage/tlaxis.js';

const PHONE = () => typeof matchMedia === 'function' && matchMedia('(max-width: 759px)').matches;

const L = sc => sc.opts.labels || {};

// K8 · Parola ve Multi-Factor Authentication ile giriş: iki kilit açılır, sunucu Cookie verir; sonraki istekler Cookie ile.
export const token = {
  w: 760, h: 820, label: 'Giriş ve oturum Cookie’si',
  layout: { u: [120, 260], s: [640, 260] },
  state: () => ({ open: 0, boxes: 0 }),
  render(sc) {
    const n = sc.n, lb = L(sc);
    const lock = (x, k, t) => `<g transform="translate(${x},150)"><rect class="lock__b" x="-26" y="0" width="52" height="44" rx="8"/><path class="lock__s" id="lk${k}" style="stroke-width:7" d="M-14 2 v-14 a14 14 0 0 1 28 0 v14"/>${T(0, 70, t, { s: 16, w: 700 })}</g>`;
    const boxes = (lb.boxes || []).map((b, i) => `<g class="cbox" id="tb${i}" style="opacity:0" transform="translate(${200 + (i % 2) * 360},${520 + Math.floor(i / 2) * 140})"><rect x="-170" y="-48" width="340" height="96" rx="12" class="cbox__r${i ? '' : ' cbox__r--now'}"/>${T(0, 8, esc(b), { s: 21, w: 700 })}</g>`).join('');
    return W(sc, 'u', 's', 0) + IC.laptop('u', ...n.u, { label: 'Kullanıcı', k: 1.7 }) + IC.server('s', ...n.s, { label: 'Site', k: 1.7 }) +
      lock(330, 0, 'Parola') + lock(430, 1, 'Multi-Factor Authentication'.split(' ')[0]) + boxes;
  },
  paint(sc, st) {
    [0, 1].forEach(k => sc.q('#lk' + k).setAttribute('transform', st.open > k * 0.5 ? 'translate(0,-10)' : ''));
    sc.qa('.cbox').forEach((b, i) => { b.style.opacity = Math.max(0, Math.min(1, st.boxes * 4 - i)); });
  },
  beats: {
    c1(sc, tl, at) {
      tl.to(sc.st, { open: 1, duration: 0.8 }, at + 0.2);
      sc.pk.add(tl, at + 1.1, { from: 's', to: 'u', col: 'con', shape: 'card', label: L(sc).cookie || 'Cookie', dur: 1000, size: 1.3 });
    },
    c2(sc, tl, at) {
      for (let i = 0; i < 3; i++) sc.pk.add(tl, at + i * 0.55, { from: 'u', to: 's', col: 'con', shape: 'card', label: i ? '' : 'istek + Cookie', dur: 900, size: 1.2 });
    },
    c3(sc, tl, at) { tl.to(sc.st, { boxes: 1, duration: 1.4, ease: 'none' }, at); },
  },
};

export const zwindow = {
  w: 760, h: 820, label: 'Zero-day penceresi ve n-day dönemi',
  layout: { tl: [380, 400] },
  state: () => ({ m: 0, zero: 0, nday: 0 }),
  // Ortak zaman çizgisi bileşeni (DUZELTME madde 2): beş olay eşit aralıklı, etiketler tek sırada noktalarının altında;
  // bantlar eksenin üzerine ortalı, adları bandın hemen üstünde. Telefonda dikey (etiketler noktaların sağında).
  render(sc) {
    const lb = L(sc), events = (lb.marks || []).map((t, i) => ({ text: t, id: 'mk' + i }));
    const ax = PHONE() ? makeAxis({ x: 330, y: 110, len: 600, vertical: true, equal: true, s: 26, bandH: 30, events })
      : makeAxis({ x: 75, y: 420, len: 610, equal: true, s: 24, min: 18, labels: 'below', bandH: 30, events });
    return ax.band({ id: 'zw', from: 1, to: 3, cls: 'is-atk', label: lb.zero || '', place: 'above', s: 22 }) +
      ax.band({ id: 'nd', from: 3, to: 4, cls: 'is-warn', label: lb.nday || '', place: 'above', s: 22 }) + ax.svg;
  },
  paint(sc, st) {
    for (let i = 0; i < 5; i++) { const g = sc.q('#mk' + i); if (g) g.style.opacity = st.m > i ? 1 : 0; }
    sc.q('#zw').style.opacity = st.zero;
    sc.q('#nd').style.opacity = st.nday;
  },
  beats: {
    c1(sc, tl, at) { tl.to(sc.st, { m: 2, duration: 1, ease: 'none' }, at); },
    c2(sc, tl, at) { tl.to(sc.st, { m: 4, duration: 1, ease: 'none' }, at); tl.to(sc.st, { zero: 1, duration: 0.4 }, at + 1); },
    c3(sc, tl, at) { tl.to(sc.st, { m: 5, duration: 0.5, ease: 'none' }, at); tl.to(sc.st, { nday: 1, duration: 0.4 }, at + 0.5); },
  },
};

// K10 · Stack çerçevesi: üç kat (buffer, kayıtlı EBP, dönüş adresi); fonksiyon bitince ok main()'e atlar.
export const frame = {
  w: 760, h: 820, label: 'Stack çerçevesi ve dönüş adresi',
  layout: { st: [300, 420] },
  state: () => ({ rows: 0, ret: 0 }),
  render(sc) {
    const lb = L(sc), rows = lb.rows || [];
    return T(300, 90, 'Stack', { s: 26, w: 700, c: 't-mute' }) +
      rows.map((r, i) => `<g class="frow" id="fr${i}" style="opacity:0"><rect class="cell cell--${['buf', 'ebp', 'ret'][i]}" x="100" y="${560 - i * 130}" width="400" height="110" rx="12"/>${T(300, 625 - i * 130, esc(r), { s: 24, w: 700, c: 't-m' })}</g>`).join('') +
      `<rect class="panel-svg" x="560" y="140" width="170" height="80" rx="12"/>${T(645, 190, esc(lb.main || 'main()'), { s: 24, w: 700, c: 't-m' })}` +
      `<path id="fj" class="jump is-ok" d="M500 345 C 600 345, 560 200, 560 190" style="opacity:0"/>`;
  },
  paint(sc, st) {
    for (let i = 0; i < 3; i++) sc.q('#fr' + i).style.opacity = Math.max(0, Math.min(1, st.rows * 3 - i));
    sc.q('#fj').style.opacity = st.ret;
  },
  beats: {
    c1(sc, tl, at) { tl.to(sc.st, { rows: 1, duration: 1.2, ease: 'none' }, at); },
    c2(sc, tl, at) { sc.fx.jitter('st', tl, at); tl.to(sc.st, { rows: 1, duration: 0.01 }, at); },
    c3(sc, tl, at) { tl.to(sc.st, { ret: 1, duration: 0.5 }, at + 0.2); },
  },
};
