# V3.8 · Gerçek olaylar tek sayfa · Terimler her yerde açıklanır

İki bölüm: **A** gerçek olay adımı sadeleşir, **B** sitedeki teknik terimlerin hepsi açıklanır. İkisi de DUZELTME_LISTESI.md ile birlikte toplu düzeltmede uygulanır.

---

# A. Gerçek olaylar: her konuda tek olay, tek sayfa

## A.1. Karar

- Her konuda **yalnızca bir** gerçek olay kalır. İkinci olaylar (“Bir olay daha” kartı) **silinir**: Rekor 2025 (DoS), Gmail ve Yahoo 2024 (Spoofing), MyEtherWallet 2018 (DNS), Snowflake 2024 (Password), BGP hijacking 2008 (Hijacking), Stuxnet 2010 (Zero-Day), Code Red 2001 (Memory / Buffer). Bunlara ait mini sahneler (`bars`, `locks`, `certwarn`, `stuffing`, `bgp`, `usb`, `codered`) ve içerik alanları da kaldırılır.
- **Zaman çizelgesi sayfası silinir** (`timeline` alanları ve beat’i).
- Olay adımı **tek sayfadır**: beat yok, ileri basınca doğrudan Sen dene’ye geçilir. Sayfadaki görselin kendi kısa animasyonu kalabilir.
- DUZELTME_LISTESI.md madde 1 (BGP haritası) bu kararla **iptal**. Madde 3 (WannaCry haritası) ve madde 4 (fotoğraf künyeleri) geçerli.
- Konuşmacı notlarında ve flow.js’te olay adımının süresi değişmez (her konuda ≈ 0,5 dk); boşalan süre olay metninin anlatılmasına gider.

## A.2. Sayfa düzeni

```
┌────────────────────────────────────────────────────────────────────────────┐
│ 9 / 10 · GERÇEKTE NE OLDU?                                                 │
│ WannaCry, 12 Mayıs 2017                         ┌──────────────────────┐   │
│ 200.000+ bilgisayar                             │                      │   │
│                                                 │  görsel (SVG çizim   │   │
│ Ne oldu?                                        │  ya da fotoğraf)     │   │
│ 5–7 cümlelik anlatım …                          │                      │   │
│                                                 └──────────────────────┘   │
│ ┌ Kullanılan zayıflık ┐ ┌ İşe yarayacak önlem ┐ ┌ Bu konuyla bağı ┐         │
│ │ …                   │ │ …                   │ │ …               │         │
│ └─────────────────────┘ └─────────────────────┘ └─────────────────┘         │
│ Kaynaklar: GitHub mühendislik blogu · ESET (yeni sekmede açılır)           │
└────────────────────────────────────────────────────────────────────────────┘
```

- Sol: başlık (olay adı ve tarih), büyük sayı, **“Ne oldu?”** anlatımı. Sağ: görsel. Altta yan yana üç kutu, en altta küçük kaynak bağlantıları.
- 1280 × 720’de ve üstünde **kaydırma olmadan** sığar. Anlatım 20 px’in altına inmez; sığmazsa görsel küçülür. Telefonda alt alta dizilir (kaydırma serbest).
- Anlatımdaki terimler B bölümüne göre tıklanabilir.
- `storyMax` sınırı **7 cümle** olur (anlatım artık tek sayfanın ana metni).
- Fotoğraflı olaylarda fotoğraf görselin yerindedir; künye DUZELTME_LISTESI madde 4’teki gibi ⓘ ile verilir. **Temsilî** etiketi: Panix, Kaminsky (kök sunucu fotoğrafı olayın kendisini göstermiyor), WannaCry. Quanta ve Kanada Gelir İdaresi fotoğrafları olayın gerçek tarafları olduğu için etiketsiz.

## A.3. Olay metinleri (aynen kullanılır)

Her olayda: **başlık · büyük sayı · Ne oldu? · Kullanılan zayıflık · İşe yarayacak önlem · Bu konuyla bağı · kaynaklar**. Kaynaklar mevcut `sources` alanlarından aynen kalır (ikinci olayların kaynakları silinir).

### 1. DoS / DDoS · GitHub, 28 Şubat 2018 · `1,35 Tbps`

**Ne oldu?** Yazılımcıların kodlarını sakladığı GitHub, 28 Şubat 2018’de o güne kadar kamuya açıklanan en büyük DDoS saldırısına uğradı: saniyede 1,35 terabit trafik. Saldırganlar bunun için bir Botnet kullanmadı; internette yanlışlıkla herkese açık bırakılmış binlerce memcached sunucusundan yararlandı. Bu sunuculara, kaynak adresi GitHub’ın adresiyle sahtelenmiş küçük istekler gönderdiler. Her sunucu, aldığı istekten on binlerce kat büyük bir cevabı GitHub’a yolladı; bu yansıtma ve yükseltme saldırısıdır. GitHub yaklaşık on dakika erişilemez ya da kesintili kaldı. Trafiğini Akamai’nin trafik temizleme ağına yönlendirince saldırı birkaç dakika içinde etkisiz kaldı.

- **Kullanılan zayıflık:** İnternete açık bırakılmış memcached sunucuları ve paketlerdeki kaynak adresin doğrulanmaması.
- **İşe yarayacak önlem:** Trafik temizleme / CDN (GitHub’ı kurtaran buydu); açık sunucuları kapatmak; BCP38.
- **Bu konuyla bağı:** Sen dene’de memcached’i seçip saldırıyı başlattığında olan şeyin gerçeği. Hacim saldırısında kurtaran, saldırıdan büyük bir kapasiteye hızla geçebilmektir.

### 2. SYN Flood · Panix, Eylül 1996 · `Günlerce kesinti`

**Ne oldu?** Panix, New York’un ilk internet servis sağlayıcılarından biriydi. 6 Eylül 1996’da sunucularına sürekli SYN paketleri gelmeye başladı. Paketlerin kaynak adresleri rastgele ve sahteydi; bu yüzden sunucunun gönderdiği SYN-ACK’lere hiç cevap gelmedi ve her yarım bağlantı Backlog’da yer tuttu. Kuyruk dolunca gerçek müşteriler bağlanamadı ve Panix günlerce düzgün hizmet veremedi. Adresler her pakette değiştiği için saldırıyı adrese göre engellemek de mümkün olmadı. Saldırının kodu birkaç hafta önce hacker dergilerinde yayımlanmıştı; Panix, böyle bir saldırıya uğradığını kamuya açıklayan ilk kurum oldu. Olaydan sonra işletim sistemlerine SYN cookies gibi önlemler eklendi.

- **Kullanılan zayıflık:** TCP’nin, bağlantı tamamlanmadan (ACK gelmeden) sunucuda yer ayırması ve sahte kaynak adres.
- **İşe yarayacak önlem:** SYN cookies; ISP’lerde sahte kaynak adres filtresi (BCP38).
- **Bu konuyla bağı:** Sen dene’de Backlog’un dolup “Bağlanamadı” yazmasının 1996’daki gerçeği. Protokoldeki tek bir varsayım bütün bir şirketi günlerce durdurabilir.

### 3. Spoofing · Sahte tedarikçi e-postaları, 2013–2015 · `100 milyon $+`

**Ne oldu?** Google ve Facebook, sunucu donanımlarının bir kısmını Tayvanlı Quanta Computer’dan alıyordu. Litvanyalı Evaldas Rimasauskas, Letonya’da aynı adı taşıyan bir şirket kurup onun adına banka hesapları açtı. Sonra iki şirketin muhasebe çalışanlarına, Quanta’dan geliyormuş gibi görünen e-postalar gönderdi; e-postalarda gerçek siparişlere benzeyen sahte faturalar ve sözleşmeler vardı. Çalışanlar faturaları ödedi ve 2013–2015 arasında 100 milyon dolardan fazla para saldırganın hesaplarına aktarıldı. Rimasauskas 2017’de yakalandı, 2019’da suçunu kabul etti ve 5 yıl hapis cezası aldı.

- **Kullanılan zayıflık:** E-postadaki gönderen adına ve görünüşe güvenmek; ödeme talimatının başka bir kanaldan doğrulanmaması.
- **İşe yarayacak önlem:** SPF, DKIM ve DMARC (birebir taklit edilen alan adını yakalar); benzer alan adlarına karşı ödeme talimatını telefonla doğrulamak.
- **Bu konuyla bağı:** Sen dene’de bütün kontroller açıkken bile gelen kutusunda kalan benzer alan adlı e-postaların gerçeği. Teknik kontroller sahte göndericinin çoğunu yakalar; para isteyen her e-posta yine de başka bir kanaldan doğrulanmalı.

### 4. DNS · Kaminsky DNS açığı, 2008 · `8 Temmuz 2008`

**Ne oldu?** 2008’in başında güvenlik araştırmacısı Dan Kaminsky, DNS’te çok tehlikeli bir zayıflık buldu. O güne kadar bir saldırganın bir alan adı için önbellek zehirlemede tek bir şansı vardı: başaramazsa TTL dolana kadar yeniden deneyemiyordu. Kaminsky, saldırganın var olmayan alt alan adlarını (a1.banka.com, a2.banka.com …) sorgulatarak her seferinde yeni bir tahmin yarışı başlatabildiğini ve 16 bitlik TXID’yi birkaç saniyede tutturabildiğini gösterdi. Başarılı olursa bütün banka.com alan adını sahte sunucuya yönlendirebiliyordu. Kaminsky açığı aylarca gizli tuttu; Microsoft, Cisco, ISC ve diğer üreticiler 8 Temmuz 2008’de aynı gün yama yayımladı. Yama, DNS sorularının kaynak portunu rastgele yaparak tahmin edilecek sayıyı 65.536’dan yaklaşık 4,3 milyara çıkardı.

- **Kullanılan zayıflık:** DNS cevabının yalnızca 16 bitlik TXID ile eşleştirilmesi.
- **İşe yarayacak önlem:** Rastgele kaynak port (yamanın kendisi); kesin çözüm DNSSEC.
- **Bu konuyla bağı:** Sen dene’deki tahmin yarışının ve “Rastgele kaynak port” anahtarının gerçeği. Protokol açığında tek bir üreticinin yaması yetmez; bütün üreticiler birlikte davranmalıdır.

### 5. ARP Poisoning · SSL stripping, 2009 · `Şubat 2009`

**Ne oldu?** Şubat 2009’da güvenlik araştırmacısı Moxie Marlinspike, Black Hat konferansında sslstrip adlı aracını tanıttı. O yıllarda kullanıcılar sitelere çoğunlukla http:// ile giriyor, site de onları HTTPS’e yönlendiriyordu. Aynı yerel ağdaki bir saldırgan, ARP Poisoning ile kurbanla Router arasına giriyor ve bu yönlendirmeyi yakalıyordu: siteyle kendisi HTTPS konuşurken kurbanla şifresiz http:// konuşmaya devam ediyordu. Kurban yalnızca adres çubuğundaki kilit simgesinin eksikliğini fark edebilirdi; Marlinspike, gerçek bir ağda kısa sürede çok sayıda parolayı bu yolla yakaladığını anlattı. Bu gösteri, tarayıcıya bir siteyi hiçbir zaman http:// ile açmamasını söyleyen HSTS kuralının geliştirilmesini hızlandırdı; HSTS 2012’de standart oldu.

- **Kullanılan zayıflık:** ARP cevaplarının doğrulanmaması (araya girme) ve ilk bağlantının şifresiz olması.
- **İşe yarayacak önlem:** DAI (araya girmeyi keser), HSTS (şifresiz bağlantıyı imkânsız kılar).
- **Bu konuyla bağı:** Sen dene’de HTTPS kapalıyken parolanın saldırganın ekranına düşmesinin gerçeği. HTTPS’in olması yetmez; tarayıcının ona her zaman zorlanması gerekir.

### 6. Password · RockYou, Aralık 2009 · `32 milyon parola`

**Ne oldu?** RockYou, Facebook ve MySpace için oyun ve uygulamalar geliştiren bir şirketti. Aralık 2009’da bir saldırgan, sitedeki bir SQL injection açığıyla veritabanına girdi. Veritabanında 32 milyondan fazla kullanıcının parolası düz metin olarak, yani hiçbir Hash olmadan saklanıyordu; saldırganın kırması gereken bir şey yoktu. Parolalar internete yayıldı ve ilk kez milyonlarca gerçek parola birlikte incelenebildi. En yaygın parola 290.731 kişinin kullandığı 123456’ydı; onu 12345 ve 123456789 izliyordu ve parolaların yaklaşık yarısı isim, basit kelime ya da kolay sayı dizileriydi. Bu liste bugün hâlâ “rockyou.txt” adıyla sözlük saldırılarında ilk denenen listedir.

- **Kullanılan zayıflık:** Parolaların düz metin saklanması; kısa, yaygın ve tekrar kullanılan parolalar.
- **İşe yarayacak önlem:** Salt + bcrypt ya da Argon2id ile saklamak; kullanıcı için uzun ve tekrar kullanılmayan parola ve Multi-Factor Authentication.
- **Bu konuyla bağı:** Sen dene’de “Düz metin” seçildiğinde bütün parolaların hemen görünmesinin ve 123456’nın her yöntemde ilk kırılmasının gerçeği.

### 7. Replay · Microsoft NTLM’den vazgeçiyor, 2024 · `30+ yıl`

**Ne oldu?** NTLM, Windows NT ile 1993’te gelen bir kimlik doğrulama protokolüdür. Kullanıcı girişte parolasını göndermez; sunucunun gönderdiği rastgele bir soruyu parolasının Hash’iyle (NT Hash) işleyip cevap olarak yollar. Sorun şu: bu cevabı üretmek için parolaya değil, yalnızca Hash’e ihtiyaç vardır. Bir bilgisayardan Hash’i çalan saldırgan, parolayı hiç bilmeden ağdaki başka bilgisayarlara girebilir (pass-the-hash); ağda yakaladığı bir giriş mesajını başka bir sunucuya aktarıp kurbanın yerine giriş yapabilir (relay). Windows 2000’den beri varsayılan protokol Kerberos olsa da NTLM eski sistemler için yedek olarak açık kaldı ve saldırganlar yıllarca bu yolu kullandı. Microsoft Haziran 2024’te NTLM’i kullanımdan kaldırılan özellikler listesine aldı ve sonraki Windows sürümlerinde varsayılan olarak kapatmayı planlıyor.

- **Kullanılan zayıflık:** Hash’e dayanan ve kimin gönderdiğini doğrulamayan giriş mesajı.
- **İşe yarayacak önlem:** Kerberos (NTLM kapalı), nonce ve zaman damgası, Credential Guard.
- **Bu konuyla bağı:** Sen dene’de “Çalınan Hash ile gir” düğmesinin ve Kerberos anahtarının gerçeği. Eski protokoller yıllarca yedek olarak kalır; saldırganlar en zayıf yolu seçer.

### 8. Hijacking · Linus Tech Tips, 23 Mart 2023 · `15 milyon abone`

**Ne oldu?** Linus Tech Tips, 15 milyondan fazla abonesi olan bir teknoloji YouTube kanalıdır. 23 Mart 2023’te ekipten bir çalışan, sponsorluk teklifi gibi görünen bir e-posta aldı ve ekteki “PDF” dosyasını açtı. Dosya aslında bir zararlı yazılımdı; çalışanın tarayıcısındaki oturum Cookie’lerini kopyalayıp saldırganlara gönderdi. Saldırganlar bu Cookie’leri kendi tarayıcılarına koyunca YouTube onları zaten giriş yapmış çalışan sandı: parola sorulmadı, Multi-Factor Authentication devreye girmedi. Kanalın adını ve görünümünü değiştirdiler, videoları gizlediler ve sahte kripto para yayınları açtılar. Kanal ertesi gün geri alındı; Linus, olayın nasıl olduğunu anlatan bir video yayımladı.

- **Kullanılan zayıflık:** Oturum Cookie’sinin, kim gösterirse ona erişim veren bir taşıyıcı belirteç olması; girişten sonra kimliğin yeniden sorulmaması.
- **İşe yarayacak önlem:** Ek dosyaları açmadan doğrulamak, EDR, kısa oturum süresi, önemli işlemlerde yeniden doğrulama.
- **Bu konuyla bağı:** Sen dene’de “Çalınan Cookie’yi kullan” düğmesinin gerçeği. Multi-Factor Authentication girişi korur; giriş yapılmış oturumu korumaz.

### 9. Zero-Day · WannaCry, 12 Mayıs 2017 · `200.000+ bilgisayar`

**Ne oldu?** 12 Mayıs 2017’de WannaCry adlı fidye yazılımı birkaç saat içinde dünyaya yayıldı; 100’den fazla ülkede 200.000’den fazla bilgisayarın dosyalarını şifreleyip açmak için Bitcoin istedi. WannaCry bir solucandı: kullanıcının bir şey yapmasını beklemeden, Windows’un dosya paylaşım protokolü SMB’deki bir açıkla ağdaki diğer bilgisayarlara kendiliğinden geçiyordu. Bu açığı kullanan exploit (EternalBlue), ABD Ulusal Güvenlik Ajansı’ndan (NSA) sızdırıldığı bildirilen araçlardan biriydi; yani açık bir süre zero-day olarak gizli tutulmuştu. Microsoft yamayı 14 Mart’ta yayımladı, exploit bir ay sonra internete sızdırıldı ve WannaCry yamayı yüklememiş bilgisayarları vurdu. İngiltere’de NHS’e bağlı en az 81 kurum etkilendi, yaklaşık 19.000 randevu ve ameliyat iptal edildi. Aynı gün bir araştırmacı, zararlı yazılımın içinde bir “kill switch” alan adı buldu; o alan adını satın alıp çalıştırınca yayılma durdu.

- **Kullanılan zayıflık:** Önce gizli tutulan bir açık (zero-day), sonra yaması çıkmış ama yüklenmemiş bir açık (n-day).
- **İşe yarayacak önlem:** Hızlı yama; ağ bölümleme ve SMB’nin internete kapatılması; EDR; desteklenmeyen sistemlerden (Windows XP) çıkmak.
- **Bu konuyla bağı:** Sen dene’deki gün 159 solucanının gerçeği: yama ile solucan arasında gerçekte de 59 gün vardı.

### 10. Memory / Buffer · Heartbleed, Nisan 2014 · `İstek başına 64 KB`

**Ne oldu?** Nisan 2014’te, web sitelerinin çoğunun HTTPS için kullandığı OpenSSL kütüphanesinde Heartbleed adlı bir açık duyuruldu. OpenSSL’in “heartbeat” özelliğinde istemci, bağlantının açık olduğunu sınamak için “sana 4 baytlık bir mesaj gönderiyorum, aynısını geri yolla” der. Sunucu, istemcinin söylediği uzunluğu kontrol etmiyordu: istemci “64 KB gönderiyorum” deyip yalnızca 4 bayt gönderirse sunucu, mesajın yanındaki belleği de okuyup 64 KB’lık bir cevap yolluyordu. Bu bellekte başka kullanıcıların parolaları, oturum Cookie’leri, hatta sunucunun özel anahtarı olabiliyordu; saldırgan istediği kadar tekrar deneyebiliyor ve çoğu zaman hiç iz kalmıyordu. Duyurulduğunda güvenli web sitelerinin yaklaşık %17’si etkileniyordu. Kanada Gelir İdaresi’nden yaklaşık 900 vatandaşın kimlik numarası çalındı ve kurum vergi beyan sistemini günlerce kapattı.

- **Kullanılan zayıflık:** İstemcinin bildirdiği uzunluğun doğrulanmaması (okuma taşması).
- **İşe yarayacak önlem:** Sınır kontrolü, bellek güvenli dil, hızlı yama ve sertifikaların yenilenmesi.
- **Bu konuyla bağı:** Buffer overflow’da ayrılan alanın dışına yazılır, Heartbleed’de dışından okunur; ikisinin sebebi aynıdır: uzunluğun kontrol edilmemesi. Sen dene’deki “Güvenli kopyalama” bu kontrolü ekler.

## A.4. Kabul ölçütleri

- Her konunun olay adımı tek sayfa; ileri basınca Sen dene açılır. Zaman çizelgesi ve “Bir olay daha” hiçbir yerde yok.
- Bütün olay sayfaları 1280 × 720, 1920 × 1080’de kaydırmasız; 390 px telefonda taşmasız (`npm run smoke`).
- `npm run test:links` yalnızca kalan kaynakları dener; `test:photos` fotoğrafların ⓘ künyesini bulur.
- Adım sayısı değişmez (85); konu haritası aynı.

---

# B. Terimler: her terim tıklanabilir, her konu terimlerini baştan tanıtır

## B.1. Teşhis (ölçüldü)

Bütün içerik dosyaları tarandı (4.152 metin):

- `glossary.js`’te 50 terim var ama **yalnızca 10’u** metinde tıklanabilir (`term()` ile sarılmış): botnet, backlog, arp, resolver, txid, hash, pth, cookie, nday, stack. **Kalan 40 terim hiçbir yerde tıklanabilir değil**: NTLM, exploit, zero-day, DNSSEC, DAI, HSTS, Salt, bcrypt, nonce, canary, ASLR, EDR, XSS, Multi-Factor Authentication …
- Metinde geçen ama sözlükte **hiç olmayan** terimler var: NT Hash, Kerberos (ayrı), MD5, SHA-256, SMB, memcached, NTP, CDN, ISN, SMTP, DHCP, VPN, CSRF, CVE, CVSS, EIP/EBP, OpenSSL, SQL injection, yama, solucan, fidye yazılımı, kill switch, önbellek, alan adı, sertifika, özel anahtar, zaman damgası, oturum, betik, ağ bölümleme, katmanlı savunma, yansıtma, yükseltme …
- Tıklanabilir terimlerin görünümü fark edilmiyor; öğrenci bir kelimeye basınca açıklama çıkacağını bilmiyor.

## B.2. Yapılacaklar

1. **Otomatik bağlama.** Elle `term()` sarmak yerine, adımlar çizilirken metne bir terim bağlayıcı uygulanır (`ui/autoterms.js`):
   - Her terimin `match` listesi vardır (ad, eş adlar ve Türkçe ekli hâller: `Hash’i`, `Cookie’yi`, `NTLM’de` gibi; ek kesme işaretinden sonra gelir).
   - **Her adımda her terimin ilk geçtiği yer** tıklanabilir olur; aynı adımdaki sonraki geçişler düz yazıdır.
   - Uygulandığı yerler: Nedir? metni ve kutuları, kavram ve saldırı/önlem anlatım satırları, olay sayfası, Sen dene görev metinleri ve ⓘ kartları, bölüm özetleri, kapanış tablosu.
   - Uygulanmadığı yerler: başlıklar (h1/h2), düğme ve kontrol etiketleri, bağlantılar, mono yazılmış değerler (Hash dizileri, adresler, kod), “Ne oldu?” günlüğü, kartlar.
   - Var olan `term()` çağrıları kaldırılabilir ya da kalır; bağlayıcı zaten sarılmış terimi atlar.
2. **Görünüm.** Terim: ince **noktalı alt çizgi** (vurgu renginde), üzerine gelince imleç `help`, odakta halka. Bir konunun ilk açılışında bir kez küçük ipucu: `Altı noktalı kelimelere tıkla: anlamı açılır.` (bir kez gösterilir, `prefs.termTip`).
3. **Terim kartı.** Kartta: **Ad** · (varsa) *Türkçesi* · 1–2 cümle açıklama. Kart en çok 320 px genişlik, ekrandan taşmaz, Esc ve dışarı tıklama kapatır (mevcut davranış).
4. **Konunun terimleri, anlatımın başında.** Her konunun **Nedir?** adımına `Bu konuda geçen terimler` kutusu eklenir: B.4’teki listedeki 5–7 terim, her biri adı ve kısa açıklamasıyla (açıklama satırı = sözlükteki `short` alanı). Kutu, tanım ve “Hedef / Sonuç / Kullandığı zayıflık / Yöntemler” kutularının altında, iki sütunlu küçük bir liste olarak durur; sığmazsa ayrı bir beat olur (`Nedir? · Terimler`). Konuşmacı notunun sonuna: `Konuya geçmeden bu terimlere kısaca bakalım: …` cümlesi ve terim adları eklenir.
5. **Anlatımda ilk geçiş.** Kavram ve saldırı anlatımında bir İngilizce terim ya da kısaltma ilk kez geçtiğinde, cümleye sözlükteki `short` açıklama parantez içinde eklenir; örnek: `NTLM’de (eski Windows giriş protokolü) cevap Hash’ten hesaplanır.` Bu, içerik dosyalarında elle yapılır; hangi terimin ilk nerede geçtiğini `check:glossary` raporlar.
6. **Terimler sözlüğü sayfası.** Konu haritasında (Esc) en altta `Terimler sözlüğü` düğmesi; açılan pencerede bütün terimler alfabetik, üstte arama kutusu ve konu süzgeci (10.1 / 10.2 / 10.3). Her terimin yanında hangi konularda geçtiği küçük etiketlerle yazar; etikete basınca o konunun Nedir? adımına gidilir.
7. **Denetim.** Yeni betik `npm run check:glossary`:
   - Bütün metinlerde büyük harfli kısaltmaları (2+ büyük harf), İngilizce teknik kelimeleri ve sözlükteki terimlerin eşleşmelerini bulur.
   - Sözlükte olmayan bir kısaltma ya da terim varsa ve izin listesinde değilse **hata** verir. İzin listesi: özel adlar ve kurumlar (GitHub, Panix, Quanta, RockYou, WannaCry, NHS, NAO, NSA, Akamai, Microsoft, Google, Facebook, YouTube, Linus Tech Tips, Black Hat, Kanada Gelir İdaresi …), birimler (KB, sn), URL ve dosya adları, ders kodu (BT3051).
   - Her konu için “Nedir? kutusunda olan / olmayan” terimleri ve her terimin anlatımda ilk geçtiği adımı listeler.

## B.3. Sözlük (`content/glossary.js` yeni hâli)

Alanlar: `name` (ekranda), `tr` (Türkçesi, varsa), `short` (2–5 kelimelik açıklama: kutularda ve parantezlerde), `def` (kartta 1–2 cümle), `match` (eşleşmeler; Fable türetir). Mevcut kimlikler korunur; birleşik terimler ayrılır (ör. `ntlm` → `ntlm` + `kerberos` + `nthash`).

| id | Ad | Türkçesi | short | def |
|---|---|---|---|---|
| dos | DoS / DDoS | Hizmet engelleme / dağıtık hizmet engelleme | hizmeti çalışamaz hâle getirme | Bir sunucuyu ya da ağı, gerçek kullanıcılara hizmet veremeyecek kadar meşgul etme saldırısı. DDoS’ta saldırı aynı anda binlerce cihazdan gelir. |
| botnet | Botnet | | ele geçirilmiş cihazlar ağı | Zararlı yazılımla ele geçirilmiş ve tek bir merkezden yönetilen bilgisayar, kamera, modem gibi cihazların oluşturduğu ağ. |
| reflection | Yansıtma | Reflection | cevabı kurbana yönlendirme | Saldırganın, kaynak adresi kurbanın adresi olan istekler gönderip sunucuların cevaplarının kurbana gitmesini sağlaması. Saldırgan böylece gizlenir. |
| amplification | Yükseltme | Amplification | saldırı trafiğini büyütme | Küçük bir isteğe çok büyük cevap veren sunucuları kullanarak saldırganın gönderdiğinden kat kat fazla trafiği kurbana yollatmak. |
| memcached | memcached | | açık kalınca yükseltici olan önbellek sunucusu | Sitelerin sık kullanılan verileri bellekte tuttuğu bir önbellek sunucusu. İnternete açık bırakılınca küçük bir isteğe 51.000 kata kadar büyük cevap verebiliyordu. |
| ntp | NTP | Ağ zaman protokolü | saat eşitleme protokolü | Bilgisayarların saatini internet üzerinden eşitleyen protokol. Bazı eski komutları yükseltme saldırılarında kullanılır. |
| bandwidth | Tbps / Gbps | Saniyede terabit / gigabit | trafik hızı birimi | Ağdan saniyede geçen veri miktarı. 1 Tbps = 1.000 Gbps; bir ev bağlantısı genellikle 0,1 Gbps civarındadır. |
| cdn | CDN | İçerik dağıtım ağı | dünyaya yayılmış dev sunucu ağı | Bir sitenin içeriğini dünyanın her yerindeki sunuculardan dağıtan ağ. Kapasitesi çok büyük olduğu için DDoS trafiğini emip süzebilir. |
| scrubbing | Trafik temizleme | Scrubbing | saldırı paketlerini ayıklama | Saldırı altındaki sitenin trafiğini önce büyük bir ağa yönlendirip saldırı paketlerini atma, temiz trafiği siteye iletme. |
| bcp38 | BCP38 | | ISP’de sahte adres filtresi | İnternet servis sağlayıcısının, kendi ağından çıkan ama kaynak adresi o ağa ait olmayan (sahte) paketleri düşürmesi. |
| isp | ISP | İnternet servis sağlayıcısı | internet veren şirket | Eve ya da kuruma internet bağlantısı veren şirket. |
| packet | Paket | | ağdaki veri parçası | Ağda gönderilen verinin küçük bir parçası. Başında kaynak adres, hedef adres ve port gibi bilgiler taşır. |
| protocol | Protokol | | haberleşme kuralları | Cihazların birbiriyle nasıl haberleşeceğini belirleyen kurallar dizisi (ör. TCP, DNS, ARP). |
| ip | IP adresi | | cihazın internetteki adresi | Bir cihazın ağdaki adresi (ör. 192.0.2.21). Paketler bu adrese göre yönlendirilir. |
| port | Port | | programın kapı numarası | Bir bilgisayarda gelen verinin hangi programa gideceğini belirten numara (ör. web için 443, DNS için 53). |
| tcpudp | TCP / UDP | | iki taşıma protokolü | TCP önce bağlantı kurar ve verinin eksiksiz ulaştığını denetler; UDP bağlantı kurmadan gönderir, daha hızlıdır ama sahte adresle kötüye kullanılması kolaydır. |
| synack | SYN / SYN-ACK / ACK | Üçlü el sıkışma | TCP’nin üç bağlantı mesajı | TCP bağlantısı üç mesajla kurulur: istemci SYN gönderir, sunucu SYN-ACK ile cevap verir, istemci ACK ile onaylar. |
| backlog | Backlog | Bağlantı kuyruğu | yarım bağlantı kuyruğu | Sunucunun, ACK’si henüz gelmemiş yarım bağlantıları beklettiği sınırlı kuyruk. Dolunca yeni bağlantı kabul edilmez. |
| isn | ISN | Başlangıç sıra numarası | TCP’nin başlangıç numarası | TCP bağlantısındaki baytları saymaya başlanan rastgele numara. SYN cookies, bağlantı bilgisini bu numaranın içine yazar. |
| syncookies | SYN cookies | | yer ayırmadan bağlantı kurma | Sunucunun SYN için kuyrukta yer ayırmadığı, bağlantı bilgisini SYN-ACK’in ISN’ine kodlayıp ACK gelince doğruladığı yöntem. |
| spoofing | Spoofing | Sahteleme | kaynak bilgisini sahteleme | Paketteki kaynak adresi, e-postadaki göndereni ya da başka bir kimlik bilgisini başkasınınmış gibi göstermek. |
| domain | Alan adı | Domain | sitenin okunabilir adı | Bir sitenin ya da e-posta sunucusunun insanların okuyabildiği adı (ör. ornek-uni.com). DNS bu adı IP adresine çevirir. |
| smtp | SMTP | | e-posta taşıma protokolü | E-postayı sunucudan sunucuya taşıyan protokol. Kendi başına gönderen adresini doğrulamaz. |
| phishing | Phishing | Oltalama | sahte e-posta ya da site | Parola, para ya da bilgi aldırmak için gerçek bir kurummuş gibi hazırlanmış sahte e-posta, mesaj ya da site. |
| spf | SPF / DKIM / DMARC | | e-posta kimlik denetimleri | SPF hangi sunucuların o alan adı adına e-posta gönderebileceğini, DKIM e-postanın alan adı anahtarıyla imzalandığını denetler; DMARC bu ikisi başarısız olursa e-postaya ne yapılacağını (reddet, karantinaya al) söyler. |
| dns | DNS | Alan adı sistemi | adı adrese çeviren sistem | Alan adını (ornek.com) cihazların kullandığı IP adresine çeviren sistem; internetin “adres defteri”dir. |
| resolver | DNS Resolver | Çözümleyici | adresi bulan DNS sunucusu | Kullanıcının sorduğu alan adının IP adresini bulan ve cevabı önbellekte tutan sunucu (genellikle ISP’nin ya da kurumun). |
| cache | Önbellek | Cache | cevabın geçici kaydı | Bir cevabın tekrar sorulmasın diye bir süre saklandığı yer. DNS önbelleği bir alan adının IP adresini TTL süresince tutar. |
| poisoning | Önbellek zehirleme | Cache poisoning | önbelleğe sahte kayıt sokma | DNS Resolver’ın önbelleğine sahte bir IP adresi yerleştirmek. O kayda bakan herkes, doğru adı yazsa bile sahte siteye gider. |
| ttl | TTL | Yaşam süresi | önbellekte kalma süresi | Bir kaydın önbellekte ne kadar süre tutulacağı. Süre dolunca cevap yeniden sorulur. |
| txid | TXID | İşlem kimliği | DNS soru numarası | DNS sorusunu cevabıyla eşleştiren 16 bitlik sayı (65.536 olasılık). Saldırgan sahte cevapta bunu tahmin etmek zorundadır. |
| dnssec | DNSSEC | | imzalı DNS cevapları | DNS cevaplarının alan adı sahibinin anahtarıyla imzalanması. Resolver imzayı doğrular; sahte cevap imzasız olduğu için reddedilir. |
| doh | DoH / DoT | DNS over HTTPS / TLS | şifreli DNS | DNS sorularını yolda şifreleyen yöntemler. Dinlemeyi engeller ama cevabın doğru olduğunu DNSSEC gibi kanıtlamaz. |
| cert | Sertifika | | sitenin kimlik belgesi | Bir sitenin gerçekten o alan adına ait olduğunu güvenilir bir kurumun imzasıyla gösteren dosya. Tarayıcı HTTPS’te bunu denetler; uyarı çıkıyorsa site sahte olabilir. |
| privkey | Özel anahtar | Private key | sitenin gizli anahtarı | Sertifika sahibinin gizli tuttuğu anahtar. Çalınırsa saldırgan o siteymiş gibi davranabilir. |
| mac | MAC adresi | | ağ kartının fiziksel adresi | Ağ kartının yerel ağdaki fiziksel adresi (ör. aa-bb-cc-11-22-33). Switch trafiği bu adrese göre iletir. |
| arp | ARP | Adres çözümleme protokolü | IP’yi MAC’e çeviren protokol | Yerel ağda “Bu IP adresi kimin?” sorusunu sorup cevaptaki MAC adresini kaydeden protokol. Cevabı kimin verdiğini doğrulamaz. |
| router | Router | Yönlendirici | ağları bağlayan cihaz | Ağları birbirine bağlayan ve paketleri hedefe doğru yönlendiren cihaz; ev ağında internete çıkış kapısıdır. |
| switch | Switch | Anahtar | yerel ağ dağıtıcısı | Yerel ağdaki cihazları birbirine bağlayan ve trafiği MAC adresine göre doğru bağlantı noktasına ileten cihaz. |
| dhcp | DHCP | | otomatik IP veren protokol | Ağa bağlanan cihaza otomatik olarak IP adresi veren protokol. DAI, ARP cevaplarını DHCP’nin verdiği adreslerle karşılaştırır. |
| mitm | Man-in-the-Middle | Ortadaki adam | araya giren saldırgan | Saldırganın iki taraf arasına girip trafiği görmesi ya da değiştirmesi. Taraflar birbiriyle konuştuğunu sanır. |
| dai | DAI | Dynamic ARP Inspection | Switch’te ARP denetimi | Switch’in her ARP cevabını bilinen IP–MAC eşleşmeleriyle karşılaştırıp sahte olanları düşürmesi. |
| https | HTTPS / TLS | | şifreli web bağlantısı | Web trafiğini şifreleyen ve sitenin kimliğini sertifikayla doğrulayan protokol. TLS’in eski adı SSL’dir. |
| hsts | HSTS | | yalnızca HTTPS kuralı | Sitenin tarayıcıya “beni bundan sonra yalnızca HTTPS ile aç” demesi. Böylece şifresiz ilk bağlantı ve SSL stripping önlenir. |
| sslstrip | SSL stripping | | HTTPS’e geçişi engelleme | Araya giren saldırganın, kullanıcının HTTPS’e yönlendirilmesini yakalayıp bağlantıyı şifresiz http:// olarak tutması. |
| vpn | VPN | Sanal özel ağ | şifreli tünel | Cihazın bütün trafiğini şifreli bir tünelle güvenilir bir sunucuya taşıyan bağlantı. Açık Wi-Fi’da araya girmeyi etkisiz bırakır. |
| hash | Hash | Özet | tek yönlü parmak izi | Bir veriden sabit uzunlukta bir “parmak izi” üreten tek yönlü fonksiyon. Aynı parola hep aynı Hash’i verir ama Hash’ten parolaya geri gidilemez; ancak tahmin edilip karşılaştırılabilir. |
| plaintext | Düz metin | Plaintext | şifresiz, olduğu gibi | Şifrelenmemiş ya da Hash’lenmemiş, olduğu gibi okunabilen veri. |
| md5 | MD5 | | eski ve çok hızlı Hash | Eski ve çok hızlı bir Hash algoritması. Hızlı olduğu için parola saklamaya uygun değildir: ekran kartıyla saniyede milyarlarca tahmin denenebilir. |
| sha256 | SHA-256 | | güvenli ama hızlı Hash | Güvenli ama hızlı bir Hash algoritması. Dosya doğrulamada iyidir; parola saklamada tek başına yetmez. |
| salt | Salt | Tuz | kullanıcıya özel rastgele ek | Hash’lenmeden önce parolaya eklenen, her kullanıcıya özel rastgele değer. Aynı parolayı kullanan iki kişinin Hash’i farklı olur ve hazır tablolar işe yaramaz. |
| bcrypt | bcrypt / Argon2id | | kasıtlı yavaş parola Hash’i | Parola saklamak için tasarlanmış, kasıtlı olarak yavaş çalışan Hash algoritmaları. Saldırganın tahmin hızını milyonlarca kat düşürür. |
| gpu | Ekran kartı | GPU | paralel çalışan işlemci | Çok sayıda basit işlemi aynı anda yapabilen işlemci. Hash tahminlerini normal işlemciden çok daha hızlı dener. |
| bruteforce | Brute force | Kaba kuvvet | bütün olasılıkları denemek | Bütün olası parolaları sırayla denemek. Kısa parolada hızlı, uzun parolada imkânsıza yakındır. |
| dictionary | Dictionary attack | Sözlük saldırısı | sızmış listeleri denemek | Sızmış ve yaygın parola listelerindeki kelimeleri sırayla denemek. 123456 gibi parolalar ilk saniyede bulunur. |
| spraying | Password spraying | | çok hesapta yaygın parola | Çok sayıda hesapta birkaç yaygın parolayı denemek; hesap kilitlenmesine takılmamak için her hesapta az deneme yapılır. |
| stuffing | Credential stuffing | | sızan parolayı başka sitede denemek | Bir siteden sızan kullanıcı adı ve parola çiftlerini başka sitelerde denemek. Aynı parolayı birden çok yerde kullananlar etkilenir. |
| mfa | Multi-Factor Authentication | Çok faktörlü kimlik doğrulama | paroladan sonra ikinci doğrulama | Paroladan sonra ikinci bir kanıt (telefona gelen kod, uygulama onayı, güvenlik anahtarı) isteyen giriş. Parola bilinse bile giriş yapılamaz. |
| sqli | SQL injection | | veritabanına komut sokma | Bir web sitesinin form alanına veritabanı komutu yazıp sitenin bu komutu çalıştırmasını sağlamak. Saldırgan bütün tabloyu okuyabilir. |
| replay | Replay | Tekrar saldırısı | kaydedilen mesajı yeniden göndermek | Daha önce yakalanmış geçerli bir mesajı (ör. giriş mesajını) sonradan aynen tekrar göndererek kabul ettirmek. |
| relay | Relay | Aktarma saldırısı | mesajı o anda başkasına iletmek | Saldırganın kurbanın giriş mesajını o anda başka bir sunucuya iletip kurbanın yerine giriş yapması. |
| nonce | Nonce | | bir kez kullanılan sayı | Sunucunun her girişte ürettiği ve yalnızca bir kez kabul ettiği rastgele sayı. Eski mesaj eski nonce’u taşıdığı için reddedilir. |
| timestamp | Zaman damgası | Timestamp | mesajın üretildiği an | Mesajın ne zaman üretildiğini gösteren bilgi. Belli bir süreden (ör. 30 sn) eski mesajlar reddedilir. |
| ntlm | NTLM | | eski Windows giriş protokolü | Windows’un 1993’ten kalma kimlik doğrulama protokolü. Giriş cevabını parolanın Hash’inden ürettiği için Hash’i çalan, parolayı bilmeden girebilir. |
| kerberos | Kerberos | | bugünkü Windows giriş protokolü | Windows ağlarında bugün varsayılan kimlik doğrulama protokolü. Girişte süreli “bilet”ler verir ve zaman damgasıyla tekrar saldırısını önler. |
| nthash | NT Hash | | Windows’un parola Hash’i | Windows’un kullanıcı parolasından üretip sakladığı Hash. NTLM’de parolanın yerine geçtiği için parola kadar değerlidir. |
| pth | Pass-the-hash | | Hash’le giriş yapmak | Bir bilgisayardan çalınan NT Hash’i, parolayı bilmeden başka bilgisayarlarda giriş için kullanmak. |
| credguard | Credential Guard | | Hash’leri yalıtan Windows özelliği | Windows’ta parola Hash’lerini sistemin geri kalanından yalıtılmış bir bölmede saklayan özellik; Hash çalmayı zorlaştırır. |
| laps | LAPS | | her bilgisayara ayrı yönetici parolası | Windows’ta her bilgisayarın yerel yönetici parolasını farklı ve rastgele yapan araç; bir bilgisayardan çalınan Hash diğerlerinde işe yaramaz. |
| session | Oturum | Session | giriş yapılmış durum | Giriş yaptıktan sonra sitenin seni tanımaya devam ettiği süre. Genellikle bir oturum Cookie’siyle sürdürülür. |
| cookie | Cookie | Çerez | sitenin tarayıcıya verdiği küçük veri | Sitenin tarayıcıda sakladığı küçük veri. Oturum Cookie’si giriş yaptığını kanıtlar; her istekte siteye geri gönderilir. |
| bearer | Taşıyıcı belirteç | Bearer token | kim gösterirse ona açılan anahtar | Sahibini ayrıca denetlemeden, kim gösterirse ona erişim veren dijital anahtar. Oturum Cookie’si böyledir. |
| hijacking | Session hijacking | Oturum ele geçirme | oturum Cookie’sini çalıp kullanmak | Oturum Cookie’sini çalıp parola gerekmeden kullanıcının oturumuna girmek. |
| script | Betik | Script (JavaScript) | sayfada çalışan küçük program | Web sayfasında tarayıcının çalıştırdığı küçük program; çoğunlukla JavaScript ile yazılır. |
| xss | XSS | Siteler arası betik çalıştırma | sayfaya saldırgan betiği sokmak | Sitedeki bir açık yüzünden sayfaya saldırganın betiğinin girmesi. Betik, sayfayı açan herkesin tarayıcısında çalışır ve Cookie’leri okuyabilir. |
| csrf | CSRF | Siteler arası istek sahteciliği | kullanıcı adına istenmeyen istek | Kullanıcı başka bir sitedeyken, onun tarayıcısının oturum açık olan siteye kullanıcının istemediği bir istek göndermesinin sağlanması. |
| cookieflags | HttpOnly / Secure / SameSite | | Cookie’yi koruyan üç işaret | HttpOnly Cookie’yi betiklerden gizler, Secure yalnızca HTTPS ile gönderir, SameSite başka sitelerden gelen isteklerle gönderilmesini engeller. |
| malware | Zararlı yazılım | Malware | zarar veren yazılım | Kullanıcının izni olmadan bilgisayarda zarar veren, bilgi çalan ya da saldırgana erişim veren yazılım. |
| zeroday | Zero-day | Sıfırıncı gün açığı | yaması olmayan açık | Üreticinin henüz bilmediği ya da yamasını yayımlamadığı, saldırganların kullandığı açık. Üreticinin hazırlanmak için “sıfır günü” vardır. |
| nday | n-day | | yaması var, yüklenmemiş açık | Yaması yayımlanmış ama sistemlere henüz yüklenmemiş açık. Yama açığın yerini herkese gösterdiği için saldırılar genellikle artar. |
| patch | Yama | Patch | açığı kapatan güncelleme | Üreticinin bir açığı ya da hatayı düzeltmek için yayımladığı güncelleme. Yüklenmedikçe koruma sağlamaz. |
| exploit | Exploit | İstismar kodu | açığı kullanan kod | Bir güvenlik açığını kullanıp saldırganın istediği şeyi (ör. kod çalıştırmayı) yaptıran kod ya da yöntem. |
| worm | Solucan | Worm | kendiliğinden yayılan zararlı | Kullanıcının bir şey yapmasını beklemeden, ağdaki açık bilgisayarları kendiliğinden bulup kendini kopyalayan zararlı yazılım. |
| ransomware | Fidye yazılımı | Ransomware | dosyaları şifreleyip para isteyen yazılım | Bilgisayardaki dosyaları şifreleyip açmak için para isteyen zararlı yazılım. |
| killswitch | Kill switch | Durdurma anahtarı | zararlının “dur” düğmesi | Zararlı yazılımın içine konmuş durma koşulu. WannaCry belirli bir alan adına ulaşabilirse yayılmayı bırakıyordu; alan adı kaydedilince durdu. |
| smb | SMB | | Windows dosya paylaşım protokolü | Windows’ta dosya ve yazıcı paylaşımı için kullanılan ağ protokolü (port 445). WannaCry bu protokoldeki bir açıkla yayıldı. |
| cve | CVE | | açığın kimlik numarası | Herkesçe bilinen her güvenlik açığına verilen kimlik numarası (ör. CVE-2014-0160 = Heartbleed). |
| cvss | CVSS | | açık tehlike puanı | Bir açığın ne kadar tehlikeli olduğunu 0–10 arasında puanlayan ölçek; 9 ve üstü “kritik”tir. |
| edr | EDR | Uç nokta tespit ve müdahale | şüpheli davranışı durduran yazılım | Bilgisayardaki şüpheli davranışı (ör. dosyaları topluca şifreleme) izleyip süreci durduran güvenlik yazılımı. İmza gerekmediği için bilinmeyen saldırılara karşı da işe yarar. |
| segmentation | Ağ bölümleme | Segmentation | ağı yalıtılmış parçalara ayırma | Ağı birbirinden yalıtılmış bölümlere ayırmak. Bir bölüme giren saldırı diğerlerine kolayca geçemez. |
| layered | Katmanlı savunma | Defense in depth | arka arkaya önlemler | Tek bir önleme güvenmeyip arka arkaya birden çok önlem kullanmak; biri aşılırsa sonraki durdurur. |
| stack | Stack | Yığın | fonksiyon belleği | Fonksiyonların yerel değişkenlerini ve dönüş adresini tuttuğu bellek alanı. |
| heap | Heap | Öbek | program çalışırken ayrılan bellek | Programın çalışırken ihtiyaç duydukça ayırdığı bellek alanı. |
| bof | Buffer overflow | Arabellek taşması | ayrılan alanın dışına yazma | Bir değişkene ayrılan bellek alanından fazlasını yazıp yanındaki alanları (ör. dönüş adresini) ezmek. |
| overread | Okuma taşması | Over-read | ayrılan alanın dışından okuma | Ayrılan alanın dışındaki belleği okumak. Heartbleed’de sunucu, istenenden fazla belleği geri gönderdi. |
| retaddr | Dönüş adresi | Return address | fonksiyonun döneceği yer | Fonksiyon bitince programın kaldığı yerden devam etmesi için Stack’te tutulan adres. Ezilirse program saldırganın istediği yere atlar. |
| registers | EIP / EBP | | işlemcinin adres kayıtları | İşlemcinin yazmaçları: EIP bir sonra çalışacak komutun adresini, EBP fonksiyonun Stack’teki yerini tutar. Taşma dönüş adresini ezince EIP saldırganın adresine gider. |
| canary | Stack canary | | dönüş adresinin bekçisi | Dönüş adresinin önüne konan rastgele değer. Taşma bu değeri bozar; program bunu fark edip kendini durdurur. |
| aslr | ASLR | | adresleri rastgele yerleştirme | Programın bellekteki yerlerini her çalıştırmada rastgele değiştirmek; saldırgan atlayacağı adresi tahmin edemez. |
| dep | DEP/NX | | veriyi kod olarak çalıştırmama | Veri için ayrılan bellek alanlarındaki baytların kod olarak çalıştırılmasını yasaklamak. |
| memsafe | Bellek güvenli dil | | sınır dışına yazdırmayan dil | Rust, Go, Java gibi, programın ayrılan alanın dışına yazmasına izin vermeyen programlama dilleri. |
| openssl | OpenSSL | | HTTPS kütüphanesi | Web sunucularının çoğunun HTTPS için kullandığı açık kaynak şifreleme kütüphanesi. |
| firewall | Firewall | Güvenlik duvarı | trafiği kurala göre süzen sistem | Ağ trafiğini kurallara göre geçiren ya da engelleyen güvenlik sistemi. |
| layer | L3/L4 · L7 | Ağ katmanları | saldırının hedeflediği katman | L3/L4 ağ ve taşıma katmanıdır (paketler, bağlantılar); L7 uygulama katmanıdır (web istekleri). DDoS saldırıları hedefledikleri katmana göre adlandırılır. |

## B.4. Konulara göre “Bu konuda geçen terimler” kutusu

| Konu | Terimler (sırayla) |
|---|---|
| DoS / DDoS | DoS / DDoS · Botnet · Yansıtma · Yükseltme · memcached · CDN · BCP38 |
| SYN Flood | TCP / UDP · SYN / SYN-ACK / ACK · Backlog · ISN · SYN cookies · Spoofing |
| Spoofing | IP adresi · Alan adı · SMTP · Phishing · SPF / DKIM / DMARC · BCP38 |
| DNS | DNS · DNS Resolver · Önbellek · TXID · Port · TTL · DNSSEC |
| ARP Poisoning | ARP · MAC adresi · Switch · Router · Man-in-the-Middle · DAI · HSTS |
| Password | Hash · Düz metin · MD5 · Salt · bcrypt / Argon2id · Dictionary attack · Multi-Factor Authentication |
| Replay | Replay · Nonce · Zaman damgası · NTLM · NT Hash · Pass-the-hash · Kerberos |
| Hijacking | Oturum · Cookie · Taşıyıcı belirteç · Betik · XSS · HttpOnly / Secure / SameSite · Zararlı yazılım |
| Zero-Day | Zero-day · n-day · Yama · Exploit · Solucan · EDR · Ağ bölümleme |
| Memory / Buffer | Stack · Buffer overflow · Dönüş adresi · Stack canary · ASLR · DEP/NX · Bellek güvenli dil |
| Final | Phishing · Katmanlı savunma |

## B.5. Kabul ölçütleri

- `npm run check:glossary` hatasız: metinde sözlükte olmayan kısaltma ya da teknik terim yok (izin listesi dışında).
- Her adımda her sözlük teriminin ilk geçişi tıklanabilir; ekran görüntüsü testinde Replay kavram adımında `NTLM`, Zero-Day kavram adımında `Exploit` tıklanınca kart açılıyor.
- Her konunun Nedir? adımında terim kutusu var ve B.4’teki terimleri içeriyor; 1280 × 720’de taşma yok.
- Terimler sözlüğü Esc → `Terimler sözlüğü` ile açılıyor, arama çalışıyor.
- Terim kartları açık ve koyu temada okunur; telefonda ekrandan taşmaz.
- Mevcut bütün testler geçer.
