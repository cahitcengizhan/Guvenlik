// DoS / DDoS · Sen dene (V3_3 § 2 K1). Canlı döngü: iki gerçek kullanıcı her 1,5 sn'de kurbana küçük bir istek gönderir;
// hat doluysa istek düşer, sahnedeki sayaç son 10 isteğin ulaşma oranını gösterir. Kontroller: sahte istek, yükseltici
// sunucu, saldırı, BCP38, açık sunucuyu kapat, CDN ve (Gelişmiş) saldırı hızı. Önlem açılınca site saldırı oynatmaz;
// akış ve hat anında değişir. t1 sahte yanıt kurbana ulaştı · t2 memcached ile hat doldu · t3 (hedef) saldırı sürerken
// bir önlemle gerçek kullanıcıların %80'den fazlası yeniden ulaşıyor.
import { ahdr } from '../scenes/amp.js';
import { window10 } from './runtime.js';

const K = { dns: 54, ntp: 557, mc: 51000 };
const NAME = { dns: 'DNS', ntp: 'NTP', mc: 'memcached' };
const DEF = ['bcp', 'close', 'cdn'];
const NODE = { bcp: 'isp', cdn: 'cdn' };
const SHIELD = { bcp: { dy: 120 }, close: { dy: 125 }, cdn: { r: 70 } };
const nf = n => n.toLocaleString('tr-TR');

export default {
  scene: 'amp',
  init({ L, sc, ui, done, active, log, state, challenge, words: W }) {
    const st = sc.st, users = window10(), on = { bcp: false, close: false, cdn: false };
    let attack = false, proto = ui.get('proto') || 'dns', rate = ui.get('rate') || 5, fill = 0.08, full = false, last = -1, lastDef = null, turn = 0;
    st.out = 1; st.legit = 0;

    const activeDef = () => (lastDef && on[lastDef] ? lastDef : DEF.find(k => on[k]) || null);
    function status() {
      const d = activeDef();
      if (!attack) state('idle');
      else if (d) state('blocked', d);
      else state(fill >= 1 ? 'ok' : 'partial');
    }
    const paint = () => {
      st.amp = proto; st.req = attack ? 1 : 0; st.bcp = on.bcp ? 1 : 0; st.cdn = on.cdn ? 1 : 0;
      for (const k of Object.keys(K)) st['off_' + k] = on.close && k === proto ? 1 : 0;
      st.rate = rate / 5; st.fill = fill; st.uc = users.n ? users.rate : 1; last = fill;
      sc.paint();
      status();
    };

    // Tek sahte istek: kaynak adresi kurbanın adresi. BCP38'de Router'da, kapalı sunucuda sunucuda, CDN'de merkezde düşer.
    async function spoofed(p) {
      const r = await sc.pk.send({ from: 'atk', to: 'isp', col: 'atk', label: NAME[p] + ' isteği', size: 0.8, dur: 700, hdr: ahdr.req(NAME[p]), stopAt: on.bcp ? 0.86 : 0 });
      if (L.dead) return 'drop';
      if (r === 'blocked') { sc.pk.float('isp', W.drop, 'def'); log('req:bcp'); return 'blocked'; }
      const closed = on.close && p === proto;
      await sc.pk.send({ from: 'isp', to: p, bend: 0.05, col: 'atk', size: 0.8, dur: 800, hdr: ahdr.req(NAME[p]), stopAt: closed ? 0.86 : 0 });
      if (L.dead) return 'drop';
      if (closed) { sc.pk.float(p, W.noreply, 'def'); log('req:closed', { proto: NAME[p] }); return 'closed'; }
      const k = K[p];
      await sc.pk.send({ from: p, to: 'vic', bend: -0.05, col: 'atk', shape: 'block', size: Math.min(3.2, 1 + Math.log10(k) / 2), label: '×' + nf(k), dur: 1200, hdr: ahdr.resp(NAME[p], nf(k)), stopAt: on.cdn ? 0.62 : 0 });
      if (L.dead) return 'drop';
      if (on.cdn) { sc.pk.float('cdn', W.filtered, 'def'); log('req:cdn'); return 'filtered'; }
      fill = Math.min(1.2, fill + Math.log10(k) * 0.03);
      paint();
      sc.pk.float('vic', W.arrived, 'atk');
      log('req:ok', { proto: NAME[p], k: nf(k) });
      return 'ok';
    }

    function setAttack(v) {
      attack = v; ui.set('mc', v);
      log(v ? 'mc:on' : 'mc:off', { k: nf(K[proto]), proto: NAME[proto] });
      paint();
    }

    // Önlem anında görünür: düğümde kalkan; saldırı yoksa "hazır" yazar ve günlüğe nerede duracağı düşer.
    function setDef(k, v) {
      on[k] = v;
      if (v) {
        lastDef = k;
        sc.fx.shield(NODE[k] || proto, attack ? W[k] : W[k] + ' · ' + W.ready, null, 0, SHIELD[k]);
        log(k + ':on', { proto: NAME[proto] });
        if (!attack) log('ready');
      } else log(k + ':off', { proto: NAME[proto] });
      paint();
    }

    // Hedef görev: saldırı sürerken bir önlemle gerçek kullanıcıların %80'den fazlası ulaşıyor.
    function goal() {
      const d = activeDef();
      if (active() === 't3' && attack && d && users.n >= 10 && users.rate > 0.8) done('t3', d);
    }

    // Canlı döngü: gerçek kullanıcılar sırayla istek gönderir; hat %100'deyse istek düşer.
    L.every(1500, async () => {
      const from = turn++ % 2 ? 'users2' : 'users', ok = fill < 1;
      await sc.pk.send({ from, to: 'vic', bend: from === 'users' ? 0.05 : 0.03, col: 'def', size: 0.7, dur: 900, stopAt: ok ? 0 : 0.8 });
      if (L.dead) return;
      users.push(ok); paint(); goal();
    });

    ui.on('req', async () => { log('req:send', { proto: NAME[proto] }); if ((await spoofed(proto)) === 'ok') done('t1'); });
    ui.on('mc', () => setAttack(!attack));
    ui.on('proto', v => {
      const prev = proto;
      proto = v; log('proto:change', { proto: NAME[v], k: nf(K[v]) }); paint();
      sc.pk.float(v, '×' + nf(K[v]), 'atk');
      if (attack && !activeDef() && K[v] < K[prev]) challenge('c1');
    });
    for (const k of DEF) ui.on(k, v => setDef(k, v));
    ui.on('rate', v => { rate = v; log('rate:change', { n: v }); paint(); sc.pk.float('atk', `${v} bin istek/sn`, 'mute'); });

    sc.onTick = sdt => {
      L.advance(sdt);
      // Hat: saldırı sürüyor ve önlem yoksa dolar (yükseltme oranı küçükse yavaş), değilse boşalır.
      const run = attack && !activeDef();
      const target = run ? 1.05 + rate * 0.03 : 0.08;
      const sp = run ? 0.00045 * (0.6 + rate / 10) * Math.log10(K[proto]) / Math.log10(K.mc) : 0.0007;
      fill += (target - fill) * Math.min(1, sdt * sp);
      if (fill >= 1 && !full) { full = true; sc.fx.hit('vic', W.full); log('full'); if (proto === 'mc') done('t2'); }
      if (fill < 0.9) full = false;
      if (Math.abs(fill - last) > 0.004) paint();
    };
    paint();

    return {
      // Sessiz geri alma yok: görevin önündeki engel görev metninin altında yazar.
      cond(id) {
        if ((id === 't1' || id === 't2') && activeDef()) return W.condOff;
        if (id === 't2' && proto !== 'mc') return W.condMc;
        if (id === 't3' && !attack) return W.condAtk;
        return '';
      },
    };
  },
};
