// Dersin sırası (V3_ICERIK.md § 1). `topic` girdileri deste tarafından altı adıma açılır:
// -kavram, -saldiri, -onlem, -olay, -dene, -kart. `min` hedef süredir (dakika).
import dos from './topics/01-dos-ddos.js';
import syn from './topics/02-syn-flood.js';
import spoof from './topics/03-spoofing.js';
import dns from './topics/04-dns.js';
import arp from './topics/05-arp.js';
import parola from './topics/06-password.js';
import replay from './topics/07-replay.js';
import hijack from './topics/08-hijacking.js';
import zeroday from './topics/09-zero-day.js';
import bellek from './topics/10-memory.js';
import final from './topics/final-chain.js';

export const TOPICS = [dos, syn, spoof, dns, arp, parola, replay, hijack, zeroday, bellek];
export const FINAL = final;

// ARP ile Password arasında konuşmacı değişimi; adım değildir ama ders süresine girer.
export const HANDOVER = { before: 'parola', min: 0.5 };

export const FLOW = [
  { id: 'acilis', type: 'intro', label: 'Açılış', speaker: 1, min: 1.5, note: 'Bugün 10. bölümü bu site üzerinden anlatacağız: siber saldırılar ve saldırı teknikleri. Ekrandaki sayı yalnızca bir şirketin üç ayda engellediği saldırı sayısı; yani anlatacaklarımız teorik değil. Siteyi kendi bilgisayarınızda ya da telefonunuzda da açın ve sağ alttaki kutuya adınızı ve numaranızı yazın. Her konunun sonunda bir kart çıkacak; o kartın ekran görüntüsünü alıp Word belgenize koyacaksınız.' },
  { id: 'gundem', type: 'section', kind: 'agenda', label: 'Gündem', speaker: 1, min: 0.5, note: 'İnternetin temel protokolleri birbirine güvenen kurumlar için tasarlandı. Bu yüzden paketteki kaynak adres, ARP cevabı, DNS cevabı ya da e-postadaki gönderen doğrulanmaz. Bu bölümdeki saldırıların neredeyse hepsi bu doğrulanmayan bilgilerden birini kullanıyor. Savunmalar da hep aynı mantıkla çalışıyor: eksik doğrulamayı sonradan eklemek. Her konuda “hangi bilgi doğrulanmıyor?” diye sorun.' },
  { id: 'b101', type: 'section', part: 0, speaker: 1, min: 0.25 },
  { topic: dos }, { topic: syn }, { topic: spoof },
  { id: 'ozet101', type: 'recap', part: 0, speaker: 1, min: 0.5, note: 'Üç saldırının ortak noktası doğrulanmayan kaynak bilgisi. Şimdi bu saldırıların bugün dünyada ne sıklıkla görüldüğüne canlı verilerle bakacağız.' },
  { id: 'radar', type: 'activity', label: 'Cloudflare Radar', speaker: 1, min: 5.5, note: 'Uygulama raporundaki 1. uygulamanın kısa hâli. Öğrenciler kendi cihazlarında yapar; siz de projeksiyonda gösterin. Karşılaştırma için 2026’nın üçüncü çeyreğinde Cloudflare’in 18,2 milyon ağ katmanı saldırısı engellediğini, saldırıların %96’sının 10 dakikadan kısa sürdüğünü ve 251 saldırının 1 Tbps’yi aştığını söyleyin. Zaman sıkışırsa yalnızca 1. ve 3. adımı yaptırın (5 dk).' },
  { id: 'b102', type: 'section', part: 1, speaker: 1, min: 0.25 },
  { topic: dns }, { topic: arp }, { topic: parola }, { topic: replay },
  { id: 'ozet102', type: 'recap', part: 1, speaker: 2, min: 0.5, note: 'Ad çözümleme ve kimlik doğrulamada da sorun aynı: cevabın ya da mesajın doğruluğu ve tazeliği kontrol edilmiyordu.' },
  { id: 'b103', type: 'section', part: 2, speaker: 2, min: 0.25 },
  { topic: hijack }, { topic: zeroday }, { topic: bellek },
  { id: 'ozet103', type: 'recap', part: 2, speaker: 2, min: 0.5, note: 'Son olarak bütün bunları tek bir saldırıda birleştireceğiz.' },
  { final },
  { id: 'matris', type: 'matrix', label: 'Kapanış tablosu', speaker: 2, min: 1, note: 'Her satır aynı mantığı izliyor: saldırı kontrol edilmeyen bir şeyi kullanıyor, savunma o kontrolü ekliyor. Hiçbir önlem tek başına yeterli değil.' },
  // V3_5: final özet kartı quiz'den önce; dersin son adımı quiz (eski quiz 4,75 dk = özet 0,75 + quiz 4).
  { id: 'ozet', type: 'summary', label: 'Final özet kartı', speaker: 2, min: 0.75, note: 'Şimdi final özet kartınızı açın; kartta 11 konunun hepsi tamamlandı görünmeli. Eksik konu varsa ders sonunda konu haritasından (Esc) dönüp tamamlayabilirsiniz. Kartın ekran görüntüsünü alın, sonra quiz’e geçiyoruz.' },
  { id: 'quiz', type: 'quizlink', label: 'Ders sonu quiz’i', speaker: 2, min: 4, note: 'Quiz 20 sorudan oluşuyor. Telefonunuzla ekrandaki QR kodu okutun ya da kendi ekranınızdaki düğmeye basın. Kalan sürede başlayın; bitmeyen ders sonunda tamamlar. Sorulara geçebiliriz. Zaman sıkışırsa quiz ders sonrasına kalabilir.' },
];
