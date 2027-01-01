# v3 ilerleme günlüğü

Sıra: Aşama 2 → 3 → 4 → 5 → 7 → 6 (kullanıcının 28 Kasım 2026 talimatı). Her aşamanın sonunda ne bittiği, test sonuçları ve yayın durumu buraya yazılır. Öğrenci bağlantısına ve canlıya yayımlanmaz; wrangler login gerektiren hiçbir şey yapılmaz.

## Genel not: test kopyasına yayın

- Bu oturumda claude.ai artifact yayın aracı (`files` ile yayın) **yok**. Claude belge aracı Test kopyası (v3) bağlantısını (`6VeJKpjPXn2kqDDB4GLJ51`) okuyamıyor ("access" reddi); bağlantı bir belge değil, HTML artifact'ı.
- Bu yüzden aşama yayınları bu oturumdan yapılamadı. Her aşamanın sonunda `v3/dist/multi/` yayına hazır bırakıldı. Yayımlamak için: `v3/dist/multi` kök, `index.html` sayfa, diğer dosyalar `files` ile (CLAUDE.md → Yayın yöntemi). Eski hash'li adlar `null` ile kaldırılır.
- Test bağlantısı (değişmedi): https://claude.ai/artifact/6VeJKpjPXn2kqDDB4GLJ51

## Kararlar (belirsiz yerler)

Her karar şartnameye en yakın makul seçimdir; dönüşte değiştirilebilir.

- **Sahne koordinatları 1280×720 (16:9).** Sahne her zaman 16:9 olduğu için v2'deki dar (telefon) yerleşimleri kaldırıldı; ikonlar 1,5 kat ölçekle çizilir. 1920×1080'de sahne etiketleri ≈ 28 px, telefonda küçük kalır (görevler HTML panelde olduğu için yapılabilir).
- **Paketler canvas'ta, düğümler SVG'de.** Anlatımda her paketin konumu GSAP ile tweenlenen `t` değeridir; geri sarınca paketler doğru yerde görünür. Sen dene'de aynı paketler `send()` ile Eng saatinde ilerler.
- **Geri sarma:** Bütün durum değişiklikleri `tl.set`/tween ile yapılır ve sahne her atlamadan sonra `paint()` ile durumdan yeniden çizilir (GSAP geri sarmada onUpdate çağırmadığı için sayaç ve daktilo da `paint()` üzerinden yazılır). Ses, glitch ve shake geçici `tl.call` olaylarıdır; atlamada ve geri sarmada çalmaz.
- **Kalıcı izler:** `hit` kırmızı hâlesi ve kelime hapları kalıcıdır; önlem beat'leri bunları `fx.heal()` ile (geri alınabilir) söndürür.
- **Saldırı → önlem:** Sahne nesnesi korunur; önlem adımına doğrudan gelinirse saldırı zaman çizgisi sessizce sona sarılır, önlem onun üstünde oynar.
- **Geçişler:** Konudan konuya 0,4 sn kayma; bölüm başlığına bölüm renginde perde; konu içinde 0,25 sn yumuşak geçiş; saldırı ↔ önlem arasında geçiş yok (aynı sahne).
- **Sen dene'de duraklat ve yavaş:** Alt bardaki Duraklat simülasyon saatini de durdurur; yavaş düğmesi Sen dene'de 0,25× (v2'deki ağır çekim), anlatımda 0,5× olur.
- **Duman testi:** Yer tutucu beat'ler 0,45 sn sürdüğü için test sabit 650 ms bekliyordu; gerçek beat'ler 3–5 sn sürdüğünden test artık beat bitişini (`#stagewrap[data-playing]`) bekliyor ve adres ekini yarışsız değiştiriyor. Uygulama davranışı değişmedi.

## Aşama 2 · Sahne motoru — bitti (28 Kasım 2026)

**Ne bitti**
- `core/engine.js` (tek Eng döngüsü, gizli sekmede durur), `stage/scene.js` (katmanlar z1 flood, z2 SVG + paket canvas'ı, z4 balon ve büyüteç), `stage/camera.js` (viewBox animasyonu, `{ to, zoom }`, en fazla 2,4×, birden çok düğüme sığdırma), `stage/packets.js` (Bézier paketleri, 7 noktalık iz, varışta oturma + düğüm titreşimi, engellenince sekme ve dağılma, en fazla 6 etiket), `stage/effects.js` (hit, shield, flash, shake, glitch, kelime hapı, sayaç, daktilo, heal), `stage/magnifier.js` (v2 büyüteci; beat büyüteci kendiliğinden açabiliyor), `stage/balloon.js` (düğüme iğnelenen balon + hafif karartma), `stage/timeline.js` (beat etiketleri, oynatma, geri sarma, sürükleme), `stage/icons.js` (v2 IC; Switch ve Router başlıkları).
- SYN Flood saldırı (4 beat) ve önlem (3 beat) sahneleri `scenes/syn.js`'te; SYN konusunun bütün metinleri `content/topics/02-syn-flood.js`'te.
- Alt barda beat çizgisi sürüklenebiliyor (bırakınca en yakın beat'e yaslanır) ve "🔍 Son paket" düğmesi var.

**Testler**
- `npm run check:text`: 0 aşım. `npm run check:terms`: 0 hata, 2 uyarı (ikisi de kriptografik “anahtar”: DNSSEC açıklaması ve SYN cookies notundaki “gizli bir anahtar”; kurala uygun).
- `npm run test:scenes` (yeni, 1280×720, hareket açık): syn-saldiri 4 beat 17,8 sn, syn-onlem 3 beat 12,5 sn (sınır 40 sn); kamera 4 farklı konumda; efektler çiziliyor; ← her beat'te sahneyi beat başındaki duruma döndürüyor (SVG sınıfları, metinler, opaklıklar, balon ve kamera karşılaştırıldı); beat çizgisi sürüklenince sona yaslanıyor; konsol temiz.
- `npm run smoke`: 5 boyutta (390×844, 1024×768, 1280×720, 1366×768, 1920×1080) 75 adım yalnızca → ile sırayla geziliyor, taşma yok; bütün kısayollar geçti; tek dosya çıktısı açılıyor; süre toplamı 60 dk; görev sayısı 31.

**Yayın:** Yapılamadı (yukarıdaki genel not). `v3/dist/multi` hazır: `index.html`, `app.MR2VYCD7.js`, `app.ENKW5Z6Z.css`, `vendor/gsap.min.js`. Test bağlantısı: https://claude.ai/artifact/6VeJKpjPXn2kqDDB4GLJ51 (Aşama 0 içeriğini gösteriyor).


## Aşama 3 · 10.1 bölümü — bitti (28 Kasım 2026)

**Ne bitti**
- DoS / DDoS, SYN Flood ve Spoofing konuları baştan sona: kavram (madde + geri sarılabilir kavram animasyonu), saldırı ve önlem sahneleri, gerçek olay kartları (sayı sayarak yükselir + küçük animasyon), Sen dene ve Tamamlandı kartı. Bütün metinler `V3_ICERIK.md`'den.
- `stage/flood.js` + `stage/flood-render.js`: PixiJS 8 ParticleContainer (tek doku, tint) ve aynı API'li Canvas2D yedeği (en fazla 1.200 parçacık). Pixi ilk ihtiyaçta `vendor/pixi.min.js` ve eval kullanmayan eklentisi `vendor/pixi-unsafe-eval.min.js` ile yüklenir. `core/perf.js`: 2 sn boyunca 45 kare/sn altı → parçacık sayısı yarıya (en fazla iki kez); Ayarlar'daki Görsel kalite seçeneğine bağlı.
- Sen dene çerçevesi: `ui/tasks.js` (sırayla açılan görevler, hedef kontrolde 1,6 sn nabız, ücretsiz "Nerede?", ✓ çizgi animasyonu ve ses, görev bitince içerikteki ilgili beat balonu), `ui/quiz.js` (3 seçenek, yanlışta doğru seçenek gösterilir, ilk deneme kaydı), `ui/controls.js` (düğme, aç/kapa, segment, kaydırıcı; "Ayarlar" açılır kutusu), `labs/runtime.js`. Laboratuvarlar: `labs/amp.js`, `labs/syn.js`, `labs/mail.js` (HTML gelen kutusu, 4 e-posta).
- Tamamlandı kartı artık her görevin kendi metnini ✓ / "yapılmadı" ile gösteriyor.

**Kararlar**
- Flood anlatım modunda sürekli akar; hangi akışın açık olduğu ve hızı zaman çizgisindeki sahne durumundan gelir. Geri sarınca akış o beat'in durumuna döner (ör. SYN saldırısında 2. beat'ten önce akış yok). Parçacık konumları gerçek zamanla ilerler; şartnamedeki "x = f(t, i, tohum)" yerine bu seçildi, çünkü beat bittiğinde akışın donması derste yanlış görünürdü.
- Sen dene metinleri: görev tamamlanınca çıkan balon için yeni metin yazılmadı; her görev içerikteki ilgili saldırı/önlem beat balonunu kullanır (ör. SYN t1 → saldırı b4). Sahne üstündeki kısa durum kelimeleri (“Bağlanamadı”, “Hat doldu”) içerik dosyasında `lab.words` altında. "Nerede?" altındaki tek satırlık açıklamalar içerikte yoktu; her görev için kısa bir satır yazıldı (`where`).
- Spoofing t1 görevinde basılacak öğe kalın değildi (`mavi bağlantıya`); metin aynen korunup bu iki kelime kalın yapıldı (§ 1.3 kuralı).
- Spoofing Sen dene sahnesi SVG değil HTML gelen kutusu; telefonda sahne 16:9'dan uzar (dokunma hedefleri ≥ 44 px kalsın diye). `p=reject` kontrolü diğer konularla tutarlı olsun diye sağ paneldedir.
- SYN Sen dene'de t3 başlayınca sahne 0,5× yavaşlar ve kısa bir not çıkar (“Sahne 0,5× yavaşladı.”).
- Sen dene paneli, görevler bitince kontrolleri toplar (“Kontrolleri göster” ile geri açılır); böylece kontrol sorusu ve “Kartını göster →” 1280×720'de kaydırmadan sığar.
- Kavram animasyonlarındaki etiketler (çubuk adları, kutular) içerik dosyasında `concept.labels`; sahne düğüm adları (ör. "Web sunucusu") çizimin parçası olarak `scenes/` dosyalarında.

**Testler**
- `npm run check:text`: 0 aşım. `npm run check:terms`: 0 hata, 3 uyarı (hepsi kriptografik “anahtar”).
- `npm run test:scenes` (dos, syn, spoof kavram/saldırı/önlem): her adımın bütün beat'leri 1× hızda 3,9–17,8 sn (sınır 40 sn); ← ile her beat'te geri sarılan sahne beat başındaki duruma dönüyor; beat çizgisi sürüklenince sona yaslanıyor; konsol temiz.
- `npm run test:labs` (yeni tarayıcı bağlamı, ad girilmeden): DoS 7 sn, SYN 9–10 sn, Spoofing 1 sn'de üç görev de yalnızca görev metnindeki kontrolle tamamlandı; hedef vurgusu her görevde var; kontrol sorusu çıktı; kartta 3/3 ✓ ve “İlk denemede doğru”, ad yerinde “Senin adın burada görünecek”; konsol temiz.
- `npm run test:perf`: Pixi 7.960 parçacıkta 160 kare/sn; `--disable-webgl` ile Canvas2D yedeğine düşüyor (1.189 parçacık), hata yok. **Ölçüm okul dizüstüsünde değil**, bu makinede yapıldı: Intel Core i5-14400F, 32 GB, AMD Radeon RX 7800 XT (başsız Chrome, ANGLE/D3D11). Entegre ekran kartlı bir dizüstünde ölçülmedi.
- `npm run smoke`: ilk koşuda 1024–1920'de olay kartlarında 12 px ve Spoofing gelen kutusunda 30 px taşma bulundu; düzeltildi, ikinci koşuda hepsi geçti (5 boyut, 75 adım, bütün kısayollar, tek dosya çıktısı).

**Yayın:** Yapılamadı (genel not). Yayına hazır: `v3/dist/multi/index.html`, `app.4MHNJCJ4.js`, `app.TCBOQCZO.css`, `vendor/gsap.min.js`, `vendor/pixi.min.js`, `vendor/pixi-unsafe-eval.min.js` (Pixi bu aşamada eklendi). Test bağlantısı: https://claude.ai/artifact/6VeJKpjPXn2kqDDB4GLJ51

## Aşama 4 · 10.2 bölümü — bitti (28 Kasım 2026)

**Ne bitti**
- DNS, ARP Poisoning, Password ve Replay konuları baştan sona: kavram animasyonları (`scenes/concepts-102.js`: çözümleme zinciri ve önbellek, ARP sorusu, Hash kutusu ve dört yöntem kartı, kayıt cihazı), saldırı/önlem sahneleri (`scenes/dns.js`, `arp.js`, `hash.js`, `replay.js`), olay kartı animasyonları (`scenes/minis-102.js`), laboratuvarlar (`labs/dns.js`, `arp.js`, `hash.js`, `replay.js`) ve kartlar. Metinler `V3_ICERIK.md`'den.
- Password tablosu örnek kullanıcılardır; MD5 değerleri gerçek (örnek parolaların), bcrypt satırları biçim örneğidir. Öğrenciden parola istenmez.

**Bulunan ve düzeltilen hata (motor)**
- Bir beat bitince anlatım balonu kayboluyordu (son beat hariç): bir sonraki beat'in “balonu gizle” ayarı tam bitiş anındaydı. Her beat'in içeriği artık bitiş işaretinden 2 ms sonra başlıyor. Bu düzeltme hareketi azalt modunda bir sonraki beat'in durumunun (ör. flood) erken görünmesini de önledi. Sahne testine “her beat'in sonunda balon görünüyor” kontrolü eklendi.
- Önlem adımının başına geri sarılınca saldırının son balon numarası önlemin listesinde yanlış metne denk geliyordu; adım başında balon artık temizleniyor.

**Kararlar**
- DNS kontrol sorusunun geri bildirimi iki cümleydi; § 1.3 tek cümle istediği için noktalı virgülle birleştirildi (metin kısaltılmadı). Replay geri bildirimi de aynı şekilde.
- DNS Sen dene'de “Yarışı başlat” en fazla 6 deneme yapar; korumalar kapalıysa en geç 3. denemede tutar (derste beklemeyi kısaltmak için). Rastgele port açıkken tutmaz.
- Password “Salt + bcrypt” saldırısı sözlüğün ilk 3 kelimesini dener (yavaş Hash'i göstermek için); 123456 yine kırılır.
- Sen dene'de site bir önlemi kendi oynattığında kısa bir not çıkar (“Önbellek temizlendi; site bir deneme yapıyor.”, “Site bir giriş ve bir tekrar oynatıyor.”). Bu notlar içerikte yoktu; V3_SPEC § 5'teki örneğe göre yazıldı.

**Testler**
- `npm run test:scenes` (bütün anlatım adımları, 10.1 ve 10.2): 112 kontrolün hepsi geçti. 10.2 adımlarında bütün beat'ler 1× hızda 4,1–16,1 sn; ← her beat'te sahneyi geri getiriyor; beat çizgisi sürüklenince sona yaslanıyor; her beat sonunda balon görünüyor; konsol temiz.
- `npm run test:labs` (7 laboratuvar, yeni tarayıcı bağlamı, ad girilmeden): hepsi geçti; her görev yalnızca görev metnindeki kontrolle tamamlandı, kartlarda 3/3 ✓ ve “İlk denemede doğru”.
- `npm run smoke`: 5 boyutta 75 adım, kısayollar, tek dosya çıktısı — hepsi geçti.
- `npm run check:text`: 0 aşım. `npm run check:terms`: 0 hata (Aşama 5 içeriğindeki bir kod kimliği `mfa` → `ikinci` yapıldı), uyarıların hepsi kriptografik “anahtar”.

**Yayın:** Yapılamadı (genel not). Bu aşamanın derlemesi `v3/dist/multi` içindeydi; Aşama 5 derlemesi onun üzerine yazıldı. Test bağlantısı: https://claude.ai/artifact/6VeJKpjPXn2kqDDB4GLJ51

## Aşama 5 · 10.3 ve kapanış — bitti (28 Kasım 2026)

**Ne bitti**
- Hijacking, Zero-Day ve Memory / Buffer konuları baştan sona (`scenes/cookie.js`, `patch.js`, `stack.js`; `scenes/concepts-103.js`; `scenes/minis-103.js`; `labs/cookie.js`, `patch.js`, `stack.js`).
- Final · saldırı zinciri: beş halka, savunmalar, kayıplar (`scenes/chain.js`); anlatımda 4 hazır senaryo beat olarak oynar ve geri sarılır; Sen dene'de en fazla 3 savunma kartı seçilip “Zinciri oynat” ile oynatılır (`labs/chain.js`). 2. halka (parola) kesilince saldırgan 3. halkaya (Cookie) sapar; DAI hiçbir halkayı kesmez.
- Kapanış tablosu (Aşama 1'den), Cloudflare Radar etkinliği (büyük bağlantı, 3 adım, SS-1.1–1.3, alt not, 7:00 geri sayım; Boşluk başlatır/durdurur, bitince yumuşak ses), quiz ekranı (§ 12.5 gizlilik satırı eklendi) ve final özet kartı.
- Konu dışı adımların konuşmacı notları (açılış, gündem, bölüm özetleri, Radar, tablo, quiz) `content/flow.js`'e eklendi. Bütün 31 görevin metni yazılı.

**Bulunan ve düzeltilen hatalar**
- Zero-Day sahnesinde durum alanının adı `delay` idi; GSAP bunu “gecikme” sayıp beat'i 90 sn uzatıyordu. Alan `post` olarak değiştirildi.
- Memory girdi satırı kontrol listesinde olmadığı için tıklamada konsol hatası çıkıyordu; kontrol bileşeni tanımadığı öğeleri artık yok sayıyor.
- Zero-Day Sen dene'de solucan 180. güne kadar yalnızca 28 bilgisayar düşürebiliyordu (görev tamamlanamıyordu); yayılma hızı düzeltildi.
- Test sonrası ekran görüntüsü incelemesinde: bellek kulesinde canary kapalıyken baytlar bir sıra yukarı kayıyordu; final zincirinde savunma hapları boş metin genişliğiyle çiziliyordu. İkisi düzeltildi, Aşama 7 derlemesinde yeniden test edildi.

**Kararlar**
- Final t2 görevinde basılacak öğe kalın değildi; metin aynen korunup “savunmayı” kalın yapıldı. Zero-Day ve final görev sayıları içerikteki gibi 2'şer (toplam 31).
- Final zincirinin kuralları içerikte (`final-chain.js` → `defenses[].cuts`), mantık sahnede (`breakAt`). Kod kimliği `mfa` yasak terim denetimine takıldığı için `ikinci` yapıldı (ekranda “Multi-Factor Authentication” yazar).
- Memory Sen dene'de öğrencinin yazdığı ad yalnızca sahnedeki kutulara yazılır, saklanmaz. Hazır saldırı girdisi düğmesi yok (içerikteki gibi).
- Zero-Day Sen dene'de bir karara basınca simülasyon baştan başlar ve 180. güne ~4 sn'de hızlı oynar.

**Testler** (bu aşamanın derlemesiyle)
- `npm run test:scenes`: bütün anlatım adımları (kavram, saldırı, önlem, final) — 160 kontrolün hepsi geçti. En uzun adım Zero-Day saldırısı 12,8 sn (sınır 40 sn).
- `npm run test:labs`: 11 Sen dene adımının hepsi yeni bir tarayıcı bağlamında, ad girilmeden tamamlandı (75 kontrol); her konunun kartında görevler ✓ ve “İlk denemede doğru”.
- `npm run smoke`: 5 boyutta 75 adım, kısayollar, tek dosya çıktısı — hepsi geçti. `npm run test:perf`: geçti (Aşama 3'teki makine).
- `npm run check:text`: 0 aşım. `npm run check:terms`: 0 hata, 7 uyarı (hepsi kriptografik “anahtar”: DNSSEC, DKIM, SYN cookies notları).

**Yayın:** Yapılamadı (genel not). Test bağlantısı: https://claude.ai/artifact/6VeJKpjPXn2kqDDB4GLJ51

## Aşama 7 · Cilalama ve test — bitti (28 Kasım 2026)

**Ne yapıldı**
- `npm run build` artık `dist/multi/_headers` dosyasını da üretiyor (§ 12.4; CSP'de `unsafe-eval` yok). `_redirects` gerekmediği için üretilmiyor.
- **CSP hatası bulundu ve düzeltildi:** Pixi 8'in tarayıcı paketindeki eval'siz eklenti, parçacık güncelleme yamasını Pixi'nin kullandığı `PIXI.ParticleBuffer` yerine kendi içindeki kopya sınıfa uyguluyordu; CSP başlığıyla sunulunca flood'lu her sahnede yüzlerce EvalError çıkıyordu. Yama `stage/flood-render.js`'te doğru sınıfa uygulanıyor; CSP'li sunumda engelleme sıfır.
- Kontrast: açık temada saldırı rengi açık kırmızı zeminde 4,31:1 idi; zemin `#FDF2EF` yapıldı (4,68:1). Diğer bütün metin çiftleri iki temada da WCAG AA, beyaz yazılı haplar 5,95:1 ve üzeri.
- Yeni denetim betiği `npm run audit` (kaldırılanlar, tipografik kesme, kart sığması, final özet kartı, CSP'li sunum, dış istek, bellek, koyu tema, Edge). Password sahnesinde tahmin sayacı kelime makarasıyla çakışıyordu; düzeltildi (Aşama 6 derlemesine girdi).

**§ 11 kontrol listesi**
- Gezinme
  - [x] Bütün ders yalnızca → ile baştan sona (smoke: 5 boyutta 75 adım, sıra doğru, taşma yok).
  - [x] ← her adımda ve beat'te doğru dönüyor; geri sarılan sahne beat başındaki duruma dönüyor (scene-test: 31 anlatım adımının her beat'inde SVG sınıfları, metinler, opaklıklar, balon ve kamera karşılaştırıldı — Backlog yuvaları, ARP tablosu, göstergeler dahil).
  - [x] PageDown ve PageUp (smoke).
  - [x] Beat çizgisi sürüklenince sahne ileri geri oynuyor, bırakınca beat'e yaslanıyor (scene-test).
  - [x] Esc konu haritası; konuya tek tıkla gidiliyor (smoke).
  - [x] Sayfa yenilenince aynı adımda açılıyor (smoke).
- Süre
  - [x] Hedef sürelerin toplamı 60 dk (smoke).
  - [x] Bir saldırı/önlem adımının bütün beat'leri 1× hızda ≤ 40 sn (en uzun SYN saldırısı 17,8 sn).
- Görevler ve kartlar
  - [x] Toplam 31 görev; her konuda 2–3, finalde 2 (smoke).
  - [x] Her görev tek cümle ve § 1.3 sınırlarında (`check:text` 0 aşım).
  - [x] Sıradaki görevin kontrolü kendiliğinden nabız atıyor (lab-test her görevde vurguyu kontrol etti); “Nerede?” düğmesi var, puan yok. “Nerede?” tıklaması otomatik testte denenmedi.
  - [~] Her konu yeni tarayıcıda 2 dk'dan kısa tamamlanıyor: otomatik testte her konu 1–10 sn'de bitti. “Test eden kişi her görevi ilk okumada anlıyor” maddesi insanla doğrulanmadı.
  - [x] Tamamlandı kartı 1366×768'de ve 390×844'te kaydırmadan sığıyor (ad girilmiş ve girilmemiş hâl; audit).
  - [x] Final özet kartı 11 satır, “… / 11 tamamlandı” (audit).
  - [x] Ad girilmeden bütün sahneler ve görevler çalışıyor (lab-test ad girmeden yaptı).
- Kaldırılanlar: [x] öğretmen modu, PIN, tamamlama kodu, QR, sunum modu, parola kartları, puan/rozet — kaynakta 0 sonuç (audit).
- Metin ve terimler: [x] `check:terms` 0 hata (7 uyarı, hepsi kriptografik “anahtar”); [x] `check:text` 0 aşım; [x] içerikte düz kesmeli ek yok (audit).
- Animasyon ve performans
  - [~] Flood ~8.000 parçacıkta 160 kare/sn — **okul dizüstüsünde değil**, i5-14400F + RX 7800 XT masaüstünde ölçüldü.
  - [x] WebGL kapalıyken flood Canvas2D'ye düşüyor, hata yok (perf-test). Kürenin 2D'ye düşmesi Aşama 6'da.
  - [~] Hareketi azalt: bütün ders hareketi azaltılmış modda hatasız geziliyor (smoke); kamera, glitch, shake ve flash kodda kapalı. “Ders yine anlaşılır” maddesi insanla doğrulanmadı.
  - [x] Bellek: üç tam geçişte JS heap 5,0 → 5,4 → 5,6 MB (%14 artış, sınır %30).
  - [x] Konsolda hata ve uyarı yok (bütün testlerde).
- Uyumluluk
  - [~] Chrome (bütün testler) ve Edge (bütün ders, audit) geçti. **Firefox, iOS Safari ve Android Chrome denenmedi** (bu makinede yok); telefon yalnızca Chrome öykünmesiyle (390×844, dokunmatik) test edildi.
  - [x] 1024×768, 1280×720, 1366×768, 1920×1080 ve 390 px'te düzen bozulmuyor (smoke).
  - [~] Açık ve koyu temada metinler: kontrast hesapla doğrulandı (AA), koyu temada bütün ders hatasız gezildi ve örnek ekran görüntüleri incelendi; her adım tek tek insan gözüyle bakılmadı.
- Yayın
  - [ ] Test ve canlı Cloudflare adresi: yapılmadı (wrangler login gerektiriyor; talimat gereği dokunulmadı). `_headers` üretiliyor.
  - [x] CSP yüzünden engelleme yok: yerel sunucuda `_headers`'taki CSP ile bütün ders üç kez gezildi, 0 engelleme.
  - [ ] Ders sabahı canlı adreste gezinti: ders günü yapılacak.
- Güvenlik
  - [x] Dış istek yok; yalnızca kendi dosyaları ve Google Fonts (audit).
  - [x] Ad ve numara dışında kişisel veri istenmiyor. (Memory Sen dene'deki girdi kutusu yalnızca sahnedeki kutulara yazılır, saklanmaz.)
  - [x] Saldırı aracı adı ya da komut tarifi yok; yalnızca savunma tarafında `arp -a` gösteriliyor (içerik gözden geçirildi).

**Testler** (bu aşamanın derlemesiyle): scene-test 160/160, lab-test 75/75 (11 laboratuvar), smoke 29/29, perf 4/4, audit hepsi geçti, `check:text` 0 aşım, `check:terms` 0 hata.

**Yayın:** Yapılamadı (genel not). Test bağlantısı: https://claude.ai/artifact/6VeJKpjPXn2kqDDB4GLJ51

## Aşama 6 · Açılış küresi — bitti (28 Kasım 2026)

**Ne bitti**
- `stage/globe.js`: three.js nokta bulutu küre (9.948 kara noktası), 40 Botnet noktasından Avrupa'daki tek hedefe (Frankfurt civarı) kavisli yaylar, yaylar boyunca akan parçacıklar, hedefte büyüyen halka; küre 0,05 rad/sn döner. Renkler tema değişkenlerinden. three yalnızca açılışta `import()` ile yüklenir, açılıştan çıkınca bütün geometri, malzeme ve WebGL bağlamı temizlenir.
- `stage/globe-land.js`: kodun içine gömülü kara maskesi. **Karar:** Natural Earth verisi indirilemediği (dış veri yok kuralı) için şartnamedeki 360×180 maske yerine 72×36 (5°) hücrelik, kıta aralıklarıyla elle yazılmış yaklaşık bir maske kullanıldı; noktalar bu maskeden enleme göre seyreltilerek üretilir. Kıtalar tanınır ama kıyılar kabadır; istenirse sonra gerçek maskeyle değiştirilebilir (aynı `isLand` arayüzü).
- 2D yedek: WebGL yoksa, Görsel kalite “Düşük”se (ya da otomatik kalite iki kez düştüyse) veya hareketi azalt açıksa aynı sahne SVG eşdörtgen haritada (aynı maske, yaylar, halka) oynar. Tek dosya yedeğinde `vendor/` olmadığı için küre doğrudan 2D haritayla oynar.
- Beat'ler: 1) küre ve yaylar, 2) sayaç 0'dan 18,2 milyona sayar, 3) küre küçülüp sola kayar, üç alt bölüm sağdan gelir.

**Testler**
- `npm run test:globe` (CSP başlığıyla): WebGL açıkken three.js küresi 9.948 nokta, 160 kare/sn (başsız Chrome'un üst sınırı; aynı masaüstü makine); WebGL kapalıyken ve hareketi azalt açıkken 2D harita (1.706 nokta); 3. beat'te küre kenara kayıyor; açılıştan çıkınca küre temizleniyor; konsol temiz.
- Son derlemeyle tam tur: scene-test 160/160, lab-test 75/75, perf 4/4, audit hepsi (CSP 0 engelleme, bellek %14, koyu tema, Edge), `check:text` 0 aşım, `check:terms` 0 hata. Duman testi tek dosya çıktısında bir 404 buldu (tek dosya küre için `vendor/three.module.min.js` istiyordu); düzeltildi, duman testi ve küre testi yeniden çalıştırıldı, hepsi geçti. (Bu son düzeltme yalnızca tek dosya çıktısını etkiler.)

**Yayın:** Yapılamadı (genel not).

## Son durum ve yayımlanacak dosyalar

- Bütün aşamalar (2, 3, 4, 5, 7, 6) bitti. Ders baştan sona çalışıyor; 10 konu ve final içerikle dolu, 31 görev, 11 kart.
- Test kopyasına (v3) yayımlamak için `v3/dist/multi` kök, `index.html` sayfa; `files` ile: `app.TT677QDG.js`, `app.V4BVAFML.css`, `vendor/gsap.min.js`, `vendor/pixi.min.js`, `vendor/pixi-unsafe-eval.min.js`, `vendor/three.module.min.js` (lisans dosyaları isteğe bağlı). Aşama 0'dan kalan eski hash'li adlar (`app.KSPIR7IA.js`, `app.KSV45THJ.css`) `null` ile kaldırılır. `_headers` yalnızca Cloudflare Pages içindir.
- Cloudflare Pages geçişi (§ 12) dönüşte yapılacak: `wrangler` kurulmadı, `deploy:test`/`deploy:prod` betikleri eklenmedi.
- İnsanla doğrulanması gerekenler: görevlerin ilk okumada anlaşılması, hareketi azalt modunda dersin anlaşılırlığı, okul dizüstüsünde 45 kare/sn, Firefox / iOS Safari / Android Chrome, gerçek projektörde okunabilirlik.
- Komutlar (v3 klasöründe): `npm run build`, `npm run smoke`, `npm run test:scenes`, `npm run test:labs`, `npm run test:perf`, `npm run test:globe`, `npm run audit`, `npm run check:text`, `npm run check:terms`.

## v3.1 · Konu anlatımını güçlendirme (V3_1_ANLATIM.md) — 28 Kasım 2026

**Ne değişti**
- **Yeni “Nedir?” adımı (`-tanim`):** Her konunun ilk adımı. Soru başlığı, en fazla 2 cümlelik tanım, 2×2 bilgi kartı (Sonuç kartı saldırı, Kullandığı zayıflık kartı kavram renginde) ve sağ üstte konunun sahne ikonu. Beat 1: soru ve tanım; beat 2: dört kart sırayla. Adım sayısı 75 → 85. Konu haritası ve 1–9, 0 kısayolları artık konunun `-tanim` adımına gider. (`deck/step-types/define.js`)
- **Kavram adımı:** Başlığın altında giriş cümlesi (`lead`), en fazla 4 madde. 4. madde için animasyonda yeni bir şey yok; son beat'in durumu korunur.
- **Saldırı ve önlem: kalıcı “Ne oluyor?” paneli** (`deck/step-types/scene-step.js`): Sahne %64, panel solda %36. Üst satır (“Saldırı nasıl işler?” / “Nasıl önlenir?”), başlık, renkli kenarlıklı amaç satırı, beat'lerle biriken numaralı adımlar (aktif madde vurgulu, öncekiler %60 opak, sonrakiler görünmez) ve önlemin son beat'inde yeşil “Neden işe yarar?” kutusu. Liste sahne durumundan (`st.beat`) çizildiği için ← ile geri sarınca liste de geri döner. Panel kaydırılmaz; sığmazsa satır aralığı, sonra yazı küçülür (en fazla %20). Telefonda panel sahnenin altında.
- **Balon kalktı** (yalnızca saldırı ve önlem anlatımında): sahnede aktif adımın numarası, o beat'in kamerasının gittiği düğümün yanında küçük bir dairede görünür. Kamera bütün sahnedeyse (düğüm yoksa) numara çıkmaz. Düğüm vurgusu, kelime hapları ve kamera aynen kaldı. Final zinciri ve Sen dene balonları değişmedi.
- **Üst başlık etiketleri:** Nedir? · Normalde nasıl çalışır? · Saldırı nasıl işler? · Nasıl önlenir? · Gerçekte ne oldu? · Sen dene.
- **Metinler:** § 2'deki bütün yeni metinler (tanım, kartlar, giriş, 4 madde, saldırı başlığı ve amacı, panel adımları, önlem amacı, “Neden işe yarar?”) `scripts/apply-anlatim.mjs` ile dosyadan **aynen** alınıp 10 konu dosyasına işlendi (beat sayıları birebir tuttu). Maddelerdeki terimler (Botnet, Backlog, DNS Resolver, TXID, Hash, Salt, Stack, Cookie…) ilk geçişte tıklanabilir. Tanım adımı konuşmacı notu § 4'teki gibi.
- `check:text` § 1.5'in yeni sınırlarına göre güncellendi (tanım ≤ 2 cümle/45 kelime, kart ≤ 12, giriş ≤ 16, ≤ 4 madde × 22, amaç ≤ 16, panel adımı ≤ 2 cümle/40, “Neden işe yarar?” ≤ 25).

**Kararlar**
- Sen dene görev balonları yeni (uzun) panel metinlerini göstermeye devam ediyor ve en fazla 2 satırda kesiliyor (§ 1.6'daki ilk seçenek); ayrı `done` metni yazılmadı. **v3.2'de değişti:** balonlar artık kısa `done` metnini kesmeden gösteriyor (aşağıda).
- Süre: konu süreleri değişmediği için not panelindeki konu hedefleri aynı; ders toplamı 60 dk. § 3'teki adım içi bölüşüm bilgi amaçlı, ekrana ayrı süre eklenmedi.
- Sen dene panelinin üstüne “· Sen dene” etiketi eklendi; Hijacking'de panel 1280×720'de 14 px taşınca panel aralıkları biraz daraltıldı.

**V3_1_ANLATIM.md § 5 kabul testleri** (`npm run test:anlatim`, yeni; ve mevcut testler)
- [x] Her konu `-tanim` adımıyla başlıyor; soru, tanım ve 4 kart görünüyor, adım taşmıyor (10 konu, 1280×720).
- [x] Saldırı ve önlem adımlarında panelde amaç satırı ve beat'lerle biriken numaralı adımlar var; ← ile geri sarınca liste de geri dönüyor (20 adımın hepsi; ayrıca scene-test her beat'te panel listesini geri sarma karşılaştırmasına kattı).
- [x] Önlem adımının son beat'inde “Neden işe yarar?” kutusu çıkıyor (10 önlem adımı).
- [x] Anlatım modunda sahnede balon yok; aktif adımın numarası sahnede ilgili düğümün yanında görünüyor (SYN saldırısı 2. beat'te “2”, sunucunun yanında). Kameranın bütün sahnede olduğu beat'lerde numara çıkmıyor (düğüm yok).
- [x] 1280×720 ve 1920×1080'de panel kaydırmadan sığıyor (20 adımın hepsi, en uzunları dahil: DoS ve ARP saldırısı 5 adım, Spoofing ve Memory önlemi 4 adım + kutu); 1920×1080'de panel yazısı ≥ 22 px. 390 px telefonda panel sahnenin altında.
- [x] `check:text` yeni sınırlarla 0 aşım; `check:terms` 0 hata (8 uyarı, hepsi kriptografik “anahtar”).
- [x] Bütün ders → ile baştan sona geziliyor: 85 adım, 5 boyutta sıra doğru ve taşma yok; süre toplamı 60 dk; görev sayısı 31 (smoke).

**Diğer testler:** scene-test 160/160, lab-test 75/75 (11 Sen dene, yeni tarayıcı, ad girilmeden), audit hepsi geçti (CSP 0 engelleme, dış istek yok, bellek, koyu tema, Edge). İlk turda iki sorun çıktı ve düzeltildi: Hijacking Sen dene paneli 1280×720'de 14 px taştı (aralıklar daraltıldı) ve scene-test betiğimde bir tırnak hatası vardı.

**Doğrulanmadı:** Yeni metinlerin derste anlaşılırlığı ve projektörde okunabilirliği insanla denenmedi. Yayın yine yapılamadı (bu oturumda artifact aracı yok); yerel önizleme: `v3` klasöründe `npm run dev` → http://localhost:5173.

## v3.2 · Kesik balon metinleri ve metin taşmaları (V3_2_DUZELTME.md) — 28 Kasım 2026

**Ne değişti**
- **Kısa `done` metinleri:** 31 görevin hepsine dosyadaki `done` metni **aynen** eklendi (tablodan betikle alındı, 31/31 birebir ve aynı sırada doğrulandı). Sen dene balonu artık yalnızca bunu gösteriyor; görevlerdeki eski `say` alanları kaldırıldı.
- **Kesme yok:** `.step--lab .balloon` üzerindeki `line-clamp` kuralı silindi; balonda sabit yükseklik ya da ellipsis yok. Yer yoksa balon sahnenin altında ortalanmış, daha geniş bir şerit olur.
- **Yerleşim** (`stage/balloon.js`): balon sahnedeki görünür metinleri, düğümleri, haplar ve tablo satırlarını engel sayar; iğnelendiği düğümün sağı, solu, üstü ve altı sırayla (her yönde kaydırarak) denenir. Boş yer yoksa alt şerit; o da doluysa sahnede düğüme en yakın boş yer; hiçbiri yoksa en az örten yer. Sahne değişip balon bir metnin üstünde kalırsa 0,3 sn'de bir yeniden yerleşir. Paket katmanında (canvas) yükselen kelime hapları da engel sayılır.
- **Süre:** Balon 4 sn görünür, bir sonraki balonla değişir, tıklanınca kapanır (gelen kutusu bildirimi de öyle).
- **Numara rozeti** (saldırı/önlem paneli): rozet artık bir metnin üstüne gelirse düğümün diğer köşelerine geçer (Password b4'te "18 saat"in üstündeydi).
- **SYN t2:** 3. görevin "Sahne 0,5× yavaşladı" bildirimi 2. görevin sonuç balonunu eziyordu; artık sonuç balonu bittikten sonra çıkıyor.

**Site geneli tarama ve bulunan sorunlar**
- Yeni `scripts/text-scan.mjs` + `scripts/text-audit.mjs`, `npm run audit`'in 8. bölümü oldu. 85 adımın her beat'i, konu haritası ve konuşmacı notları 1280×720, 1366×768, 1920×1080 ve 390×844'te taranır. Aranan: `text-overflow: ellipsis`, “…” ile biten metin, `line-clamp`, `overflow: hidden` öğede `scrollHeight/scrollWidth` taşması, kırpan bir atanın (ya da pencerenin) dışında kalan satır (yarım satır dahil), HTML metninin başka bir metnin ya da sahne SVG metninin üstüne binmesi, sahnenin kendi SVG metinlerinin birbirine binmesi ve balonun sahne öğelerinin üstünde olması. Taramadan önce bir **öz sınama** bilinen hatalı örneklerin (ellipsis, taşma, yarım satır, üst üste metin) bulunduğunu doğrular. Sonuçlar `dist/shots/text-scan.json`'a yazılır.
- Tarama ilk turda şunları buldu, hepsi düzeltildi:
  - Açılış (1280×720): ad-numara kutusu “10.3 · Hijacking, Zero-Day…” satırını örtüyordu → kutu metin sütununun akışına alındı. “18,2 milyon” alt satıra değiyordu → satır yüksekliği.
  - Gelen kutusu konu satırı ve üst bar başlığı `text-overflow: ellipsis` kullanıyordu → satır kaydırma. Telefonda üst bar başlığı kelime ortasından bölünüyordu (“Poisonin/g”) → başlık 14 px, noktalar daraldı.
  - Memory sahnesinde 24 karakterden uzun girdi “…” ile kesiliyordu → ikinci satıra geçiyor.
  - Telefonda (390 px) Cloudflare Radar etkinliğinde adres, SS-1.x etiketleri ve dipnot sağdan kesiliyordu → adres satır kaydırıyor. Olay kartlarında kaynak satırı metnin üstüne biniyordu → telefonda kaynak akışta.
  - Sahne içi metin çakışmaları: SYN “Backlog dolu” hapı “Backlog · 8 / 8” başlığının, DNS önbellek satırında adres ile TTL'nin, ARP “DAI” hapı port etiketlerinin, Replay “Kabul edildi/Reddedildi” hapı IP adresinin, Memory “Yetkisiz erişim” hapı “Bellek haritası” başlığının ve Hijacking “oturum=…” hapı “gelen veriler”in üstündeydi → haplar kaydırıldı (sahne ve laboratuvar). DNS önbellek satırı kutusundan taşıyordu → 14 px. Memory'de dönüş adresi oku kendi etiketinin üstünden geçiyordu → ok etiketin bittiği yerden çıkıyor.
  - Sen dene görüntülerinin gözle kontrolünde: Hijacking t1'de balon, canvas'ta yükselen “Cookie saldırgana ulaştı” hapını örtüyordu → canvas hapları engel sayıldı.

**Kararlar**
- Sahnelerde veri kısaltması olarak kullanılan “…” (Hash değerleri `e10adc3949ba…f883e`, `oturum=a81f3c…`, şifreli baytlar, sızan bellek parçası `parola=…`) metin kesmesi değil, bilinçli veri kısaltmasıdır; bırakıldı. Tarama “…” işaretini arayüz metninde (HTML) arar.
- Kalkan altıgeninin çizgisi bazı düğüm etiketlerinin (ör. ARP önleminde “Kurban”) üstünden geçiyor; metin okunuyor, metin–metin çakışması değil, değiştirilmedi.

**V3_2_DUZELTME.md kabul testleri**
- [x] 31 görevin her birinde balon `done` metnini tam gösteriyor; ellipsis ve yarım satır yok (`npm run test:labs`, 1280×720 ve 1920×1080'de her görevden sonra: metin = `done`, `scrollHeight ≤ clientHeight`, sahne dışına taşmıyor).
- [x] Balon hiçbir görevde sahnedeki metin, tablo, sayaç ya da etiketin üstüne binmiyor: otomatik çakışma kontrolü (62 görünüm) ve her görevden sonra alınan 62 ekran görüntüsü (`dist/shots/lab-<konu>-<görev>-<1280|1920>.png`) gözle kontrol edildi.
- [x] `npm run audit` kesik ve taşan metin kontrolünü içeriyor; 85 adım × 4 boyutta (243 görünüm/boyut) 0 sonuç; öz sınama geçti.
- [x] smoke 29/29, test:scenes 160/160, test:labs 212/212, test:anlatim 19/19, audit 29/29 (CSP 0 engelleme, dış istek yok, bellek 1→3 geçiş %13, koyu tema, Edge), `check:text` 0 aşım (yeni: her görevde tek cümlelik `done`), `check:terms` 0 hata.
- [x] `npm run build` çalıştırıldı; `dist/multi`: `app.B2YXBTFI.js`, `app.ECDHKMOR.css`.

**Doğrulanmadı:** Gerçek projektör ve okul dizüstüsü; Firefox/Safari'de `checkVisibility` desteği eski sürümlerde yoksa balon görünmez öğeleri de engel sayar (yalnızca yerleşimi etkiler). Yayın yapılamadı (artifact aracı yok).

## v3.3 · Serbest laboratuvar ve ayrıntılı gerçek olaylar (V3_3_SERBEST_LAB_VE_OLAYLAR.md) — 28 Kasım 2026

### Öncelik 1 — bitti

**Genel laboratuvar kuralları (§ 1)**
- **Kontrol açıklamaları:** Her kontrolün altında her zaman görünen tek satırlık açıklama (`info`) ve yanında ⓘ düğmesi; ⓘ terim kartıyla aynı bileşende “Ne? · Neye karşı? · Açınca ne değişir?” kartını açar (soru metni kontrole göre “Basınca? / Değiştirince? / Kısaltınca?” olabilir). `ui/controls.js`, `ui/glossary-pop.js`.
- **Ayarlar açılır kutusu kalktı:** eski ayarlar ana listeye taşındı; yalnızca DoS'un “Saldırı hızı” varsayılan olarak açık “Gelişmiş” bölümünde.
- **Sahne kutusu üç katlı** (`deck/step-types/lab.js`, `css/lab.css`, `chrome.js` `fit()`): üstte Sen dene etiketi ve durum etiketi, ortada 16:9 sahne, altta “Ne oldu?” günlüğü. Üst satır ve günlük sahneyi örtmez; `fit()` sahneyi kalan yüksekliğe göre boyutlar (1280×720'de sahne neredeyse aynı boyutta kaldı).
- **“Ne oldu?” günlüğü** (`ui/labhud.js`): 3 satırlık şerit, en yeni satır üstte, eskiler soluk; satırlar içerikten (`lab.log`), başlarındaki işaret türü belirler (⚠ saldırı · 🛡 önlem · ✓ iyi sonuç · ℹ bilgi), `aria-live="polite"`. Aynı olay art arda gelirse yeni satır yerine “×2” sayacı artar.
- **Durum etiketi:** SALDIRI BAŞARILI / ENGELLENDİ / SALDIRI YOK / KISMEN ve altında tek satırlık sebep (`lab.status`), her olayda güncellenir.
- **Canlı döngüler ve bir saniye kuralı:** her konuda arka planda canlı döngü (aşağıda); her kontrol değişince en geç 1 sn içinde sahnede görünür değişiklik ve günlük satırı. Önlemler site tarafından oynatılmaz; saldırı yokken önlemde kalkan ve “hazır” çıkar, günlüğe “Saldırı gelirse burada durdurulacak” düşer.
- **Sessiz geri alma yok:** bütün `prep()` fonksiyonları kaldırıldı. Görev şartı sağlanmıyorsa görevin altında ipucu çıkar (ör. “DAI açıkken sahte cevap düşer; önce DAI’yi kapat.”).
- **Hedef görevler:** her konunun son görevi (Password'de son iki görev, Zero-Day'de 2. görev) basılacak kontrolü söylemez, sonucu ister; birden fazla yol kabul edilir; kontrol kendiliğinden parlamaz; “Nerede?” önce ipucunu, ikinci basışta kabul edilen bütün kontrolleri gösterir; balon kullanılan önleme göre değişir.
- **Serbest deney:** görevler bitince kontroller toplanmaz, liste “3 / 3 görev ✓ · göster” satırına katlanır; altında 2 meydan okuma ve gizli “Cevabı gör”. Tamamlandı kartında `Meydan okumalar: n / 2` (hiç yoksa satır yok). “Sahneyi sıfırla” sahneyi ve kontrolleri baştan kurar, görevleri korur.

**Konu konu laboratuvarlar (§ 2):** Bütün kontroller, `info` / ⓘ metinleri, günlük satırları, durum metinleri, görevler, ipuçları, `done` metinleri ve meydan okumalar dosyadan aynen alındı.
- **K1 DoS:** iki gerçek kullanıcı her 1,5 sn'de istek gönderir, sahnede “%X ulaşıyor” sayacı (son 10 istek); yükseltici seçimi akışı ve hattın dolma hızını anında değiştirir; yeni “Açık sunucuyu kapat” (seçili sunucuda kilit) ve “CDN / trafik temizleme”; saldırı düğmesi “Saldırıyı başlat / durdur”.
- **K2 SYN Flood:** her Backlog yuvasının altında geri sayan süre çubuğu; zaman aşımı değişince anında yeniden ölçeklenir; zaman aşımı değeri sahnede sürekli yazar; başarı göstergesi büyütüldü.
- **K3 Spoofing:** p=reject yerine SPF kontrolü, DKIM kontrolü ve DMARC politikası (none/quarantine/reject); her e-postada SPF/DKIM/DMARC etiketleri ve teslim klasörü (Gelen kutusu / Spam / Teslim edilmedi), e-postalar klasörüne göre sıralanır; ikisi de kapalıyken politika soluk ve altında “Önce SPF ya da DKIM kontrolünü aç.”
- **K4 DNS:** “Saldırgan aktif” (varsayılan açık), kurban her 6 sn'de siteyi açar, TTL 20 sn ve sahnede “TTL simülasyon için kısaltıldı” notu; “Şimdi dene” tek deneme; rastgele port olasılık göstergesini sayarak değiştirir ve sahte cevaplarda “port: ✕ tutmadı” çıkar.
- **K5 ARP:** kurban her 2,5 sn'de sırayla “HTTP giriş” ve “web sayfası” paketi gönderir; saldırganın ekranında son yakalanan içerik; HTTPS açılınca bir sonraki paket kilitli ve karışık baytlarla gider; DAI açıkken sahte ARP P3'te düşer, Router'ın gerçek cevabı ≤ 3 sn'de tabloyu düzeltir; “Saldırgan aktif”.
- **K6 Password:** hız göstergesi 100 milyar/sn ↔ 10.000/sn sayarak değişir; yeni “Örnek parola” (5 seçenek) ve MD5/bcrypt için ayrı süre çubukları; yeni Multi-Factor Authentication ve “Giriş denemesi” paneli; saldırı sürerken yöntem değiştirilirse kilit yerine “Saldırı bitince değişecek”.
- **K7 Replay:** ali her 5 sn'de giriş yapar, saldırganın kayıt listesi yaşlarıyla görünür; yeni “30 sn’den eski kaydı gönder”, zaman damgası, “Çalınan Hash ile gir” ve Kerberos (NTLM kapalı); yalnızca zaman damgasıyla hedef görev tamamlanmaz (hızlı tekrar geçer, durum KISMEN).
- **K8 Hijacking:** kurban her 6 sn'de forumu yeniler (“Kurban sitede”); **Secure senaryosu:** sahnede açık Wi-Fi ve Wi-Fi dinleyicisi, yeni “Kurban http:// bağlantısına tıklasın” — Secure kapalıyken Cookie dinleyiciye gider, açıkken “Cookie: (gönderilmedi)”; çıkış yapınca içerideki saldırgan anında dışarı atılır.
- **K9 Zero-Day:** yama gecikmesi kaydırıcısı (0–120 gün, bırakınca ~4 sn'de baştan oynar) ve zaman çizgisinde kayan “Yamayı yüklediğin gün”; hazır düğmeler kaydırıcıyı taşır; bölümleme ve EDR değişince anında görünür ve son senaryo yeniden oynar.
- **K10 Memory:** canlı bayt sayacı (`11 / 16 bayt`, 16'yı geçince kırmızı); yeni “Hedefli girdi ile çalıştır”, ASLR (harita karışır, admin_paneli() adresi değişir) ve “Güvenli kopyalama” (kod satırı `fgets(ad, 16, stdin)` olur); sonuç tablosu dosyadaki gibi.
- **Final:** oynatma bitince her halka için günlük satırı, durum etiketi ve 2 meydan okuma.

**Gerçek olay sayfaları (§ 3)** — `deck/step-types/incident.js`, `scenes/minis-olay.js`
- Ana olay 3 beat: **Ne oldu?** (başlık, büyük sayı, alt sayı, 3–4 cümlelik anlatım ve yeniden çizilmiş görsel) · **Zaman çizelgesi** (noktalar sırayla belirir; telefonda dikey) · **Bu konuyla bağı** (“Kullanılan zayıflık”, “İşe yarayacak önlem”, Ders, yeni sekmede açılan Kaynaklar). İkinci olay 4. beat'te kısa kart. Bütün metinler dosyadan aynen.
- Görseller SVG ile yeniden çizildi: GitHub bit/sn grafiği, Panix terminali ve e-posta listesi kutusu, “ÖRNEK” filigranlı sahte fatura, Kaminsky haritası ve olasılık, RockYou çubuk grafiği, LTT e-postası ve Cookie kartı, WannaCry haritası ve NHS sayaçları, Heartbleed bellek kutuları ve kod satırı. SSL stripping ve NTLM için mevcut animasyonlar kullanıldı. Haber ya da kişi fotoğrafı yok. Öncelik 2'de beş olayın “Bu konuyla bağı” sayfasına Wikimedia Commons fotoğrafı eklendi (lisans listesi aşağıda).
- Süre: her konu +0,25 dk; Radar 7 → 5,5, quiz 5,75 → 4,75; ders toplamı **60 dk**. Konuşmacı notları § 3.4 şablonuyla dolduruldu.
- WannaCry kartındaki “150 ülke” yerine olay sayfasında “100’den fazla ülke” (dosyadaki metin).

**Kararlar ve sapmalar**
- **Ⓘ kartı metni olmayan kontroller:** Dosya ⓘ metnini yalnızca önlemler ve ayarlar için veriyor; kabul testi her kontrolde kart istediği için saldırı/olay düğmelerinin kartlarını ben yazdım (“Neye karşı?” satırında “(önlem değil)”, “(olay)”, “(ayar)”).
- **Ek günlük satırları:** Bir saniye kuralını sağlamak için sonucu gecikmeli gelen eylemlere hemen düşen bir başlangıç satırı (ör. “ℹ Sen: kaynak adresi kurbanın IP’si olan bir DNS isteği gönderdin.”), kapatma (`*:off`), hız ve “Saldırgan aktif” satırları eklendi. Saldırı yokken görünür değişiklik olmayan kontroller (saldırı hızı, yükseltici, önbelleği temizle, “Saldırgan aktif”, “Kurban sitede”) sahnede kısa bir etiket çıkarır.
- **Meydan okumalar:** Deneyle yapılabilenler laboratuvarda otomatik algılanır; soru biçimindekiler (ör. “BCP38 açıkken saldırı neden hâlâ başka ağlardan gelebilir?”) “Cevabı gör” açılınca ✓ olur. Meydan okuma görevler bitmeden sayılmaz.
- **DoS:** Dosyada KISMEN durumu yok; hat dolarken “KISMEN · Hat doluyor; dolunca gerçek kullanıcılar düşer” eklendi. t2 yalnızca memcached seçiliyken hat dolunca tamamlanır (değilse görev altında ipucu). “Açık sunucuyu kapat” her zaman seçili sunucuya uygulanır.
- **SYN Flood:** Meydan okuma 1'in cevabının (hız 40'ta Backlog 32 + 2 sn yeter, en yüksek hızda yine dolar) simülasyonda tutması için her 4 sahte SYN'den biri yuva tutacak şekilde kalibre edildi. Saldırı sürerken Backlog doluysa durum doğrudan SALDIRI BAŞARILI; yalnızca ayarlarla yetişince ENGELLENDİ “Ayarlar şimdilik yetiyor; hız artarsa kuyruk dolar”. 3. görev için sahne artık yavaşlatılmıyor; cookie'li SYN-ACK paketleri tıklanabilsin diye biraz yavaş gider.
- **Spoofing:** DMARC, açık kontrollerden en az biri geçerse geçer (gerçek davranış); yalnızca DKIM açıkken Bilgi İşlem e-postası imzasız olduğu için yine reddedilir (meydan okuma 2 ile tutarlı).
- **DNS:** Canlı döngü yalnızca önbellek boşken dener; “Şimdi dene” her zaman bir yarış başlatır ve yarışta kabul edilen gerçek (DNSSEC açıksa imzalı) cevap önbelleği yeniler.
- **ARP:** Tablo kendiliğinden düzelmez; Router'ın gerçek ARP cevabı yalnızca DAI açıkken (saldırgan susturulduğunda) tabloyu düzeltir.
- **Password · örnek parola süreleri:** Dosyanın atıf yaptığı “§ 6’daki tablo” dosyada yok; süreleri şu varsayımlarla hesapladım: MD5 saniyede 10¹¹, bcrypt 10⁴ deneme; rastgele parola 95 karakterden; 4 kelimelik cümle 50.000 kelimelik sözlükten; galatasaray1905 “kelime + yıl” kuralıyla ≈ 10¹⁰ aday. Sonuç: 123456 her ikisinde anında · galatasaray1905 anında / 12 gün · 8 karakter 18 saat / 21.000 yıl · 16 karakter 14 trilyon yıl / 10²⁰ yıl · 4 kelimelik cümle 2 yıl / 20 milyon yıl (meydan okuma cevaplarıyla tutarlı).
- **Password · Giriş denemesi:** Tablonun sağında sütun için yer olmadığından tablonun hemen altında “Giriş denemesi” panelinde gösteriliyor. Multi-Factor Authentication'ın kod kimliği `ikinci` (`check:terms` kod içindeki “mfa”yı da yakalıyor).
- **Replay:** Kayıt listesinde en yeni iki kayıt ve en eski kayıt gösterilir (30 sn’den eski kayıt görünsün diye).
- **Hijacking:** Kurban forumu kendiliğinden yenilediği için 1. görev birkaç saniyede kendiliğinden tamamlanabilir. 3. görevden sonra saldırganın 2. görevde ele geçirdiği oturum hâlâ geçerli olduğu için durum doğru olarak SALDIRI BAŞARILI kalır (çıkış yapınca düşer); temiz başlangıçta HttpOnly yolu KISMEN gösterir.
- **Olay notları:** Olay adımı laboratuvardan önce geldiği için şablondaki “az önceki laboratuvar” yerine “az önceki saldırı ve önlem sahnesi” yazıldı.
- **WannaCry anlatımı:** Dosyadaki metin 5 cümle (sınır 4); metin değiştirilmedi, bu olayda sınır 5 (`storyMax: 5`).
- **Kaynak bağlantıları:** NANOG arşivi bağlantısı (`mailman.nanog.org/pipermail/nanog/1996-September/115427.html`) artık liste ana sayfasına, CyberArk yazısı (`cyberark.com/resources/blog/ltt-attack-targets-session-cookies-to-push-crypto-scam`) Palo Alto'nun genel blog sayfasına yönleniyor (HTTP 200 ama içerik yok). İkisi de içeriği doğrulanmış Wayback Machine kopyasıyla değiştirildi: `web.archive.org/web/20220221180938/…115427.html` (“SYN floods (was: does history repeat itself?)”) ve `web.archive.org/web/20260613090222/…crypto-scam`. Microsoft bağlantıları çalışıyor (Learn bağlantısı `learn.microsoft.com/en-us/windows/whats-new/deprecated-features`'a yönleniyor; değiştirmeye gerek olmadı).
- **Ses:** Canlı döngüler kullanıcı dokunmadan olay ürettiği için tarayıcı etkileşimden önce ses denenmiyor (konsol uyarısı yok).

### Öncelik 2

- **SameSite ve kötü site senaryosu — yapıldı:** Hijacking sahnesinin sol altında “kötü-site.example” sekmesi ve “Forum · hesap ayarları” kutusu; yeni “Kurban kötü siteyi açsın” düğmesi ve SameSite aç/kapası. SameSite kapalıyken tarayıcı Cookie'yi ekler ve e-posta adresi `saldirgan@kotu.example` olur; açıkken istek Cookie'siz gider, forum reddeder. Bütün yollar kapalıysa (HttpOnly + Secure + SameSite) durum ENGELLENDİ.
- **Wikimedia Commons görselleri — yapıldı (28 Kasım 2026, onayınla “Beşini de ekle”):** Beş olayın “Bu konuyla bağı” sayfasında sağda fotoğraf, solda bağ kutuları (telefonda fotoğraf alta iner). Fotoğrafın altında açıklama, sonra “Fotoğraf: yazar · lisans (bağlantı) · Wikimedia Commons (dosya sayfası bağlantısı) · 960 px’e küçültüldü”. Bağlantılar yeni sekmede açılır. Kişi fotoğrafı yok; olayın kendisini göstermeyen ikisi açıklamada “Temsilî” diye yazıyor.
  - Dosyalar `v3/src/assets/olaylar/`. Commons'ın 960 px küçük kopyası indirildi; JPEG, toplam ≈ 1 MB. `build.mjs` bunları `dist/multi/assets/olaylar/`'a kopyalıyor; tek dosya yedeğinde `data:` adresi olarak gömülüyor (CSP `img-src 'self' data:`; uzak görsel yok). `dist/single/index.html` bu yüzden 2,7 MB oldu.
  - Yayımlarken `assets/olaylar/*.jpg` dosyaları da `files` ile gönderilmeli.
  - `fs.cpSync` Windows'ta Türkçe karakterli yolda (Masaüstü) hata vermeden çöküyordu (çıkış kodu 127); kopyalama elle yapılıyor.

**Görsel lisansları** (hepsi Wikimedia Commons; hepsi 960 px’e küçültüldü, başka değişiklik yok)

| Dosya | Olay | Ne gösteriyor | Yazar | Lisans | Kaynak |
|---|---|---|---|---|---|
| `panix-vt100.jpg` | 10.1 SYN Flood · Panix, 1996 | DEC VT100 terminali, müzede (**temsilî**) | Jason Scott | CC BY 2.0 | [File:DEC_VT100_terminal.jpg](https://commons.wikimedia.org/wiki/File:DEC_VT100_terminal.jpg) |
| `quanta-hwaya.jpg` | 10.1 Spoofing · Sahte tedarikçi e-postaları | Quanta Computer, Hwa Ya Teknoloji Parkı (Tayvan) | Padai | CC BY-SA 4.0 | [File:Quanta_Computer_Hwa_Ya_Technology_Park.JPG](https://commons.wikimedia.org/wiki/File:Quanta_Computer_Hwa_Ya_Technology_Park.JPG) |
| `k-root-amsix.jpg` | 10.2 DNS · Kaminsky, 2008 | K kök DNS sunucusu, AMS-IX Amsterdam | Bas van Schaik | CC BY-SA 3.0 | [File:Ams-ix.k.root-servers.net.jpg](https://commons.wikimedia.org/wiki/File:Ams-ix.k.root-servers.net.jpg) |
| `royal-london-hospital.jpg` | 10.3 Zero-Day · WannaCry, 2017 | Royal London Hastanesi, bir NHS hastanesi (**temsilî**) | ClippednPinned | CC BY-SA 4.0 | [File:Royal_London_Hospital_New.jpg](https://commons.wikimedia.org/wiki/File:Royal_London_Hospital_New.jpg) |
| `cra-connaught.jpg` | 10.3 Memory · Heartbleed, 2014 | Kanada Gelir İdaresi genel merkezi (Connaught Binası, Ottawa) | Jcart1534 | CC BY-SA 3.0 | [File:Connaught_Building_NW_Corner.jpg](https://commons.wikimedia.org/wiki/File:Connaught_Building_NW_Corner.jpg) |

- CC BY-SA görsellerin küçültülmüş kopyaları da aynı lisansla (CC BY-SA) dağıtılıyor; künyede lisans adı ve lisans metnine bağlantı var.
- Karar: Fotoğraf yalnızca ana olayın 3. sayfasına konuldu. 1. sayfadaki yeniden çizilmiş SVG görseller yerinde kaldı. Diğer beş olay (DoS, ARP, Password, Replay, Hijacking) için kişi içermeyen, olayla doğrudan ilgili, uygun lisanslı fotoğraf önerilmedi; onlarda fotoğraf yok.

### Testler

Öncelik 1 bittiğinde tam tur çalıştırıldı (laboratuvar testleri 320/320, sahneler 160/160, anlatım 19/19, bağlantılar 22/22, check:text ve check:terms 0). Smoke'ta Sen dene panellerinin artık içeride kayması “panel taşıyor” sayılıyordu (§ 5 içeride kaydırmayı serbest bırakıyor; smoke panel kaydırılabilirse geçer). Audit'te iki yanlış alarm çıktı: NVD kaynağındaki `nvd.nist.gov` adresi eski “Parola kartları” desenine, gelen kutusundaki SPF/DKIM “badge” adları “Puan ve rozet” desenine takıldı (desen ve adlar düzeltildi). Öncelik 2'den sonra son derlemeyle tam tur yeniden çalıştırıldı; sonuçlar:

**V3_3 § 5 kabul testleri**
- [x] Bütün laboratuvarlarda her kontrolün altında görünür bir açıklama ve bir ⓘ kartı var (DOM denetimi, 11 laboratuvar); ⓘ kartı 3 satırla açılıyor. Ayarlar açılır kutusu yok; Gelişmiş bölümü açık.
- [x] Otomatik test: her laboratuvarda her kontrol (toplam 57) değiştirilince 1 sn içinde sahnede görünür değişiklik (SVG/DOM, canvas paket sayısı ya da durum etiketi) ve günlüğe satır; değişiklik olmayan kontrol testte hata verir.
- [x] Hiçbir kontrol işleyicisi yalnızca `paint()` çağırmıyor (`samesite` dahil); kod incelemesi testte de otomatik.
- [x] `prep()` yok; hiçbir kontrol haber verilmeden değişmiyor (görev şartı görevin altında ipucuyla yazılıyor).
- [x] Her konunun son görevi hedef görevi; kabul edilen 21 yolun her biri ayrı bir tarayıcıda denendi ve kendi `done` balonunu ve durum etiketini gösterdi (DoS bcp/close/cdn · SYN cookies/ayarlar · Spoofing reject/quarantine · DNS dnssec/port · ARP https/dai · Password bcrypt, Multi-Factor Authentication · Replay nonce · Hijacking HttpOnly · Zero-Day hemen/14 gün/kaydırıcı 58 · Memory canary/ASLR/güvenli kopyalama).
- [x] Görevler bitince kontroller toplanmıyor; liste tek satıra katlanıyor; Serbest deney ve 2 meydan okuma görünüyor; “Cevabı gör” çalışıyor (11 laboratuvar, 1280 ve 1920).
- [x] Durum etiketi her laboratuvarda doğru durumu gösteriyor: görev sonrası beklenen durumlar ve her hedef yolunun durumu (SALDIRI YOK, SALDIRI BAŞARILI, ENGELLENDİ, KISMEN) testte karşılaştırılıyor.
- [x] Secure: kapalıyken http:// tıklamasında Cookie dinleyiciye gidiyor, açıkken gitmiyor. SameSite: kapalıyken kötü site e-posta adresini değiştiriyor, açıkken istek reddediliyor.
- [x] Gerçek olay adımları 3 beat'li (ikinci olay varsa 4); zaman çizelgesi ve “Bu konuyla bağı” ekranı var; kaynak bağlantıları `target="_blank" rel="noopener"`. `npm run test:links`: 32 bağlantının 32'si HTTP 200 (22 kaynak + 5 fotoğrafın lisans ve Commons sayfası bağlantıları; Commons sıradan isteğe 429 verip tarayıcıyla 200 döndü). İlk turda 22/22 (doğrudan ya da yönlendirmeyle; Dark Reading sıradan isteğe 403 verip tarayıcıyla 200 döndü). Genel sayfaya yönlenen iki bağlantı arşiv kopyasına çevrildi (yukarıda).
- [x] Sitede haber fotoğrafı ya da kişi fotoğrafı yok. Beş Wikimedia Commons fotoğrafı (lisans listesi yukarıda) sitenin kendi dosyası olarak yükleniyor; uzak görsel yok (audit: CSP 0 engelleme, dış istek yok). `npm run test:photos` 36/36: beşi de multi ve single çıktısında 1280×720, 1920×1080 ve 390×844'te yükleniyor (960 px); künyede yazar, lisans, Wikimedia Commons bağlantısı, “960 px’e küçültüldü” ve iki fotoğrafta “Temsilî” var; sayfa yatayda taşmıyor; konsol hatası yok.
- [x] Ders süresi toplamı 60 dk (Radar 5,5; quiz 4,75) — smoke “hedef sürelerin toplamı 60 dk”.
- [x] `check:text` (yeni sınırlar: info ≤ 16, ⓘ satırı ≤ 20, günlük ≤ 24, ipucu ≤ 16, meydan okuma ≤ 22, cevap ≤ 30, olay anlatımı ≤ 4 cümle/75 kelime, zaman çizelgesi maddesi ≤ 14, ders ≤ 20 kelime) 0 aşım; `check:terms` 0 hata (10 uyarı, “anahtar” kelimesi); smoke 29/29; test:scenes 160/160; test:labs 320/320; test:anlatim 19/19; audit 29/29 (CSP 0 engelleme, dış istek yok, bellek 1→3 geçiş %14, koyu tema, Edge, kesik/taşan metin taraması 264 görünüm × 4 boyutta 0 sonuç, öz sınama geçti).
- [x] 1280×720 ve 390×844'te Sen dene panelleri kaydırmadan ya da panel içinde kayarak, olay sayfaları kaydırmadan okunuyor (smoke ve kesik metin taraması; ekran görüntüleriyle gözle de bakıldı).
- [x] Fotoğraflardan sonra tam tur yeniden çalıştırıldı: smoke 29/29, test:scenes 160/160, test:labs 320/320, test:anlatim 19/19, audit 29/29 (kesik/taşan metin taraması 264 görünüm × 4 boyutta 0 sonuç; fotoğraf künyeleri dahil), check:text 0 aşım, check:terms 0 hata (10 uyarı), test:links 32/32, test:photos 36/36.
- [x] `npm run build` yapıldı; `dist/multi`: `app.7KSQUIIZ.js`, `app.3BEDMHBR.css`, `assets/olaylar/` (5 JPEG); `dist/single/index.html` 2,7 MB.
- Not: `npm run dev` artık `dist/dev`'e derliyor. Önceden küçültülmemiş geliştirme derlemesini `dist/multi`'nin üzerine yazıyordu; bu turda bir kez yazdığı görüldü.

**Doğrulanmadı:** Görevlerin ve meydan okumaların ilk okumada anlaşılması, projektörde günlük ve durum etiketinin okunabilirliği ve okul dizüstüsünde canlı döngülerle kare hızı insanla denenmedi. Yayın yapılamadı (bu oturumda artifact aracı yok); yerel önizleme `v3` klasöründe `npm run dev` (http://localhost:5173). Fotoğrafların projektörde nasıl göründüğü insanla denenmedi.

## v3.5 · Quiz en sonda ve QR kod (V3_5_QUIZ_SON.md) — 29 Kasım 2026

**Yeni sıra** (`content/flow.js`): … final → matris → **ozet → quiz**. Adım kimlikleri (`#ozet`, `#quiz`) ve adım sayısı (85) aynı.
- `ozet` artık kendi süresi olan bir adım: 0,75 dk (`seg: 'quiz'` kaldırıldı); `quiz` 4 dk. Ders toplamı 60 dk.
- Konuşmacı notları dosyadaki metinle değişti. Konu haritasında sıra Final özet kartı → Ders sonu quiz’i.
- Quiz son adım: →, Boşluk ve sola kaydırma bir şey yapmıyor; sayaç `85 / 85`, ileri düğmesi kapalı.
- Final özet kartının altında büyük birincil düğme “Ders sonu quiz’ine geç →”. Quiz ekranında “Final özet kartımı göster” düğmesi yerine küçük “← Final özet kartı” bağlantısı. Alt metin ve gizlilik satırı aynen kaldı.

**QR kod**
- `build.mjs`, her derlemede (`npm run dev` dahil) `content/closing.js`'teki `QUIZ_URL`'i okuyor. Adres doluysa `qrcode` paketiyle SVG üretiyor (`errorCorrectionLevel: 'M'`, `margin: 4`, siyah/beyaz). SVG, esbuild `define` ile `__QUIZ_QR__` sabiti olarak uygulamaya gömülüyor; multi ve single'da aynı satır içi SVG, ayrı dosya yok. `QUIZ_URL` boşsa QR üretilmiyor ve `qrcode` paketi hiç çağrılmıyor. Çalışma anında QR kütüphanesi ya da dış servis yok; CSP değişmedi.
- Geniş ekranda (≥ 700 px) solda başlık, “Quiz’e git”, “Telefonunun kamerasıyla QR kodu okut.” satırı, alt metin, gizlilik ve geri bağlantısı var; sağda QR (ekran yüksekliğinin %45'i, 260–420 px), altında mono yazıyla `forms.gle/…` (`https://` gösterilmiyor). 700 px altında önce düğme, hemen altında daha küçük QR (150–220 px); “okut” satırı telefonda gizli.
- QR her temada beyaz kutuda siyah; 4 modüllük boşluk SVG'nin içinde, kenarda 1 px ince çizgi. QR ve düğme aynı bağlantıya gidiyor (`target="_blank" rel="noopener"`). Erişilebilirlik: `role="img"`, `aria-label="Ders sonu quiz’i için QR kod: forms.gle/…"`. Hareketi azalt kapalıyken QR 300 ms'de bir kez beliriyor.

**Kararlar ve sapmalar**
- **QR testi (audit):** v2'den kaldırılan QR'ı arayan audit kuralı artık `content/closing.js` (metinler), `content/flow.js` (quiz’in konuşmacı notundaki “QR kodu okutun”) ve `step-types/quizlink.js`'i atlıyor; QR başka bir dosyada çıkarsa yine kalır. `CLAUDE.md`'deki “QR yok” kuralı v2'nin tamamlama kodu QR'ı içindi; bu dosyaya dokunmadım.
- **Edge testi:** bütün ders → ile gezilince son adım artık `#quiz` bekleniyor.
- **Yeni test:** `npm run test:quiz` (`scripts/quiz-test.mjs`). A bölümü varsayılan derlemede sıra, süre, geçiş, son adım, kaydırma, konu haritası ve yer tutucuyu deniyor. B bölümü `QUIZ_URL`'i geçici olarak `https://forms.gle/test123` yapıp derliyor. QR'ı jsQR ile çözüyor (multi/single × açık/koyu × 1024/1280/1920/390), boyutu, taşmayı ve siyah-beyazı ölçüyor, tek dosyayı internetsiz açıyor ve bu derlemede smoke'u çalıştırıyor. Sonunda `closing.js`'i geri yükleyip yeniden derliyor; yarıda kalırsa bir sonraki çalıştırma yedeği (`dist/.closing.js.bak`) geri yüklüyor.
- **Paketler:** `qrcode` 1.5.4 (MIT) ve `jsqr` 1.4.0 (Apache-2.0, yalnızca testte) devDependency olarak sabit sürümle kuruldu (29 Kasım 2026, onayınla). İlk denemede kurulum otomatik izin denetimine takılmıştı. `QUIZ_URL` doluyken paket yoksa derleme, kurulum komutunu yazarak hata veriyor; QR'sız sessiz bir derleme çıkmıyor.
- **QR'ın belirmesi:** Deste, adıma girerken `show()`'u her zaman “anında” çağırıyor; bu yüzden belirme animasyonu adımın `enter()` kancasında. Deste bu kancayı yalnızca geçiş animasyonu açıkken çağırıyor (hareketi azaltta, duraklatılmışken ve adrese doğrudan gelişte çağırmıyor).
- **Siyah-beyaz ölçütü:** QR 33 modül; ekran pikseli modül sınırına denk gelmediği için modül kenarlarında nötr gri yumuşatma var (%3–8). Test bunu renk saymıyor. Renkli piksel (temadan sızma) en çok %0,04 ve yalnızca ince çerçevenin yuvarlak köşesinde. Siyah modül oranı %27–29, sessiz bölge saf beyaz; SVG'nin dolgu ve çizgi renkleri temadan etkilenmiyor (hesaplanan renkler `#fff` ve `#000`).
- **Ekran görüntüleri:** test sonunda smoke'u çalıştırıyor, smoke da `dist/shots`'u siliyor. Bu yüzden QR görüntüleri `dist/shots-quiz/` klasörüne yazılıyor.

**Testler**
- [x] smoke 29/29 (85 adım → ile sırayla, 4 boyutta taşma yok), test:scenes 160/160, test:labs 320/320, test:anlatim 19/19, test:photos 36/36, audit 29/29 (Edge: son adım `#quiz`; kesik/taşan metin taraması 264 görünüm × 4 boyutta 0 sonuç), check:text 0 aşım, check:terms 0 hata (10 uyarı).
- [x] test:quiz A bölümü 11/11: sıra matris → ozet → quiz ve 85 adım; özet 0,75 dk, quiz 4 dk; `#ozet` ve `#quiz` doğrudan açılıyor; “Ders sonu quiz’ine geç →” quiz’e, “← Final özet kartı” özete gidiyor; quiz’de →, Boşluk ve PageDown bir şey yapmıyor, sayaç 85 / 85; telefonda sola kaydırma özetten quiz’e geçiyor, quiz’de bir şey yapmıyor; konu haritası sırası doğru; `QUIZ_URL` boşken QR yok, yer tutucu var, konsol temiz.
- [x] test:quiz B bölümü 23/23 (`QUIZ_URL` geçici olarak `https://forms.gle/test123`):
  - QR multi ve single'da, açık ve koyu temada, 1024×768, 1280×720, 1920×1080 ve 390×844'te görünüyor; jsQR ile çözülünce tam olarak `https://forms.gle/test123` çıkıyor (16/16).
  - QR boyu 346 / 324 / 420 px (ekran yüksekliğinin %45'i) ve geniş ekranda metnin sağında; telefonda 187 px ve düğmenin altında. Taşma yok; `role="img"`, `aria-label`, bağlantılar (`target="_blank" rel="noopener"`) ve `forms.gle/test123` satırı doğru; konsol temiz.
  - Hareketi azalt kapalıyken QR bir kez beliriyor (opaklık 0,07 → 1); açıkken doğrudan görünüyor.
  - `dist/single/index.html` internetsiz (bütün http/https istekleri engelli) açıldığında QR görünüyor ve çözülüyor.
  - CSP değişmedi; dış istek yok (yalnızca site ve Google Fonts); QR'lı derlemede smoke 29/29 geçti.
  - Test sonunda `closing.js` eski hâline döndü (`QUIZ_URL = ''`) ve yeniden derlendi; yayın çıktısında test adresi yok.
- [x] Son değişikliklerden sonra varsayılan derlemede yeniden: smoke 29/29, audit 29/29, check:text 0 aşım, check:terms 0 hata.
- [x] `npm run build` yapıldı (`QUIZ_URL` boş): `dist/multi`: `app.KXAYNLZP.js`, `app.JFHI3ITT.css`.

**Kullanıcıya:**
1. Google Forms’ta Gönder → bağlantı → “URL’yi kısalt” ile alınan `forms.gle/…` adresini `v3/src/js/content/closing.js` içindeki `QUIZ_URL`’e yaz.
2. `npm run build` çalıştır ve `dist\multi`’yi Cloudflare’e yükle.

**Doğrulanmadı:** QR'ın gerçek bir telefon kamerasıyla ve projeksiyonda sınıfın arkasından okunması insanla denenmedi (testte jsQR ile çözüldü).

## Toplu düzeltme (29 Kasım 2026): V3_4 · V3_8 · DUZELTME_LISTESI · V3_6 · V3_7

Sıra kullanıcının mesajındaki gibi: V3_4 → V3_8 A → V3_8 B → madde 2 + V3_6 → V3_7 → madde 3, “Ortak”, madde 4. Dosyalar çelişince sonraki dosya geçerli sayıldı (V3_8 > DUZELTME_LISTESI); kararlar her bölümün altında.

### v3.4 · Açılış hızı (V3_4_HIZ.md) — bitti

**Önce / sonra** (`npm run test:load`: `dist/multi`, gzip/brotli sıkıştırmalı yerel sunucu, ETag + `_headers` önbellek kuralları, Chrome önbelleksiz, 1,6 Mbps · 150 ms, 3 ölçümün ortancası; 1280×720)

| Ölçüt | Hedef | Önce | Sonra |
|---|---|---|---|
| İlk çizimde başlık görünür | ≤ 1,5 sn | 1,65 sn (FCP 0,55 sn, yalnız üst çubuk) | **0,81 sn** (FCP = başlık) |
| Ad kutusu kullanılabilir | ≤ 3 sn | 1,65 sn | 1,76 sn |
| Küre görünür | ≤ 5 sn | 3,13 sn | 2,91 sn |
| Google Fonts isteği | 0 | 6 | **0** |
| Açılışta aktarılan (sıkıştırılmış) | ≤ 600 KB | 496 KB | 473 KB |
| Pixi açılışta yüklenmez | ✓ | ✓ | ✓ |
| İkinci açılış ad kutusu hazır | ≤ 1 sn | ölçülemedi* | **0,53 sn** |
| İlk yüklenen app parçası (küçültülmüş) | ≤ 160 KB | 388 KB (tek dosya) | **60 KB** (app + 4 ortak parça) |

\* “Önce” ölçümü bu turun başında, değişikliklerden önceki `npm run build` çıktısıyla alındı. Testin ilk sürümünde ikinci açılış aynı adrese `goto` ile yapılıyordu; tarayıcı sayfayı yenilemediği için ilk açılışın değeri tekrar okundu. Test düzeltildi (`page.reload`) ama eski derleme yeniden üretilemediği için “önce”nin ikinci açılış değeri yok. Başlık zamanı da “DOM’a girdiği an ile ilk çizimin büyüğü” olarak düzeltildi; tablodaki “önce” değerleri bu tanıma göre.

**Yapılanlar**
- `npm run dev` → `dist/dev` (önceki turda başlamıştı); `build.mjs` sonunda `dist/multi toplam: … · küçültüldü: evet` satırı.
- Yazı tipleri kendimizden: `@fontsource/inter`, `@fontsource/space-grotesk`, `@fontsource/jetbrains-mono` 5.3.0 (sabit sürüm). Kullanılan ağırlıkların latin ve latin-ext woff2 dosyaları `dist/multi/fonts/`’ta, `@font-face` `font-display: swap` ile CSS’in başında. Google Fonts bağlantıları kaldırıldı; CSP `font-src 'self'`, `style-src`’den googleapis çıktı. OFL metni `vendor/LICENSE-fonts.txt`.
- Paralel indirme: `<head>`’de app ve onun statik parçaları için `modulepreload`, three için `modulepreload … fetchpriority="low"`, gsap `defer`.
- Statik açılış iskeleti: `src/index.html`’deki `#stage`’e derlemede açılış adımının HTML’i yazılır (`deck/step-types/intro-markup.js`; aynı şablonu açılış adımı da kullanır). Sahnenin genişliği ve `--su` CSS’te `fit()`’le aynı formülle hesaplanır; uygulama gelince iskelet aynı yerleşimdeki gerçek adımla değişir. Kullanıcı başka adımda kaldıysa iskelet yine görünür, sonra o adıma geçilir.
- Küre yer tutucusu: kürenin yerinde soluk noktalı daire, hafif nabız (hareketi azaltta durağan). Küre (ya da 2D harita) ilk karesini çizince 300 ms’de solar; `data-globe` o an yazılır.
- Vendor adları hash’li: `vendor/gsap.[h].min.js`, `pixi.[h].min.js`, `pixi-unsafe-eval.[h].min.js`, `three.[h].js`; adresler derlemede `__THREE_URL__`, `__PIXI_URL__`, `__PIXI_EVAL_URL__` sabitleriyle yazılır. `_headers` aynen kaldı.
- Kod bölme: esbuild `splitting`. 10.1, 10.2, 10.3 ve final birer parça (`src/js/parts/*.js`): konu içeriği, sahneler, kavram animasyonları, laboratuvarlar ve konu adım türleri. Açılışta `flow.js`’teki konular derlemenin ürettiği küçük özetlerdir (`scripts/topic-meta.mjs`: kimlik, başlık, beat sayıları, görev kimlikleri); parça gelince tam içerik bu nesnelerin üstüne yazılır. Bölüm açıldıktan sonra boşta sonraki bölüm indirilir; uzak bir konuya atlanırsa kısa bir “Yükleniyor…” satırı çıkar. İlk adım bir konunun adımıysa iskelet o bölüm gelene kadar kalır. Tek dosya yedeğinde bölme yok.
- Küre: kurulum ilk çizimden sonra (çift `requestAnimationFrame`). Görsel kalite “Düşük” ya da `hardwareConcurrency <= 4` ise nokta ve yay sayısı yarıya iner (2D haritada da).

**Kararlar**
- **Küre açılışta görünür:** Eski açılışta küre kabı beat 0’da gizliydi (`data-b="1"`); yer tutucu ve “küre görünür ≤ 5 sn” ölçütü ancak küre açılışta görünürse anlamlı. Küre artık beat 0’da döner, yaylar beat 1’de başlar.
- **WebGL yok / three yüklenemedi:** V3_4 “yer tutucu kalır” diyor; aynı dosya `test:globe`’un geçmesini de istiyor ve o test WebGL yokken 2D haritayı bekliyor. 2D harita yedeği kaldı; yer tutucu harita çizilince solar.
- **Preload edilen yazı tipleri:** “iki dosya” Inter 400 ve Space Grotesk 700 olarak alındı; Türkçedeki ı, ş, ğ, İ latin-ext’te olduğu için ikisinin de latin ve latin-ext dosyası preload edilir ve tek dosyaya gömülür (4 dosya, ≈ 83 KB).
- **Ad kutusu 1,65 → 1,76 sn:** Yazı tiplerinin ve three’nin aynı anda inmesi ilk app parçasıyla bant genişliğini paylaşıyor; hedef (≤ 3 sn) içinde. Başlık ise 1,65 sn’den 0,81 sn’ye indi.
- `npm run dev` arka planda açıkken `src/vendor`’a da kopyalama yaptığı için aynı anda `npm run build` çalışınca dosya yarışı oldu; derleme sırasında önizleme sunucusu kapatıldı.

### v3.8 A · Gerçek olaylar tek sayfa — bitti (DUZELTME_LISTESI madde 7 ✅, madde 1 iptal)

- Her konuda tek olay (`incident` artık dizi değil, tek nesne). İkinci olaylar, mini sahneleri (`bars`, `locks`, `certwarn`, `stuffing`, `bgp`, `usb`, `codered`) ve zaman çizelgesi sayfası silindi; olay adımı beat'siz tek sayfa, → doğrudan Sen dene'ye geçer. Adım sayısı 85, süreler aynı.
- Başlık, büyük sayı, “Ne oldu?”, Kullanılan zayıflık, İşe yarayacak önlem ve Bu konuyla bağı metinleri V3_8 A.3'ten aynen (`_logs/labs/_put.mjs` ile yazıldı); kaynaklar eski ana olaydan aynen. `storyMax` 7 cümle (`check:text`); eski 75 kelime, zaman çizelgesi ve “Ders” kuralları kaldırıldı.
- Fotoğraflı olaylarda fotoğraf görselin yerinde; künye ⓘ baloncuğunda (madde 4, aşağıda). “Temsilî” etiketi Panix, Kaminsky ve WannaCry'da (V3_8 A.2'deki liste; DUZELTME madde 4'te Kaminsky yoktu, V3_8 geçerli).

**Kararlar**
- **Yerleşim:** A.2'deki çizimde üç kutu altta yan yana. 1280×720'de 16:9 sahnede, en az 20 px'lik 110–130 kelimelik anlatımla bu düzen kaydırmasız sığmıyor (kutular dar sütunda çok uzuyor). Kural olarak “1280×720'de kaydırma yok” ve “anlatım 20 px'in altına inmez” öncelikli sayıldı: solda başlık + büyük sayı aynı satırda, “Ne oldu?” anlatımı ve kaynaklar; sağda görsel (küçük) ve altında üç kutu alt alta. Telefonda alt alta.
- **WannaCry'da harita ve fotoğraf:** A.2 “fotoğraf görselin yerindedir” diyor, aynı dosya madde 3'ün (WannaCry dünya haritası) geçerli olduğunu da söylüyor. WannaCry'da asıl görsel harita, fotoğraf sağ üst köşede küçük (Temsilî ve ⓘ ile). Kaminsky, Panix, Quanta ve Heartbleed'de fotoğraf görselin yerinde; onların artık gösterilmeyen mini sahneleri (`panix`, `invoice`, `kaminsky`, `heartcode`) de silindi.
- **Konuşmacı notları:** Olay notlarındaki “zaman çizelgesinden 2 noktayı gösterin. Son ekranda …” cümlesi, zaman çizelgesi kalktığı için “Sonra “Ne oldu?” anlatımını özetleyin. Alttaki kutularla …” oldu. Hijacking kavramındaki kutu “BGP hijacking → gerçek olay” → “BGP hijacking” (olay silindi).

### v3.8 B · Terimler — bitti

- **Sözlük** (`content/glossary.js`): B.3 tablosundaki 104 terim; ad, Türkçesi, short ve def tablodan aynen (`_logs/labs/_gloss.mjs` tablodan üretir). `match` listeleri türetildi: “/” ile ayrılan adların parçaları (SYN / SYN-ACK / ACK → SYN, SYN-ACK, ACK), İngilizce tek kelimelerin küçük hâli (Exploit → exploit), Türkçe adlar kökten (`yama*`, `önbellek*` + `önbelleğ*`, `alan ad*`); kesmeden sonra ek her terimde (Hash’i, NTLM’de). Eski `TERMS`, `termName`, `term()` arayüzü korundu.
- **Otomatik bağlama** (`ui/autoterms.js` + saf eşleştirici `content/termmatch.js`): her adımda her terimin ilk geçişi `button.term`; sonradan eklenen içerik (görev listesi, ⓘ kartı) de bağlanır. Başlıklar, düğmeler, kontrol etiketleri, bağlantılar, mono değerler, “Ne oldu?” günlüğü, kartlar ve SVG atlanır.
- **Görünüm:** vurgu renginde noktalı alt çizgi, `cursor: help`, odakta halka; terim kartı Ad · *Türkçesi* · açıklama, en çok 320 px. Bir kez gösterilen ipucu “Altı noktalı kelimelere tıkla: anlamı açılır.” ilk açılan Nedir? adımında (`prefs.termTip`).
- **Nedir? kutusu:** B.4'teki terimler, kartların altında iki sütunlu “Bu konuda geçen terimler” (ad + short). 10 konunun hepsinde beat 2'ye sığdı, ayrı beat gerekmedi. Define notlarının sonuna “Konuya geçmeden bu terimlere kısaca bakalım: …” ve terim adları.
- **Terimler sözlüğü:** Konu haritasının altında “Terimler sözlüğü”; aynı pencerede alfabetik liste, arama, 10.1/10.2/10.3 süzgeci, geçtiği konuların etiketleri (→ Nedir?). Terim → konu dizini derlemede hesaplanır (`__TERM_TOPICS__`).
- **`npm run check:glossary`:** 0 hata · 0 parantez eksiği. Kısaltmalar (2+ büyük harf) ve İngilizce kelime adayları sözlükte ya da izin listesinde olmalı; konu başına Nedir? kutusu ve ilk geçişler (`-- --tam`); kavram girişi, kavram maddeleri ve saldırı anlatım satırlarında İngilizce terim/kısaltmanın ilk geçişindeki parantez açıklaması.
- **Parantez açıklamaları:** check:glossary raporuna göre 39 yere sözlükteki short eklendi (`_logs/labs/_paren.mjs` ile, sonra elle gözden geçirildi; ör. “NTLM’de (eski Windows giriş protokolü)”). Terim zaten parantez içindeyse “(TTL: önbellekte kalma süresi)” biçimi.

**Kararlar**
- **İzin listesi:** Özel adlar, kurumlar, birimler, ders kodu yanında sözlük tablosunda olmayan ama metinde ad olarak geçenler (BGP, pharming), kod ve ekran adları (DMARC değerleri none/quarantine/reject, NTLM mesaj adları NEGOTIATE/CHALLENGE/AUTH, program çıktıları “Segmentation fault”, “stack smashing detected”, Radar menü adları) ve konu adları (SYN Flood, ARP Poisoning, Password, Memory / Buffer). Sözlüğe yeni terim eklenmedi (B.3 aynen).
- **Parantez kuralının kapsamı:** yalnızca anlatım cümleleri (kavram girişi, kavram maddeleri, saldırı anlatım satırları); başlıklara ve SVG sahne etiketlerine parantez eklenmedi (yerleşim bozulurdu). Türkçe adlı terimler (paket, protokol, oturum, yama, solucan …) İngilizce terim sayılmadı. Konu adının içindeki geçiş (“SYN Flood” içindeki SYN) ilk geçiş sayılmadı. Kelime sınırları (madde 22, panel adımı 40) aşılmadı.
- **`check:terms`:** V3_SPEC'in yasak listesi (çerez, tuz, yığın, çözümleyici, oltalama) B.3'teki “Türkçesi” sütunuyla çakışıyor; V3_8 sonraki dosya olduğu için yalnızca `glossary.js`'in `tr` alanına izin verildi. Ekranda başka yerde bu kelimeler yine hata.
- **Final:** B.4'te Final için iki terim var (Phishing · Katmanlı savunma), ama finalin Nedir? adımı yok; kutu konmadı. İki terim final anlatımında otomatik bağlanır.
- **Testler:** `test:anlatim`'e B.5 eklendi: Replay kavramında NTLM, Zero-Day kavramında Exploit tıklanınca kart açılıyor (1280 açık/koyu, 390); 10 Nedir? kutusu taşmasız; sözlük Esc → “Terimler sözlüğü” ile açılıyor, “nonce” araması Nonce'u buluyor.

### Ortak zaman çizgisi bileşeni (DUZELTME madde 2 ✅) ve v3.6 · Zero-Day laboratuvarı yeniden kurgulandı (madde 5 ✅)

- **`stage/tlaxis.js`:** bütün olay etiketleri tek sırada, kendi noktasına ortalı, en çok iki satır; komşu iki etiket aralarına sığmazsa yazı bir kademe küçülür (en küçük boyutun altına inmez). Bantlar eksenin üzerine ortalı, noktalar bandın üstünde; bant adı bandın üstünde ya da içinde (sığmazsa altında). Dikey biçim (telefon): etiketler noktaların sağında.
- **Zero-Day kavramı** (`#zeroday-kavram`): beş olay eşit aralıklı, etiketler tek satırda noktalarının altında; “zero-day penceresi” ve “n-day” bantları eksene ortalı, adları bandın hemen üstünde ortada; telefonda dikey.
- **Zero-Day Sen dene** (`#zeroday-dene`): V3_6'daki kurgu. Yeni sahne `scenes/zdlab.js` (eski `patch` sahnesi Saldırı/Önlem adımlarında değişmeden kaldı), mantık `labs/patch.js` baştan, içerik `09-zero-day.js → lab` dosyadaki metinlerle. Gün 0–200 ekseni, altı olay (60 ve 159 büyük, kırmızı çerçeveli), dört bant, Bugün göstergesi (gün 170'te “Senaryo sonu · gün 170”), sürüklenebilir “Yaman” bayrağı (170'ten sonraysa kesik, “solucan geldiğinde yoktu”), olay noktasına basınca açıklama, “ⓘ Gerçekte”; 4 bölüm × 10 bilgisayar (telefonda 2 × 2), İnternet bulutu, durumlar simge + renk (temiz, yamalı ✓, ele geçirildi 👁, şifrelendi 🔒, EDR durdurdu ✕); iki sabit sonuç satırı. Kurallar § 4 tablosu; varsayılan 90 gün ertele, bölümleme ve EDR kapalı. Oynat ≈ 9,3 sn; olaylarda 0,6 sn durur; oynatma sonrası değişimde satırlar ~0,1–0,3 sn'de güncellenir, yeniden oynatma 2,2–3,0 sn.
- **Testler:** `lab-recipes.mjs → zeroday` yeniden yazıldı (t2: Hemen, 14 gün test, kaydırıcı 58; t3: seg + edr). Yeni `scripts/lab-accept.mjs` (`test:labs` içinde) V3_6 § 8'in bütün maddelerini dener: varsayılan 40/40 SALDIRI BAŞARILI ve t1; Hemen / 14 gün / 58 → 40/0, 59 → 40/40; yalnız bölümleme 10/10, yalnız EDR 4/4, ikisi 1/1, ikisi + Hemen 1/0 ENGELLENDİ, t2 ve t3; her değişimde satırlar ≤ 1 sn, yeniden oynatma ≤ 3 sn; Bugün hiçbir koşulda 170'i geçmiyor; bayrak gün 190'da ve kesik; gün 0, 60, 100, 159, 170'e atlayıp geri gelince aynı çizim; 1024, 1280, 1920 ve 390 px'te sahne metni çakışması ve taşması yok. Smoke'a zaman çizgisi ve harita sahneleri için etiket çakışması/taşma denetimi eklendi (`SVG_CHECK`).

**Kararlar**
- **Bant adları:** V3_6 “bandın içinde (sığmazsa hemen altında)” diyor; eksendeki olay noktaları bantların içinde durduğu için hiçbir ad noktaya binmeden içeri sığmıyor. Hepsi eksenin hemen altındaki kendi satırında, bandın ortasında (çakışırsa sağa kayar). Altındaki satırlar sırasıyla: gün sayıları, bant adları, Bugün, Yaman.
- **Kendi yazdığım günlük satırları:** V3_6 yalnızca oynatma sonrası değişim satırını veriyor; “1 saniye kuralı” her kontrol değişiminde günlük satırı istediği için şunlar eklendi: oynatmadan önce “ℹ Sen: {kontrol} → Oynat’a bas.”, oynatma sürerken “… → bundan sonraki olaylarda geçerli; geçmiş olaylar değişmez.” (V3_6 “günlükte belirtilir” diyor), “ℹ Sen: Oynat → gün 0’dan 170’e.”, duraklatma/sürdürme ve “ℹ Sen: baştan aldın → gün 0, sonuçlar silindi.”. Gün 0 noktasının baloncuğu için V3_6 § 2 tablosundaki “Açık uzun süre kimse fark etmeden durabilir.” kullanıldı (günlükte gün 0 satırı yok).
- **“Baştan” ve “Özel gecikme”:** V3_6'da “Baştan”ın açıklama satırı ve ⓘ'si, “Özel gecikme”nin açıklama satırı yok (“—”). İçerikte `bare` işaretiyle belirtildi; `check:text` ve `lab-live` bu iki kontrolde satır/ⓘ aramıyor (diğerlerinde kural aynen).
- **Kontrol sorusu geri bildirimi:** V3_6'daki metin iki cümle; `check:text` sınırı bir cümleden iki cümleye çıktı.
- **Geri sarma testi:** V3_6 bunu `test:scenes`'te istiyor; laboratuvar sahnesi yalnızca Sen dene'de açıldığı için `test:labs` içindeki `lab-accept.mjs`'te yapılıyor.
- **Telefon:** sahne 720 × 1180 kendi oranında çizilir (16:9 kutuya sıkışmaz).

### v3.7 · Password laboratuvarı yeniden kurgulandı (DUZELTME madde 6 ✅)

- `#parola-dene` baştan: yeni sahne `scenes/pwlab.js` (eski `hash` sahnesi Saldırı/Önlem adımlarında değişmeden kaldı), mantık `labs/hash.js` baştan, içerik `06-password.js → lab` dosyadaki metinler ve § 4'teki sabit verilerle (MD5 değerleri parolaların gerçek MD5'i, kısaltılmış; bcrypt değerleri her satırda farklı `$2b$12$…` örneği).
- Üç aşama (① Sızıntı → ② Kırma → ③ Giriş) ve tek tablo; oynarken etkin aşama vurgulanır. Sütun 1 saklama yöntemine göre (düz metin kırmızı + “düz metin”; MD5'te ayse.k–emre.s köşeli parantez “aynı Hash → aynı parola”; Salt + bcrypt'te farklı değerler ve kısa süre “Salt: aynı parola, farklı Hash”). Kırma panelinde “8 ekran kartı · {hız} tahmin/sn” (yöntem değişince logaritmik sayarak) ve geçen süre çubuğu; varsayımlar kırma başlığındaki ⓘ'de. Özet satırı ve “ⓘ Gerçekte”. Eski örnek parola seçicisi, sekiz simgeli düzenek, kelime listesi kutusu ve logaritmik çubuk grafik kaldırıldı.
- Oynatma: sızıntı 0,8 sn → süre çubuğu ≈ 4 sn (logaritmik; “anında” kırılanlar ilk anda, 18 saatlik sona doğru) → kırılan her parola mağazada 0,3 sn. Oynatma sonrası değişimde tablo hemen yeni sonuca geçer, değişen satırlar parlar; saklama ya da süre değiştiyse 2. ve 3. aşama, Multi-Factor Authentication değiştiyse yalnız 3. aşama yeniden oynar. Telefonda satırlar kart (Saklanan · Kırıldı mı? · Giriş), sahne 720 × 1560 kendi oranında.
- **Testler:** `lab-recipes.mjs → parola` yeniden yazıldı. `lab-accept.mjs` § 8'i dener: varsayılanla 5 kırık, 5 giriş, SALDIRI BAŞARILI, t1; § 4 tablosunun 12 hücresinin hepsi; MD5'te aynı değer + parantez, bcrypt'te farklı + parantez yok; yöntem değişince sütun 1 ve hız 124 ms'de değişiyor; bcrypt + 1 gün 3 kırık → t2; Multi-Factor Authentication açık → 0 giriş, ENGELLENDİ, t3; durum etiketi 12 hücrenin hiçbirinde tabloyla çelişmiyor; 1024/1280/1920/390'da sahne metni çakışması ve taşması yok.

**Kararlar**
- Multi-Factor Authentication anahtarının kimliği V3_7'deki `mfa` yerine eskisi gibi `ikinci` (`check:terms` kod içindeki “mfa” dizgisini de yakalıyor).
- `{liste}` kırılan parolaların listesi (16 karakterlik parola “••••”). Oynatmadan önce ve oynatma sürerken değişim için günlük satırları eklendi (“1 saniye kuralı”): “ℹ Sen: {kontrol} → Saldırıyı başlat’a bas.”, “… → bundan sonraki aşamalarda geçerli.”.
- t1 balonu (V3_7'de 13 kelime) için `check:text`'teki 12 kelime sınırı 13 oldu.
- Telefonda giriş panelindeki “Multi-Factor Authentication: kapalı” iki satıra bölündü (dar panelden taşıyordu).

### Ortak dünya haritası ve WannaCry haritası (DUZELTME madde 3 ✅, “Ortak” ✅)

- Yeni `stage/worldmap.js`: kıta çizgileri projedeki 5° × 5° kara maskesinden (`stage/globe-land.js`) çıkarılıyor; kıyı kenarları halkalara bağlanıp düz çizgiler sadeleştiriliyor ve iki tur Chaikin yumuşatmasıyla 7 halka, 1056 noktalık path oluyor (Antarktika yok). `worldMap({x, y, w, h})` → `{ project(lat, lon), path }`, `onLand(lat, lon)` çizilen path içinde mi diye bakıyor (İstanbul, Londra, Pekin, Delhi, New York, São Paulo karada; Atlantik, Pasifik, Hint Okyanusu değil).
- WannaCry minisi (`scenes/minis-olay.js`) baştan: ortak harita; 63 nokta dokuz bölgeden kara içinde seçiliyor (en yoğun Avrupa, Rusya, Hindistan, Çin ve Doğu Asya; seyrek Amerika, Afrika, Avustralya), üç dalgada beliriyor, sayaç 0 → 200.000+ bilgisayar’da duruyor (zaman çizelgesi geri sarılabilir). İngiltere kırmızı halka; kesikli ince çizgi haritanın altındaki NHS kutusuna iniyor. NHS kutusu metinleri aynen (“81 / 236 kurum etkilendi”, “≈ 19.000 iptal edilen randevu (tahmin)”; ikinci satır iki satıra bölündü).
- Görsel 400 × 400 kare yerine 533 × 400 görünümle 4:3 kutuyu dolduruyor ve yan sütunun boş yerini kullanıyor (`.incident__visual.is-map`, en çok 40u). Ölçek 1280×720'de 0,38'den 0,57'ye çıktı; yan sütun her boyutta kartın içinde kalıyor (1024: 491/521 px, 1280: 493/519, 1366: 528/561, 1920: 777/836). Olay fotoğrafı sağ üstten sağ alta indi (NHS kutusunun yanında, haritanın altında; künye baloncuğu fotoğrafın üstünde açılıyor).
- Elips kıtalı başka sahne kalmadı: kullanılmayan `worldspread` minisi ve iki dosyadaki elips yardımcıları silindi. Kaminsky ve diğer olaylar V3_8 A'dan beri fotoğraf ya da haritasız çizim kullanıyor.
- **Test:** `npm run smoke` artık `#zeroday-olay`'da kutu–harita arasını (≥ 16 px), noktaların kutu ya da fotoğraf altında kalmamasını, fotoğrafın haritaya ve kutuya binmemesini ve İngiltere çizgisinin hiçbir yazının üstünden geçmemesini beş boyutta denetliyor; geçti. Açık/koyu tema ve 390 px ekran görüntüleri: `v3/dist/shots/x-zeroday-olay-1280-light.png`, `…-1280-dark.png`, `…-390-light.png`.

**Kararlar**
- Natural Earth 110m verisi için `world-atlas` / `topojson-client` kurulumu bu oturumda izin almadı; kıta path'leri projede zaten bulunan kara maskesinden üretildi (ağdan veri yok, ek paket yok). Kıyılar 5°'lik ızgaradan geldiği için sadeleştirilmiş görünür ama kıtalar tanınır; ileride Natural Earth path'i aynı `COAST` biçimine konarak değiştirilebilir.
- Terim düğmesi satır içi blok olduğundan “bir açık (” satır sonunda kalıp “n-day)” alta iniyordu; terimin önündeki açılış ve arkasındaki kapanış işaretleri terimle birlikte kırılmaz bir `span.term-nb` içine alınıyor.

### Fotoğraf künyeleri ⓘ'de ve Ayarlar → Görsel kaynakları'nda (DUZELTME madde 4 ✅)

- Fotoğrafın altındaki iki satır V3_8 A'da kalkmıştı; künye sağ alttaki yarı saydam ⓘ'nin baloncuğunda tek satır: “Fotoğraf: yazar · lisans (bağlantı) · Wikimedia Commons (bağlantı)”. Esc ya da dışarı tıklama kapatır (Esc konu haritasını açmaz). “Temsilî” etiketi Panix, Kaminsky ve WannaCry'da (V3_8 A.2 Kaminsky'yi de ekliyor; sonraki dosya geçerli). WannaCry'daki küçük fotoğrafın baloncuğu fotoğraf genişliğine sıkışmıyor, masaüstünde tek satır.
- **Ayarlar** penceresinin en altında `Görsel kaynakları` bağlantısı: beş fotoğrafın olay adı ve künyesi (`credit()` ⓘ ile aynı), GSAP 3.15.1 (Standard “no charge” lisansı), PixiJS 8.23.0 ve three.js 0.187.0 (MIT) ve yazı tipleri (Inter, Space Grotesk, JetBrains Mono · SIL Open Font License 1.1). Künyeler tek kaynaktan (konuların `incident.photo` alanı); bölünmüş derlemede parça yüklenmeden de listelensin diye `topic-meta.mjs` özetine `photoCredit` eklendi. Kütüphane/yazı tipi satırları `content/credits.js`'te. Ayarlar paneli ekran yüksekliğini aşarsa kendi içinde kayıyor (720 px yükseklikte ve telefonda taşıyordu).
- **Test:** `npm run test:photos` baştan yazıldı: iki çıktı × üç boyut × beş fotoğraf için yükleme, fotoğrafta ⓘ ve “Temsilî” dışında yazı olmaması, Temsilî'nin doğru üç fotoğrafta olması, ⓘ künyesinin metni ve iki bağlantısı (CC lisansı, Commons dosya sayfası, yeni sekme, noopener), baloncuğun ekranda kalması, Esc'in yalnızca baloncuğu kapatması; Ayarlar → Görsel kaynakları'nda beş künye ve kütüphane/yazı tipi satırları. 72 / 72 geçti. Görüntüler: `v3/dist/shots/photo-multi-<boyut>-<konu>.png`, `…-kaynaklar.png`.

### Son durum (toplu düzeltme sonu, 29 Kasım 2026)

- **Bitenler:** V3_4 (hız), V3_8 A (tek sayfa olaylar), V3_8 B (terimler), DUZELTME madde 2 + V3_6, V3_7, madde 3 + “Ortak”, madde 4. DUZELTME_LISTESI'nde 2–7 ve “Ortak” ✅; madde 1 V3_8 kararıyla iptal. Adım kimlikleri ve toplam 85 adım ile 60 dakikalık süre planı değişmedi. Drive_Teslim/ ve bolum-10-siber-saldirilar/ klasörlerine dokunulmadı; canlıya yükleme yapılmadı.
- **Testler (son derlemede, sırayla):** `npm run smoke` · `test:scenes` · `test:labs` · `test:anlatim` · `test:links` · `test:photos` (72/72) · `test:perf` · `test:globe` · `test:load` · `audit` · `check:text` (0 aşım) · `check:terms` (0 hata, 17 uyarı) · `check:glossary` (104 terim, 0 hata, 0 parantez eksiği) geçti. `test:quiz` ilk turda tek maddede kaldı: test varsayılan derlemede `QUIZ_URL`'in boş olduğunu varsayıyordu, oysa `content/closing.js`'te gerçek quiz adresi var (adrese dokunulmadı). Test, adres doluysa QR ve düğme, boşsa yer tutucu bekleyecek şekilde güncellendi; yeniden çalıştırıldı, hepsi geçti.
- **Son denetim düzeltmeleri:** `audit`'in “Puan ve rozet” kuralı sözlükteki CVSS tanımını (V3_8 B.3, aynen) yakalıyordu → `content/glossary.js` istisna. `check:glossary` Password laboratuvarının Hash değerlerini (`bch`, `md5h`) ve Zero-Day kontrolünün `bare` ayarını metin sanıyordu → atlanıyor; ① SIZINTI ② KIRMA ③ GİRİŞ sahne etiketleri izin listesinde. `check:terms` pwlab.js'teki `st.mfa` değişkenini “MFA” sandı → ifade şablon dizgisinin dışına alındı.
- **Derleme (`npm run build`):** `dist/multi` toplam 3586,9 KB (küçültülmüş; ilk yük JS 96,8 KB, CSS 61,6 KB, 13 JS dosyası), `dist/single/index.html` 2902,8 KB.
- **`test:load` önce → sonra** (1,6 Mbps · 150 ms, 3 ölçümün ortancası): başlık görünür 1,65 → 0,87 sn; ad kutusu kullanılabilir 1,65 → 1,81 sn (hedef ≤ 3 sn içinde ama biraz yavaşladı; yazı tipleri ve three ilk parçayla bant genişliğini paylaşıyor); küre görünür 3,13 → 2,93 sn; açılışta aktarılan 496 → 484 KB; Google Fonts isteği 6 → 0; ikinci açılış önce ölçülemiyordu → 0,56 sn; Pixi açılışta yüklenmiyor.
