// SYN Flood · Sen dene (V3_3 § 2 K2). Canlı döngü: üç gerçek istemci sırayla her 1,5 sn'de bağlanır; başarı oranı
// (son 10) sahnede ve durum etiketinde. Sahte SYN'ler Backlog yuvalarını zaman aşımına kadar tutar; her yuvanın altında
// geri sayan süre çubuğu var, zaman aşımı değişince çubuklar anında yeni süreye göre ölçeklenir.
// t1 saldırı sürerken 2 gerçek bağlantı düştü · t2 (hedef) saldırı sürerken son 10 bağlantının ≥ 8'i başarılı (SYN
// cookies ya da yalnızca ayarlarla) · t3 büyüteç cookie'li bir SYN-ACK için açıldı.
import { hdr, CIP } from '../scenes/syn.js';
import { window10 } from './runtime.js';

const isn = r => '0x' + Math.floor(r() * 0xffff).toString(16).toUpperCase().padStart(4, '0');

export default {
  scene: 'syn',
  init({ L, sc, ui, done, active, log, state, challenge, words: W, rnd }) {
    const st = sc.st, born = new Array(32).fill(0), res = window10();
    let attack = false, cookies = false, rate = ui.get('rate') || 40, bl = ui.get('bl') || 8, to = ui.get('to') || 6000;
    let fails = 0, ci = 0, acc = 0, fc = 0, fullSaid = false, tick = 0;

    function status() {
      if (!attack) return state('idle');
      if (cookies) return state('blocked', 'cookies');
      if (free() < 0) return state('ok'); // Backlog dolu
      if (res.n >= 4 && res.rate < 0.3) return state('ok');
      if (res.n >= 4 && res.rate < 0.8) return state('partial');
      state(res.n >= 4 ? 'blocked' : 'partial', res.n >= 4 ? 'settings' : undefined);
    }
    const paint = () => {
      st.bl = bl; st.cookies = cookies ? 1 : 0; st.tmoOn = 1; st.tmo = to / 1000;
      st.flood = attack ? rate * 60 : 0;
      st.ok = res.rate;
      sc.paint();
      status();
    };
    const free = () => { for (let i = 0; i < bl; i++) if (!st['s' + i]) return i; return -1; };

    // Hedef görev ve meydan okuma: saldırı sürerken son 10 bağlantının ≥ 8'i başarılı.
    function goal() {
      if (!attack || res.n < 10 || res.rate < 0.8) return;
      if (active() === 't2') done('t2', cookies ? 'cookies' : 'settings');
      if (!cookies && rate >= 40 && bl === 32 && to === 2000) challenge('c1');
    }

    async function legit() {
      const c = ci++ % 3, id = 'c' + c, code = isn(rnd);
      await sc.pk.send({ from: id, to: 'srv', col: 'def', label: 'SYN', dur: 800, hdr: hdr.syn(c) });
      if (L.dead) return;
      if (cookies) {
        // Cookie'li SYN-ACK biraz yavaş gider: üzerine tıklanabilsin (t3).
        await sc.pk.send({ from: 'srv', to: id, col: 'con', label: 'SYN-ACK ' + code, dur: 1300, hdr: hdr.synack(CIP[c], code) });
        await sc.pk.send({ from: id, to: 'srv', col: 'def', label: 'ACK', dur: 600 });
        if (L.dead) return;
        res.push(true); paint(); log('ok'); goal();
        return;
      }
      const i = free();
      if (i < 0) {
        res.push(false); paint();
        sc.pk.float(id, W.fail, 'atk');
        if (attack) {
          fails++;
          if (!fullSaid) { fullSaid = true; sc.fx.hit('srv', W.full, null, 0, { dy: -156 }); log('full'); }
          if (fails >= 2) done('t1');
        }
        return;
      }
      st['s' + i] = 1; born[i] = 0; paint();
      await sc.pk.send({ from: 'srv', to: id, col: 'con', label: 'SYN-ACK', dur: 600, hdr: hdr.synack(CIP[c]) });
      await sc.pk.send({ from: id, to: 'srv', col: 'def', label: 'ACK', dur: 600 });
      if (L.dead) return;
      if (st['s' + i] === 1) st['s' + i] = 0;
      res.push(true); paint(); log('ok'); goal();
    }

    function fake(vis) {
      const k = fc % 64;
      st.ip = k;
      const arrive = () => {
        if (L.dead || cookies) return;
        const i = free();
        if (i >= 0) { st['s' + i] = 2; born[i] = L.clock; st['t' + i] = 1; paint(); }
      };
      if (vis) sc.pk.send({ from: 'bot', to: 'srv', bend: 0.08, col: 'atk', size: 0.75, dur: 650, hdr: hdr.fake(k) }).then(arrive);
      else L.after(650, arrive);
    }

    // Süre çubukları: kalan süre = (doğum + zaman aşımı − saat) / zaman aşımı; zaman aşımı değişince anında ölçeklenir.
    function timers() {
      let ch = false;
      for (let i = 0; i < 32; i++) {
        if (st['s' + i] !== 2) continue;
        const left = (born[i] + to - L.clock) / to;
        if (left <= 0) { st['s' + i] = 0; st['t' + i] = 0; ch = true; } else if (Math.abs(left - (st['t' + i] || 0)) > 0.02) { st['t' + i] = left; ch = true; }
      }
      return ch;
    }

    L.every(1500, legit);
    L.after(200, legit);
    sc.onTick = sdt => {
      L.advance(sdt);
      if (attack) {
        // Kalibrasyon: her 4 sahte SYN'den biri yuva tutar (V3_3 K2 meydan okumalarıyla tutarlı: hız 40'ta Backlog 32 + 2 sn yeter).
        acc += (sdt * rate) / 4000;
        while (acc >= 1) { acc -= 1; fc++; fake(fc % Math.max(1, Math.round(rate / 6)) === 0); }
      }
      if ((tick += sdt) > 90) { tick = 0; if (timers()) paint(); }
    };

    const setAttack = on => {
      attack = on; ui.set('atk', on); fails = 0; fullSaid = false; acc = 0;
      if (!on) st.ip = -1;
      log(on ? 'atk:on' : 'atk:off', { n: rate });
      paint();
    };
    ui.on('atk', () => setAttack(!attack));
    ui.on('cookies', on => {
      cookies = on;
      if (on) {
        for (let i = 0; i < 32; i++) if (st['s' + i] === 2) { st['s' + i] = 0; st['t' + i] = 0; }
        sc.fx.shield('srv', attack ? W.on : W.on + ' · ' + W.ready);
        log('cookies:on'); if (!attack) log('ready');
      } else log('cookies:off');
      paint();
    });
    ui.on('rate', v => { rate = v; log('rate:change', { n: v }); paint(); sc.pk.float('bot', `${v} SYN/sn`, 'mute'); });
    ui.on('bl', v => { bl = v; for (let i = bl; i < 32; i++) { st['s' + i] = 0; st['t' + i] = 0; } log('bl:change', { n: v }); paint(); });
    ui.on('to', v => { to = v; timers(); log('to:change', { n: v / 1000 }); paint(); });
    sc.on('inspect', h => { if (h && /SYN cookie/.test(h.title)) done('t3'); });
    paint();

    return {
      cond(id) {
        if (id === 't1' && cookies) return W.condT1;
        if (id === 't2' && !attack) return W.condAtk;
        if (id === 't3' && !cookies) return W.condT3;
        return '';
      },
    };
  },
};
