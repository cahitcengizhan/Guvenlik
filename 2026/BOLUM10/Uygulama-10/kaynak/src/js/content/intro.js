// Açılış ve gündem metinleri (V3_ICERIK.md § 3.1–3.2).
export const INTRO = {
  eyebrow: 'BT3051 · Bilişim Güvenliği · Bölüm 10',
  title: 'Siber Saldırılar ve Saldırı Teknikleri',
  counter: { value: 18.2, shown: '18,2 milyon', sub: 'Cloudflare’in 2026’nın üçüncü çeyreğinde engellediği ağ katmanı DDoS saldırısı · saatte yaklaşık 8.226' },
  source: 'Kaynak: Cloudflare DDoS Tehdit Raporu, 2026 Q3',
  parts: [
    '10.1 · DoS / DDoS, SYN Flood ve Spoofing',
    '10.2 · DNS, ARP Poisoning, Password ve Replay',
    '10.3 · Hijacking, Zero-Day ve Memory / Buffer',
  ],
  nameHint: 'Kartlarında görünsün: ad soyad · numara',
};

export const AGENDA = {
  title: 'Her saldırıda üç soru',
  boxes: ['Nasıl çalışıyor?', 'Gerçekte nerede yaşandı?', 'Nasıl önleniyor?'],
  // “doğrulamadığı” kelimesinin altı çizilir.
  footer: ['Ortak nokta: Bu saldırıların çoğu, protokolün ', 'doğrulamadığı', ' bir bilgiyi kullanır.'],
};
