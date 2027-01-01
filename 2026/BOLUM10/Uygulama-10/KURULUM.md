---
title: "Siber Saldırı Simülatörü – Kurulum Rehberi"
subtitle: "BT3051 Bilişim Güvenliği · 10. Bölüm: Siber Saldırılar ve Saldırı Teknikleri"
author: "Mehmet Ali Genç (100223001) · Umut Sarıdere (100223009)"
date: "Kasım 2026"
lang: tr-TR
---

# 1. Bu rehber ne anlatıyor?

Bu rehber, 10. bölüm için geliştirilen **Siber Saldırı Simülatörü** sitesinin kaynak kodlarının bir bilgisayarda nasıl çalıştırılacağını, nasıl derleneceğini, nasıl yayımlanacağını ve içeriğinin nasıl düzenleneceğini anlatır.

- **Canlı adres:** <https://sibersaldiriteknikleri.pages.dev>
- **Sitenin amacı:** 10. bölümdeki on saldırı tekniğini (DoS/DDoS, SYN Flood, Spoofing, DNS, ARP Poisoning, Password, Replay, Hijacking, Zero-Day, Memory/Buffer) ve final saldırı zincirini, ders boyunca projeksiyonda ve öğrencilerin kendi cihazlarında etkileşimli olarak anlatmak.
- **Önemli:** Sitedeki bütün saldırılar tarayıcının içinde çalışan **benzetimlerdir**. Site ağ trafiği üretmez, gerçek bir saldırı aracı içermez ve sunucuya veri göndermez. Öğrencinin adı, numarası ve ilerlemesi yalnızca kendi tarayıcısında (localStorage) saklanır.

Siteyi yalnızca **kullanmak** isteyen biri için kurulum gerekmez: canlı adres açılır ya da aşağıdaki çevrim dışı dosya kullanılır.

## Hiç kurulum yapmadan açmak (çevrim dışı tek dosya)

**BOLUM10_Sunum.html** (teslim klasöründeki adıyla Site_Cevrimdisi.html) dosyası, bütün kodların, görsellerin ve kütüphanelerin içine gömüldüğü tek bir dosyadır (yaklaşık 2,9 MB). Dosya bilgisayara indirilip çift tıklanınca tarayıcıda açılır; internet gerekmez. İlk ekranın yazı tipleri dosyaya gömülüdür, gömülü olmayanların yerine sistem yazı tipi kullanılır.

# 2. Gerekenler

| Gereksinim | Sürüm | Açıklama |
|---|---|---|
| Node.js | 20 veya üzeri (geliştirmede 22 kullanıldı) | <https://nodejs.org> adresinden **LTS** sürümü indirilip kurulur. npm, Node.js ile birlikte gelir. |
| Tarayıcı | Güncel Chrome, Edge, Firefox veya Safari | Siteyi açmak için. |
| Google Chrome | İsteğe bağlı | Yalnızca otomatik testler için (Bölüm 8). |
| Git | İsteğe bağlı | Ortak depodan indirmek için. Zip dosyası kullanılıyorsa gerekmez. |
| Cloudflare hesabı | İsteğe bağlı | Yalnızca siteyi kendi adresinizde yayımlamak için (Bölüm 5). |

Kurulumun doğru olduğunu görmek için bir komut satırı (Windows’ta **PowerShell** ya da **Komut İstemi**, macOS’ta **Terminal**) açılıp şu komutlar yazılır:

```
node -v
npm -v
```

Her ikisi de bir sürüm numarası yazmalıdır (örneğin `v22.11.0` ve `10.9.0`).

# 3. Kaynak kodların indirilmesi

**Zip dosyasından:** `BOLUM10_Kaynak_Kodlari.zip` bir klasöre çıkarılır. İçindeki `kaynak` klasörü sitenin kaynak kodlarıdır.

**Ortak Git deposundan:**

```
git clone https://github.com/cahitcengizhan/Guvenlik.git
cd Guvenlik/2026/BOLUM10/Uygulama-10/kaynak
```

Bundan sonraki bütün komutlar **`kaynak` klasörünün içinde** çalıştırılır (`package.json` dosyasının bulunduğu klasör).

# 4. Çalıştırma

## 4.1. Bağımlılıkların kurulması (bir kez)

```
npm install
```

Bu komut `package.json` dosyasında yazan kütüphaneleri `node_modules` klasörüne indirir (yaklaşık 160 MB, internet gerekir). Kullanılan kütüphaneler:

| Paket | Sürüm | Ne için? |
|---|---|---|
| esbuild | 0.28.2 | Kodları paketleyip küçültür, geliştirme sunucusunu çalıştırır. |
| gsap | 3.15.1 | Zaman çizelgeli animasyonlar (ileri/geri sarılabilir sahneler). |
| pixi.js | 8.23.0 | Çok sayıda paketin hareket ettiği yoğun sahneler (DDoS, SYN Flood). |
| three | 0.187.0 | Açılış ekranındaki üç boyutlu küre. |
| @fontsource/inter, space-grotesk, jetbrains-mono | 5.3.0 | Yazı tipleri; derlemede sitenin kendi dosyalarına kopyalanır. |
| qrcode | 1.5.4 | Quiz bağlantısının QR kodunu derleme sırasında üretir. |
| puppeteer-core | 25.17.0 | Yalnızca otomatik testler. |
| jsqr | 1.4.0 | Yalnızca quiz testi (QR kodunu okur). |

## 4.2. Geliştirme sunucusu

```
npm run dev
```

Komut kodları derler ve <http://localhost:5173> adresinde yerel bir sunucu açar. Bu adres tarayıcıda açılır. Kaynak dosyalarda yapılan her değişiklikte site kendiliğinden yeniden derlenir; sayfayı yenilemek yeterlidir. Sunucuyu durdurmak için komut satırında **Ctrl + C** basılır.

> `localhost:5173` açılmazsa `http://127.0.0.1:5173` denenir. 5173 portu başka bir program tarafından kullanılıyorsa o program kapatılır.

## 4.3. Yayın için derleme

```
npm run build
```

Komut iki çıktı üretir:

| Çıktı | İçerik | Ne için kullanılır? |
|---|---|---|
| `dist/multi/` | `index.html`, adı içeriğine göre değişen `app.XXXX.js`, `part.XXXX.js` ve `app.XXXX.css`, `vendor/` (kütüphaneler), `fonts/` (yazı tipleri), `assets/olaylar/` (fotoğraflar), `_headers` (güvenlik başlıkları) | **Canlı yayın.** Bu klasörün içeriği web sunucusuna yüklenir. |
| `dist/single/index.html` | Her şeyin gömülü olduğu tek dosya | Çevrim dışı yedek (BOLUM10_Sunum.html). |

`dist/multi` bir web sunucusu üzerinden açılmalıdır; `index.html` dosyasına çift tıklamak yerine Bölüm 4.2’deki sunucu ya da tek dosya sürümü kullanılır.

# 5. Cloudflare Pages’e yayımlama

Site Cloudflare Pages’te ücretsiz olarak yayımlanmaktadır. Yeni bir sürüm yayımlamak için:

1. `npm run build` çalıştırılır.
2. <https://dash.cloudflare.com> adresinde hesaba girilir.
3. **Workers & Pages** → **sibersaldiriteknikleri** projesi açılır.
4. **Create deployment** düğmesine basılır.
5. Bilgisayardaki `kaynak/dist/multi` klasörü sayfaya **sürüklenip bırakılır**. Klasörün kendisi değil, içindeki dosyalar yüklenir; `index.html` en üst düzeyde olmalıdır. Projenin tamamı ya da `node_modules` yüklenmez.
6. **Save and Deploy** ile yayımlanır. Birkaç saniye içinde canlı adres güncellenir.

**Önce denemek için:** Yükleme ekranında ortam olarak **Preview** ve dal adı olarak `test` seçilirse site canlı adresi değiştirmeden ayrı bir önizleme adresinde yayımlanır.

**Geri almak için:** Projenin **Deployments** sekmesinde önceki bir sürümün yanındaki menüden **Rollback to this deployment** seçilir.

**İlk kez yeni bir projede yayımlamak:** Workers & Pages → **Create** → **Pages** → **Upload assets** seçilir, proje adı yazılır (adres `<proje-adı>.pages.dev` olur) ve `dist/multi` klasörü yüklenir.

> `dist/multi/_headers` dosyası Cloudflare Pages tarafından okunur ve sitenin güvenlik başlıklarını (CSP, X-Content-Type-Options, Referrer-Policy, önbellek süreleri) ayarlar. Başka bir sunucuya (örneğin GitHub Pages, Netlify ya da okul sunucusu) yüklenirse bu başlıklar o sunucunun kendi ayarlarıyla verilmelidir; site başlıklar olmadan da çalışır.

# 6. İçeriğin düzenlenmesi

Sitedeki bütün metinler koddan ayrı, içerik dosyalarında durur. Metin değiştirmek için kod bilgisi gerekmez; ilgili dosyadaki tırnak içindeki yazı değiştirilir, `npm run dev` ile kontrol edilir ve `npm run build` ile yeniden derlenir.

| Ne değiştirilecek? | Dosya |
|---|---|
| Bir konunun tanımı, kavram, saldırı, önlem ve gerçek olay metinleri, Sen dene görevleri, kontrol sorusu, meydan okumalar, karttaki “Öğrendiğim” cümlesi | `src/js/content/topics/01-dos-ddos.js` … `10-memory.js` |
| Final saldırı zinciri | `src/js/content/topics/final-chain.js` |
| Dersin sırası, adımların süreleri ve konuşmacı notları | `src/js/content/flow.js` |
| 10.1 / 10.2 / 10.3 başlıkları ve bölüm özetleri | `src/js/content/parts.js` |
| Açılış ekranı | `src/js/content/intro.js` |
| Kapanış tablosu, Radar etkinliği, quiz ekranı | `src/js/content/closing.js` |
| Terimlerin üzerine gelince çıkan açıklamalar | `src/js/content/glossary.js` |

**Quiz bağlantısını eklemek:** Google Forms bağlantısı `src/js/content/closing.js` dosyasının en üstündeki satıra yazılır:

```
export const QUIZ_URL = 'https://forms.gle/....';
```

Bağlantı doluysa derleme sırasında QR kodu da üretilir ve quiz ekranında gösterilir. Değer boş bırakılırsa quiz ekranında “Bağlantı ders sırasında paylaşılacak.” yazar.

**Yeni bir ders yılı için:** Tarih, sayı ve istatistik içeren metinler (açılış ekranındaki saldırı sayısı, Radar etkinliğinin konuşmacı notu, gerçek olayların “Rekor” kartları) güncel kaynaklara göre yenilenmelidir. Konu metinleri değiştirildikten sonra Bölüm 8’deki `check:text` ve `test:anlatim` komutları çalıştırılarak metinlerin ekrana sığdığı kontrol edilir.

# 7. Klasör yapısı

```
kaynak/
├── package.json            npm komutları ve kütüphane sürümleri
├── package-lock.json       kütüphanelerin kesin sürümleri
├── scripts/
│   ├── build.mjs           derleme ve geliştirme sunucusu
│   └── *.mjs               otomatik testler (Bölüm 8)
└── src/
    ├── index.html          sayfa iskeleti
    ├── css/                görünüm (tema, düzen, bileşenler)
    ├── assets/olaylar/     gerçek olay fotoğrafları (Wikimedia Commons)
    ├── vendor/             kütüphaneler (derlemede kopyalanır)
    └── js/
        ├── main.js         giriş noktası
        ├── content/        BÜTÜN METİNLER (Bölüm 6)
        ├── parts/          bölümlerin ayrı yüklenen parçaları
        ├── core/           durum, olaylar, yardımcılar
        ├── deck/           adım sistemi, klavye, konu haritası
        ├── stage/          sahne çizimi (SVG + Pixi)
        ├── scenes/         konu animasyonları
        ├── labs/           Sen dene laboratuvarları
        └── ui/             görevler, kontroller, kart, ayarlar
```

Kod bileşenlere ayrılmıştır: her konunun metni `content/topics/`, animasyonu `scenes/`, laboratuvarı `labs/` altında kendi dosyasındadır. Yeni bir konu eklemek için bu üç klasöre birer dosya eklenir ve konu `content/flow.js` içindeki sıraya yazılır.

# 8. Otomatik testler (isteğe bağlı)

Testler Google Chrome’u arka planda açarak siteyi gerçekten oynatır. Chrome varsayılan olarak `C:/Program Files/Google/Chrome/Application/chrome.exe` konumunda aranır; başka bir yerdeyse `CHROME` ortam değişkeniyle belirtilir:

```
# Windows PowerShell
$env:CHROME = "C:\...\chrome.exe"
# macOS / Linux
export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

| Komut | Ne kontrol eder? |
|---|---|
| `npm run smoke` | Bütün adımlar beş ekran boyutunda açılıyor mu, taşma var mı, kısayollar çalışıyor mu? |
| `npm run test:scenes` | Animasyonlar ileri ve geri sarılınca aynı duruma geliyor mu? |
| `npm run test:labs` | Her Sen dene görevinin her kabul edilen çözümü çalışıyor mu? |
| `npm run test:anlatim` | Anlatım metinleri ekrana sığıyor mu? |
| `npm run test:links` | Gerçek olay kaynak bağlantıları açılıyor mu? (İnternet gerekir.) |
| `npm run test:photos` | Fotoğraflar ve lisans künyeleri yerinde mi? |
| `npm run test:perf` | Yoğun sahnelerde kare hızı yeterli mi? |
| `npm run test:globe` | Açılış küresi çalışıyor mu? |
| `npm run test:quiz` | Quiz adımı ve QR kodu doğru mu? |
| `npm run test:load` | Açılış hızı hedefin içinde mi? |
| `npm run audit` | Erişilebilirlik ve genel denetim |
| `npm run check:text` | Metinlerde yazım kuralları ve uzunluk sınırları |
| `npm run check:glossary` | Terimler sözlüğü eksiksiz mi? |
| `npm run check:terms` | Terim adlarının tutarlılığı (Router, Switch, Cookie, Multi-Factor Authentication …) |

# 9. Güvenlik ve lisanslar

- **İçerik güvenliği politikası (CSP):** Site yalnızca kendi dosyalarındaki betikleri çalıştırır (`script-src 'self'`), başka sitelere veri göndermez (`connect-src 'self'`) ve başka bir sitenin içine gömülemez (`frame-ancestors 'none'`). Pixi’nin `eval` kullanmayan eklentisi bu yüzden eklenmiştir.
- **Kişisel veri:** Ad, numara ve ilerleme tarayıcının `localStorage` alanında `bt3051sim3` anahtarıyla tutulur. Ayarlar → İlerlemeyi sıfırla ile silinir.
- **Kütüphane lisansları:** GSAP (Standard “No Charge” lisansı), PixiJS (MIT), three.js (MIT). Lisans metinleri `src/vendor/LICENSE-*.txt` dosyalarındadır.
- **Fotoğraflar:** `src/assets/olaylar/` altındaki beş fotoğraf Wikimedia Commons’tandır (CC BY 2.0, CC BY-SA 3.0 ve CC BY-SA 4.0). Her fotoğrafın yazarı, lisansı ve kaynak sayfası sitede fotoğrafın altında ve `tasarim/ILERLEME.md` dosyasında yazar. Haber ya da kişi fotoğrafı kullanılmamıştır.
- **Yazı tipleri:** Space Grotesk, Inter ve JetBrains Mono (SIL Open Font License 1.1); sitenin kendi dosyalarından yüklenir, Google Fonts kullanılmaz.

# 10. Sık karşılaşılan sorunlar

| Sorun | Çözüm |
|---|---|
| `'npm' is not recognized` / `komut bulunamadı` | Node.js kurulmamış ya da kurulumdan sonra komut satırı yeniden açılmamış. Node.js kurulur ve komut satırı kapatılıp açılır. |
| `npm install` hata veriyor | İnternet bağlantısı kontrol edilir. Komutun `package.json` dosyasının bulunduğu klasörde çalıştırıldığından emin olunur. Gerekirse `node_modules` klasörü silinip komut tekrarlanır. |
| `localhost:5173` açılmıyor | `npm run dev` komutunun çalışmaya devam ettiği kontrol edilir; `http://127.0.0.1:5173` denenir. |
| Cloudflare’de site boş sayfa açıyor | `dist/multi` klasörünün **içindeki** dosyalar yüklenmemiş, klasörün kendisi bir alt klasör olarak yüklenmiş olabilir. `index.html` en üst düzeyde olacak şekilde yeniden yüklenir. |
| Değişiklik canlı sitede görünmüyor | `npm run build` çalıştırılıp yeni `dist/multi` yüklendiği kontrol edilir; tarayıcıda **Ctrl + F5** ile sayfa yenilenir. |
| `*.pages.dev` bir ağda açılmıyor | Mobil veriyle denenir. Açılmazsa çevrim dışı tek dosya kullanılır ya da `dist/multi` başka bir sunucuya yüklenir. |
| Testler “Chrome bulunamadı” diyor | `CHROME` ortam değişkeni Bölüm 8’deki gibi ayarlanır. |
