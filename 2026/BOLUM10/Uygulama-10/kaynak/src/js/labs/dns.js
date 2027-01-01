// DNS · Sen dene (V3_3 § 2 K4). Canlı döngü: "Saldırgan aktif" açıkken saldırgan önbellek boşken her 5 sn'de bir yarış
// dener; kurban her 6 sn'de ornekbanka.com'u açar. TTL simülasyon için 20 sn. Önlem açılınca site deneme oynatmaz.
// t1 önbellek zehirlendi · t2 zehirli önbellekle sahte sayfa açıldı · t3 (hedef) DNSSEC açıkken bir deneme reddedildi
// ya da rastgele port açıkken 3 deneme tutmadı.
import { dhdr } from '../scenes/dns.js';

const TTL = 20;

export default {
  scene: 'dns',
  init({ L, sc, ui, done, active, log, state, challenge, words: W, rnd }) {
    const st = sc.st;
    let dnssec = false, port = false, live = ui.get('live') !== false, busy = false, tries = 0, portMiss = 0, wasBad = false, oddsT = 0;
    st.lock = 1; st.ttlNote = 1;

    function status() {
      if (st.row === 2) return state('ok');
      if (dnssec) return state('blocked', 'dnssec');
      if (port) return state('partial');
      state('idle', live ? 'idle' : 'off');
    }
    const paint = () => { st.sealed = dnssec ? 1 : 0; st.port = port ? 1 : 0; sc.paint(); status(); };

    // Tek yarış denemesi: soru yetkili sunucuya gider, saldırgan farklı TXID'lerle sahte cevaplar yollar.
    async function attempt() {
      if (busy) return 'busy';
      busy = true;
      sc.pk.send({ from: 'res', to: 'auth', bend: -0.05, col: 'con', label: 'TXID ????', dur: 700, hdr: dhdr.q(port) });
      st.flood = 900; paint();
      for (let i = 0; i < 4; i++) {
        const tx = '0x' + Math.floor(rnd() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
        sc.pk.send({ from: 'atk', to: 'res', bend: -0.2 + i * 0.12, col: 'atk', size: 0.85, dur: 800, stopAt: dnssec || port ? 0.85 : 0, hdr: dhdr.fake(tx) });
      }
      await L.wait(950);
      busy = false;
      if (L.dead) return 'dead';
      st.flood = 0;
      const win = !dnssec && !port && (++tries >= 2 || rnd() < 0.45);
      if (win) {
        st.row = 2; st.ttl = TTL; wasBad = true; paint();
        sc.fx.hit('res', W.poisoned);
        sc.pk.send({ from: 'auth', to: 'res', bend: 0.05, col: 'def', dur: 700, stopAt: 0.86, hdr: dhdr.real(false) });
        sc.pk.float([sc.n.res[0] + 170, sc.n.res[1] - 40], W.late, 'mute');
        log('race:win');
        done('t1');
        return 'poisoned';
      }
      if (port && !dnssec) sc.pk.float([sc.n.res[0] + 150, sc.n.res[1] + 60], W.portMiss, 'def');
      await sc.pk.send({ from: 'auth', to: 'res', bend: 0.05, col: 'def', label: dnssec ? W.signed : 'TXID 0x4F2A', dur: 600, hdr: dhdr.real(dnssec) });
      if (L.dead) return 'dead';
      // Yarışta resolver'ın kabul ettiği gerçek (DNSSEC açıksa imzalı) cevap önbelleği yeniler.
      st.row = 1; st.ttl = TTL; st.page = 0;
      paint();
      if (dnssec) { sc.pk.float('res', W.rejected, 'def'); log('race:sec'); if (active() === 't3') done('t3', 'dnssec'); return 'rejected'; }
      if (port) { log('race:port'); if (++portMiss >= 3 && active() === 't3') done('t3', 'port'); return 'port'; }
      log('race:miss');
      return 'missed';
    }

    async function browse(auto) {
      await sc.pk.send({ from: 'vic', to: 'res', col: 'con', label: 'ornekbanka.com?', dur: 600 });
      if (L.dead) return;
      if (!st.row) {
        await sc.pk.send({ from: 'res', to: 'auth', bend: -0.05, col: 'con', dur: 500 });
        await sc.pk.send({ from: 'auth', to: 'res', bend: 0.05, col: 'def', dur: 500, label: dnssec ? W.signed : '', hdr: dhdr.real(dnssec) });
        if (L.dead) return;
        if (!st.row) { st.row = 1; st.ttl = TTL; }
      }
      const bad = st.row === 2;
      await sc.pk.send({ from: 'res', to: 'vic', col: bad ? 'atk' : 'def', label: bad ? '203.0.113.66' : '198.51.100.20', dur: 600 });
      if (L.dead) return;
      st.page = bad ? 2 : 1; paint();
      log(bad ? 'browse:bad' : 'browse:ok');
      if (bad) done('t2');
      else if (wasBad && !dnssec && !port) challenge('c1');
      if (!auto) wasBad = wasBad && bad;
    }

    // Canlı döngü: saldırgan önbellek boşken dener (doluyken TTL'yi bekler); kurban düzenli olarak siteyi açar.
    L.every(5000, () => { if (live && !st.row) attempt(); });
    L.every(6000, () => browse(true));

    // Rastgele port: olasılık göstergesi 1 / 65.536 ↔ 1 / 4,3 milyar sayarak değişir.
    function setOdds(to) { oddsT = to; }

    ui.on('race', () => { log('race:start'); attempt(); });
    ui.on('browse', () => { log('browse:start'); browse(false); });
    ui.on('live', v => { live = v; log(v ? 'live:on' : 'live:off'); paint(); sc.pk.float('atk', v ? W.liveOn : W.liveOff, v ? 'atk' : 'mute'); });
    ui.on('dnssec', v => {
      dnssec = v;
      if (v) { sc.fx.shield('res', W.sec + (st.row === 2 ? '' : ' · ' + W.ready)); log('dnssec:on'); } else log('dnssec:off');
      paint();
    });
    ui.on('port', v => { port = v; portMiss = 0; setOdds(v ? 1 : 0); log(v ? 'port:on' : 'port:off'); paint(); });
    ui.on('flush', () => { const was = st.row; st.row = 0; st.page = 0; log('flush'); paint(); sc.pk.float('cache', W.flushed, 'con'); if (was === 2 && !dnssec && !port) wasBad = true; });

    sc.onTick = sdt => {
      L.advance(sdt);
      if (st.odds !== oddsT) { st.odds = oddsT > st.odds ? Math.min(oddsT, st.odds + sdt / 900) : Math.max(oddsT, st.odds - sdt / 900); sc.paint(); }
      if (st.row && st.ttl > 0) {
        const before = Math.floor(st.ttl);
        st.ttl = Math.max(0, st.ttl - sdt / 1000);
        if (st.ttl <= 0) { if (st.row === 2) log('ttl'); st.row = 0; st.page = 0; paint(); } else if (Math.floor(st.ttl) !== before) sc.paint();
      }
    };
    log('note');
    paint();

    return {
      cond(id) {
        if (id === 't1' && (dnssec || port)) return W.condT1;
        if (id === 't2' && st.row !== 2) return W.condT2;
        return '';
      },
    };
  },
};
