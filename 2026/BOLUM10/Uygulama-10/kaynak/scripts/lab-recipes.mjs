// Sen dene testi tarifleri (V3_3). Her konu için:
//   seq   görev görev öğrencinin yapacağı eylem (hedef görevde varsayılan yol)
//   via   hedef görevi tamamlayan kontrol (balon metni buna göre beklenir)
//   after görev bitince beklenen durum etiketi (ok | blocked | partial | idle)
//   paths hedef görevin kabul edilen her yolu: önceki görevler hazır sayılır (localStorage), run eylemleri yapar,
//         via balonu ve state durumu beklenir.
// h: { click(ctl|seçici), seg(id, değer), range(id, değer), type(seçici, metin), sweep(düğümA, düğümB, koşul), sleep, page }
const magOpen = (h, re) => () => h.page.evaluate(r => new RegExp(r).test(document.querySelector('#stage .mag h4')?.textContent || ''), re);
const attack = async h => { await h.seg('proto', 'mc'); await h.click('mc'); await h.sleep(500); };

export const RECIPES = {
  dos: {
    seq: { t1: h => h.click('req'), t2: attack, t3: h => h.click('bcp') },
    via: { t3: 'bcp' }, after: { t2: 'ok', t3: 'blocked' }, timeout: 45000,
    paths: {
      bcp: { pre: ['t1', 't2'], run: async h => { await attack(h); await h.click('bcp'); }, state: 'blocked' },
      close: { pre: ['t1', 't2'], run: async h => { await attack(h); await h.click('close'); }, state: 'blocked' },
      cdn: { pre: ['t1', 't2'], run: async h => { await attack(h); await h.click('cdn'); }, state: 'blocked' },
    },
  },
  syn: {
    seq: {
      t1: h => h.click('atk'),
      t2: h => h.click('cookies'),
      t3: async h => { await h.sweep('srv', 'c0', magOpen(h, 'SYN cookie'), 20000) || await h.sweep('srv', 'c1', magOpen(h, 'SYN cookie'), 20000); },
    },
    via: { t2: 'cookies' }, after: { t1: 'ok', t2: 'blocked' }, timeout: 45000,
    paths: {
      cookies: { pre: ['t1'], run: async h => { await h.click('atk'); await h.click('cookies'); }, state: 'blocked' },
      settings: { pre: ['t1'], run: async h => { await h.click('atk'); await h.seg('bl', '32'); await h.seg('to', '2000'); }, state: 'blocked' },
    },
  },
  spoof: {
    seq: {
      t1: h => h.click('.mail__link'),
      t2: async h => { for (const [m, v] of [['m1', 'real'], ['m2', 'phish'], ['m3', 'phish'], ['m4', 'phish']]) { await h.click(`[data-mark="${v}"][data-m="${m}"]`); await h.sleep(150); } },
      t3: async h => { await h.click('spf'); await h.seg('policy', 'reject'); },
    },
    via: { t3: 'reject' }, after: { t3: 'blocked' },
    paths: {
      reject: { pre: ['t1', 't2'], run: async h => { await h.click('spf'); await h.seg('policy', 'reject'); }, state: 'blocked' },
      quarantine: { pre: ['t1', 't2'], run: async h => { await h.click('dkim'); await h.seg('policy', 'quarantine'); }, state: 'partial' },
    },
  },
  dns: {
    seq: {
      t1: async h => { await h.click('race'); await h.sleep(2200); await h.click('race'); },
      t2: h => h.click('browse'),
      t3: async h => { await h.click('dnssec'); await h.sleep(300); await h.click('race'); },
    },
    via: { t3: 'dnssec' }, after: { t1: 'ok', t3: 'blocked' }, timeout: 30000,
    paths: {
      dnssec: { pre: ['t1', 't2'], run: async h => { await h.click('dnssec'); await h.sleep(300); await h.click('race'); }, state: 'blocked' },
      port: { pre: ['t1', 't2'], run: async h => { await h.click('port'); for (let i = 0; i < 4; i++) { await h.sleep(300); await h.click('race'); await h.sleep(1900); } }, state: 'partial' },
    },
  },
  arp: {
    seq: { t1: h => h.click('spoof'), t2: h => h.click('login'), t3: h => h.click('dai') },
    via: { t3: 'dai' }, after: { t2: 'ok', t3: 'blocked' },
    paths: {
      https: { pre: ['t1', 't2'], run: async h => { await h.click('spoof'); await h.sleep(1600); await h.click('https'); await h.sleep(300); await h.click('login'); }, state: 'partial' },
      dai: { pre: ['t1', 't2'], run: async h => { await h.click('spoof'); await h.sleep(1600); await h.click('dai'); }, state: 'blocked' },
    },
  },
  // V3_7: Saldırıyı başlat (≈ 6 sn) bitince saklama ya da Multi-Factor Authentication değişir; tablo hemen, aşama yeniden oynar.
  parola: {
    seq: { t1: async h => { await h.click('run'); await h.sleep(7500); }, t2: async h => { await h.seg('store', 'bcrypt'); await h.sleep(6000); }, t3: async h => { await h.click('ikinci'); await h.sleep(3000); } },
    via: { t2: 'store', t3: 'ikinci' }, after: { t1: 'ok', t2: 'partial', t3: 'blocked' }, timeout: 40000,
    paths: {
      'store (t2)': { task: 't2', pre: ['t1'], run: async h => { await h.click('run'); await h.sleep(7500); await h.seg('store', 'bcrypt'); await h.sleep(6000); }, via: 'store', state: 'partial' },
      'ikinci (t3)': { task: 't3', pre: ['t1', 't2'], run: async h => { await h.click('run'); await h.sleep(7500); await h.click('ikinci'); await h.sleep(3000); }, via: 'ikinci', state: 'blocked' },
    },
  },
  replay: {
    seq: { t1: h => h.sleep(200), t2: h => h.click('replay'), t3: async h => { await h.click('nonce'); await h.click('replay'); } },
    via: { t3: 'nonce' }, after: { t2: 'ok', t3: 'blocked' },
    paths: {
      nonce: { pre: ['t1', 't2'], run: async h => { await h.sleep(2600); await h.click('nonce'); await h.click('replay'); }, state: 'blocked' },
    },
  },
  hijack: {
    seq: { t1: h => h.click('reload'), t2: h => h.click('use'), t3: async h => { await h.click('httponly'); await h.sleep(300); await h.click('reload'); } },
    // t3 sonrası saldırgan t2'deki geçerli oturumla hâlâ içeride: durum doğru olarak "ok"; temiz yolda "partial".
    via: { t3: 'httponly' }, after: { t2: 'ok', t3: 'ok' },
    paths: {
      httponly: { pre: ['t1', 't2'], run: async h => { await h.click('httponly'); await h.sleep(300); await h.click('reload'); }, state: 'partial' },
    },
  },
  // V3_6: Oynat (≈ 9 sn) bitince yama ya da önlem değişir; sonuçlar hemen, hızlı yeniden oynatma ≤ 3 sn.
  zeroday: {
    seq: { t1: async h => { await h.click('play'); await h.sleep(10500); }, t2: async h => { await h.seg('policy', '100'); await h.sleep(3600); }, t3: async h => { await h.click('seg'); await h.click('edr'); await h.sleep(3600); } },
    via: { t2: 'policy', t3: 'edr' }, after: { t1: 'ok', t2: 'ok', t3: 'blocked' }, timeout: 40000,
    paths: {
      Hemen: { pre: ['t1'], run: async h => { await h.click('play'); await h.sleep(10500); await h.seg('policy', '100'); await h.sleep(3600); }, via: 'policy', state: 'ok' },
      '14 gün test': { pre: ['t1'], run: async h => { await h.click('play'); await h.sleep(10500); await h.seg('policy', '114'); await h.sleep(3600); }, via: 'policy', state: 'ok' },
      'kaydırıcı 58': { pre: ['t1'], run: async h => { await h.click('play'); await h.sleep(10500); await h.range('delay', 58); await h.sleep(3600); }, via: 'delay', state: 'ok' },
      'seg + edr (t3)': { task: 't3', pre: ['t1', 't2'], run: async h => { await h.click('play'); await h.sleep(10500); await h.seg('policy', '100'); await h.click('seg'); await h.click('edr'); await h.sleep(3600); }, via: 'edr', state: 'blocked' },
    },
  },
  bellek: {
    seq: {
      t1: async h => { await h.type('#ov-in', 'Ali'); await h.click('[data-run]'); },
      t2: h => h.click('long'),
      t3: async h => { await h.click('canary'); await h.click('aimed'); },
    },
    via: { t3: 'canary' }, after: { t2: 'partial', t3: 'blocked' },
    paths: {
      canary: { pre: ['t1', 't2'], run: async h => { await h.click('canary'); await h.click('aimed'); }, state: 'blocked' },
      aslr: { pre: ['t1', 't2'], run: async h => { await h.click('aslr'); await h.click('aimed'); }, state: 'partial' },
      safe: { pre: ['t1', 't2'], run: async h => { await h.click('safe'); await h.click('aimed'); }, state: 'blocked' },
    },
  },
  final: {
    seq: {
      t1: async h => { for (const d of ['ikinci', 'httponly', 'kerberos']) await h.click(`[data-d="${d}"]`); await h.click('play'); },
      // Üç kart seçiliyken dördüncüsü eklenemez: biri bırakılıp E-posta filtresi seçilir.
      t2: async h => { await h.sleep(2500); await h.click('[data-d="kerberos"]'); await h.click('[data-d="filter"]'); await h.click('play'); },
    },
    after: { t1: 'blocked', t2: 'blocked' }, paths: {},
  },
};
