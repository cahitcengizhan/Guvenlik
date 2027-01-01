// K3 · Spoofing (V3_ICERIK.md § 4, K3). Yalnızca metin ve beat tanımı; sahne scenes/mail.js, Sen dene labs/mail.js.
import { term } from '../glossary.js';

export default {
  id: 'spoof', no: 3, part: 1, title: 'Spoofing', speaker: 1, minutes: 3.25,
  define: {
    q: 'Spoofing nedir?',
    def: 'Spoofing, bir paketteki ya da mesajdaki gönderen bilgisini sahteleyerek kendini başka biri gibi göstermektir. Türkçede kimlik sahteciliği olarak da geçer.',
    facts: [
      { k: 'Hedef', v: 'Alıcının “bu kimden geldi?” bilgisi' },
      { k: 'Sonuç', v: 'Alıcı sahte pakete ya da mesaja güvenir' },
      { k: 'Kullandığı zayıflık', v: 'Gönderen bilgisini gönderenin kendisinin yazması' },
      { k: 'Türleri', v: 'IP, MAC, ARP, DNS, e-posta, arayan numara' },
    ],
  },
  concept: {
    lead: 'Neden mümkün olduğunu bir paket başlığı üzerinde görelim:',
    title: 'Spoofing: kaynak bilgisini sahtelemek',
    bullets: [
      'Bir paketin gönderen alanını gönderen bilgisayar kendisi yazar; yolda kimse kontrol etmez.',
      `Aynı durum e-postadaki From satırı, ${term('arp', 'ARP')} (IP’yi MAC’e çeviren protokol) cevapları ve DNS (adı adrese çeviren sistem) cevapları için de geçerlidir.`,
      'Spoofing (kaynak bilgisini sahteleme) çoğu zaman tek başına değil, başka bir saldırının aracı olarak kullanılır.',
      'IP (cihazın internetteki adresi) spoofing’i DoS ve SYN Flood’da gördük; şimdi e-posta spoofing’ine bakıyoruz.',
    ],
    visual: 'header',
    labels: { from: '203.0.113.9', to: '198.51.100.77', boxes: ['IP → K1 ve K2’de gördük', 'ARP → K5', 'DNS → K4', 'E-posta → şimdi'] },
  },
  attack: {
    title: 'E-posta spoofing’i',
    goal: 'Saldırganın amacı: e-postayı üniversiteden geliyormuş gibi gösterip parola çalmak.',
    scene: 'mail',
    beats: [
      { id: 'b1', cam: { to: 'atk', zoom: 1.7 }, pin: 'env', say: 'E-postayı taşıyan SMTP (e-posta taşıma protokolü) protokolü, From satırındaki adresin gerçek olup olmadığını kontrol etmez. Saldırgan oraya üniversitenin adresini yazıyor.' },
      { id: 'b2', cam: { to: 'inbox', zoom: 1.6 }, say: 'E-posta gelen kutusuna düşüyor. Öğrenci gönderen olarak destek@ornekuni.edu.tr adresini görüyor ve güveniyor.' },
      { id: 'b3', cam: { to: 'body', zoom: 1.9 }, say: 'Bağlantının görünen metni üniversiteyi gösteriyor ama gittiği adres başka. Alan adı sağdan sola okunur: gerçek sahibi giris-dogrula.com.' },
    ],
    labels: {
      from: 'destek@ornekuni.edu.tr', name: 'Bilgi İşlem', subject: 'Parolanızın süresi doldu',
      shown: 'obs.ornekuni.edu.tr/parola', real: 'ornekuni.edu.tr.giris-dogrula.com', parts: ['com', 'giris-dogrula'],
    },
  },
  defense: {
    goal: 'E-postanın gerçekten o alan adından gelip gelmediğini doğrulamak.',
    why: 'E-postanın kaynağı yalnızca yazılan adrese göre değil, alan adı sahibinin yayımladığı kayıtlara göre doğrulanır.',
    scene: 'mail',
    beats: [
      { id: 'b1', cam: { to: ['rcv', 'dns'] }, pin: 'dns', say: 'SPF: Üniversite DNS’te “adıma yalnızca şu sunucular e-posta gönderebilir” diye bir liste yayımlar. Saldırganın sunucusu listede yok, SPF başarısız.' },
      { id: 'b2', cam: { to: 'rcv', zoom: 1.7 }, say: 'DKIM: Gerçek e-postalar gönderen sunucunun anahtarıyla dijital olarak imzalanır. Sahte e-postada geçerli bir imza yok.' },
      { id: 'b3', cam: { to: ['atk', 'rcv'] }, pin: 'rcv', say: 'DMARC: SPF ve DKIM başarısız olursa ne yapılacağını söyler. p=reject kuralıyla sahte e-posta gelen kutusuna hiç ulaşmaz.' },
      { id: 'b4', cam: { to: 'inbox', zoom: 1.6 }, say: 'Sınır: Saldırgan benzer bir alan adı (ornek-uni.com) alıp kendi kayıtlarını kurarsa üç kontrolden de geçer. Bunu yalnızca adresi dikkatle okumak yakalar.' },
    ],
    labels: {
      ask: 'ornekuni.edu.tr adına kim gönderebilir?', spf: 'SPF: fail', dkim: 'DKIM: none', dmarc: 'DMARC p=reject', bounced: 'Teslim edilmedi',
      look: 'burs@ornek-uni.com', lookSubject: 'Burs başvurunuz onaylandı', pass: 'pass', warn: 'Benzer alan adı',
    },
  },
  // Gerçek olay: tek olay, tek sayfa (V3_8 A).
  incident: {
    title: 'Sahte tedarikçi e-postaları, 2013–2015',
    // Wikimedia Commons fotoğrafı (960 px’e küçültüldü); künye ⓘ’de ve Ayarlar → Görsel kaynakları’nda.
    photo: { src: 'assets/olaylar/quanta-hwaya.jpg', alt: 'Quanta Computer binası', author: 'Padai', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', page: 'https://commons.wikimedia.org/wiki/File:Quanta_Computer_Hwa_Ya_Technology_Park.JPG' },
    stat: { shown: '100 milyon $+' },
    visual: 'invoice',
    story: 'Google ve Facebook, sunucu donanımlarının bir kısmını Tayvanlı Quanta Computer’dan alıyordu. Litvanyalı Evaldas Rimasauskas, Letonya’da aynı adı taşıyan bir şirket kurup onun adına banka hesapları açtı. Sonra iki şirketin muhasebe çalışanlarına, Quanta’dan geliyormuş gibi görünen e-postalar gönderdi; e-postalarda gerçek siparişlere benzeyen sahte faturalar ve sözleşmeler vardı. Çalışanlar faturaları ödedi ve 2013–2015 arasında 100 milyon dolardan fazla para saldırganın hesaplarına aktarıldı. Rimasauskas 2017’de yakalandı, 2019’da suçunu kabul etti ve 5 yıl hapis cezası aldı.',
    weak: 'E-postadaki gönderen adına ve görünüşe güvenmek; ödeme talimatının başka bir kanaldan doğrulanmaması.',
    fix: 'SPF, DKIM ve DMARC (birebir taklit edilen alan adını yakalar); benzer alan adlarına karşı ödeme talimatını telefonla doğrulamak.',
    link: 'Sen dene’de bütün kontroller açıkken bile gelen kutusunda kalan benzer alan adlı e-postaların gerçeği. Teknik kontroller sahte göndericinin çoğunu yakalar; para isteyen her e-posta yine de başka bir kanaldan doğrulanmalı.',
    sources: [['NPR, 25 Mart 2019', 'https://www.npr.org/2019/03/25/706715377'], ['Fortune, 27 Nisan 2017', 'https://fortune.com/2017/04/27/facebook-google-rimasauskas']],
  },
  lab: {
    lab: 'mail',
    tasks: [
      { id: 't1', done: 'Görünen metin ile gerçek adres farklı; alan adını sağdan sola oku.', text: 'Bir e-postadaki **mavi bağlantıya** tıkla ve gerçek adresi gör.', target: '.mail__link', where: 'Açık e-postanın gövdesindeki mavi bağlantı.' },
      { id: 't2', done: 'Dört e-postayı da doğru işaretledin.', text: 'Dört e-postayı **Phishing** ya da **Gerçek** diye işaretle.', target: '.mail__list', where: 'Her e-postanın sağındaki iki düğme.' },
      { id: 't3', goal: true, text: 'Sahte Bilgi İşlem e-postasının gelen kutusuna ulaşmasını engelle.', hint: 'Alıcı sunucunun bir kontrolünü aç, sonra başarısız e-postaya ne olacağını seç.', accept: ['spf', 'dkim', 'policy'],
        done: { reject: 'DMARC reject: sahte e-posta hiç teslim edilmedi.', quarantine: 'Sahte e-posta spam’e düştü; reject ile hiç gelmezdi.' } },
    ],
    controls: [
      { id: 'spf', kind: 'toggle', label: 'SPF kontrolü', info: 'Gönderen sunucu, alan adının DNS’teki izinli listesinde mi bakar.',
        what: 'Alan adı sahibinin “adıma şu sunucular gönderir” listesi.', against: 'Başka sunucudan, o alan adı adına gönderilen e-postaya.', effect: 'Listede olmayan sunucunun e-postası “fail” alır.' },
      { id: 'dkim', kind: 'toggle', label: 'DKIM kontrolü', info: 'E-postanın, alan adının anahtarıyla imzalanıp imzalanmadığına bakar.',
        what: 'E-postanın dijital imzası.', against: 'Sahte ve yolda değiştirilmiş e-postaya.', effect: 'İmzasız ya da bozuk imzalı e-posta “fail/none” alır.' },
      { id: 'policy', kind: 'seg', label: 'DMARC politikası', options: [['none', 'none'], ['quarantine', 'quarantine'], ['reject', 'reject']], value: 'none',
        info: 'Kontroller başarısızsa ne yapılacağı: hiçbir şey, spam’e at, reddet.',
        what: 'Başarısız e-postaya ne yapılacağını söyleyen kural.', against: 'Sahte gönderene.', effectQ: 'Değiştirince?', effect: 'none: gelir · quarantine: spam · reject: hiç gelmez.' },
    ],
    log: {
      'spf:on': '🛡 Sen: SPF kontrolünü açtın → Bilgi İşlem e-postası “fail” aldı. Çünkü gönderen sunucu ornekuni.edu.tr’nin listesinde yok.',
      'spf:off': 'ℹ Sen: SPF kontrolünü kapattın → gönderen sunucuya artık bakılmıyor.',
      'dkim:on': '🛡 Sen: DKIM kontrolünü açtın → Bilgi İşlem e-postasında geçerli imza yok.',
      'dkim:off': 'ℹ Sen: DKIM kontrolünü kapattın → imzaya artık bakılmıyor.',
      'policy:none': 'ℹ Sen: DMARC’ı none yaptın → başarısız e-posta yine gelen kutusuna geliyor.',
      'policy:quarantine': '🛡 Sen: DMARC’ı quarantine yaptın → başarısız e-posta spam klasörüne taşındı.',
      'policy:reject': '🛡 Sen: DMARC’ı reject yaptın → başarısız e-posta teslim edilmedi.',
      lookalike: 'ℹ ornek-uni.com ve drive--google.com e-postaları kontrollerden geçti. Çünkü saldırgan kendi alan adının kayıtlarını kendisi kurdu.',
      link: 'ℹ Sen: bağlantıyı açtın → gerçek adresin sahibi {owner}.',
      'mark:ok': '✓ Doğru: {neden}.',
      'mark:bad': 'ℹ Tekrar bak: alan adını sağdan sola oku.',
    },
    status: {
      ok: 'Sahte e-posta gelen kutusunda · Benzer alan adlarını kontroller yakalamaz',
      partial: 'Spam’de; kullanıcı yine açabilir · Benzer alan adlarını kontroller yakalamaz',
      blocked: { reject: 'Teslim edilmedi · Benzer alan adlarını kontroller yakalamaz' },
    },
    challenges: [
      { id: 'c1', text: 'Bütün kontroller açıkken bile gelen kutusunda kalan sahte e-postaları bul.', answer: 'drive--google.com ve ornek-uni.com. Kendi alan adları olduğu için kontrollerden geçiyorlar.' },
      { id: 'c2', ask: true, text: 'Yalnızca DKIM kontrolü açıkken reject ne yapar?', answer: 'Bilgi İşlem e-postası imzasız olduğu için yine reddedilir; DMARC için tek kontrolün başarısız olması yeter.' },
    ],
    mails: [
      { id: 'm1', name: 'Öğrenci İşleri', addr: 'ogrenci@ornekuni.edu.tr', subject: 'Bütünleme sınav takvimi yayımlandı', phish: false, auth: ['pass', 'pass', 'pass'], link: ['obs.ornekuni.edu.tr/takvim', 'obs.ornekuni.edu.tr/takvim'], why: 'ornekuni.edu.tr üniversitenin kendi alan adı' },
      { id: 'm2', name: 'Google Drive', addr: 'paylasim@drive--google.com', subject: '“BT3051 Vize Notları.pdf” sizinle paylaşıldı', phish: true, auth: ['pass', 'pass', 'pass'], link: ['drive.google.com/vize-notlari', 'drive--google.com/vize-notlari'], why: 'drive--google.com Google’ın değil, başkasının alan adı' },
      { id: 'm3', name: 'Bilgi İşlem', addr: 'destek@ornekuni.edu.tr', reply: 'destek@giris-dogrula.com', subject: 'Parolanızın süresi doldu: 24 saat içinde doğrulayın', phish: true, auth: ['fail', 'none', 'fail'], link: ['obs.ornekuni.edu.tr/parola', 'ornekuni.edu.tr.giris-dogrula.com'], why: 'yanıt adresi ve bağlantı giris-dogrula.com’a gidiyor' },
      { id: 'm4', name: 'Burs Ofisi', addr: 'burs@ornek-uni.com', subject: 'Burs başvurunuz onaylandı: IBAN bilginizi girin', phish: true, auth: ['pass', 'pass', 'pass'], link: ['ornekuni.edu.tr/burs', 'ornek-uni.com/burs'], why: 'ornek-uni.com üniversitenin alan adı değil' },
    ],
    words: {
      phish: 'Phishing', real: 'Gerçek', rtl: 'Sağdan sola oku', shown: 'Görünen', actual: 'Gerçek adres',
      reply: 'Yanıt adresi', owner: 'Sahibi', again: 'Yeniden bak', right: 'Doğru', checks: 'Kontroller',
      inbox: 'Gelen kutusu', spam: 'Spam', bounced: 'Teslim edilmedi', nocheck: 'kontrol yok',
      condPolicy: 'Önce SPF ya da DKIM kontrolünü aç.',
    },
    quiz: {
      q: 'drive--google.com’dan gelen e-posta DMARC’tan geçti. Bu ne demek?',
      o: ['E-posta Google’dan geldi', 'Gönderenin drive--google.com sahibi olduğu doğrulandı, o kadar', 'E-postadaki bağlantılar güvenli'],
      a: 1,
      fb: 'Kontroller gönderenin kendi alan adını doğrular; o adın kime ait olduğunu değil.',
    },
    learned: 'Gönderen adresi sahtelenebilir; SPF, DKIM ve DMARC alan adını doğrular, gerisi dikkatli okumaya kalır.',
  },
  notes: {
    define: 'Tanımı yüksek sesle okuyun ve dört kartı tek tek gösterin. Öğrencilere sorun: Bu saldırı neyi hedefliyor, sonucunda ne oluyor? Konuya geçmeden bu terimlere kısaca bakalım: IP adresi, Alan adı, SMTP, Phishing, SPF / DKIM / DMARC, BCP38.',
    concept: 'IP paketi hedef adrese göre taşınır; kaynak adres yalnızca cevabın nereye döneceğini söyler ve yolda kimse kontrol etmez. Az önceki iki saldırı bunu kullandı. MAC adresi de değiştirilebilir; yalnızca MAC filtresiyle korunan ağ gerçek bir doğrulama yapmış olmaz. Telefonda arayan numara da sahtelenebilir (caller ID spoofing). Şimdi en sık karşılaşacağınız biçimi, e-posta sahteciliğini görelim.',
    attack: 'E-posta 1982’de tasarlanan SMTP ile taşınır ve From satırı serbest bir metindir; Phishing e-postalarının inandırıcı olmasının nedeni bu. Bağlantılara da dikkat: görünen metin ile gittiği adres farklı olabilir. Alan adı sağdan sola okunur: en sağda uzantı, hemen solunda adresin sahibi. Soldaki her şeyi o sahip istediği gibi yazabilir.',
    defense: 'Üç kayıt birlikte çalışır. SPF: “Adıma yalnızca şu sunucular gönderebilir.” DKIM: İleti gönderen sunucunun anahtarıyla imzalanır; yolda değişirse imza bozulur. DMARC: Bu iki kontrol From adresiyle uyuşmazsa ne yapılacağını söyler (none, quarantine, reject). Ama saldırgan benzer bir alan adı alıp kendi kayıtlarını kurarsa bütün kontrollerden geçer. Kontroller gönderenin kendi alan adını doğrular; o adın kime ait olduğunu söylemez.',
    incident: 'Önce sayıyı söyleyin. Sonra “Ne oldu?” anlatımını özetleyin. Alttaki kutularla bu olayı az önceki saldırı ve önlem sahnesiyle bağlayın: ‘e-postadaki gönderen bilgisine güvenmek’ı gördük, ‘ödemeyi ikinci bir kanaldan doğrulamak’ olsaydı ne olurdu?',
    lab: 'İşaretlemeyi sınıfa sorarak yapın: “Bu gerçek mi?” Yanlış işaretlenirse site yeniden bakmayı önerir. Kart ve ekran görüntüsü, ardından 10.1 özeti.',
  },
};
