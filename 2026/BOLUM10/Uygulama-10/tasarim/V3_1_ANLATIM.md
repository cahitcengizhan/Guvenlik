# v3.1 · Konu anlatımını güçlendirme

> Kodlama aracı için. Bu dosya `V3_SPEC.md` ve `V3_ICERIK.md`'nin **üzerine yazar**: burada yazılan alanlarda bu dosya geçerlidir, geri kalan her şey olduğu gibi kalır.

## 0. Sorun

Kullanıcı geri bildirimi: "Konu anlatım kalitesi çok düşük. SYN Flood diyor, daha ne olduğunu yazmadan nasıl olduğunu gösteriyor."

Nedenleri:

1. **Tanım yok.** Her konu doğrudan "normal çalışma" ekranıyla başlıyor. Örneğin SYN Flood konusu "TCP bağlantısı üç adımda kurulur" diye açılıyor; "SYN Flood nedir?" sorusu hiç cevaplanmıyor.
2. **Açıklama gizli kalıyor.** Asıl açıklama konuşmacı notlarında, yani ekranda görünmüyor. Ekranda yalnızca kısa maddeler var.
3. **Balon kayboluyor.** Saldırı ve önlem sahnelerinde her beat'in açıklaması bir balonda çıkıp bir sonraki beat'te kayboluyor. Öğrenci kaçırdığı adımı geri okuyamıyor; ekrana bakınca "şu an ne oluyor, neden oluyor" sorusunun cevabı yok.
4. **Gerekçe yok.** Önlem adımlarında önlemin neden işe yaradığı söylenmiyor.

## 1. Değişiklikler (davranış)

### 1.1 Yeni adım: Tanım (`-tanim`)

- Her konunun ilk adımı, kavram adımından **önce** gelir. Adres eki `#syn-tanim`. Üst başlık etiketi: `2 / 10 · Nedir?`
- **Düzen:**
  - Büyük soru başlığı: `SYN Flood nedir?`
  - Altında tanım paragrafı: en fazla 2 cümle, 1080p'de ≥ 32px.
  - Altında 2×2 ızgarada 4 bilgi kartı. Her kartta üstte küçük büyük harfli etiket (`HEDEF`, `SONUÇ` …), altında değer.
  - Sağ üstte konunun sahnedeki ikonu (sunucu, kilit, e-posta…), büyük ve sade.
- **Beat'ler:**
  1. Soru ve tanım.
  2. Dört kart sırayla, 0,15 sn arayla.
- **Kart renkleri:** `Sonuç` kartı saldırı renginde (`--atk`), `Kullandığı zayıflık` kartı kavram renginde (`--con`). Diğerleri nötr.
- Toplam adım sayısı 75 → 85 olur. Konu süresi değişmez (§ 3).

### 1.2 Kavram adımı

- Başlığın altına tek satırlık bir **giriş cümlesi** (`lead`) eklenir: "SYN Flood'u anlamak için önce normal bir TCP bağlantısına bakalım:"
- Madde sayısı 3'ten **en fazla 4**'e çıkar.
- Üst başlık etiketi `· Normalde nasıl çalışır?` olur.

### 1.3 Saldırı ve önlem adımları: kalıcı "Ne oluyor?" paneli

- Sahne sağa daralır (%64). Solda %36 genişliğinde bir **anlatım paneli** açılır:
  - **Üst satır:** Üst başlık etiketi (`Saldırı nasıl işler?` / `Nasıl önlenir?`), altında adımın başlığı (`attack.title`, yoksa konu adı).
  - **Amaç satırı:** `goal`. Kalın, saldırıda `--atk`, önlemde `--def` renginde ince sol kenarlık.
  - **Numaralı adım listesi:** Her beat'in metni (`say`) bir madde olarak eklenir ve **kalır**. Aktif madde tam opak ve vurgulu; önceki maddeler %60 opaklıkta ama okunur; sonraki maddeler görünmez.
  - **Geri sarma:** ← ile geri sarınca liste de geri döner (zaman çizgisinin parçası).
  - **Önlem adımının son beat'i:** Listenin altında yeşil bir **"Neden işe yarar?"** kutusu çıkar (`why`).
- **Balon kalkar:** Anlatım modunda sahnedeki balon kaldırılır, çünkü metin artık panelde. Düğüm vurgusu, kelime hapları (`hit`/`shield` sözcükleri) ve kamera aynen kalır.
- **Panel–sahne bağı:** Aktif maddenin numarası, sahnede o beat'in kamerasının gittiği düğümün yanında küçük bir daire içinde görünür (①, ②…). Metin ile görüntü bu numarayla bağlanır.
- **Yazı boyutu:** 1080p'de panel metni ≥ 26px. Panel kendi içinde kaydırılmaz; 1280×720'de 5 madde ve "Neden işe yarar?" kutusu sığmalı. Sığmazsa önce önceki maddelerin satır aralığı daralır, sonra yazı 1–2px küçülür (alt sınır 22px).
- **Telefon (< 760px):** Panel sahnenin altına gelir.
- **Sen dene adımı:** Değişmez; görev balonları orada kalır.

### 1.4 Diğer adımların etiketleri

| Adım | Üst başlık etiketi |
|---|---|
| Tanım | `· Nedir?` |
| Kavram | `· Normalde nasıl çalışır?` |
| Saldırı | `· Saldırı nasıl işler?` |
| Önlem | `· Nasıl önlenir?` |
| Gerçek olay | `· Gerçekte ne oldu?` |
| Sen dene | `· Sen dene` |

### 1.5 Metin sınırları (`check:text` güncellenir)

| Metin | Yeni sınır |
|---|---|
| Tanım (`define.def`) | ≤ 2 cümle, ≤ 45 kelime |
| Bilgi kartı değeri | ≤ 12 kelime |
| Kavram giriş cümlesi (`lead`) | ≤ 16 kelime |
| Kavram maddesi | ≤ 4 madde, her biri ≤ 22 kelime |
| Amaç (`goal`) | ≤ 16 kelime |
| Panel adımı (`say`) | ≤ 2 cümle, ≤ 40 kelime |
| Neden işe yarar (`why`) | ≤ 25 kelime |

### 1.6 Veri yapısı

```js
// content/topics/02-syn-flood.js içine eklenenler
define: { q: 'SYN Flood nedir?', def: '…', facts: [ { k: 'Hedef', v: '…' }, { k: 'Sonuç', v: '…' }, { k: 'Kullandığı zayıflık', v: '…' }, { k: 'Türü', v: '…' } ] },
concept: { lead: '…', title, bullets: [ … 4 madde ] , visual },
attack:  { title: '…', goal: '…', scene, beats: [ { id, cam, say } ] },   // say metinleri aşağıdakiyle değişir
defense: { goal: '…', why: '…', scene, beats: [ … ] },
notes:   { define: '…', … }
```

- Kavram animasyonunun beat sayısı madde sayısına bağlıysa 4. madde için animasyonda yeni bir şey gerekmez: son beat'in durumu korunur, yalnızca metin gelir.
- **`say` alanları:** Aşağıdaki metinlerle değişir. Beat sayıları ve sahne mantığı **değişmez**; yalnızca metin ve panel değişiyor.
- **Sen dene balonları:** Görev tamamlanınca ilgili beat'in `say` metnini gösteren balon, bu metinler uzadığı için en fazla 2 satırda kesilir. Ya da görev balonu için `lab.tasks[].say` yerine kısa bir `done` metni kullanılır; bu durumda kodlama aracı her görev için 1 cümlelik bir `done` metni yazabilir.

## 2. Yeni metinler

Her konu için: Tanım, kavram giriş cümlesi ve maddeleri, saldırı başlığı ve amacı, saldırı panel adımları, önlem amacı, önlem panel adımları, "Neden işe yarar?". Gerçek olay, Sen dene, kontrol sorusu ve kart metinleri `V3_ICERIK.md`'deki gibi kalır.

---

### K1 · DoS / DDoS

**Tanım**
- **Soru:** DoS ve DDoS nedir?
- **Tanım:** DoS (Denial of Service, hizmet engelleme), bir sistemi aşırı yükleyerek gerçek kullanıcıların ona ulaşamamasını sağlayan saldırıdır. DDoS (Distributed DoS) aynı saldırının binlerce cihazdan aynı anda yapılmasıdır.
- **Kartlar:**

  | Etiket | Değer |
  |---|---|
  | Hedef | Sunucunun hattı, bağlantı tablosu ya da işlemcisi |
  | Sonuç | Servis çalışır görünür ama kimse erişemez |
  | Kullandığı zayıflık | Her sistemin kapasitesinin sınırlı olması |
  | Veri çalınır mı? | Hayır; amaç erişilebilirliği bozmak |

**Kavram**
- **Giriş:** Önce bir sunucunun hangi kaynaklarla çalıştığına bakalım:
- **Maddeler:**
  1. Her sunucunun sınırlı bir hattı, bağlantı tablosu ve işlemcisi vardır.
  2. Bunlardan biri dolarsa gerçek kullanıcıların isteklerine de cevap verilemez.
  3. DDoS’ta istekler, ele geçirilmiş binlerce cihazdan (Botnet) aynı anda gelir.
  4. Saldırının türü neyi doldurduğuna göre adlandırılır: hacim, protokol ya da uygulama.

**Saldırı**
- **Başlık:** Yansıtma ve yükseltme saldırısı
- **Amaç:** Saldırganın amacı: kendi küçük hattıyla kurbanın büyük hattını doldurmak.
- **Panel adımları:**
  1. Saldırganın hattı 5 Mbit/s, kurbanınki 10 Gbit/s. Doğrudan saldırsa kurbanı dolduramaz.
  2. Saldırgan internete açık bir DNS sunucusuna küçük bir istek gönderiyor. İsteğin gönderen adresine kendi IP’si yerine kurbanın IP’sini yazıyor (IP spoofing).
  3. DNS sunucusu cevabı gönderen adrese, yani kurbana yolluyor. Cevap istekten 54 kata kadar büyük: buna yükseltme denir.
  4. memcached sunucularında bu kat 51.000’e çıkıyor. Kurbanın hattı doluyor; gerçek kullanıcıların paketleri de geçemiyor.
  5. Gerçek saldırıda bunu binlerce cihazlık bir Botnet aynı anda yapar. Trafik binlerce farklı yerden geldiği için tek bir adresi engellemek işe yaramaz.

**Önlem**
- **Amaç:** Sahte isteği, yükselticiyi ya da saldırı trafiğini kurbana varmadan durdurmak.
- **Panel adımları:**
  1. BCP38: ISP, kendi ağından çıkan ama kaynak adresi kendisine ait olmayan paketleri düşürür. Sahte istek daha yola çıkmadan durur.
  2. DNS ve memcached gibi servisler yalnızca kendi ağına cevap verecek şekilde ayarlanır. İnternete açık sunucu kalmayınca yükseltici de kalmaz.
  3. CDN / trafik temizleme: Kurbanın trafiği önce çok büyük kapasiteli bir merkezden geçer. Saldırı trafiği orada süzülür, yalnızca gerçek istekler sunucuya ulaşır.
- **Neden işe yarar?** Saldırı sahte adres ve açık sunucu olmadan büyüyemez; büyüse bile kurbana varmadan süzülür.

---

### K2 · SYN Flood

**Tanım**
- **Soru:** SYN Flood nedir?
- **Tanım:** SYN Flood, sunucuya bağlantı başlatma isteklerini (SYN) yağdırıp bu bağlantıları hiç tamamlamayarak sunucunun bağlantı kuyruğunu dolduran bir DoS saldırısıdır.
- **Kartlar:**

  | Etiket | Değer |
  |---|---|
  | Hedef | Sunucunun bağlantı kuyruğu (Backlog) |
  | Sonuç | Sunucu çalışır ama yeni bağlantı kabul edemez |
  | Kullandığı zayıflık | TCP’nin bağlantı tamamlanmadan yer ayırması |
  | Türü | Protokol saldırısı, bir DoS çeşidi |

**Kavram**
- **Giriş:** SYN Flood’u anlamak için önce normal bir TCP bağlantısına bakalım:
- **Maddeler:**
  1. Bağlantı üç mesajla kurulur: istemci SYN, sunucu SYN-ACK, istemci ACK gönderir. Buna üçlü el sıkışma denir.
  2. Sunucu SYN’i alınca bağlantı için bir yer ayırır ve son ACK’yi bekler. Bu bekleme kuyruğuna Backlog denir.
  3. Normalde ACK milisaniyeler içinde gelir ve yer hemen boşalır.
  4. Backlog’un yeri sınırlıdır; doluysa yeni gelen SYN reddedilir.

**Saldırı**
- **Başlık:** SYN Flood
- **Amaç:** Saldırganın amacı: Backlog’u hiç tamamlanmayacak bağlantılarla doldurmak.
- **Panel adımları:**
  1. Önce normal durum: Gerçek istemciler bağlanıyor; her bağlantı Backlog’da kısa süre kalıp çıkıyor.
  2. Saldırgan Botnet’ten saniyede binlerce SYN gönderiyor. Her SYN, Backlog’da bir yer kaplıyor (kırmızı yuvalar).
  3. SYN’lerin gönderen adresi sahte. Sunucunun SYN-ACK cevabı var olmayan adreslere gidiyor; ACK hiç gelmediği için yerler boşalmıyor.
  4. Backlog doldu. Gerçek istemcinin SYN’i reddediliyor: sunucu çalışıyor ama kimse bağlanamıyor.

**Önlem**
- **Amaç:** ACK gelmeden sunucunun yer ayırmamasını sağlamak.
- **Panel adımları:**
  1. İlk akla gelen çözüm Backlog’u büyütmek. Ama saldırgan hızını artırınca büyük kuyruk da dolar; bu yalnızca zaman kazandırır.
  2. SYN cookies: Sunucu SYN geldiğinde hiç yer ayırmaz. Bağlantı bilgilerini bir sayıya çevirip SYN-ACK’in sıra numarası (ISN) olarak gönderir.
  3. Gerçek istemci bu numaranın bir fazlasıyla ACK döndürür; sunucu numarayı doğrulayıp bağlantıyı o anda kurar. Sahte adreslerden ACK gelmediği için hiç yer harcanmaz.
- **Neden işe yarar?** Yer ancak istemci gerçekten var olduğunu ACK ile kanıtladıktan sonra ayrılır.

---

### K3 · Spoofing

**Tanım**
- **Soru:** Spoofing nedir?
- **Tanım:** Spoofing, bir paketteki ya da mesajdaki gönderen bilgisini sahteleyerek kendini başka biri gibi göstermektir. Türkçede kimlik sahteciliği olarak da geçer.
- **Kartlar:**

  | Etiket | Değer |
  |---|---|
  | Hedef | Alıcının “bu kimden geldi?” bilgisi |
  | Sonuç | Alıcı sahte pakete ya da mesaja güvenir |
  | Kullandığı zayıflık | Gönderen bilgisini gönderenin kendisinin yazması |
  | Türleri | IP, MAC, ARP, DNS, e-posta, arayan numara |

**Kavram**
- **Giriş:** Neden mümkün olduğunu bir paket başlığı üzerinde görelim:
- **Maddeler:**
  1. Bir paketin gönderen alanını gönderen bilgisayar kendisi yazar; yolda kimse kontrol etmez.
  2. Aynı durum e-postadaki From satırı, ARP cevapları ve DNS cevapları için de geçerlidir.
  3. Spoofing çoğu zaman tek başına değil, başka bir saldırının aracı olarak kullanılır.
  4. IP spoofing’i DoS ve SYN Flood’da gördük; şimdi e-posta spoofing’ine bakıyoruz.

**Saldırı**
- **Başlık:** E-posta spoofing’i
- **Amaç:** Saldırganın amacı: e-postayı üniversiteden geliyormuş gibi gösterip parola çalmak.
- **Panel adımları:**
  1. E-postayı taşıyan SMTP protokolü, From satırındaki adresin gerçek olup olmadığını kontrol etmez. Saldırgan oraya üniversitenin adresini yazıyor.
  2. E-posta gelen kutusuna düşüyor. Öğrenci gönderen olarak destek@ornekuni.edu.tr adresini görüyor ve güveniyor.
  3. Bağlantının görünen metni üniversiteyi gösteriyor ama gittiği adres başka. Alan adı sağdan sola okunur: gerçek sahibi giris-dogrula.com.

**Önlem**
- **Amaç:** E-postanın gerçekten o alan adından gelip gelmediğini doğrulamak.
- **Panel adımları:**
  1. SPF: Üniversite DNS’te “adıma yalnızca şu sunucular e-posta gönderebilir” diye bir liste yayımlar. Saldırganın sunucusu listede yok, SPF başarısız.
  2. DKIM: Gerçek e-postalar gönderen sunucunun anahtarıyla dijital olarak imzalanır. Sahte e-postada geçerli bir imza yok.
  3. DMARC: SPF ve DKIM başarısız olursa ne yapılacağını söyler. p=reject kuralıyla sahte e-posta gelen kutusuna hiç ulaşmaz.
  4. Sınır: Saldırgan benzer bir alan adı (ornek-uni.com) alıp kendi kayıtlarını kurarsa üç kontrolden de geçer. Bunu yalnızca adresi dikkatle okumak yakalar.
- **Neden işe yarar?** E-postanın kaynağı yalnızca yazılan adrese göre değil, alan adı sahibinin yayımladığı kayıtlara göre doğrulanır.

---

### K4 · DNS

**Tanım**
- **Soru:** DNS cache poisoning nedir?
- **Tanım:** DNS cache poisoning, DNS sunucusunun önbelleğine sahte bir adres kaydı yerleştirerek kullanıcıları, doğru adresi yazsalar bile sahte bir siteye yönlendiren saldırıdır.
- **Kartlar:**

  | Etiket | Değer |
  |---|---|
  | Hedef | DNS Resolver’ın önbelleği |
  | Sonuç | Kullanıcı doğru adresi yazar ama sahte siteye gider |
  | Kullandığı zayıflık | DNS cevaplarının imzasız olması |
  | Kimi etkiler? | O DNS Resolver’ı kullanan herkesi |

**Kavram**
- **Giriş:** Önce DNS’in normalde nasıl çalıştığına bakalım:
- **Maddeler:**
  1. Bilgisayarlar birbirini IP adresiyle bulur; DNS, alan adını IP adresine çeviren sistemdir.
  2. Bilgisayarın soru sorduğu sunucuya DNS Resolver denir; cevabı bilmiyorsa yetkili sunucuya sorar.
  3. Gelen cevap bir süre (TTL) önbellekte tutulur ve soran herkese oradan verilir.
  4. Soru ile cevap yalnızca 16 bitlik bir numarayla (TXID) eşleştirilir; cevap imzalı değildir.

**Saldırı**
- **Başlık:** DNS cache poisoning
- **Amaç:** Saldırganın amacı: gerçek cevaptan önce sahte bir cevabı DNS Resolver’a kabul ettirmek.
- **Panel adımları:**
  1. Önbellekte ornekbanka.com kaydı yok. DNS Resolver yetkili sunucuya soruyor; sorunun numarası (TXID) dışarıdan görünmüyor.
  2. Saldırgan, gerçek cevap gelmeden önce farklı TXID’ler deneyen binlerce sahte cevap gönderiyor. Hepsinde “ornekbanka.com = saldırganın IP’si” yazıyor.
  3. Sahte cevaplardan biri doğru TXID’yi tutturup gerçek cevaptan önce varıyor. DNS Resolver onu önbelleğe yazıyor; gerçek cevap geç kaldığı için atılıyor.
  4. Artık bu DNS Resolver’ı kullanan herkes ornekbanka.com yazınca saldırganın sitesine gidiyor. Adres çubuğu doğru görünüyor: buna pharming denir.

**Önlem**
- **Amaç:** Sahte cevabı tahmin edilemez ya da kabul edilemez hâle getirmek.
- **Panel adımları:**
  1. Rastgele kaynak port: Saldırgan artık TXID’ye ek olarak portu da tahmin etmek zorunda. Olasılık 65.536’da birden 4,3 milyarda bire düşüyor.
  2. DNSSEC: Gerçek cevaplar alan adı sahibinin anahtarıyla imzalanır. İmzası olmayan ya da tutmayan cevap önbelleğe yazılmaz.
  3. DoH / DoT: Bilgisayar ile DNS Resolver arasındaki DNS trafiği şifrelenir; yerel ağdaki saldırgan araya giremez.
- **Neden işe yarar?** Cevabın doğruluğu artık tahmin edilebilir bir numaraya değil, imzaya dayanır.

---

### K5 · ARP Poisoning

**Tanım**
- **Soru:** ARP Poisoning nedir?
- **Tanım:** ARP Poisoning, yerel ağdaki cihazlara sahte ARP cevapları göndererek onların trafiğini saldırganın bilgisayarından geçiren saldırıdır.
- **Kartlar:**

  | Etiket | Değer |
  |---|---|
  | Hedef | Cihazların ARP tablosu |
  | Sonuç | Saldırgan trafiği görür ya da değiştirir (Man-in-the-Middle) |
  | Kullandığı zayıflık | ARP cevaplarının doğrulanmaması |
  | Nerede olur? | Aynı yerel ağda: aynı Wi-Fi ya da Switch |

**Kavram**
- **Giriş:** Önce yerel ağda cihazların birbirini nasıl bulduğuna bakalım:
- **Maddeler:**
  1. Yerel ağda paketler IP adresiyle değil, ağ kartının MAC adresiyle teslim edilir.
  2. Bilgisayar “192.168.1.1 kimde?” diye herkese sorar; Router kendi MAC adresiyle cevap verir.
  3. Cevap ARP tablosuna yazılır ve bir süre oradan kullanılır.
  4. ARP, cevabın gerçekten o cihazdan gelip gelmediğini kontrol etmez; sorulmamış bir cevabı bile kabul eder.

**Saldırı**
- **Başlık:** ARP Poisoning
- **Amaç:** Saldırganın amacı: kendini Router gibi tanıtıp kurbanın trafiğini kendi üzerinden geçirmek.
- **Panel adımları:**
  1. Normal durum: Kurbanın internete giden trafiği Switch üzerinden doğrudan Router’a gidiyor.
  2. Saldırgan kurbana “192.168.1.1 benim MAC adresimde” diyen sahte bir ARP cevabı gönderiyor. Kurbanın ARP tablosu değişiyor.
  3. Kurban, Router’a gönderdiğini sandığı her paketi artık saldırgana gönderiyor. Saldırgan paketleri Router’a iletmeye devam ettiği için bağlantı kopmuyor: Man-in-the-Middle.
  4. Kurban HTTP kullanan bir siteye giriş yapıyor. Trafik şifresiz olduğu için saldırgan parolayı açıkça okuyor.
  5. Saldırıyı fark etmenin yolu: arp -a çıktısında iki farklı IP adresinin aynı MAC adresini göstermesi.

**Önlem**
- **Amaç:** Trafiği okunamaz yapmak ya da sahte ARP cevabını ağda durdurmak.
- **Panel adımları:**
  1. HTTPS: Trafik yine saldırgandan geçer ama şifrelidir. Saldırgan yalnızca hedef adresi ve trafik miktarını görür, içeriği okuyamaz.
  2. DAI (Dynamic ARP Inspection): Switch her ARP cevabını DHCP kayıtlarıyla karşılaştırır. Kayıtla uyuşmayan sahte cevap porttan geçemez.
- **Neden işe yarar?** HTTPS içeriği korur; DAI ise doğrulanmayan ARP cevabını ağın kendisinde doğrular.

---

### K6 · Password

**Tanım**
- **Soru:** Parola saldırıları nedir?
- **Tanım:** Parola saldırıları, bir hesabın parolasını tahmin ederek, deneyerek ya da sızmış verilerden çözerek ele geçirmeye yönelik saldırılardır.
- **Kartlar:**

  | Etiket | Değer |
  |---|---|
  | Hedef | Kullanıcı hesapları ve parola veritabanları |
  | Sonuç | Saldırgan hesaba kullanıcı gibi girer |
  | Kullandığı zayıflık | Kısa, tahmin edilebilir ve tekrar kullanılan parolalar |
  | Yöntemler | Brute force, Dictionary attack, Password spraying, Credential stuffing |

**Kavram**
- **Giriş:** Önce sitelerin parolayı nasıl sakladığına bakalım:
- **Maddeler:**
  1. Doğru tasarlanmış bir site parolanın kendisini değil Hash’ini saklar; Hash geri çevrilemez.
  2. Giriş yaparken yazdığınız parolanın Hash’i hesaplanır ve kayıtlı Hash ile karşılaştırılır.
  3. Veritabanı sızarsa saldırgan, tahminlerinin Hash’ini hesaplayıp eşleşme arar.
  4. Brute force bütün olasılıkları, Dictionary attack sızmış parola listelerini dener.

**Saldırı**
- **Başlık:** Sızan Hash’lerin kırılması
- **Amaç:** Saldırganın amacı: sızan Hash’lerden parolaları geri bulmak.
- **Panel adımları:**
  1. Bir sitenin kullanıcı tablosu sızdı. Parolalar Salt olmadan MD5 ile saklanmış; aynı parolayı seçen iki kullanıcının Hash’i de aynı.
  2. Saldırgan ekran kartlı bir düzenekle tahmin üretip Hash’liyor. MD5 hızlı olduğu için saniyede 100 milyar deneme yapılabiliyor.
  3. Önce sızmış listelerdeki parolalar deneniyor (Dictionary attack). 123456 ve qwerty123 gibi parolalar saniyeler içinde bulunuyor.
  4. Listede olmayan 8 karakterli rastgele bir parola için bütün olasılıklar denenirse (Brute force) bu bile yaklaşık 18 saat sürüyor.

**Önlem**
- **Amaç:** Her tahmini pahalı, her Hash’i benzersiz yapmak.
- **Panel adımları:**
  1. Salt: Her kullanıcının parolasına, Hash’lenmeden önce ona özel rastgele bir değer eklenir. Artık aynı parolalar bile farklı Hash üretir.
  2. bcrypt: Kasıtlı olarak yavaş çalışan bir Hash algoritmasıdır. Deneme hızı saniyede 10.000’e düşer; 8 karakterlik parolanın süresi 21.000 yıla çıkar.
  3. Sınır: 123456 gibi listenin başındaki parolalar yine ilk denemelerde bulunur. Bu yüzden uzun, tekrar kullanılmayan parola ve Multi-Factor Authentication gerekir.
- **Neden işe yarar?** Saldırganın her tahmini çok daha uzun sürer; ama zayıf bir parolayı hiçbir saklama yöntemi kurtaramaz.

---

### K7 · Replay

**Tanım**
- **Soru:** Replay saldırısı nedir?
- **Tanım:** Replay saldırısı, ağda yakalanan geçerli bir mesajı (örneğin bir giriş isteğini) değiştirmeden tekrar göndererek sistemi kandırma saldırısıdır.
- **Kartlar:**

  | Etiket | Değer |
  |---|---|
  | Hedef | Kimlik doğrulama mesajları |
  | Sonuç | Saldırgan parolayı bilmeden giriş yapar |
  | Kullandığı zayıflık | Sunucunun mesajın taze olup olmadığına bakmaması |
  | Şifre kırılır mı? | Hayır; şifreli mesaj olduğu gibi kullanılır |

**Kavram**
- **Giriş:** Saldırının mantığını tek bir mesaj üzerinde görelim:
- **Maddeler:**
  1. Saldırgan ağdaki bir giriş mesajını kaydeder; içini çözmesine gerek yoktur.
  2. Daha sonra aynı mesajı olduğu gibi sunucuya tekrar gönderir.
  3. Sunucu mesajın yeni mi eski mi olduğuna bakmıyorsa onu yeni bir giriş sanar.
  4. Pass-the-hash bu fikrin Windows ağlarındaki biçimidir: parola yerine çalınan Hash kullanılır.

**Saldırı**
- **Başlık:** Replay ve pass-the-hash
- **Amaç:** Saldırganın amacı: kullanıcının giriş mesajını tekrar kullanarak onun yerine geçmek.
- **Panel adımları:**
  1. Kullanıcı dosya sunucusuna giriş yapıyor. Saldırgan, Switch’teki port yansıtma ile bu giriş mesajının bir kopyasını alıyor.
  2. Saldırgan kaydettiği mesajı sunucuya tekrar gönderiyor. Mesajda zamana ya da oturuma bağlı hiçbir bilgi olmadığı için sunucu kabul ediyor.
  3. Pass-the-hash: Saldırgan ele geçirdiği bir bilgisayarın belleğinden NT Hash’i alıyor. NTLM’de giriş cevabı Hash’ten hesaplandığı için parolayı bilmeden giriyor.

**Önlem**
- **Amaç:** Her giriş mesajını tek kullanımlık yapmak.
- **Panel adımları:**
  1. Nonce: Sunucu her girişte tek kullanımlık rastgele bir sayı verir ve mesaj bu sayıyla hesaplanır. Eski mesajın sayısı kullanılmış olduğu için reddedilir.
  2. Kısa ömürlü kodlar: Doğrulama uygulamalarındaki altı haneli kodlar 30 saniyede bir değişir; yakalanan kod kısa sürede geçersiz olur.
  3. Kerberos: NTLM kapatılıp Kerberos kullanılırsa çalınan Hash ile bu yoldan giriş yapılamaz.
- **Neden işe yarar?** Her mesaj yalnızca bir kez ve kısa bir süre geçerli olur; kopyası işe yaramaz.

---

### K8 · Hijacking

**Tanım**
- **Soru:** Session hijacking nedir?
- **Tanım:** Session hijacking, kullanıcının giriş yaptıktan sonra aldığı oturum Cookie’sini çalıp onun yerine sisteme girmektir. Hijacking genel olarak bir oturumu ya da trafiği ele geçirmek demektir.
- **Kartlar:**

  | Etiket | Değer |
  |---|---|
  | Hedef | Oturum Cookie’si |
  | Sonuç | Saldırgan parola ve Multi-Factor Authentication olmadan hesaba girer |
  | Kullandığı zayıflık | Sunucunun girişten sonra yalnızca Cookie’ye bakması |
  | Türleri | Session, SSL stripping, DNS ve BGP hijacking |

**Kavram**
- **Giriş:** Önce bir sitenin giriş yaptığınızı nasıl hatırladığına bakalım:
- **Maddeler:**
  1. Parola ve Multi-Factor Authentication yalnızca giriş anında bir kez kontrol edilir.
  2. Sunucu girişten sonra tarayıcıya bir oturum Cookie’si verir.
  3. Sonraki her istekte bu Cookie gönderilir ve sunucu kimliği yalnızca ona bakarak tanır.
  4. Yani Cookie’yi taşıyan herkes, sunucu için o kullanıcıdır.

**Saldırı**
- **Başlık:** Cookie çalarak oturum ele geçirme
- **Amaç:** Saldırganın amacı: kurbanın Cookie’sini çalıp kendi tarayıcısında kullanmak.
- **Panel adımları:**
  1. Sitede bir açık (XSS) var: Saldırgan bir yorumun içine gizli bir betik yerleştirmiş.
  2. Kurban sayfayı açınca betik çalışıyor; tarayıcıdaki oturum Cookie’sini okuyup saldırganın sunucusuna gönderiyor.
  3. Saldırgan Cookie’yi kendi tarayıcısına ekleyip sayfayı yeniliyor. Sunucu onu kurban sanıyor; parola ya da Multi-Factor Authentication sorulmuyor.

**Önlem**
- **Amaç:** Cookie’nin okunmasını, şifresiz gönderilmesini ve uzun süre geçerli kalmasını önlemek.
- **Panel adımları:**
  1. HttpOnly: Bu işareti taşıyan Cookie’yi sayfadaki betikler okuyamaz; XSS betiği boş bir değer alır.
  2. Secure: Bu işareti taşıyan Cookie yalnızca şifreli (HTTPS) bağlantıda gönderilir; şifresiz ağda dinlenemez.
  3. Çıkış yapılınca sunucu oturumu siler ve çalınan Cookie işe yaramaz hâle gelir. Kısa oturum süreleri de aynı etkiyi yapar.
- **Neden işe yarar?** Cookie ya hiç ele geçirilemez ya da ele geçirilse bile kısa sürede geçersiz olur.

---

### K9 · Zero-Day

**Tanım**
- **Soru:** Zero-day nedir?
- **Tanım:** Zero-day, üreticinin henüz bilmediği ya da yamasını yayımlamadığı bir yazılım açığıdır. Bu açığı kullanan saldırıya zero-day saldırısı denir.
- **Kartlar:**

  | Etiket | Değer |
  |---|---|
  | Hedef | Yaması olmayan yazılımlar |
  | Sonuç | Savunucunun kullanabileceği hazır bir yama yoktur |
  | Adı nereden gelir? | Üreticinin açığı kapatmak için “sıfır günü” vardır |
  | Yamadan sonra | Yüklenmemiş yamanın açığına n-day denir |

**Kavram**
- **Giriş:** Bir açığın hayatını zaman çizgisi üzerinde görelim:
- **Maddeler:**
  1. Bir hata yazılıma girer ve bir süre kimse fark etmez.
  2. Saldırgan onu üreticiden önce bulursa, yama çıkana kadar geçen süreye zero-day penceresi denir.
  3. Yama yayımlanınca açığın yeri de görünür olur; saldırganlar hızla exploit yazar.
  4. Yamayı yüklemeyen sistemler bu dönemde hedef olur: buna n-day denir.

**Saldırı**
- **Başlık:** Zero-day’den solucana
- **Amaç:** Saldırının iki dönemi: yama yokken (zero-day) ve yama varken yüklenmemişken (n-day).
- **Panel adımları:**
  1. Gün 30: Saldırgan açığı buldu ve sessizce birkaç hedefe karşı kullanıyor. Yama yok; saldırı daha önce görülmediği için antivirüs de tanımıyor.
  2. Gün 100: Üretici yamayı yayımladı. Açık 70 gün boyunca savunmasız kaldı: zero-day penceresi.
  3. Gün 115: Yamayı inceleyen saldırganlar açığın yerini buldu ve exploit kodu herkese açıldı.
  4. Gün 159: Bu açığı kullanan bir solucan yayılıyor. Yamayı 90 gün erteleyen kurumun 40 bilgisayarı birden şifreleniyor.

**Önlem**
- **Amaç:** Yamayı hızlı yüklemek; yama yokken de zararı sınırlamak.
- **Panel adımları:**
  1. Aynı senaryoda yama 14 günde yüklenirse solucan geldiğinde bütün bilgisayarlar yamalıdır ve hiçbiri etkilenmez.
  2. Yama yokken ağı bölümlere ayırmak ve davranış izleyen EDR yazılımı yayılmayı sınırlar, ama tamamen durduramaz.
- **Neden işe yarar?** n-day’e karşı tek kesin çözüm hızlı yamadır; zero-day’e karşı katmanlı savunma zararı küçültür.

---

### K10 · Memory / Buffer

**Tanım**
- **Soru:** Buffer overflow nedir?
- **Tanım:** Buffer overflow (bellek taşması), bir programın bellekte bir veri için ayırdığı alana o alandan uzun veri yazılması ve taşan baytların yandaki önemli bilgilerin üzerine yazılmasıdır.
- **Kartlar:**

  | Etiket | Değer |
  |---|---|
  | Hedef | Programın Stack’teki dönüş adresi |
  | Sonuç | Program çöker ya da saldırganın istediği yere atlar |
  | Kullandığı zayıflık | Girdinin uzunluğunun kontrol edilmemesi |
  | Nerede görülür? | Başta C ve C++ ile yazılmış programlarda |

**Kavram**
- **Giriş:** Önce bir fonksiyon çalışırken belleğin nasıl düzenlendiğine bakalım:
- **Maddeler:**
  1. Bir fonksiyon çağrılınca Stack’te ona ait bir alan açılır.
  2. Bu alanda değişkenler (örneğin 16 baytlık ad dizisi) ve fonksiyon bitince dönülecek adres durur.
  3. C’deki gets ve strcpy gibi fonksiyonlar, kopyaladıkları verinin alana sığıp sığmadığına bakmaz.
  4. Sığmayan baytlar yukarıdaki alanların ve en sonunda dönüş adresinin üzerine yazılır.

**Saldırı**
- **Başlık:** Stack buffer overflow
- **Amaç:** Saldırganın amacı: dönüş adresini ezerek programı istediği yere atlatmak.
- **Panel adımları:**
  1. Kısa girdi “Ali” 16 baytlık alana sığıyor. Fonksiyon bitince program dönüş adresine bakıp normal şekilde main()’e dönüyor.
  2. 40 baytlık girdi alana sığmıyor; taşan baytlar önce kayıtlı EBP’nin, sonra dönüş adresinin üzerine yazılıyor. Program anlamsız bir adrese atlayıp çöküyor.
  3. Saldırgan girdinin son 4 baytını seçerek yazarsa dönüş adresini istediği yere çevirir: program yetkisiz admin_paneli() fonksiyonuna atlıyor.

**Önlem**
- **Amaç:** Taşmayı fark etmek ya da taşsa bile işe yaramamasını sağlamak.
- **Panel adımları:**
  1. Stack canary: Dönüş adresinin önüne rastgele bir değer konur. Taşma bu değeri bozar; program bunu görünce kendini durdurur.
  2. ASLR: Bellek adresleri her çalıştırmada rastgele değişir. Saldırganın yazdığı adres artık boşluğu gösterir.
  3. DEP/NX: Stack gibi veri alanlarındaki baytlar kod olarak çalıştırılamaz.
  4. Kökten çözüm: Rust, Go, Java ve C# gibi bellek güvenli diller sınırı kendileri kontrol eder. Ciddi açıkların yaklaşık %70’i bellek hatasıdır.
- **Neden işe yarar?** Taşma ya yakalanır ya da saldırganın hedeflediği adres ve kod kullanılamaz hâle gelir.

---

## 3. Süre

- **Konu içi bölüşüm:** Konu süresi değişmez; adımlar arasında yeniden bölünür.

  | Adım | Süre |
  |---|---|
  | Tanım | 0,5 dk |
  | Kavram | 0,75 dk |
  | Saldırı | 1 dk |
  | Önlem | 0,75 dk |
  | Gerçek olay | 0,25 dk |
  | Sen dene + kart | 0,75 dk |

- **Kısa konular:** Spoofing ve Replay 3 dakikalık konular. Bunlarda tanım 0,5 dakika kalır; saldırı ve önlem 0,75'er dakikaya iner.
- **Ders toplamı:** 60 dakika kalır.

## 4. Konuşmacı notları

- **Tanım adımı:** Not: "Tanımı yüksek sesle okuyun ve dört kartı tek tek gösterin. Öğrencilere sorun: Bu saldırı neyi hedefliyor, sonucunda ne oluyor?"
- **Diğer notlar:** Kavram, saldırı ve önlem notları olduğu gibi kalır. Artık ekrandaki metin daha açıklayıcı olduğu için notlar ek bilgi olarak kullanılır.

## 5. Kabul testleri (ek)

- [ ] Her konu `-tanim` adımıyla başlıyor; soru, tanım ve 4 kart görünüyor (10 konu).
- [ ] Saldırı ve önlem adımlarında panelde amaç satırı ve beat'lerle biriken numaralı adımlar var. ← ile geri sarınca liste de geri dönüyor.
- [ ] Önlem adımının son beat'inde "Neden işe yarar?" kutusu çıkıyor.
- [ ] Anlatım modunda sahnede balon yok; aktif adımın numarası sahnede ilgili düğümün yanında görünüyor.
- [ ] 1280×720 ve 1920×1080'de panel kaydırmadan sığıyor (en uzunları: DoS saldırısı 5 adım, ARP saldırısı 5 adım, Spoofing ve Memory önlemi 4 adım + kutu). 390px telefonda panel sahnenin altında.
- [ ] `check:text` yeni sınırlarla 0 aşım veriyor; `check:terms` 0 hata veriyor.
- [ ] Bütün ders → ile baştan sona geziliyor (85 adım); süre toplamı 60 dk.
