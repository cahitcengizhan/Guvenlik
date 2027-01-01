// Zero-Day · Sen dene (V3_6_ZERODAY_LAB.md): “İki saldırı, bir zaman çizgisi”. Aynı açık iki kez kullanılır: gün 60'ta
// yama yokken hedefli saldırı (zero-day: yalnızca ağ bölümleme ve EDR işe yarar) ve gün 159'da yama çıktıktan sonra solucan
// (n-day: zamanında yüklenen yama tamamen durdurur). Kurallar belirlenimci (§ 4): kayıp = loss(bölümleme, EDR); yama günü
// ≤ 158 ise gün 159 sonucu 0. Oynat: gün 0 → 170 ≈ 9 sn, her olayda 0,6 sn durur. Oynatma bittikten sonra bir kontrol
// değişirse sonuç satırları hemen güncellenir, değişen satır parlar, gösterge etkilenen ilk olaya (önlem → gün 55, yama →
// gün 95) atlayıp 3 sn'de sona oynar. Oynatma sürerken değişen değer o andan sonraki olaylarda geçerlidir.
import { EVENTS, END, loss, loc } from '../scenes/zdlab.js';
import { showPop } from '../ui/glossary-pop.js';
import { RM } from '../core/motion.js';
import { esc } from '../core/util.js';

const abl = n => loc(n) + 'n'; // 95’ten, 55’ten, 100’den
const fill = (s, v) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m));

export default {
  scene: 'zdlab',
  init({ L, sc, ui, host, done, active, log, state, challenge, words: W, spec }) {
    // Telefonda sahne kendi en-boy oranında (720 × 1180) çizilir; kutu 16:9'a sıkışmaz (lab.css .zd-host).
    host?.classList.add('zd-host');
    const st = sc.st, cfg = { seg: false, edr: false, patch: 190 };
    let run = 0, playing = false, paused = false, finished = false, fastRun = false;
    const via = { patch: 'policy', def: 'seg' };
    const yOf = () => (cfg.patch <= 158 ? 0 : loss(cfg.seg, cfg.edr));
    const paint = () => { st.seg = cfg.seg ? 1 : 0; st.edr = cfg.edr ? 1 : 0; st.patch = cfg.patch; sc.paint(); };
    const status = () => {
      if (st.x < 0 || st.y < 0) return state('idle');
      const v = { x: st.x, y: st.y };
      if (st.x >= 40 || st.y >= 40) state('ok', null, v); else if (st.y === 0 && st.x === 1) state('blocked', 'both'); else state('partial', null, v);
    };
    const tasks = () => {
      if (active() === 't2' && cfg.patch <= 158 && st.y === 0) done('t2', via.patch);
      if (active() === 't3' && cfg.seg && cfg.edr && st.x === 1) done('t3', via.def);
      if (cfg.patch === 158 && st.y === 0) challenge('c1');
    };

    // Yayılma: giriş bilgisayarından sırayla komşulara ince çizgiler (hareketi azaltta çizilmez).
    const spread = n => {
      const g = sc.q('#zspread'), P = sc.pcs;
      g.innerHTML = RM.on || n <= 1 ? '' : P.slice(1, n).map((p, k) => `<path class="zline${P[k].s !== p.s ? ' is-jump' : ''}" style="animation-delay:${k * 12}ms" d="M${P[k].x} ${P[k].y} L${p.x} ${p.y}"/>`).join('') +
        (cfg.seg && n === 10 ? `<circle class="zspark" cx="${(P[9].x + P[10].x) / 2}" cy="${P[9].y}" r="16"/>` : '');
    };

    async function play(from = 0, fast = false) {
      const id = ++run;
      playing = true; fastRun = fast; paused = false; st.end = 0; ui.set('play', true);
      if (!fast) { st.x = -1; st.y = -1; st.fin = 0; }
      // Bekleme kare katı (≈ 16,7 ms) olmalı; yoksa her gün bir kareye yuvarlanır ve 3 sn aşılır.
      const ms = fast ? Math.max(16, Math.floor(3000 / (END - from + 1) / 16.67) * 16.67) : 32;
      for (let d = from; d <= END && id === run && !L.dead; d++) {
        while (paused && id === run && !L.dead) await L.wait(100);
        if (id !== run || L.dead) return;
        st.day = d;
        let pause = false;
        if (d === 60) {
          if (!fast) { st.x = loss(cfg.seg, cfg.edr); log('d60', { x: st.x, extra: (cfg.seg ? ' ' + W.segStop : '') + (cfg.edr ? ' ' + W.edrStop : '') }); }
          spread(st.x); pause = true;
        }
        if (d === 66 || d === 165) sc.q('#zspread').innerHTML = '';
        if (d === 159) {
          if (!fast) { st.y = yOf(); log(st.y ? 'd159' : 'd159:safe', { y: st.y }); }
          spread(st.y); pause = true;
        }
        if (!fast) {
          if (d === 30) { log('d30'); pause = true; }
          if (d === 100) { log('d100'); pause = true; }
          if (d === 131) { log('d131'); pause = true; }
          if (d === cfg.patch) { log('patch', { z: d }); pause = true; }
        }
        paint();
        await L.wait(pause && !fast ? 600 : ms);
      }
      if (id !== run || L.dead) return;
      playing = false; fastRun = false; finished = true; st.end = 1; st.fin = 1;
      ui.set('play', false);
      paint(); status();
      if (!fast && active() === 't1') done('t1');
      tasks();
    }

    // Kontrol değişince: ilk oynatma sürüyorsa o andan sonra geçerli; senaryo bir kez bittiyse (hızlı yeniden oynatma
    // sırasında da) sonuçlar hemen yeniden hesaplanır, sonra hızlı yeniden oynatma baştan başlar.
    function changed(kind, text) {
      if (!finished || (playing && !fastRun)) { log(playing ? 'during' : 'idle', { k: text }); paint(); return; }
      const ox = st.x, oy = st.y;
      st.x = loss(cfg.seg, cfg.edr); st.y = yOf();
      st.flash = st.x !== ox ? 1 : st.y !== oy ? 2 : 0;
      paint(); status();
      L.after(900, () => { st.flash = 0; paint(); });
      const g = kind === 'patch' ? 95 : 55;
      log('replay', { k: text, gl: abl(g) });
      play(g, true);
    }

    ui.on('play', () => {
      if (playing) { paused = !paused; ui.set('play', !paused); log(paused ? 'pause' : 'resume'); paint(); return; }
      log('start'); play(0);
    });
    ui.on('reset', () => {
      run++; playing = false; fastRun = false; paused = false; finished = false;
      Object.assign(st, { day: 0, x: -1, y: -1, end: 0, fin: 0, flash: 0 });
      sc.q('#zspread').innerHTML = '';
      ui.set('play', false); paint(); status();
      sc.pk.float('net', W.resetFloat, 'con');
      log('reset');
    });
    const setPatch = (z, ctl) => { cfg.patch = z; via.patch = ctl; ui.set('delay', z - 100); if (ctl !== 'policy') ui.set('policy', null); };
    const optName = v => spec.controls.find(c => c.id === 'policy').options.find(o => o[0] === String(v))?.[1] || v;
    ui.on('policy', v => { setPatch(+v, 'policy'); changed('patch', fill(W.kPolicy, { v: optName(v) })); });
    ui.on('delay', n => { setPatch(100 + +n, 'delay'); changed('patch', fill(W.kDelay, { n, z: 100 + +n })); });
    ui.on('seg', v => { cfg.seg = v; via.def = 'seg'; changed('def', v ? W.kSegOn : W.kSegOff); });
    ui.on('edr', v => { cfg.edr = v; via.def = 'edr'; changed('def', v ? W.kEdrOn : W.kEdrOff); });

    // “Yaman” bayrağı sürüklenir (gün 100–200); sürüklemek kaydırıcıyı da günceller.
    const flag = sc.q('#zflag');
    let drag = false;
    const dayAt = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(sc.svg.getScreenCTM().inverse()); return Math.round(Math.max(100, Math.min(200, ((p.x - sc.g.ax.x) / sc.g.ax.len) * 200))); };
    flag.addEventListener('pointerdown', e => { drag = true; flag.setPointerCapture?.(e.pointerId); e.preventDefault(); });
    flag.addEventListener('pointermove', e => { if (!drag) return; setPatch(dayAt(e), 'delay'); paint(); });
    flag.addEventListener('pointerup', e => { if (!drag) return; drag = false; setPatch(dayAt(e), 'delay'); changed('patch', fill(W.kFlag, { z: cfg.patch })); });

    // Olay noktasına basınca o olayın açıklaması (günlükteki satırın aynısı); köşede “Gerçekte”.
    const evText = i => {
      const d = EVENTS[i][0], k = { 0: 'e0', 30: 'd30', 60: 'd60', 100: 'd100', 131: 'd131', 159: cfg.patch <= 158 ? 'd159:safe' : 'd159' }[d];
      return fill(k === 'e0' ? W.e0 : spec.log[k], { x: loss(cfg.seg, cfg.edr), y: yOf(), z: cfg.patch, extra: '' });
    };
    sc.svg.addEventListener('click', e => {
      const ev = e.target.closest('[data-ev]');
      if (ev) showPop(ev, `<b>${esc(EVENTS[+ev.dataset.ev][1])}</b><span>${esc(evText(+ev.dataset.ev))}</span>`);
      else if (e.target.closest('#zreal')) showPop(sc.q('#zreal'), `<b>${esc(W.realLabel)}</b><span>${esc(W.real)}</span>`);
    });

    // Testler (geri sarma: gün 0, 60, 100, 159, 170 → aynı çizim) sahne öğesinden günü verip çizdirir.
    sc.svg.zdSeek = d => { st.day = d; sc.q('#zspread').innerHTML = ''; paint(); };
    paint(); status();
    return {
      // Geri sarma ve testler: günü verip o anki durumu çizer.
      seek(day) { st.day = day; paint(); },
      destroy() { run++; },
    };
  },
};
