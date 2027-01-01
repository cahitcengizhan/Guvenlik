// Bölüm başlıkları ve bölüm sonu özetleri (V3_ICERIK.md § 3.3, 10.1/10.2/10.3 özetleri).
export const PARTS = [
  {
    no: '10.1', title: 'Ağın kapasitesi ve kaynak adresi', topics: ['dos', 'syn', 'spoof'],
    recap: {
      title: '10.1’de gördük',
      rows: [
        'DoS / DDoS · sınırlı kaynak → trafik temizleme, CDN, BCP38',
        'SYN Flood · doğrulamadan tutulan bağlantı → SYN cookies',
        'Spoofing · doğrulanmayan kaynak adresi → BCP38, SPF · DKIM · DMARC',
      ],
    },
  },
  {
    no: '10.2', title: 'Ad çözümleme ve kimlik doğrulama', topics: ['dns', 'arp', 'parola', 'replay'],
    recap: {
      title: '10.2’de gördük',
      rows: [
        'DNS · imzasız cevap → rastgele port, DNSSEC',
        'ARP Poisoning · doğrulanmayan ARP cevabı → DAI, HTTPS',
        'Password · kısa ve tekrar kullanılan parola → Salt, bcrypt, Multi-Factor Authentication',
        'Replay · tazeliği kontrol edilmeyen mesaj → nonce, Kerberos',
      ],
    },
  },
  {
    no: '10.3', title: 'Oturumlar ve yazılım hataları', topics: ['hijack', 'zeroday', 'bellek'],
    recap: {
      title: '10.3’te gördük',
      rows: [
        'Hijacking · Cookie’nin taşıyıcı belirteç olması → HttpOnly · Secure · SameSite, HSTS',
        'Zero-Day · yaması olmayan açık → katmanlı savunma, EDR, hızlı yama',
        'Memory / Buffer · sınır kontrolü yok → canary, ASLR, DEP/NX, bellek güvenli dil',
      ],
    },
  },
];
