// Çizilmiş bileşen seti (v2'deki IC). Sahne koordinatları 1280×720; ikonlar 1,5 kat ölçekle çizilir.
// Aynı çizgi kalınlığı ve köşe yuvarlaklığı. Switch'in varsayılan başlığı "Switch", Router'ınki "Router".
import { curve, curvePath } from './geom.js';
import { esc } from '../core/util.js';

export const K = 1.5;

export const T = (x, y, txt, o = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 18}" font-weight="${o.w || 500}" class="${o.c || ''}"${o.id ? ` id="${o.id}"` : ''}>${txt}</text>`;

const lbl = (label, sub, dy, o = {}) =>
  (label ? T(0, dy, label, { s: o.s || 13, w: 700, c: o.lc || '' }) : '') +
  (sub ? T(0, dy + 14, sub, { s: 10.5, c: 't-mute ' + (o.mono === false ? '' : 't-m') }) : '');

// Düğüm kabı: dış grup konumu, .shk titreşim ve glitch, iç grup ölçek.
export const G = (id, x, y, inner, cls = '', k = K) =>
  `<g data-n="${id}" class="nd ${cls}" transform="translate(${x},${y})"><g class="shk"><g transform="scale(${k})">${inner}</g></g></g>`;

// Hap etiketi (sahne koordinatlarında). Renkler her iki temada da beyaz yazıyla okunur.
export function pill(x, y, txt, col = 'con', o = {}) {
  const s = o.s || 15, w = o.w || Math.round(txt.length * s * 0.58 + 26), h = s + 13;
  return `<g class="pill-svg${o.cls ? ' ' + o.cls : ''}" transform="translate(${x},${y})"${o.id ? ` id="${o.id}"` : ''}${o.hidden ? ' style="opacity:0"' : ''}>` +
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" class="pill-bg pill-${col}"/>` +
    `<text x="0" y="${s * 0.36}" text-anchor="middle" font-size="${s}" font-weight="700" class="pill-tx">${esc(txt)}</text></g>`;
}

export const wire = (c, cls = '', id = '') => `<path class="wire ${cls}"${id ? ` id="${id}"` : ''} d="${curvePath(c)}"/>`;
export const W = (sc, a, b, bend = 0, cls = '', id = '') => wire(curve(sc.p(a), sc.p(b), bend), cls, id);

const bodyCls = o => (o.atk ? 'node-atk' : o.def ? 'node-def' : '') + (o.cls ? ' ' + o.cls : '');

export const IC = {
  laptop(id, x, y, o = {}) {
    return G(id, x, y, `<rect class="ic-b" x="-34" y="-32" width="68" height="42" rx="6"/><rect x="-28" y="-26" width="56" height="30" rx="3" class="ic-scr"/>${o.screen || ''}<path class="ic-b2" d="M-44 12h88l-6 8h-76z"/>${lbl(o.label, o.sub, 38, o)}`, bodyCls(o), o.k);
  },
  server(id, x, y, o = {}) {
    let s = '<rect class="ic-b" x="-44" y="-37" width="88" height="74" rx="7"/>';
    for (let i = 0; i < 3; i++) {
      const yy = -29 + i * 20;
      s += `<rect class="ic-b2" x="-36" y="${yy}" width="72" height="14" rx="3"/><circle class="led ${o.led || 'on'}" cx="-28" cy="${yy + 7}" r="2.6"/><path class="ic-l" d="M-18 ${yy + 7}h40" opacity=".6"/>`;
    }
    return G(id, x, y, s + lbl(o.label, o.sub, 55, o), bodyCls(o), o.k);
  },
  sw(id, x, y, o = {}) {
    const n = o.ports || 4, w = Math.max(120, n * 26 + 20);
    let s = `<rect class="ic-b" x="${-w / 2}" y="-20" width="${w}" height="40" rx="7"/>` + T(0, -5, o.title || 'Switch', { s: 11, w: 700 });
    for (let i = 0; i < n; i++) {
      const px = -w / 2 + 14 + i * ((w - 28) / (n - 1 || 1));
      s += `<g data-port="${i}" transform="translate(${px},8)"><rect class="ic-b2 port" x="-8" y="-5" width="16" height="10" rx="2"/><circle class="led on" cx="0" cy="0" r="1.8"/></g>`;
    }
    return G(id, x, y, s + lbl(o.label, o.sub, 36, o), bodyCls(o), o.k);
  },
  router(id, x, y, o = {}) {
    return G(id, x, y, `<path class="ic-l" d="M-22 -16l-6 -16M22 -16l6 -16"/><rect class="ic-b" x="-40" y="-16" width="80" height="30" rx="8"/><circle class="led on" cx="-26" cy="-1" r="2.6"/><circle class="led on" cx="-17" cy="-1" r="2.6"/><circle class="led con" cx="-8" cy="-1" r="2.6"/><path class="ic-l" d="M6 -1h24" opacity=".6"/>${lbl(o.label ?? 'Router', o.sub, 32, o)}`, bodyCls(o), o.k);
  },
  cloud(id, x, y, o = {}) {
    let bots = '';
    [[-34, -4], [-10, -14], [14, -6], [36, 2], [-18, 12], [8, 12]].forEach(([bx, by]) => {
      bots += `<rect x="${bx - 7}" y="${by - 5}" width="14" height="9" rx="2" class="bot-sq"/><rect x="${bx - 9}" y="${by + 4}" width="18" height="2.5" rx="1" class="bot-sq" opacity=".7"/>`;
    });
    return G(id, x, y, `<path class="ic-b ic-cloud" d="M-48 22c-14 0-22-10-20-21 2-10 11-15 20-13 3-14 16-22 30-19 9-12 30-13 40 0 13-2 25 8 25 21 12 2 18 12 15 21-3 8-10 11-17 11z"/>${bots}${lbl(o.label, o.sub, 42, o)}`, 'node-atk' + (o.cls ? ' ' + o.cls : ''), o.k);
  },
  db(id, x, y, o = {}) {
    return G(id, x, y, `<path class="ic-b" d="M-30 -24v44c0 7 13 12 30 12s30-5 30-12v-44"/><ellipse class="ic-b2" cx="0" cy="-24" rx="30" ry="11"/><path class="ic-l" d="M-30 -6c0 7 13 12 30 12s30-5 30-12M-30 10c0 7 13 12 30 12s30-5 30-12" opacity=".7"/>${lbl(o.label, o.sub, 50, o)}`, bodyCls(o), o.k);
  },
  person(id, x, y, o = {}) {
    return G(id, x, y, `<circle class="ic-b" cx="0" cy="-16" r="12"/><path class="ic-b" d="M-22 22c0-16 10-24 22-24s22 8 22 24z"/>${lbl(o.label, o.sub, 40, o)}`, bodyCls(o), o.k);
  },
  // Saldırgan: kapüşonlu kişi ve dizüstü.
  attacker(id, x, y, o = {}) {
    return G(id, x, y, `<path class="ic-b" d="M-20 -6c0-16 8-26 20-26s20 10 20 26z"/><circle class="ic-scr" cx="0" cy="-12" r="9"/><rect class="ic-b" x="-30" y="2" width="60" height="22" rx="5"/><path class="ic-b2" d="M-36 24h72l-5 6h-62z"/>${lbl(o.label ?? 'Saldırgan', o.sub, 46, o)}`, 'node-atk' + (o.cls ? ' ' + o.cls : ''), o.k);
  },
  // Posta sunucusu: zarf işaretli sunucu.
  mail(id, x, y, o = {}) {
    return G(id, x, y, `<rect class="ic-b" x="-40" y="-34" width="80" height="68" rx="7"/><rect class="ic-b2" x="-28" y="-18" width="56" height="36" rx="4"/><path class="ic-l" d="M-28 -18l28 20 28-20"/>${lbl(o.label, o.sub, 52, o)}`, bodyCls(o), o.k);
  },
  // DNS kutusu / kayıt listesi.
  records(id, x, y, o = {}) {
    const rows = o.rows || 3;
    let s = `<rect class="ic-b" x="-44" y="-36" width="88" height="72" rx="7"/>`;
    for (let i = 0; i < rows; i++) s += `<rect class="ic-b2" x="-34" y="${-26 + i * 18}" width="68" height="12" rx="3"/>`;
    return G(id, x, y, s + lbl(o.label, o.sub, 54, o), bodyCls(o), o.k);
  },
  // Tarayıcı penceresi.
  browser(id, x, y, o = {}) {
    return G(id, x, y, `<rect class="ic-b" x="-46" y="-34" width="92" height="68" rx="7"/><path class="ic-l" d="M-46 -20h92"/><circle class="led bad" cx="-38" cy="-27" r="2.4"/><circle class="led con" cx="-30" cy="-27" r="2.4"/><circle class="led on" cx="-22" cy="-27" r="2.4"/><rect class="ic-scr" x="-38" y="-12" width="76" height="38" rx="3"/>${lbl(o.label, o.sub, 52, o)}`, bodyCls(o), o.k);
  },
  // Komuta (C2) sunucusu.
  c2(id, x, y, o = {}) {
    return G(id, x, y, `<rect class="ic-b" x="-30" y="-26" width="60" height="52" rx="6"/><path class="ic-l" d="M-18 -8h36M-18 4h24M-18 16h30"/><circle class="led bad" cx="20" cy="-16" r="3"/>${lbl(o.label ?? 'C2', o.sub, 44, o)}`, 'node-atk' + (o.cls ? ' ' + o.cls : ''), o.k);
  },
  // CDN / trafik temizleme düğümü.
  cdn(id, x, y, o = {}) {
    return G(id, x, y, `<path class="ic-b" d="M-46 18c-12 0-18-9-16-18 2-9 10-13 18-11 3-12 14-19 26-16 8-10 26-11 34 0 11-2 22 7 22 18 10 2 15 10 13 18-3 7-9 9-15 9z"/><path class="ic-l t-def" d="M-14 2l8 8 16-16" style="stroke:var(--def)"/>${lbl(o.label, o.sub, 42, o)}`, 'node-def' + (o.cls ? ' ' + o.cls : ''), o.k);
  },
  shieldIcon(x, y, s = 1, cls = 't-def') {
    return `<g transform="translate(${x},${y}) scale(${s})" class="${cls}"><path d="M0 -14l12 5v8c0 8-5 13-12 15-7-2-12-7-12-15v-8z" class="shield-ic"/><path d="M-5 0l4 4 7-8" class="shield-ck"/></g>`;
  },
  gpu(x, y, i) {
    return `<g transform="translate(${x},${y})"><rect class="ic-b" x="-26" y="-16" width="52" height="32" rx="5"/><g class="fan"><circle class="ic-b2" cx="-9" cy="0" r="10"/><path class="ic-l" d="M-9 -8v16M-17 0h16"/></g><rect x="6" y="-10" width="14" height="20" rx="2" class="ic-scr"/><rect class="gpu-bar" data-g="${i}" x="8" y="-8" width="10" height="16" rx="1.5"/></g>`;
  },
};
