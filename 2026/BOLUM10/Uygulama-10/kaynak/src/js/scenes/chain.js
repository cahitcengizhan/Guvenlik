// Final · saldırı zinciri: beş halka yatay bir zincir; saldırgan simgesi halkadan halkaya ilerler. Seçilen savunma
// kendi halkasını keser (kalkan); 2. halka (parola) kesilirse saldırgan 3. halkaya (Cookie) sapar. Altta kayıplar.
// play(sc, tl, at, set, topic): bir senaryoyu zaman çizgisine ekler (anlatım) ya da hemen oynatır (Sen dene).
import { T, pill } from '../stage/icons.js';
import { esc } from '../core/util.js';

const X = [170, 400, 630, 860, 1090], Y = 250, R = 74;
const LOSS = [0, 1, 1, 2, 3]; // halka geçilince eklenen kayıp (sıra)

// Zincir nerede kırılır? -1: kırılmaz. 2. ve 3. halka birbirinin yerine geçer (parola ya da Cookie).
export function breakAt(cut) {
  if (cut.has(0)) return 0;
  if (cut.has(1) && cut.has(2)) return 2;
  if (cut.has(3)) return 3;
  if (cut.has(4)) return 4;
  return -1;
}

export default {
  id: 'chain',
  label: 'Saldırı zinciri: beş halka, savunmalar ve kayıplar',
  layout: Object.fromEntries([...X.map((x, i) => ['l' + i, [x, Y]]), ['atk', [40, Y]], ['loss', [640, 560]]]),
  radius: Object.fromEntries(X.map((_, i) => ['l' + i, R])),
  state: () => { const s = { ax: 0, loss: 0, none: 0 }; X.forEach((_, i) => { s['s' + i] = 0; s['d' + i] = 0; }); return s; },

  render(sc) {
    const t = sc.opts.topic || {}, links = t.links || [], losses = t.losses || [];
    const ring = (x, i) => `<g class="ring" id="ring${i}"><circle class="ring__c" cx="${x}" cy="${Y}" r="${R}"/>` +
      `<text x="${x}" y="${Y - 6}" text-anchor="middle" font-size="34" font-weight="700" class="t-m">${i + 1}</text>` +
      `<path class="ring__crack" d="M${x - 20} ${Y - R - 6} l14 30 -12 22 18 26 -8 ${2 * R - 70}" />` +
      T(x, Y + R + 34, esc(links[i]?.[0] || ''), { s: 18, w: 700 }) + '</g>';
    const lossBoxes = losses.map((l, i) => `<g class="lossb" id="lo${i}"><rect x="${140 + i * 260}" y="520" width="240" height="70" rx="10" class="lossb__r"/>${T(260 + i * 260, 562, esc(l), { s: 16, w: 600 })}</g>`).join('');
    return `<path class="chain__line" d="M${X[0]} ${Y} H${X[4]}"/>` + X.map(ring).join('') +
      X.map((x, i) => `<g id="dp${i}" style="opacity:0">${pill(x, Y - R - 36, (t.defenses || []).find(d => d.cuts === i)?.name || '', 'def', { s: 14 })}</g>`).join('') +
      `<g id="atkic" transform="translate(40,${Y})"><circle r="26" class="atk-dot"/><text y="8" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">✕</text></g>` +
      T(140, 500, sc.opts.words?.loss || 'Kayıplar', { s: 16, w: 700, a: 'start', c: 't-mute' }) + lossBoxes +
      `<g id="none" style="opacity:0">${pill(640, 640, sc.opts.words?.none || 'Kayıp yok', 'def', { s: 20 })}</g>`;
  },

  paint(sc, st) {
    const t = sc.opts.topic || {};
    const f = Math.max(0, Math.min(5, st.ax)), i0 = Math.min(4, Math.floor(f));
    const x = f >= 5 ? X[4] + 90 : f <= 0 ? 40 : X[i0] + (X[Math.min(4, i0 + 1)] - X[i0]) * (f - i0);
    sc.q('#atkic').setAttribute('transform', `translate(${f < 1 ? 40 + (X[0] - 40) * f : x},${Y})`);
    X.forEach((_, i) => {
      sc.q('#ring' + i).setAttribute('class', 'ring' + ['', ' is-hit', ' is-cut', ' is-broken'][st['s' + i]]);
      sc.q('#dp' + i).style.opacity = st['d' + i] ? 1 : 0;
    });
    (t.losses || []).forEach((_, i) => sc.q('#lo' + i).classList.toggle('is-on', st.loss > i));
    sc.q('#none').style.opacity = st.none;
  },

  // Senaryo: seçilen savunmalarla saldırgan halkalardan geçer. tl yoksa hemen oynar.
  play(sc, tl, at, set, topic) {
    const own = !tl;
    if (own) tl = window.gsap.timeline({ onUpdate: () => sc.paint(), onComplete: () => sc.paint() });
    const defs = topic.defenses.filter(d => set.includes(d.id));
    const cut = new Set(defs.map(d => d.cuts).filter(c => c >= 0));
    const br = breakAt(cut);
    const reset = { ax: 0, loss: 0, none: 0 };
    X.forEach((_, i) => { reset['s' + i] = 0; reset['d' + i] = cut.has(i) ? 1 : 0; });
    tl.set(sc.st, reset, at);
    let t = at + 0.2, loss = 0;
    for (let i = 0; i < 5; i++) {
      tl.to(sc.st, { ax: i + 1, duration: 0.55, ease: 'power1.inOut' }, t);
      t += 0.55;
      if (i === br) {
        tl.set(sc.st, { ['s' + i]: 3 }, t);
        if (own) tl.call(() => sc.fx.shield('l' + i, '', null, 0, { r: 70 }), null, t);
        else sc.fx.shield('l' + i, '', tl, t, { r: 70 });
        tl.to(sc.st, { ax: i + 0.55, duration: 0.3, ease: 'power2.out' }, t);
        if (!loss) { tl.to(sc.st, { none: 1, duration: 0.3 }, t + 0.2); if (own) tl.call(() => sc.fx.flash('def'), null, t + 0.2); else sc.fx.flash('def', tl, t + 0.2); }
        return tl;
      }
      if (cut.has(i)) {
        // Kesildi ama yolu var (parola → Cookie): kalkan çıkar, saldırgan bir sonraki halkaya sapar.
        tl.set(sc.st, { ['s' + i]: 2 }, t);
        continue;
      }
      tl.set(sc.st, { ['s' + i]: 1 }, t);
      if (LOSS[i] >= loss) { loss = LOSS[i] + 1; tl.set(sc.st, { loss }, t); }
      t += 0.15;
    }
    if (!own) sc.fx.shake(6, tl, t); else tl.call(() => sc.fx.shakeNow(6), null, t);
    return tl;
  },
};
