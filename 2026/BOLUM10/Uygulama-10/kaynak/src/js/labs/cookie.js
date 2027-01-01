// Hijacking · Sen dene (V3_3 § 2 K8). Canlı döngü: "Kurban sitede" açıkken kurban forumu her 6 sn'de yeniler; her
// yenilemede yorumdaki gizli betik Cookie'yi okumaya çalışır. Açık Wi-Fi senaryosu: kurban http:// bağlantısına
// tıklayınca istek dinlenen ağdan geçer; Secure kapalıysa Cookie isteğe eklenir ve dinleyici okur. Çıkış yapınca sunucu
// oturumu siler; saldırgan içerideyse anında dışarı atılır. Önlem açılınca site saldırı oynatmaz.
// t1 Cookie saldırgana ulaştı · t2 saldırgan kurbanın hesabında · t3 (hedef) HttpOnly açıkken bir yenilemede Cookie sızmadı.
export default {
  scene: 'cookie',
  init({ L, sc, ui, done, active, log, state, challenge, words: W }) {
    const st = sc.st, lb = sc.opts.labels || {};
    let httponly = false, secure = false, samesite = false, onSite = ui.get('live') !== false, stolen = 0, session = 1, sniffed = false, busy = false, changed = false;
    st.script = 1; st.wifi = 1; st.csrf = 1;

    function status() {
      if (st.inside || sniffed || changed || (stolen === session && !httponly)) return state('ok');
      if (httponly && secure && samesite) return state('blocked', 'all');
      if (httponly) return state('partial');
      state('idle');
    }
    const paint = () => { st.httponly = httponly ? 1 : 0; st.http = secure ? 1 : 0; sc.paint(); status(); };

    // Kurban forumu yeniler; yorumdaki betik çalışır. HttpOnly açıksa betiğin okuduğu değer boştur.
    async function reload() {
      if (busy) return null;
      busy = true;
      st.empty = 0; paint();
      await sc.pk.send({ from: 'door', to: 'site', col: 'con', label: 'GET /forum', dur: 600 });
      await sc.pk.send({ from: 'site', to: 'door', col: 'con', dur: 600 });
      busy = false;
      if (L.dead) return null;
      if (httponly) {
        st.empty = 1; paint();
        sc.pk.float('page', W.blocked, 'def');
        log('xss:blocked');
        if (active() === 't3') done('t3', 'httponly');
        return 'blocked';
      }
      await sc.pk.send({ from: 'page', to: 'evil', bend: -0.25, col: 'atk', shape: 'card', label: lb.cookie || 'Cookie', dur: 1200, hdr: { title: 'XSS · çalınan Cookie', f: [['Cookie', 'oturum=a81f3c…'], ['HttpOnly', 'yok', 'betik okuyabildi']] } });
      if (L.dead) return null;
      stolen = session; st.got = 1; st.invalid = 0; paint();
      sc.pk.float('evil', W.stolen, 'atk');
      log('xss:stolen');
      done('t1');
      return 'stolen';
    }

    async function use() {
      if (!stolen && !sniffed) { sc.pk.float('abr', W.none, 'mute'); log('use:none'); return; }
      await sc.pk.send({ from: 'evil', to: 'abr', bend: 0.1, col: 'atk', shape: 'card', label: lb.cookie || 'Cookie', dur: 800 });
      if (L.dead) return;
      if (stolen !== session) { st.inside = 0; st.invalid = 1; paint(); log('use:invalid'); return; }
      st.inside = 1; st.invalid = 0; paint();
      sc.fx.hit('abr', W.inside);
      log('use:in');
      done('t2');
    }

    // Kurban http:// bağlantısına tıklar: istek açık Wi-Fi'dan geçer. Secure açıksa Cookie isteğe eklenmez.
    async function http() {
      st.url = 1; paint();
      const h = { title: 'GET http://ornek-forum.com', f: [['Bağlantı', 'şifresiz (http)'], ['Cookie', secure ? '(gönderilmedi)' : 'oturum=a81f3c…', secure ? 'Secure' : 'açıkta']] };
      await sc.pk.send({ from: 'door', to: 'wifi', bend: -0.1, col: secure ? 'def' : 'atk', label: secure ? W.noCookie : W.withCookie, dur: 800, hdr: h });
      if (L.dead) return;
      if (!secure) sc.pk.send({ from: 'wifi', to: 'sniff', col: 'atk', shape: 'card', label: 'Cookie', dur: 700, hdr: h });
      await sc.pk.send({ from: 'wifi', to: 'site', bend: -0.1, col: secure ? 'def' : 'atk', dur: 700, hdr: h });
      if (L.dead) return;
      st.url = 0;
      if (secure) { sc.pk.float('sniff', W.notSent, 'def'); log('http:secure'); challenge('c1'); }
      else { sniffed = true; stolen = session; sc.fx.hit('sniff', W.sniffed); log('http:sniffed'); }
      paint();
    }

    // Kötü site, kurbanın adına foruma "e-posta adresini değiştir" isteği gönderir (CSRF). SameSite açıksa tarayıcı
    // Cookie'yi eklemez; forum isteği reddeder.
    async function csrf() {
      const h = { title: 'POST /hesap/eposta', f: [['Gönderen site', 'kötü-site.example', 'başka site'], ['Cookie', samesite ? '(eklenmedi)' : 'oturum=a81f3c…', samesite ? 'SameSite' : 'tarayıcı ekledi']] };
      const r = await sc.pk.send({ from: 'evilsite', to: 'site', bend: 0.2, col: samesite ? 'def' : 'atk', label: W.csrfReq, dur: 1100, stopAt: samesite ? 0.86 : 0, hdr: h });
      if (L.dead) return;
      if (r === 'blocked') { sc.pk.float('site', W.csrfRejected, 'def'); log('csrf:blocked'); }
      else { changed = true; st.acct = 1; sc.fx.hit('acct', W.csrfDone, null, 0, { r: 60, dy: -96 }); log('csrf:ok'); }
      paint();
    }

    async function logout() {
      await sc.pk.send({ from: 'door', to: 'site', col: 'con', label: lb.logout || 'Çıkış yap', dur: 600 });
      if (L.dead) return;
      session++; sniffed = false;
      log('logout');
      if (st.inside) { st.inside = 0; st.invalid = 1; sc.pk.float('abr', W.invalid, 'def'); log('use:invalid'); challenge('c2'); }
      paint();
    }

    L.every(6000, () => { if (onSite) reload(); });
    L.after(1500, () => { if (onSite) reload(); });

    ui.on('reload', () => { log('reload:send'); reload(); });
    ui.on('use', () => { if (stolen || sniffed) log('use:send'); use(); });
    ui.on('logout', logout);
    ui.on('http', () => { log('http:send'); http(); });
    ui.on('csrf', () => { log('csrf:send'); csrf(); });
    ui.on('live', v => { onSite = v; log(v ? 'live:on' : 'live:off'); sc.pk.float('page', v ? W.liveOn : W.liveOff, 'con'); paint(); });
    ui.on('httponly', v => {
      httponly = v;
      if (v) { sc.fx.shield('page', W.ho + ' · ' + W.ready, null, 0, { r: 110, dy: 112 }); log('httponly:on'); } else log('httponly:off');
      paint();
    });
    ui.on('secure', v => {
      secure = v;
      if (v) { sc.fx.shield('sniff', W.wontSee, null, 0, { r: 60, dy: -86 }); log('secure:on'); } else log('secure:off');
      paint();
    });
    ui.on('samesite', v => {
      samesite = v;
      if (v) { changed = false; st.acct = 0; sc.pk.float('acct', W.ss + ' · ' + W.ready, 'def'); log('samesite:on'); } else log('samesite:off');
      paint();
    });
    paint();

    return {
      cond(id) {
        if (id === 't1' && httponly) return W.condT1;
        if (id === 't2' && !stolen) return W.condT2;
        return '';
      },
    };
  },
};
