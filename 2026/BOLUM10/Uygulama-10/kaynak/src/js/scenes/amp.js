// DoS / DDoS sahnesi (v2 seviye 6): saldırgan → saldırganın ISP Router'ı → üç açık sunucu (DNS, NTP, memcached)
// → kurban. Kurbanın yanında "dolan sıvı" hat göstergesi (10 Gbit/s). Önlemde BCP38, sunucuyu kapatma ve CDN.
// Durum: fill hat doluluğu (1 = %100), req saldırganın istek akışı, flood memcached akışı, refl DNS/NTP yansımaları.
import { IC, T, W, pill } from '../stage/icons.js';
import { mulberry32 } from '../core/util.js';

export const VIC = '198.51.100.77';
const TUBE = { x: 1205, y: 230, w: 46, h: 260 };
const lbl = sc => sc.opts.labels || {};

export const ahdr = {
  req: (proto = 'DNS', dst = '203.0.113.53') => ({ title: `UDP · ${proto} isteği`, f: [['Kaynak IP', VIC, 'sahte: kurbanın adresi'], ['Hedef IP', dst], ['Boyut', '60 bayt']], note: 'UDP’de bağlantı kurulmadığı için kaynak adres doğrulanmaz.' }),
  resp: (proto, k) => ({ title: `UDP · ${proto} yanıtı`, f: [['Kaynak IP', '203.0.113.53'], ['Hedef IP', VIC], ['Boyut', `isteğin ${k} katı`]] }),
};

export default {
  id: 'amp',
  label: 'Yansıtma ve yükseltme sahnesi: saldırgan, ISP Router’ı, açık sunucular ve kurban',
  layout: {
    atk: [120, 360], isp: [320, 360], dns: [640, 170], ntp: [640, 360], mc: [640, 550],
    cdn: [905, 360], vic: [1075, 360], users: [865, 600], users2: [955, 600], bots: [-90, 360], mid: [560, 360],
  },
  radius: { isp: 70, mc: 78, vic: 80, dns: 74, ntp: 74 },
  // amp: Sen dene'de seçili yükseltici ('dns' | 'ntp' | 'mc'); off_<sunucu>: sunucu yalnızca kendi ağına cevap veriyor (kilit).
  // uc: gerçek kullanıcıların ulaşma oranı (Sen dene sayacı, -1 = gizli).
  state: () => ({ out: 0, fill: 0.08, req: 0, flood: 0, refl: 0, bots: 0, bcp: 0, mcOff: 0, cdn: 0, legit: 1, rate: 1, amp: '', off_dns: 0, off_ntp: 0, off_mc: 0, uc: -1 }),

  render(sc) {
    const n = sc.n, L = { ...lbl(sc) };
    let dots = '';
    const r = mulberry32(140);
    for (let i = 0; i < 140; i++) {
      const x = n.bots[0] + (r() + r() - 1) * 230, y = n.bots[1] + (r() + r() + r() - 1.5) * 330;
      dots += `<circle class="bot-dot" data-k="${i}" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="5"/>`;
    }
    const tube = `<g class="tube-g"><rect class="tube" x="${TUBE.x}" y="${TUBE.y}" width="${TUBE.w}" height="${TUBE.h}" rx="18"/>` +
      `<rect class="tube__v" id="tube-v" x="${TUBE.x}" y="${TUBE.y + TUBE.h}" width="${TUBE.w}" height="0" rx="18"/>` +
      `<path class="tube__max" d="M${TUBE.x - 8} ${TUBE.y} h${TUBE.w + 16}"/>` +
      T(TUBE.x + TUBE.w / 2, TUBE.y - 16, '%', { s: 17, w: 700, c: 't-m', id: 'tube-p' }) + '</g>';
    return `<g id="botcloud">${dots}</g>` +
      W(sc, 'atk', 'isp', 0, '', 'w-ai') + ['dns', 'ntp', 'mc'].map(s => W(sc, 'isp', s, 0.05) + W(sc, s, 'vic', -0.05)).join('') + W(sc, 'users', 'vic', 0.05) + W(sc, 'users2', 'vic', 0.03) +
      IC.attacker('atk', ...n.atk) + T(n.atk[0], n.atk[1] + 96, L.out || '', { s: 16, w: 600, c: 't-atk lbl-out' }) +
      IC.router('isp', ...n.isp, { label: 'ISP Router’ı' }) +
      IC.server('dns', ...n.dns, { label: 'DNS', sub: 'açık sunucu' }) + IC.server('ntp', ...n.ntp, { label: 'NTP', sub: 'açık sunucu' }) +
      IC.server('mc', ...n.mc, { label: 'memcached', sub: 'açık sunucu' }) +
      `<g id="cdn-g" style="opacity:0">${IC.cdn('cdn', ...n.cdn, { label: 'CDN', sub: 'trafik temizleme', mono: false })}</g>` +
      IC.person('users', ...n.users, { label: '', k: 1.1 }) + IC.person('users2', ...n.users2, { label: '', k: 1.1 }) +
      T((n.users[0] + n.users2[0]) / 2, n.users[1] + 64, 'Gerçek kullanıcılar', { s: 16, w: 600 }) +
      T((n.users[0] + n.users2[0]) / 2, n.users[1] + 88, '', { s: 15, w: 700, c: 't-m', id: 'ucount' }) +
      ['dns', 'ntp', 'mc'].map(k => `<g id="lock-${k}" class="lockg" style="opacity:0" transform="translate(${n[k][0] + 62},${n[k][1] - 52})"><rect x="-13" y="-4" width="26" height="22" rx="4" class="lock-b"/><path d="M-8 -4v-7a8 8 0 0 1 16 0v7" class="lock-s"/></g>`).join('') +
      pill(n.dns[0] + 112, n.dns[1] - 58, '×54', 'atk', { id: 'x54', hidden: true, s: 18 }) + pill(n.ntp[0] + 112, n.ntp[1] - 58, '×557', 'atk', { id: 'x557', hidden: true, s: 18 }) +
      IC.server('vic', ...n.vic, { label: 'Kurban', sub: VIC }) + tube +
      T(TUBE.x + TUBE.w / 2, TUBE.y + TUBE.h + 34, L.line || '', { s: 16, w: 600, c: 'lbl-out' }) +
      pill(n.mc[0] + 118, n.mc[1] - 64, L.x51 || '×51.000', 'atk', { id: 'x51', hidden: true, s: 18 });
  },

  paint(sc, st) {
    const v = Math.max(0, Math.min(1.25, st.fill)), h = TUBE.h * Math.min(1, v);
    const tv = sc.q('#tube-v');
    tv.setAttribute('y', TUBE.y + TUBE.h - h); tv.setAttribute('height', h);
    tv.setAttribute('class', 'tube__v' + (v >= 1 ? ' is-full' : v > 0.6 ? ' is-warm' : ''));
    sc.q('#tube-p').textContent = '%' + Math.round(v * 100);
    sc.qa('.lbl-out').forEach(e => { e.style.opacity = st.out; });
    sc.qa('.bot-dot').forEach(c => { c.style.opacity = +c.dataset.k < st.bots * 140 ? 1 : 0; });
    sc.q('#cdn-g').style.opacity = st.cdn;
    const full = v >= 1, r = st.rate || 1;
    const via = st.cdn > 0.5 ? 0.62 : 0;
    ['dns', 'ntp', 'mc'].forEach(k => { sc.q('#lock-' + k).style.opacity = st['off_' + k] ? 1 : 0; });
    const uc = sc.q('#ucount');
    uc.textContent = st.uc >= 0 ? `%${Math.round(st.uc * 100)} ulaşıyor` : '';
    uc.setAttribute('class', 't-m ' + (st.uc >= 0.8 ? 't-def' : st.uc >= 0 && st.uc < 0.5 ? 't-atk' : ''));
    // Sen dene: akış seçili yükselticiden gelir; blok boyutu yükseltme oranına göre. Kapalı sunucu cevap vermez.
    if (st.amp) {
      const a = st.amp, off = st['off_' + a], go = st.req && !st.bcp;
      sc.q('#x51').style.opacity = go && !off && a === 'mc' ? 1 : 0;
      sc.q('#x54').style.opacity = go && !off && a === 'dns' ? 1 : 0;
      sc.q('#x557').style.opacity = go && !off && a === 'ntp' ? 1 : 0;
      sc.streams({
        req: st.req ? { from: 'atk', to: 'isp', rate: 70 * r, col: 'atk', size: 1.6, spread: 6, speed: 300, stopAt: st.bcp ? 0.86 : 0 } : null,
        fwd: go ? { from: 'isp', to: a, rate: 60 * r, col: 'atk', size: 1.6, spread: 6, curve: 0.05, speed: 320, stopAt: off ? 0.86 : 0 } : null,
        mcv: go && !off ? { from: a, to: 'vic', rate: 34 * r, col: 'atk', size: { dns: 3.6, ntp: 5, mc: 7.5 }[a], spread: 14, curve: -0.05, speed: 360, stopAt: via } : null,
        dnsv: null, ntpv: null, b2d: null, b2n: null, b2m: null, leg: null,
      });
      return;
    }
    sc.q('#x51').style.opacity = st.flood && !st.mcOff ? 1 : 0;
    sc.q('#x54').style.opacity = 0; sc.q('#x557').style.opacity = 0;
    sc.streams({
      req: st.req ? { from: 'atk', to: 'isp', rate: 70 * r, col: 'atk', size: 1.6, spread: 6, speed: 300, stopAt: st.bcp ? 0.86 : 0 } : null,
      fwd: st.req && !st.bcp && !st.mcOff ? { from: 'isp', to: 'mc', rate: 60 * r, col: 'atk', size: 1.6, spread: 6, curve: 0.05, speed: 320 } : null,
      mcv: st.flood && !st.mcOff ? { from: 'mc', to: 'vic', rate: 34 * r, col: 'atk', size: 7.5, spread: 14, curve: -0.05, speed: 360, stopAt: via } : null,
      dnsv: st.refl ? { from: 'dns', to: 'vic', rate: 90, col: 'atk', size: 4.2, spread: 12, curve: -0.05, speed: 380, stopAt: via } : null,
      ntpv: st.refl ? { from: 'ntp', to: 'vic', rate: 90, col: 'atk', size: 4.6, spread: 12, curve: -0.05, speed: 380, stopAt: via } : null,
      b2d: st.bots ? { from: 'bots', to: 'dns', rate: 260, col: 'atk', size: 1.4, spread: 60, curve: 0.08, speed: 520 } : null,
      b2n: st.bots ? { from: 'bots', to: 'ntp', rate: 260, col: 'atk', size: 1.4, spread: 60, speed: 520 } : null,
      b2m: st.bots && !st.mcOff ? { from: 'bots', to: 'mc', rate: 260, col: 'atk', size: 1.4, spread: 60, curve: -0.08, speed: 520 } : null,
      leg: st.legit ? { from: 'users', to: 'vic', rate: 14, col: 'def', size: 3.4, spread: 6, curve: 0.05, speed: 260, stopAt: full && !st.cdn ? 0.84 : 0 } : null,
    });
  },

  attack: {
    b1(sc, tl, at) { tl.to(sc.st, { out: 1, duration: 0.5 }, at); },
    b2(sc, tl, at) {
      sc.pk.add(tl, at + 0.2, { from: 'atk', to: 'isp', col: 'atk', label: 'DNS isteği', dur: 800, size: 0.8, hdr: ahdr.req() });
      const p = sc.pk.add(tl, at + 1.05, { from: 'isp', to: 'dns', bend: 0.05, col: 'atk', label: 'DNS isteği', dur: 1100, size: 0.8, hdr: ahdr.req() });
      tl.set(sc.st, { mag: p.i }, at + 0.55);
      tl.set(sc.st, { mag: 0 }, at + 2.4);
    },
    b3(sc, tl, at) {
      sc.pk.add(tl, at + 0.1, { from: 'dns', to: 'vic', bend: -0.05, col: 'atk', shape: 'block', size: 2.2, label: lbl(sc).x54 || '×54', dur: 1500, hdr: ahdr.resp('DNS', 54) });
      tl.to(sc.st, { fill: 0.3, duration: 0.6 }, at + 1.6);
    },
    b4(sc, tl, at) {
      tl.set(sc.st, { req: 1, flood: 1 }, at);
      tl.to(sc.st, { fill: 1.18, duration: 2.4, ease: 'power1.in' }, at + 0.6);
      sc.fx.hit('vic', lbl(sc).full, tl, at + 2.9);
      sc.fx.shake(6, tl, at + 2.9);
    },
    b5(sc, tl, at) {
      tl.to(sc.st, { bots: 1, duration: 1.6, ease: 'none' }, at);
      tl.set(sc.st, { refl: 1 }, at + 0.8);
    },
  },

  defense: {
    b1(sc, tl, at) {
      sc.fx.shield('isp', lbl(sc).bcp, tl, at, { dy: 120 });
      tl.set(sc.st, { bcp: 1 }, at + 0.3);
    },
    b2(sc, tl, at) {
      sc.fx.shield('mc', lbl(sc).closed, tl, at, { dy: 125 });
      tl.set(sc.st, { mcOff: 1 }, at + 0.3);
      tl.to(sc.st, { fill: 0.75, duration: 1.4 }, at + 0.5);
    },
    b3(sc, tl, at) {
      tl.to(sc.st, { cdn: 1, duration: 0.5 }, at);
      tl.to(sc.st, { fill: 0.14, duration: 1.6, ease: 'power2.out' }, at + 0.7);
      sc.fx.heal('vic', tl, at + 0.9);
      sc.fx.shield('cdn', '', tl, at + 0.5, { r: 70 });
    },
  },
};

export const TUBE_BOX = TUBE;
