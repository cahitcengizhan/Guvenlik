# Siber Saldırı Simülatörü v3 · İçerik ve Akış

> Bu dosyada ekranda görünen bütün metinler, her sahnenin beat'leri (→ basışları), öğrenci görevleri, kontrol soruları ve konuşmacı notları var. Davranış ve teknik ayrıntılar `V3_SPEC.md`'de.
>
> - **Ekran metinleri** aynen kullanılır. Kısaltılabilir, uzatılamaz (`V3_SPEC.md` § 1.3).
> - **Terimler** `glossary.js`'ten gelir. Bu dosyada terimler zaten doğru yazımla yazıldı.
> - **Kaynak:** Gerçek olaylardaki sayılar dersin sunumu ve raporuyla aynıdır. Cloudflare sayıları 28 Kasım 2026'da Cloudflare raporlarından yeniden doğrulandı.
> - Metinlerde tipografik kesme (’) ve tırnak (“ ”) kullanılır.

---

## 1. Akış ve zaman planı (60 dakika)

Sunumu iki konuşmacı yarı yarıya bölüşür. Ekranda isim yazmaz; not panelinde yalnızca "1. konuşmacı" ve "2. konuşmacı" görünür.

**Bir konunun 4 dakikası kabaca şöyle harcanır:** Kavram 1 dk · Saldırı 1 dk · Önlem 0,5 dk · Gerçek olay 0,5 dk · Sen dene ve kart 1 dk.

**Sen dene adımında** sunucu görevleri projeksiyonda yapar, öğrenciler aynı anda kendi cihazlarında yapar. Yetişemeyen öğrenci kaldığı yerden ders sonunda devam eder. Kartlar tarayıcıda kalır ve ekran görüntüleri ders sonunda Drive'a yüklenir.

| # | Adım | Ek | Tür | Konuşmacı | Süre (dk) | Başlangıç |
|---|---|---|---|---|---|---|
| 1 | Açılış | `#acilis` | intro | 1 | 1,5 | 0:00 |
| 2 | Gündem | `#gundem` | section | 1 | 0,5 | 1:30 |
| 3 | 10.1 başlığı | `#b101` | section | 1 | 0,25 | 2:00 |
| 4 | K1 · DoS / DDoS | `#dos-…` | konu | 1 | 4,5 | 2:15 |
| 5 | K2 · SYN Flood | `#syn-…` | konu | 1 | 4 | 6:45 |
| 6 | K3 · Spoofing | `#spoof-…` | konu | 1 | 3 | 10:45 |
| 7 | 10.1 özeti | `#ozet101` | recap | 1 | 0,5 | 13:45 |
| 8 | Etkinlik · Cloudflare Radar | `#radar` | activity | 1 | 7 | 14:15 |
| 9 | 10.2 başlığı | `#b102` | section | 1 | 0,25 | 21:15 |
| 10 | K4 · DNS | `#dns-…` | konu | 1 | 4 | 21:30 |
| 11 | K5 · ARP Poisoning | `#arp-…` | konu | 1 | 4 | 25:30 |
| | **Konuşmacı değişimi** | | | | 0,5 | 29:30 |
| 12 | K6 · Password | `#parola-…` | konu | 2 | 4 | 30:00 |
| 13 | K7 · Replay | `#replay-…` | konu | 2 | 3 | 34:00 |
| 14 | 10.2 özeti | `#ozet102` | recap | 2 | 0,5 | 37:00 |
| 15 | 10.3 başlığı | `#b103` | section | 2 | 0,25 | 37:30 |
| 16 | K8 · Hijacking | `#hijack-…` | konu | 2 | 4 | 37:45 |
| 17 | K9 · Zero-Day | `#zeroday-…` | konu | 2 | 4 | 41:45 |
| 18 | K10 · Memory / Buffer | `#bellek-…` | konu | 2 | 4 | 45:45 |
| 19 | 10.3 özeti | `#ozet103` | recap | 2 | 0,5 | 49:45 |
| 20 | Final · Saldırı zinciri | `#final-…` | chain | 2 | 3 | 50:15 |
| 21 | Kapanış tablosu | `#matris` | matrix | 2 | 1 | 53:15 |
| 22 | Quiz ve final özet kartı | `#quiz`, `#ozet` | quizlink | 2 | 5,75 | 54:15 |
| | **Toplam** | | | | **60** | |

- 1. konuşmacı: 0:00–30:00. 2. konuşmacı: 30:00–60:00.
- Her konunun içindeki adımların ekleri: `-kavram`, `-saldiri`, `-onlem`, `-olay`, `-dene`, `-kart`.
- Zaman sıkışırsa ilk kısalacak yerler: Radar etkinliği 7 → 5 dk ve quiz süresi (form ders sonrasına kalabilir). Bu öncelik konuşmacı notlarında da yazar.

---

## 2. Terim sözlüğü (`glossary.js`)

Ekranda soldaki yazım kullanılır. Sağdaki açıklama, terime tıklanınca açılan kartta görünür (1 satır).

| Ekranda | Kart açıklaması | Yerine kullanılmayacak |
|---|---|---|
| Router | Ağları birbirine bağlayıp paketleri hedefe yönlendiren cihaz. | ağ geçidi |
| Switch | Yerel ağdaki cihazları bağlayan ve trafiği MAC adresine göre ileten cihaz. | anahtar |
| DNS Resolver | Alan adının IP adresini bulan ve cevabı önbellekte tutan sunucu. | çözümleyici |
| ISP | İnternet servis sağlayıcısı: evinize ya da kurumunuza internet veren şirket. | İSS |
| Cookie | Sitenin tarayıcına verdiği küçük veri. Oturum Cookie’si giriş yaptığını kanıtlar. | çerez, oturum çerezi |
| Phishing | Parola ya da bilgi aldırmak için hazırlanmış sahte e-posta, mesaj ya da site. | oltalama |
| Multi-Factor Authentication | Paroladan sonra ikinci bir doğrulama (telefon kodu, uygulama onayı) isteyen giriş. | MFA |
| Salt | Hash’lenmeden önce parolaya eklenen, her kullanıcıya özel rastgele değer. | tuz |
| Hash | Veriden sabit uzunlukta bir “parmak izi” üreten tek yönlü fonksiyon. | — |
| Stack | Fonksiyonların yerel değişkenlerini ve dönüş adresini tutan bellek alanı. | yığın |
| Heap | Programın çalışırken ihtiyaç duydukça ayırdığı bellek alanı. | — |
| Backlog | Sunucunun tamamlanmamış bağlantıları beklettiği kuyruk. | — |
| Botnet | Zararlı yazılımla ele geçirilmiş, tek merkezden yönetilen cihazlar ağı. | — |
| Firewall | Ağ trafiğini kurallara göre geçiren ya da engelleyen güvenlik sistemi. | güvenlik duvarı (ilk geçişte parantezle verilebilir) |
| DoS / DDoS | Hizmeti erişilemez kılma saldırısı / bunun binlerce cihazdan yapılanı. | — |
| Spoofing | Paketteki ya da mesajdaki kaynak bilgisini sahtelemek. | — |
| IP adresi | Bir cihazın ağdaki adresi (ör. 192.168.1.10). | — |
| MAC adresi | Ağ kartının yerel ağdaki fiziksel adresi (ör. aa-bb-cc-11-22-33). | — |
| TCP / UDP | Bağlantı kuran (TCP) ve bağlantı kurmadan gönderen (UDP) iki taşıma protokolü. | — |
| SYN / SYN-ACK / ACK | TCP bağlantısı kurulurken gönderilen üç mesaj. | — |
| TXID | DNS sorusunu cevabıyla eşleştiren 16 bitlik numara. | — |
| TTL | Bir kaydın önbellekte kalacağı süre. | — |
| DNSSEC | DNS cevaplarını alan adı sahibinin anahtarıyla imzalayan güvenlik eklentisi. | — |
| ARP | Yerel ağda IP adresini MAC adresine çeviren protokol. | — |
| DAI | Dynamic ARP Inspection: Switch’in sahte ARP cevaplarını düşürmesi. | — |
| Man-in-the-Middle | Saldırganın iki taraf arasına girip trafiği görmesi ya da değiştirmesi. | — |
| HTTPS / TLS | Web trafiğini şifreleyen protokol. | — |
| HSTS | Tarayıcıya siteye yalnızca HTTPS ile bağlanmasını söyleyen kural. | — |
| BCP38 | ISP’nin, ağından çıkan sahte kaynak adresli paketleri düşürmesi. | — |
| SPF / DKIM / DMARC | E-postanın gerçekten o alan adından geldiğini doğrulayan üç DNS kaydı. | — |
| Brute force | Bütün olası parolaları sırayla denemek. | kaba kuvvet |
| Dictionary attack | Sızmış ve yaygın parola listelerini denemek. | sözlük saldırısı (ekranda Türkçesi de olabilir: "Sözlük saldırısı") |
| Password spraying | Çok sayıda hesapta birkaç yaygın parolayı denemek. | — |
| Credential stuffing | Bir siteden sızan kullanıcı adı ve parola çiftlerini başka sitelerde denemek. | — |
| bcrypt / Argon2id | Kasıtlı olarak yavaş çalışan parola Hash algoritmaları. | — |
| Nonce | Her girişte bir kez kullanılan rastgele sayı. | — |
| NTLM / Kerberos | Windows ağlarında iki kimlik doğrulama protokolü; NTLM eski olanı. | — |
| Pass-the-hash | Parola yerine çalınan NT Hash ile giriş yapmak. | — |
| Session hijacking | Oturum Cookie’sini çalıp kullanıcının oturumunu ele geçirmek. | oturum ele geçirme (açıklamada geçebilir) |
| XSS | Sitedeki bir açık yüzünden sayfaya saldırganın betiğinin girmesi. | — |
| HttpOnly / Secure / SameSite | Cookie’yi betiklerden, şifresiz bağlantıdan ve başka sitelerden koruyan üç işaret. | — |
| Zero-day | Yaması henüz olmayan ve sahada kullanılan açık. | — |
| n-day | Yaması yayımlanmış ama yüklenmemiş açık. | — |
| Exploit | Bir açığı kullanan kod ya da yöntem. | istismar (açıklamada geçebilir) |
| EDR | Bilgisayardaki şüpheli davranışı izleyip durduran güvenlik yazılımı. | — |
| Buffer overflow | Ayrılan bellek alanından fazlasını yazıp yandaki alanları ezmek. | — |
| Dönüş adresi | Fonksiyon bitince programın döneceği bellek adresi. | — |
| Stack canary | Dönüş adresinin önüne konan rastgele “bekçi” değer. | — |
| ASLR | Bellek adreslerini her çalıştırmada rastgele değiştirmek. | — |
| DEP/NX | Veri alanlarındaki baytların kod olarak çalıştırılmasını yasaklamak. | — |

---

## 3. Açılış ve gündem

### 3.1 Açılış (`#acilis`, intro)

**Ekranda**
- Üst satır: `BT3051 · Bilişim Güvenliği · Bölüm 10`
- Başlık: `Siber Saldırılar ve Saldırı Teknikleri`

**Beat'ler**
1. Küre döner, botnet noktaları yanar, yaylar tek hedefe akar.
2. Sayaç: `18,2 milyon`, alt satır `Cloudflare’in 2026’nın üçüncü çeyreğinde engellediği ağ katmanı DDoS saldırısı · saatte yaklaşık 8.226`. Sayı 0'dan sayarak yükselir. Sağ altta küçük yazı: `Kaynak: Cloudflare DDoS Tehdit Raporu, 2026 Q3`.
3. Küre küçülüp sola kayar. Sağdan üç satır gelir:
   - `10.1 · DoS / DDoS, SYN Flood ve Spoofing`
   - `10.2 · DNS, ARP Poisoning, Password ve Replay`
   - `10.3 · Hijacking, Zero-Day ve Memory / Buffer`

Sağ altta küçük bir ad formu: `Kartlarında görünsün: ad soyad · numara`.

**Konuşmacı notu (1. konuşmacı):** Bugün 10. bölümü bu site üzerinden anlatacağız: siber saldırılar ve saldırı teknikleri. Ekrandaki sayı yalnızca bir şirketin üç ayda engellediği saldırı sayısı; yani anlatacaklarımız teorik değil. Siteyi kendi bilgisayarınızda ya da telefonunuzda da açın ve sağ alttaki kutuya adınızı ve numaranızı yazın. Her konunun sonunda bir kart çıkacak; o kartın ekran görüntüsünü alıp Word belgenize koyacaksınız.

### 3.2 Gündem (`#gundem`, section)

**Ekranda**
- Başlık: `Her saldırıda üç soru`
- Üç büyük ikonlu kutu: `Nasıl çalışıyor?` · `Gerçekte nerede yaşandı?` · `Nasıl önleniyor?`
- Alt satır: `Ortak nokta: Bu saldırıların çoğu, protokolün doğrulamadığı bir bilgiyi kullanır.`

**Beat'ler:** 1) Üç kutu sırayla. 2) Alt satır belirir; "doğrulamadığı" kelimesinin altı çizilir.

**Konuşmacı notu:** İnternetin temel protokolleri birbirine güvenen kurumlar için tasarlandı. Bu yüzden paketteki kaynak adres, ARP cevabı, DNS cevabı ya da e-postadaki gönderen doğrulanmaz. Bu bölümdeki saldırıların neredeyse hepsi bu doğrulanmayan bilgilerden birini kullanıyor. Savunmalar da hep aynı mantıkla çalışıyor: eksik doğrulamayı sonradan eklemek. Her konuda "hangi bilgi doğrulanmıyor?" diye sorun.

### 3.3 Bölüm başlıkları (section)

| Ek | Numara | Başlık | Konular |
|---|---|---|---|
| `#b101` | 10.1 | `Ağın kapasitesi ve kaynak adresi` | DoS / DDoS · SYN Flood · Spoofing |
| `#b102` | 10.2 | `Ad çözümleme ve kimlik doğrulama` | DNS · ARP Poisoning · Password · Replay |
| `#b103` | 10.3 | `Oturumlar ve yazılım hataları` | Hijacking · Zero-Day · Memory / Buffer |

Not yok; sunucu başlığı okuyup geçer.

---

## 4. Konular

Her konunun yapısı aynıdır: Kavram → Saldırı → Önlem → Gerçek olay → Sen dene → Kart.

- **Beat tablolarında:**
  - "Kamera" sütunu kameranın gideceği düğümü ve yakınlaşmayı söyler; `tümü` sahnenin tamamıdır.
  - "Balon" sütunu sahnede çıkan anlatım balonunun metnidir.
- **Görev tablolarında:**
  - "Hedef", vurgulanacak kontroldür.
  - "Tamam" sütunu görevin tamamlanma şartıdır.
  - "Site hazırlar" sütunu, görev başlamadan sitenin kendiliğinden yaptığı ayardır.

---

### K1 · DoS / DDoS
**1. konuşmacı · 4,5 dk · Bölüm 10.1 · Sahne: `amp` (v2 seviye 6)**

#### Kavram (`#dos-kavram`)
- **Başlık:** `DoS ve DDoS: hizmeti durdurmak`
- **Maddeler:**
  1. `DoS, sistemin bir kaynağını tüketip gerçek kullanıcıları dışarıda bırakır.`
  2. `DDoS’ta saldırı binlerce cihazdan, bir Botnet’ten gelir.`
  3. `Üç tür: hattı, bağlantı tablosunu ya da uygulamayı doldurmak.`
- **Kavram animasyonu:** Ortada bir sunucu, sağında üç dikey kaynak çubuğu: `Hat (bant genişliği)`, `Bağlantı tablosu`, `CPU ve bellek`. Solda 4 kullanıcı normal istek gönderir; çubuklar düşük seviyede dalgalanır.
- **Beat'ler:**
  1. Madde 1 ve normal trafik.
  2. Madde 2: Kullanıcıların arkasında 60 noktalık bir Botnet bulutu belirir, hepsi aynı sunucuya ok atar. C2 sunucusu ikonundan bota ince komut çizgileri gelir.
  3. Madde 3: Üç çubuk sırayla dolar; her birinin altında pill çıkar:
     - Hat: `Hacim · UDP flood, yükseltme · bit/sn`
     - Bağlantı tablosu: `Protokol · SYN flood · paket/sn`
     - CPU: `Uygulama (L7) · HTTP flood · istek/sn`
- **Konuşmacı notu:** DoS’un amacı veri çalmak değil, erişilebilirliği bozmaktır. Her sunucunun sınırlı bir hattı, bağlantı tablosu ve işlemcisi var; biri dolunca gerçek kullanıcı da cevap alamaz. Tek kaynaklı saldırı o adresi engelleyerek durdurulur. DDoS’ta trafik bir Botnet’ten, yani ele geçirilmiş binlerce cihazdan gelir; tek bir adresi engellemek işe yaramaz. Saldırılar neyi doldurduklarına göre üçe ayrılır: hattı (hacim), bağlantı tablosunu (protokol) ya da uygulamayı (L7). Şimdi hacim saldırısının en etkili biçimini, yansıtma ve yükseltmeyi göreceğiz.

#### Saldırı (`#dos-saldiri`)
**Sahne:** Saldırgan → saldırganın ISP Router’ı → üç açık sunucu (DNS, NTP, memcached) → kurban. Kurbanın yanında hat göstergesi (sıvı dolan tüp, `10 Gbit/s`).

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | tümü | Sahne kurulur. Saldırganın altında `çıkış 5 Mbit/s`, kurbanın altında `hat 10 Gbit/s` | `Saldırganın kendi hattı yalnızca 5 Mbit/s. Kurbanın hattı 2.000 kat büyük.` |
| 2 | saldırgan, 1,8× | Küçük bir istek paketi çıkar. Büyüteç kendiliğinden açılır: `Kaynak IP: 198.51.100.77 · sahte: kurbanın adresi` | `İsteğin kaynak adresine kurbanın IP’si yazıldı. Bu, IP spoofing.` |
| 3 | DNS sunucusu → kurban | DNS sunucusu istekten büyük bir yanıt paketini kurbana yollar; üstünde `×54` | `Sunucu yanıtı kaynak adrese, yani kurbana gönderir. DNS’te yanıt 54 kata kadar büyüktür.` |
| 4 | tümü | Pixi akışı: memcached’ten kurbana dev bloklar akar (`×51.000`). Tüp dolup taşar. `hit(kurban, 'Hat doldu')`, `shake` | `memcached’te katsayı 51.000’e kadar çıkar. Hat dolunca gerçek kullanıcıların paketleri de sığmaz.` |
| 5 | uzaklaş, 0,8× | Saldırgan yüzlerce bota çoğalır (Pixi), hepsi aynı açık sunuculara istek yollar | `Gerçekte bunu binlerce cihazlık bir Botnet yapar. Tek bir adresi engellemek yetmez.` |

**Konuşmacı notu:** UDP’de bağlantı kurulmadığı için isteğin kaynak adresi sahtelenebilir. Saldırgan kaynak adrese kurbanın adresini yazar; açık sunucu da yanıtını kurbana gönderir. Bazı servisler küçük bir isteğe çok büyük cevap verir: CISA’ya göre DNS’te 28–54, NTP’de yaklaşık 557, memcached’de 51.000 kata kadar. Saldırgan böylece kendi hattının binlerce katını kurbana yöneltir ve kimliğini de gizler.

#### Önlem (`#dos-onlem`)

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | Router, 1,6× | `shield(Router, 'BCP38 açık')`. Sahte kaynaklı istekler Router’da sekip dağılır | `BCP38: ISP, ağından çıkan sahte kaynak adresli paketleri düşürür.` |
| 2 | memcached | `shield(memcached, 'İnternete kapalı')`. Oradan gelen akış durur | `Açık sunucuları internete kapatmak, yükselticiyi ortadan kaldırır.` |
| 3 | kurban | Kurbanın önüne `CDN / trafik temizleme` düğümü gelir. Kırmızı akış ona çarpıp süzülür, yalnızca yeşil gerçek trafik geçer. Tüp boşalır | `Büyük saldırılar, trafiği kurbana varmadan temizleyen CDN hizmetleriyle karşılanır.` |

**Konuşmacı notu:** En kalıcı çözüm sahte paketleri kaynağında durdurmak: BCP38 ile ISP, kendi ağına ait olmayan kaynak adresli paketleri dışarı çıkarmaz. Ama bunu uygulamayan tek bir ağ bile saldırgana yeter. İkincisi, DNS, NTP ve memcached gibi servisleri internete açık bırakmamak. Kurban tarafında ise trafik temizleme, CDN, anycast ve hız sınırlama kullanılır.

#### Gerçek olay (`#dos-olay`)
- **Beat 1:**
  - Başlık: `GitHub, 2018`
  - Ne oldu: `Açık memcached sunucuları üzerinden yükseltme saldırısı.`
  - Neden önemli: `GitHub yaklaşık on dakikada trafik temizleme hizmetine geçip ayağa kalktı.`
  - Sayı: `1,35 Tbps`
  - Mini animasyon: tüpün yanında bir zaman çizgisi; saldırı başlar, 10. dakikada kalkan kapanır.
- **Beat 2:**
  - Başlık: `Rekor, 2025`
  - Ne oldu: `Aisuru Botnet’i 31,4 Tbps’lik bir saldırı yaptı; saldırı yalnızca 35 saniye sürdü.`
  - Neden önemli: `Bu kadar kısa saldırıyı insan değil, otomatik savunma durdurabilir.`
  - Sayı: `31,4 Tbps`
  - Mini animasyon: 2018’den 2025’e büyüyen çubuklar (1,35 → 31,4).
- **Kaynak:** `GitHub mühendislik blogu, 2018 · Cloudflare 2025 Q4 DDoS raporu`
- **Konuşmacı notu:** Şubat 2018’de GitHub 1,35 Tbps’lik bir memcached saldırısıyla karşılaştı ve yaklaşık on dakikada trafik temizleme hizmetine geçti. Kasım 2025’te Cloudflare, Aisuru/Kimwolf Botnet’inin 31,4 Tbps’lik saldırısını kaydetti; saldırı 35 saniye sürdü. 2016’daki Mirai ve Dyn olayı da Botnet’in gücünü gösterir: parolası değiştirilmemiş kameralar ve modemler Twitter ve Netflix gibi siteleri saatlerce erişilemez kıldı.

#### Sen dene (`#dos-dene`)
**Kontroller:** `Sahte istek gönder` · `memcached ile saldır` · `BCP38` (aç/kapa). Protokol seçimi (DNS / NTP / memcached) ve hız kaydırıcısı serbest keşif için durur ama görevlerde gerekmez.

| # | Görev | Hedef | Tamam | Site hazırlar |
|---|---|---|---|---|
| t1 | `**Sahte istek gönder**’e bas ve yanıtın kime gittiğine bak.` | Sahte istek gönder | Bir DNS yanıtı kurbana ulaştı | Protokol DNS, BCP38 kapalı |
| t2 | `**memcached ile saldır**’a bas.` | memcached ile saldır | Kurbanın hattı %100’ü geçti | — |
| t3 | `**BCP38**’i aç.` | BCP38 | Saldırı sürerken sahte bir istek Router’da düştü | Saldırı açık kalır |

- **Kontrol sorusu:** `Yansıtma saldırısında büyük yanıtlar neden kurbana gider?`
  - a) `İsteğin kaynak adresine kurbanın IP’si yazıldığı için` ✔
  - b) `Açık sunucular saldırganın kontrolünde olduğu için`
  - c) `Kurban bu sunuculara kendisi istek gönderdiği için`
  - Geri bildirim: `Sunucu yanıtı kaynak adrese gönderir; o adres sahte.`
- **Öğrendiğim (kart):** `Küçük sahte istekler, açık sunucularda büyüyerek kurbanın hattını doldurabilir.`
- **Konuşmacı notu (dene + kart):** Projeksiyonda üç görevi yapın; sınıf da aynı anda kendi ekranında yapsın. "Sahte istek gönder"den sonra paketin üzerine gelip kaynak adresi gösterin. Kart çıkınca "şimdi ekran görüntüsünü alın" deyin ve 15 saniye bekleyin.

---

### K2 · SYN Flood
**1. konuşmacı · 4 dk · Bölüm 10.1 · Sahne: `syn` (v2 seviye 1)**

#### Kavram (`#syn-kavram`)
- **Başlık:** `TCP bağlantısı üç adımda kurulur`
- **Maddeler:**
  1. `İstemci SYN gönderir, sunucu SYN-ACK ile cevap verir, istemci ACK ile bitirir.`
  2. `Sunucu son ACK’yi beklerken bağlantıyı Backlog’da tutar.`
  3. `Backlog’un yeri sınırlıdır; dolarsa yeni bağlantı kabul edilmez.`
- **Kavram animasyonu:**
  - Bir laptop ve bir sunucu. Sunucunun üstünde 8 yuvalı Backlog şeridi.
  - SYN gider → bir yuva sarı dolar → SYN-ACK döner → ACK gider → yuva boşalır, laptop ile sunucu arasında yeşil `bağlantı kuruldu` çizgisi çıkar.
- **Beat'ler:** 1) SYN ve SYN-ACK. 2) ACK ve yuvanın boşalması. 3) Üç istemci arka arkaya bağlanır; yuvalar dolup boşalır.
- **Konuşmacı notu:** TCP bağlantısı üç mesajla kurulur. Sunucu SYN’i aldığında bağlantı bilgisini Backlog’a yazar ve son ACK’yi bekler. Normalde bu birkaç milisaniye sürer ve yer hemen boşalır. Backlog’un kapasitesi sınırlıdır; saldırının hedefi tam burası.

#### Saldırı (`#syn-saldiri`)
**Sahne:** Botnet bulutu (sol üst) · 3 istemci (sol) · web sunucusu (sağ) ve Backlog yuvaları · sağ üstte `sahte adresler · yanıt yok` boşluğu.

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | tümü | 3 istemci normal bağlanır; yuvalar dolup boşalır. Başarı grafiği %100 | `Gerçek istemciler bağlanıyor; her bağlantı Backlog’da kısa süre yer tutup boşaltıyor.` |
| 2 | sunucu, 1,8× | Pixi akışı: Botnet’ten sunucuya binlerce sahte SYN. Yuvalar tek tek kırmızı dolar | `Botnet, sahte kaynak adresli binlerce SYN gönderiyor. Her biri Backlog’da bir yer kaplıyor.` |
| 3 | sunucu → boşluk | SYN-ACK’ler sahte adreslere gider ve boşlukta kaybolur. Yuvaların üstünde zaman aşımı sayaçları | `Sunucunun SYN-ACK’i olmayan adreslere gidiyor. ACK hiç gelmiyor, yer boşalmıyor.` |
| 4 | istemci B → sunucu | Gerçek istemcinin SYN’i kapıda sekip düşer: `Bağlanamadı`. `hit(sunucu, 'Backlog dolu')`. Grafik kırmızıya iner | `Backlog doldu. Sunucu çalışıyor ama gerçek istemci bağlanamıyor.` |

**Konuşmacı notu:** Saldırıda SYN’lerin kaynak adresi sahtedir. Sunucunun SYN-ACK’i ya olmayan ya da hiç istemeyen bir adrese gider; ACK gelmez ve sunucu kaydı zaman aşımına kadar tutar. Saldırının maliyeti asimetrik: 60 baytlık bir paket sunucuyu saniyelerce bellek ayırmaya zorlar. Bu bir protokol saldırısı: hattı değil, bağlantı tablosunu doldurur. Sahte adres yüzünden saldırganın IP’sini engellemek de mümkün olmaz.

#### Önlem (`#syn-onlem`)

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | sunucu | Backlog 8’den 32 yuvaya büyür; akış hızlanır ve 32 yuva da dolar | `Backlog’u büyütmek yalnızca zaman kazandırır; saldırgan hızlanınca yine dolar.` |
| 2 | sunucu, 2× | `shield(sunucu, 'SYN cookies açık')`. Yuvalar griye döner ve devre dışı kalır. SYN-ACK üstünde `ISN=0x7A3F` etiketi | `SYN cookies: sunucu yer ayırmaz, bağlantı bilgisini SYN-ACK’in sıra numarasına (ISN) kodlar.` |
| 3 | istemci A ↔ sunucu | Gerçek istemci `ACK ISN+1` döndürür, `bağlantı kuruldu`. Sahte adreslerden hiç ACK gelmez. Grafik yeşile çıkar, `flash(def)` | `Yalnızca doğru numarayla ACK döndüren gerçek istemci bağlanır. Sahte adresler hiç ACK göndermez.` |

**Konuşmacı notu:** SYN cookies sırayı tersine çevirir. Sunucu SYN geldiğinde hiçbir kayıt tutmaz. Kaynak adres, port, zaman ve gizli bir anahtardan bir değer hesaplayıp SYN-ACK’in sıra numarası olarak gönderir. Gerçek istemci bu numaranın bir fazlasıyla ACK döndürür; sunucu hesabı tekrar yapar ve tutarsa bağlantıyı o anda kurar. Linux’ta bu yöntem Backlog taştığında kendiliğinden devreye girer. Yöntem RFC 4987’de anlatılır.

#### Gerçek olay (`#syn-olay`)
- **Başlık:** `Panix, 1996`
- **Ne oldu:** `New York’taki ISP Panix, bilinen ilk büyük SYN flood saldırısıyla günlerce hizmet veremedi.`
- **Neden önemli:** `Bu olay SYN cookies yönteminin geliştirilmesine yol açtı.`
- **Sayı:** `1996`
- **Mini animasyon:** Eski tip bir terminalde `SYN_RECV` satırları akarak ekranı doldurur.
- **Kaynak:** `RFC 4987`
- **Konuşmacı notu:** 1996’da Panix günlerce hizmet veremedi. Olaydan sonra SYN cookies fikri geliştirildi ve bugün işletim sistemlerinde standart hâle geldi.

#### Sen dene (`#syn-dene`)
**Kontroller:** `Saldırıyı başlat` · `SYN cookies` (aç/kapa). Hız, Backlog ve zaman aşımı ayarları "Ayarlar" açılır kutusunda durur; görevlerde gerekmez.

| # | Görev | Hedef | Tamam | Site hazırlar |
|---|---|---|---|---|
| t1 | `**Saldırıyı başlat**’a bas ve Backlog’un dolmasını izle.` | Saldırıyı başlat | Saldırı sürerken 2 gerçek bağlantı düştü | SYN cookies kapalı, Backlog 8 |
| t2 | `**SYN cookies**’i aç.` | SYN cookies | Saldırı sürerken 3 gerçek bağlantı kuruldu | Saldırı açık kalır |
| t3 | `Bir **SYN-ACK** paketine tıkla ve ISN değerine bak.` | sahnedeki SYN-ACK | Büyüteç, cookie’li bir SYN-ACK için açıldı | Sahne 0,5× yavaşlar |

- **Kontrol sorusu:** `SYN cookies açıkken sunucu sahte bir SYN için Backlog’da ne kadar yer ayırır?`
  - a) `Hiç yer ayırmaz` ✔
  - b) `Her sahte SYN için bir yer`
  - c) `Backlog’un yarısını`
  - Geri bildirim: `Bağlantı yalnızca doğru ACK gelince kurulur; sahte SYN için kayıt tutulmaz.`
- **Öğrendiğim (kart):** `SYN flood Backlog’u doldurur; SYN cookies yer ayırmadan bağlantı kurar.`
- **Konuşmacı notu:** t3’te paketi yakalamak zorsa duraklatma (P) tuşunu kullanın. Kartın ekran görüntüsünü aldırın.

---

### K3 · Spoofing
**1. konuşmacı · 3 dk · Bölüm 10.1 · Sahne: `mail` (v2 seviye 8, kısaltılmış)**

#### Kavram (`#spoof-kavram`)
- **Başlık:** `Spoofing: kaynak bilgisini sahtelemek`
- **Maddeler:**
  1. `Paketteki kaynak bilgisini gönderen kendisi yazar; yolda kimse doğrulamaz.`
  2. `IP, MAC, ARP, DNS ve e-posta adresi sahtelenebilir.`
  3. `Spoofing tek başına bir amaç değil, başka saldırıların aracıdır.`
- **Kavram animasyonu:** Büyük bir paket başlığı kartı. `Kaynak IP` alanı daktiloyla silinip yeniden yazılır (`203.0.113.9` → `198.51.100.77`). Ardından dört küçük kutu belirir:
  - `IP → K1 ve K2’de gördük`
  - `ARP → K5`
  - `DNS → K4`
  - `E-posta → şimdi`
- **Konuşmacı notu:** IP paketi hedef adrese göre taşınır; kaynak adres yalnızca cevabın nereye döneceğini söyler ve yolda kimse kontrol etmez. Az önceki iki saldırı bunu kullandı. MAC adresi de değiştirilebilir; yalnızca MAC filtresiyle korunan ağ gerçek bir doğrulama yapmış olmaz. Telefonda arayan numara da sahtelenebilir (caller ID spoofing). Şimdi en sık karşılaşacağınız biçimi, e-posta sahteciliğini görelim.

#### Saldırı (`#spoof-saldiri`)
**Sahne:** Saldırganın posta sunucusu → alıcı posta sunucusu → gelen kutusu. Sağda DNS kutusu (SPF, DKIM ve DMARC kayıtları önlem adımında kullanılır).

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | saldırgan | Zarf ikonu. `From:` satırı daktiloyla `destek@ornekuni.edu.tr` olur | `E-postadaki From satırını SMTP doğrulamaz. Saldırgan istediği adresi yazabilir.` |
| 2 | gelen kutusu, 1,6× | E-posta gelen kutusuna düşer: `Bilgi İşlem · Parolanızın süresi doldu` | `Öğrenci, gönderen olarak üniversitenin kendi adresini görüyor.` |
| 3 | e-posta gövdesi, 2× | Bağlantının görünen metni `obs.ornekuni.edu.tr/parola`; altından gerçek adres kayar: `ornekuni.edu.tr.giris-dogrula.com`. Alan adı sağdan sola parçalanır: `com` → `giris-dogrula` | `Görünen metin ile gerçek adres farklı. Alan adı sağdan sola okunur: sahibi giris-dogrula.com.` |

**Konuşmacı notu:** E-posta 1982’de tasarlanan SMTP ile taşınır ve From satırı serbest bir metindir; Phishing e-postalarının inandırıcı olmasının nedeni bu. Bağlantılara da dikkat: görünen metin ile gittiği adres farklı olabilir. Alan adı sağdan sola okunur: en sağda uzantı, hemen solunda adresin sahibi. Soldaki her şeyi o sahip istediği gibi yazabilir.

#### Önlem (`#spoof-onlem`)

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | alıcı sunucu ↔ DNS | Alıcı sunucu DNS’e sorar: `ornekuni.edu.tr adına kim gönderebilir?` Saldırganın IP’si listede yok → `SPF: fail` | `SPF: alan adı sahibi, adına e-posta gönderebilecek sunucuları DNS’te ilan eder.` |
| 2 | e-posta | İmza mührü aranır, yok → `DKIM: none` | `DKIM: gerçek e-postalar imzalıdır. Sahte e-postada geçerli imza yok.` |
| 3 | alıcı sunucu | `DMARC p=reject`. E-posta kalkana çarpıp geri döner: `Teslim edilmedi`. `shield` | `DMARC p=reject: doğrulamadan geçemeyen e-posta gelen kutusuna hiç ulaşmaz.` |
| 4 | gelen kutusu | `burs@ornek-uni.com` adresinden ikinci bir e-posta gelir. Üç kontrolün hepsi yeşil `pass`, ama üstünde sarı uyarı | `Benzer bir alan adı (ornek-uni.com) bütün kontrollerden geçer. Bunu yalnızca dikkatli okuma yakalar.` |

**Konuşmacı notu:** Üç kayıt birlikte çalışır:
- **SPF:** "Adıma yalnızca şu sunucular gönderebilir."
- **DKIM:** İleti gönderen sunucunun anahtarıyla imzalanır; yolda değişirse imza bozulur.
- **DMARC:** Bu iki kontrol From adresiyle uyuşmazsa ne yapılacağını söyler (none, quarantine, reject).

Ama saldırgan benzer bir alan adı alıp kendi kayıtlarını kurarsa bütün kontrollerden geçer. Kontroller gönderenin kendi alan adını doğrular; o adın kime ait olduğunu söylemez.

#### Gerçek olay (`#spoof-olay`)
- **Başlık:** `Gmail ve Yahoo, 2024`
- **Ne oldu:** `Toplu e-posta gönderenlerden SPF, DKIM ve DMARC zorunlu tutulmaya başlandı.`
- **Neden önemli:** `Kimliği doğrulanamayan toplu e-postalar artık reddediliyor ya da spam’e düşüyor.`
- **Sayı:** `3 kayıt`
- **Mini animasyon:** SPF, DKIM ve DMARC adlı üç kilit sırayla kapanır.
- **Kaynak:** `Google ve Yahoo gönderen yönergeleri, 2024`
- **Konuşmacı notu:** Şubat 2024’ten beri Gmail ve Yahoo, çok sayıda e-posta gönderenlerden üç kaydı birden istiyor. Bu, e-posta sahteciliğine karşı en geniş çaplı adımlardan biri oldu.

#### Sen dene (`#spoof-dene`)
**Sahne:** Gelen kutusunda 4 e-posta:

| Gönderen | Adres | Konu | Doğru cevap |
|---|---|---|---|
| Öğrenci İşleri | `ogrenci@ornekuni.edu.tr` | `Bütünleme sınav takvimi yayımlandı` | Gerçek |
| Google Drive | `paylasim@drive--google.com` | `“BT3051 Vize Notları.pdf” sizinle paylaşıldı` | Phishing (kontrollerden geçiyor) |
| Bilgi İşlem | `destek@ornekuni.edu.tr`, yanıt adresi başka | `Parolanızın süresi doldu: 24 saat içinde doğrulayın` | Phishing (SPF ve DMARC fail) |
| Burs Ofisi | `burs@ornek-uni.com` | `Burs başvurunuz onaylandı: IBAN bilginizi girin` | Phishing (kontrollerden geçiyor) |

Kontroller: her e-postada `Phishing` / `Gerçek` düğmeleri, gönderenin yanında `Sağdan sola oku`, altta `p=reject` (aç/kapa).

| # | Görev | Hedef | Tamam | Site hazırlar |
|---|---|---|---|---|
| t1 | `Bir e-postadaki mavi bağlantıya tıkla ve gerçek adresi gör.` | ilk e-postanın bağlantısı | Herhangi bir bağlantının gerçek adresi açıldı | Google Drive e-postası açık gelir |
| t2 | `Dört e-postayı **Phishing** ya da **Gerçek** diye işaretle.` | e-posta listesi | Dördü de doğru işaretlendi | — |
| t3 | `**p=reject**’i aç.` | p=reject | Açıldı. Bilgi İşlem e-postası "Teslim edilmedi" oldu | — |

- **Kontrol sorusu:** `drive--google.com’dan gelen e-posta DMARC’tan geçti. Bu ne demek?`
  - a) `E-posta Google’dan geldi`
  - b) `Gönderenin drive--google.com sahibi olduğu doğrulandı, o kadar` ✔
  - c) `E-postadaki bağlantılar güvenli`
  - Geri bildirim: `Kontroller gönderenin kendi alan adını doğrular; o adın kime ait olduğunu değil.`
- **Öğrendiğim (kart):** `Gönderen adresi sahtelenebilir; SPF, DKIM ve DMARC alan adını doğrular, gerisi dikkatli okumaya kalır.`
- **Konuşmacı notu:** İşaretlemeyi sınıfa sorarak yapın: "Bu gerçek mi?" Yanlış işaretlenirse site yeniden bakmayı önerir. Kart ve ekran görüntüsü, ardından 10.1 özeti.

---

### 10.1 özeti (`#ozet101`, recap)
- **Başlık:** `10.1’de gördük`
- **Satırlar** (beat beat):
  - `DoS / DDoS · sınırlı kaynak → trafik temizleme, CDN, BCP38`
  - `SYN Flood · doğrulamadan tutulan bağlantı → SYN cookies`
  - `Spoofing · doğrulanmayan kaynak adresi → BCP38, SPF · DKIM · DMARC`
- **Konuşmacı notu:** Üç saldırının ortak noktası doğrulanmayan kaynak bilgisi. Şimdi bu saldırıların bugün dünyada ne sıklıkla görüldüğüne canlı verilerle bakacağız.

---

### Etkinlik · Cloudflare Radar (`#radar`, activity)
- **Başlık:** `Şu anda dünyada: Cloudflare Radar`
- **Büyük bağlantı:** `radar.cloudflare.com` (yeni sekmede açılır)
- **Adımlar:**
  1. `Security → Network layer: en sık 3 saldırı yöntemini bul.` · `SS-1.1`
  2. `Security → Application layer: en çok hedef ve kaynak olan 3 ülkeyi bul.` · `SS-1.2`
  3. `Konum olarak Turkey seç: en sık saldırı yöntemi hangisi?` · `SS-1.3`
- **Alt not:** `Kaynak ülke, saldırganın ülkesi değildir: trafik Botnet’ten gelir ve adresler sahtelenebilir.`
- **Geri sayım:** 7:00. Boşlukla başlar ve durur; süre bitince yumuşak bir ses çalar.
- **Konuşmacı notu:** Uygulama raporundaki 1. uygulamanın kısa hâli. Öğrenciler kendi cihazlarında yapar; siz de projeksiyonda gösterin. Karşılaştırma için 2026’nın üçüncü çeyreğinde Cloudflare’in 18,2 milyon ağ katmanı saldırısı engellediğini, saldırıların %96’sının 10 dakikadan kısa sürdüğünü ve 251 saldırının 1 Tbps’yi aştığını söyleyin. Zaman sıkışırsa yalnızca 1. ve 3. adımı yaptırın (5 dk).

---

### K4 · DNS
**1. konuşmacı · 4 dk · Bölüm 10.2 · Sahne: `dns` (v2 seviye 7)**

#### Kavram (`#dns-kavram`)
- **Başlık:** `DNS: alan adını IP adresine çevirmek`
- **Maddeler:**
  1. `Bilgisayar, ornekbanka.com’un adresini DNS Resolver’a sorar.`
  2. `DNS Resolver bilmiyorsa yetkili sunucuya sorar ve cevabı önbelleğe alır.`
  3. `Cevap yalnızca 16 bitlik bir numarayla (TXID) eşleştirilir; imzalı değildir.`
- **Kavram animasyonu:**
  - Laptop → DNS Resolver → (kök `.` → `.com` → `ornekbanka.com` yetkili sunucusu) zinciri sırayla sorulur.
  - Cevap geri gelir. DNS Resolver’ın önbellek tablosunda `ornekbanka.com → 198.51.100.20 · TTL 300` satırı belirir ve TTL geri sayar.
  - Sorunun üstünde `TXID 0x4F2A`, cevabın üstünde aynı numara; ikisi eşleşince yeşil bağ çizilir.
- **Konuşmacı notu:** DNS alan adlarını IP adreslerine çevirir. Bilgisayarımız genelde ISP’nin ya da kurumun DNS Resolver’ına sorar. DNS Resolver cevabı bilmiyorsa kökten başlayarak yetkili sunucuya kadar sorar ve cevabı TTL süresi boyunca önbellekte tutar. Saldırının hedefi bu önbellek. Cevap, sorunun numarasıyla (TXID) eşleştirilir ve içeriği imzalı değildir.

#### Saldırı (`#dns-saldiri`)
**Sahne:** Kurban · DNS Resolver (önbellek tablosuyla) · yetkili sunucu · saldırgan. Altta kurbanın tarayıcı penceresi.

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | DNS Resolver → yetkili | Önbellek boş. DNS Resolver soruyu gönderir, TXID üstünde kilit: `TXID ????` | `Önbellek boş. DNS Resolver yetkili sunucuya soruyor; sorunun numarası gizli.` |
| 2 | saldırgan → DNS Resolver | Saldırgandan yelpaze hâlinde 10 görünür sahte cevap ve arkada Pixi ile binlerce (`TXID 0x0001, 0x0002…`) | `Saldırgan, gerçek cevaptan önce varmak için farklı TXID’lerle binlerce sahte cevap gönderiyor.` |
| 3 | DNS Resolver, 2,2×, ağır çekim | Sahte cevaplardan biri `TXID 0x4F2A` ile eşleşip önce girer. Gerçek cevap gelir, `geç kaldı` yazısıyla sekip düşer. Önbellek satırı `203.0.113.66` olur, glitch. `hit(DNS Resolver, 'Önbellek zehirlendi')` | `Biri doğru TXID’yi tuttu ve önce geldi. Sahte adres önbelleğe yazıldı.` |
| 4 | tarayıcı | Kurban `ornekbanka.com` yazar. Adres çubuğu doğru; sayfa kırmızı çerçeveli sahte giriş sayfası. Altta: `Bağlanılan sunucu: 203.0.113.66 · saldırganın` | `Kullanıcı adresi doğru yazdı ama sahte sunucuya gitti. Buna pharming denir.` |

**Konuşmacı notu:** Saldırgan, yetkili sunucu cevap vermeden önce olası TXID değerlerini deneyen çok sayıda sahte cevap gönderir. Biri tutarsa sahte adres önbelleğe yazılır ve TTL dolana kadar o DNS Resolver’ı kullanan herkese verilir. Phishing’ten farkı şu: kullanıcı hiçbir bağlantıya tıklamadı, adresi doğru yazdı; hata ad çözümlemede.

#### Önlem (`#dns-onlem`)

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | olasılık paneli | Sayaç: `1 / 65.536` → `1 / 4,3 milyar` (sayarak). Sorunun üstüne ikinci bir kilit: `port ????` | `Kaynak port da rastgele olunca saldırganın tutturması gereken sayı 65.536’dan 4,3 milyara çıkar.` |
| 2 | DNS Resolver | Gerçek cevapta imza mührü. Sahte cevaplar mühürsüz, kalkanda sekiyor. `shield(DNS Resolver, 'DNSSEC açık')` | `DNSSEC: gerçek cevaplar alan adı sahibinin anahtarıyla imzalıdır. İmzasız cevap kabul edilmez.` |
| 3 | kurban ↔ DNS Resolver | Aradaki kabloya kilitli bir tünel çizilir: `DoH / DoT` | `DoH ve DoT, bilgisayarla DNS Resolver arasındaki trafiği şifreler.` |

**Konuşmacı notu:** İlk önlem rastgele kaynak port: saldırgan artık hem TXID’yi hem portu tahmin etmek zorunda. Asıl çözüm DNSSEC: cevaplar alan adı sahibinin özel anahtarıyla imzalanır; kökten başlayan güven zinciri sahte cevabı yakalar. DoH ve DoT ise bilgisayarla DNS Resolver arasındaki trafiği yerel ağdaki saldırgana karşı şifreler.

#### Gerçek olay (`#dns-olay`)
- **Beat 1:**
  - Başlık: `Kaminsky, 2008`
  - Ne oldu: `Var olmayan alt alan adları sorgulatılarak tahmin yarışı sınırsız tekrarlanabilir hâle geldi.`
  - Neden önemli: `DNS yazılımları ortak bir acil yamayla güncellendi; rastgele port bu yamayla yaygınlaştı.`
  - Sayı: `2008`
- **Beat 2:**
  - Başlık: `MyEtherWallet, 2018`
  - Ne oldu: `Saldırganlar Amazon Route 53’e ait IP bloğunu ele geçirip sahte DNS cevapları verdi.`
  - Neden önemli: `Sertifika uyarısını geçen kullanıcıların kripto paraları çalındı.`
  - Sayı: `≈ 150 bin $`
- **Kaynak:** `Kaminsky (Black Hat, 2008) · olay raporları, 2018`
- **Konuşmacı notu:** Dan Kaminsky 2008’de bu yarışın sınırsız kez tekrarlanabileceğini gösterdi ve bütün DNS üreticileri ortak bir yama çıkardı. 2018’deki MyEtherWallet olayında saldırganlar BGP ile Amazon’un DNS servisine ait adresleri ele geçirdi. Tarayıcı sertifika uyarısı gösterdi; uyarıyı geçen kullanıcılar kaybetti. Ders: sertifika uyarısı geçilmez.

#### Sen dene (`#dns-dene`)
**Kontroller:** `Yarışı başlat` (önbellek zehirlenene kadar dener) · `Kullanıcı siteye gitsin` · `DNSSEC` (aç/kapa). `Önbelleği temizle` ve `Rastgele port` serbest keşif için.

| # | Görev | Hedef | Tamam | Site hazırlar |
|---|---|---|---|---|
| t1 | `**Yarışı başlat**’a bas ve önbelleğin zehirlenmesini izle.` | Yarışı başlat | Önbellek zehirlendi | Önbellek boş, önlemler kapalı |
| t2 | `**Kullanıcı siteye gitsin**’e bas ve adres çubuğuna bak.` | Kullanıcı siteye gitsin | Zehirli önbellekle sahte sayfa açıldı | — |
| t3 | `**DNSSEC**’i aç ve sonucu izle.` | DNSSEC | DNSSEC açıkken bir deneme reddedildi | Açılınca site önbelleği temizleyip bir deneme yapar |

- **Kontrol sorusu:** `Rastgele kaynak port saldırıyı neden zorlaştırır?`
  - a) `Saldırgan TXID’ye ek olarak portu da tahmin etmek zorunda kalır` ✔
  - b) `DNS cevaplarını şifreler`
  - c) `Sahte cevapları imzasından tanır`
  - Geri bildirim: `Tahmin edilecek sayı 65.536 × 65.536 ≈ 4,3 milyara çıkar. İmza DNSSEC’in işidir.`
- **Öğrendiğim (kart):** `Sahte DNS cevabı önbelleğe girerse doğru adresi yazan kullanıcı bile sahte siteye gider.`
- **Konuşmacı notu:** t1’de "Yarışı başlat" birkaç deneme sürebilir; olasılık panelini gösterin. Kart.

---

### K5 · ARP Poisoning
**1. konuşmacı · 4 dk · Bölüm 10.2 · Sahne: `arp` (v2 seviye 2)**

#### Kavram (`#arp-kavram`)
- **Başlık:** `ARP: IP adresinden MAC adresine`
- **Maddeler:**
  1. `Yerel ağda cihazlar birbirine MAC adresiyle ulaşır.`
  2. `Bilgisayar “192.168.1.1 kimde?” diye sorar; sahibi MAC adresiyle cevap verir.`
  3. `ARP cevapları doğrulanmaz; sorulmamış cevap bile tabloya yazılır.`
- **Kavram animasyonu:**
  - Kurban, Switch, yazıcı, Router.
  - Kurbandan bütün cihazlara halka hâlinde yayın (`192.168.1.1 kimde?`). Yalnızca Router cevap verir (`aa-aa-aa-11-22-01`).
  - Kurbanın ARP tablosunda satır belirir.
- **Konuşmacı notu:** Aynı yerel ağdaki cihazlar birbirine IP ile değil MAC adresiyle ulaşır. Bilgisayar "Router’ın adresi kimde?" diye sorar ve gelen cevabı ARP tablosuna yazar. ARP 1982’de tasarlandı. Cevabın gerçekten o IP’nin sahibinden gelip gelmediğini kontrol etmez; sorulmamış bir cevabı bile kabul eder.

#### Saldırı (`#arp-saldiri`)
**Sahne:** Kurban (sol üst) · Switch (orta, 4 port) · Router (sağ üst) · yazıcı · saldırgan (sol alt). Altta kurbanın `arp -a` penceresi.

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | tümü | Kurbanın paketi Switch üzerinden doğrudan Router’a gider | `Kurbanın trafiği Switch üzerinden doğrudan Router’a gidiyor.` |
| 2 | kurban + tablo, 1,8× | Saldırgandan elmas paket: `ARP: 192.168.1.1 = cc-cc-cc…`. Tablodaki MAC değeri glitch ile değişir | `Saldırgan “Router benim” diyen sahte bir ARP cevabı gönderiyor. Kurbanın tablosu değişiyor.` |
| 3 | tümü (pan) | Trafik oku kırmızı bükülür: kurban → Switch → saldırgan → Switch → Router | `Kurbanın Router’a gönderdiği her paket artık önce saldırgandan geçiyor: Man-in-the-Middle.` |
| 4 | saldırgan, 2× | `HTTP POST /giris` paketi. Saldırganın ekranında `parola=Gizli2026!` daktiloyla, kırmızı. `hit(saldırgan, 'Parola sızdı')` | `Site HTTP kullandığı için parola açık metin okunuyor. Kurban hiçbir şey fark etmiyor.` |
| 5 | `arp -a` penceresi | İki satır aynı MAC ile kırmızı yanar: `192.168.1.1` ve `192.168.1.66` | `Belirti: arp -a çıktısında iki farklı IP aynı MAC adresini gösteriyor.` |

**Konuşmacı notu:** Saldırgan kurbana "Router benim", Router’a da "kurban benim" der. Trafik saldırgandan akar; saldırgan paketleri iletmeye devam ettiği için kurban bir şey fark etmez. Bu konuma Man-in-the-Middle denir. Belirtisi kolay görülür: Windows’ta `arp -a` çıktısında iki IP’nin aynı MAC adresini göstermesi.

#### Önlem (`#arp-onlem`)

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | saldırgan | Paket `17 03 03 01 f4 8c…` şeklinde karışık baytlara döner. Saldırganın ekranında `Hedef: 203.0.113.10:443 · 512 bayt · İçerik okunamıyor`. `shield` | `HTTPS ile trafik yine saldırgandan geçer ama içeriği okunamaz.` |
| 2 | Switch portu P3 | `shield(P3, 'DAI')`. Sahte ARP cevabı P3’te sekip düşer. Router’dan gelen gerçek cevapla tablo düzelir | `Switch’teki DAI, ARP cevaplarını DHCP kayıtlarıyla karşılaştırır ve sahtesini düşürür.` |

**Konuşmacı notu:** İki katman var. HTTPS içeriği korur ama araya girmeyi engellemez; saldırgan hedef adresi ve trafik miktarını görmeye devam eder. Ağ tarafında kurumsal Switch’lerdeki DAI, her ARP cevabını DHCP snooping tablosuyla karşılaştırır ve uyuşmayanı düşürür. Kritik cihazlar için statik ARP kaydı ve VPN de kullanılır.

#### Gerçek olay (`#arp-olay`)
- **Başlık:** `SSL stripping, 2009`
- **Ne oldu:** `Araya giren saldırgan HTTPS’e yönlendirmeyi kesip kullanıcıyla şifresiz konuştu.`
- **Neden önemli:** `HTTPS tek başına yetmedi; HSTS bu yüzden geliştirildi.`
- **Sayı:** `2009`
- **Mini animasyon:** Adres çubuğunda `https://` → `http://` olur, kilit simgesi sessizce kaybolur. Ardından `HSTS` kalkanı gelir ve kilit geri döner.
- **Kaynak:** `Moxie Marlinspike, Black Hat 2009`
- **Konuşmacı notu:** Moxie Marlinspike 2009’da, ARP ile araya giren bir saldırganın http’den https’e yönlendirmeyi yakalayıp kullanıcıya sayfanın şifresiz kopyasını sunabildiğini gösterdi. Kullanıcı tarafında yalnızca kilit simgesi eksikti. HSTS ile site tarayıcıya "bana yalnızca HTTPS ile bağlan" der ve tarayıcı bunu hatırlar.

#### Sen dene (`#arp-dene`)
**Kontroller:** `Sahte ARP cevabı gönder` · `Kurban giriş yapsın` · `HTTPS` (aç/kapa) · `DAI` (aç/kapa). `arp -a` satırları tıklanabilir.

| # | Görev | Hedef | Tamam | Site hazırlar |
|---|---|---|---|---|
| t1 | `**Sahte ARP cevabı gönder**’e bas.` | Sahte ARP cevabı gönder | Kurbanın tablosu zehirlendi | HTTPS ve DAI kapalı |
| t2 | `**Kurban giriş yapsın**’a bas ve yakalanan parolaya bak.` | Kurban giriş yapsın | Saldırgan parolayı okudu | — |
| t3 | `**DAI**’yi aç.` | DAI | Açıldı; sahte ARP P3’te düştü | Açılınca site bir sahte cevap gönderir |

- **Kontrol sorusu:** `HTTPS açıkken araya giren saldırgan neyi hâlâ görebilir?`
  - a) `Hedef adresi ve trafik miktarını, içeriği değil` ✔
  - b) `Kurbanın parolasını`
  - c) `Hiçbir şeyi; trafik ona uğramaz`
  - Geri bildirim: `Şifreleme içeriği korur ama araya girmeyi engellemez.`
- **Öğrendiğim (kart):** `Doğrulanmayan ARP cevabıyla yerel ağda araya girilebilir; HTTPS içeriği, DAI tabloyu korur.`
- **Konuşmacı notu:** Kartın ardından 2. konuşmacıya geçin. Geçiş cümlesi: "Buraya kadar ağdaki adresleri gördük; şimdi kimlik doğrulamaya, yani parolalara geçiyoruz."

---

### K6 · Password
**2. konuşmacı · 4 dk · Bölüm 10.2 · Sahne: `hash` (v2 seviye 3; parola kartları yok)**

#### Kavram (`#parola-kavram`)
- **Başlık:** `Parolalar nasıl saklanır, nasıl kırılır?`
- **Maddeler:**
  1. `Site parolayı değil, parolanın Hash’ini saklar.`
  2. `Veritabanı sızarsa saldırgan tahminlerini Hash’leyip eşleştirmeye çalışır.`
  3. `Yöntemler: Brute force, Dictionary attack, Password spraying, Credential stuffing.`
- **Kavram animasyonu:**
  - `123456` bir kutudan (`Hash fonksiyonu`) geçip `e10adc39…` olur. Geri yönde bir ok denenir ve `✕ geri çevrilemez` yazısıyla kırılır.
  - Madde 3’te dört küçük kart açılır; her birinde sözlükteki 1 satırlık açıklama yazar.
- **Konuşmacı notu:** Doğru tasarlanmış bir site parolanın kendisini değil, tek yönlü bir Hash’ini saklar. Girişte yazdığınız parola aynı fonksiyondan geçirilip karşılaştırılır. Veritabanı sızarsa saldırganın elinde Hash’ler kalır; onları geri çeviremez, yalnızca tahmin edip aynı Hash’i üretmeye çalışabilir. Brute force ve Dictionary attack sızan Hash’lere saldırganın kendi bilgisayarında yapılır. Password spraying ve Credential stuffing ise doğrudan giriş sayfasında denenir.

#### Saldırı (`#parola-saldiri`)
**Sahne:** 6 kullanıcılı sızmış tablo · 8 ekran kartlı düzenek · tahmin hızı sayacı · kelime makarası · zaman çizgisi.

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | tablo | MD5 değerleri. ayse.k ve emre.s satırları aynı Hash ile sarı yanar | `Tablo sızdı. Salt olmadığı için aynı parolayı seçen iki kişinin Hash’i de aynı.` |
| 2 | düzenek | Ekran kartlarının çubukları dolar. Pixi tahmin yağmuru (kelimeler). Sayaç `100.000.000.000 / sn` | `Ekran kartlı bir düzenek saniyede 100 milyar tahmin deniyor.` |
| 3 | tablo | `123456`, `qwerty123`, `galatasaray` satırları kırmızı `Kırıldı` olur. `hit` | `Sızmış parola listelerindeki parolalar saniyeler içinde düştü.` |
| 4 | zaman çizgisi | Logaritmik çubuk: `8 karakter rastgele · MD5 ≈ 18 saat` | `Listede olmayan 8 karakterli rastgele bir parola bile yaklaşık 18 saatte kırılır.` |

**Konuşmacı notu:** MD5 ve SHA-256 hızlı olsun diye tasarlandı; ekran kartları saniyede milyarlarca deneme yapabilir. Salt yoksa aynı parola her yerde aynı Hash’i verir ve saldırgan bir kez kırınca hepsini kırmış olur. Sızmış listelerdeki parolalar anında düşer.

#### Önlem (`#parola-onlem`)

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | tablo | Hash’ler `$2b$12$…` olarak yeniden yazılır (metin dönüşümü). Salt kısmı mavi. ayse.k ve emre.s artık farklı | `Her kullanıcıya ayrı Salt eklenince aynı parolaların Hash’leri de farklı olur.` |
| 2 | düzenek + zaman çizgisi | Yağmur seyrekleşir, sayaç `10.000 / sn`. Zaman çizgisi çubuğu `≈ 21.000 yıl`a uzar | `bcrypt kasıtlı olarak yavaştır: aynı parolanın süresi 18 saatten 21.000 yıla çıktı.` |
| 3 | tablo | `123456` yine kırmızı `Kırıldı` | `Ama 123456 gibi listenin başındaki parolalar yine hemen düşer. Uzun parola ve Multi-Factor Authentication gerekir.` |

**Konuşmacı notu:** Üç önlem:
- **Salt:** Her kullanıcıya ayrı rastgele değer; hazır tablolar işe yaramaz.
- **Yavaş algoritma:** bcrypt, scrypt ya da Argon2id gibi kasıtlı olarak yavaş algoritmalar.
- **Kullanıcı tarafı:** Uzun ve tekrar kullanılmayan parola.

NIST’in 2025 yönergesine göre yalnızca parola kullanılıyorsa en az 15 karakter isteniyor. Karmaşıklık kuralı ve zorunlu periyodik değişim artık önerilmiyor; parola sızmış parola listesiyle kontrol ediliyor. En önemlisi Multi-Factor Authentication.

#### Gerçek olay (`#parola-olay`)
- **Beat 1:**
  - Başlık: `RockYou, 2009`
  - Ne oldu: `32 milyon parola düz metin hâlinde saklanıyordu ve sızdı.`
  - Neden önemli: `Bu liste bugün hâlâ Dictionary attack’ların temel kaynağı.`
  - Sayı: `32 milyon`
- **Beat 2 (Credential stuffing mini animasyonu):**
  - Kırılan dört kullanıcı adı ve parola çifti `ornek-magaza.com` giriş kutusuna uçar. İkisi yeşil `Giriş başarılı`, ikisi gri.
  - Başlık: `Snowflake, 2024`
  - Ne oldu: `Zararlı yazılımla çalınan parolalar, Multi-Factor Authentication’ı olmayan müşteri hesaplarında denendi.`
  - Neden önemli: `Aynı parolayı iki yerde kullanmak, bir sızıntıyı iki sızıntıya çevirir.`
- **Kaynak:** `RockYou sızıntısı raporları, 2009 · Snowflake olay açıklamaları, 2024`
- **Konuşmacı notu:** RockYou, 32 milyon parolayı düz metin saklıyordu; sızan liste bugün de sözlüklerin temeli. Credential stuffing, başka bir siteden sızan parolaları dener; parola tekrarı yüzünden işe yarar. 2024’te Snowflake müşterilerinin hesapları bu şekilde ele geçirildi. Aynı yıl Microsoft’ta Multi-Factor Authentication’ı olmayan eski bir test hesabına Password spraying ile girildi.

#### Sen dene (`#parola-dene`)
**Kontroller:** Mod seçimi `MD5 (Salt yok)` / `Salt + bcrypt` · `Sözlük saldırısını başlat`. Tablo satırları tıklanabilir.

| # | Görev | Hedef | Tamam | Site hazırlar |
|---|---|---|---|---|
| t1 | `**Sözlük saldırısını başlat**’a bas.` | Sözlük saldırısını başlat | MD5 saldırısı bitti | Mod MD5 |
| t2 | `**Salt + bcrypt**’i seç.` | Salt + bcrypt | Mod bcrypt oldu | — |
| t3 | `**Sözlük saldırısını başlat**’a tekrar bas.` | Sözlük saldırısını başlat | bcrypt saldırısı bitti | — |

- **Kontrol sorusu:** `bcrypt kullanıldığı hâlde hangi parola anında kırıldı?`
  - a) `123456` ✔
  - b) `T7#qL9!x`
  - c) `mavi-kedi-balkonda-uyuyor`
  - Geri bildirim: `Yavaş Hash büyük sözlükleri yavaşlatır ama listenin başındaki parolaları kurtaramaz.`
- **Öğrendiğim (kart):** `Parola Salt ve yavaş Hash ile saklanmalı; ama yaygın bir parolayı hiçbir yöntem kurtaramaz.`
- **Konuşmacı notu:** Burada öğrencilerden gerçek parola istemiyoruz; tablo örnek kullanıcılardan oluşuyor. Kart.

---

### K7 · Replay
**2. konuşmacı · 3 dk · Bölüm 10.2 · Sahne: `replay` (v2 seviye 9)**

#### Kavram (`#replay-kavram`)
- **Başlık:** `Replay: yakalanan mesajı yeniden göndermek`
- **Maddeler:**
  1. `Saldırgan mesajı çözmez, değiştirmez; olduğu gibi yeniden gönderir.`
  2. `Sunucu mesajın taze olup olmadığına bakmıyorsa kabul eder.`
  3. `Pass-the-hash: Windows ağlarında parola yerine çalınan Hash’le giriş.`
- **Kavram animasyonu:** Şifreli, kilitli bir paket geçer. Saldırganın kayıt cihazı kopyasını alır (`● KAYIT`). Sonra aynı paketi `▶ TEKRAR` ile gönderir; paket kilitli kalmaya devam eder.
- **Konuşmacı notu:** Replay saldırısında saldırgan hiçbir şifreyi kırmıyor. Bir kimlik doğrulama mesajı her seferinde aynıysa, şifreli bile olsa, kaydedip tekrar göndermek yeterli. Pass-the-hash da aynı fikrin Windows’taki biçimi.

#### Saldırı (`#replay-saldiri`)
**Sahne:** Kullanıcı (ali) · Switch (port yansıtma) · dosya sunucusu · saldırgan · ele geçirilmiş PC.

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | Switch | `AUTH ali` paketi geçer. Switch’ten saldırgana kırmızı bir kopya ayrılır | `Kullanıcı giriş yaparken saldırgan, Switch’teki port yansıtmadan mesajın kopyasını alıyor.` |
| 2 | sunucu, 1,8× | Saldırgan `AUTH ali (eski)` gönderir. Sunucu `Kabul edildi`. `hit` | `Saldırgan aynı mesajı yeniden gönderdi. Sunucu onu yeni bir giriş sandı.` |
| 3 | ele geçirilmiş PC → sunucu | PC’nin belleğinden `NT Hash` elması çıkar. NTLM `CHALLENGE` gelir, saldırgan `yanıt = f(Hash, challenge)` hesaplar. `Parolasız giriş` | `Pass-the-hash: NTLM’de yanıt Hash’ten hesaplanır. Hash’i olan, parolayı bilen gibi giriş yapar.` |

**Konuşmacı notu:** Mesajda ne zaman ve hangi oturum için üretildiğini gösteren bir şey yoksa sunucu eski mesajı yeni sanar. Pass-the-hash’te saldırgan ele geçirdiği bir bilgisayarın belleğinden kullanıcının NT Hash’ini alır. NTLM’de sunucunun challenge’ına verilen yanıt Hash’ten hesaplandığı için parolayı hiç bilmeden giriş yapabilir.

#### Önlem (`#replay-onlem`)

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | sunucu | Sunucu `nonce 7A3F` verir. Eski mesaj gelir: `nonce kullanıldı · zaman eski` → `shield`, `Reddedildi` | `Sunucu her girişte tek kullanımlık bir sayı (nonce) verir. Eski mesaj ikinci kez kabul edilmez.` |
| 2 | sunucu | Altı haneli bir kodun çevresinde 30 saniyelik halka geri sayar, kod yenilenir | `Doğrulama uygulamalarındaki kodların 30 saniyede geçersiz olması da bu yüzden.` |
| 3 | sunucu | `NTLM NEGOTIATE` kalkanda düşer. `shield(sunucu, 'Yalnızca Kerberos')` | `NTLM yerine Kerberos kullanmak, pass-the-hash’in bu yolunu kapatır.` |

**Konuşmacı notu:** Çözüm mesajı her seferinde benzersiz kılmak: nonce ve zaman damgası. Kısa ömürlü tek kullanımlık kodlar da aynı mantık. Pass-the-hash’e karşı NTLM kapatılıp Kerberos kullanılır, bellekteki Hash’ler Credential Guard gibi korumalarla saklanır ve her bilgisayarda farklı yerel yönetici parolası kullanılır (LAPS).

#### Gerçek olay (`#replay-olay`)
- **Başlık:** `Microsoft, 2024`
- **Ne oldu:** `NTLM’in bütün sürümleri kullanımdan kaldırıldı (deprecated); Kerberos öneriliyor.`
- **Neden önemli:** `Microsoft 2026’da NTLM’i yeni Windows sürümlerinde varsayılan olarak kapatma planını açıkladı.`
- **Sayı:** `30+ yıl`
- **Mini animasyon:** `NTLM` etiketli eski bir kilit söner, `Kerberos` bileti ışıyarak yerine geçer.
- **Kaynak:** `Microsoft, Windows’ta kullanımdan kaldırılan özellikler (2024) · Windows IT Pro blogu (Ocak 2026)`
- **Konuşmacı notu:** NTLM 30 yılı aşkın süredir Windows’ta. Replay, relay ve pass-the-hash gibi saldırılara açık olduğu için Microsoft Haziran 2024’te onu kullanımdan kaldırdı. Ocak 2026’da da sonraki Windows Server sürümünde varsayılan olarak kapatılacağını duyurdu.

#### Sen dene (`#replay-dene`)
**Kontroller:** `Kullanıcı giriş yapsın` · `Yakalanan mesajı yeniden gönder` · `Nonce` (aç/kapa). Pass-the-hash düğmeleri bu adımda yok; anlatım adımında gösterildi.

| # | Görev | Hedef | Tamam | Site hazırlar |
|---|---|---|---|---|
| t1 | `**Kullanıcı giriş yapsın**’a bas.` | Kullanıcı giriş yapsın | Saldırgan bir kopya yakaladı | Nonce kapalı |
| t2 | `**Yakalanan mesajı yeniden gönder**’e bas.` | Yakalanan mesajı yeniden gönder | Sunucu eski mesajı kabul etti | — |
| t3 | `**Nonce**’u aç.` | Nonce | Açıldı; site bir giriş ve bir tekrar oynattı, tekrar reddedildi | Açılınca site giriş ve tekrarı kendisi oynatır |

- **Kontrol sorusu:** `Pass-the-hash’te saldırgan neden parolayı bilmek zorunda değil?`
  - a) `NTLM yanıtı paroladan değil, Hash’ten hesaplanır` ✔
  - b) `Sunucu parolayı hiç kontrol etmez`
  - c) `Hash kolayca parolaya geri çevrilir`
  - Geri bildirim: `NTLM’de Hash, parolanın yerine geçer. Bu yüzden Kerberos önerilir.`
- **Öğrendiğim (kart):** `Taze olduğu kontrol edilmeyen mesaj tekrar kullanılabilir; nonce ve Kerberos bunu önler.`
- **Konuşmacı notu:** Kart, ardından 10.2 özeti.

---

### 10.2 özeti (`#ozet102`, recap)
- **Başlık:** `10.2’de gördük`
- **Satırlar:**
  - `DNS · imzasız cevap → rastgele port, DNSSEC`
  - `ARP Poisoning · doğrulanmayan ARP cevabı → DAI, HTTPS`
  - `Password · kısa ve tekrar kullanılan parola → Salt, bcrypt, Multi-Factor Authentication`
  - `Replay · tazeliği kontrol edilmeyen mesaj → nonce, Kerberos`
- **Konuşmacı notu:** Ad çözümleme ve kimlik doğrulamada da sorun aynı: cevabın ya da mesajın doğruluğu ve tazeliği kontrol edilmiyordu.

---

### K8 · Hijacking
**2. konuşmacı · 4 dk · Bölüm 10.3 · Sahne: `cookie` (v2 seviye 4)**

#### Kavram (`#hijack-kavram`)
- **Başlık:** `Hijacking: oturumu ya da trafiği ele geçirmek`
- **Maddeler:**
  1. `Giriş yaptıktan sonra site seni yalnızca oturum Cookie’siyle tanır.`
  2. `Cookie’yi taşıyan herkes, sunucu için o kullanıcıdır.`
  3. `Türler: session hijacking, SSL stripping, DNS ve BGP hijacking.`
- **Kavram animasyonu:**
  - Kullanıcı parola ve Multi-Factor Authentication ile giriş yapar: iki kilit açılır. Sunucu bir Cookie belirteci verir.
  - Sonraki üç istekte Cookie pakete iliştirilmiş gider; kilitlere bir daha bakılmaz.
  - Madde 3’te dört küçük kutu belirir: `Session hijacking → şimdi`, `SSL stripping → K5’te gördük`, `DNS hijacking → K4`, `BGP hijacking → gerçek olay`.
- **Konuşmacı notu:** HTTP durumsuzdur; her istek bağımsızdır. Sunucu "bu istek az önce giriş yapan kişiden mi geliyor?" sorusunu oturum Cookie’siyle cevaplar. Bu Cookie bir taşıyıcı belirteçtir: kim taşıyorsa sunucu onu o kullanıcı sayar. Bu yüzden Cookie’yi çalmak parolayı çalmaktan bile değerlidir; Multi-Factor Authentication dahil bütün kontroller girişte bir kez yapılmıştır.

#### Saldırı (`#hijack-saldiri`)
**Sahne:** Kurbanın tarayıcısı (geliştirici araçlarında Cookie tablosu) · saldırganın sunucusu (gelen veriler) · saldırganın tarayıcısı.

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | kurbanın sayfası | Bir yorumun altında kırmızı, monospace küçük satır: `[gizli betik: document.cookie → saldırgan]` | `Sitedeki bir yorumun içine saldırganın gizli betiği yerleştirilmiş: XSS.` |
| 2 | kurban → saldırgan sunucusu | Sayfa yenilenir. Cookie kartı (`oturum=a81f3c…`) kavisle saldırganın sunucusuna uçar | `Betik, sayfa açılınca Cookie’yi okuyup saldırganın sunucusuna gönderiyor.` |
| 3 | saldırganın tarayıcısı, 1,8× | Cookie yapıştırılır, sayfa yenilenir: `Merhaba, kurban_01`. `Parola sorulmadan` damgası. `hit` | `Saldırgan Cookie’yi kendi tarayıcısına ekledi. Parola ve Multi-Factor Authentication sorulmadı.` |

**Konuşmacı notu:** Cookie üç yaygın yolla çalınır:
- Sitedeki bir XSS açığıyla JavaScript üzerinden okunur.
- Bilgisayara bulaşan bilgi çalan zararlı yazılım, tarayıcının Cookie deposunu kopyalar.
- Şifresiz bir ağda trafik dinlenir.

Burada ilkini gördük.

#### Önlem (`#hijack-onlem`)

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | kurbanın sayfası | Betik yine çalışır, `document.cookie` → `""` (boş). `shield`, `Engellendi` | `HttpOnly işaretli Cookie’yi sayfadaki betikler okuyamaz.` |
| 2 | kurban | Eski bir `http://` bağlantısına tıklanır; Cookie kartı pakete eklenmez, kapıda kalır | `Secure işaretli Cookie şifresiz (HTTP) isteklerle hiç gönderilmez.` |
| 3 | saldırganın tarayıcısı | Kurban `Çıkış yap`ar. Saldırganın elindeki Cookie çatlayıp dağılır (`shatter`). Saldırganın sayfası `Oturum geçersiz` olur | `Çıkış yapınca sunucu oturumu siler; çalınan Cookie işe yaramaz.` |

**Konuşmacı notu:** Cookie’de üç işaret:
- **HttpOnly:** Betiklerden gizler.
- **Secure:** Şifresiz isteklerde göndermez.
- **SameSite:** Başka sitelerden gelen isteklere eklemeyi sınırlar.

Bunlara ek olarak girişten sonra yeni oturum kimliği, kısa oturum süresi ve bütün sitede HTTPS. Bilgisayara bulaşmış zararlı yazılıma karşı bu işaretler yetmez; orada kısa oturum, hassas işlemde yeniden doğrulama ve EDR gerekir.

#### Gerçek olay (`#hijack-olay`)
- **Beat 1:**
  - Başlık: `Linus Tech Tips, 2023`
  - Ne oldu: `Sponsorluk teklifi gibi görünen bir dosya, tarayıcıdaki Cookie’leri çaldı.`
  - Neden önemli: `Parola ve Multi-Factor Authentication’a gerek kalmadan 15 milyon aboneli kanal ele geçirildi.`
  - Sayı: `15 milyon abone`
- **Beat 2:**
  - Başlık: `BGP hijacking, 2008`
  - Ne oldu: `Pakistan Telekom’un yerel engelleme için yaptığı rota duyurusu bütün dünyaya yayıldı.`
  - Neden önemli: `YouTube yaklaşık iki saat erişilemedi; önlem RPKI ile rota doğrulama.`
  - Sayı: `≈ 2 saat`
  - Mini animasyon: Dünya haritasında YouTube’a giden oklar Pakistan’a bükülür.
- **Kaynak:** `Linus Tech Tips açıklaması, 2023 · RIPE NCC olay analizi, 2008`
- **Konuşmacı notu:** Mart 2023’te Linus Tech Tips çalışanlarından biri sponsorluk teklifi sanılan bir dosyayı açtı. Zararlı yazılım oturum Cookie’lerini çaldı ve saldırganlar parola ya da Multi-Factor Authentication gerekmeden kanala girdi. Hijacking yalnızca oturumla sınırlı değil: Şubat 2008’de Pakistan Telekom’un BGP duyurusu dünyaya yayılınca YouTube trafiği Pakistan’a yönlendi.

#### Sen dene (`#hijack-dene`)
**Kontroller:** Kurbanın penceresinde `Sayfayı yenile` ve `Çıkış yap` · saldırganın tarayıcısında `Çalınan Cookie’yi kullan` · `HttpOnly`, `Secure`, `SameSite` (aç/kapa). v2’deki "çalınma yolları" tablosu kaldırıldı (kavram ve önlem adımlarında anlatıldı).

| # | Görev | Hedef | Tamam | Site hazırlar |
|---|---|---|---|---|
| t1 | `Kurbanın penceresinde **Sayfayı yenile**’ye bas.` | Sayfayı yenile | Cookie saldırgana ulaştı | HttpOnly kapalı, kurban girişli |
| t2 | `**Çalınan Cookie’yi kullan**’a bas.` | Çalınan Cookie’yi kullan | Saldırgan kurbanın hesabında | — |
| t3 | `**HttpOnly**’yi aç.` | HttpOnly | Açıldı; site yeni bir giriş ve yenileme oynattı, Cookie sızmadı | Açılınca site kurbanı yeniden giriş yaptırıp sayfayı yeniler |

- **Kontrol sorusu:** `Çalınan Cookie ile girerken neden parola sorulmadı?`
  - a) `Cookie girişin tamamlandığını gösterir; sunucu yalnızca ona bakar` ✔
  - b) `Cookie’nin içinde parola açıkça yazıyordu`
  - c) `Sunucu Multi-Factor Authentication’ı kapattı`
  - Geri bildirim: `Kimlik girişte bir kez doğrulanır; sonraki isteklerde sunucu yalnızca Cookie’ye bakar.`
- **Öğrendiğim (kart):** `Oturum Cookie’si girişin kanıtıdır; çalınırsa parola ve Multi-Factor Authentication aşılmış olur.`
- **Konuşmacı notu:** Kart.

---

### K9 · Zero-Day
**2. konuşmacı · 4 dk · Bölüm 10.3 · Sahne: `patch` (v2 seviye 10)**

#### Kavram (`#zeroday-kavram`)
- **Başlık:** `Zero-day: yaması olmayan açık`
- **Maddeler:**
  1. `Üreticinin bilmediği ya da henüz yamalamadığı, sahada kullanılan açık.`
  2. `Adı, savunucunun açığı kapatmak için “sıfır gün”ü olmasından gelir.`
  3. `Yama çıkınca yüklemeyenler hedef olur: buna n-day denir.`
- **Kavram animasyonu:** Yatay zaman çizgisi; işaretler sırayla belirir:
  - `Açık koda girer`
  - `Saldırgan keşfeder`
  - `Üretici öğrenir`
  - `Yama yayımlanır`
  - `Exploit herkese açılır`

  Keşif ile yama arası kırmızı `zero-day penceresi`, sonrası sarı `n-day` olarak boyanır.
- **Konuşmacı notu:** Her yazılımda henüz bulunmamış hatalar vardır. Bir hatayı ilk bulan saldırgan olursa, üretici haberdar olup yama çıkarana kadar savunucunun elinde yama yoktur; bu döneme zero-day penceresi denir. Saldırı daha önce görülmediği için imza tabanlı antivirüsler de tanımaz. Açıklar CVE numarası alır ve CVSS ile 0–10 arasında puanlanır.

#### Saldırı (`#zeroday-saldiri`)
**Sahne:** Üstte zaman çizgisi (gün 0–180). Altta kurumun 40 bilgisayarı (4 bölüm × 10). Sağda iki örnek kurum.

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | zaman çizgisi | Gün sayacı 0 → 30 akar. Başka kurumlarda birkaç kırmızı nabız | `Gün 30: saldırgan açığı buldu ve sessizce kullanıyor. Yama yok, antivirüs de tanımıyor.` |
| 2 | zaman çizgisi | Gün 100: `Yama yayımlandı`. 30–100 arası parlar: `zero-day penceresi · 70 gün` | `Gün 100: yama yayımlandı. Zero-day penceresi 70 gün sürdü.` |
| 3 | zaman çizgisi | Gün 115: `Exploit herkese açık` | `Yama, açığın yerini saldırganlara da gösterdi. 15 gün sonra exploit herkesin elinde.` |
| 4 | bilgisayarlar | Gün 159. Kurum yamayı 90 gün erteledi. Pixi dalgası: 40 bilgisayar sırayla kırmızı `✕` olur. `shake`, `hit` | `Gün 159: solucan geldi. Yamayı erteleyen kurumun 40 bilgisayarı birden şifrelendi.` |

**Konuşmacı notu:** Yama yayımlandığında tehlike bitmez, büyür: saldırganlar yamayı inceleyip açığın nerede olduğunu bulur ve hızla exploit yazar. Yamayı yüklemeyen kurumlar bu n-day döneminde hedeftir. Senaryodaki 59 gün, WannaCry’ın yamadan sonra geçen süresi.

#### Önlem (`#zeroday-onlem`)

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | bilgisayarlar | Sahne geri sarılır (görünür scrub). Karar `14 gün test` olur. Gün 114’te bilgisayarlar yeşil `✓`. Gün 159’da solucan gelir ve sekip geçer | `Yama 14 günde yüklenseydi, solucan geldiğinde bütün bilgisayarlar yamalı olurdu.` |
| 2 | bilgisayarlar | Yeniden 90 gün ertele, ama bölümler arasında yeşil kesikli sınırlar (`Ağ bölümleme`) ve `EDR`. Yalnızca bir bölümün bir kısmı düşer, bazı bilgisayarlarda mavi `E` | `Yama yoksa ağ bölümleme ve EDR yayılmayı sınırlar ama yamanın yerini tutmaz.` |

**Konuşmacı notu:** Zero-day’e karşı hazır yama yoktur. Katmanlı savunma, en az yetki, ağ bölümleme ve davranış izleyen EDR gerekir. n-day’e karşı ise tek etkili önlem yamayı hızla yüklemek. Test için kısa bir süre ayırmak makul, ama her gün saldırgana açık bir kapı demek.

#### Gerçek olay (`#zeroday-olay`)
- **Beat 1:**
  - Başlık: `WannaCry, 2017`
  - Ne oldu: `İki ay önce yaması çıkmış bir SMB açığıyla 150 ülkede bilgisayarlar şifrelendi.`
  - Neden önemli: `Bu bir zero-day değil, n-day’di: yamayı yükleyen kurumlar etkilenmedi.`
  - Sayı: `200.000+ bilgisayar`
  - Mini animasyon: Dünya haritasında kırmızı noktalar yayılır.
- **Beat 2:**
  - Başlık: `Stuxnet, 2010`
  - Ne oldu: `Dört Windows zero-day açığıyla İran’daki uranyum santrifüjleri sabote edildi.`
  - Neden önemli: `İnternete bağlı olmayan ağa bir USB bellekle girdi.`
  - Sayı: `4 zero-day`
- **Kaynak:** `Microsoft MS17-010 · Symantec Stuxnet dosyası · Google GTIG 2024`
- **Konuşmacı notu:** WannaCry, Mayıs 2017’de Microsoft’un Mart’ta yamasını yayımladığı bir açıkla yayıldı; yamayı yüklemeyenler düştü. Stuxnet ise gerçek bir zero-day silahıydı. Google’ın tehdit istihbarat grubu 2024’te sahada istismar edilen 75 zero-day tespit etti; yaklaşık %44’ü Firewall ve VPN gibi kurumsal ürünleri hedef aldı.

#### Sen dene (`#zeroday-dene`)
**Kontroller:** Karar düğmeleri `Hemen yükle` · `14 gün test` · `90 gün ertele`. Birine basınca simülasyon baştan başlar ve 180. güne kadar hızlı oynar. `Ağ bölümleme` ve `EDR` (aç/kapa) serbest keşif için.

| # | Görev | Hedef | Tamam | Site hazırlar |
|---|---|---|---|---|
| t1 | `**90 gün ertele**’yi seç ve sonucu izle.` | 90 gün ertele | Bölümleme ve EDR kapalıyken kurum düştü | Bölümleme ve EDR kapalı |
| t2 | `**14 gün test**’i seç ve sonucu karşılaştır.` | 14 gün test | Kurum etkilenmedi | — |

- **Kontrol sorusu:** `Yama çıktıktan sonra saldırılar neden artar?`
  - a) `Yama, açığın yerini saldırganlara da gösterir` ✔
  - b) `Yama yeni açıklar ekler`
  - c) `Zero-day penceresi yeniden açılır`
  - Geri bildirim: `WannaCry, yamadan 59 gün sonra yamasız sistemlere yayıldı.`
- **Öğrendiğim (kart):** `Zero-day’e karşı katmanlı savunma gerekir; yama çıkınca da hemen yüklemek gerekir.`
- **Konuşmacı notu:** Kart.

---

### K10 · Memory / Buffer
**2. konuşmacı · 4 dk · Bölüm 10.3 · Sahne: `stack` (v2 seviye 5; Heartbleed gerçek olaya taşındı)**

#### Kavram (`#bellek-kavram`)
- **Başlık:** `Buffer overflow: ayrılan alanın dışına yazmak`
- **Maddeler:**
  1. `C’de gets ve strcpy, hedefin boyutunu kontrol etmeden kopyalar.`
  2. `Fazla baytlar Stack’te hemen sonraki alanların üzerine yazılır.`
  3. `En kritik alan: fonksiyon bitince dönülecek adres.`
- **Kavram animasyonu:**
  - Bir fonksiyon çağrılınca Stack’e bir çerçeve iner. Üç kat aşağıdan yukarı:
    - `ad[16] · buffer`
    - `kayıtlı EBP`
    - `dönüş adresi → main()`
  - Fonksiyon bitince bir ok dönüş adresinden `main()`’e atlar.
- **Konuşmacı notu:** Bir fonksiyon çağrıldığında Stack’te ona ait bir çerçeve oluşur: yerel değişkenler (burada 16 baytlık ad dizisi), önceki çerçevenin adresi ve en önemlisi, fonksiyon bitince işlemcinin döneceği adres. gets ve strcpy gibi fonksiyonlar hedefin kaç bayt olduğuna bakmaz; kontrol programcıya bırakılmıştır.

#### Saldırı (`#bellek-saldiri`)
**Sahne:** Solda kaynak kod ve girdi kutusu. Sağda Stack kulesi, EIP yazmacı ve bellek haritası.

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | Stack kulesi | Girdi `Ali`. Baytlar tek tek düşer, alana sığar. EIP `→ main()` yeşil | `Kısa girdi 16 baytlık alana sığıyor; program normal şekilde dönüyor.` |
| 2 | Stack kulesi, 1,6× | Girdi 40 × `A`. Baytlar yukarı taşar; EBP ve dönüş adresi kırmızı çatlar. `EIP = 0x41414141`, glitch, `Segmentation fault` | `Uzun girdi taşıyor: önce EBP, sonra dönüş adresi eziliyor. Program anlamsız adrese atlayıp çöküyor.` |
| 3 | dönüş adresi → bellek haritası | Girdi `20 bayt dolgu + admin_paneli adresi`. Son 4 bayt dönüş adresine oturur. Ok `admin_paneli()`’ne atlar. `hit`: `Yetkisiz erişim` | `Son 4 bayt seçilerek yazılırsa dönüş adresi istenen yere döner: program admin_paneli()’ne atladı.` |

**Konuşmacı notu:** 40 baytlık girdi 16 baytlık alanı doldurduktan sonra yukarı doğru yazmaya devam eder: önce kayıtlı çerçeve işaretçisini, sonra dönüş adresini ezer. Saldırgan girdinin son baytlarını dikkatle seçerse fonksiyon bittiğinde işlemci onun istediği adrese atlar. Bu bir simülasyon; gerçek sistemlerde aşağıdaki korumalar bunu zorlaştırır.

#### Önlem (`#bellek-onlem`)

| Beat | Kamera | Animasyon | Balon |
|---|---|---|---|
| 1 | Stack kulesi | Dönüş adresinin önüne yeşil `canary` katı eklenir. Aynı girdi canary’yi bozar; `*** stack smashing detected ***`, `shield` | `Stack canary: dönüş adresinin önüne rastgele bir değer konur. Değişmişse program durdurulur.` |
| 2 | bellek haritası | Bellek blokları karışıp yer değiştirir; girdideki adres artık boşluğu gösterir | `ASLR: adresler her çalıştırmada değişir; saldırganın yazdığı adres boşluğa düşer.` |
| 3 | Stack bloğu | Stack bloğuna `NX · çalıştırılamaz` mührü basılır | `DEP/NX: Stack’teki baytlar kod olarak çalıştırılamaz.` |
| 4 | tümü | Büyük sayı `%70` ve altında `Rust · Go · Java · C#` | `Ciddi açıkların yaklaşık %70’i bellek hatası. Bu yüzden bellek güvenli diller tercih ediliyor.` |

**Konuşmacı notu:** Korumalar katmanlıdır:
- **Stack canary:** Dönüş adresinin ezildiğini fark eder.
- **ASLR:** Adresleri rastgeleleştirir; saldırgan nereye atlayacağını bilemez.
- **DEP/NX:** Veri alanındaki baytların kod olarak çalışmasını engeller.

Microsoft ve Google Chrome ekipleri, ciddi açıklarının yaklaşık %70’inin bellek güvenliğinden kaynaklandığını raporladı. Bu yüzden yeni sistem kodunda Rust gibi diller tercih ediliyor.

#### Gerçek olay (`#bellek-olay`)
- **Beat 1 (Heartbleed mini animasyonu):**
  - İstemci `kedi (4 bayt) · uzunluk: 64` gönderir. Sunucunun bellek şeridinden 64 kutu kırmızı yanar ve geri gönderilir: `oturum=…`, `parola=…`, `-----ÖZEL ANAHTAR (parça)`.
  - Başlık: `Heartbleed, 2014`
  - Ne oldu: `OpenSSL, istemcinin bildirdiği uzunluğu doğrulamadı; sunucu belleğinden veri gönderdi.`
  - Neden önemli: `Bu bir yazma değil okuma taşmasıydı: özel anahtarlar, parolalar, Cookie’ler sızdı.`
  - Sayı: `64 KB / istek`
- **Beat 2:**
  - Başlık: `Code Red, 2001`
  - Ne oldu: `Microsoft IIS’teki bir buffer overflow ile yayılan solucan.`
  - Neden önemli: `14 saatte yaklaşık 359.000 sunucuya bulaştı.`
  - Sayı: `359.000`
- **Kaynak:** `OpenSSL güvenlik duyurusu, 2014 · CAIDA Code Red analizi, 2001`
- **Konuşmacı notu:** Heartbleed’de istemci "sana 4 bayt gönderiyorum, bana 64 KB olarak geri yolla" diyordu ve sunucu uzunluğu kontrol etmeden belleğinden okuyup gönderiyordu. Yama, uzunluğu yükün gerçek boyutuyla karşılaştırmak oldu. 1988’deki Morris solucanı da internetin ilk büyük solucanıydı ve fingerd’deki gets() taşmasıyla yayıldı.

#### Sen dene (`#bellek-dene`)
**Kontroller:** Girdi kutusu + `Çalıştır` · `Uzun girdi ile çalıştır` · `Stack canary` (aç/kapa). Hazır saldırı girdisi düğmeleri (dolgu, adres, kod parçası) bu adımda yok; anlatım adımında gösterildi.

| # | Görev | Hedef | Tamam | Site hazırlar |
|---|---|---|---|---|
| t1 | `Kutuya adını yazıp **Çalıştır**’a bas.` | girdi kutusu | ≤ 16 bayt girdi normal döndü | Korumalar kapalı |
| t2 | `**Uzun girdi ile çalıştır**’a bas.` | Uzun girdi ile çalıştır | Dönüş adresi ezildi, program çöktü | — |
| t3 | `**Stack canary**’yi aç.` | Stack canary | Açıldı; site uzun girdiyi yeniden çalıştırdı, saldırı yakalandı | Açılınca site son uzun girdiyi yeniden çalıştırır |

- **Kontrol sorusu:** `Stack canary saldırıyı nasıl fark etti?`
  - a) `Dönüş adresinin önündeki rastgele değer değişmiş bulundu` ✔
  - b) `Girdide çok fazla “A” harfi vardı`
  - c) `Antivirüs girdiyi taradı`
  - Geri bildirim: `Taşma, dönüş adresine ulaşmadan önce canary’nin üzerinden geçmek zorundadır.`
- **Öğrendiğim (kart):** `Sınır kontrolü olmayan kopyalama dönüş adresini ezebilir; canary, ASLR ve DEP/NX bunu zorlaştırır.`
- **Konuşmacı notu:** Kart, ardından 10.3 özeti.

---

### 10.3 özeti (`#ozet103`, recap)
- **Başlık:** `10.3’te gördük`
- **Satırlar:**
  - `Hijacking · Cookie’nin taşıyıcı belirteç olması → HttpOnly · Secure · SameSite, HSTS`
  - `Zero-Day · yaması olmayan açık → katmanlı savunma, EDR, hızlı yama`
  - `Memory / Buffer · sınır kontrolü yok → canary, ASLR, DEP/NX, bellek güvenli dil`
- **Konuşmacı notu:** Son olarak bütün bunları tek bir saldırıda birleştireceğiz.

---

## 5. Final · Saldırı zinciri (`#final-…`, chain, 3 dk)

**Beş halka:**
1. `Phishing e-postası` · Çalışan sahte “parola süresi doldu” e-postasını açar
2. `Çalınan parola` · Sahte sayfaya yazılan parolayla giriş
3. `Oturum Cookie’si` · Gerçek sitedeki XSS ile çalınan Cookie
4. `Pass-the-hash` · Bellekten alınan NT Hash ile dosya sunucusuna
5. `Bellek açığı` · Veritabanı sunucusunda buffer overflow

**Savunmalar (en fazla 3):**
- `E-posta filtresi` · Bilinen Phishing kampanyalarını gelen kutusuna varmadan ayıklar
- `Multi-Factor Authentication` · Parolayla girişte ikinci doğrulama ister
- `HttpOnly` · Cookie’yi sayfadaki betiklerden gizler
- `DAI` · Sahte ARP cevaplarını düşürür
- `Kerberos (NTLM kapalı)` · Pass-the-hash yolunu kapatır
- `ASLR` · Bellek adreslerini her çalıştırmada değiştirir

**Kayıplar** (zincir ilerledikçe birikir): `Kullanıcı Phishing’e kandı` → `E-posta ve belgeler` → `Dosya sunucusu` → `Müşteri veritabanı`.

### Anlatım (`#final-anlatim`)

| Beat | Animasyon | Balon |
|---|---|---|
| 1 | Savunma yok. Saldırgan simgesi beş halkadan geçer, her halka kırmızı yanar. Kayıplar dolar. `shake` | `Savunmasız kurum: tek bir Phishing e-postası müşteri veritabanına kadar gitti.` |
| 2 | Yalnızca Multi-Factor Authentication. 2. halkada kalkan çıkar, ama saldırgan 3. halkaya (Cookie) sapar ve devam eder | `Multi-Factor Authentication parolayı durdurdu; saldırgan doğrulaması bitmiş oturumun Cookie’sini çaldı.` |
| 3 | Multi-Factor Authentication + HttpOnly + Kerberos. Zincir 3. halkada kırılır (halka kırılma animasyonu), kayıp yalnızca 1 | `Her savunma yalnızca kendi halkasını keser. Doğru üçlüyle zincir 3. halkada kırıldı.` |
| 4 | E-posta filtresi. Zincir 1. halkada kırılır, `Kayıp yok`, `flash(def)` | `En erken kırılan zincirde kayıp en küçük olur. Ama hiçbir filtre her şeyi yakalamaz.` |

**Konuşmacı notu:** Bu, bölümün tamamını bağlayan senaryo. Tek bir önlem yetmez: saldırgan bir halkada durdurulunca başka bir yol dener. Zinciri en erken kıran savunma en değerlisi, ama o da her zaman tutmaz; bu yüzden katmanlı savunma (defense in depth) temel ilkedir. DAI’nin bu zincirde işe yaramadığını da gösterin: saldırı ARP kullanmıyor; önlemi saldırıya göre seçmek gerekiyor.

### Sen dene (`#final-dene`)

| # | Görev | Hedef | Tamam |
|---|---|---|---|
| t1 | `Üç savunma seçip **Zinciri oynat**’a bas.` | savunma kartları | 3 savunmayla oynatıldı ve zincir kırıldı |
| t2 | `Zinciri ilk halkada kıran savunmayı bul.` | savunma kartları | Zincir 1. halkada kırıldı |

- **Kontrol sorusu:** `Zinciri en erken kıran önlem neden en değerlidir?`
  - a) `Sonraki adımların hiçbiri gerçekleşmez, kayıp en küçük kalır` ✔
  - b) `İlk adımdaki önlemler her zaman en ucuzudur`
  - c) `Saldırgan bir daha denemez`
  - Geri bildirim: `Ama tek önleme güvenilmez; bir halka aşılırsa sonraki katman devreye girer.`
- **Öğrendiğim (kart):** `Tek önlem yetmez; her savunma kendi halkasını keser, katmanlı savunma zinciri kırar.`

---

## 6. Kapanış

### 6.1 Kapanış tablosu (`#matris`, matrix, 1 dk)
- **Başlık:** `Saldırı–savunma özeti`
- **Tablo** (satırlar beat beat gelir; 10 satır iki beat’te: 5 + 5):

| Saldırı | Kullandığı zayıflık | Temel önlem |
|---|---|---|
| DoS / DDoS | Sınırlı kaynak: hat, CPU, bağlantı | Trafik temizleme, CDN, hız sınırlama |
| SYN Flood | Doğrulamadan tutulan bağlantı | SYN cookies |
| Spoofing | Doğrulanmayan kaynak adresi | BCP38, SPF · DKIM · DMARC |
| DNS | İmzasız, tahmin edilebilir cevap | Rastgele port, DNSSEC |
| ARP Poisoning | Doğrulanmayan ARP cevabı | DAI, HTTPS |
| Password | Kısa ve tekrar kullanılan parola | Uzun parola, bcrypt / Argon2id, Multi-Factor Authentication |
| Replay | Tazeliği kontrol edilmeyen mesaj | Nonce, zaman damgası, Kerberos |
| Hijacking | Cookie’nin taşıyıcı belirteç olması | HttpOnly · Secure · SameSite, HSTS |
| Zero-Day | Yaması olmayan açık | Katmanlı savunma, EDR, hızlı yama |
| Memory / Buffer | Sınır kontrolünün olmaması | Canary, ASLR, DEP/NX, bellek güvenli dil |

- **Son beat:** Tablonun altında `Saldırı, protokolün doğrulamadığı şeyi kullanır; önlem o eksik doğrulamayı ekler.`
- **Konuşmacı notu:** Her satır aynı mantığı izliyor: saldırı kontrol edilmeyen bir şeyi kullanıyor, savunma o kontrolü ekliyor. Hiçbir önlem tek başına yeterli değil.

### 6.2 Quiz ve final özet kartı (`#quiz`, quizlink)
- **Başlık:** `Ders sonu quiz’i`
- **Ekranda:**
  - Büyük düğme: `Quiz’e git` (`QUIZ_URL`; boşsa düğmenin yerinde `Bağlantı ders sırasında paylaşılacak.` yazar).
  - Altında ikinci düğme: `Final özet kartımı göster` → `#ozet`.
  - Alt satır: `Bütün kartların ekran görüntülerini Word belgene koy ve Drive klasörüne yükle.`
- **Konuşmacı notu:** Quiz 20 sorudan oluşuyor. Kalan sürede başlatın; bitmeyen ders sonunda tamamlar. Final özet kartının ekran görüntüsünü de aldırın. Sorulara geçebiliriz.

### 6.3 Final özet kartı (`#ozet`)
- **Ekranda:**
  - Başlık `BT3051 · Bölüm 10 · Siber Saldırılar`.
  - Ad soyad, numara, tarih ve saat.
  - 11 satır: 10 konu ve final, her birinde ✓ ya da `yapılmadı`.
  - Altta `11 / 11 tamamlandı`.

---

## 7. Sayıların kaynakları (konuşmacılar için)

| Sayı | Kaynak |
|---|---|
| 18,2 milyon saldırı, saatte ≈ 8.226, %96’sı 10 dk’dan kısa, 251 saldırı > 1 Tbps (2026 Q3) | Cloudflare DDoS Tehdit Raporu 2026 Q3 (29 Ekim 2026) |
| 31,4 Tbps rekor, 35 saniye, Aisuru/Kimwolf (Kasım 2025) | Cloudflare 2025 Q4 DDoS raporu (5 Şubat 2026) |
| GitHub 1,35 Tbps (Şubat 2018) | GitHub mühendislik blogu |
| Yükseltme katsayıları DNS 28–54, NTP ≈ 557, memcached 51.000’e kadar | CISA TA14-017A |
| Panix 1996, SYN cookies | RFC 4987 |
| Gmail ve Yahoo gönderen kuralları (Şubat 2024) | Google ve Yahoo gönderen yönergeleri |
| Kaminsky 2008, MyEtherWallet 2018 (≈ 150 bin $) | Bölüm raporu ve sunum kaynakları |
| SSL stripping 2009 | Moxie Marlinspike, Black Hat DC 2009 |
| RockYou 32 milyon (2009), Snowflake ve Midnight Blizzard (2024) | Bölüm raporu ve sunum kaynakları |
| NIST: tek faktörde en az 15 karakter | NIST SP 800-63B-4 (2025) |
| NTLM kullanımdan kaldırıldı (Haziran 2024), varsayılan kapatma planı (Ocak 2026) | Microsoft Learn ve Windows IT Pro blogu |
| Linus Tech Tips (Mart 2023), Pakistan Telekom ve YouTube (Şubat 2008) | Bölüm raporu ve sunum kaynakları |
| WannaCry 150 ülke, 200.000+ bilgisayar; MS17-010 yaması ile 59 gün | Microsoft, Europol |
| Stuxnet 4 zero-day (2010); GTIG 2024: 75 zero-day, ≈ %44 kurumsal ürün | Symantec; Google Threat Intelligence Group |
| Heartbleed 64 KB (2014), Code Red 359.000 sunucu / 14 saat (2001), %70 bellek hatası | OpenSSL; CAIDA; Microsoft ve Chromium güvenlik ekipleri |
