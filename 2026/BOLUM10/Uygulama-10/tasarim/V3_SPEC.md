# Siber Saldırı Simülatörü v3 · Teknik Şartname

> Bu dosya kodlama aracı (Claude Code, Fable 5.2) için yazıldı. Okuma sırası: `CLAUDE.md` → bu dosya → `V3_ICERIK.md`. Bu dosya **nasıl** yapılacağını, `V3_ICERIK.md` ekranda **ne** yazacağını ve hangi animasyonun oynayacağını söyler. İkisi çelişirse içerik için `V3_ICERIK.md`, davranış ve teknik konularda bu dosya geçerlidir. `simulator-v2.html` referans olarak okunur; kod oradan taşınabilir ama yapı yeniden kurulur.

---

## 0. Kısa özet

v2 bir uygulama sitesiydi: öğrencinin konuyu bildiğini varsayıp seviyelere giriyordu. v3 ise **dersin kendisi**:

- 60 dakikalık ders projeksiyonda baştan sona bu siteyle anlatılır; ayrıca slayt kullanılmaz.
- İki konuşmacı süreyi yarı yarıya bölüşür.
- Klavyeyle (← →) slayt gibi ilerlenir. Her konunun içindeki animasyon da → ile adım adım oynar.
- Her konu aynı akışı izler: **Kavram → Saldırı → Önlem → Gerçek olay → Sen dene → Tamamlandı kartı**.
- Öğrenciler aynı siteyi kendi cihazlarında açar. Sunucu bir uygulamayı gösterirken onlar da aynı anda kendi ekranlarında yapar. Konu sonunda çıkan **Tamamlandı kartının ekran görüntüsünü** alıp Word belgelerine koyarlar. Ders sonunda belgelerini Google Drive klasörüne yüklerler. Sitenin kanıt üretme görevi bu kadardır.
- Animasyon kalitesi yükseltilir: kamera, sinematik paketler, PixiJS ile binlerce paketlik flood, kritik an efektleri, geri sarılabilir zaman çizgisi ve isteğe bağlı 3D dünya açılışı.
- Kod tek bir 2400 satırlık HTML yerine modüllere bölünür.

---

## 1. Değişmez kararlar

### 1.1 Kaldırılanlar (v3'te hiçbir izi kalmayacak)

| Kaldırılan | v2'deki yeri | Neden |
|---|---|---|
| Öğretmen modu (`#ogretmen`, PIN, `PIN_H`, kod doğrulama, sınıf seti seçici, cevap anahtarı kartı) | satır 2330–2385 | Ders sisteminde gerek yok; kanıt ekran görüntüsüyle toplanıyor |
| Tamamlama kodları (`SYN-1A2B3C` vb., `PRE`, `codeFor`, kodun yazılma animasyonu, özetteki kod sütunu) | 451, `paintTasks`, 2298, 2307 | Kullanıcı geri bildirimi: gereksiz |
| QR kod ve `qrcode-generator` betiği | 432, 2310–2316 | Kodlar kalkınca anlamı kalmıyor |
| Sunum modu (düğme, `html.present`, `setPresent`, `S.prefs.present`, `#sunum`) | başlık araçları, 2358–2370 | İşlevsizdi. v3 zaten baştan bir sunum olarak tasarlanıyor |
| `#sinif-1-2-3-4` sınıf seti ve "Evde dene" ayrımı | — | Tek akış var |
| Parola kartları (NIST kartları, `.pwcard`, `.nist`) | 1333, 1339, 1418–1430 | Kullanıcı geri bildirimi |
| Puan, ipucu maliyeti (`HINT_COST`, `scoreOf`) ve rozetler | 2284–2293 | İpucu ücretsiz olunca puanın anlamı kalmıyor. Kartta yalnızca "görevler ✓ ve kontrol sorusu doğru/yanlış" görünür |
| Kanıt metnini kopyalama ve "Yeni öğrenci olarak baştan başla" onay akışı | 2317–2328 | Yerine Ayarlar'da tek bir "İlerlemeyi sıfırla" düğmesi gelir (bkz. 8.3) |
| Ad girilmeden sahnenin çalışmaması (`if (S.name || S.prefs.present) legit()`) | 1171 | Projeksiyonda ad girilmez. Bütün sahneler ad olmadan çalışır |

### 1.2 Terimler

- Ekranda yaygın İngilizce adlar kullanılır: **Router**, **Switch**, **DNS Resolver**, **Cookie**, **Phishing**, **Multi-Factor Authentication**, **Stack**, **Heap**, **Salt**, **Hash**, **Backlog**, **Botnet**, **Firewall**, **ISP**.
- Kısaltma yazılmaz. "MFA" hiçbir yerde geçmez; her zaman "Multi-Factor Authentication".
- "Ağ geçidi", "anahtar (switch)", "çözümleyici", "İSS", "oturum çerezi", "oltalama" ve "tuz" ekranda kullanılmaz. Liste ve açıklamalar `V3_ICERIK.md` § 2'de.
- Bütün terimler tek bir dosyadan gelir: `js/content/glossary.js`. Ekranda terim **koddan** yazılır: `term('router')` → "Router". Bir terimin yazımı değişirse yalnızca bu dosya değişir.
- Terimin kendisi tıklanabilir. Tıklanınca 1 satırlık Türkçe açıklamalı küçük bir kart açılır (§ 6.9).
- Teknik protokol adları olduğu gibi kalır: SYN, ACK, SYN-ACK, ARP, TXID, NTLM, Kerberos, SPF, DKIM, DMARC, HttpOnly, ASLR, DEP/NX, Stack canary.
- Arayüzdeki aç/kapa kontrollerine ekranda "anahtar" denmez (Switch cihazıyla karışır). Kontrolün adı doğrudan yazılır ("**SYN cookies**"), görevde fiil "aç" ya da "kapat" olur. Kodda bileşenin adı `toggle`'dır.

### 1.3 Metin uzunluğu kuralları (otomatik denetlenir)

| Metin | Sınır |
|---|---|
| Ekran başlığı | ≤ 7 kelime |
| Kavram maddesi | ≤ 3 madde, her biri ≤ 14 kelime |
| Anlatım balonu (sahne içinde) | ≤ 2 cümle, ≤ 28 kelime |
| Görev | 1 cümle, ≤ 12 kelime, fiille başlar, basılacak düğmenin adını **kalın** içerir |
| Gerçek olay kartı | başlık, 1 satır "ne oldu", 1 satır "neden önemli", en fazla 1 sayı |
| Kontrol sorusu | soru ≤ 18 kelime, 3 seçenek, her biri ≤ 12 kelime, geri bildirim ≤ 1 cümle |
| Konuşmacı notu | en fazla 8 cümle ya da kısa bir madde listesi (yalnızca notlar panelinde görünür) |

`npm run check:text` betiği `js/content/` altındaki metinleri bu sınırlara göre tarar ve aşanları listeler. Sınırı aşan metin yayımlanmaz.

### 1.4 Güvenlik ve gizlilik kuralları (v2'den aynen)

- Her şey simülasyondur. Gerçek ağ trafiği, çalışan istismar kodu ya da gerçek sistemlere uygulanabilir adım adım saldırı tarifi olmaz.
- Araç adı ve komut tarifi verilmez. Yalnızca savunma tarafında `arp -a` gibi tanı komutları gösterilebilir.
- Öğrenciden yalnızca ad soyad ve numara istenir. Bunlar yalnızca kendi tarayıcısında (localStorage) tutulur ve hiçbir yere gönderilmez. Gerçek parola hiçbir yerde istenmez.
- Örnek IP adresleri belgeleme bloklarından seçilir (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24, özel ağlar). Örnek alan adları `ornek…` biçimindedir.

---

## 2. Teknik kısıtlar

Site Cloudflare Pages'te yayımlanır (§ 12). Aşağıdaki kurallar claude.ai artifact ortamından geliyordu; kod gerektiğinde artifact'ta da çalışabilsin diye **aynen geçerli kalır**.


- **Betikler:** Yalnızca aynı kaynaktan (artifact'ın kendi dosyaları) ya da cdnjs, jsDelivr, unpkg'den yüklenir. **Tercih: kütüphaneler `vendor/` klasörüne konur ve artifact ile birlikte yayımlanır**, CDN'e bağımlı kalınmaz. Okul ağında bir CDN engelliyse ders durmamalı.
- **Yazı tipleri:** Google Fonts (Space Grotesk, Inter, JetBrains Mono).
- **Yasaklar:**
  - Uzak görsel, `fetch` ya da XHR ile dış veri, `alert`/`confirm`/`prompt`, dosya indirme.
  - Açılır pencereye (`window.open`) dayanan özellik.
- **Bağlantılar:** Dış bağlantılar (Cloudflare Radar, Google Forms) normal `<a target="_blank" rel="noopener">` olarak verilir.
- **localStorage:** Her erişim `try/catch` içinde. Erişim yoksa site yine çalışır, yalnızca ilerleme hatırlanmaz.
- **Adres eki:** Yalnızca düz `#ad` biçimi, örneğin `#syn`, `#syn-3`, `#ozet`.
- **Görseller:** Dışarıdan resim yüklenemediği için bütün görseller SVG ya da kodla çizilir. Dünya küresi de resim dokusu olmadan, nokta bulutu olarak çizilir (§ 7.5).

---

## 3. Mimari ve klasör yapısı

### 3.1 Klasör

```
siber_simulator/                     (C:\Users\mali\Masaüstü\siber_simulator)
  CLAUDE.md
  V3_SPEC.md   V3_ICERIK.md
  simulator-v2.html  simulator-v1.html   ← referans ve geri dönüş, dokunulmaz
  v3/
    package.json                      ← esbuild, gsap, pixi.js, three (yalnızca geliştirme)
    scripts/
      build.mjs                       ← dist/ üretir (çok dosyalı ve tek dosyalı iki çıktı)
      check-text.mjs                  ← § 1.3 metin sınırları
      check-terms.mjs                 ← yasak terimler: "ağ geçidi", "MFA", "tuz" vb.
    src/
      index.html                      ← yalnızca iskelet: üst bar, sahne kabı, alt bar
      css/
        tokens.css                    ← renk, yazı, boşluk değişkenleri (açık ve koyu)
        base.css                      ← sıfırlama, tipografi ölçeği
        layout.css                    ← 16:9 sahne, alt bar, yan panel, telefon düzeni
        components.css                ← düğme, anahtar, segment, kart, rozet, tablo
        stage.css                     ← SVG sahne sınıfları, ikonlar, büyüteç
        effects.css                   ← glitch, kalkan, parlama (CSS tarafı)
      js/
        main.js                       ← açılış: durum yükle, sözlük, deste, yönlendirici
        core/
          state.js                    ← localStorage (bt3051sim3), v2'den ad ve numara aktarımı
          bus.js                      ← küçük olay yolu (on/emit)
          motion.js                   ← "hareketi azalt", prefers-reduced-motion
          sound.js                    ← WebAudio sesleri (v2'deki Snd)
          util.js                     ← $, esc, nf, rnd, seeded random (mulberry32)
          perf.js                     ← FPS ölçer, otomatik kalite düşürme (§ 7.7)
        deck/
          deck.js                     ← adım listesi, gezinme, adres eki, ilerleme
          keys.js                     ← klavye ve dokunma (kaydırma) kısayolları
          overview.js                 ← Esc ile açılan konu haritası
          notes.js                    ← N ile açılan konuşmacı notu paneli
          step-types/
            section.js  concept.js  scene-step.js  incident.js
            lab.js  donecard.js  recap.js  chain.js  matrix.js
            activity.js  quizlink.js  intro.js
        stage/
          scene.js                    ← SVG sahne, düğümler, kablolar, yerleşim (v2 Scene'den)
          camera.js                   ← yakınlaştırma ve kaydırma (viewBox animasyonu)
          packets.js                  ← Bézier paketleri, izler, etiketler (v2 send'den)
          effects.js                  ← shield, hit, glitch, shake, flash, ring, shatter, float
          magnifier.js                ← paket başlığı büyüteci (v2'den)
          icons.js                    ← laptop, server, switch, router, cloud, db, person, gpu…
          gauge.js  term.js           ← gösterge ve olay günlüğü (v2'den)
          timeline.js                 ← beat'ler, GSAP zaman çizgisi sarmalayıcısı, geri sarma
          flood.js                    ← PixiJS katmanı ve Canvas2D yedeği (§ 7.4)
          globe.js                    ← three.js nokta küresi, tembel yükleme (§ 7.5)
        ui/
          controls.js                 ← anahtar (switch), segment, kaydırıcı (v2 swH, segH)
          tasks.js                    ← görev listesi, "Nerede?" vurgusu (§ 5)
          quiz.js                     ← tek kontrol sorusu
          namebox.js                  ← ad soyad ve numara mini formu (§ 6.6)
          glossary-pop.js             ← terim kartı
          settings.js                 ← tema, hareketi azalt, ses, ilerlemeyi sıfırla
        content/
          glossary.js
          flow.js                     ← bütün adımların sırası (V3_ICERIK.md § 1'deki tablo)
          topics/
            01-dos-ddos.js   02-syn-flood.js   03-spoofing.js
            04-dns.js        05-arp.js          06-password.js
            07-replay.js     08-hijacking.js    09-zero-day.js
            10-memory.js
            final-chain.js   closing.js   intro.js
        labs/                          ← v2 seviyelerinin init(L) mantığı buraya taşınır
          syn.js  amp.js  mail.js  dns.js  arp.js  hash.js
          replay.js  cookie.js  patch.js  stack.js  chain.js
      vendor/                          ← build sırasında node_modules'tan kopyalanır
        gsap.min.js  pixi.min.js  three.module.min.js
    dist/
      multi/   index.html + app.js + app.css + vendor/…   ← tercih edilen yayın
      single/  index.html (her şey gömülü)                ← yedek yayın
```

### 3.2 Modül kuralları

- ES modülleri (`import`/`export`). Hiçbir dosya 400 satırı geçmez. Geçen dosya bölünür.
- **Ayrım kuralı:** İçerik (`content/`) metin ve beat tanımı tutar, mantık tutmaz. Laboratuvar mantığı (`labs/`) metin tutmaz, metni içerik dosyasından alır.
- **Ortak çekirdek:** Bütün modüller tek bir `Eng` animasyon döngüsünü (v2'deki gibi) ve tek bir `bus`'ı paylaşır.
- **Global değişken yok.** Yalnızca `vendor/` kütüphaneleri global olarak yüklenir (`window.gsap`, `window.PIXI`). `three` dinamik `import()` ile, yalnızca açılış küresi gerektiğinde yüklenir.

### 3.3 Derleme ve yayın

- `npm run dev`: esbuild ile `src/`'yi yerel sunucuda açar (yalnızca geliştirme).
- `npm run build`: iki çıktı üretir:
  - `dist/multi/`: `index.html` + `app.[hash].js` + `app.[hash].css` + `vendor/`.
  - `dist/single/index.html`: bütün JS, CSS ve vendor gömülü tek dosya (yaklaşık 1,5–2 MB, sınırın çok altında).
- **Aşama 0'da hangi çıktının kullanılacağına karar verilir (§ 10).** Çok dosyalı yayın artifact'ta çalışırsa (`publish_files`) o kullanılır, çalışmazsa tek dosya.
- Hangi çıktı yayımlanırsa yayımlansın, geliştirme her zaman `src/` içinde bölünmüş dosyalarla yapılır.

### 3.4 Temel veri yapıları

```js
// content/flow.js: dersin sırası. Her eleman bir adımdır.
export const FLOW = [
  { id: 'intro',       type: 'intro' },
  { id: 'gundem',      type: 'section', part: 0 },
  { id: 's101',        type: 'section', part: 1 },        // 10.1 başlığı
  ...topicSteps('dos'),                                     // konu adımlarını açar
  { id: 'radar',       type: 'activity', ref: 'radar' },
  ...
];

// content/topics/02-syn-flood.js
export default {
  id: 'syn', no: 2, part: 1, title: 'SYN Flood', speaker: 1, minutes: 4,
  concept:  { title, bullets: [..], visual: 'handshake' },       // kavram ekranı
  attack:   { scene: 'syn', beats: [ { id, say, cam, run } ] },  // saldırı sahnesi
  defense:  { scene: 'syn', beats: [...] },                       // aynı sahne, önlem
  incident: { title, year, what, why, stat, visual },
  lab:      { lab: 'syn', tasks: [ { id, text, target, check } ], quiz: { q, o, a, fb } },
  notes:    { concept: '…', attack: '…', defense: '…', incident: '…', lab: '…' },
};
```

- **Beat tanımı:**
  - `say`: o beat'te sahnede çıkacak anlatım balonu (≤ 2 cümle).
  - `cam`: kameranın gideceği düğüm ya da bölge, örneğin `{ to: 'srv', zoom: 1.8 }` ya da `'all'`.
  - `run(sc, tl)`: o beat'in animasyonlarını zaman çizgisine ekleyen fonksiyon.

---

## 4. Ekran düzeni ve gezinme

### 4.1 Düzen

Projeksiyon öncelikli 16:9 düzen. Referans çözünürlükler 1920×1080, 1366×768, 1280×720 ve **1024×768** (eski projektör; sahne üstte ve altta boşlukla 16:9 kalır).

```
┌──────────────────────────────────────────────────────────────┐
│ ÜST BAR (48px): 10.1 · SYN Flood          ●●●○○○  ⚙          │  bölüm · konu · konu içi adım noktaları
├──────────────────────────────────────────────────────────────┤
│                                                              │
│                 SAHNE (16:9, ekranı doldurur)                 │
│     kavram / animasyon / gerçek olay / kart burada            │
│                                                              │
│                         [anlatım balonu]                      │
├──────────────────────────────────────────────────────────────┤
│ ALT BAR (56px): ◀  ▶   ▮▮  0,5×  ═══●═════ (beat çizgisi)   N  │
└──────────────────────────────────────────────────────────────┘
```

- **Sen dene adımı:** Sahne sola daralır (%64). Sağda **görev paneli** (%36) açılır: görev listesi, kontroller, kontrol sorusu.
- **Telefon (< 760px genişlik):** Sahne üstte (16:9), panel altta, sayfa dikey kayar. Alt bar ekranın altına sabitlenir. Öğrencilerin bir kısmı telefondan katılacak; telefonda bütün görevler yapılabilmeli. Dokunma hedefleri ≥ 44px.
- **Projeksiyonda kaydırma yok:** Bütün adımlar 1280×720'de kaydırmadan sığmalı.

### 4.2 Gezinme modeli: adım ve beat

- Ders bir **adım** listesidir (`FLOW`). Saldırı ve önlem adımları kendi içinde **beat**'lere bölünür (PowerPoint'teki animasyon tıklamaları gibi).
- **→ / Boşluk / PageDown / kumanda "ileri" tuşu:** Adımda oynatılmamış beat varsa sonraki beat'i oynatır; yoksa sonraki adıma geçer. Sunum kumandaları PageDown ve PageUp gönderir; bunlar da çalışmalı.
- **← / PageUp:** Bir önceki beat'in başına geri sarar; adımın başındaysa önceki adıma geçer (önceki adım **son** beat'inde açılır).
- **Beat sürerken → basılırsa:** O beat anında sonuna atlar, bir sonrakini başlatmaz. Sunucu hızlı geçmek isterse ikinci basışta ilerler.
- **Alt bardaki beat çizgisi:** Her beat bir çentik. Fareyle sürüklenince zaman çizgisi ileri geri oynar (scrub, § 7.3). Tıklanan çentiğe atlanır.
- **Klavye kısayolları:**

| Tuş | İş |
|---|---|
| → ← PageDown PageUp Boşluk | Gezinme (yukarıdaki gibi) |
| P | Duraklat / sürdür |
| S | Yavaş (0,5×) aç / kapa |
| R | Bu adımı baştan oynat |
| N | Konuşmacı notu panelini aç / kapa |
| Esc | Konu haritası (genel bakış): bütün bölüm ve konular. Tıklanan konuya gidilir |
| F | Tam ekran (Fullscreen API; desteklenmezse yok sayılır) |
| T | Açık / koyu tema |
| 1–9, 0 | Konu 1–10'un kavram adımına atla (yalnızca masaüstünde) |

- **Klavye ve görev çakışması:** Kullanıcı bir girdi kutusuna yazarken (örneğin buffer overflow girdisi) kısayollar devre dışı kalır.
- **Dokunma:** Sahnede sola ya da sağa kaydırma ileri ya da geri gider. Alt bardaki ◀ ▶ düğmeleri her zaman vardır.
- **Adres eki:** Her adımın kalıcı bir eki vardır (`#syn-kavram`, `#syn-saldiri`, `#syn-dene`, `#ozet`). Sayfa yenilenince aynı adıma dönülür.
- **Öğrenciler sunucudan bağımsızdır.** Her öğrenci kendi ekranında ilerler. Senkronizasyon yoktur ve gerekmez.

### 4.3 Konuşmacı notu paneli

- N tuşu alttan %30 yüksekliğinde bir panel açar:
  - o adımın konuşmacı notu (`V3_ICERIK.md`'den);
  - hangi konuşmacının anlattığı ("1. konuşmacı / 2. konuşmacı", isim yok);
  - konunun hedef süresi ve konuya girildiğinden beri geçen süre.
- **Süre uyarısı:** Hedef süre aşılınca süre sarıya döner. Ders toplamı için ayrıca bir sayaç vardır: dersin başlangıcı intro adımında → ilk kez basıldığında başlar.
- Panel açıkken yansıtılan ekranda da görünür. Bu bilinçli bir tercihtir; notlar ayrıca yazdırılabilir bir belge olarak da verilecek. Panel varsayılan olarak kapalıdır ve durumu hatırlanmaz.

---

## 5. Görev sistemi ("Sen dene" adımı)

v2'deki 53 görev yerine konu başına **2–3 görev**: 10 konu ve final, toplam **31 görev**. Görevlerin tam metni `V3_ICERIK.md`'de.

- **Tek cümle, tek eylem:** "**Saldırıyı başlat**'a bas." gibi. Sıralı çok adımlı görev yok. Gerekirse iki ayrı görev yazılır.
- **Aktif görev vurgusu:** Sıradaki görevin hedef kontrolü (düğme ya da anahtar) **kendiliğinden** yumuşak bir halka ile nabız atar (1,6 sn döngü, `--con` rengi). Öğrenci nereye basacağını aramaz. Görev tamamlanınca vurgu bir sonrakine geçer.
- **"Nerede?" düğmesi:** Her görevin yanında küçük bir düğme. Ücretsizdir, puan yoktur. Basınca hedef kontrole kaydırır, onu 3 kez güçlü yanıp söndürür ve altında tek satırlık bir açıklama gösterir.
- **Görevler sırayla açılır.** Sıradaki görev dışındakiler soluk görünür ama okunabilir. Önceki bir görevin şartı bozulursa görev geri alınmaz; tamamlanan tamamlanmış kalır.
- **Önkoşulları site kendisi hazırlar.** v2'deki "önce şunu kapatın, sonra şunu açın" türü talimatlar kalkar. Örnek: "Stack canary'yi aç" görevine gelince ASLR ve DEP/NX zaten kapalı olur; gerekirse site kapatır ve kısa bir not gösterir ("ASLR kapatıldı, önce canary'yi tek başına görelim").
- **Görev tamamlanınca:**
  - görevin işareti çizgi animasyonuyla ✓ olur, kısa bir onay sesi çalar;
  - sahnede ilgili anlatım balonu çıkar (en fazla 2 cümle).
- **Son görevden sonra kontrol sorusu çıkar:** 3 seçenek, tek soru. Yanlış cevapta doğru seçenek gösterilir ve geri bildirim 1 cümledir. Öğrenci yeniden deneyebilir. Kartta ilk cevabın doğru olup olmadığı yazar.
- **Hepsi tamamlanınca** panelin altında büyük bir "**Kartını göster →**" düğmesi belirir. → tuşu da aynı işi görür.
- **Sunucu görevleri yapmadan geçebilir.** → ile ilerlemek hiçbir zaman engellenmez.

---

## 6. Adım türleri

Ekranlardaki metinler `V3_ICERIK.md`'dedir. Burada yalnızca davranış anlatılır.

### 6.1 `intro` (açılış)
- 3D dünya küresi: dönen nokta bulutu, botnet noktalarından tek bir hedefe kavisli saldırı yayları (§ 7.5). Üstünde ders ve bölüm başlığı.
- → ile 3 beat oynar:
  1. Küre ve yaylar.
  2. Saldırı sayacı (son çeyrekte engellenen saldırı sayısı, `V3_ICERIK.md`'de) sayarak yükselir.
  3. Küre küçülüp sola kayar; üç alt bölümün başlıkları sağdan gelir.
- WebGL yoksa ya da kalite düşükse aynı sahne 2D harita (SVG) üzerinde oynar.
- Sağ alt köşede küçük bir ad formu vardır: "Kartlarında görünsün: ad soyad, numara". İsteğe bağlıdır, bkz. 6.6.

### 6.2 `section` (bölüm başlığı)
- Büyük bölüm numarası (10.1 / 10.2 / 10.3), başlık ve bölümdeki konuların ikonlu listesi. Sırası gelen konu vurgulanır.
- Giriş animasyonu: numara ölçekle gelir, konular soldan sırayla kayar (toplam ≤ 1,2 sn).

### 6.3 `concept` (kavram)
- Solda başlık ve en fazla 3 madde, sağda konuya özel bir **kavram animasyonu**. Örneğin SYN Flood için normal TCP üçlü el sıkışma. Hangi animasyonun olduğu içerik dosyasında yazar.
- Maddeler ve animasyon → ile beat beat gelir.
- Bu ekranda saldırı yoktur; yalnızca "normal hâli nasıl çalışıyor" gösterilir.
- Maddelerde geçen terimler tıklanabilir (§ 6.9).

### 6.4 `scene` (saldırı ve önlem)
- Konunun ana sahnesi. Saldırı ve önlem **aynı sahne nesnesini** kullanır; önlem adımına geçince sahne yeniden kurulmaz, kalkan katmanı eklenir.
- **Anlatım modunda:** Sahne beat'lerle oynar. Kontroller gizlidir; sunucu yalnızca → ile ilerler. Her beat'te kamera hareketi, paket animasyonu, gerekirse kritik an efekti ve tek bir anlatım balonu.
- Anlatım balonu sahnede ilgili düğümün yanına iğnelenir (v2'deki `narrate` spotu gibi). Arka plan hafifçe karartılır, düğüm vurgulanır.
- Büyüteç: duraklatılmış sahnede bir paketin üzerine gelinince ya da dokununca başlık alanları görünür (v2'deki gibi). Alt barda ayrıca "🔍 Son paket" düğmesi vardır.

### 6.5 `lab` (Sen dene)
- Aynı sahne **etkileşim modunda** açılır: v2'deki canlı simülasyon. Bu modda sahne beat'le değil kullanıcının kontrolleriyle ilerler.
- Kontroller ve görevler sağ paneldedir (§ 5). Sahnenin sol üst köşesinde kısa bir rozet: "Sen dene · kendi cihazında da yapabilirsin".
- Sunucu projeksiyonda görevleri yapar, öğrenciler aynı anda kendi cihazlarında yapar.

### 6.6 `donecard` (Tamamlandı kartı: ekran görüntüsü kanıtı)
- Tek ekranlık, ekran görüntüsü almak için tasarlanmış bir kart. Kaydırma gerektirmez ve telefonda da tek ekrana sığar.
- Kartın içeriği:
  - üstte konu adı ve konu numarası ("2 / 10 · SYN Flood"), bölüm rengiyle;
  - **ad soyad ve öğrenci numarası büyük yazıyla**;
  - **tarih ve saat**: canlı saat, dakikası güncellenir;
  - görev listesi, her birinde ✓ ya da "yapılmadı";
  - kontrol sorusu: "İlk denemede doğru" / "İkinci denemede doğru" / "Cevaplanmadı";
  - konunun tek cümlelik özeti ("Öğrendiğim: …", içerik dosyasında).
- **Ad yoksa** kartın yerinde mini bir form çıkar (ad soyad: en az iki kelime; numara: 6–12 rakam). Formdaki "Kaydet"e basılınca kart açılır. Ad bir kez girilir ve bütün kartlarda görünür.
- Kartın altında küçük bir ipucu: "Ekran görüntüsü: Windows'ta **Win + Shift + S**, telefonda güç + ses kısma." Bu satır kartın **dışında** durur ki görüntüye girmesin. Ama kart çerçevesi görüntüde kesilmesin diye üstünde ve altında yeterli boşluk bırakılır.
- **Kart sahtelenmeye karşı korumalı değildir ve olması gerekmez.** Ama kart yalnızca o tarayıcıda o konunun görevleri gerçekten yapıldıysa "✓" gösterir.
- **Projeksiyonda (ad girilmemişse):** Kart örnek hâliyle gösterilir. Ad alanında "Senin adın burada görünecek" yazar ve görevler sunucunun yaptıklarına göre işaretlidir. Sunucu sınıfa "şimdi ekran görüntüsünü alın" der.

### 6.7 `incident` (gerçek olay)
- Tek ekran: olay adı ve yılı büyük, "Ne oldu" (1 satır), "Neden önemli" (1 satır) ve en fazla 1 büyük sayı.
- Sayı sayarak yükselir, örneğin "1,35 Tbps" ya da "200.000 bilgisayar". Yanında konuya özel küçük bir animasyon oynar (içerik dosyasında tarif edildi).
- Sağ altta kaynak adı küçük yazıyla yazar, örneğin "Kaynak: Cloudflare, 2026".
- Gerçek olay adımı bir ya da iki beat'lidir; her beat ayrı bir olay kartıdır (`V3_ICERIK.md`'de konu konu yazıyor). Password'de credential stuffing, Memory'de Heartbleed kısa bir mini animasyonla gösterilir. Bunlar v2'deki ayrı görevlerin yerini alır ve öğrenciye görev olarak verilmez.

### 6.8 Diğerleri
- **`recap` (bölüm sonu):** "Bu bölümde gördük" ekranı. Bölümdeki 3–4 konu tek satırlık "saldırı → önlem" çiftleri olarak sırayla belirir. Süre ≤ 30 sn.
- **`chain` (final):** v2'deki saldırı zinciri (seviye 11) yeniden tasarlanır:
  - Beş halka yatay bir zincir olarak çizilir. Saldırgan simgesi halkadan halkaya ilerler.
  - Seçilen savunma halkayı keser: halka kırılma animasyonu, kalkan.
  - "En fazla 3 savunma" kuralı kalır.
  - Anlatım modunda 3 hazır senaryo beat olarak oynar: savunmasız kurum; yalnızca Multi-Factor Authentication; ilk halkada kırılma.
  - Sen dene modunda öğrenci kendi seçimini yapar ve kartını alır.
- **`matrix` (kapanış tablosu):** 10 saldırı, kullandığı zayıflık ve temel önlem. Satırlar beat'le sırayla belirir. Sonunda tek cümlelik ana fikir: "Saldırı, protokolün doğrulamadığı şeyi kullanır; önlem o eksik doğrulamayı ekler."
- **`activity` (Cloudflare Radar):** Talimat ekranı:
  - sitenin adresi büyük yazıyla ve tıklanabilir bağlantı olarak;
  - 3 numaralı adım;
  - her adımda alınacak ekran görüntüsünün adı (SS-1.1, SS-1.2, SS-1.3; uygulama raporuyla aynı);
  - 7 dakikalık geri sayım: Boşlukla başlar ve durur, süre bitince yumuşak bir ses çalar.
- **`quizlink` (ders sonu quiz'i):** Google Forms bağlantısı için yer tutucu. Bağlantı `content/closing.js` içinde `QUIZ_URL` sabitindedir; boşsa "Bağlantı ders sırasında paylaşılacak" yazar. Kartta ayrıca **Final özet kartı** düğmesi vardır (§ 6.10).
- **`final özet kartı` (`#ozet`):** Ekran görüntüsü için ikinci kart. Ad, numara, tarih ve saat; 10 konunun ve finalin listesi (✓ ya da boş); toplam "11 / 11 tamamlandı".

### 6.9 Terim kartı
- Metinde `term()` ile yazılmış her terim noktalı alt çizgilidir. Tıklanınca ya da üzerine gelinince 1 satırlık açıklamalı küçük bir kart açılır.
- Projeksiyonda dikkat dağıtmasın diye alt çizgi soluktur.

---

## 7. Animasyon sistemi

### 7.1 Kütüphaneler

| Kütüphane | Kullanım | Yükleme | Yedek |
|---|---|---|---|
| **GSAP 3** | Bütün zaman çizgileri, kamera, efektler, sayı sayma | Zorunlu, `vendor/gsap.min.js` | Yok; çekirdek bağımlılık |
| **PixiJS 8** | Flood katmanı: binlerce paket ve tahmin yağmuru | `vendor/pixi.min.js`, ilk flood sahnesinden önce | Canvas2D çizici (aynı API) |
| **three.js** | Açılış küresi | `import()` ile tembel yükleme | SVG 2D dünya haritası |

Sürümler `package.json`'da sabitlenir. Aşama 0'da üçünün de kurulu sürümle sorunsuz çalıştığı doğrulanır. GSAP 2025'ten beri bütün eklentileriyle ücretsizdir; yine de lisans metni `vendor/` içine konur.

### 7.2 Katman yapısı (her sahne)

```
┌ sahne kabı (16:9) ───────────────────────────────┐
│  z0  arka plan: ızgara, hafif gradyan (CSS)        │
│  z1  Pixi canvas: flood parçacıkları (varsa)       │
│  z2  SVG: kablolar, düğümler, paketler, etiketler  │  ← kamera z1 ve z2'ye aynı matrisle uygulanır
│  z3  efekt katmanı: kalkan dalgası, glitch (SVG/CSS)│
│  z4  HTML üst katman: anlatım balonu, büyüteç      │
└────────────────────────────────────────────────────┘
```

### 7.3 A katmanı: her konuda

**Kamera (`camera.js`):**
- SVG'nin `viewBox`'ı GSAP ile animasyonlanır. Pixi katmanına aynı dönüşüm uygulanır.
- API: `cam.to(target, { zoom, dur, ease })`. `target` bir düğüm kimliği, bir `[x, y]` noktası ya da `'all'` olabilir.
- Varsayılanlar: süre 0,9 sn, `power2.inOut`. Yakınlaşma en fazla 2,4×.
- Kamera hareketi sırasında anlatım balonu gizlenir, hareket bitince çıkar.
- Hareketi azalt açıksa kamera hareket etmez; yalnızca hedef düğüm vurgulanır.

**Sinematik paketler (`packets.js`):**
- v2'deki Bézier paketleri korunur ama hareket iyileşir:
  - Hareket `power1.inOut` ile hızlanıp yavaşlar.
  - Paketin arkasında kendi renginde 6–10 noktalık solan bir iz kalır.
  - Varışta paket hedefe göre küçük bir "oturma" yapar: ölçek 1 → 1,25 → 0 (0,18 sn) ve hedef düğüm 2px kısa bir titreşim yapar.
  - Engellenen paket kalkan noktasında durur, geri seker (0,25 sn) ve dağılır (v2'deki `stopAt` + `shatter`).
- Paket boyutu anlam taşıyabilir (`size`). Yükseltme saldırısında yanıt paketi istekten kat kat büyük çizilir.
- **Etiket kuralları:** Paket etiketi en fazla 18 karakter. Aynı anda en fazla 6 etiketli paket görünür. Fazlası etiketsiz çizilir.

**Kritik an efektleri (`effects.js`):**

| Efekt | Ne zaman | Tarif |
|---|---|---|
| `hit(node, word)` | Saldırı başarılı | Düğüm kırmızı yanar; 0,35 sn RGB-kaydırma glitch'i (SVG filtresi, 3 kare); düğüm 4px sarsılır; sahne kenarında kırmızı iç gölge 0,6 sn; düğüm üstünde kelime pill'i ("Kuyruk dolu") |
| `shield(node, word)` | Önlem devrede | Düğüm çevresinde yeşil altıgen kalkan çizgisi kendini çizer (0,5 sn); dışa doğru 2 halkalı dalga; kelime pill'i ("SYN cookies açık") |
| `flash(kind)` | Bölüm ya da konu sonucu | Tüm sahnede 0,2 sn renkli parlama (`atk` ya da `def`), opaklık ≤ 0,18 |
| `shake(amount)` | Büyük çöküş (hat doldu, solucan) | Sahne 0,4 sn titrer, en fazla 6px |
| `ring(node, col)` | Paket varışı ve vurgu | v2'deki gibi |
| `float(node, text, col)` | Küçük durum yazısı | v2'deki gibi |
| `typewriter(el, text)` | Terminal ve günlük satırları | 18 ms/karakter |
| `count(el, from, to, fmt)` | Sayılar | 1,2 sn, `power2.out` |

Kurallar:
- Efektler hiçbir zaman yazının üstünü kapatmaz.
- Glitch ve shake **beat başına en fazla bir kez** oynar; bir konuda ikiden fazla glitch olmaz. Abartı derste rahatsız eder.
- Saniyede 3'ten fazla yanıp sönen hiçbir şey olmaz (ışığa duyarlılık).
- Hareketi azalt açıkken glitch, shake ve flash kapanır; yerine yalnızca renk değişimi ve kelime pill'i kalır.

**Geri sarılabilir zaman çizgisi (`timeline.js`):**
- Her saldırı ve önlem adımı bir GSAP `timeline`'dır. Her beat bir etikettir (`tl.addLabel('b3')`).
- **Deterministik:** Beat animasyonları rastgelelik kullanıyorsa, sahte IP ya da TXID gibi, konu kimliğinden türetilen tohumlu üreteci (mulberry32) kullanır. Geri sarıp yeniden oynayınca aynı görüntü çıkar.
- **Durum geri yüklenebilir:** Animasyonla değişen her şey (yuva doluluğu, ARP tablosu satırı, gösterge değeri) zaman çizgisinin içinde tween ya da `tl.call` + karşılığı olarak tanımlanır. `tl.progress()` geri alındığında sahne o andaki duruma döner. Tween ile ifade edilemeyen DOM değişiklikleri için `stateAt(label)` yazılır ve geri sarmada çağrılır.
- Beat çizgisi sürüklenince `tl.progress(x)`; bırakılınca en yakın beat'e yaslanır.
- Hız: 1× ve 0,5× (S tuşu). Duraklatma: P.
- **Etkileşim modu (Sen dene) zaman çizgisi kullanmaz.** v2'deki serbest akışlı simülasyon motoru (`Eng` + `Scene.send`) çalışır. Bu modda geri sarma yoktur; v2'deki duraklat, 0,25× ve adım düğmeleri kalır.

**Adım geçişleri:**
- Kavram → saldırı geçişinde ortak öğeler (örneğin sunucu ikonu) yerinde kalıp büyüyerek sahneye dönüşür (FLIP tekniği, 0,6 sn).
- Konudan konuya geçişte sahne 0,4 sn sola kayarak solar, yenisi sağdan gelir.
- Bölüm başlığına geçişte sahne bölüm renginde bir perdeyle kapanır.

### 7.4 B katmanı: flood (`flood.js`)

- Kullanıldığı yerler: SYN Flood (sahte SYN akışı), DDoS (botnet akışı ve yükseltme), Password (tahmin yağmuru), Zero-Day (solucanın yayılması), açılış (yaylar boyunca parçacıklar).
- **API:**
```js
const fl = flood(sceneEl, { max: 8000 });
fl.stream({ from: 'bot', to: 'srv', rate: 4000, col: 'atk', size: 2.5, spread: 40, curve: .1, stopAt: null });
fl.setRate(id, n); fl.stop(id); fl.clear();
fl.burst({ at: 'srv', n: 300, col: 'atk' });      // varışta saçılma
```
- Parçacıklar sahnenin SVG koordinatlarında tanımlanır, kamera matrisiyle çizilir. Kablo eğrisini izler; `spread` kadar yanal sapma ve hafif dalgalanma vardır.
- Varışta parçacık hedef düğümün "kapısında" yok olur. `stopAt` varsa kalkan çizgisinde sekip dağılır.
- **Performans:**
  - Tek bir `ParticleContainer`, tek doku: kodla çizilmiş 8×8 yuvarlak, renk `tint` ile verilir.
  - Hedef: 8.000 parçacık, entegre ekran kartında 60 kare/sn.
  - `perf.js` kare süresini izler. 2 sn boyunca 45 kare/sn'nin altında kalınırsa parçacık sayısı yarıya iner, gerekirse bir kez daha. Ayarı ayarlar menüsünde "Görsel kalite: Otomatik / Yüksek / Düşük" olarak gösterilir.
- **Canvas2D yedeği:** WebGL yoksa aynı API ile en fazla 1.200 parçacık çizilir.
- **Zaman çizgisi uyumu:** Anlatım modunda parçacık konumları zamanın fonksiyonudur (`x = f(t, i, tohum)`). Geri sarınca akış doğru yerde görünür. Etkileşim modunda serbest akar.
- **Anlam kuralı:** Parçacıklar dekor değildir. SYN Flood'da akış hızı kaydırıcıdaki "saldırı hızı" ile orantılıdır. Yükseltmede yanıt parçacıkları istek parçacıklarından katsayıya uygun (logaritmik) büyüklükte çizilir.

### 7.5 C katmanı: açılış küresi (`globe.js`)

- three.js ile nokta bulutu küre. Kara noktaları kodun içine gömülü düşük çözünürlüklü bir kara maskesinden üretilir:
  - kaynak: 360×180 bitlik bir maske (Natural Earth'ten türetilebilir, kamu malı);
  - maske base64 dizisi olarak `globe-land.js` içinde durur;
  - yaklaşık 9.000–12.000 nokta.
- Resim dokusu, uzak dosya ve harita servisi kullanılmaz.
- Küre yavaşça döner (0,05 rad/sn). Yaklaşık 40 botnet noktası farklı kıtalarda kırmızı yanar. Her birinden tek bir hedefe (Avrupa'da bir nokta) kavisli yay çizilir ve yaylar boyunca parçacıklar akar.
- Hedef noktada bir halka büyür. Beat 2'de sayaç çıkar.
- Renkler tema değişkenlerinden okunur. Koyu temada küre lacivert zemin üzerinde açık noktalar, açık temada açık zemin üzerinde lacivert noktalar.
- **Yedek:** WebGL yoksa, `perf` kaliteyi "Düşük"e almışsa ya da hareketi azalt açıksa aynı sahne düz bir SVG dünya haritasında (eşdörtgen izdüşüm, aynı nokta maskesi) oynar.
- Küre yalnızca açılışta yüklenir. Açılıştan çıkınca bellekten temizlenir (`dispose`).

### 7.6 Projeksiyon için görsel kurallar

- 1920×1080'de gövde metni ≥ 28px, sahne etiketleri ≥ 20px, başlık ≥ 56px. Ölçek `clamp()` ile sahne yüksekliğine bağlanır.
- Kablo kalınlığı ≥ 3px, düğüm çizgisi ≥ 2,5px (1080p'de).
- Kontrast: metin ve arka plan WCAG AA (4,5:1); sahne öğeleri 3:1.
- Kırmızı ve yeşil her zaman bir kelime ya da şekille birlikte kullanılır: kalkan ikonu, ✕, "Engellendi". Renk körlüğü düşünülür.
- **Varsayılan tema açık.** Aydınlık sınıfta projektörde açık tema daha okunur. Koyu tema T ile açılır ve hatırlanır.

### 7.7 Performans bütçesi

- Hedef: entegre ekran kartlı okul dizüstünde 60 kare/sn. Asgari kabul: 45 kare/sn.
- Görünmeyen adımların döngüleri durur. Gizli sekmede her şey durur (v2'deki gibi).
- Sahne değişince eski sahnenin zaman çizgileri `kill()`, Pixi nesneleri `destroy()`, olay dinleyicileri `off()` ile temizlenir. Bellek sızıntısı testi için § 11'e bakın.
- İlk açılışta yüklenen JS ≤ 450 KB (sıkıştırılmamış, vendor hariç). Pixi ve three ilk ihtiyaçta yüklenir.

---

## 8. Durum ve kayıt

### 8.1 localStorage anahtarı `bt3051sim3`

```js
{
  v: 3,
  name: '', no: '',                  // kartlarda görünür
  done: { syn: { tasks: ['t1','t2'], quiz: 1 /* 1 ilk denemede, 2 sonra, 0 yok */, at: 1764321000000 } , ... },
  last: '#syn-saldiri',              // kaldığı adım
  prefs: { theme: 'light', rm: false, sound: true, quality: 'auto' }
}
```

### 8.2 Önceki sürümlerden aktarım

- `bt3051sim2` (v2) ya da `bt3051sim` (v1) varsa **yalnızca** ad ve numara alınır. İlerleme aktarılmaz; konular değişti.

### 8.3 Sıfırlama

- Ayarlar menüsünde "İlerlemeyi sıfırla" düğmesi vardır. Tarayıcı onay penceresi kullanılmaz:
  - İlk basışta düğme 5 saniyeliğine "Emin misin? Tekrar bas" olur.
  - İkinci basışta ad ve numara dahil her şey silinir.
- Aynı bilgisayarı birden fazla öğrenci kullanabilir, bu yüzden bu düğme gerekli.

---

## 9. v2'den taşıma rehberi

| v3 modülü | v2 kaynağı | Not |
|---|---|---|
| `core/sound.js`, `core/motion.js` | `Snd`, `RM` | Aynen |
| `stage/scene.js`, `packets.js` | `class Scene` | `send()` imzası korunur; GSAP ile çalışan `sendTl()` eklenir. En fazla paket sayısı 160'tan 400'e çıkar (flood Pixi'ye geçtiği için SVG paketleri azalır) |
| `stage/magnifier.js` | `hover/openMag/renderMag/placeMag/inspectLast` | Aynen |
| `stage/gauge.js`, `term.js` | `class Gauge`, `class Term` | Aynen |
| `stage/icons.js` | `IC` | `IC.sw` varsayılan başlığı **"Switch"**; router etiketi **"Router"** |
| `labs/syn.js` | seviye 1 (1087–1198) | Görevler 4 → 3. Ad şartı kalkar. Flood Pixi'ye geçer |
| `labs/arp.js` | seviye 2 (1200–1298) | Görevler 5 → 3. "Ağ geçidi" → "Router". "Anahtarda DAI açık" → "Switch'te DAI açık" |
| `labs/hash.js` | seviye 3 (1300–1447) | **Parola kartları silinir.** Görevler 5 → 3. Credential stuffing, gerçek olay adımına mini animasyon olarak taşınır. Tahmin yağmuru Pixi'ye geçer |
| `labs/cookie.js` | seviye 4 (1469–1566) | Görevler 5 → 3. "Çalınma yolları" tablosu kavram adımına taşınır, görev olmaktan çıkar. "MFA" → "Multi-Factor Authentication". "Çerez" → "Cookie" |
| `labs/stack.js` | seviye 5 (1568–1758) | Görevler 7 → 3. **Heartbleed** gerçek olay adımına taşınır. ASLR ve DEP/NX, anlatım modunda beat olarak gösterilir; görevlerde yalnızca canary kalır |
| `labs/amp.js` | seviye 6 (1760–1828) | Görevler 5 → 3. Memcached'i kapatma görevi beat olur. Kurbanın hattı "dolan sıvı" göstergesine dönüşür |
| `labs/dns.js` | seviye 7 (1830–1944) | Görevler 5 → 3. "Çözümleyici" → "DNS Resolver" |
| `labs/mail.js` | seviye 8 (1946–2008) | Spoofing konusunun dene adımı olur. 6 e-posta → 4 e-posta. Görevler 4 → 3 |
| `labs/replay.js` | seviye 9 (2010–2111) | Görevler 5 → 3. Pass-the-hash anlatım beat'i olur; görevde yalnızca replay ve nonce kalır |
| `labs/patch.js` | seviye 10 (2113–2204) | Görevler 4 → 2. "güvenlik sorumlususunuz" yazım hatası düzeltilir |
| `labs/chain.js` | seviye 11 (2206–2282) | Final. "MFA" → "Multi-Factor Authentication" |
| silinir | Teacher, BADGES, proofText, QR, `PRE`, `codeFor`, `setPresent`, `HINT_COST`, `scoreOf`, NIST kartları, Hero (yerine küre) | — |

Görev sayısı toplamı: 10 konu × 2–3 + final 2 = **31** (ayrıntı `V3_ICERIK.md`'de).

---

## 10. Çalışma aşamaları

Her aşamanın sonunda **test adresine** yayımlanır ve bağlantı kullanıcıya verilir. Canlı adrese yalnızca kullanıcının açık onayıyla yayımlanır. Adresler ve yayın komutları § 12'de. (Aşama 0'daki claude.ai test kopyası denemesi tamamlandı; o bağlantı artık yalnızca yedek olarak durur.)

| Aşama | İş | Bitti sayılır |
|---|---|---|
| **0 · Yayın denemesi** | `src/` iskeleti ve `npm run build`. Test kopyasına 3 dosyalı küçük bir sayfa (`index.html` + `app.js` + `vendor/gsap.min.js`) `publish_files` ile yayımlanır | Sayfa artifact'ta açılıyor ve GSAP çalışıyor → **çok dosyalı yayın** kullanılır. Çalışmıyorsa → **tek dosya** (`dist/single`) kullanılır. Karar `CLAUDE.md`'ye yazılır |
| **1 · İskelet ve gezinme** | Deste, adım türleri (boş içerikle), klavye ve dokunma, adres eki, konu haritası, not paneli, ayarlar, tema, sözlük | `FLOW`'daki bütün adımlar boş şablonlarla gezilebiliyor. Kısayollar çalışıyor. 1024×768, 1280×720, 1920×1080 ve 390px telefonda düzen bozulmuyor |
| **2 · Sahne motoru** | `scene`, `camera`, `packets`, `effects`, `timeline` (beat + geri sarma), büyüteç | SYN Flood saldırı adımı beat'leriyle oynuyor, geri sarılıyor, kamera ve efektler çalışıyor |
| **3 · 10.1 bölümü** | DoS/DDoS, SYN Flood, Spoofing: kavram, saldırı, önlem, olay, dene, kart. `flood.js` (Pixi ve yedek) | Üç konu baştan sona oynanıyor. Kartlar doğru. Flood 8.000 parçacıkta ≥ 45 kare/sn |
| **4 · 10.2 bölümü** | DNS, ARP, Password, Replay | Aynı |
| **5 · 10.3 ve kapanış** | Hijacking, Zero-Day, Memory/Buffer, final zinciri, matris, Radar etkinliği, quiz bağlantısı, final özet kartı | Bütün ders baştan sona oynanıyor |
| **6 · Açılış küresi** | `globe.js` ve 2D yedeği | Küre 60 kare/sn. WebGL kapalıyken 2D harita çıkıyor |
| **7 · Cilalama ve test** | Metin denetimleri, erişilebilirlik, performans, § 11'deki bütün testler | Kontrol listesi tamamen işaretli. Doğrulanamayan madde açıkça yazılmış |

Sıra önemli: **önce ders baştan sona çalışsın, sonra süslensin.** Aşama 6 zaman yetmezse atlanabilir; açılış o zaman 2D haritayla yapılır.

---

## 11. Kabul testleri

**Gezinme**
- [ ] Bütün ders yalnızca → tuşuyla baştan sona ilerletilebiliyor. Hiçbir adımda takılma yok.
- [ ] ← her adımda ve beat'te doğru geri dönüyor. Geri sarılan sahne beat'in başındaki duruma dönüyor (ARP tablosu, backlog yuvaları, göstergeler).
- [ ] PageDown ve PageUp (sunum kumandası) çalışıyor.
- [ ] Beat çizgisi sürüklenince sahne ileri geri oynuyor.
- [ ] Esc konu haritasını açıyor; her konuya tek tıkla gidiliyor.
- [ ] Sayfa yenilenince aynı adımda açılıyor.

**Süre**
- [ ] Not panelindeki hedef sürelerin toplamı 60 dakika (`V3_ICERIK.md` § 1).
- [ ] Bir saldırı ya da önlem adımının bütün beat'leri 1× hızda, beklemesiz oynatılınca 40 saniyeyi geçmiyor.

**Görevler ve kartlar**
- [ ] Toplam görev sayısı 31; her konuda 2–3, finalde 2.
- [ ] Her görev tek cümle ve § 1.3 sınırları içinde.
- [ ] Sıradaki görevin kontrolü kendiliğinden vurgulanıyor. "Nerede?" düğmesi hedefi gösteriyor; puan yok.
- [ ] Her konu yeni açılmış bir tarayıcıda, konuşmacı notuna bakmadan, 2 dakikadan kısa sürede tamamlanabiliyor (test eden kişi her görevi ilk okumada anlıyor).
- [ ] Tamamlandı kartında ad soyad, numara, tarih, saat, görevler ve kontrol sorusu görünüyor. Kart 1366×768'de ve 390×844 telefonda kaydırmadan tek ekrana sığıyor.
- [ ] Final özet kartı 11 satırı doğru gösteriyor.
- [ ] Ad girilmeden bütün sahneler ve görevler çalışıyor.

**Kaldırılanlar** (her biri için kaynakta `grep` ile arama sonucu sıfır)
- [ ] Öğretmen modu, PIN, `ogretmen`.
- [ ] Tamamlama kodu, `codeFor`, `PRE`.
- [ ] QR ve `qrcode`.
- [ ] Sunum modu, `present`.
- [ ] Parola kartları, `nist`, `pwcard`.
- [ ] Puan, `HINT_COST`, rozetler.

**Metin ve terimler**
- [ ] `npm run check:terms` ekranda görünen metinlerde sıfır sonuç veriyor. Aranan kalıplar (büyük-küçük harf duyarsız): `\bMFA\b`, `ağ geçid`, `çözümleyici`, `\bİSS\b`, `çerez`, `oltalama`, `\btuz`, `yığın` (yerine Stack), `olta`. Ayrıca `anahtar` geçen her satır **uyarı** olarak listelenir ama derlemeyi durdurmaz: “özel anahtar”, “gizli anahtar”, “sahibinin anahtarıyla” gibi kriptografik anahtarlar doğrudur; Switch ya da aç/kapa kontrolü anlamında kullanılmışsa düzeltilir.
- [ ] `npm run check:text` sıfır aşım veriyor.
- [ ] Tipografik tırnak ve kesme (“ ” ’) kullanılıyor.

**Animasyon ve performans**
- [ ] Flood 8.000 parçacıkta okul dizüstü sınıfı bir makinede ≥ 45 kare/sn (Chrome DevTools performans kaydıyla). Ölçüm bu sınıf bir makinede yapılamadıysa hangi makinede yapıldığı yazılır.
- [ ] WebGL kapatılınca (Chrome `--disable-webgl` ya da `about:flags`) flood Canvas2D'ye, küre 2D haritaya düşüyor; hata yok.
- [ ] Hareketi azalt açıkken kamera hareketi, glitch, shake ve flash yok; ders yine anlaşılır.
- [ ] Bütün ders iki kez baştan sona gezildikten sonra JS bellek kullanımı ilk geçişten %30'dan fazla artmıyor (sızıntı yok).
- [ ] Konsolda hata ve uyarı yok.

**Uyumluluk**
- [ ] Chrome, Edge ve Firefox'un güncel sürümleri; iOS Safari ve Android Chrome.
- [ ] 1024×768, 1280×720, 1366×768, 1920×1080 ve 390px genişlikte düzen bozulmuyor.
- [ ] Açık ve koyu temada bütün metinler okunuyor.

**Yayın**
- [ ] Test ve canlı adres açılıyor; `vendor/` ve `assets/` dosyaları 200 dönüyor, `_headers` uygulanıyor (DevTools → Network → Response Headers).
- [ ] CSP yüzünden konsolda engelleme hatası yok.
- [ ] Ders sabahı canlı adreste ders baştan sona bir kez gezildi.

**Güvenlik**
- [ ] Dış istek yok (DevTools Network'te yalnızca artifact'ın kendi dosyaları ve Google Fonts).
- [ ] Ad ve numara dışında hiçbir kişisel veri istenmiyor.
- [ ] Hiçbir metin gerçek bir saldırı aracı ya da komut tarifi içermiyor.

---

## 12. Yayın: Cloudflare Pages

v3 claude.ai artifact'ı olarak değil, **Cloudflare Pages**'te sabit bir site olarak yayımlanır. Alan adı satın alınmaz; Cloudflare'in verdiği ücretsiz `pages.dev` adresi kullanılır.

### 12.1 Adresler

| Ne | Adres | Ne zaman |
|---|---|---|
| **Canlı (öğrenci adresi)** | `https://sibersaldiriteknikleri.pages.dev` | Yalnızca kullanıcının açık onayıyla |
| **Test** | `https://test.sibersaldiriteknikleri.pages.dev` | Her aşamanın sonunda |
| Her yükleme | `https://<rastgele>.sibersaldiriteknikleri.pages.dev` | Kendiliğinden oluşur; geri dönüş için |

- Proje adı `sibersaldiriteknikleri` doluysa sırayla `siber-saldiri-teknikleri`, `bt3051-siber` denenir. Seçilen ad `CLAUDE.md`'ye yazılır ve adresler ona göre değişir.
- Ders günü öğrencilere yalnızca canlı adres verilir. claude.ai'deki v2 öğrenci bağlantısı v3 canlıya alınana kadar olduğu gibi kalır.

### 12.2 Kurulum (bir kez)

1. **Cloudflare hesabı:** Kullanıcı dash.cloudflare.com'da ücretsiz bir hesap açar. Ödeme bilgisi gerekmez.
2. **Wrangler'a giriş:** `v3/` içinde `npm i -D wrangler` (sürüm sabitlenir). Ardından `npx wrangler login` çalıştırılır. Tarayıcıda Cloudflare'in onay sayfası açılır ve **kullanıcı kendisi onaylar**. Token, parola ya da API anahtarı kodlama aracı tarafından girilmez veya dosyaya yazılmaz.
3. **Proje:**
   ```
   npx wrangler pages project create sibersaldiriteknikleri --production-branch=main
   ```
   GitHub bağlantısı gerekmez; yükleme doğrudan yapılır (Direct Upload).

### 12.3 Yayın komutları (`package.json` betikleri)

```json
"deploy:test": "npm run build && wrangler pages deploy dist/multi --project-name=sibersaldiriteknikleri --branch=test",
"deploy:prod": "npm run build && wrangler pages deploy dist/multi --project-name=sibersaldiriteknikleri --branch=main"
```

- `deploy:prod` yalnızca kullanıcı "canlıya al" dediğinde çalıştırılır.
- Her yayından sonra adres açılır ve şu kontroller yapılır: sayfa açılıyor, konsolda hata yok, `vendor/` dosyaları 200 dönüyor.

### 12.4 `dist/multi/_headers` ve `_redirects`

Build bu iki dosyayı da üretir:

```
# _headers
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/vendor/*
  Cache-Control: public, max-age=31536000, immutable
/index.html
  Cache-Control: no-cache
```

- **CSP:** Yukarıdaki CSP, § 2'deki kuralların (dış betik yok, dış veri yok) tarayıcı tarafından da uygulanmasını sağlar.
  - `style-src` içindeki `'unsafe-inline'` bilinçli: v2'den taşınan şablonlar `style="…"` özniteliği kullanıyor.
  - `script-src` içinde `unsafe-eval` **yok**. PixiJS 8 varsayılan olarak `new Function` kullandığı için `import 'pixi.js/unsafe-eval'` eklentisi yüklenir; böylece Pixi eval olmadan çalışır. Bu eklenti Aşama 3'te test adresinde doğrulanır.
  - Başka bir kütüphane daha gevşek bir kural gerektirirse dosya en dar biçimde gevşetilir ve nedeni yorum satırına yazılır.
- **Dosya adları:** JS ve CSS dosya adları hash'lidir (`app.[hash].js`), bu yüzden uzun süre önbelleğe alınabilir. `index.html` her açılışta yeniden kontrol edilir; yeni sürüm yayımlanınca öğrenciler eski sürümü görmez.
- **`_redirects`:** Gerekmiyor. Site tek sayfa ve adres ekleri (`#…`) sunucuya gitmez.

### 12.5 Gizlilik

- Cloudflare Web Analytics ve başka hiçbir analiz ya da izleme betiği **açılmaz**. Çerez kullanılmaz.
- Ad ve numara yalnızca öğrencinin tarayıcısında (localStorage) kalır, sunucuya hiçbir veri gönderilmez.
- Kapanış ekranının altına küçük bir satır eklenir: `Bu site ad ve numaranı yalnızca senin tarayıcında saklar; hiçbir yere göndermez.`

### 12.6 Geri dönüş

- Cloudflare Pages her yüklemeyi saklar. Canlıda sorun çıkarsa Cloudflare panelinde **Deployments** sekmesinden önceki yüklemeye tek tıkla dönülür (**Rollback**). Bu işlemi kullanıcı panelden yapar ya da kodlama aracı kullanıcının onayıyla wrangler üzerinden yapar.
- Ders sabahı son yayından sonra canlı adreste dersin baştan sona bir kez gezilmesi kabul testlerine eklenir (§ 11).

