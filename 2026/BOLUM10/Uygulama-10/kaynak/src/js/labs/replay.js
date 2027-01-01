// Replay · Sen dene (V3_3 § 2 K7). Canlı döngü: ali her 5 sn'de dosya sunucusuna giriş yapar; saldırgan port
// yansıtmayla her girişin kopyasını kaydeder (sahnede en yeni iki kayıt ve en eski kayıt, yaşlarıyla). Önlem açılınca
// site deneme oynatmaz. t1 ilk kayıt · t2 tekrar kabul edildi · t3 (hedef) nonce açıkken bir tekrar reddedildi.
// Yalnızca zaman damgasıyla t3 tamamlanmaz (hızlı tekrar geçer: bilinçli öğretim anı).
export default {
  scene: 'replay',
  init({ L, sc, ui, done, active, log, state, challenge, words: W }) {
    const st = sc.st, lb = sc.opts.labels || {}, recs = [];
    let nonce = false, ts = false, kerb = false, lastOk = false, tick = 0;
    const age = r => Math.round((L.clock - r.at) / 1000);
    const hex = () => Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');

    function status() {
      if (lastOk) return state('ok');
      if (nonce) return state('blocked', 'nonce');
      if (ts) return state('partial');
      if (kerb) return state('blocked', 'kerb');
      state('idle');
    }
    // Kayıt listesi: en yeni iki kayıt ve en eski kayıt; zaman damgası açıkken 30 sn'yi geçenler "süresi doldu".
    function drawRecs() {
      st.recs = recs.length ? 1 : 0;
      const show = recs.length <= 3 ? [...recs].reverse() : [recs[recs.length - 1], recs[recs.length - 2], recs[0]];
      for (let k = 0; k < 3; k++) {
        const r = show[k], t = sc.q('#rk' + k), b = sc.q('#rkb' + k);
        const old = r && ts && age(r) > 30;
        t.textContent = r ? `AUTH ali${r.nonce ? ' · nonce ' + r.nonce : ''} · ${age(r)} ${W.ago}${old ? ' · ' + W.expired : ''}` : '';
        t.setAttribute('class', 't-m' + (old ? ' t-mute' : ''));
        b.style.opacity = r ? 1 : 0;
        b.setAttribute('class', 'crow' + (old ? ' is-off' : ''));
      }
    }
    const paint = () => { drawRecs(); sc.paint(); status(); };
    const hdr = (r, old) => ({ title: old ? 'Kimlik doğrulama mesajı (kayıttan)' : 'Kimlik doğrulama mesajı', f: [['Kullanıcı', 'ali'], ['Nonce', r.nonce ? r.nonce + (old ? ' · kullanıldı' : '') : 'yok'], ['Zaman damgası', r.ts ? age(r) + ' sn önce' : 'yok', old ? 'eski' : '']] });

    async function login() {
      const r = { at: L.clock, nonce: nonce ? hex() : '', ts };
      if (nonce) await sc.pk.send({ from: 'srv', to: 'user', col: 'def', label: 'nonce ' + r.nonce, dur: 800 });
      await sc.pk.send({ from: 'user', to: 'sw', col: 'con', label: lb.auth || 'AUTH ali', dur: 700, hdr: hdr(r, false) });
      if (L.dead) return;
      sc.pk.send({ from: 'sw', to: 'atk', col: 'atk', dur: 700, jit: false });
      st.rec = 1;
      await sc.pk.send({ from: 'sw', to: 'srv', col: 'con', label: lb.auth || 'AUTH ali', dur: 700, hdr: hdr(r, false) });
      if (L.dead) return;
      r.at = L.clock; recs.push(r); if (recs.length > 12) recs.splice(1, 1);
      st.cap = 1; paint();
      log('cap');
      if (recs.length === 1) { sc.pk.float('atk', W.copied, 'atk'); done('t1'); }
    }

    // Kaydı tekrar gönder: nonce açıksa reddedilir; zaman damgası açıksa yalnızca 30 sn'den eski kopya reddedilir.
    async function replay(old) {
      if (!recs.length) { sc.pk.float('atk', W.none, 'mute'); log('none'); return; }
      const r = old ? recs[0] : recs[recs.length - 1], a = age(r);
      const why = nonce ? 'nonce' : ts && a > 30 ? 'ts' : '';
      const res = await sc.pk.send({ from: 'atk', to: 'srv', bend: -0.12, col: 'atk', label: lb.old || 'kayıttan', dur: 1000, stopAt: why ? 0.84 : 0, hdr: hdr(r, true) });
      if (L.dead) return;
      if (res === 'blocked') {
        sc.fx.shield('srv', W.rejected, null, 0, { dy: 166 });
        lastOk = false;
        log(why === 'nonce' ? 'replay:nonce' : 'replay:ts', { n: a });
        if (why === 'nonce' && active() === 't3') done('t3', 'nonce');
      } else {
        sc.fx.hit('srv', W.accepted, null, 0, { dy: 128 });
        lastOk = true;
        if (ts) { log('replay:ts-fast', { n: a }); challenge('c1'); } else log('replay:ok');
        done('t2');
      }
      paint();
    }

    // Pass-the-hash: çalınan NT Hash ile NTLM girişi. Kerberos zorunluysa NTLM reddedilir.
    async function pth() {
      st.mem = 1; paint();
      const r = await sc.pk.send({ from: 'pc', to: 'srv', bend: -0.18, col: 'atk', label: W.ntlm, dur: 1000, stopAt: kerb ? 0.84 : 0, hdr: { title: 'NTLM girişi', f: [['Kullanıcı', 'ali'], ['Cevap', 'NT Hash’ten hesaplandı', 'parola bilinmiyor']] } });
      if (L.dead) return;
      if (r === 'blocked') { sc.fx.shield('srv', W.kerbOnly, null, 0, { dy: 128 }); lastOk = false; log('pth:kerb'); challenge('c2'); }
      else { sc.fx.hit('srv', W.accepted, null, 0, { dy: 128 }); lastOk = true; log('pth:ok'); }
      paint();
    }

    L.every(5000, login);
    L.after(600, login);
    sc.onTick = sdt => { L.advance(sdt); if ((tick += sdt) > 1000) { tick = 0; drawRecs(); } };

    // Önlem hapları sunucunun üstünde, her biri kendi yerinde (sonuç haplarıyla çakışmaz).
    const AT = { nonce: { dy: -110 }, ts: { dy: -110, dx: -200 }, kerb: { dy: -110, dx: 175 } };
    const def = (k, v) => {
      if (v) { lastOk = false; sc.fx.shield('srv', W[k] + ' · ' + W.ready, null, 0, AT[k]); log(k + ':on'); } else log(k + ':off');
      paint();
    };
    ui.on('replay', () => { if (recs.length) log('replay:send'); replay(false); });
    ui.on('replayOld', () => { if (recs.length) log('replay:send'); replay(true); });
    ui.on('pth', () => { log('pth:send'); pth(); });
    ui.on('nonce', v => { nonce = v; def('nonce', v); });
    ui.on('ts', v => { ts = v; recs.forEach(r => { r.ts = r.ts || v; }); def('ts', v); });
    ui.on('kerb', v => { kerb = v; def('kerb', v); });
    paint();

    return {
      cond(id) {
        if (id === 't2' && nonce) return W.condT2;
        if (id === 't2' && !recs.length) return W.condWait;
        return '';
      },
    };
  },
};
