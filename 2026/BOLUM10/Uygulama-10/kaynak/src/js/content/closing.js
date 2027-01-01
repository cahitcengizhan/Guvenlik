// Kapanış: matris, Radar etkinliği, final özet kartı ve quiz bağlantısı (V3_ICERIK.md § 6, V3_5_QUIZ_SON.md).
// Ders sırasında paylaşılacak Google Forms bağlantısı. Boşsa ekranda yer tutucu metin çıkar, QR üretilmez.
// Google Forms'ta Gönder → bağlantı → “URL’yi kısalt” ile alınan forms.gle/… kısa bağlantısı daha seyrek, kolay okunan bir QR verir.
export const QUIZ_URL = 'https://forms.gle/tZmR2o9Rq7Xpf8Nv5';

export const MATRIX = {
  title: 'Saldırı–savunma özeti',
  head: ['Saldırı', 'Kullandığı zayıflık', 'Temel önlem'],
  rows: [
    ['DoS / DDoS', 'Sınırlı kaynak: hat, CPU, bağlantı', 'Trafik temizleme, CDN, hız sınırlama'],
    ['SYN Flood', 'Doğrulamadan tutulan bağlantı', 'SYN cookies'],
    ['Spoofing', 'Doğrulanmayan kaynak adresi', 'BCP38, SPF · DKIM · DMARC'],
    ['DNS', 'İmzasız, tahmin edilebilir cevap', 'Rastgele port, DNSSEC'],
    ['ARP Poisoning', 'Doğrulanmayan ARP cevabı', 'DAI, HTTPS'],
    ['Password', 'Kısa ve tekrar kullanılan parola', 'Uzun parola, bcrypt / Argon2id, Multi-Factor Authentication'],
    ['Replay', 'Tazeliği kontrol edilmeyen mesaj', 'Nonce, zaman damgası, Kerberos'],
    ['Hijacking', 'Cookie’nin taşıyıcı belirteç olması', 'HttpOnly · Secure · SameSite, HSTS'],
    ['Zero-Day', 'Yaması olmayan açık', 'Katmanlı savunma, EDR, hızlı yama'],
    ['Memory / Buffer', 'Sınır kontrolünün olmaması', 'Canary, ASLR, DEP/NX, bellek güvenli dil'],
  ],
  footer: 'Saldırı, protokolün doğrulamadığı şeyi kullanır; önlem o eksik doğrulamayı ekler.',
};

export const RADAR = {
  title: 'Şu anda dünyada: Cloudflare Radar',
  url: 'https://radar.cloudflare.com', shown: 'radar.cloudflare.com',
  steps: [
    ['Security → Network layer: en sık 3 saldırı yöntemini bul.', 'SS-1.1'],
    ['Security → Application layer: en çok hedef ve kaynak olan 3 ülkeyi bul.', 'SS-1.2'],
    ['Konum olarak Turkey seç: en sık saldırı yöntemi hangisi?', 'SS-1.3'],
  ],
  foot: 'Kaynak ülke, saldırganın ülkesi değildir: trafik Botnet’ten gelir ve adresler sahtelenebilir.',
  seconds: 420,
};

// Dersin son adımı (V3_5). QUIZ_URL doluysa build.mjs derleme sırasında QR kodunu üretir.
export const QUIZ = {
  title: 'Ders sonu quiz’i',
  go: 'Quiz’e git',
  scan: 'Telefonunun kamerasıyla QR kodu okut.',
  qrLabel: 'Ders sonu quiz’i için QR kod',
  pending: 'Bağlantı ders sırasında paylaşılacak.',
  foot: 'Bütün kartların ekran görüntülerini Word belgene koy ve Drive klasörüne yükle.',
  back: '← Final özet kartı',
  privacy: 'Bu site ad ve numaranı yalnızca senin tarayıcında saklar; hiçbir yere göndermez.',
};

export const SUMMARY = { title: 'BT3051 · Bölüm 10 · Siber Saldırılar', next: 'Ders sonu quiz’ine geç →' };
