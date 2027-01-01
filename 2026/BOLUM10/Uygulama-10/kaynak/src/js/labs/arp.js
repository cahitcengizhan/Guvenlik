// ARP Poisoning · Sen dene (V3_3 § 2 K5). Canlı döngü: kurban her 2,5 sn'de Router'a sırayla "HTTP giriş" ve "web
// sayfası" paketi gönderir; tablo zehirliyse paketler saldırgandan geçer ve saldırganın ekranında son yakalanan içerik
// görünür (açık metin ya da şifreli bayt). "Saldırgan aktif" açıkken saldırgan sahte ARP'yi her 6 sn'de yeniler.
// DAI açıkken sahte cevap P3'te düşer; Router'ın gerçek ARP cevabı (≤ 3 sn) tabloyu düzeltir — site saldırı oynatmaz.
// t1 tablo zehirlendi · t2 parola açık metin okundu · t3 (hedef) HTTPS ile giriş paketi şifreli geçti ya da DAI tabloyu
// düzeltti.
import { MAC } from '../scenes/arp.js';

const fakeHdr = { title: 'ARP cevabı · sahte', f: [['Söylenen', '192.168.1.1 = ' + MAC.atk, 'sahte'], ['Gönderen port', 'P3 (saldırgan)']] };
const realHdr = { title: 'ARP cevabı · Router', f: [['Söylenen', '192.168.1.1 = ' + MAC.rtr], ['Gönderen port', 'P1 (Router)']] };

export default {
  scene: 'arp',
  init({ L, sc, ui, done, active, log, state, challenge, words: W }) {
    const st = sc.st, lb = sc.opts.labels || {};
    let https = false, dai = false, live = !!ui.get('live'), turn = 0, fixing = false;

    function status() {
      if (st.poison) return state(https ? 'partial' : 'ok');
      state(dai ? 'blocked' : 'idle', dai ? 'dai' : undefined);
    }
    const paint = () => { st.dai = dai ? 1 : 0; sc.paint(); status(); };

    async function fakeArp() {
      const r = await sc.pk.send({ from: 'atk', to: 'sw', col: 'atk', shape: 'diamond', label: 'ARP cevabı', dur: 650, stopAt: dai ? 0.84 : 0, hdr: fakeHdr });
      if (L.dead) return false;
      if (r === 'blocked') { sc.pk.float('p3', W.dropped, 'def'); log('dai:drop'); return false; }
      await sc.pk.send({ from: 'sw', to: 'vic', col: 'atk', shape: 'diamond', dur: 650, hdr: fakeHdr });
      if (L.dead) return false;
      const was = st.poison;
      sc.fx.glitchNow('tbl');
      st.poison = 1; st.mitm = 1; st.rows = 1; paint();
      if (!was) { sc.pk.float('vic', W.poisoned, 'atk'); log('spoof'); }
      done('t1');
      return true;
    }

    // Kurbanın paketi: tablo zehirliyse saldırgandan geçer. HTTPS açıkken paket kilitli ve baytlar karışık.
    async function packet(kind) {
      const login = kind === 'login', mitm = !!st.mitm;
      const label = https ? '🔒 17 03 03 01 f4…' : login ? W.pktLogin : W.pktPage;
      const h = https ? { title: 'HTTPS (TLS)', f: [['Hedef', '203.0.113.10:443'], ['İçerik', '17 03 03 01 f4 8c…', 'şifreli']] }
        : login ? { title: 'HTTP POST /giris', f: [['Hedef', '203.0.113.10:80'], ['Gövde', lb.pwd || '', 'açık metin']] }
          : { title: 'HTTP GET /haberler', f: [['Hedef', '203.0.113.10:80'], ['İçerik', 'web sayfası', 'açık metin']] };
      await sc.pk.send({ from: 'vic', to: 'sw', col: mitm ? 'atk' : 'def', label, dur: 600, hdr: h });
      if (L.dead) return;
      if (mitm && st.mitm) {
        await sc.pk.send({ from: 'sw', to: 'atk', col: 'atk', dur: 550, hdr: h });
        if (L.dead) return;
        if (https) { st.scr = 2; paint(); if (login) { log('pkt:tls'); if (active() === 't3') done('t3', 'https'); } }
        else {
          st.scr = 1; st.scrS = login ? 'HTTP POST /giris' : 'HTTP GET /haberler'; paint();
          sc.q('#scr-t').textContent = login ? (lb.pwd || '') : W.pagePlain;
          if (login) { sc.fx.hit('atk', W.leaked); log('pkt:plain'); done('t2'); }
        }
        await sc.pk.send({ from: 'atk', to: 'sw', col: 'atk', dur: 550 });
      }
      await sc.pk.send({ from: 'sw', to: 'rtr', col: mitm ? 'atk' : 'def', dur: 600 });
    }

    // Router'ın gerçek ARP cevabı: DAI açıkken saldırgan susturulduğu için tabloyu düzeltir (≤ 3 sn).
    async function realArp() {
      if (fixing || !dai || !st.poison) return;
      fixing = true;
      await sc.pk.send({ from: 'rtr', to: 'sw', col: 'def', shape: 'diamond', label: 'ARP cevabı', dur: 600, hdr: realHdr });
      await sc.pk.send({ from: 'sw', to: 'vic', col: 'def', shape: 'diamond', dur: 600, hdr: realHdr });
      fixing = false;
      if (L.dead || !dai) return;
      st.poison = 0; st.mitm = 0; st.rows = 0; st.scr = 0; paint();
      sc.pk.float('vic', W.fixed, 'def');
      log('fixed');
      if (active() === 't3') done('t3', 'dai');
      challenge('c2');
    }

    L.every(2500, () => packet(turn++ % 2 ? 'page' : 'login'));
    L.every(6000, () => { if (live) fakeArp(); });
    L.every(3000, realArp);

    ui.on('spoof', () => { log('spoof:send'); fakeArp(); });
    ui.on('login', () => { log('login:send'); packet('login'); });
    ui.on('live', v => { live = v; log(v ? 'live:on' : 'live:off'); sc.pk.float('atk', v ? W.liveOn : W.liveOff, v ? 'atk' : 'mute'); if (v) fakeArp(); paint(); });
    ui.on('https', v => {
      https = v;
      if (v) { sc.fx.shield('vic', 'HTTPS' + (st.poison ? '' : ' · ' + W.ready), null, 0, { dy: 96 }); log('https:on'); } else log('https:off');
      paint();
    });
    ui.on('dai', v => {
      dai = v;
      if (v) { sc.fx.shield('p3', 'DAI' + (st.poison ? '' : ' · ' + W.ready), null, 0, { r: 34, dy: 96 }); log('dai:on'); if (!st.poison) log('ready'); } else log('dai:off');
      paint();
    });
    // arp -a satırları tıklanabilir: aynı MAC'i gösteren satırlar vurgulanır (serbest keşif).
    sc.host.addEventListener('click', e => {
      if (!e.target.closest?.('#r1, #r3')) return;
      st.rows = st.rows ? 0 : 1; paint();
      if (st.poison) log('arp-a');
    });
    paint();

    return {
      cond(id) {
        if (id === 't1' && dai) return W.condT1;
        if (id === 't2' && !st.poison) return W.condT2a;
        if (id === 't2' && https) return W.condT2b;
        return '';
      },
    };
  },
};
