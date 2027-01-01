# V3.4 · Açılış hızı

Kullanıcı şikâyeti: “Sitenin açılışı çok uzun sürüyor.” Bu dosya teşhisi, yapılacak düzeltmeleri ve kabul ölçütlerini verir. İçerik ve tasarım değişmez; yalnızca yükleme sırası ve dosya teslimi değişir.

## 1. Teşhis (ölçüldü)

Ölçüm: önceki `dist/multi` (app.NT2IRP6M.js), Chrome, ağ kısıtlı (1,5 Mbps, 150 ms gecikme), önbellek boş, sıkıştırmasız yerel sunucu.

| Süre | Ekranda ne var? | Sebep |
|---|---|---|
| 0–3,8 sn | Boş çerçeve: üst çubuk ve alt çubuk var, sahne bomboş | Hiçbir şey `app.js` inip çalışmadan çizilmiyor. Yüklenen dosya **küçültülmemiş geliştirme derlemesiydi** (523 KB; `npm run build` çıktısı 385 KB). |
| 3,8–8 sn | Başlık ve ad kutusu var, küre yok, sayaç yok | `three.module.min.js` (749 KB) ancak `app.js` çalıştıktan **sonra** indirilmeye başlıyor (şelale: sıralı, paralel değil). |
| ≈ 8 sn | Küre geliyor | |

Ek riskler:
- `<head>` içindeki Google Fonts CSS bağlantısı **render’ı bloke ediyor**. fonts.googleapis.com yavaşsa veya okul ağı engelliyorsa sayfa hiç çizilmeden bekler.
- Hiçbir yükleniyor göstergesi yok; kullanıcı boş çerçeveyi “site açılmıyor” diye algılıyor.
- `npm run dev` çıktısı da `dist/multi`’ye yazılıyor. Geliştirme derlemesi yanlışlıkla Cloudflare’e yüklenebiliyor (bu olmuş).
- `_headers`: `/vendor/*` bir yıl `immutable` önbellekleniyor ama vendor dosya adlarında hash yok. Kütüphane güncellenirse eski sürüm önbellekte kalır.

## 2. Yapılacaklar

### Öncelik 1

1. **Geliştirme çıktısını ayır.** `npm run dev` artık `dist/dev/`’e yazar ve oradan sunar; `dist/multi` ve `dist/single` yalnızca `npm run build` ile üretilir. `build.mjs` sonunda `dist/multi` toplam boyutunu ve “küçültüldü: evet” satırını yazar.
2. **Yazı tiplerini kendin sun.** Google Fonts bağlantılarını kaldır. `@fontsource/inter`, `@fontsource/space-grotesk`, `@fontsource/jetbrains-mono` paketlerinden yalnızca kullanılan ağırlıkların (Inter 400/500/600/700, Space Grotesk 500/600/700, JetBrains Mono 400/600) **latin ve latin-ext** woff2 dosyalarını `dist/multi/fonts/`’a kopyala. `@font-face` kuralları `font-display: swap` ile CSS’e. İlk ekranda kullanılan iki dosyayı (Inter 400, Space Grotesk 700) `<link rel="preload" as="font" type="font/woff2" crossorigin>` ile yükle. CSP: `font-src 'self'`, `style-src`’den googleapis çıkar. OFL lisans metni `vendor/LICENSE-fonts.txt`. `dist/single`’da yalnızca bu iki dosya `data:` olarak gömülür, diğerleri sistem yazı tipine düşer.
3. **Paralel indirme.** `<head>`’e:
   - `<link rel="modulepreload" href="app.[hash].js">`
   - `<link rel="modulepreload" href="vendor/three.[hash].js" fetchpriority="low">`
   - gsap betiğine `defer`.
   Böylece three, app.js ile aynı anda inmeye başlar.
4. **İlk çizim JS beklemesin.** `src/index.html` içinde `#stage`’e açılış ekranının statik HTML iskeleti yazılır: üst etiket, “Siber Saldırılar ve Saldırı Teknikleri” başlığı ve kürenin yerinde **CSS/SVG yer tutucu** (aynı boyutta, soluk noktalı daire, hafif nabız; `prefers-reduced-motion`’da durağan). Uygulama hazır olunca iskeleti kendi açılış adımıyla değiştirir; zıplama olmamalı (aynı yerleşim). Kullanıcı açılıştan farklı bir adımda kaldıysa (`last`) iskelet yine gösterilir ve app hazır olunca o adıma geçilir.
5. **Küre yer tutucudan yumuşak geçsin.** WebGL küre ilk karesini çizince yer tutucu 300 ms’de solar. three yüklenemezse veya WebGL yoksa yer tutucu kalır (hata yok).
6. **Vendor dosyalarına hash.** `vendor/pixi.[hash].min.js`, `vendor/three.[hash].js`, `vendor/gsap.[hash].min.js`; `index.html`, `globe.js` ve `flood-render.js` adresleri derlemede yazılır. `_headers` aynen kalır (artık güvenli).

### Öncelik 2

7. **Kod bölme.** esbuild `splitting: true`. Her bölümün (10.1, 10.2, 10.3, final) `scenes/` ve `labs/` dosyaları dinamik `import()` ile o bölüme girilince yüklenir; mevcut bölüm açıldıktan sonra boşta (`requestIdleCallback`) bir sonraki bölüm önceden indirilir. Konu haritasından uzak bir konuya atlanınca kısa bir “Yükleniyor…” satırı görünebilir (en çok 1 sn). Hedef: ilk yüklenen app parçası ≤ 160 KB küçültülmüş.
8. **Kürenin işi.** Küre kurulumu ilk çizimden sonra başlar (çift `requestAnimationFrame`). Ayarlarda görsel kalite “düşük” ise veya `navigator.hardwareConcurrency <= 4` ise nokta ve yay sayısı yarıya iner.

## 3. Kabul ölçütleri

Yeni test: `npm run test:load` (`scripts/load-test.mjs`). `dist/multi`’yi **gzip/brotli sıkıştırmalı** küçük bir Node sunucusuyla sunar (Cloudflare’i taklit eder), Chrome’u önbelleksiz ve kısıtlı ağla (1,6 Mbps, 150 ms) açar, üç kez ölçüp ortancayı yazar.

| Ölçüt | Hedef |
|---|---|
| İlk çizimde başlık görünür (FCP) | ≤ 1,5 sn |
| Ad kutusu kullanılabilir (açılış adımı hazır) | ≤ 3 sn |
| Küre görünür | ≤ 5 sn |
| fonts.googleapis.com / fonts.gstatic.com isteği | 0 |
| Açılışta aktarılan toplam (sıkıştırılmış) | ≤ 600 KB |
| Pixi açılışta yüklenmez | ✓ |
| İkinci açılış (önbellekli) ad kutusu hazır | ≤ 1 sn |

Ayrıca bütün mevcut testler (`smoke`, `test:scenes`, `test:labs`, `test:anlatim`, `test:photos`, `test:perf`, `test:globe`, `check:text`) yine geçmeli. `dist/single/index.html` internetsiz çift tıklamayla açılmaya devam etmeli.

## 4. Teslim

- ILERLEME.md’ye “v3.4 · Açılış hızı” bölümü: önce/sonra ölçüm tablosu (aynı test, aynı koşul).
- Bitince kullanıcıya: `npm run build` → `dist\multi` klasörünü Cloudflare’e sürükle (Bölüm 5, KURULUM.md). Canlıya yükleme kullanıcı tarafından yapılır.
- `bolum-10-siber-saldirilar/kaynak/` kopyası ve KURULUM.md güncellenmez; kullanıcı istediğinde ayrıca yapılır.
