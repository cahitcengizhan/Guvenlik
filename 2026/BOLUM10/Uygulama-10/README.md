# 10. Bölüm · Siber Saldırılar ve Saldırı Teknikleri

**BT3051 Bilişim Güvenliği** dersinin 10. bölümü için hazırlanan etkileşimli ders sitesi, konu raporu ve uygulama raporu.

- **Canlı site:** https://sibersaldiriteknikleri.pages.dev
- **Hazırlayanlar:** Mehmet Ali Genç (100223001), Umut Sarıdere (100223009) · BÖTE 4. sınıf
- **Ders:** BT3051 Bilişim Güvenliği · Cahit Cengizhan
- **Dönem:** 2026–2027 Güz · sunum tarihi 30 Kasım 2026

## Ne var?

**Siber Saldırı Simülatörü**, bölümün sunumu olarak da kullanılan bir web sitesidir. Ders 60 dakikada, 85 adımda bu siteden anlatılır; öğrenciler aynı siteyi kendi cihazlarında açıp her konunun sonundaki uygulamayı kendileri yapar.

| 10.1 · Ağın kapasitesi ve kaynak adresi | 10.2 · Ad çözümleme ve kimlik doğrulama | 10.3 · Oturumlar ve yazılım hataları |
|---|---|---|
| DoS / DDoS | DNS | Hijacking |
| SYN Flood | ARP Poisoning | Zero-Day |
| Spoofing | Password | Memory / Buffer |
| | Replay | Final: Saldırı zinciri |

Her konu yedi adımdan oluşur: **Nedir? → Kavram → Saldırı → Önlem → Gerçek olay → Sen dene → Kart**. Sen dene adımında öğrenci saldırıyı çalıştırır, sonucu canlı izler ve saldırıyı durduracak önlemi kendisi bulur. Konunun sonunda adının ve sonuçlarının yazdığı kartın ekran görüntüsünü alır.

Bütün saldırılar tarayıcıda çalışan **benzetimlerdir**; site ağ trafiği üretmez ve gerçek saldırı aracı içermez. Öğrenci bilgileri yalnızca kendi tarayıcısında saklanır.

## Klasörler

```
Uygulama-10/
├── README.md           bu dosya
├── KURULUM.md          kurulum, derleme, yayımlama ve içerik düzenleme rehberi
├── kaynak/             sitenin kaynak kodları (npm projesi)
└── tasarim/            sitenin tasarım ve içerik belgeleri, geliştirme günlüğü
```

## Hızlı başlangıç

```
cd kaynak
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/multi → yayın, dist/single → çevrim dışı tek dosya
```

Ayrıntılar için [KURULUM.md](KURULUM.md). Raporlar (Word) ve çevrim dışı tek dosya sunum bir üst klasördedir: [BOLUM10](../).

## Teknolojiler

Saf JavaScript (ES modülleri) · esbuild · GSAP · PixiJS · three.js · qrcode · Cloudflare Pages. Sunucu tarafı kod ve veritabanı yoktur.

## Lisanslar

Kütüphaneler kendi lisanslarıyla dağıtılır (GSAP Standard “No Charge”, PixiJS MIT, three.js MIT; yazı tipleri SIL Open Font License 1.1). Gerçek olay fotoğrafları Wikimedia Commons’tan, CC BY / CC BY-SA lisanslıdır; künyeleri sitede (Ayarlar → Görsel kaynakları) ve `tasarim/ILERLEME.md` içinde yazar.
