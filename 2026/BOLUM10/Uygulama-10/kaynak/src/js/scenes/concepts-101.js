// Kavram animasyonları · 10.1 (V3_ICERIK.md "Kavram animasyonu"): yalnızca "normal hâli nasıl çalışıyor".
// Her biri küçük bir sahne tanımıdır; beat'ler c1, c2, c3 maddelerle birlikte oynar ve geri sarılır.
// Ekrandaki etiketler içerik dosyasından (concept.labels) gelir: sc.opts.labels.
import { IC, T, W, pill } from '../stage/icons.js';
import { esc, mulberry32 } from '../core/util.js';

// Uzun etiketi iki satıra böler: parantezden ya da ortadaki boşluktan.
const twoLines = s => {
  if (s.includes(' (')) { const i = s.indexOf(' ('); return [s.slice(0, i), s.slice(i + 1)]; }
  const w = s.split(' '); if (w.length < 2) return [s];
  const h = Math.ceil(w.length / 2); return [w.slice(0, h).join(' '), w.slice(h).join(' ')];
};

const L = sc => sc.opts.labels || {};

// K2 · TCP üçlü el sıkışma ve 8 yuvalı Backlog.
export const handshake = {
  w: 640, h: 640, label: 'TCP üçlü el sıkışma: istemci, sunucu ve Backlog',
  layout: { c: [120, 330], c2: [120, 150], c3: [120, 510], s: [500, 400], mid: [310, 360] },
  radius: { s: 70 },
  state: () => { const s = { link: 0, more: 0 }; for (let i = 0; i < 8; i++) s['s' + i] = 0; return s; },
  render(sc) {
    const n = sc.n;
    let slots = '';
    for (let i = 0; i < 8; i++) slots += `<rect class="sock" data-i="${i}" x="${n.s[0] - 132 + i * 34}" y="214" width="28" height="34" rx="5"/>`;
    return W(sc, 'c', 's', 0.02) + `<g class="more">${W(sc, 'c2', 's', 0.04)}${W(sc, 'c3', 's', -0.04)}</g>` +
      `<path class="wire wire--ok" id="hs-link" d="M${n.c[0] + 70},${n.c[1] + 4} L${n.s[0] - 80},${n.s[1] - 10}" style="opacity:0"/>` +
      IC.laptop('c', ...n.c, { label: 'İstemci', k: 1.9 }) +
      `<g class="more">${IC.laptop('c2', ...n.c2, { label: 'İstemci', k: 1.5 })}${IC.laptop('c3', ...n.c3, { label: 'İstemci', k: 1.5 })}</g>` +
      IC.server('s', ...n.s, { label: 'Sunucu', k: 1.9 }) +
      `<g>${slots}${T(n.s[0], 196, 'Backlog', { s: 26, w: 700, c: 't-mute' })}</g>`;
  },
  paint(sc, st) {
    sc.qa('.sock').forEach(r => r.setAttribute('class', 'sock' + (st['s' + r.dataset.i] ? ' legit' : '')));
    sc.q('#hs-link').style.opacity = st.link;
    sc.qa('.more').forEach(g => { g.style.opacity = st.more; });
  },
  beats: {
    c1(sc, tl, at) {
      sc.pk.add(tl, at, { from: 'c', to: 's', col: 'def', label: 'SYN', dur: 1000, size: 1.4 });
      tl.set(sc.st, { s0: 1 }, at + 1);
      sc.pk.add(tl, at + 1.1, { from: 's', to: 'c', col: 'con', label: 'SYN-ACK', dur: 1000, size: 1.4 });
    },
    c2(sc, tl, at) {
      sc.pk.add(tl, at, { from: 'c', to: 's', col: 'def', label: 'ACK', dur: 1000, size: 1.4 });
      tl.set(sc.st, { s0: 0 }, at + 1);
      tl.to(sc.st, { link: 1, duration: 0.4 }, at + 1.05);
      sc.fx.pill('mid', 'bağlantı kuruldu', 'def', tl, at + 1.1, { dy: -40, s: 20 });
    },
    c3(sc, tl, at) {
      tl.to(sc.st, { link: 0, duration: 0.3 }, at);
      sc.fx.heal('mid', tl, at);
      tl.to(sc.st, { more: 1, duration: 0.4 }, at);
      ['c2', 'c', 'c3'].forEach((id, k) => {
        const t = at + 0.4 + k * 0.6;
        sc.pk.add(tl, t, { from: id, to: 's', col: 'def', label: 'SYN', dur: 700, jit: false });
        tl.set(sc.st, { ['s' + k]: 1 }, t + 0.7);
        sc.pk.add(tl, t + 0.75, { from: 's', to: id, col: 'con', dur: 600, jit: false });
        sc.pk.add(tl, t + 1.4, { from: id, to: 's', col: 'def', dur: 600, jit: false });
        tl.set(sc.st, { ['s' + k]: 0 }, t + 2.0);
      });
    },
  },
};

// K1 · Sunucu ve üç kaynak çubuğu: hat, bağlantı tablosu, CPU ve bellek.
const BX = [500, 640, 780], BT = 110, BH = 420;
export const resources = {
  w: 880, h: 900, label: 'Sunucu, dört kullanıcı ve üç kaynak çubuğu',
  layout: { u0: [70, 150], u1: [70, 310], u2: [70, 470], u3: [70, 630], srv: [300, 380], c2: [210, 50], cloud: [195, 400] },
  state: () => ({ b0: 0.18, b1: 0.14, b2: 0.2, bots: 0, cmd: 0, p0: 0, p1: 0, p2: 0, hot: 0 }),
  render(sc) {
    const n = sc.n, lb = L(sc);
    let bots = '', cmd = '';
    const rr = mulberry32(60);
    for (let i = 0; i < 60; i++) {
      const x = n.cloud[0] + (rr() - 0.5) * 150, y = n.cloud[1] + (rr() + rr() - 1) * 330;
      bots += `<circle class="bot-dot" data-k="${i}" cx="${x.toFixed(1)}" cy="${Math.max(90, Math.min(720, y)).toFixed(1)}" r="7"/>`;
      if (i % 7 === 0) cmd += `<path class="cmd-line" d="M${n.c2[0]},${n.c2[1] + 30} L${x.toFixed(1)},${Math.max(90, Math.min(720, y)).toFixed(1)}"/>`;
    }
    const bars = BX.map((x, k) => `<rect class="bar__bg" x="${x - 30}" y="${BT}" width="60" height="${BH}" rx="10"/><rect class="bar__v" id="bar${k}" x="${x - 30}" y="${BT + BH}" width="60" height="0" rx="10"/>` +
      twoLines(lb.bars?.[k] || '').map((w, j) => T(x, BT + BH + 36 + j * 28, w, { s: j ? 21 : 23, w: j ? 500 : 700, c: j ? 't-mute' : '' })).join('')).join('');
    const pills = (lb.pills || []).map((p, k) => pill(520, 690 + k * 62, p, 'atk', { s: 25, id: 'rp' + k, hidden: true })).join('');
    return `<g id="cmd" style="opacity:0">${cmd}</g><g id="bots">${bots}</g>` +
      [0, 1, 2, 3].map(i => W(sc, 'u' + i, 'srv', 0)).join('') +
      [0, 1, 2, 3].map(i => IC.person('u' + i, ...n['u' + i], { k: 1.7 })).join('') +
      `<g id="c2g" style="opacity:0">${IC.c2('c2', ...n.c2, { k: 1.6 })}</g>` +
      IC.server('srv', ...n.srv, { label: 'Sunucu', k: 2.2 }) + bars + pills;
  },
  paint(sc, st) {
    BX.forEach((x, k) => {
      const v = Math.max(0, Math.min(1, st['b' + k])), r = sc.q('#bar' + k);
      r.setAttribute('y', BT + BH * (1 - v)); r.setAttribute('height', BH * v);
      r.setAttribute('class', 'bar__v' + (v > 0.85 ? ' is-full' : v > 0.5 ? ' is-warm' : ''));
      const p = sc.q('#rp' + k); if (p) p.style.opacity = st['p' + k];
    });
    sc.qa('.bot-dot').forEach(c => { c.style.opacity = +c.dataset.k < st.bots * 60 ? 1 : 0; });
    sc.q('#cmd').style.opacity = st.cmd * 0.8;
    sc.q('#c2g').style.opacity = st.cmd;
  },
  beats: {
    c1(sc, tl, at) {
      for (let i = 0; i < 8; i++) sc.pk.add(tl, at + i * 0.3, { from: 'u' + (i % 4), to: 'srv', col: 'def', dur: 800, jit: false });
      tl.to(sc.st, { b0: 0.26, b1: 0.2, b2: 0.24, duration: 1.2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at);
    },
    c2(sc, tl, at) {
      tl.to(sc.st, { bots: 1, duration: 1.4, ease: 'none' }, at);
      tl.to(sc.st, { cmd: 1, duration: 0.5 }, at + 0.6);
      for (let i = 0; i < 12; i++) sc.pk.add(tl, at + 1 + i * 0.12, { from: [sc.n.cloud[0] + (i % 3) * 20, 140 + i * 48], to: 'srv', col: 'atk', size: 0.7, dur: 700, jit: false });
    },
    c3(sc, tl, at) {
      [0, 1, 2].forEach(k => {
        tl.to(sc.st, { ['b' + k]: 1, duration: 0.8, ease: 'power2.in' }, at + k * 1);
        tl.to(sc.st, { ['p' + k]: 1, duration: 0.3 }, at + k * 1 + 0.7);
      });
    },
  },
};

// K3 · Paket başlığı kartı: Kaynak IP alanı daktiloyla yeniden yazılır; dört kutu.
export const header = {
  w: 760, h: 660, label: 'Paket başlığı: kaynak IP alanı sahteleniyor',
  layout: { card: [380, 170], b0: [200, 410], b1: [560, 410], b2: [200, 560], b3: [560, 560] },
  state: () => ({ fake: 0, boxes: 0, hi: 0 }),
  render(sc) {
    const lb = L(sc), rows = [['Kaynak IP', lb.from || ''], ['Hedef IP', '198.51.100.10'], ['Protokol', 'UDP'], ['TTL', '64']];
    const card = `<g transform="translate(110,40)"><rect class="hdr-card" width="540" height="270" rx="14"/>${T(24, 42, 'IP paketi · başlık', { s: 24, w: 700, a: 'start', c: 't-mute' })}` +
      rows.map(([k, v], i) => `<g transform="translate(24,${78 + i * 46})"><rect class="hdr-row${i ? '' : ' hdr-row--src'}" width="492" height="38" rx="7"/>${T(14, 27, k, { s: 22, w: 600, a: 'start' })}${T(478, 27, esc(v), { s: 23, w: 700, a: 'end', c: 't-m', id: i ? '' : 'src-ip' })}</g>`).join('') +
      `${pill(430, 70, 'sahte', 'atk', { id: 'src-tag', hidden: true, s: 15 })}</g>`;
    const boxes = (lb.boxes || []).map((b, k) => { const [x, y] = sc.n['b' + k]; return `<g class="cbox" id="cb${k}" transform="translate(${x},${y})" style="opacity:0"><rect x="-165" y="-52" width="330" height="104" rx="12" class="cbox__r${k === 3 ? ' cbox__r--now' : ''}"/>${T(0, 9, esc(b), { s: 25, w: 700 })}</g>`; }).join('');
    return card + boxes;
  },
  paint(sc, st) {
    sc.q('#src-tag').style.opacity = st.fake;
    sc.q('.hdr-row--src')?.classList.toggle('is-bad', st.fake > 0.5);
    [0, 1, 2, 3].forEach(k => { const b = sc.q('#cb' + k); if (b) b.style.opacity = Math.max(0, Math.min(1, st.boxes * 4 - k)); });
    sc.q('#cb3 rect')?.classList.toggle('is-hi', st.hi > 0.5);
  },
  beats: {
    c1(sc, tl, at) {
      const lb = L(sc);
      sc.fx.type(sc.q('#src-ip'), lb.to || '', tl, at + 0.2, lb.from || '');
      tl.to(sc.st, { fake: 1, duration: 0.3 }, at + 0.2 + ((lb.from || '').length + (lb.to || '').length) * 0.018);
    },
    c2(sc, tl, at) { tl.to(sc.st, { boxes: 1, duration: 1.4, ease: 'none' }, at); },
    c3(sc, tl, at) {
      tl.set(sc.st, { hi: 1 }, at);
    },
  },
};
