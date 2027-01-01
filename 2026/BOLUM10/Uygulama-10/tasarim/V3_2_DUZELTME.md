# v3.2 · Kesik balon metinleri ve metin taşmaları

## Sorun

Kullanıcı ekran görüntüleriyle bildirdi. "Sen dene" adımlarında görev tamamlanınca çıkan balonlar uzun panel metnini gösteriyor (v3.1 § 1.6'daki ilk seçenek):

- **Metin yarıda kalıyor:** 2 satırdan sonra "…" ile kesiliyor.
- **Satır yarım görünüyor:** Kesmeye rağmen 3. satırın üst yarısı balonun altında görünüyor (line-clamp ile yükseklik uyuşmuyor).
- **Balon sahneyi örtüyor:**
  - Password'de tablo satırlarının ve "10.000 / sn" sayacının üstüne biniyor.
  - Replay'de "port yansıtma" etiketinin üstüne biniyor.
  - Hijacking'de sunucu ikonunun üstüne biniyor.

Görülen yerler: Password t3, Replay t2, Hijacking t1. Büyük ihtimalle bütün Sen dene balonlarında aynı sorun var.

## Düzeltme

1. **Kısa `done` metinleri.** Sen dene balonları artık panel metnini (`say`) değil, aşağıdaki kısa `done` metnini gösterir. `lab.tasks[].done` alanı eklenir; `say` alanı Sen dene'de kullanılmaz.
2. **Kesme yok.** Balonda `line-clamp`, `text-overflow: ellipsis` ve sabit yükseklik kaldırılır. Metin her zaman tam görünür. `done` metinleri zaten 1 cümle olduğu için balon 1–2 satır olur.
3. **Yerleşim:**
   - Balon, sahnedeki metinlerin, tablo satırlarının, sayaçların ve düğüm etiketlerinin üstüne binmez.
   - Balon önce iğnelendiği düğümün yanındaki boş alana yerleştirilir: sırayla sağ, sol, üst ve alt denenir. Her yönde, çakıştığı metin öğelerinin alanına bakılır.
   - Boş yer yoksa sahnenin alt kenarına, ortalanmış bir şerit olarak oturur.
4. **Süre:** Balon 4 saniye görünür ya da bir sonraki görevle değişir. Kullanıcı balona tıklayınca da kapanır.
5. **Bütün sitede kesik metin taraması.** Bütün 85 adım taranır: Sen dene panelleri, Ne oluyor? panelleri, tanım kartları, olay kartları, Tamamlandı kartı ve konu haritası.
   - **Boyutlar:** 1280×720, 1366×768, 1920×1080 ve 390×844.
   - **Aranan:** Görünür metni kesen her şey (ellipsis, line-clamp, `overflow: hidden` ile kırpılan metin, yarım görünen satır, başka öğeyle çakışan metin).
   - **Sonuç:** Bulunan her yer düzeltilir. `npm run audit`'e otomatik bir kontrol eklenir: her metin öğesinin `scrollHeight`/`scrollWidth` değeri görünür kutusunu aşmamalı ve öğe ellipsis içermemeli.
   - **Ekran görüntüleri:** Her Sen dene görevi tamamlandığında 1280×720'de ekran görüntüsü alınır ve gözle kontrol edilir.

## `done` metinleri (aynen kullanılacak)

| Konu | Görev | `done` |
|---|---|---|
| DoS / DDoS | t1 | Yanıt kurbana gitti: isteğin kaynak adresi sahteydi. |
| | t2 | memcached yanıtları dev boyutta; kurbanın hattı doldu. |
| | t3 | BCP38 açık: sahte istekler Router’da düşüyor. |
| SYN Flood | t1 | Backlog doldu; gerçek istemciler bağlanamıyor. |
| | t2 | SYN cookies açık: gerçek istemciler yeniden bağlanıyor. |
| | t3 | Bu ISN değeri, sunucunun hesapladığı SYN cookie’dir. |
| Spoofing | t1 | Görünen metin ile gerçek adres farklı; alan adını sağdan sola oku. |
| | t2 | Dört e-postayı da doğru işaretledin. |
| | t3 | p=reject açık: sahte e-posta gelen kutusuna ulaşmadı. |
| DNS | t1 | Sahte cevap önce geldi; önbellek zehirlendi. |
| | t2 | Adres doğru görünüyor ama sayfa saldırganın sunucusundan geliyor. |
| | t3 | DNSSEC açık: imzasız sahte cevap reddedildi. |
| ARP Poisoning | t1 | Kurbanın ARP tablosunda Router’ın MAC adresi değişti. |
| | t2 | HTTP şifresiz olduğu için parola açıkça okundu. |
| | t3 | DAI açık: sahte ARP cevabı Switch’te düştü. |
| Password | t1 | MD5’te yaygın parolalar saniyeler içinde kırıldı. |
| | t2 | Salt + bcrypt seçildi; Hash’ler artık benzersiz ve yavaş. |
| | t3 | bcrypt saldırıyı yavaşlattı ama 123456 yine kırıldı. |
| Replay | t1 | Saldırgan giriş mesajının bir kopyasını yakaladı. |
| | t2 | Sunucu eski mesajı kabul etti: replay başarılı. |
| | t3 | Nonce açık: tekrar gönderilen mesaj reddedildi. |
| Hijacking | t1 | Betik çalıştı; Cookie saldırgana ulaştı. |
| | t2 | Saldırgan, parola sorulmadan kurbanın hesabında. |
| | t3 | HttpOnly açık: betik Cookie’yi okuyamadı. |
| Zero-Day | t1 | Yama ertelendi; solucan kurumun bilgisayarlarını şifreledi. |
| | t2 | Yama 14 günde yüklendi; solucan hiçbir bilgisayarı etkileyemedi. |
| Memory / Buffer | t1 | Girdi 16 bayta sığdı; program normal şekilde döndü. |
| | t2 | Taşma dönüş adresini ezdi; program çöktü. |
| | t3 | Canary bozuldu; program saldırıyı fark edip durdu. |
| Final | t1 | Zincir, seçtiğin savunmalardan birinde kırıldı. |
| | t2 | E-posta filtresi zinciri ilk halkada kırdı; kayıp yok. |

## Kabul testleri

- [ ] 31 görevin her birinde balon `done` metnini tam gösteriyor; ellipsis yok, yarım satır yok.
- [ ] Balon hiçbir görevde sahnedeki metin, tablo, sayaç ya da etiketin üstüne binmiyor (1280×720 ve 1920×1080 ekran görüntüleriyle kontrol edildi).
- [ ] `npm run audit` kesik ve taşan metin kontrolünü içeriyor ve 85 adımda, 4 boyutta 0 sonuç veriyor.
- [ ] Diğer testler (smoke, test:scenes, test:labs, test:anlatim, check:text, check:terms) geçiyor.
- [ ] `npm run build` çalıştırıldı ve `dist/multi` güncel.
