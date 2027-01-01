// K10 · Memory / Buffer (V3_ICERIK.md § 4, K10). Sahne scenes/stack.js, Sen dene labs/stack.js. Heartbleed olay kartında.
// Simülasyondur: gerçek istismar kodu ya da adım adım tarif yoktur.
import { term } from '../glossary.js';

export default {
  id: 'bellek', no: 10, part: 3, title: 'Memory / Buffer', speaker: 2, minutes: 4.25,
  define: {
    q: 'Buffer overflow nedir?',
    def: 'Buffer overflow (bellek taşması), bir programın bellekte bir veri için ayırdığı alana o alandan uzun veri yazılması ve taşan baytların yandaki önemli bilgilerin üzerine yazılmasıdır.',
    facts: [
      { k: 'Hedef', v: 'Programın Stack’teki dönüş adresi' },
      { k: 'Sonuç', v: 'Program çöker ya da saldırganın istediği yere atlar' },
      { k: 'Kullandığı zayıflık', v: 'Girdinin uzunluğunun kontrol edilmemesi' },
      { k: 'Nerede görülür?', v: 'Başta C ve C++ ile yazılmış programlarda' },
    ],
  },
  concept: {
    lead: 'Önce bir fonksiyon çalışırken belleğin nasıl düzenlendiğine bakalım:',
    title: 'Buffer overflow: ayrılan alanın dışına yazmak',
    bullets: [
      `Bir fonksiyon çağrılınca ${term('stack', 'Stack')}’te (fonksiyon belleği) ona ait bir alan açılır.`,
      'Bu alanda değişkenler (örneğin 16 baytlık ad dizisi) ve fonksiyon bitince dönülecek adres durur.',
      'C’deki gets ve strcpy gibi fonksiyonlar, kopyaladıkları verinin alana sığıp sığmadığına bakmaz.',
      'Sığmayan baytlar yukarıdaki alanların ve en sonunda dönüş adresinin üzerine yazılır.',
    ],
    visual: 'frame',
    labels: { rows: ['ad[16] · buffer', 'kayıtlı EBP', 'dönüş adresi → main()'], main: 'main()' },
  },
  attack: {
    title: 'Stack buffer overflow',
    goal: 'Saldırganın amacı: dönüş adresini ezerek programı istediği yere atlatmak.',
    scene: 'stack',
    beats: [
      { id: 'b1', cam: { to: 'stk', zoom: 1.4 }, say: 'Kısa girdi “Ali” 16 baytlık alana sığıyor. Fonksiyon bitince program dönüş adresine bakıp normal şekilde main()’e dönüyor.' },
      { id: 'b2', cam: { to: 'stk', zoom: 1.6 }, say: '40 baytlık girdi alana sığmıyor; taşan baytlar önce kayıtlı EBP’nin (işlemcinin adres kayıtları), sonra dönüş adresinin üzerine yazılıyor. Program anlamsız bir adrese atlayıp çöküyor.' },
      { id: 'b3', cam: { to: ['ret', 'map'] }, pin: 'map', say: 'Saldırgan girdinin son 4 baytını seçerek yazarsa dönüş adresini istediği yere çevirir: program yetkisiz admin_paneli() fonksiyonuna atlıyor.' },
    ],
    labels: { short: 'Ali', long: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA', crafted: '20 bayt dolgu + admin_paneli adresi', segv: 'Segmentation fault', eip: 'EIP = 0x41414141', admin: 'admin_paneli()', unauth: 'Yetkisiz erişim' },
  },
  defense: {
    goal: 'Taşmayı fark etmek ya da taşsa bile işe yaramamasını sağlamak.',
    why: 'Taşma ya yakalanır ya da saldırganın hedeflediği adres ve kod kullanılamaz hâle gelir.',
    scene: 'stack',
    beats: [
      { id: 'b1', cam: { to: 'stk', zoom: 1.5 }, say: 'Stack canary: Dönüş adresinin önüne rastgele bir değer konur. Taşma bu değeri bozar; program bunu görünce kendini durdurur.' },
      { id: 'b2', cam: { to: 'map', zoom: 1.6 }, say: 'ASLR: Bellek adresleri her çalıştırmada rastgele değişir. Saldırganın yazdığı adres artık boşluğu gösterir.' },
      { id: 'b3', cam: { to: 'stk', zoom: 1.5 }, say: 'DEP/NX: Stack gibi veri alanlarındaki baytlar kod olarak çalıştırılamaz.' },
      { id: 'b4', cam: 'all', pin: 'big', say: 'Kökten çözüm: Rust, Go, Java ve C# gibi bellek güvenli diller sınırı kendileri kontrol eder. Ciddi açıkların yaklaşık %70’i bellek hatasıdır.' },
    ],
    labels: { canary: 'canary', smash: '*** stack smashing detected ***', nx: 'NX · çalıştırılamaz', big: '%70', langs: 'Rust · Go · Java · C#' },
  },
  // Gerçek olay: tek olay, tek sayfa (V3_8 A).
  incident: {
    title: 'Heartbleed, Nisan 2014',
    // Wikimedia Commons fotoğrafı (960 px’e küçültüldü); künye ⓘ’de ve Ayarlar → Görsel kaynakları’nda.
    photo: { src: 'assets/olaylar/cra-connaught.jpg', alt: 'Connaught Binası, Ottawa', author: 'Jcart1534', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', page: 'https://commons.wikimedia.org/wiki/File:Connaught_Building_NW_Corner.jpg' },
    stat: { shown: 'İstek başına 64 KB' },
    visual: 'heartcode',
    story: 'Nisan 2014’te, web sitelerinin çoğunun HTTPS için kullandığı OpenSSL kütüphanesinde Heartbleed adlı bir açık duyuruldu. OpenSSL’in “heartbeat” özelliğinde istemci, bağlantının açık olduğunu sınamak için “sana 4 baytlık bir mesaj gönderiyorum, aynısını geri yolla” der. Sunucu, istemcinin söylediği uzunluğu kontrol etmiyordu: istemci “64 KB gönderiyorum” deyip yalnızca 4 bayt gönderirse sunucu, mesajın yanındaki belleği de okuyup 64 KB’lık bir cevap yolluyordu. Bu bellekte başka kullanıcıların parolaları, oturum Cookie’leri, hatta sunucunun özel anahtarı olabiliyordu; saldırgan istediği kadar tekrar deneyebiliyor ve çoğu zaman hiç iz kalmıyordu. Duyurulduğunda güvenli web sitelerinin yaklaşık %17’si etkileniyordu. Kanada Gelir İdaresi’nden yaklaşık 900 vatandaşın kimlik numarası çalındı ve kurum vergi beyan sistemini günlerce kapattı.',
    weak: 'İstemcinin bildirdiği uzunluğun doğrulanmaması (okuma taşması).',
    fix: 'Sınır kontrolü, bellek güvenli dil, hızlı yama ve sertifikaların yenilenmesi.',
    link: 'Buffer overflow’da ayrılan alanın dışına yazılır, Heartbleed’de dışından okunur; ikisinin sebebi aynıdır: uzunluğun kontrol edilmemesi. Sen dene’deki “Güvenli kopyalama” bu kontrolü ekler.',
    sources: [['OWASP, “Heartbleed Bug”', 'https://owasp.org/www-community/vulnerabilities/Heartbleed_Bug'], ['Kanada Hazine Kurulu açıklaması, 13 Nisan 2014', 'https://www.canada.ca/en/news/archive/2014/04/statement-president-treasury-board.html'], ['NVD, CVE-2014-0160', 'https://nvd.nist.gov/vuln/detail/CVE-2014-0160']],
  },
  lab: {
    lab: 'stack',
    tasks: [
      { id: 't1', done: 'Girdi 16 bayta sığdı; program normal şekilde döndü.', text: 'Kutuya adını yazıp **Çalıştır**’a bas.', target: 'input', where: 'Görevlerin altındaki girdi kutusu ve Çalıştır düğmesi.', pin: 'stk' },
      { id: 't2', done: 'Taşma dönüş adresini ezdi; program çöktü.', text: '**Uzun girdi ile çalıştır**’a bas.', target: 'long', where: 'Kırmızı düğme.', pin: 'stk' },
      { id: 't3', goal: true, lead: '**Hedefli girdi ile çalıştır**’a bas: dönüş adresi admin_paneli()’ne çevrilir.', text: 'Hedefli girdinin admin_paneli()’ne ulaşmasını engelle.',
        hint: 'Ya taşmayı fark et, ya adresi tahmin edilemez yap, ya da taşmayı hiç yaşatma.', accept: ['canary', 'aslr', 'safe'], pin: 'stk',
        done: { canary: 'Canary bozuldu; program saldırıyı fark edip durdu.', aslr: 'ASLR: hedef adres boşluğa düştü.', safe: 'Güvenli kopyalama: taşma hiç olmadı.' } },
    ],
    controls: [
      { id: 'long', kind: 'button', label: 'Uzun girdi ile çalıştır', col: 'atk', info: '40 baytlık “AAAA…” girdisiyle çalıştırır.',
        what: '16 baytlık alana 40 bayt yazan girdi.', against: '(önlem değil)', effectQ: 'Basınca?', effect: 'Fazla baytlar kayıtlı EBP’yi ve dönüş adresini ezer.' },
      { id: 'aimed', kind: 'button', label: 'Hedefli girdi ile çalıştır', col: 'atk', info: '20 bayt dolgu ve sonuna admin_paneli() adresi yazılmış girdi.',
        what: 'Dönüş adresinin yerine admin_paneli() adresini yazan girdi.', against: '(önlem değil)', effectQ: 'Basınca?', effect: 'Program dönerken saldırganın seçtiği koda atlar.' },
      { id: 'canary', kind: 'toggle', label: 'Stack canary', info: 'Dönüş adresinin önüne rastgele değer konur; bozulursa program durur.',
        what: 'Dönüş adresinin önündeki bekçi değer.', against: 'Stack taşmasına.', effect: 'Taşma fark edilir, program durdurulur.' },
      { id: 'aslr', kind: 'toggle', label: 'ASLR', info: 'Bellek adresleri her çalıştırmada değişir.',
        what: 'Adres rastgeleleştirme.', against: 'Belirli bir adrese atlatmaya.', effect: 'Saldırganın yazdığı adres boşluğu gösterir; program yine çökebilir.' },
      { id: 'safe', kind: 'toggle', label: 'Güvenli kopyalama', info: 'Program girdiyi 16 baytla sınırlar (gets yerine fgets).',
        what: 'Uzunluğu sınırlayan kopyalama.', against: 'Taşmanın kendisine.', effect: 'Fazla baytlar hiç yazılmaz. Kökten çözüm budur.' },
    ],
    log: {
      'run:long': 'ℹ Program 40 baytlık “AAAA…” girdisiyle çalışıyor.',
      'run:aimed': 'ℹ Program hedefli girdiyle çalışıyor: 20 bayt dolgu ve admin_paneli() adresi.',
      ok: '✓ Girdi {n} bayt → 16 bayta sığdı, program normal döndü.',
      crash: '⚠ Girdi {n} bayt → dönüş adresi ezildi, program çöktü. Çünkü gets uzunluğa bakmıyor.',
      aimed: '⚠ Hedefli girdi → dönüş adresi admin_paneli()’ne çevrildi. Çünkü son 4 bayt adres olarak okundu.',
      canary: '🛡 Canary bozuldu → program saldırıyı fark edip durdu.',
      aslr: '🛡 Hedef adres bu çalıştırmada başka yerdeydi → atlama boşluğa düştü (program yine çöktü).',
      safe: '🛡 Güvenli kopyalama girdiyi 16 baytta kesti → taşma olmadı.',
      'canary:on': '🛡 Sen: Stack canary’yi açtın → dönüş adresinin önüne bekçi değer kondu.',
      'canary:off': 'ℹ Sen: Stack canary’yi kapattın → bekçi değer kalktı.',
      'aslr:on': '🛡 Sen: ASLR’yi açtın → admin_paneli() bu çalıştırmada başka adreste.',
      'aslr:off': 'ℹ Sen: ASLR’yi kapattın → adresler her çalıştırmada aynı.',
      'safe:on': '🛡 Sen: güvenli kopyalamayı açtın → gets(ad) yerine fgets(ad, 16, stdin).',
      'safe:off': 'ℹ Sen: güvenli kopyalamayı kapattın → gets uzunluğa yine bakmıyor.',
    },
    status: {
      ok: 'Program admin_paneli()’ne atladı',
      partial: 'Saldırgan kodu çalıştıramadı ama program çöktü',
      normal: 'Program normal döndü',
      blocked: { canary: 'Canary taşmayı yakaladı', safe: 'Güvenli kopyalama taşmayı önledi' },
    },
    challenges: [
      { id: 'c1', text: 'Hedefli girdiyle programın ne ele geçirilmesine ne de çökmesine izin ver.', answer: 'Canary ya da güvenli kopyalama. ASLR adresi bozar ama program yine çöker.' },
      { id: 'c2', ask: true, text: 'Üç önlemden hangisi taşmanın kendisini önler?', answer: 'Güvenli kopyalama. Canary ve ASLR taşma olduktan sonra devreye girer.' },
    ],
    words: {
      run: 'Çalıştır', placeholder: 'Ad', ok: 'Normal dönüş', crash: 'Program çöktü', caught: 'Saldırı yakalandı', cut: '16 baytta kesildi', admin: 'Yetkisiz erişim',
      inputInfo: 'Programa bir ad yaz; 16 bayttan uzunsa taşar.',
      condT2: 'Önlemler açıkken program çökmez; önce canary’yi ve güvenli kopyalamayı kapat.',
    },
    quiz: {
      q: 'Stack canary saldırıyı nasıl fark etti?',
      o: ['Dönüş adresinin önündeki rastgele değer değişmiş bulundu', 'Girdide çok fazla “A” harfi vardı', 'Antivirüs girdiyi taradı'],
      a: 0,
      fb: 'Taşma, dönüş adresine ulaşmadan önce canary’nin üzerinden geçmek zorundadır.',
    },
    learned: 'Sınır kontrolü olmayan kopyalama dönüş adresini ezebilir; canary, ASLR ve DEP/NX bunu zorlaştırır.',
  },
  notes: {
    define: 'Tanımı yüksek sesle okuyun ve dört kartı tek tek gösterin. Öğrencilere sorun: Bu saldırı neyi hedefliyor, sonucunda ne oluyor? Konuya geçmeden bu terimlere kısaca bakalım: Stack, Buffer overflow, Dönüş adresi, Stack canary, ASLR, DEP/NX, Bellek güvenli dil.',
    concept: 'Bir fonksiyon çağrıldığında Stack’te ona ait bir çerçeve oluşur: yerel değişkenler (burada 16 baytlık ad dizisi), önceki çerçevenin adresi ve en önemlisi, fonksiyon bitince işlemcinin döneceği adres. gets ve strcpy gibi fonksiyonlar hedefin kaç bayt olduğuna bakmaz; kontrol programcıya bırakılmıştır.',
    attack: '40 baytlık girdi 16 baytlık alanı doldurduktan sonra yukarı doğru yazmaya devam eder: önce kayıtlı çerçeve işaretçisini, sonra dönüş adresini ezer. Saldırgan girdinin son baytlarını dikkatle seçerse fonksiyon bittiğinde işlemci onun istediği adrese atlar. Bu bir simülasyon; gerçek sistemlerde aşağıdaki korumalar bunu zorlaştırır.',
    defense: 'Korumalar katmanlıdır. Stack canary dönüş adresinin ezildiğini fark eder. ASLR adresleri rastgeleleştirir; saldırgan nereye atlayacağını bilemez. DEP/NX veri alanındaki baytların kod olarak çalışmasını engeller. Microsoft ve Google Chrome ekipleri, ciddi açıklarının yaklaşık %70’inin bellek güvenliğinden kaynaklandığını raporladı. Bu yüzden yeni sistem kodunda Rust gibi diller tercih ediliyor.',
    incident: 'Önce sayıyı söyleyin. Sonra “Ne oldu?” anlatımını özetleyin. Alttaki kutularla bu olayı az önceki saldırı ve önlem sahnesiyle bağlayın: ‘istemcinin bildirdiği uzunluğun doğrulanmaması’ı gördük, ‘sınır kontrolü’ olsaydı ne olurdu?',
    lab: 'Kart, ardından 10.3 özeti.',
  },
};
