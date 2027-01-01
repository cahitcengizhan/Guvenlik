// SYN Flood sahnesi: Botnet (sol üst), 3 istemci (sol), web sunucusu ve Backlog yuvaları (sağ),
// sağ üstte "sahte adresler · yanıt yok" boşluğu. Saldırı ve önlem aynı sahneyi kullanır.
// Durum: s0…s31 yuvalar (0 boş, 1 bekleyen gerçek bağlantı, 2 sahte), bl yuva sayısı, ok başarı oranı.
import { IC, T, W } from '../stage/icons.js';
import { mulberry32 } from '../core/util.js';

export const SRV = '198.51.100.10';
export const CIP = ['192.0.2.21', '192.0.2.34', '192.0.2.57'];
const CN = ['A', 'B', 'C'];
const rnd = mulberry32(2);
export const FAKE = Array.from({ length: 64 }, () => `203.0.113.${1 + Math.floor(rnd() * 253)}`);

const SLOT = { w: 30, h: 34, gx: 37, gy: 41 };
const BL = { x: 930, y: 366 };

export const hdr = {
  syn: c => ({ title: 'TCP SYN · gerçek istemci', f: [['Kaynak IP', CIP[c]], ['Hedef IP', SRV], ['Hedef port', '443'], ['Bayraklar', 'SYN']] }),
  fake: i => ({ title: 'TCP SYN · Botnet', f: [['Kaynak IP', FAKE[i % FAKE.length], 'sahte'], ['Hedef IP', SRV], ['Hedef port', '443'], ['Bayraklar', 'SYN']], note: 'Kaynak adresi her pakette değişiyor; SYN-ACK bu adrese gider ve hiç yanıtlanmaz.' }),
  synack: (to, isn) => ({ title: isn ? 'TCP SYN-ACK · SYN cookie' : 'TCP SYN-ACK', f: [['Kaynak IP', SRV], ['Hedef IP', to], ['Bayraklar', 'SYN, ACK']].concat(isn ? [['ISN', isn + ' (cookie)']] : []), note: isn ? 'ISN; adres, port, zaman ve sunucunun gizli bir değerinden hesaplandı. Backlog’da yer ayrılmadı.' : '' }),
};

const slotXY = i => {
  const c = i % 8, r = Math.floor(i / 8);
  return [BL.x - 4 * SLOT.gx + c * SLOT.gx + (SLOT.gx - SLOT.w) / 2, BL.y - r * SLOT.gy];
};

export default {
  id: 'syn',
  label: 'SYN Flood sahnesi: Botnet, üç istemci ve Backlog yuvaları olan web sunucusu',
  layout: { bot: [210, 120], c0: [150, 330], c1: [150, 470], c2: [150, 610], srv: [930, 470], void: [1150, 96], bl: [BL.x, BL.y - 20], ok: [560, 676] },
  radius: { srv: 84, c0: 70, c1: 70, c2: 70, bot: 90 },
  state: () => {
    const s = { bl: 8, ok: 1, cookies: 0, tmo: 6, tmoOn: 0, ip: -1, flood: 0, link: 0 };
    for (let i = 0; i < 32; i++) s['s' + i] = 0;
    return s;
  },

  render(sc) {
    const n = sc.n;
    let slots = '';
    for (let i = 0; i < 32; i++) { const [x, y] = slotXY(i); slots += `<rect class="sock" data-i="${i}" x="${x}" y="${y}" width="${SLOT.w}" height="${SLOT.h}" rx="5"/><rect class="sock-t" data-i="${i}" x="${x}" y="${y + SLOT.h + 2}" width="0" height="4" rx="2"/>`; }
    return W(sc, 'bot', 'srv', 0.08, 'wire--atk', 'w-bot') + [0, 1, 2].map(c => W(sc, 'c' + c, 'srv', -0.04, '', 'w-c' + c)).join('') +
      `<path class="wire wire--ok" id="link0" d="M${n.c0[0] + 60},${n.c0[1]} L${n.srv[0] - 70},${n.srv[1] - 10}" style="opacity:0"/>` +
      IC.cloud('bot', ...n.bot, { label: 'Botnet' }) +
      T(n.bot[0], n.bot[1] + 96, 'sahte kaynak:', { s: 15, c: 't-mute' }) + T(n.bot[0], n.bot[1] + 118, '—', { s: 18, w: 700, c: 't-m t-atk', id: 'syn-ip' }) +
      CN.map((c, i) => IC.laptop('c' + i, ...n['c' + i], { label: 'İstemci ' + c, sub: CIP[i] })).join('') +
      IC.server('srv', ...n.srv, { label: 'Web sunucusu', sub: SRV + ':443' }) +
      `<g class="backlog">${slots}<text id="bl-title" x="${BL.x}" y="${BL.y - 14}" text-anchor="middle" font-size="17" font-weight="700" class="t-mute">Backlog · 0 / 8</text></g>` +
      `<g id="tmo" style="opacity:0">${T(BL.x + 190, BL.y + 24, 'zaman aşımı', { s: 15, c: 't-mute', a: 'start' })}${T(BL.x + 190, BL.y + 46, '6 sn', { s: 20, w: 700, c: 't-m t-warn', a: 'start', id: 'tmo-v' })}</g>` +
      `<g class="void"><ellipse cx="${n.void[0]}" cy="${n.void[1]}" rx="118" ry="58" class="void-el"/>${T(n.void[0], n.void[1] - 4, 'sahte adresler', { s: 16, c: 't-mute', w: 600 })}${T(n.void[0], n.void[1] + 18, 'yanıt yok', { s: 15, c: 't-mute' })}</g>` +
      `<g class="okbar" transform="translate(${n.ok[0] - 220},${n.ok[1]})">${T(0, -16, 'Gerçek istemcilerin başarısı', { s: 18, w: 700, a: 'start' })}<rect class="okbar__bg" x="0" y="-4" width="300" height="18" rx="9"/><rect class="okbar__v" x="0" y="-4" width="300" height="18" rx="9"/>${T(312, 12, '%100', { s: 21, w: 700, a: 'start', c: 't-m', id: 'ok-v' })}${T(392, 12, 'Hizmet veriyor', { s: 17, w: 700, a: 'start', id: 'ok-w' })}</g>`;
  },

  paint(sc, st) {
    let used = 0;
    sc.qa('.sock').forEach(r => {
      const i = +r.dataset.i, v = st['s' + i];
      if (i < st.bl && v) used++;
      r.setAttribute('class', 'sock' + (v === 1 ? ' legit' : v === 2 ? ' fake' : '') + (st.cookies ? ' off' : '') + (i >= st.bl ? ' gone' : ''));
    });
    sc.qa('.sock-t').forEach(r => { const i = +r.dataset.i, v = i < st.bl && st['s' + i] === 2 ? st['t' + i] || 0 : 0; r.setAttribute('width', (SLOT.w * Math.max(0, Math.min(1, v))).toFixed(1)); });
    const title = sc.q('#bl-title');
    if (title) {
      const rows = Math.ceil(st.bl / 8);
      title.setAttribute('y', BL.y - (rows - 1) * SLOT.gy - 14);
      title.textContent = st.cookies ? 'Backlog · kullanılmıyor' : `Backlog · ${used} / ${st.bl}`;
    }
    const ip = sc.q('#syn-ip');
    if (ip) ip.textContent = st.ip >= 0 ? FAKE[st.ip % FAKE.length] : '—';
    const tmo = sc.q('#tmo');
    if (tmo) { tmo.style.opacity = st.tmoOn; sc.q('#tmo-v').textContent = Math.ceil(st.tmo) + ' sn'; }
    const ok = Math.max(0, Math.min(1, st.ok)), bar = sc.q('.okbar__v');
    if (bar) {
      bar.setAttribute('width', Math.max(18, 300 * ok));
      bar.setAttribute('class', 'okbar__v' + (ok < 0.5 ? ' is-bad' : ''));
      sc.q('#ok-v').textContent = '%' + Math.round(ok * 100);
      const w = sc.q('#ok-w');
      w.textContent = ok < 0.5 ? 'Hizmet dışı' : 'Hizmet veriyor';
      w.setAttribute('class', ok < 0.5 ? 't-atk' : 't-def');
    }
    const link = sc.q('#link0');
    if (link) link.style.opacity = st.link;
    sc.q('#w-bot')?.classList.toggle('is-hot', st.flood > 0);
    // Botnet akışı (flood katmanı): hız sahne durumundan, parçacık/sn.
    sc.streams({ syn: st.flood ? { from: 'bot', to: 'srv', rate: st.flood, col: 'atk', size: 2.4, spread: 22, curve: 0.08, speed: 640 } : null });
  },

  // Anlatım beat'leri (içerik: content/topics/02-syn-flood.js). run(sc, tl, at, ctx)
  attack: {
    b1(sc, tl, at) {
      [0, 1, 2].forEach(c => {
        const t = at + c * 0.9, id = 'c' + c;
        sc.pk.add(tl, t, { from: id, to: 'srv', col: 'def', label: 'SYN', dur: 800, hdr: hdr.syn(c) });
        tl.set(sc.st, { ['s' + c]: 1 }, t + 0.8);
        sc.pk.add(tl, t + 0.85, { from: 'srv', to: id, col: 'con', label: 'SYN-ACK', dur: 600, hdr: hdr.synack(CIP[c]) });
        sc.pk.add(tl, t + 1.5, { from: id, to: 'srv', col: 'def', label: 'ACK', dur: 600 });
        tl.set(sc.st, { ['s' + c]: 0 }, t + 2.1);
      });
    },
    b2(sc, tl, at) {
      tl.set(sc.st, { flood: 1300 }, at);
      for (let i = 0; i < 16; i++) {
        const t = at + i * 0.2;
        sc.pk.add(tl, t, { from: 'bot', to: 'srv', bend: 0.08, col: 'atk', size: 0.75, dur: 700, jit: false, label: i < 2 ? 'SYN' : '', hdr: hdr.fake(i) });
        tl.set(sc.st, { ip: i }, t);
        if (i % 2 === 1) tl.set(sc.st, { ['s' + (i >> 1)]: 2 }, t + 0.7);
      }
    },
    b3(sc, tl, at) {
      for (let i = 0; i < 6; i++) {
        sc.pk.add(tl, at + i * 0.4, { from: 'srv', to: 'void', bend: -0.1, col: 'mute', label: i < 3 ? 'SYN-ACK' : '', dur: 900, stopAt: 0.9, burst: 6, hdr: hdr.synack(FAKE[20 + i]) });
      }
      tl.to(sc.st, { tmoOn: 1, duration: 0.3 }, at + 0.3);
      tl.to(sc.st, { tmo: 3, duration: 3, ease: 'none' }, at + 0.4);
    },
    b4(sc, tl, at) {
      sc.pk.add(tl, at, { from: 'c1', to: 'srv', col: 'def', label: 'SYN', dur: 900, stopAt: 0.86, burst: 10, hdr: hdr.syn(1) });
      sc.fx.pill('c1', 'Bağlanamadı', 'atk', tl, at + 1.1, { dx: 150, dy: -34 });
      // Hap, "Backlog · 8 / 8" başlığının üstünde (başlığı örtmez).
      sc.fx.hit('srv', 'Backlog dolu', tl, at + 0.8, { dy: BL.y - 52 - 470 });
      tl.to(sc.st, { ok: 0.2, duration: 0.8, ease: 'power2.out' }, at + 1);
    },
  },

  defense: {
    b1(sc, tl, at) {
      sc.fx.heal('srv', tl, at);
      tl.set(sc.st, { bl: 32 }, at);
      tl.set(sc.st, { flood: 2600 }, at + 0.3);
      for (let j = 8; j < 32; j++) tl.set(sc.st, { ['s' + j]: 2 }, at + 0.5 + (j - 8) * 0.09);
      for (let i = 0; i < 12; i++) sc.pk.add(tl, at + 0.2 + i * 0.18, { from: 'bot', to: 'srv', bend: 0.08, col: 'atk', size: 0.75, dur: 650, jit: false });
    },
    b2(sc, tl, at) {
      sc.fx.shield('srv', 'SYN cookies açık', tl, at, { dy: 150 });
      tl.set(sc.st, { cookies: 1, tmoOn: 0 }, at + 0.35);
      for (let j = 0; j < 32; j++) tl.set(sc.st, { ['s' + j]: 0 }, at + 0.4 + j * 0.02);
      const p = sc.pk.add(tl, at + 1, { from: 'srv', to: 'void', bend: -0.1, col: 'con', label: 'SYN-ACK ISN=0x7A3F', dur: 1600, stopAt: 0.9, burst: 6, hdr: hdr.synack(FAKE[40], '0x7A3F') });
      tl.set(sc.st, { mag: p.i }, at + 1.5);
      tl.set(sc.st, { mag: 0 }, at + 2.6);
    },
    b3(sc, tl, at) {
      sc.fx.heal('c1', tl, at);
      sc.pk.add(tl, at, { from: 'c0', to: 'srv', col: 'def', label: 'SYN', dur: 800, hdr: hdr.syn(0) });
      sc.pk.add(tl, at + 0.85, { from: 'srv', to: 'c0', col: 'con', label: 'SYN-ACK ISN=0x7A3F', dur: 700, hdr: hdr.synack(CIP[0], '0x7A3F') });
      sc.pk.add(tl, at + 1.6, { from: 'c0', to: 'srv', col: 'def', label: 'ACK ISN+1', dur: 700, hdr: { title: 'TCP ACK · gerçek istemci', f: [['Kaynak IP', CIP[0]], ['Hedef IP', SRV], ['Bayraklar', 'ACK'], ['Onay no', '0x7A40 (ISN+1)']] } });
      tl.to(sc.st, { link: 1, duration: 0.4 }, at + 2.3);
      sc.fx.pill([(sc.n.c0[0] + sc.n.srv[0]) / 2, (sc.n.c0[1] + sc.n.srv[1]) / 2 - 5], 'bağlantı kuruldu', 'def', tl, at + 2.35, { dy: -26 });
      tl.to(sc.st, { ok: 1, duration: 0.8, ease: 'power2.out' }, at + 2.4);
      sc.fx.flash('def', tl, at + 2.4);
    },
  },
};

export const SLOTS = { slotXY, BL };
