# V3.5 · Quiz en sonda ve QR kod

İki değişiklik. Bu dosya, V3_4_HIZ.md ile birlikte ya da ondan önce yapılabilir; ikisi birbirine dokunmaz.

1. **Sıra:** Final özet kartı quiz’den **önce** gelir; dersin son adımı Ders sonu quiz’idir.
2. **QR kod:** Ders sonu quiz’i ekranında, Google Forms bağlantısına götüren büyük bir QR kod görünür.

## 1. Yeni sıra

`src/js/content/flow.js` kapanışı:

```
… final → matris → ozet → quiz
```

| Adım | id | Tür | Konuşmacı | Süre |
|---|---|---|---|---|
| Kapanış tablosu | `matris` | matrix | 2 | 1 dk |
| Final özet kartı | `ozet` | summary | 2 | 0,75 dk |
| Ders sonu quiz’i | `quiz` | quizlink | 2 | 4 dk |

- Toplam süre 60 dk kalır (eski quiz 4,75 dk = yeni özet 0,75 + quiz 4). `ozet` artık kendi süresi olan bir adımdır; `seg: 'quiz'` kaldırılır.
- **Adım kimlikleri değişmez** (`#ozet`, `#quiz`). Toplam adım sayısı 85 kalır. Konu haritasında sıra da Final özet kartı → Ders sonu quiz’i olur.
- `quiz` son adımdır: → / Boşluk / sola kaydırma orada hiçbir şey yapmaz (şimdiki son adım davranışıyla aynı).

### Konuşmacı notları

- `ozet`: “Şimdi final özet kartınızı açın; kartta 11 konunun hepsi tamamlandı görünmeli. Eksik konu varsa ders sonunda konu haritasından (Esc) dönüp tamamlayabilirsiniz. Kartın ekran görüntüsünü alın, sonra quiz’e geçiyoruz.”
- `quiz`: “Quiz 20 sorudan oluşuyor. Telefonunuzla ekrandaki QR kodu okutun ya da kendi ekranınızdaki düğmeye basın. Kalan sürede başlayın; bitmeyen ders sonunda tamamlar. Sorulara geçebiliriz. Zaman sıkışırsa quiz ders sonrasına kalabilir.”

### Ekran metinleri

**Final özet kartı (`summary.js`):** Kartın ve ekran görüntüsü ipucunun altına büyük birincil düğme: `Ders sonu quiz’ine geç →` (`goTo(indexOf('quiz'))`).

**Ders sonu quiz’i (`quizlink.js`):**
- “Final özet kartımı göster” düğmesi kaldırılır. Yerine ikincil, küçük bir bağlantı: `← Final özet kartı`.
- Alt metin: `Bütün kartların ekran görüntülerini Word belgene koy ve Drive klasörüne yükle.` aynen kalır.
- Gizlilik satırı aynen kalır.

## 2. QR kod

### Nasıl üretilir?

CSP dış adrese izin vermez (`img-src 'self' data:`, `connect-src 'self'`) ve site çevrim dışı da çalışmalıdır. Bu yüzden QR kod **derleme sırasında** SVG olarak üretilir; çalışma anında dış servis ya da QR kütüphanesi kullanılmaz.

- devDependency: `qrcode` (MIT). Sürüm `package.json`’a sabit yazılır.
- `build.mjs`, `content/closing.js`’ten `QUIZ_URL`’i okur. Doluysa `QRCode.toString(QUIZ_URL, { type: 'svg', errorCorrectionLevel: 'M', margin: 4, color: { dark: '#000000', light: '#ffffff' } })` ile SVG üretir ve uygulamaya derleme sabiti olarak verir (esbuild `define` ya da üretilmiş küçük bir modül, örneğin `src/js/content/quiz-qr.gen.js`; bu dosya `.gitignore`’a eklenir).
- `dist/multi` ve `dist/single` ikisinde de QR aynı SVG’dir (satır içi; ayrı dosya yok).
- `npm run dev` da QR’ı üretir; `closing.js` değişince yeniden üretilir.
- `QUIZ_URL` boşsa QR üretilmez.

### Görünüm

| Durum | Ekranda |
|---|---|
| `QUIZ_URL` dolu, geniş ekran (≥ 700 px) | Solda başlık, `Quiz’e git` düğmesi ve “Telefonunun kamerasıyla QR kodu okut.” satırı; sağda QR kod. Altında bağlantı düz metin olarak, mono yazıyla (örneğin `forms.gle/AbC123`; `https://` gösterilmez). |
| `QUIZ_URL` dolu, dar ekran / telefon (< 700 px) | Önce `Quiz’e git` düğmesi; QR düğmenin altında, daha küçük (öğrenci zaten telefondan bakıyor, düğmeye basması yeterli). |
| `QUIZ_URL` boş | QR yok. Şimdiki gibi `Bağlantı ders sırasında paylaşılacak.` yazar. |

- QR boyutu: geniş ekranda ekran yüksekliğinin yaklaşık %45’i, en az 260 px, en çok 420 px. Projeksiyonda sınıfın arkasından okunabilmeli.
- QR **her temada siyah üzerine beyaz** kalır (koyu temada da beyaz kutu içinde). Kenarında 4 modüllük boşluk; çerçeve yok ya da çok ince.
- QR, düğmeyle aynı bağlantıya gider. Tıklanınca da yeni sekmede formu açar (`<a target="_blank" rel="noopener">` içinde).
- Erişilebilirlik: `role="img"`, `aria-label="Ders sonu quiz’i için QR kod: forms.gle/…"`.
- Hareketi azalt kapalıyken QR bir kez yumuşakça belirir (300 ms); başka animasyon yok.

### Not (kullanıcıya)

Google Forms’ta **Gönder → bağlantı → “URL’yi kısalt”** seçilip `forms.gle/…` kısa bağlantısı `QUIZ_URL`’e yazılmalıdır. Kısa bağlantı daha seyrek, daha kolay okunan bir QR verir.

## 3. Kabul ölçütleri

- Konu haritasında ve adım sırasında son iki adım: Final özet kartı, Ders sonu quiz’i. `#ozet` ve `#quiz` adresleri doğrudan açılıyor.
- Özet kartındaki `Ders sonu quiz’ine geç →` quiz’e, quiz’deki `← Final özet kartı` özete gidiyor.
- Quiz son adım; → tuşu bir şey yapmıyor, adım sayacı `85 / 85`.
- Toplam süre 60 dk; `ozet` 0,75, `quiz` 4 dk.
- `QUIZ_URL` geçici olarak `https://forms.gle/test123` yapılıp derlenince QR görünüyor ve bir QR okuyucuyla (örneğin `jsQR` ile test içinde, ya da `zbarimg` varsa) çözüldüğünde tam olarak aynı adres çıkıyor. Test bitince `QUIZ_URL` eski değerine döner.
- `QUIZ_URL` boşken QR yok, yer tutucu metin var, konsolda hata yok.
- Açık ve koyu temada QR siyah-beyaz; 1024, 1280, 1920 genişlikte ve 390 px telefonda taşma yok (`npm run smoke`).
- `dist/single/index.html` internetsiz açıldığında QR görünüyor.
- CSP değişmedi; dış istek yok.
- Mevcut bütün testler geçiyor.

## 4. Teslim

- ILERLEME.md’ye “v3.5 · Quiz en sonda ve QR kod” bölümü.
- Kullanıcıya: form bağlantısını `QUIZ_URL`’e yazıp `npm run build` çalıştırması ve `dist\multi`’yi Cloudflare’e yüklemesi gerektiği hatırlatılır.
