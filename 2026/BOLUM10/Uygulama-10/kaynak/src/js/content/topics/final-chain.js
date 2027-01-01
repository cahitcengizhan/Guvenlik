// Final · Saldırı zinciri (V3_ICERIK.md § 5). Anlatımda 4 hazır senaryo beat olarak oynar; Sen dene'de öğrenci
// en fazla 3 savunma seçip zinciri oynatır. Sahne scenes/chain.js, Sen dene labs/chain.js.
export default {
  id: 'final', no: 11, part: 3, title: 'Saldırı zinciri', speaker: 2, minutes: 3,
  links: [
    ['Phishing e-postası', 'Çalışan sahte “parola süresi doldu” e-postasını açar'],
    ['Çalınan parola', 'Sahte sayfaya yazılan parolayla giriş'],
    ['Oturum Cookie’si', 'Gerçek sitedeki XSS ile çalınan Cookie'],
    ['Pass-the-hash', 'Bellekten alınan NT Hash ile dosya sunucusuna'],
    ['Bellek açığı', 'Veritabanı sunucusunda buffer overflow'],
  ],
  // Savunma → kestiği halka (0 tabanlı); DAI hiçbir halkayı kesmez.
  defenses: [
    { id: 'filter', name: 'E-posta filtresi', desc: 'Bilinen Phishing kampanyalarını gelen kutusuna varmadan ayıklar', cuts: 0 },
    { id: 'ikinci', name: 'Multi-Factor Authentication', desc: 'Parolayla girişte ikinci doğrulama ister', cuts: 1 },
    { id: 'httponly', name: 'HttpOnly', desc: 'Cookie’yi sayfadaki betiklerden gizler', cuts: 2 },
    { id: 'dai', name: 'DAI', desc: 'Sahte ARP cevaplarını düşürür', cuts: -1 },
    { id: 'kerberos', name: 'Kerberos (NTLM kapalı)', desc: 'Pass-the-hash yolunu kapatır', cuts: 3 },
    { id: 'aslr', name: 'ASLR', desc: 'Bellek adreslerini her çalıştırmada değiştirir', cuts: 4 },
  ],
  losses: ['Kullanıcı Phishing’e kandı', 'E-posta ve belgeler', 'Dosya sunucusu', 'Müşteri veritabanı'],
  story: {
    scene: 'chain',
    beats: [
      { id: 'b1', set: [], say: 'Savunmasız kurum: tek bir Phishing e-postası müşteri veritabanına kadar gitti.' },
      { id: 'b2', set: ['ikinci'], say: 'Multi-Factor Authentication parolayı durdurdu; saldırgan doğrulaması bitmiş oturumun Cookie’sini çaldı.' },
      { id: 'b3', set: ['ikinci', 'httponly', 'kerberos'], say: 'Her savunma yalnızca kendi halkasını keser. Doğru üçlüyle zincir 3. halkada kırıldı.' },
      { id: 'b4', set: ['filter'], say: 'En erken kırılan zincirde kayıp en küçük olur. Ama hiçbir filtre her şeyi yakalamaz.' },
    ],
  },
  lab: {
    lab: 'chain',
    tasks: [
      { id: 't1', done: 'Zincir, seçtiğin savunmalardan birinde kırıldı.', text: 'Üç savunma seçip **Zinciri oynat**’a bas.', target: '.chain__cards', where: 'Görevlerin altındaki savunma kartları; sonra kırmızı düğme.' },
      { id: 't2', done: 'E-posta filtresi zinciri ilk halkada kırdı; kayıp yok.', text: 'Zinciri ilk halkada kıran **savunmayı** bul.', target: '.chain__cards', where: 'Kartlardan birini seç ve zinciri yeniden oynat.' },
    ],
    controls: [
      { id: 'play', kind: 'button', label: 'Zinciri oynat', col: 'atk', info: 'Seçtiğin savunmalarla saldırı zincirini baştan oynatır.',
        what: 'Beş halkalı saldırının seçili savunmalarla simülasyonu.', against: '(simülasyon)', effectQ: 'Basınca?', effect: 'Saldırgan halka halka ilerler; kesen savunmada zincir kırılır.' },
    ],
    log: {
      play: 'ℹ Sen: {n} savunmayla zinciri oynattın.',
      'link:cut': '🛡 Halka {i} ({name}): {def} kesti.',
      'link:bypass': '⚠ Halka {i} ({name}): {def} kesti ama saldırgan bir sonraki yoldan devam etti.',
      'link:pass': '⚠ Halka {i} ({name}): kesen savunma yok → saldırgan devam etti.',
      dai: 'ℹ {def}: bu zincirde ARP kullanılmadığı için etkisiz.',
      'end:broken': '🛡 Zincir {n}. halkada kırıldı.',
      'end:open': '⚠ Zincir kırılmadı → saldırgan müşteri veritabanına ulaştı.',
    },
    status: {
      ok: 'Zincir kırılmadı',
      blocked: { broken: 'Zincir {n}. halkada kırıldı' },
    },
    challenges: [
      { id: 'c1', text: 'İki savunmayla zinciri en erken nerede kırabilirsin?', answer: 'E-posta filtresi tek başına 1. halkada kırar.' },
      { id: 'c2', text: 'Hiçbir işe yaramayan savunmayı bul.', answer: 'DAI. Bu zincirde ARP saldırısı yok; önlem saldırıya göre seçilmeli.' },
    ],
    words: { max: 'En fazla 3 savunma seçilebilir.', none: 'Kayıp yok', broken: 'Zincir kırıldı', ring: 'halkada', pick: 'Savunma seç (en fazla 3)', loss: 'Kayıplar' },
    quiz: {
      q: 'Zinciri en erken kıran önlem neden en değerlidir?',
      o: ['Sonraki adımların hiçbiri gerçekleşmez, kayıp en küçük kalır', 'İlk adımdaki önlemler her zaman en ucuzudur', 'Saldırgan bir daha denemez'],
      a: 0,
      fb: 'Ama tek önleme güvenilmez; bir halka aşılırsa sonraki katman devreye girer.',
    },
    learned: 'Tek önlem yetmez; her savunma kendi halkasını keser, katmanlı savunma zinciri kırar.',
  },
  notes: {
    story: 'Bu, bölümün tamamını bağlayan senaryo. Tek bir önlem yetmez: saldırgan bir halkada durdurulunca başka bir yol dener. Zinciri en erken kıran savunma en değerlisi, ama o da her zaman tutmaz; bu yüzden katmanlı savunma (defense in depth) temel ilkedir. DAI’nin bu zincirde işe yaramadığını da gösterin: saldırı ARP kullanmıyor; önlemi saldırıya göre seçmek gerekiyor.',
    lab: 'Öğrenciler üç savunma seçip zinciri oynatır; sonra zinciri ilk halkada kıran savunmayı bulur. Kart.',
  },
};
