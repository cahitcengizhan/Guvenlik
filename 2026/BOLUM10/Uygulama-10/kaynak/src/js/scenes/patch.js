// Zero-Day sahnesi (v2 seviye 10): üstte zaman çizgisi (gün 0–180), altta kurumun 40 bilgisayarı (4 bölüm × 10),
// sağda iki örnek kurum. (GSAP özel adı olan "delay" durum alanı olarak kullanılmaz.) Durum: day gün, win zero-day penceresi, down düşen bilgisayar sayısı, green yamalı, seg, edr.
import { T, pill } from '../stage/icons.js';
import { mulberry32 } from '../core/util.js';

const lb = sc => sc.opts.labels || {};
const TL = { x: 110, y: 130, w: 960 };
const dx = d => TL.x + (d / 180) * TL.w;
export const PCS = Array.from({ length: 40 }, (_, i) => ({ s: Math.floor(i / 10), x: 110 + Math.floor(i / 10) * 230 + (i % 5) * 42, y: 330 + (Math.floor(i / 5) % 2) * 70 }));
// Solucanın düşürme sırası (tohumlu): ilk bölümden başlayıp yayılır.
export const ORDER = (() => { const r = mulberry32(159), a = PCS.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.sort((x, y) => PCS[x].s - PCS[y].s || 0); })();

export default {
  id: 'patch',
  label: 'Zero-day sahnesi: zaman çizgisi ve kurumun 40 bilgisayarı',
  layout: { tl: [590, 150], org: [460, 440], worm: [40, 440], o1: [1150, 350], o2: [1150, 520] },
  radius: { org: 200 },
  // mine: Sen dene'de seçilen yama gecikmesi (gün, -1 = gizli); zaman çizgisinde "Yamayı yüklediğin gün" işareti kayar.
  state: () => ({ day: 0, win: 0, patch: 0, exp: 0, down: 0, green: 0, seg: 0, edr: 0, pulse: 0, flood: 0, bounce: 0, post: 0, worm: 0, mine: -1 }),

  render(sc) {
    const L = lb(sc);
    const ticks = [0, 30, 60, 90, 120, 150, 180].map(d => `<path class="tick" d="M${dx(d)} ${TL.y} v12"/>${T(dx(d), TL.y + 34, String(d), { s: 14, c: 't-mute' })}`).join('');
    const pcs = PCS.map((p, i) => `<g class="pc" id="pc${i}" transform="translate(${p.x},${p.y})"><rect class="pc__b" x="-16" y="-20" width="32" height="24" rx="3"/><path class="pc__s" d="M-20 6h40l-4 6h-32z"/><text class="pc__t" x="0" y="-3" text-anchor="middle" font-size="15" font-weight="700"></text></g>`).join('');
    const secs = [0, 1, 2, 3].map(s => `<rect class="secbox" x="${82 + s * 230}" y="290" width="212" height="152" rx="10"/>${T(188 + s * 230, 470, `Bölüm ${s + 1}`, { s: 14, c: 't-mute' })}`).join('');
    return `<path class="axis" d="M${TL.x} ${TL.y} H${TL.x + TL.w}"/>${ticks}` +
      `<rect id="winbar" class="winbar" x="${dx(30)}" y="${TL.y - 16}" width="${dx(100) - dx(30)}" height="16" rx="4" style="opacity:0"/>` +
      `<rect id="ndbar" class="ndbar" x="${dx(100)}" y="${TL.y - 16}" width="${dx(180) - dx(100)}" height="16" rx="4" style="opacity:0"/>` +
      `<circle id="daymk" class="axis__mk" cx="${dx(0)}" cy="${TL.y}" r="10"/>${T(TL.x + TL.w + 70, TL.y + 8, 'Gün 0', { s: 24, w: 700, c: 't-m', id: 'dayt' })}` +
      `<g id="m-zero" style="opacity:0">${pill((dx(30) + dx(100)) / 2, TL.y - 42, L.zero || '', 'atk', { s: 14 })}</g>` +
      `<g id="m-patch" style="opacity:0">${pill(dx(100), TL.y + 66, L.patch || '', 'def', { s: 14 })}</g>` +
      `<g id="m-exp" style="opacity:0">${pill(dx(130), TL.y + 106, L.exploit || '', 'atk', { s: 14 })}</g>` +
      `<g id="m-delay" style="opacity:0">${pill(dx(160), TL.y - 42, '', 'warn', { s: 14, id: 'delayp' })}</g>` +
      `<g id="m-mine" style="opacity:0"><path class="mine-l" id="mine-l" d=""/>${T(0, TL.y - 34, '', { s: 15, w: 700, a: 'start', c: 't-m t-warn', id: 'mine-t' })}</g>` +
      secs + `<g id="segs" style="opacity:0">${[0, 1, 2, 3].map(s => `<rect class="segbox" x="${78 + s * 230}" y="286" width="220" height="160" rx="12"/>`).join('')}${pill(460, 268, L.seg || '', 'def', { s: 13 })}</g>` + pcs +
      `<g id="edrp" style="opacity:0">${pill(980, 470, L.edr || 'EDR', 'con', { s: 14 })}</g>` +
      ['o1', 'o2'].map((k, i) => `<g><rect class="panel-svg" x="${sc.n[k][0] - 90}" y="${sc.n[k][1] - 56}" width="180" height="112" rx="12"/>${T(sc.n[k][0], sc.n[k][1] - 26, `Kurum ${i === 0 ? 'A' : 'B'}`, { s: 15, w: 700 })}<circle class="pulse" id="pl${i}" cx="${sc.n[k][0]}" cy="${sc.n[k][1] + 14}" r="14" style="opacity:0"/></g>`).join('');
  },

  paint(sc, st) {
    const d = Math.max(0, Math.min(180, st.day));
    sc.q('#daymk').setAttribute('cx', dx(d));
    sc.q('#dayt').textContent = 'Gün ' + Math.round(d);
    sc.q('#winbar').style.opacity = st.win;
    sc.q('#ndbar').style.opacity = st.patch * 0.7;
    sc.q('#m-zero').style.opacity = st.win;
    sc.q('#m-patch').style.opacity = st.patch;
    sc.q('#m-exp').style.opacity = st.exp;
    sc.q('#segs').style.opacity = st.seg;
    sc.q('#edrp').style.opacity = st.edr;
    const dp = sc.q('#delayp text'); if (dp) dp.textContent = st.post ? `${st.post} gün` : '';
    sc.q('#m-delay').style.opacity = st.post ? 1 : 0;
    const mine = st.mine >= 0, mx = dx(Math.min(180, 100 + Math.max(0, st.mine)));
    sc.q('#m-mine').style.opacity = mine ? 1 : 0;
    if (mine) {
      sc.q('#mine-l').setAttribute('d', `M${mx} ${TL.y - 26} V${TL.y + 14}`);
      const t = sc.q('#mine-t');
      t.setAttribute('x', Math.min(mx + 8, TL.x + TL.w - 236)); t.textContent = 'Yamayı yüklediğin gün: ' + (100 + st.mine);
    }
    const down = new Set(ORDER.slice(0, Math.round(st.down)));
    PCS.forEach((p, i) => {
      const g = sc.q('#pc' + i), bad = down.has(i), e = st.edr && !bad && i % 7 === 3;
      g.setAttribute('class', 'pc' + (bad ? ' is-bad' : st.green ? ' is-ok' : ''));
      g.querySelector('text').textContent = bad ? '✕' : st.green ? '✓' : e ? 'E' : '';
    });
    [0, 1].forEach(i => { sc.q('#pl' + i).style.opacity = st.pulse * (i ? 0.7 : 1); });
    sc.streams({ worm: st.flood ? { from: 'worm', to: 'org', rate: st.flood, col: 'atk', size: 2.4, spread: 90, speed: 520, stopAt: st.bounce ? 0.55 : 0 } : null });
  },

  attack: {
    b1(sc, tl, at) { tl.to(sc.st, { day: 30, duration: 2, ease: 'none' }, at); tl.to(sc.st, { pulse: 1, duration: 0.4, yoyo: true, repeat: 3 }, at + 0.6); },
    b2(sc, tl, at) { tl.to(sc.st, { day: 100, duration: 1.6, ease: 'none' }, at); tl.to(sc.st, { patch: 1, win: 1, duration: 0.4 }, at + 1.6); },
    b3(sc, tl, at) { tl.to(sc.st, { day: 115, duration: 0.8, ease: 'none' }, at); tl.to(sc.st, { exp: 1, duration: 0.3 }, at + 0.8); },
    b4(sc, tl, at) {
      tl.set(sc.st, { post: 90 }, at);
      tl.to(sc.st, { day: 159, duration: 1.2, ease: 'none' }, at);
      tl.set(sc.st, { flood: 700 }, at + 1.2);
      tl.to(sc.st, { down: 40, duration: 1.8, ease: 'power1.in' }, at + 1.5);
      sc.fx.shake(6, tl, at + 3.1);
      sc.fx.hit('org', '', tl, at + 3.1, { r: 230 });
      tl.set(sc.st, { flood: 0 }, at + 3.4);
    },
  },

  defense: {
    b1(sc, tl, at) {
      sc.fx.heal('org', tl, at);
      tl.to(sc.st, { day: 100, down: 0, duration: 1, ease: 'power2.inOut' }, at);
      tl.set(sc.st, { post: 14 }, at + 1);
      tl.to(sc.st, { day: 114, duration: 0.6, ease: 'none' }, at + 1.1);
      tl.set(sc.st, { green: 1 }, at + 1.7);
      tl.to(sc.st, { day: 159, duration: 1, ease: 'none' }, at + 1.8);
      tl.set(sc.st, { flood: 700, bounce: 1 }, at + 2.8);
      tl.set(sc.st, { flood: 0 }, at + 4);
    },
    b2(sc, tl, at) {
      tl.set(sc.st, { green: 0, post: 90, bounce: 0, day: 115 }, at);
      tl.to(sc.st, { seg: 1, edr: 1, duration: 0.4 }, at + 0.1);
      tl.to(sc.st, { day: 159, duration: 1, ease: 'none' }, at + 0.5);
      tl.set(sc.st, { flood: 500 }, at + 1.5);
      tl.to(sc.st, { down: 6, duration: 1, ease: 'power1.in' }, at + 1.7);
      tl.set(sc.st, { flood: 0 }, at + 2.9);
    },
  },
};
