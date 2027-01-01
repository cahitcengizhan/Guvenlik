// Kavram animasyonları · 10.2 (V3_ICERIK.md "Kavram animasyonu"). Etiketler içerikten (concept.labels).
import { IC, T, W, pill } from '../stage/icons.js';
import { esc } from '../core/util.js';
import { TERMS } from '../content/glossary.js';

const L = sc => sc.opts.labels || {};

// K4 · Laptop → DNS Resolver → kök, .com, yetkili sunucu; önbellek satırı ve TTL; TXID eşleşmesi.
export const resolve = {
  w: 760, h: 820, label: 'DNS çözümleme zinciri ve önbellek',
  layout: { pc: [110, 420], res: [380, 420], root: [650, 150], com: [650, 420], auth: [650, 690] },
  state: () => ({ row: 0, ttl: 300, bond: 0 }),
  render(sc) {
    const n = sc.n, lb = L(sc);
    return W(sc, 'pc', 'res', 0) + ['root', 'com', 'auth'].map(k => W(sc, 'res', k, 0.03)).join('') +
      IC.laptop('pc', ...n.pc, { label: 'Bilgisayar', k: 1.7 }) + IC.server('res', ...n.res, { label: 'DNS Resolver', k: 1.7 }) +
      IC.server('root', ...n.root, { label: 'kök  .', k: 1.4 }) + IC.server('com', ...n.com, { label: '.com', k: 1.4 }) + IC.server('auth', ...n.auth, { label: 'ornekbanka.com', k: 1.4 }) +
      `<g id="cache" style="opacity:0"><rect class="panel-svg" x="200" y="560" width="360" height="92" rx="10"/>${T(216, 588, 'Önbellek', { s: 20, w: 700, a: 'start', c: 't-mute' })}` +
      `${T(216, 628, esc(lb.row || ''), { s: 19, w: 700, a: 'start', c: 't-m' })}${T(546, 588, '', { s: 18, a: 'end', c: 't-m t-mute', id: 'ttl' })}</g>` +
      `<g id="bond" style="opacity:0"><path class="wire wire--ok" d="M245 330 V250 H520"/>${pill(380, 250, lb.txid || '', 'def', { s: 18 })}</g>`;
  },
  paint(sc, st) {
    sc.q('#cache').style.opacity = st.row;
    sc.q('#ttl').textContent = `${L(sc).ttl || 'TTL'} ${Math.round(st.ttl)}`;
    sc.q('#bond').style.opacity = st.bond;
  },
  beats: {
    c1(sc, tl, at) { sc.pk.add(tl, at, { from: 'pc', to: 'res', col: 'con', label: L(sc).txid, dur: 1100, size: 1.3 }); },
    c2(sc, tl, at) {
      ['root', 'com', 'auth'].forEach((k, i) => {
        sc.pk.add(tl, at + i * 0.9, { from: 'res', to: k, col: 'con', dur: 420, jit: false });
        sc.pk.add(tl, at + i * 0.9 + 0.45, { from: k, to: 'res', col: k === 'auth' ? 'def' : 'mute', dur: 420, jit: false });
      });
      tl.to(sc.st, { row: 1, duration: 0.3 }, at + 2.7);
      tl.to(sc.st, { ttl: 298, duration: 2, ease: 'none' }, at + 2.7);
    },
    c3(sc, tl, at) {
      sc.pk.add(tl, at, { from: 'res', to: 'pc', col: 'def', label: L(sc).txid, dur: 1100, size: 1.3 });
      tl.to(sc.st, { bond: 1, duration: 0.4 }, at + 1.15);
    },
  },
};

// K5 · Kurban, Switch, yazıcı, Router; "192.168.1.1 kimde?" yayını; yalnızca Router cevap verir; tablo satırı.
export const arpask = {
  w: 760, h: 820, label: 'ARP sorusu ve cevabı',
  layout: { vic: [130, 200], sw: [400, 430], prn: [650, 200], rtr: [650, 660], tbl: [230, 720] },
  state: () => ({ ask: 0, row: 0 }),
  render(sc) {
    const n = sc.n, lb = L(sc);
    return W(sc, 'vic', 'sw', 0) + W(sc, 'prn', 'sw', 0) + W(sc, 'rtr', 'sw', 0) +
      IC.laptop('vic', ...n.vic, { label: 'Kurban', sub: '192.168.1.10', k: 1.7 }) + IC.sw('sw', ...n.sw, { ports: 4, k: 1.7 }) +
      IC.records('prn', ...n.prn, { label: 'Yazıcı', sub: '192.168.1.30', rows: 2, k: 1.5 }) + IC.router('rtr', ...n.rtr, { sub: '192.168.1.1', k: 1.7 }) +
      `<g id="askg" style="opacity:0">${pill(n.vic[0] + 150, n.vic[1] - 110, lb.ask || '', 'con', { s: 20 })}</g>` +
      `<g id="trow" style="opacity:0"><rect class="panel-svg" x="40" y="680" width="380" height="88" rx="10"/>${T(56, 706, esc(lb.table || ''), { s: 18, w: 700, a: 'start', c: 't-mute' })}` +
      `${T(56, 748, '192.168.1.1', { s: 19, w: 700, a: 'start', c: 't-m' })}${T(404, 748, esc(lb.mac || ''), { s: 18, a: 'end', c: 't-m' })}</g>`;
  },
  paint(sc, st) { sc.q('#askg').style.opacity = st.ask; sc.q('#trow').style.opacity = st.row; },
  beats: {
    c1(sc, tl, at) {
      tl.to(sc.st, { ask: 1, duration: 0.3 }, at);
      sc.pk.add(tl, at + 0.2, { from: 'vic', to: 'sw', col: 'con', dur: 600 });
      ['prn', 'rtr'].forEach(k => sc.pk.add(tl, at + 0.85, { from: 'sw', to: k, col: 'con', dur: 600 }));
    },
    c2(sc, tl, at) {
      sc.pk.add(tl, at, { from: 'rtr', to: 'sw', col: 'def', shape: 'diamond', label: L(sc).mac, dur: 700 });
      sc.pk.add(tl, at + 0.72, { from: 'sw', to: 'vic', col: 'def', shape: 'diamond', dur: 700 });
      tl.to(sc.st, { row: 1, duration: 0.3 }, at + 1.45);
    },
    c3(sc, tl, at) {
      tl.to(sc.st, { ask: 0, duration: 0.3 }, at);
      sc.pk.add(tl, at + 0.2, { from: 'sw', to: 'vic', col: 'atk', shape: 'diamond', label: 'ARP cevabı', dur: 900 });
      sc.fx.pill('vic', 'sorulmamış cevap', 'atk', tl, at + 1.1, { dy: 110, s: 18 });
    },
  },
};

// K6 · "123456" → Hash fonksiyonu → "e10adc39…"; geri yönde ok kırılır; madde 3'te dört kart.
export const hashbox = {
  w: 760, h: 820, label: 'Hash fonksiyonu tek yönlüdür',
  layout: { box: [380, 200] },
  state: () => ({ out: 0, back: 0, cards: 0 }),
  render(sc) {
    const lb = L(sc), cards = (lb.cards || []).map((id, i) => {
      const x = 40 + (i % 2) * 350, y = 380 + Math.floor(i / 2) * 210, t = TERMS[id] || [id, ''];
      return `<g class="hcard" id="hc${i}" style="opacity:0"><rect class="panel-svg" x="${x}" y="${y}" width="330" height="190" rx="12"/>${T(x + 18, y + 38, esc(t[0]), { s: 22, w: 700, a: 'start' })}` +
        wrapText(t[1], 30).map((ln, j) => T(x + 18, y + 76 + j * 26, esc(ln), { s: 18, a: 'start', c: 't-mute' })).join('') + '</g>';
    }).join('');
    return T(90, 210, esc(lb.pw || ''), { s: 30, w: 700, c: 't-m' }) + `<path class="wire" d="M150 200 H270"/>` +
      `<rect class="hbox" x="270" y="140" width="220" height="120" rx="14"/>${T(380, 208, esc(lb.fn || ''), { s: 20, w: 700 })}` +
      `<path class="wire" d="M490 200 H560"/><g id="hout" style="opacity:0">${T(650, 210, esc(lb.out || ''), { s: 26, w: 700, c: 't-m t-con' })}</g>` +
      `<g id="hback" style="opacity:0"><path class="wire wire--atk is-hot" d="M640 280 C560 330 220 330 120 260"/>${pill(380, 330, lb.back || '', 'atk', { s: 18 })}</g>` + cards;
  },
  paint(sc, st) {
    sc.q('#hout').style.opacity = st.out; sc.q('#hback').style.opacity = st.back;
    sc.qa('.hcard').forEach((c, i) => { c.style.opacity = Math.max(0, Math.min(1, st.cards * 4 - i)); });
  },
  beats: {
    c1(sc, tl, at) { sc.pk.add(tl, at, { from: [150, 200], to: [270, 200], col: 'con', dur: 500 }); tl.to(sc.st, { out: 1, duration: 0.3 }, at + 0.9); },
    c2(sc, tl, at) { tl.to(sc.st, { back: 1, duration: 0.4 }, at + 0.3); },
    c3(sc, tl, at) { tl.to(sc.st, { cards: 1, duration: 1.6, ease: 'none' }, at); },
  },
};

// K7 · Şifreli, kilitli paket geçer; kayıt cihazı kopyasını alır; aynı paket "▶ TEKRAR" ile yeniden gönderilir.
export const recorder = {
  w: 760, h: 820, label: 'Kayıt ve tekrar',
  layout: { a: [110, 300], s: [650, 300], r: [380, 600] },
  state: () => ({ rec: 0, play: 0 }),
  render(sc) {
    const n = sc.n, lb = L(sc);
    return W(sc, 'a', 's', 0) + W(sc, 'r', 's', -0.1, 'wire--thin') +
      IC.laptop('a', ...n.a, { label: 'Kullanıcı', k: 1.7 }) + IC.server('s', ...n.s, { label: 'Sunucu', k: 1.7 }) +
      IC.attacker('r', ...n.r, { label: 'Saldırgan', k: 1.7 }) +
      `<g id="recp" style="opacity:0">${pill(n.r[0], n.r[1] - 130, lb.rec || '', 'atk', { s: 22 })}</g><g id="playp" style="opacity:0">${pill(n.r[0], n.r[1] - 130, lb.play || '', 'con', { s: 22 })}</g>`;
  },
  paint(sc, st) { sc.q('#recp').style.opacity = st.rec * (1 - st.play); sc.q('#playp').style.opacity = st.play; },
  beats: {
    c1(sc, tl, at) {
      sc.pk.add(tl, at, { from: 'a', to: 's', col: 'con', shape: 'card', label: '🔒', dur: 1300, size: 1.4 });
      sc.pk.add(tl, at + 0.6, { from: [380, 300], to: 'r', col: 'atk', shape: 'card', dur: 700, size: 1.2 });
      tl.to(sc.st, { rec: 1, duration: 0.2 }, at + 0.6);
    },
    c2(sc, tl, at) {
      tl.to(sc.st, { play: 1, duration: 0.2 }, at);
      sc.pk.add(tl, at + 0.2, { from: 'r', to: 's', bend: -0.1, col: 'atk', shape: 'card', label: '🔒', dur: 1200, size: 1.4 });
      sc.fx.pill('s', 'Kabul edildi', 'atk', tl, at + 1.45, { dy: 120, s: 20 });
    },
    c3(sc, tl, at) { sc.fx.pill('r', 'NT Hash', 'atk', tl, at, { dy: 130, s: 20 }); },
  },
};

// Kelimeleri satırlara böler (kart içi açıklama).
function wrapText(s, max) {
  const out = [];
  let line = '';
  for (const w of String(s).split(' ')) {
    if ((line + ' ' + w).trim().length > max) { out.push(line.trim()); line = w; } else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out.slice(0, 4);
}
