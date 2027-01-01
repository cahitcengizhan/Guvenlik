// K2 · SYN Flood (V3_ICERIK.md § 4, K2). Yalnızca metin ve beat tanımı; sahne mantığı scenes/syn.js'te.
import { term } from '../glossary.js';

export default {
  id: 'syn', no: 2, part: 1, title: 'SYN Flood', speaker: 1, minutes: 4.25,
  define: {
    q: 'SYN Flood nedir?',
    def: 'SYN Flood, sunucuya bağlantı başlatma isteklerini (SYN) yağdırıp bu bağlantıları hiç tamamlamayarak sunucunun bağlantı kuyruğunu dolduran bir DoS saldırısıdır.',
    facts: [
      { k: 'Hedef', v: 'Sunucunun bağlantı kuyruğu (Backlog)' },
      { k: 'Sonuç', v: 'Sunucu çalışır ama yeni bağlantı kabul edemez' },
      { k: 'Kullandığı zayıflık', v: 'TCP’nin bağlantı tamamlanmadan yer ayırması' },
      { k: 'Türü', v: 'Protokol saldırısı, bir DoS çeşidi' },
    ],
  },
  concept: {
    lead: 'SYN Flood’u anlamak için önce normal bir TCP (iki taşıma protokolü) bağlantısına bakalım:',
    title: 'TCP bağlantısı üç adımda kurulur',
    bullets: [
      'Bağlantı üç mesajla kurulur: istemci SYN (TCP’nin üç bağlantı mesajı), sunucu SYN-ACK, istemci ACK gönderir. Buna üçlü el sıkışma denir.',
      `Sunucu SYN’i alınca bağlantı için bir yer ayırır ve son ACK’yi bekler. Bu bekleme kuyruğuna ${term('backlog', 'Backlog')} (yarım bağlantı kuyruğu) denir.`,
      'Normalde ACK milisaniyeler içinde gelir ve yer hemen boşalır.',
      `${term('backlog', 'Backlog')}’un yeri sınırlıdır; doluysa yeni gelen SYN reddedilir.`,
    ],
    visual: 'handshake',
  },
  attack: {
    title: 'SYN Flood',
    goal: 'Saldırganın amacı: Backlog’u hiç tamamlanmayacak bağlantılarla doldurmak.',
    scene: 'syn',
    beats: [
      { id: 'b1', cam: 'all', say: 'Önce normal durum: Gerçek istemciler bağlanıyor; her bağlantı Backlog’da kısa süre kalıp çıkıyor.' },
      { id: 'b2', cam: { to: 'srv', zoom: 1.8 }, say: 'Saldırgan Botnet’ten (ele geçirilmiş cihazlar ağı) saniyede binlerce SYN gönderiyor. Her SYN, Backlog’da bir yer kaplıyor (kırmızı yuvalar).' },
      { id: 'b3', cam: { to: ['srv', 'void'] }, pin: 'void', say: 'SYN’lerin gönderen adresi sahte. Sunucunun SYN-ACK cevabı var olmayan adreslere gidiyor; ACK hiç gelmediği için yerler boşalmıyor.' },
      { id: 'b4', cam: { to: ['c1', 'srv'] }, pin: 'srv', say: 'Backlog doldu. Gerçek istemcinin SYN’i reddediliyor: sunucu çalışıyor ama kimse bağlanamıyor.' },
    ],
  },
  defense: {
    goal: 'ACK gelmeden sunucunun yer ayırmamasını sağlamak.',
    why: 'Yer ancak istemci gerçekten var olduğunu ACK ile kanıtladıktan sonra ayrılır.',
    scene: 'syn',
    beats: [
      { id: 'b1', cam: { to: 'srv', zoom: 1.5 }, say: 'İlk akla gelen çözüm Backlog’u büyütmek. Ama saldırgan hızını artırınca büyük kuyruk da dolar; bu yalnızca zaman kazandırır.' },
      { id: 'b2', cam: { to: 'srv', zoom: 2 }, say: 'SYN cookies: Sunucu SYN geldiğinde hiç yer ayırmaz. Bağlantı bilgilerini bir sayıya çevirip SYN-ACK’in sıra numarası (ISN) olarak gönderir.' },
      { id: 'b3', cam: { to: ['c0', 'srv'] }, pin: 'srv', say: 'Gerçek istemci bu numaranın bir fazlasıyla ACK döndürür; sunucu numarayı doğrulayıp bağlantıyı o anda kurar. Sahte adreslerden ACK gelmediği için hiç yer harcanmaz.' },
    ],
  },
  // Gerçek olay: tek olay, tek sayfa (V3_8 A).
  incident: {
    title: 'Panix, Eylül 1996',
    // Wikimedia Commons fotoğrafı (960 px’e küçültüldü); künye ⓘ’de ve Ayarlar → Görsel kaynakları’nda.
    photo: { src: 'assets/olaylar/panix-vt100.jpg', alt: 'DEC VT100 terminali', author: 'Jason Scott', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', page: 'https://commons.wikimedia.org/wiki/File:DEC_VT100_terminal.jpg', rep: true },
    stat: { shown: 'Günlerce kesinti' },
    visual: 'panix',
    story: 'Panix, New York’un ilk internet servis sağlayıcılarından biriydi. 6 Eylül 1996’da sunucularına sürekli SYN paketleri gelmeye başladı. Paketlerin kaynak adresleri rastgele ve sahteydi; bu yüzden sunucunun gönderdiği SYN-ACK’lere hiç cevap gelmedi ve her yarım bağlantı Backlog’da yer tuttu. Kuyruk dolunca gerçek müşteriler bağlanamadı ve Panix günlerce düzgün hizmet veremedi. Adresler her pakette değiştiği için saldırıyı adrese göre engellemek de mümkün olmadı. Saldırının kodu birkaç hafta önce hacker dergilerinde yayımlanmıştı; Panix, böyle bir saldırıya uğradığını kamuya açıklayan ilk kurum oldu. Olaydan sonra işletim sistemlerine SYN cookies gibi önlemler eklendi.',
    weak: 'TCP’nin, bağlantı tamamlanmadan (ACK gelmeden) sunucuda yer ayırması ve sahte kaynak adres.',
    fix: 'SYN cookies; ISP’lerde sahte kaynak adres filtresi (BCP38).',
    link: 'Sen dene’de Backlog’un dolup “Bağlanamadı” yazmasının 1996’daki gerçeği. Protokoldeki tek bir varsayım bütün bir şirketi günlerce durdurabilir.',
    sources: [['Alexis Rosen (Panix), “Understanding and Defending Against SYN Attacks”, DIMACS', 'https://archive.dimacs.rutgers.edu/Workshops/Threats/Rosen.html'], ['NANOG e-posta listesi arşivi, Eylül 1996 (Wayback Machine kopyası)', 'https://web.archive.org/web/20220221180938/https://mailman.nanog.org/pipermail/nanog/1996-September/115427.html'], ['RFC 4987', 'https://www.rfc-editor.org/rfc/rfc4987']],
  },
  lab: {
    lab: 'syn',
    tasks: [
      { id: 't1', done: 'Backlog doldu; gerçek istemciler bağlanamıyor.', text: '**Saldırıyı başlat**’a bas ve Backlog’un dolmasını izle.', target: 'atk', where: 'Görevlerin altındaki kırmızı düğme.', pin: 'srv' },
      { id: 't2', goal: true, text: 'Saldırı sürerken gerçek istemcilerin yeniden bağlanmasını sağla.', hint: 'Ya kuyruğa yer aç ya da kuyruğu hiç kullanma.', accept: ['cookies', 'bl', 'to'], pin: 'srv',
        done: { cookies: 'SYN cookies açık: gerçek istemciler yeniden bağlanıyor.', settings: 'Ayarlarla Backlog’u yetiştirdin; ama saldırı hızlanırsa yine dolar.' } },
      { id: 't3', done: 'Bu ISN değeri, sunucunun hesapladığı SYN cookie’dir.', text: 'Bir **SYN-ACK** paketine tıkla ve ISN değerine bak.', target: 'stage', where: 'Sunucudan istemcilere giden mavi paketlerden birine dokun.', pin: 'srv' },
    ],
    controls: [
      { id: 'atk', kind: 'button', label: 'Saldırıyı başlat', alt: 'Saldırıyı durdur', col: 'atk', info: 'Botnet sahte kaynaklı SYN paketleri yağdırmaya başlar.',
        what: 'Botnet’ten gelen sahte kaynak adresli SYN yağmuru.', against: '(önlem değil)', effectQ: 'Basınca?', effect: 'Her sahte SYN, ACK gelene kadar Backlog’da bir yer tutar.' },
      { id: 'cookies', kind: 'toggle', label: 'SYN cookies', info: 'Sunucu SYN için yer ayırmaz; bilgiyi SYN-ACK numarasına kodlar.',
        what: 'Kuyruksuz bağlantı kurma yöntemi.', against: 'SYN Flood’a.', effect: 'Sahte SYN’ler yer kaplamaz; yalnızca ACK döndüren bağlanır.' },
      { id: 'bl', kind: 'seg', label: 'Backlog boyutu', options: [[8, '8'], [16, '16'], [32, '32']], value: 8, info: 'Tamamlanmamış bağlantılar için ayrılan yer sayısı.',
        what: 'Bekleyen bağlantı kuyruğu.', against: '(ayar)', effectQ: 'Büyütünce?', effect: 'Dolması uzar ama hızlı saldırıda yine dolar.' },
      { id: 'to', kind: 'seg', label: 'Zaman aşımı', options: [[2000, '2 sn'], [6000, '6 sn'], [12000, '12 sn']], value: 6000, info: 'Sunucunun ACK’yi kaç saniye bekleyip yeri boşaltacağı.',
        what: 'Yarım bağlantının bekleme süresi.', against: '(ayar)', effectQ: 'Kısaltınca?', effect: 'Yerler daha çabuk boşalır ama yavaş istemciler de düşebilir.' },
      { id: 'rate', kind: 'range', label: 'Saldırı hızı', min: 10, max: 140, step: 10, value: 40, unit: 'SYN/sn', info: 'Botnet’in saniyede gönderdiği SYN sayısı.',
        what: 'Botnet’in saniyede gönderdiği sahte SYN sayısı.', against: '(ayar)', effectQ: 'Değiştirince?', effect: 'Akış yoğunlaşır; kuyruk daha hızlı ya da yavaş dolar.' },
    ],
    log: {
      'atk:on': '⚠ Saldırgan: Botnet saniyede {n} sahte SYN gönderiyor → Backlog doluyor. Çünkü her SYN, ACK gelene kadar yer tutuyor.',
      'atk:off': 'ℹ Sen: saldırıyı durdurdun → yuvalar zaman aşımıyla boşalıyor.',
      full: '⚠ Backlog doldu → gerçek istemcinin SYN’i reddedildi. Çünkü boş yer yok.',
      'cookies:on': '🛡 Sen: SYN cookies’i açtın → sahte SYN’ler artık yer kaplamıyor. Çünkü sunucu bilgiyi kuyruğa değil, sıra numarasına yazıyor.',
      'cookies:off': 'ℹ Sen: SYN cookies’i kapattın → SYN’ler yeniden Backlog’da yer tutuyor.',
      'bl:change': 'ℹ Sen: Backlog’u {n} yaptın → kuyruk {n} bağlantı alabilir. Saldırı hızı yüksekse yine dolar.',
      'to:change': 'ℹ Sen: zaman aşımını {n} sn yaptın → sahte bağlantılar {n} sn sonra siliniyor.',
      'rate:change': 'ℹ Sen: saldırı hızını saniyede {n} SYN yaptın.',
      ok: '✓ Gerçek istemci bağlandı.',
      ready: 'ℹ Saldırı gelirse burada durdurulacak.',
    },
    status: {
      ok: 'Backlog dolu',
      partial: 'Bazı istemciler bağlanıyor',
      blocked: { cookies: 'SYN cookies: kuyruk kullanılmıyor', settings: 'Ayarlar şimdilik yetiyor; hız artarsa kuyruk dolar' },
    },
    challenges: [
      { id: 'c1', text: 'SYN cookies kapalıyken, saldırı hızı 40’tayken yalnızca Backlog ve zaman aşımıyla istemcileri bağla.', answer: 'Backlog 32 ve zaman aşımı 2 sn. Yerler sahte SYN’lerin geliş hızından çabuk boşalır.' },
      { id: 'c2', ask: true, text: 'Aynı ayarlarla hızı en yükseğe çıkar. Ne oluyor?', answer: 'Kuyruk yine doluyor. Ayarlar yalnızca zaman kazandırır; kalıcı çözüm SYN cookies.' },
    ],
    words: {
      fail: 'Bağlanamadı', full: 'Backlog dolu', ok: 'Bağlantı kuruldu', on: 'SYN cookies açık', ready: 'hazır',
      condT1: 'SYN cookies açıkken Backlog dolmaz; önce SYN cookies’i kapat.',
      condAtk: 'Önce saldırıyı başlat; etki saldırı sürerken görünür.',
      condT3: 'Bu numarayı görmek için SYN cookies açık olmalı.',
    },
    quiz: {
      q: 'SYN cookies açıkken sunucu sahte bir SYN için Backlog’da ne kadar yer ayırır?',
      o: ['Hiç yer ayırmaz', 'Her sahte SYN için bir yer', 'Backlog’un yarısını'],
      a: 0,
      fb: 'Bağlantı yalnızca doğru ACK gelince kurulur; sahte SYN için kayıt tutulmaz.',
    },
    learned: 'SYN flood Backlog’u doldurur; SYN cookies yer ayırmadan bağlantı kurar.',
  },
  notes: {
    define: 'Tanımı yüksek sesle okuyun ve dört kartı tek tek gösterin. Öğrencilere sorun: Bu saldırı neyi hedefliyor, sonucunda ne oluyor? Konuya geçmeden bu terimlere kısaca bakalım: TCP / UDP, SYN / SYN-ACK / ACK, Backlog, ISN, SYN cookies, Spoofing.',
    concept: 'TCP bağlantısı üç mesajla kurulur. Sunucu SYN’i aldığında bağlantı bilgisini Backlog’a yazar ve son ACK’yi bekler. Normalde bu birkaç milisaniye sürer ve yer hemen boşalır. Backlog’un kapasitesi sınırlıdır; saldırının hedefi tam burası.',
    attack: 'Saldırıda SYN’lerin kaynak adresi sahtedir. Sunucunun SYN-ACK’i ya olmayan ya da hiç istemeyen bir adrese gider; ACK gelmez ve sunucu kaydı zaman aşımına kadar tutar. Saldırının maliyeti asimetrik: 60 baytlık bir paket sunucuyu saniyelerce bellek ayırmaya zorlar. Bu bir protokol saldırısı: hattı değil, bağlantı tablosunu doldurur. Sahte adres yüzünden saldırganın IP’sini engellemek de mümkün olmaz.',
    defense: 'SYN cookies sırayı tersine çevirir. Sunucu SYN geldiğinde hiçbir kayıt tutmaz. Kaynak adres, port, zaman ve gizli bir anahtardan bir değer hesaplayıp SYN-ACK’in sıra numarası olarak gönderir. Gerçek istemci bu numaranın bir fazlasıyla ACK döndürür; sunucu hesabı tekrar yapar ve tutarsa bağlantıyı o anda kurar. Linux’ta bu yöntem Backlog taştığında kendiliğinden devreye girer. Yöntem RFC 4987’de anlatılır.',
    incident: 'Önce sayıyı söyleyin. Sonra “Ne oldu?” anlatımını özetleyin. Alttaki kutularla bu olayı az önceki saldırı ve önlem sahnesiyle bağlayın: ‘TCP’nin ACK gelmeden yer ayırması’ı gördük, ‘SYN cookies’ olsaydı ne olurdu?',
    lab: 't3’te paketi yakalamak zorsa duraklatma (P) tuşunu kullanın. Kartın ekran görüntüsünü aldırın.',
  },
};
