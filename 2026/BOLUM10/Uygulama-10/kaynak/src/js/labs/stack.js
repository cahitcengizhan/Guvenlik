// Memory / Buffer · Sen dene (V3_3 § 2 K10). Simülasyondur: girdi yalnızca sahnedeki kutulara yazılır. Yazarken bayt
// sayacı canlı (16'yı geçince kırmızı). Önlemler site yeniden çalıştırmadan anında görünür: canary katı eklenir,
// ASLR bellek haritasını karıştırır, güvenli kopyalama kod satırını fgets yapar.
// Sonuç tablosu: kısa → normal; uzun → çöker | canary durdurur | ASLR çöker | güvenli keser; hedefli → admin_paneli()
// | canary durdurur | ASLR boşluğa düşer, çöker | güvenli keser.
// t1 ≤ 16 bayt normal döndü · t2 uzun girdiyle program çöktü · t3 (hedef) hedefli girdi admin_paneli()'ne ulaşamadı.
import { esc } from '../core/util.js';
import { INPUTS } from '../scenes/stack.js';

const bytes = s => new TextEncoder().encode(s).length;

export default {
  scene: 'stack',
  init({ L, sc, ui, done, active, log, state, challenge, words: W }) {
    const st = sc.st;
    let canary = false, aslr = false, safe = false, busy = false;
    st.addr = 1;
    const paint = () => { st.can = canary ? 1 : 0; st.aslr = aslr ? 1 : 0; st.safe = safe ? 1 : 0; sc.paint(); };
    // Girdi kutusu ve Çalıştır düğmesi; altında canlı bayt sayacı (kısayollar girdi kutusunda devre dışıdır).
    const row = document.createElement('div');
    row.className = 'ctlbox';
    row.innerHTML = `<div class="inrow ctl" data-ctl="input"><label class="sr-only" for="ov-in">${esc(W.placeholder)}</label><input id="ov-in" maxlength="40" autocomplete="off" placeholder="${esc(W.placeholder)}"><button type="button" class="btn btn--con" data-run>${esc(W.run)}</button></div>
      <p class="ctl__info"><span class="inrow__n mono">0 / 16 bayt</span> · ${esc(W.inputInfo)}</p>`;
    ui.root.querySelector('.ctls').prepend(row);
    const input = row.querySelector('input'), count = row.querySelector('.inrow__n');
    input.addEventListener('input', () => { const n = bytes(input.value); count.textContent = `${n} / 16 bayt`; count.classList.toggle('is-over', n > 16); });

    // kind: 1 uzun, 2 hedefli, 3 öğrencinin girdisi.
    async function exec(kind, text) {
      if (busy) return null;
      busy = true;
      INPUTS[3] = text || '';
      Object.assign(st, { inp: kind, n: 0, eip: 0, jump: 0, segv: 0, smash: 0 });
      paint();
      const full = kind === 3 ? bytes(text) : INPUTS[kind].length, len = safe ? Math.min(16, full) : full;
      for (let i = 1; i <= len && !L.dead; i++) { st.n = i; paint(); await L.wait(45); }
      busy = false;
      if (L.dead) return null;
      if (full <= 16) { st.jump = 1; st.eip = 0; paint(); sc.pk.float('stk', W.ok, 'def'); log('ok', { n: full }); state('idle', 'normal'); return 'ok'; }
      if (safe) { st.jump = 1; st.eip = 0; paint(); sc.fx.shield('stk', W.cut); log('safe'); state('blocked', 'safe'); return 'safe'; }
      if (canary) { st.smash = 1; paint(); sc.fx.shield('stk', ''); sc.pk.float('stk', W.caught, 'def'); log('canary'); state('blocked', 'canary'); return 'canary'; }
      if (kind === 2 && !aslr) {
        st.eip = 2; st.jump = 2; paint();
        sc.fx.hit('map', W.admin, null, 0, { r: 150, dy: -230 });
        log('aimed'); state('ok');
        return 'admin';
      }
      // Uzun girdi ya da ASLR açıkken hedefli girdi: adres boşluğa düşer, program çöker.
      st.eip = kind === 2 ? 3 : 1; st.jump = kind === 2 ? 3 : 0; st.segv = 1; paint();
      sc.fx.glitchNow('stk'); sc.fx.hit('stk', '', null, 0, { quiet: true });
      sc.pk.float('stk', W.crash, 'atk');
      log(kind === 2 ? 'aslr' : 'crash', { n: full }); state('partial');
      return kind === 2 ? 'aslr' : 'crash';
    }

    async function runInput() {
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      if ((await exec(3, text)) === 'ok') done('t1');
    }
    row.querySelector('[data-run]').addEventListener('click', runInput);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); runInput(); } });
    ui.on('long', async () => { log('run:long'); if ((await exec(1)) === 'crash') done('t2'); });
    ui.on('aimed', async () => {
      log('run:aimed');
      const r = await exec(2);
      if (r && r !== 'admin') {
        if (active() === 't3') done('t3', r);
        if (r === 'canary' || r === 'safe') challenge('c1');
      }
    });
    const def = (k, v) => { log(k + (v ? ':on' : ':off')); paint(); };
    ui.on('canary', v => { canary = v; def('canary', v); });
    ui.on('aslr', v => { aslr = v; def('aslr', v); });
    ui.on('safe', v => { safe = v; def('safe', v); });
    paint();

    return {
      cond(id) {
        if (id === 't2' && (canary || safe)) return W.condT2;
        return '';
      },
    };
  },
};
