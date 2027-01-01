// Password · Sen dene (V3_7_PAROLA_LAB.md): “Sızıntıdan hesaba”. Forumun kullanıcı tablosu sızar (① saklama yöntemi),
// saldırgan verilen sürede kırar (② saldırganın süresi), kırılan parolalar mağaza sitesinde denenir (③ Multi-Factor
// Authentication). Bir satır, süresi bütçeye eşit ya da küçükse kırılır; düz metinde hepsi baştan kırık. Oynatma: sızıntı
// 0,8 sn → süre çubuğu ≈ 4 sn (logaritmik) → kırılan her parola mağazada 0,3 sn. Oynatma bittikten sonra bir kontrol
// değişirse tablo hemen yeni sonuca geçer, değişen satırlar parlar, yalnızca etkilenen aşama yeniden oynar.
import { BUDGETS, SPEED, cracked } from '../scenes/pwlab.js';
import { showPop } from '../ui/glossary-pop.js';
import { RM } from '../core/motion.js';
import { esc } from '../core/util.js';

const fill = (s, v) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => (v[k] ?? m));

export default {
  scene: 'pwlab',
  init({ L, sc, ui, host, done, active, log, state, challenge, words: W }) {
    // Telefonda satırlar kart olur; sahne kendi oranında (720 × 1560) çizilir (lab.css .pw-host).
    host?.classList.add('pw-host');
    const st = sc.st, U = W.users;
    let run = 0, playing = false, fastRun = false, finished = false;
    const result = () => { const k = U.filter(u => cracked(u, st.store, st.budget)).length; return { k, g: st.mfa ? 0 : k }; };
    const paint = () => sc.paint();
    const status = () => {
      if (!finished) return state('idle');
      const { k, g } = result();
      if (g === 0) state('blocked', null, { k }); else if (k >= 5) state('ok', null, { k, g }); else state('partial', null, { k, g });
    };
    const tasks = () => {
      const { k } = result();
      if (active() === 't2' && st.store === 'bcrypt' && st.budget === 86400) done('t2', 'store');
      if (active() === 't3' && st.mfa && k >= 1) done('t3', 'ikinci');
      if (st.store === 'md5' && st.budget === 315360000) challenge('c2');
    };
    // Hız sayısı yeni değere yuvarlanarak sayar (logaritmik); hareketi azaltta doğrudan.
    const speedTo = v => {
      const gsap = window.gsap;
      if (!gsap || RM.on || !v || !st.speed) { st.speed = v; paint(); return; }
      const o = { e: Math.log10(st.speed) };
      gsap.to(o, { e: Math.log10(v), duration: 0.8, ease: 'power1.out', onUpdate: () => { st.speed = 10 ** o.e; paint(); }, onComplete: () => { st.speed = v; paint(); } });
    };

    async function play(from = 1, fast = false) {
      const id = ++run, alive = () => id === run && !L.dead;
      playing = true; fastRun = fast;
      if (from <= 1) {
        Object.assign(st, { stage: 1, on: 1, t: 0, tried: 0, fin: fast ? 1 : 0 }); paint();
        if (!fast) { log('leak'); log(st.store === 'plain' ? 'plain' : st.store === 'md5' ? 'same' : 'bcrypt'); }
        await L.wait(RM.on ? 0 : 800); if (!alive()) return;
      }
      if (from <= 2) {
        Object.assign(st, { stage: 2, on: 2, t: 0, tried: 0 });
        const steps = RM.on ? 1 : 40;
        for (let k = 1; k <= steps && alive(); k++) { st.t = (st.budget + 1) ** (k / steps) - 1; paint(); await L.wait(RM.on ? 0 : 4000 / steps); }
        if (!alive()) return;
        st.t = st.budget;
        if (!fast) {
          const hit = U.filter(u => cracked(u, st.store, st.budget)), miss = U.filter(u => !cracked(u, st.store, st.budget));
          log('crackEnd', { sure: BUDGETS[st.budget], k: hit.length, liste: hit.map(u => (u.pw === '•' ? '••••' : u.pw)).join(', ') });
          for (const u of miss) log('notCracked', { kullanici: u.name, sure: BUDGETS[st.budget], t: u[st.store + 'T'] });
        }
      }
      Object.assign(st, { stage: 3, on: 3, tried: 0 }); paint();
      const { k, g } = result();
      for (let i = 1; i <= k && alive(); i++) { st.tried = i; paint(); await L.wait(RM.on ? 0 : 300); }
      if (!alive()) return;
      if (!fast) log(st.mfa ? 'loginMfa' : 'login', { g });
      Object.assign(st, { stage: 4, on: 0, fin: 1 });
      playing = false; fastRun = false; finished = true;
      paint(); status();
      if (!fast && active() === 't1') done('t1');
      tasks();
    }

    // Kontrol değişince: önce/oynarken yalnızca görünüm; bittiyse tablo hemen, sonra etkilenen aşama (saklama ya da süre →
    // 2. aşama, Multi-Factor Authentication → 3. aşama) yeniden oynar.
    function changed(stage, text) {
      if (!finished || (playing && !fastRun)) { log(playing ? 'during' : 'idle', { k: text }); paint(); return; }
      const before = U.map(u => cracked(u, st.store, st.budget));
      paint(); status();
      st.flash = U.map((u, i) => i).filter(i => stage === 3 || before[i] !== cracked(U[i], st.store, st.budget)).join(',');
      L.after(900, () => { st.flash = ''; paint(); });
      log('replay', { k: text, a: stage });
      play(stage, true);
    }
    const opt = (id, v) => (W.opts?.[id]?.[v]) || v;
    ui.on('store', v => {
      const was = st.store;
      st.store = v; speedTo(SPEED[v]);
      if (v === 'bcrypt' && was !== 'bcrypt') { st.salt = 1; L.after(3000, () => { st.salt = 0; paint(); }); }
      changed(2, fill(W.kStore, { v: opt('store', v) }));
    });
    ui.on('budget', v => { st.budget = +v; changed(2, fill(W.kBudget, { v: BUDGETS[+v] })); });
    ui.on('ikinci', v => { st.mfa = v ? 1 : 0; changed(3, v ? W.kMfaOn : W.kMfaOff); });
    ui.on('run', () => { if (playing) return; play(1); });

    sc.svg.addEventListener('click', e => {
      if (e.target.closest('#pwreal')) showPop(sc.q('#pwreal'), `<b>${esc(W.realLabel)}</b><span>${esc(W.real)}</span>`);
      else if (e.target.closest('#pwassume')) showPop(sc.q('#pwassume'), `<b>${esc(W.assumeLabel)}</b><span>${esc(W.assume)}</span>`);
    });
    st.speed = SPEED[st.store];
    paint(); status();
    return {};
  },
};
