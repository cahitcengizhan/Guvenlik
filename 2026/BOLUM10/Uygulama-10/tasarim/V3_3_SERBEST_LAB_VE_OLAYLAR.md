# v3.3 · Serbest laboratuvar ve ayrıntılı gerçek olaylar

> Kodlama aracı için. Bu dosya `V3_SPEC.md`, `V3_ICERIK.md`, `V3_1_ANLATIM.md` ve `V3_2_DUZELTME.md`'nin **üzerine yazar**: burada yazılan alanlarda bu dosya geçerlidir. Ders pazartesi. Önce **Öncelik 1**'in tamamı yapılır, sonra **Öncelik 2**. Her öncelik bitince build ve testler çalıştırılır.

---

## 0. Teşhis

Kullanıcı geri bildirimi:

- "Sen dene" bölümleri çok statik; "şunu yap, şunu yap, tamam bitti" şeklinde ilerliyor.
- Bazı kontrolleri açınca hiçbir etkisi olmuyor gibi görünüyor.
- Öğrencinin dokunduğu şeyin ne işe yaradığı o an hiçbir yerde yazmıyor. Örnek: "Secure" diye bir şey açılıyor ama ne olduğu yazmıyor ve animasyonda hiçbir şey değişmiyor.
- Gerçek olaylar bölümü çok kısa ve anlaşılmıyor.

`labs/*.js` kodunun incelenmesiyle bulunanlar:

| # | Sorun | Kanıt (kod) |
|---|---|---|
| 1 | **Hiçbir şey yapmayan kontrol** | `labs/cookie.js`: `ui.on('samesite', () => paint())`. SameSite yalnızca ekranı yeniden çiziyor. `ui.on('secure', …)` yalnızca `st.http` değerini değiştiriyor, bu da Cookie tablosunda "—"yi "✓" yapıyor. Sahnede Secure'un koruyacağı bir saldırı yolu (şifresiz bağlantı, dinleyici) yok. |
| 2 | **Etkisi gecikmeli ya da görünmeyen kontroller** | `labs/arp.js` HTTPS: yalnızca `fx.shield`; etki ancak sonra "Kurban giriş yapsın"a basılırsa görünüyor. `labs/dns.js` Rastgele port: yalnızca olasılık yazısı değişiyor; etki bir sonraki yarışta. `labs/patch.js` Ağ bölümleme ve EDR: etki ancak bir karar yeniden oynatılınca. `labs/amp.js` Protokol: `proto = v`, başka hiçbir şey. `labs/syn.js` Zaman aşımı: `to = v`, görünür değişiklik yok. |
| 3 | **Açıklama yok** | Kontrollerde yalnızca etiket var ("Secure", "DAI", "Nonce", "BCP38"). Ne olduğu, neye karşı koruduğu ve açınca ne olacağı yazmıyor. Olayları sebebiyle anlatan bir günlük de yok. |
| 4 | **Sessiz geri alma** | `prep()` fonksiyonları öğrencinin seçimini haber vermeden değiştiriyor. Örnekler: `arp.js` t1'de HTTPS ve DAI'yi kapatıyor, `cookie.js` t1'de HttpOnly'yi kapatıyor, `amp.js` t1'de BCP38'i kapatıyor, `dns.js` t1'de DNSSEC ve portu kapatıyor. |
| 5 | **Raylı görevler** | Bütün görevler basılacak düğmeyi söylüyor ("**DAI**’yi aç"). Öğrenci düşünmeden basıyor. |
| 6 | **Serbest denemeye kapalı** | Görevler bitince kontroller toplanıyor (`tasks__more` → "Kontrolleri göster"). Ayarlar açılır kutusundaki kontroller (hız, Backlog, zaman aşımı, port) görünmüyor. |
| 7 | **Öğrenci izleyici kalıyor** | Birçok önlem açılınca site saldırıyı kendisi oynatıyor (`dnssec`, `dai`, `nonce`, `httponly`, `canary` işleyicileri). Etki görünüyor ama öğrenci yalnızca izliyor. |
| 8 | **Gerçek olaylar yüzeysel** | Olay kartında yalnızca başlık, iki kısa satır ve bir sayı var. Ne olduğu, nasıl olduğu, konuyla bağı ve sonucu anlatılmıyor. |

---

## 1. Bütün laboratuvarlar için genel kurallar (Öncelik 1)

### 1.1 Her kontrolün açıklaması

- **Kalıcı alt satır:** Her kontrolün (düğme, aç/kapa, segment, kaydırıcı) altında **her zaman görünen** tek satırlık bir açıklama durur (`info`, ≤ 16 kelime, 1080p'de ≥ 18px, ikincil renk). Fareyle üzerine gelmek gerekmez.
- **Ayrıntı kartı:** Kontrolün yanında küçük bir `ⓘ` düğmesi var. Basınca üç satırlık bir kart açılır:
  - **Ne?** (`what`)
  - **Neye karşı?** (`against`)
  - **Açınca ne değişir?** (`effect`)

  Bu metinler § 2'de konu konu yazıyor. Kart, terim kartıyla (`glossary-pop`) aynı bileşeni kullanır.
- **Ayarlar açılır kutusu kalkar.** İçindeki kontroller (hız, Backlog, zaman aşımı, rastgele port, önbelleği temizle, protokol) ana kontrol listesine, **"Gelişmiş"** başlıklı ve varsayılan olarak **açık** bir bölüme taşınır. Onların da açıklaması olur.

### 1.2 Anında etki: canlı sahne

- **Arka plan döngüsü:** Her laboratuvarda arka planda sürekli bir **canlı döngü** çalışır: normal trafik akar, saldırgan belli aralıklarla dener. Döngülerin tarifi § 2'de.
- **Bir saniye kuralı:** Her kontrol değiştiğinde **en geç 1 saniye içinde** sahnede görünür bir değişiklik olur:
  - paket rengi ya da içeriği,
  - kalkan,
  - düşen ya da geçen paket,
  - gösterge,
  - tablo satırı.
- **Saldırı çalışmıyorsa:** Önlem yine anında görsel durum değiştirir: ilgili düğümde kalkan çizilir ve "hazır" yazısı çıkar. Günlüğe "Saldırı gelirse burada durdurulacak" türünde bir satır düşer.
- **Önlemi site oynatmaz.** Önlem açılınca site saldırıyı kendisi oynatmaz; canlı döngü zaten çalıştığı için öğrenci etkiyi bir sonraki denemede (≤ 5 sn) görür. Eski "site bir deneme yapıyor" notları kalkar.

### 1.3 "Ne oldu?" günlüğü

- **Yer:** Sahnenin altında, sahnenin içinde, 3 satırlık bir şerit. En yeni satır üstte; eski satırlar soluklaşarak aşağı kayar. Sahneyi örtmez, sahnenin alt boşluğunu kullanır. Telefonda sahnenin hemen altında durur.
- **Satır biçimi:** `[ikon] Sen: <eylem> → <sonuç>. Çünkü: <neden>.` İkon: saldırı `⚠` kırmızı, önlem `🛡` yeşil, bilgi `ℹ` mavi.
- **Kaynak:** Satırlar içerik dosyasından gelir (`lab.log`). § 2'de konu konu yazıyor. Yer tutucular: `{proto}`, `{k}`, `{n}` gibi.
- **Kimin eylemi:** Kullanıcı eylemlerinin yanında saldırganın ve sistemin olayları da yazılır: "Saldırgan sahte ARP gönderdi", "Kurban giriş yaptı". Bunlarda "Sen:" yazmaz.
- **Ekran okuyucu:** Günlük `aria-live="polite"`.

### 1.4 Durum etiketi

- Sahnenin sağ üstünde büyük bir durum etiketi durur (1080p'de ≥ 22px):
  - `SALDIRI BAŞARILI` (kırmızı),
  - `ENGELLENDİ` (yeşil),
  - `SALDIRI YOK` (gri),
  - `KISMEN` (sarı).
- Altında tek satırlık sebep yazar, örneğin "HTTPS: saldırgan paketi görüyor ama okuyamıyor".
- Durum her olayda güncellenir. Değerler § 2'de.

### 1.5 Sessiz geri alma yok

- `prep()` öğrencinin kontrollerini **haber vermeden değiştirmez**.
- **Tercih edilen yol: görev şartı duruma göre değişir.** Örnek: t1 "sahte ARP'yi gönder" görevinde DAI zaten açıksa görev metninin altında "DAI açıkken sahte cevap düşer; önce DAI'yi kapat" ipucu çıkar.
- **Değiştirmek kaçınılmazsa:** Kontrol değiştirilir ve günlüğe `ℹ Görev için DAI kapatıldı.` yazılır. Ayrıca 2 sn'lik bir bildirim çıkar.

### 1.6 Görevler: yönlendirmeden keşfe

- **İlk görevler** (genellikle t1, t2) **yönlendirici** kalır ve basılacak kontrolü söyler. Öğrenci saldırıyı önce böyle görür.
- **Son görev hedef görevi olur:** basılacak kontrolü söylemez, sonucu ister. Örnek: "**DAI**’yi aç" yerine "Saldırganın parolayı görmesini engelle."
- **Birden fazla doğru cevap kabul edilir.** Her hedef görevin kabul edilen yolları § 2'de.
- **"Nerede?" artık ipucu verir.** Hedef görevde "Nerede?" düğmesi tek bir kontrolü parlatmaz; önce bir ipucu cümlesi gösterir (`hint`). İkinci basışta kabul edilen kontrollerin hepsini parlatır.
- **Tamamlanma balonu:** Hedef görev tamamlanınca balon, öğrencinin kullandığı önleme göre değişir. Metin o kontrolün `done` alanından gelir. Örnek: "HTTPS ile saldırgan paketi yine aldı ama okuyamadı."

### 1.7 Serbest deney

- **Kontroller hep açık kalır.** Görevler bitince kontroller **toplanmaz**; bunun yerine tamamlanan görev listesi tek satıra katlanır ("3 / 3 görev ✓ · göster").
- **"Serbest deney" bölümü:** Görev listesinin altında açılır. İçinde 2 isteğe bağlı **meydan okuma** var (§ 2). Her meydan okuma bir hedef cümlesi ve gizli bir "Cevabı gör" düğmesinden oluşur. Meydan okuma tamamlanınca ✓ olur.
- **Kartta:** Tamamlandı kartına isteğe bağlı bir satır eklenir: `Meydan okumalar: 1 / 2` (hiç yapılmadıysa satır görünmez). Kartın açılması meydan okumalara bağlı değildir.
- **Sıfırla düğmesi:** Paneldeki "Sahneyi sıfırla" düğmesi bütün kontrolleri başlangıca döndürür; görevler korunur.

### 1.8 Veri yapısı

```js
lab: {
  controls: [
    { id: 'https', kind: 'toggle', label: 'HTTPS',
      info: 'Trafiği şifreler; araya giren içerik göremez.',
      what: '…', against: '…', effect: '…',
      done: 'HTTPS ile saldırgan paketi yine aldı ama okuyamadı.' },   // hedef görev bu kontrolle tamamlanırsa
  ],
  tasks: [ { id:'t3', goal:true, text:'…', hint:'…', accept:['https','dai'], done:null /* kontrolün done'u kullanılır */ } ],
  log: { 'https:on': '…', 'https:off': '…', 'atk:fake': '…', … },
  status: { idle:'…', ok:'…', blocked:{ https:'…', dai:'…' }, partial:'…' },
  challenges: [ { id:'c1', text:'…', answer:'…' }, { id:'c2', … } ],
}
```

- Metin sınırları (`check:text`'e eklenir):

  | Alan | Sınır |
  |---|---|
  | `info` | ≤ 16 kelime |
  | `what`, `against`, `effect` | her biri ≤ 20 kelime |
  | Günlük satırı | ≤ 24 kelime |
  | `hint` | ≤ 16 kelime |
  | Meydan okuma | ≤ 22 kelime |
  | Meydan okuma cevabı | ≤ 30 kelime |

---

## 2. Konu konu laboratuvarlar

Her konu için sırasıyla: canlı döngü, kontroller, günlük, durum, görevler, meydan okumalar. Görev metinleri ve `done` balonları `V3_2_DUZELTME.md`'yi **değiştirir**; burada yazılmayan görevler aynen kalır.

### K1 · DoS / DDoS (`labs/amp.js`)

**Canlı döngü**
- Sahneye **2 gerçek kullanıcı** düğümü eklenir (kurbanın solunda, "Gerçek kullanıcılar").
- Her 1,5 sn'de kurbana küçük yeşil bir istek gönderirler. Hat %100'ün altındaysa istek ulaşır ✓; hat doluysa kırmızı ✕ ile düşer.
- Sahnede bir sayaç durur: `Gerçek kullanıcılar: %X ulaşıyor` (son 10 isteğe göre).

**Kontroller**

| id | Tür | Etiket | `info` | Anında etki |
|---|---|---|---|---|
| `req` | düğme | Sahte istek gönder | Kaynak adresi kurbanın IP’si olan tek bir küçük istek yollar. | Mevcut davranış |
| `proto` | segment (Gelişmiş'ten ana listeye) | Yükseltici sunucu | Saldırganın kullanacağı açık sunucu: DNS ×54, NTP ×557, memcached ×51.000. | Saldırı sürüyorsa akış **anında** o sunucudan gelmeye başlar; blok boyutu ve hattın dolma hızı değişir. |
| `mc` | düğme | Saldırıyı başlat / durdur | Seçili sunucu üzerinden sürekli yükseltme saldırısı başlatır. | Etiket "memcached ile saldır" yerine bu olur. Görev t2 memcached'i hazır seçili bulur (aşağıda). |
| `bcp` | aç/kapa | BCP38 | ISP, kaynak adresi kendi ağına ait olmayan paketleri dışarı çıkarmaz. | Mevcut (sahte istekler Router'da sekip düşer) |
| `close` | aç/kapa **(yeni)** | Açık sunucuyu kapat | Seçili sunucu yalnızca kendi ağına cevap verir; internetten gelen isteği yanıtlamaz. | Sunucunun üstünde kilit belirir; ona gelen istek cevapsız kalır, akış durur. |
| `cdn` | aç/kapa **(yeni)** | CDN / trafik temizleme | Kurbanın trafiği önce büyük bir temizleme merkezinden geçer; saldırı orada süzülür. | Kurbanın önüne "Temizleme merkezi" düğümü gelir. Kırmızı akış ona çarpar, yalnızca yeşil gerçek trafik geçer, tüp boşalır. |
| `rate` | kaydırıcı (Gelişmiş) | Saldırı hızı | Saniyede gönderilen sahte istek sayısı. | Mevcut |

- **Ayrıntı kartları (`what` / `against` / `effect`):**
  - **BCP38:**
    - Ne? İnternet sağlayıcısının çıkış filtresi.
    - Neye karşı? Sahte kaynak adresli (spoofed) paketlere.
    - Açınca? Saldırganın sahte istekleri daha Router’dan çıkamaz.
  - **Açık sunucuyu kapat:**
    - Ne? Sunucuyu yalnızca kendi ağına hizmet verecek şekilde ayarlamak.
    - Neye karşı? Yükseltici olarak kullanılmaya.
    - Açınca? Sunucu sahte isteğe cevap vermez, büyüyen yanıt oluşmaz.
  - **CDN:**
    - Ne? Çok büyük kapasiteli, trafiği süzen ağ.
    - Neye karşı? Kurbanın hattını dolduran hacim saldırılarına.
    - Açınca? Saldırı trafiği kurbana varmadan atılır.
  - **Yükseltici sunucu:**
    - Ne? Küçük isteğe büyük cevap veren açık servis.
    - Neye karşı? (önlem değil)
    - Değiştirince? Cevabın kaç kat büyüdüğü değişir.

**Günlük (`lab.log`)**
- `req:ok`: Sen: sahte istek gönderdin → {proto} yanıtı ×{k} büyüyüp kurbana gitti. Çünkü sunucu cevabı isteğin kaynak adresine yollar.
- `req:bcp`: Sen: sahte istek gönderdin → Router’da düştü. Çünkü BCP38 ağa ait olmayan kaynak adresini dışarı çıkarmaz.
- `req:closed`: Sen: sahte istek gönderdin → {proto} sunucusu cevap vermedi. Çünkü yalnızca kendi ağına hizmet veriyor.
- `mc:on`: Sen: saldırıyı başlattın → kurbanın hattı doluyor. Çünkü her küçük istek ×{k} büyüklüğünde yanıt doğuruyor.
- `full`: ⚠ Hat doldu → gerçek kullanıcıların istekleri düşüyor. Çünkü hatta yer kalmadı.
- `proto:change`: Sen: yükselticiyi {proto} yaptın → yanıtlar artık ×{k}. Çünkü her protokolün cevap/istek oranı farklı.
- `bcp:on`: Sen: BCP38’i açtın → sahte istekler Router’da düşüyor. Çünkü kaynak adresi müşterinin ağına ait değil.
- `close:on`: Sen: {proto} sunucusunu kapattın → yanıt akışı durdu. Çünkü sunucu artık dışarıdan gelen isteklere cevap vermiyor.
- `cdn:on`: Sen: CDN’i açtın → saldırı trafiği temizleme merkezinde süzülüyor. Çünkü merkezin kapasitesi saldırıdan büyük.
- `*:off`: Sen: {etiket} kapattın → koruma kalktı.

**Durum etiketi**
- `idle`: SALDIRI YOK.
- `ok`: SALDIRI BAŞARILI, "Hat dolu: gerçek kullanıcılar ulaşamıyor".
- `blocked`, önleme göre:
  - BCP38: "BCP38: sahte istek yola çıkamıyor".
  - Açık sunucuyu kapat: "Yükseltici kapalı".
  - CDN: "CDN saldırıyı süzüyor".

**Görevler**

| # | Metin | Tür | Kabul | `done` |
|---|---|---|---|---|
| t1 | (aynı) | yönlendirici | `req` | (aynı) |
| t2 | `**memcached**’i seçip **Saldırıyı başlat**’a bas.` | yönlendirici | hat %100 | memcached yanıtları dev boyutta; kurbanın hattı doldu. |
| t3 | `Gerçek kullanıcıların yeniden ulaşmasını sağla.` | **hedef** | `bcp`, `close`, `cdn` (saldırı sürerken gerçek kullanıcı oranı %80'i geçerse) | Kontrolün `done`'u (aşağıda) |

- **t3 ipucu (`hint`):** Sahte isteği, yükselticiyi ya da kurbanın önünü düşün.
- **Kontrol `done` metinleri:**
  - BCP38: BCP38 sahte istekleri daha Router’da durdurdu.
  - Açık sunucuyu kapat: Yükseltici kapandı; büyüyen yanıt kalmadı.
  - CDN: CDN saldırıyı süzdü; gerçek kullanıcılar yeniden ulaşıyor.

**Meydan okumalar**
1. Önlem açmadan, yalnızca yükselticiyi değiştirerek hattın dolmasını yavaşlat.
   - Cevap: DNS seç (×54). Yanıt ×51.000 yerine ×54 büyüdüğü için hat çok daha yavaş dolar; ama dolar.
2. BCP38 açıkken saldırı neden hâlâ başka ağlardan gelebilir?
   - Cevap: BCP38 yalnızca uygulayan ISP’nin müşterilerini durdurur. Uygulamayan tek bir ağ saldırgana yeter; bu yüzden CDN de gerekir.

---

### K2 · SYN Flood (`labs/syn.js`)

**Canlı döngü:** Mevcut (gerçek istemciler her 1,5 sn'de bağlanıyor). Sahneye `Bağlantı başarısı: %X` sayacı zaten var; büyütülür ve durum etiketine bağlanır.

**Kontroller**

| id | Tür | Etiket | `info` | Anında etki |
|---|---|---|---|---|
| `atk` | düğme | Saldırıyı başlat / durdur | Botnet sahte kaynaklı SYN paketleri yağdırmaya başlar. | Mevcut |
| `cookies` | aç/kapa | SYN cookies | Sunucu SYN için yer ayırmaz; bilgiyi SYN-ACK numarasına kodlar. | Mevcut |
| `bl` | segment (Gelişmiş → ana) | Backlog boyutu | Tamamlanmamış bağlantılar için ayrılan yer sayısı. | Mevcut (yuvalar çoğalır) |
| `to` | segment (Gelişmiş → ana) | Zaman aşımı | Sunucunun ACK’yi kaç saniye bekleyip yeri boşaltacağı. | **Yeni:** Her yuvanın üstünde geri sayan küçük bir süre çubuğu görünür; değer değişince çubuklar **anında** yeni süreye göre ölçeklenir. |
| `rate` | kaydırıcı | Saldırı hızı | Botnet’in saniyede gönderdiği SYN sayısı. | Mevcut (akış yoğunluğu) |

- **Ayrıntı kartları:**
  - **SYN cookies:**
    - Ne? Kuyruksuz bağlantı kurma yöntemi.
    - Neye karşı? SYN Flood’a.
    - Açınca? Sahte SYN’ler yer kaplamaz; yalnızca ACK döndüren bağlanır.
  - **Backlog:**
    - Ne? Bekleyen bağlantı kuyruğu.
    - Neye karşı? (ayar)
    - Büyütünce? Dolması uzar ama hızlı saldırıda yine dolar.
  - **Zaman aşımı:**
    - Ne? Yarım bağlantının bekleme süresi.
    - Neye karşı? (ayar)
    - Kısaltınca? Yerler daha çabuk boşalır ama yavaş istemciler de düşebilir.

**Günlük**
- `atk:on`: Saldırgan: Botnet saniyede {n} sahte SYN gönderiyor → Backlog doluyor. Çünkü her SYN, ACK gelene kadar yer tutuyor.
- `full`: ⚠ Backlog doldu → gerçek istemcinin SYN’i reddedildi. Çünkü boş yer yok.
- `cookies:on`: Sen: SYN cookies’i açtın → sahte SYN’ler artık yer kaplamıyor. Çünkü sunucu bilgiyi kuyruğa değil, sıra numarasına yazıyor.
- `bl:change`: Sen: Backlog’u {n} yaptın → kuyruk {n} bağlantı alabilir. Saldırı hızı yüksekse yine dolar.
- `to:change`: Sen: zaman aşımını {n} sn yaptın → sahte bağlantılar {n} sn sonra siliniyor.
- `ok`: ✓ Gerçek istemci bağlandı.

**Durum:**
- `ok`: SALDIRI BAŞARILI, "Backlog dolu".
- `blocked` (cookies): "SYN cookies: kuyruk kullanılmıyor".
- `partial`: KISMEN, "Bazı istemciler bağlanıyor". Bu durum, saldırı sürerken başarı oranı %30–80 arasındayken gösterilir.

**Görevler**

| # | Metin | Tür | Kabul | `done` |
|---|---|---|---|---|
| t1 | (aynı) | yönlendirici | | (aynı) |
| t2 | `Saldırı sürerken gerçek istemcilerin yeniden bağlanmasını sağla.` | **hedef** | Saldırı açıkken son 10 bağlantının ≥ 8'i başarılı (hangi ayarla olursa olsun) | `cookies` açıksa: SYN cookies açık: gerçek istemciler yeniden bağlanıyor. Yalnızca ayarlarla başardıysa: Ayarlarla Backlog’u yetiştirdin; ama saldırı hızlanırsa yine dolar. |
| t3 | (aynı: SYN-ACK paketine tıkla) | yönlendirici | cookie'li SYN-ACK büyüteci | (aynı). SYN cookies kapalıysa görev metninin altında "Bu numarayı görmek için SYN cookies açık olmalı" ipucu çıkar (sessiz açma yok). |

- **t2 ipucu:** Ya kuyruğa yer aç ya da kuyruğu hiç kullanma.

**Meydan okumalar**
1. SYN cookies kapalıyken, saldırı hızı 40’tayken yalnızca Backlog ve zaman aşımıyla istemcileri bağla.
   - Cevap: Backlog 32 ve zaman aşımı 2 sn. Yerler sahte SYN’lerin geliş hızından çabuk boşalır.
2. Aynı ayarlarla hızı en yükseğe çıkar. Ne oluyor?
   - Cevap: Kuyruk yine doluyor. Ayarlar yalnızca zaman kazandırır; kalıcı çözüm SYN cookies.

---

### K3 · Spoofing (`labs/mail.js`)

**Canlı döngü:** Yok (gelen kutusu). Bunun yerine her ayar değişiminde gelen kutusu **anında** yeniden değerlendirilir: her e-postanın satırında SPF, DKIM ve DMARC rozetleri ve bir teslim durumu (`Gelen kutusu` / `Spam` / `Teslim edilmedi`) görünür.

**Kontroller** (alıcı posta sunucusunun ayarları; mevcut `p=reject` aç/kapası bunlarla değişir)

| id | Tür | Etiket | `info` | Anında etki |
|---|---|---|---|---|
| `spf` | aç/kapa | SPF kontrolü | Gönderen sunucu, alan adının DNS’teki izinli listesinde mi bakar. | Her e-postanın SPF rozeti `kontrol yok` ↔ `pass`/`fail` olur. |
| `dkim` | aç/kapa | DKIM kontrolü | E-postanın, alan adının anahtarıyla imzalanıp imzalanmadığına bakar. | DKIM rozetleri `kontrol yok` ↔ `pass`/`none` |
| `policy` | segment | DMARC politikası | Kontroller başarısızsa ne yapılacağı: hiçbir şey, spam’e at, reddet. | `none` / `quarantine` / `reject`. Başarısız e-postanın durumu anında `Gelen kutusu` / `Spam` / `Teslim edilmedi` olur; satır ilgili klasöre kayar. |

- **Kural:** DMARC kararı için SPF **ya da** DKIM kontrolünden en az biri açık olmalı. İkisi de kapalıysa politika segmenti soluk görünür ve altında "Önce SPF ya da DKIM kontrolünü aç" yazar.
- **Ayrıntı kartları:**
  - **SPF:**
    - Ne? Alan adı sahibinin “adıma şu sunucular gönderir” listesi.
    - Neye karşı? Başka sunucudan, o alan adı adına gönderilen e-postaya.
    - Açınca? Listede olmayan sunucunun e-postası “fail” alır.
  - **DKIM:**
    - Ne? E-postanın dijital imzası.
    - Neye karşı? Sahte ve yolda değiştirilmiş e-postaya.
    - Açınca? İmzasız ya da bozuk imzalı e-posta “fail/none” alır.
  - **DMARC:**
    - Ne? Başarısız e-postaya ne yapılacağını söyleyen kural.
    - Neye karşı? Sahte gönderene.
    - Değiştirince? none: gelir · quarantine: spam · reject: hiç gelmez.

**Günlük**
- `spf:on`: Sen: SPF kontrolünü açtın → Bilgi İşlem e-postası “fail” aldı. Çünkü gönderen sunucu ornekuni.edu.tr’nin listesinde yok.
- `dkim:on`: Sen: DKIM kontrolünü açtın → Bilgi İşlem e-postasında geçerli imza yok.
- `policy:quarantine`: Sen: DMARC’ı quarantine yaptın → başarısız e-posta spam klasörüne taşındı.
- `policy:reject`: Sen: DMARC’ı reject yaptın → başarısız e-posta teslim edilmedi.
- `lookalike`: ℹ ornek-uni.com ve drive--google.com e-postaları kontrollerden geçti. Çünkü saldırgan kendi alan adının kayıtlarını kendisi kurdu.
  - Bu satır, politika `quarantine` ya da `reject` olduğunda bir kez yazılır.
- `link`: Sen: bağlantıyı açtın → gerçek adresin sahibi {owner}.
- `mark:ok` / `mark:bad`: Doğru: {neden}. / Tekrar bak: alan adını sağdan sola oku.

**Durum:**
- Sahte Bilgi İşlem e-postası gelen kutusundaysa: SALDIRI BAŞARILI.
- Spam'deyse: KISMEN, "Spam’de; kullanıcı yine açabilir".
- Reddedildiyse: ENGELLENDİ.
- Benzer alan adlı e-postalar her durumda gelen kutusunda kalır; sebep satırında "Benzer alan adlarını kontroller yakalamaz" yazar.

**Görevler**

| # | Metin | Tür | Kabul | `done` |
|---|---|---|---|---|
| t1 | (aynı) | | | (aynı) |
| t2 | (aynı) | | | (aynı) |
| t3 | `Sahte Bilgi İşlem e-postasının gelen kutusuna ulaşmasını engelle.` | **hedef** | e-posta `Spam` ya da `Teslim edilmedi` | `reject`: DMARC reject: sahte e-posta hiç teslim edilmedi. `quarantine`: Sahte e-posta spam’e düştü; reject ile hiç gelmezdi. |

- **t3 ipucu:** Alıcı sunucunun bir kontrolünü aç, sonra başarısız e-postaya ne olacağını seç.

**Meydan okumalar**
1. Bütün kontroller açıkken bile gelen kutusunda kalan sahte e-postaları bul.
   - Cevap: drive--google.com ve ornek-uni.com. Kendi alan adları olduğu için kontrollerden geçiyorlar.
2. Yalnızca DKIM kontrolü açıkken reject ne yapar?
   - Cevap: Bilgi İşlem e-postası imzasız olduğu için yine reddedilir; DMARC için tek kontrolün başarısız olması yeter.

---

### K4 · DNS (`labs/dns.js`)

**Canlı döngü**
- Yeni aç/kapa `Saldırgan aktif`, varsayılan **açık**. Açıkken saldırgan her 5 sn'de bir yarış denemesi yapar. Önbellek doluysa deneme yapılmaz; TTL dolunca yeniden başlar.
- Kurban her 6 sn'de `ornekbanka.com`'u açar; tarayıcı penceresinde sonuç (gerçek ya da sahte sayfa) görünür.
- TTL varsayılanı 300 sn yerine **20 sn** olur. Böylece öğrenci önbelleğin dolup boşalmasını derste görür. Ekranda "Simülasyon için kısaltıldı" notu yer alır.

**Kontroller**

| id | Tür | Etiket | `info` | Anında etki |
|---|---|---|---|---|
| `race` | düğme | Şimdi dene | Saldırgan bir yarışı hemen başlatır. | Mevcut (tek deneme; 6 denemelik döngü değil) |
| `browse` | düğme | Kurban siteye gitsin | Kurban şimdi ornekbanka.com’u açar. | Mevcut |
| `flush` | düğme (Gelişmiş → ana) | Önbelleği temizle | DNS Resolver’ın kaydını siler; bir sonraki soru yeniden sorulur. | Mevcut |
| `port` | aç/kapa (Gelişmiş → ana) | Rastgele kaynak port | Saldırgan TXID’ye ek olarak portu da tahmin etmek zorunda kalır. | **Yeni:** Olasılık göstergesi `1 / 65.536` ↔ `1 / 4,3 milyar` sayarak değişir. Sahte cevapların üstünde "port: ✕ tutmadı" etiketi çıkar. |
| `dnssec` | aç/kapa | DNSSEC | Gerçek cevaplar imzalıdır; imzasız cevap önbelleğe yazılmaz. | Gerçek cevapta mühür görünür; sahteler kalkanda seker. Site deneme oynatmaz; canlı döngü ≤ 5 sn'de dener. |
| `live` | aç/kapa **(yeni)** | Saldırgan aktif | Saldırganın sürekli deneme yapmasını açar ya da kapatır. | |

**Günlük**
- `race:win`: ⚠ Saldırgan: sahte cevap doğru TXID’yi tutturdu → önbellek zehirlendi. Çünkü cevap yalnızca 16 bitlik numarayla eşleşiyor.
- `race:miss`: Saldırgan denedi → gerçek cevap önce geldi.
- `race:port`: Saldırgan denedi → sahte cevapların portu tutmadı. Çünkü port da rastgele.
- `race:sec`: 🛡 Saldırgan denedi → sahte cevaplar imzasız olduğu için reddedildi.
- `browse:bad`: ⚠ Kurban ornekbanka.com’u açtı → sahte sunucuya gitti. Çünkü önbellekte saldırganın adresi var.
- `browse:ok`: Kurban gerçek siteye gitti.
- `ttl`: ℹ TTL doldu → zehirli kayıt silindi.
- `port:on`, `dnssec:on`, `flush`: açıklama cümlesi.

**Durum:**
- Önbellek zehirliyse: SALDIRI BAŞARILI.
- DNSSEC açıksa: ENGELLENDİ, "DNSSEC: imzasız cevap yok sayılıyor".
- Port açık ve DNSSEC kapalıysa: KISMEN, "Başarı olasılığı çok düşük ama sıfır değil".

**Görevler**

| # | Metin | Tür | Kabul | `done` |
|---|---|---|---|---|
| t1 | `**Şimdi dene**’ye bas ve önbelleğin zehirlenmesini izle.` | yönlendirici | zehirlendi (canlı döngü de sayılır) | (aynı) |
| t2 | (aynı) | | | (aynı) |
| t3 | `Önbelleğin yeniden zehirlenmesini engelle.` | **hedef** | `dnssec` açıkken bir deneme reddedildi **ya da** `port` açıkken 3 deneme tutmadı | `dnssec`: DNSSEC açık: imzasız sahte cevap reddedildi. `port`: Rastgele port: saldırganın tahmini artık neredeyse imkânsız. |

- **t3 ipucu:** Saldırganın tahmin etmesi gerekeni zorlaştır ya da cevapları doğrula.

**Meydan okumalar**
1. Önbellek zehirliyken önlem açmadan kurbanı gerçek siteye gönder.
   - Cevap: Önbelleği temizle ya da TTL’nin dolmasını bekle. Ama saldırgan aktifse yeniden zehirleyebilir.
2. Rastgele port ile DNSSEC arasındaki fark ne?
   - Cevap: Port, tahmini zorlaştırır (olasılık). DNSSEC, sahte cevabı imzadan tanır (kesin).

---

### K5 · ARP Poisoning (`labs/arp.js`)

**Canlı döngü**
- Kurban her 2,5 sn'de Router'a bir paket gönderir; paketler sırayla `HTTP giriş` ve `web sayfası` olur.
- Yeni aç/kapa `Saldırgan aktif` (varsayılan kapalı; t1 ile başlar). Açıkken saldırgan her 6 sn'de sahte ARP cevabını yeniler.
- Saldırganın ekranında yakalanan son paketin içeriği sürekli güncellenir: açık metin ya da şifreli baytlar.

**Kontroller**

| id | Tür | Etiket | `info` | Anında etki |
|---|---|---|---|---|
| `spoof` | düğme | Sahte ARP cevabı gönder | Kurbana “Router benim” diyen sahte bir ARP cevabı yollar. | Mevcut |
| `live` | aç/kapa **(yeni)** | Saldırgan aktif | Saldırgan sahte ARP’yi düzenli yeniler; tablo kendiliğinden düzelmez. | |
| `login` | düğme | Kurban giriş yapsın | Kurban şimdi bir siteye parolasıyla giriş yapar. | Mevcut (canlı döngüden bağımsız ek giriş) |
| `https` | aç/kapa | HTTPS | Trafiği şifreler; araya giren içerik göremez. | **Yeni:** Açılır açılmaz kurbanın bir sonraki paketi (≤ 2,5 sn) kilit simgesiyle ve karışık baytlarla gider. Saldırganın ekranı `İçerik okunamıyor` olur. Kalkan tek başına değil, paketin kendisi değişir. |
| `dai` | aç/kapa | DAI | Switch, ARP cevaplarını DHCP kayıtlarıyla karşılaştırır; sahtesini düşürür. | **Yeni:** Açılınca tablo **site oynatmadan** düzelmez. Saldırganın bir sonraki sahte cevabı P3'te düşer; Router'ın bir sonraki gerçek ARP cevabı (≤ 3 sn) tabloyu düzeltir. |

- **Ayrıntı kartları:**
  - **HTTPS:**
    - Ne? Web trafiğini şifreleyen protokol (TLS).
    - Neye karşı? Araya girip içeriği okumaya.
    - Açınca? Saldırgan paketi yine alır ama okuyamaz; araya girmeyi engellemez.
  - **DAI:**
    - Ne? Switch’in ARP denetimi.
    - Neye karşı? Sahte ARP cevaplarına.
    - Açınca? Sahte cevap porttan geçemez; saldırgan aradan çıkar.

**Günlük**
- `spoof`: ⚠ Sahte ARP gönderildi → kurbanın tablosunda Router’ın MAC’i saldırganınki oldu. Çünkü ARP cevabı doğrulanmıyor.
- `pkt:plain`: ⚠ Kurban giriş yaptı → saldırgan parolayı okudu. Çünkü trafik HTTP, yani şifresiz.
- `pkt:tls`: 🛡 Kurbanın paketi saldırgandan geçti ama şifreliydi → içerik okunamadı.
- `https:on`: Sen: HTTPS’i açtın → bundan sonraki paketler şifreli gidiyor. Saldırgan hâlâ arada ama içeriği göremiyor.
- `dai:on`: Sen: DAI’yi açtın → Switch sahte ARP cevaplarını düşürecek.
- `dai:drop`: 🛡 Saldırganın sahte ARP’si P3’te düştü. Çünkü DHCP kaydıyla uyuşmuyor.
- `fixed`: ✓ Router’ın gerçek ARP cevabı tabloyu düzeltti → trafik yeniden doğrudan Router’a gidiyor.
- `arp-a`: ℹ arp -a: iki IP aynı MAC’i gösteriyor → bu, ARP Poisoning belirtisi.

**Durum:**
- Zehirli ve HTTPS kapalıysa: SALDIRI BAŞARILI, "Parola okunuyor".
- Zehirli ve HTTPS açıksa: KISMEN, "Saldırgan arada ama içeriği okuyamıyor".
- DAI açık ve tablo temizse: ENGELLENDİ.

**Görevler**

| # | Metin | Tür | Kabul | `done` |
|---|---|---|---|---|
| t1 | (aynı) | yönlendirici | | (aynı). DAI açıksa görevin altında "DAI açıkken sahte cevap düşer; önce DAI’yi kapat" ipucu çıkar. |
| t2 | (aynı) | yönlendirici | | (aynı) |
| t3 | `Saldırganın kurbanın parolasını görmesini engelle.` | **hedef** | `https` açıkken bir giriş paketi şifreli geçti **ya da** `dai` ile tablo düzeldi | `https`: HTTPS ile saldırgan paketi yine aldı ama okuyamadı. `dai`: DAI sahte ARP’yi durdurdu; saldırgan aradan çıktı. |

- **t3 ipucu:** Ya trafiği okunamaz yap ya da saldırganı aradan çıkar.

**Meydan okumalar**
1. HTTPS açıkken saldırgan hâlâ neyi görebiliyor?
   - Cevap: Hedef adresi, portu ve trafik miktarını. İçeriği göremiyor; araya girmesi de sürüyor.
2. Saldırganı tamamen aradan çıkar.
   - Cevap: DAI. HTTPS içeriği korur ama trafiği saldırgandan geçmeye devam eder; DAI sahte cevabı Switch’te durdurur.

---

### K6 · Password (`labs/hash.js`)

**Canlı döngü:** Yok (saldırı düğmeyle başlar). Bunun yerine **örnek parola** seçimi ve hesaplanan kırılma süresi **anında** güncellenir.

**Kontroller**

| id | Tür | Etiket | `info` | Anında etki |
|---|---|---|---|---|
| `mode` | segment | Saklama yöntemi | Sitenin parolayı nasıl sakladığı: hızlı MD5 ya da Salt + yavaş bcrypt. | **Yeni:** Seçilince tablo Hash'leri anında dönüşür (mevcut). Deneme hızı göstergesi `100 milyar/sn` ↔ `10.000/sn` sayarak değişir. "Örnek parola" süresi yeniden hesaplanır. Saldırı sürüyorsa kilitlemek yerine "Saldırı bitince değişecek" yazar. |
| `sample` | segment **(yeni)** | Örnek parola | Hazır örneklerden birini seç; tahmini kırılma süresini gör. Gerçek parolanı yazma. | Seçenekler: `123456` · `galatasaray1905` · `8 karakter rastgele` · `16 karakter rastgele` · `4 kelimelik cümle`. Seçince büyük bir süre etiketi anında güncellenir (MD5 ve bcrypt ayrı ayrı). Kaynak: § 6'daki tablo. |
| `run` | düğme | Sözlük saldırısını başlat | Sızmış parola listesindeki kelimeleri sırayla dener. | Mevcut |
| `mfa` | aç/kapa **(yeni)** | Multi-Factor Authentication | Paroladan sonra telefondaki ikinci doğrulama istenir. | **Yeni:** Tablonun sağında `Giriş denemesi` sütunu var. Kırılan her parola için saldırgan giriş dener; Multi-Factor Authentication kapalıysa `Girdi ✕`, açıksa `İkinci adımda durdu 🛡` yazar. Açılınca mevcut kırık satırlar anında güncellenir. |

> **Not:** `mfa` yalnızca kod kimliğidir; ekranda her zaman "Multi-Factor Authentication" yazar. `check:terms` kod kimliklerini taramaz. Taradığı için bir sorun çıkarsa kimlik `ikinci` yapılır.

- **Ayrıntı kartları:**
  - **Salt + bcrypt:**
    - Ne? Kullanıcıya özel rastgele değer ve kasıtlı yavaş Hash.
    - Neye karşı? Sızan Hash’lerin hızlı kırılmasına.
    - Açınca? Aynı parolalar farklı görünür, her tahmin binlerce kat yavaşlar.
  - **Multi-Factor Authentication:**
    - Ne? İkinci doğrulama adımı.
    - Neye karşı? Çalınan ya da kırılan parolayla girişe.
    - Açınca? Parola bilinse bile ikinci adım olmadan girilemez.

**Günlük**
- `run:md5`: Saldırgan: MD5 Hash’lerine sözlük saldırısı → 123456, qwerty123, galatasaray kırıldı. Çünkü MD5 saniyede milyarlarca denemeye izin veriyor.
- `run:bcrypt`: Saldırgan: aynı sözlük bcrypt’e → yalnızca ilk kelimeler denenebildi; 123456 yine kırıldı.
- `mode:bcrypt`: Sen: Salt + bcrypt seçtin → aynı parolalar artık farklı Hash’e sahip, deneme hızı 10.000/sn.
- `sample`: Sen: “{örnek}” seçtin → MD5’te {t1}, bcrypt’te {t2}.
- `login:in`: ⚠ Saldırgan kırılan parolayla {kullanıcı} hesabına girdi.
- `login:mfa`: 🛡 Saldırgan parolayı biliyor ama ikinci doğrulama adımında durdu.

**Durum:**
- Kırılan parolayla giriş varsa: SALDIRI BAŞARILI.
- Multi-Factor Authentication açıksa: ENGELLENDİ, "Parola kırılsa da ikinci adım geçilemiyor".
- bcrypt açık, Multi-Factor Authentication kapalıysa: KISMEN, "Yavaşladı ama 123456 kırıldı".

**Görevler**

| # | Metin | Tür | Kabul | `done` |
|---|---|---|---|---|
| t1 | (aynı) | yönlendirici | | (aynı) |
| t2 | `Saldırıyı yavaşlatacak saklama yöntemini seç ve saldırıyı tekrar başlat.` | **hedef** | bcrypt ile bir saldırı bitti | bcrypt saldırıyı yavaşlattı ama 123456 yine kırıldı. |
| t3 | `123456 kırılsa bile hesaba girilmesini engelle.` | **hedef** | `mfa` açıkken bir giriş denemesi durdu | Multi-Factor Authentication açık: parola bilinse de giriş yapılamadı. |

- **t2 ipucu:** Tablodaki Hash’lerin nasıl saklandığını değiştir.
- **t3 ipucu:** Parolanın tek başına yetmediği bir giriş düşün.

**Meydan okumalar**
1. Örnek parolalardan bcrypt ile bile en çabuk kırılanı ve en zor kırılanı bul.
   - Cevap: En çabuk 123456 (listenin başında). En zor 4 kelimelik cümle ve 16 karakter rastgele.
2. 8 karakter rastgele ile 4 kelimelik cümleyi MD5’te karşılaştır.
   - Cevap: Cümle daha uzun olduğu için çok daha uzun sürer. Uzunluk, karmaşıklıktan daha etkilidir.

---

### K7 · Replay (`labs/replay.js`)

**Canlı döngü**
- Kullanıcı (ali) her 5 sn'de dosya sunucusuna giriş yapar. Saldırgan port yansıtmayla her girişin kopyasını kaydeder.
- Saldırganın kayıt listesi görünür: son 3 kayıt ve her birinin yaşı ("4 sn önce", "31 sn önce").

**Kontroller**

| id | Tür | Etiket | `info` | Anında etki |
|---|---|---|---|---|
| `replay` | düğme | Son kaydı tekrar gönder | Saldırgan kaydettiği en yeni giriş mesajını olduğu gibi sunucuya yollar. | Mevcut |
| `replayOld` | düğme **(yeni)** | 30 sn’den eski kaydı gönder | En eski kaydı yollar. | Zaman damgasının etkisini gösterir. |
| `nonce` | aç/kapa | Nonce | Sunucu her girişe tek kullanımlık sayı verir; kullanılmış sayı reddedilir. | **Yeni:** Site deneme oynatmaz. Bir sonraki girişte (≤ 5 sn) sunucudan kullanıcıya `nonce 7A3F` paketi gider; mesaj başlığında nonce görünür. |
| `ts` | aç/kapa **(yeni)** | Zaman damgası | Sunucu 30 sn’den eski mesajı reddeder. | Kayıt listesinde 30 sn'yi geçen kayıtlar `süresi doldu` diye griye döner. |
| `pth` | düğme **(yeni)** | Çalınan Hash ile gir | Saldırgan ele geçirdiği bilgisayardan aldığı NT Hash ile NTLM girişi yapar. | Anlatımdaki pass-the-hash akışının kısa hâli |
| `kerb` | aç/kapa **(yeni)** | Kerberos (NTLM kapalı) | Sunucu NTLM girişini kabul etmez; yalnızca Kerberos bileti geçer. | `pth` denemesi kalkanda düşer. |

- **Ayrıntı kartları:**
  - **Nonce:**
    - Ne? Bir kez kullanılan rastgele sayı.
    - Neye karşı? Mesajın tekrar gönderilmesine.
    - Açınca? Her giriş farklı olur; kopya reddedilir.
  - **Zaman damgası:**
    - Ne? Mesajın üretildiği an.
    - Neye karşı? Eski mesajların kullanılmasına.
    - Açınca? 30 sn’den eski kopya reddedilir; ama hızlı tekrar geçebilir.
  - **Kerberos:**
    - Ne? Bilet tabanlı Windows kimlik doğrulaması.
    - Neye karşı? Pass-the-hash’e.
    - Açınca? Çalınan NT Hash ile NTLM girişi yapılamaz.

**Günlük**
- `cap`: Saldırgan: ali’nin giriş mesajını kaydetti.
- `replay:ok`: ⚠ Saldırgan kaydı tekrar gönderdi → sunucu kabul etti. Çünkü mesajın taze olup olmadığına bakılmıyor.
- `replay:nonce`: 🛡 Tekrar gönderilen mesaj reddedildi. Çünkü içindeki nonce daha önce kullanılmış.
- `replay:ts`: 🛡 31 sn’lik kopya reddedildi. Çünkü zaman damgası 30 sn’den eski.
- `replay:ts-fast`: ⚠ 4 sn’lik kopya kabul edildi. Çünkü zaman damgası tek başına hızlı tekrarı durdurmuyor.
- `pth:ok`: ⚠ Saldırgan parolayı bilmeden NTLM ile girdi. Çünkü NTLM cevabı Hash’ten hesaplanıyor.
- `pth:kerb`: 🛡 NTLM girişi reddedildi; Kerberos zorunlu.

**Durum:**
- Tekrar ya da pass-the-hash başarılıysa: SALDIRI BAŞARILI.
- Yalnızca zaman damgası açıksa: KISMEN, "Eski kopyalar duruyor, hızlı tekrar geçiyor".
- Nonce açıksa: ENGELLENDİ.

**Görevler**

| # | Metin | Tür | Kabul | `done` |
|---|---|---|---|---|
| t1 | `Saldırganın bir giriş mesajı kaydetmesini bekle.` | yönlendirici | ilk kayıt (canlı döngü 5 sn) | Saldırgan giriş mesajının bir kopyasını yakaladı. |
| t2 | `**Son kaydı tekrar gönder**’e bas.` | yönlendirici | kabul edildi | Sunucu eski mesajı kabul etti: replay başarılı. |
| t3 | `Kaydedilen mesajların tekrar kabul edilmesini engelle.` | **hedef** | `nonce` açıkken bir tekrar reddedildi | Nonce açık: tekrar gönderilen mesaj reddedildi. |

- **t3 ipucu:** Her giriş mesajını bir kez kullanılabilir yap.
- **Özel durum:** Yalnızca zaman damgasıyla t3 tamamlanmaz. Öğrenci yalnızca `ts` ile denerse günlüğe `replay:ts-fast` satırı düşer ve durum KISMEN olur. Bu bilinçli bir öğretim anıdır.

**Meydan okumalar**
1. Zaman damgası açıkken tekrar saldırısını yine başar.
   - Cevap: “Son kaydı tekrar gönder” ile 30 sn dolmadan gönder. Zaman damgası tek başına yetmez.
2. Çalınan Hash ile girişi engelle.
   - Cevap: Kerberos’u aç (NTLM kapalı). Nonce bu saldırıyı durdurmaz, çünkü NTLM cevabı her seferinde Hash’ten yeniden hesaplanır.

---

### K8 · Hijacking (`labs/cookie.js`)

**Canlı döngü**
- Kurban her 6 sn'de forum sayfasını yeniler (yeni aç/kapa `Kurban sitede`, varsayılan açık).
- Her yenilemede yorumun içindeki gizli betik çalışır ve Cookie'yi okumaya çalışır.

**Sahneye yeni öğe: açık Wi-Fi dinleyicisi (Secure için)**
- Kurbanın sağına bir `Açık Wi-Fi` bulutu ve onu dinleyen ikinci bir saldırgan düğümü ("Wi-Fi dinleyicisi") eklenir.
- Yeni düğme: `Kurban http:// bağlantısına tıklasın`. Kurban şifresiz bir bağlantıyı açar ve istek bulutun içinden siteye gider.
  - `Secure` **kapalıysa** Cookie isteğe eklenir; dinleyici onu okur, kart dinleyiciye uçar.
  - `Secure` **açıksa** Cookie isteğe eklenmez; istekte "Cookie: (gönderilmedi)" görünür.

**SameSite (Öncelik 2): kötü site senaryosu**
- Sahneye `kötü-site.example` düğmesi eklenir: `Kurban başka sekmede kötü siteyi açsın`. Kötü site, foruma kurbanın adına "e-posta adresini değiştir" isteği gönderir (CSRF).
  - `SameSite` **kapalıysa** tarayıcı Cookie'yi ekler ve işlem gerçekleşir: hesap ayarlarında e-posta değişir.
  - `SameSite` **açıksa** Cookie eklenmez; forum isteği reddeder.
- Zaman yetmezse SameSite aç/kapası **tamamen kaldırılır** (yarım bırakılmaz) ve ILERLEME.md'ye not düşülür.

**Kontroller**

| id | Tür | Etiket | `info` | Anında etki |
|---|---|---|---|---|
| `reload` | düğme | Sayfayı yenile | Kurban forumu şimdi yeniler; yorumdaki betik çalışır. | Mevcut |
| `use` | düğme | Çalınan Cookie’yi kullan | Saldırgan çalınan Cookie’yi kendi tarayıcısına ekleyip siteyi açar. | Mevcut |
| `logout` | düğme | Çıkış yap | Kurban çıkış yapar; sunucu oturumu siler. | Mevcut. Ek: saldırgan içerideyse **anında** dışarı atılır ve sayfası "Oturum geçersiz" olur. |
| `http` | düğme **(yeni)** | Kurban http:// bağlantısına tıklasın | Kurban şifresiz bir bağlantı açar; açık Wi-Fi’da trafik dinlenebilir. | Yukarıdaki akış |
| `csrf` | düğme **(yeni, Öncelik 2)** | Kurban kötü siteyi açsın | Başka bir site, kurbanın adına foruma istek gönderir. | Yukarıdaki akış |
| `httponly` | aç/kapa | HttpOnly | Sayfadaki betikler Cookie’yi okuyamaz. | **Yeni:** Site deneme oynatmaz. Cookie tablosundaki `HttpOnly` sütunu ✓ olur. Bir sonraki yenilemede (≤ 6 sn) betiğin okuduğu değer `""` olarak sahnede yazılır. |
| `secure` | aç/kapa | Secure | Cookie yalnızca şifreli (HTTPS) bağlantıda gönderilir. | Tablo ✓. Bir sonraki `http` tıklamasında Cookie gönderilmez. Açılırken Wi-Fi dinleyicisinin üstünde "Cookie’yi göremeyecek" notu belirir. |
| `samesite` | aç/kapa (Öncelik 2) | SameSite | Başka siteden gelen isteklere Cookie eklenmez. | `csrf` akışında Cookie eklenmez. |

- **Ayrıntı kartları:**
  - **HttpOnly:**
    - Ne? Cookie’yi JavaScript’ten gizleyen işaret.
    - Neye karşı? XSS ile Cookie çalınmasına.
    - Açınca? Betik Cookie’yi okuyamaz.
  - **Secure:**
    - Ne? Cookie’yi yalnızca HTTPS’e bağlayan işaret.
    - Neye karşı? Şifresiz ağda dinlenmeye.
    - Açınca? http:// isteğinde Cookie gönderilmez.
  - **SameSite:**
    - Ne? Cookie’yi yalnızca kendi sitesinden gelen isteklere bağlayan işaret.
    - Neye karşı? Başka sitenin senin adına istek göndermesine (CSRF).
    - Açınca? Kötü sitenin isteği Cookie’siz gider, reddedilir.
  - **Çıkış yap:**
    - Ne? Sunucuda oturumu sonlandırmak.
    - Neye karşı? Çalınmış Cookie’nin kullanılmasına.
    - Basınca? O Cookie artık geçersiz.

**Günlük**
- `xss:stolen`: ⚠ Kurban sayfayı açtı → betik Cookie’yi okuyup saldırgana gönderdi. Çünkü Cookie HttpOnly değil.
- `xss:blocked`: 🛡 Betik çalıştı ama Cookie’yi okuyamadı. Çünkü HttpOnly açık.
- `use:in`: ⚠ Saldırgan çalınan Cookie ile girdi → parola sorulmadı. Çünkü sunucu yalnızca Cookie’ye bakıyor.
- `use:invalid`: 🛡 Çalınan Cookie reddedildi. Çünkü oturum sonlandırılmış.
- `http:sniffed`: ⚠ Kurban http:// açtı → Cookie şifresiz gitti, Wi-Fi dinleyicisi okudu.
- `http:secure`: 🛡 Kurban http:// açtı → Cookie gönderilmedi. Çünkü Secure açık.
- `csrf:ok`: ⚠ Kötü site kurbanın adına e-posta adresini değiştirdi. Çünkü tarayıcı Cookie’yi ekledi.
- `csrf:blocked`: 🛡 Kötü sitenin isteği Cookie’siz gitti → forum reddetti.
- `logout`: Kurban çıkış yaptı → sunucu oturumu sildi.

**Durum:**
- Saldırgan içerideyse ya da Cookie dinlendiyse: SALDIRI BAŞARILI.
- HttpOnly açık, Secure kapalıysa: KISMEN, "Betik okuyamıyor ama şifresiz ağda dinlenebilir".
- Bütün yollar kapalıysa: ENGELLENDİ.

**Görevler**

| # | Metin | Tür | Kabul | `done` |
|---|---|---|---|---|
| t1 | (aynı) | yönlendirici | | (aynı). HttpOnly açıksa görevin altında ipucu çıkar (sessiz kapatma yok). |
| t2 | (aynı) | yönlendirici | | (aynı) |
| t3 | `Betiğin kurbanın Cookie’sini çalmasını engelle.` | **hedef** | `httponly` açıkken bir yenilemede Cookie sızmadı | HttpOnly açık: betik Cookie’yi okuyamadı. |

- **t3 ipucu:** Cookie’nin betiklerden saklanmasını sağlayan işareti bul.

**Meydan okumalar**
1. Kurban açık Wi-Fi’da http:// bağlantısına tıklarken Cookie’yi koru.
   - Cevap: Secure. HttpOnly betiğe karşıdır, ağ dinlemeye karşı değil.
2. Saldırgan içerideyken onu dışarı at.
   - Cevap: Kurban “Çıkış yap”a basar; sunucu oturumu siler ve çalınan Cookie geçersiz olur.

---

### K9 · Zero-Day (`labs/patch.js`)

**Kontroller**

| id | Tür | Etiket | `info` | Anında etki |
|---|---|---|---|---|
| `delay` | kaydırıcı **(yeni)** | Yama gecikmesi | Yama yayımlandıktan kaç gün sonra kurumda yükleneceği (0–120 gün). | Bırakınca simülasyon **kendiliğinden** baştan oynar (~4 sn). Zaman çizgisinde "Yamayı yüklediğin gün" işareti kayar. |
| `d0` `d14` `d90` | düğme (hazır ayar) | Hemen · 14 gün test · 90 gün ertele | Kaydırıcıyı o güne getirip oynatır. | Mevcut |
| `seg` | aç/kapa | Ağ bölümleme | Ağ birbirinden ayrı bölümlere bölünür; solucan bir bölümden diğerine zor geçer. | **Yeni:** Değişince son senaryo **kendiliğinden** yeniden oynar. Bölüm sınırları yeşil kesikli çizgilerle anında çizilir. |
| `edr` | aç/kapa | EDR | Bilgisayardaki şüpheli davranışı izleyip süreci durduran güvenlik yazılımı. | Değişince yeniden oynar. Bilgisayarlarda mavi `E` rozetleri anında belirir. |

- **Ayrıntı kartları:**
  - **Yama gecikmesi:**
    - Ne? Test ve onay için beklenen süre.
    - Neye karşı? (ayar)
    - Değiştirince? Solucan 159. günde gelir; yama ondan önce yüklenmeliydi.
  - **Ağ bölümleme:**
    - Ne? Ağı birbirinden yalıtılmış parçalara bölmek.
    - Neye karşı? Solucanın ağ içinde yayılmasına.
    - Açınca? Bir bölüm düşse de diğerleri korunur.
  - **EDR:**
    - Ne? Davranış izleyen uç nokta güvenliği.
    - Neye karşı? Bilinmeyen (zero-day) saldırılara.
    - Açınca? Şüpheli şifreleme süreçleri durdurulur, bazı bilgisayarlar kurtulur.

**Günlük**
- `sim`: Yama gün {p}’de yüklendi, solucan gün 159’da geldi → {n} / 40 bilgisayar düştü.
- `sim:safe`: 🛡 Yama solucandan önce yüklendi (gün {p} < 159) → hiçbir bilgisayar etkilenmedi.
- `seg:on`: Sen: ağ bölümlemeyi açtın → solucan yalnızca bir bölümde yayıldı.
- `edr:on`: Sen: EDR’yi açtın → bazı bilgisayarlarda şifreleme durduruldu.
- `window`: ℹ Zero-day penceresi 70 gün sürdü (gün 30–100); bu sürede yama yoktu.

**Durum:**
- 40 bilgisayar düştüyse: SALDIRI BAŞARILI.
- 1–39 düştüyse: KISMEN, "{n} bilgisayar düştü".
- 0 ise: ENGELLENDİ.

**Görevler**

| # | Metin | Tür | Kabul | `done` |
|---|---|---|---|---|
| t1 | (aynı: 90 gün ertele) | yönlendirici | | (aynı). Bölümleme ya da EDR açıksa görevin altında "Önce ikisini de kapat" ipucu çıkar. |
| t2 | `Kurumda hiçbir bilgisayarın düşmemesini sağla.` | **hedef** | 0 düşen (gecikme ≤ 58 gün) | Yama solucandan önce yüklendi; hiçbir bilgisayar etkilenmedi. |

- **t2 ipucu:** Solucanın geldiği günü zaman çizgisinde bul.

**Meydan okumalar**
1. Yamayı en geç kaç gün erteleyebilirsin?
   - Cevap: 58 gün. Yama gün 100’de çıktı, solucan gün 159’da geldi.
2. 90 gün erteleyip bilgisayar kaybını en aza indir.
   - Cevap: Ağ bölümleme ve EDR’yi birlikte aç. Kayıp 40’tan 4’e iner ama sıfır olmaz.

---

### K10 · Memory / Buffer (`labs/stack.js`)

**Kontroller**

| id | Tür | Etiket | `info` | Anında etki |
|---|---|---|---|---|
| `input` | girdi + Çalıştır | (mevcut) | Programa bir ad yaz; 16 bayttan uzunsa taşar. | Yazarken bayt sayacı canlı güncellenir (`11 / 16 bayt`); 16'yı geçince sayaç kırmızı olur. |
| `long` | düğme | Uzun girdi ile çalıştır | 40 baytlık “AAAA…” girdisiyle çalıştırır. | Mevcut |
| `aimed` | düğme **(yeni)** | Hedefli girdi ile çalıştır | 20 bayt dolgu ve sonuna admin_paneli() adresi yazılmış girdi. | Anlatımdaki b3 akışı: dönüş adresi admin_paneli()'ne döner. |
| `canary` | aç/kapa | Stack canary | Dönüş adresinin önüne rastgele değer konur; bozulursa program durur. | **Yeni:** Site yeniden çalıştırmaz. Stack kulesinde canary katı **anında** eklenir ya da kalkar. |
| `aslr` | aç/kapa **(yeni)** | ASLR | Bellek adresleri her çalıştırmada değişir. | Bellek haritasındaki bloklar anında karışır; admin_paneli() adresi yeni değeri gösterir. |
| `safe` | aç/kapa **(yeni)** | Güvenli kopyalama | Program girdiyi 16 baytla sınırlar (gets yerine fgets). | Kaynak kod panelinde `gets(ad)` satırı anında `fgets(ad, 16, stdin)` olur. |

- **Sonuç tablosu** (kodlanacak mantık):

| Girdi | Önlem yok | Canary | ASLR | Güvenli kopyalama |
|---|---|---|---|---|
| Kısa | Normal | Normal | Normal | Normal |
| Uzun (AAAA) | Çöker | Durdurulur (stack smashing detected) | Çöker | Kesilir, normal döner |
| Hedefli | admin_paneli() | Durdurulur | Adres boşluğa düşer, çöker | Kesilir, normal döner |

- **Ayrıntı kartları:**
  - **Stack canary:**
    - Ne? Dönüş adresinin önündeki bekçi değer.
    - Neye karşı? Stack taşmasına.
    - Açınca? Taşma fark edilir, program durdurulur.
  - **ASLR:**
    - Ne? Adres rastgeleleştirme.
    - Neye karşı? Belirli bir adrese atlatmaya.
    - Açınca? Saldırganın yazdığı adres boşluğu gösterir; program yine çökebilir.
  - **Güvenli kopyalama:**
    - Ne? Uzunluğu sınırlayan kopyalama.
    - Neye karşı? Taşmanın kendisine.
    - Açınca? Fazla baytlar hiç yazılmaz. Kökten çözüm budur.

**Günlük**
- `ok`: Girdi {n} bayt → 16 bayta sığdı, program normal döndü.
- `crash`: ⚠ Girdi {n} bayt → dönüş adresi ezildi, program çöktü. Çünkü gets uzunluğa bakmıyor.
- `aimed`: ⚠ Hedefli girdi → dönüş adresi admin_paneli()’ne çevrildi. Çünkü son 4 bayt adres olarak okundu.
- `canary`: 🛡 Canary bozuldu → program saldırıyı fark edip durdu.
- `aslr`: 🛡 Hedef adres bu çalıştırmada başka yerdeydi → atlama boşluğa düştü (program yine çöktü).
- `safe`: 🛡 Güvenli kopyalama girdiyi 16 baytta kesti → taşma olmadı.

**Durum:**
- admin_paneli()'ne atladıysa: SALDIRI BAŞARILI.
- Çöktüyse: KISMEN, "Saldırgan kodu çalıştıramadı ama program çöktü".
- Canary ile durdurulduysa ya da güvenli kopyalamayla kesildiyse: ENGELLENDİ.

**Görevler**

| # | Metin | Tür | Kabul | `done` |
|---|---|---|---|---|
| t1 | (aynı) | yönlendirici | | (aynı) |
| t2 | (aynı: Uzun girdi) | yönlendirici | | (aynı) |
| t3 | `Hedefli girdinin admin_paneli()’ne ulaşmasını engelle.` | **hedef** | `aimed` çalıştı ve admin_paneli()'ne ulaşmadı | `canary`: Canary bozuldu; program saldırıyı fark edip durdu. `aslr`: ASLR: hedef adres boşluğa düştü. `safe`: Güvenli kopyalama: taşma hiç olmadı. |

- **t3 ipucu:** Ya taşmayı fark et, ya adresi tahmin edilemez yap, ya da taşmayı hiç yaşatma.
- **Görev listesi:** t3'ün üstüne şu yönlendirici satır eklenir: `**Hedefli girdi ile çalıştır**’a bas` (görev değil, açıklama).

**Meydan okumalar**
1. Hedefli girdiyle programın ne ele geçirilmesine ne de çökmesine izin ver.
   - Cevap: Canary ya da güvenli kopyalama. ASLR adresi bozar ama program yine çöker.
2. Üç önlemden hangisi taşmanın kendisini önler?
   - Cevap: Güvenli kopyalama. Canary ve ASLR taşma olduktan sonra devreye girer.

---

### Final · Saldırı zinciri (`labs/chain.js`)

- Kartların açıklaması (`desc`) zaten var; kartın altında kalıcı olarak görünür.
- **Günlük:** Oynatma bittikten sonra her halka için bir satır yazılır:
  - `Halka 2 (Çalınan parola): Multi-Factor Authentication kesti.`
  - `Halka 3 (Cookie): kesen savunma yok → saldırgan devam etti.`
  - `DAI: bu zincirde ARP kullanılmadığı için etkisiz.`
- **Durum:** Zincir kırılmadıysa SALDIRI BAŞARILI; kırıldıysa ENGELLENDİ, "Zincir {n}. halkada kırıldı".
- **Meydan okumalar:**
  1. İki savunmayla zinciri en erken nerede kırabilirsin?
     - Cevap: E-posta filtresi tek başına 1. halkada kırar.
  2. Hiçbir işe yaramayan savunmayı bul.
     - Cevap: DAI. Bu zincirde ARP saldırısı yok; önlem saldırıya göre seçilmeli.

---

## 3. Gerçek olaylar: ayrıntılı sayfalar (Öncelik 1)

### 3.1 Yeni düzen (`incident` adımı)

- **Ana olay** üç beat'tir:
  1. **Ne oldu?** Başlık, tarih, yer, büyük sayı ve 3–4 cümlelik anlatım (`story`). Sağda olayın yeniden çizilmiş görseli (§ 3.3).
  2. **Zaman çizelgesi:** 3–5 noktalı yatay çizgi (`timeline`), noktalar sırayla belirir.
  3. **Bu konuyla bağı:** İki kutu ("Kullanılan zayıflık" ve "İşe yarayacak önlem"), altında tek satırlık **Ders** ve **Kaynaklar** bağlantıları.
- **İkinci olay** (varsa) dördüncü beat'tir ve bugünkü kısa kart biçiminde kalır.
- **Kaynaklar:** Her bağlantı yeni sekmede açılır (`target="_blank" rel="noopener"`). Bağlantı metni yayının adıdır, örneğin "GitHub mühendislik blogu".
- **Metin sınırları:** `story` ≤ 4 cümle ve ≤ 75 kelime; zaman çizelgesi maddesi ≤ 14 kelime; ders ≤ 20 kelime.
- **Süre:** Olay adımı konu başına 0,25–0,5 dk'dan **0,5–0,75 dk**'ya çıkar. Toplam yaklaşık +2,5 dk; bu süre Radar etkinliği (7 → 5,5) ve quiz'den (5,75 → 4,75) alınır. Ders toplamı 60 dk kalır.

### 3.2 Fotoğraf kuralı

- **Haber fotoğrafı kullanılmaz.** Haber ajanslarının ve gazetelerin fotoğrafları telif kapsamındadır ve site herkese açıktır; kullanma hakkımız yok. Kişi fotoğrafı da kullanılmaz.
- **Yerine:** Her olay için **SVG ile yeniden çizilmiş bir görsel** kullanılır (§ 3.3): trafik grafiği, zaman çizelgesi, harita, ekran benzeri arayüz. Gerçek logolar ve marka arayüzleri birebir kopyalanmaz.
- **İsteğe bağlı fotoğraf (Öncelik 2):** Yalnızca **Wikimedia Commons**'ta lisansı açıkça "Public domain", "CC0", "CC BY" ya da "CC BY-SA" olan, kişi içermeyen bir görsel kullanılabilir. Örnekler: bir sunucu odası ya da bir kurum binasının genel görünümü.
  - Dosya `assets/olaylar/` içine indirilir; CSP `img-src 'self'` olduğu için uzaktan yüklenmez.
  - Görselin altına yazar, lisans ve kaynak bağlantısı yazılır.
  - Lisansı doğrulanamayan görsel kullanılmaz.
  - Kullanılan her görsel ILERLEME.md'ye lisansıyla listelenir.

### 3.3 Olay metinleri

#### K1 · GitHub, 28 Şubat 2018
- **Sayı:** `1,35 Tbps`, altında `126,9 milyon paket/sn`.
- **Ne oldu?** 28 Şubat 2018’de GitHub, o güne kadar kamuya açıklanan en büyük DDoS saldırısıyla karşılaştı. Saldırı bir Botnet değil, internete açık bırakılmış memcached sunucularını kullanan bir yükseltme saldırısıydı. GitHub yaklaşık on dakika erişilemez ya da kesintili hâle geldi. Trafiği Akamai Prolexic temizleme hizmetine yönlendirince saldırı birkaç dakikada etkisiz kaldı.
- **Zaman çizelgesi:**
  - `17:21 UTC` Saldırı başlıyor; GitHub erişilemez hâle geliyor.
  - `17:26` Trafik Akamai’nin temizleme ağına yönlendiriliyor.
  - `17:30` Saldırı etkisiz; tepe değer 1,35 Tbps.
  - `18:00 sonrası` Yaklaşık 400 Gbps’lik ikinci dalga da süzülüyor.
- **Kullanılan zayıflık:** İnternete açık memcached sunucuları ve sahte kaynak adresi.
- **İşe yarayacak önlem:** Trafik temizleme (CDN), açık sunucuları kapatmak, BCP38.
- **Ders:** Hacim saldırısında belirleyici olan, saldırıdan büyük kapasiteye ne kadar hızlı geçildiğidir.
- **Görsel:** Bit/sn zaman serisi grafiği. 17:21'de dik yükseliş, 1,35 Tbps tepe, 17:26'da "Akamai’ye yönlendirildi" işareti, düşüş, 18:00 sonrası 400 Gbps'lik ikinci tepe. Eksenler Türkçe.
- **Kaynaklar:**
  - GitHub mühendislik blogu, “February 28th DDoS Incident Report”: https://github.blog/news-insights/company-news/ddos-incident-report/
  - WeLiveSecurity (ESET), 2 Mart 2018: https://welivesecurity.com/2018/03/02/github-knocked-briefly-offline-biggest-ddos-attack
- **İkinci olay:** Rekor, 2025 (mevcut kart aynen kalır).

#### K2 · Panix, Eylül 1996
- **Sayı:** `6 Eylül 1996`.
- **Ne oldu?** New York’un ilk internet servis sağlayıcılarından Panix, 6 Eylül 1996’da rastgele sahte kaynak adresli SYN paketleriyle saldırıya uğradı. Sunucuların bağlantı kuyrukları doldu ve müşteriler günlerce hizmet alamadı. Saldırı kodu kısa süre önce hacker dergilerinde yayımlanmıştı; isteyen herkes kullanabiliyordu. Panix, böyle bir saldırıya uğradığını kamuya açıklayan ilk kurum oldu.
- **Zaman çizelgesi:**
  - `Ağustos–Eylül 1996` SYN flood kodu dergilerde yayımlanıyor.
  - `6 Eylül` Panix’e saldırı başlıyor.
  - `9–17 Eylül` Ağ yöneticileri e-posta listelerinde çözüm arıyor; sahte adresler filtrelenemiyor.
  - `Eylül 1996 sonrası` İşletim sistemlerine SYN cookies ve kuyruk iyileştirmeleri ekleniyor.
- **Kullanılan zayıflık:** TCP’nin ACK gelmeden yer ayırması ve sahte kaynak adres.
- **İşe yarayacak önlem:** SYN cookies; ISP’lerde kaynak adres filtresi (BCP38).
- **Ders:** Protokolün tasarımındaki tek bir varsayım, bütün bir şirketi günlerce durdurabilir.
- **Görsel:** 1996 tarzı monokrom terminal; `SYN_RECV` satırları ekranı doldurur, sağda dolu bir kuyruk göstergesi. Bir de stilize "e-posta listesi" kutusu: konu satırı "SYN floods" ve tarih. Metin bizim özetimizdir, alıntı değildir.
- **Kaynaklar:**
  - Alexis Rosen (Panix), “Understanding and Defending Against SYN Attacks”, DIMACS: https://archive.dimacs.rutgers.edu/Workshops/Threats/Rosen.html
  - NANOG e-posta listesi arşivi, Eylül 1996: https://mailman.nanog.org/pipermail/nanog/1996-September/115427.html
  - RFC 4987: https://www.rfc-editor.org/rfc/rfc4987

#### K3 · Sahte tedarikçi e-postaları, 2013–2015
- **Sayı:** `100 milyon $+`.
- **Ne oldu?** Litvanyalı Evaldas Rimasauskas, Google ve Facebook’un gerçekten çalıştığı Tayvanlı donanım üreticisi Quanta Computer gibi davrandı. Sahte e-posta adresleri, sahte faturalar ve sözleşmelerle iki şirketin çalışanlarını 2013–2015 arasında 100 milyon dolardan fazla ödeme yapmaya ikna etti. Para Doğu Avrupa’daki banka hesaplarına aktarıldı. Rimasauskas 2019’da suçunu kabul etti.
- **Zaman çizelgesi:**
  - `2013` Quanta ile aynı adı taşıyan bir şirket kuruluyor.
  - `2013–2015` Sahte adreslerden fatura e-postaları gönderiliyor; ödemeler yapılıyor.
  - `Mart 2017` ABD Adalet Bakanlığı tutuklamayı duyuruyor.
  - `Mart 2019` Rimasauskas suçunu kabul ediyor.
- **Kullanılan zayıflık:** E-postadaki gönderen bilgisine güvenmek; benzer alan adları.
- **İşe yarayacak önlem:** SPF, DKIM, DMARC; ödeme talimatlarını ikinci bir kanaldan doğrulamak.
- **Ders:** Teknik kontroller benzer alan adını yakalamaz; para ve parola isteyen e-posta mutlaka başka kanaldan doğrulanmalı.
- **Görsel:** Stilize bir e-posta ve fatura. Gönderen satırında gerçek ve sahte alan adı yan yana, farklı harfleri vurgulu. Faturanın üstünde büyük "ÖRNEK" filigranı. Gerçek şirket logosu yok.
- **Kaynaklar:**
  - NPR, 25 Mart 2019: https://www.npr.org/2019/03/25/706715377
  - Fortune, 27 Nisan 2017: https://fortune.com/2017/04/27/facebook-google-rimasauskas
- **İkinci olay:** Gmail ve Yahoo, 2024 (mevcut kart).

#### K4 · Kaminsky DNS açığı, 2008
- **Sayı:** `8 Temmuz 2008`.
- **Ne oldu?** Güvenlik araştırmacısı Dan Kaminsky, DNS’in tasarımında, önbellek zehirlemeyi çok kolaylaştıran bir yol buldu. Saldırgan var olmayan alt alan adlarını sorgulatarak tahmin yarışını tekrar tekrar başlatabiliyordu. Kaminsky açığı aylarca gizli tuttu. Microsoft, Cisco ve ISC gibi üreticilerle birlikte 8 Temmuz 2008’de aynı gün yama yayımlandı.
- **Zaman çizelgesi:**
  - `2008 başı` Kaminsky açığı buluyor.
  - `31 Mart` Üreticiler Microsoft’ta gizli bir toplantıda ortak yama üzerinde anlaşıyor.
  - `8 Temmuz` Bütün büyük DNS yazılımları için aynı gün yama (CERT VU#800113).
  - `Ağustos` Ayrıntılar Black Hat konferansında açıklanıyor.
- **Kullanılan zayıflık:** DNS cevabının yalnızca 16 bitlik TXID ile eşleşmesi.
- **İşe yarayacak önlem:** Rastgele kaynak port (yamanın kendisi); kalıcı çözüm DNSSEC.
- **Ders:** Protokol açığında tek bir üreticinin yaması yetmez; koordineli açıklama gerekir.
- **Görsel:** Dünya haritasında DNS sunucularını temsil eden noktalar, 8 Temmuz'da aynı anda kırmızıdan yeşile döner. Yanında olasılık göstergesi: 1/65.536 → 1/4,3 milyar.
- **Kaynaklar:**
  - SANS Internet Storm Center, 8 Temmuz 2008: https://isc.sans.edu/diary/Mulitple+Vendors+DNS+Spoofing+Vulnerability/4687
  - Sophos, “Dan Kaminsky Strikes Again With DNS Vulnerability”: https://www.sophos.com/en-us/blog/general-20857
- **İkinci olay:** MyEtherWallet, 2018 (mevcut kart).

#### K5 · SSL stripping, 2009
- **Sayı:** `2009`.
- **Ne oldu?** Güvenlik araştırmacısı Moxie Marlinspike, 2009’da Black Hat konferansında ağda araya giren bir saldırganın HTTPS’i nasıl etkisiz bırakabileceğini gösterdi. Kullanıcı siteye http:// ile girdiğinde saldırgan, sitenin HTTPS’e yönlendirmesini yakalayıp kullanıcıyla şifresiz konuşmaya devam ediyordu. Kullanıcı yalnızca adres çubuğundaki kilidin eksikliğini fark edebilirdi. Bu gösteri, HSTS’in geliştirilmesini hızlandırdı.
- **Zaman çizelgesi:**
  - `Şubat 2009` Black Hat DC’de sslstrip gösterisi.
  - `2012` HSTS standartlaşıyor (RFC 6797).
  - `Bugün` Tarayıcılar HSTS ön yükleme listesiyle büyük siteleri hiç http:// açmıyor.
- **Kullanılan zayıflık:** Man-in-the-Middle konumu ve ilk bağlantının şifresiz olması.
- **İşe yarayacak önlem:** HSTS, DAI, kullanıcı tarafında kilit simgesine bakmak.
- **Ders:** HTTPS’in olması yetmez; tarayıcının ona her zaman zorlanması gerekir.
- **Görsel:** Mevcut mini animasyon (adres çubuğunda https → http, kilit kaybolur, HSTS kalkanı).
- **Kaynaklar:**
  - RFC 6797 (HSTS): https://www.rfc-editor.org/rfc/rfc6797
  - Moxie Marlinspike, Black Hat DC 2009 sunumu (arşiv): https://www.blackhat.com/presentations/bh-dc-09/Marlinspike/BlackHat-DC-09-Marlinspike-Defeating-SSL.pdf

#### K6 · RockYou, Aralık 2009
- **Sayı:** `32 milyon parola`.
- **Ne oldu?** Sosyal ağ uygulamaları geliştiren RockYou’nun veritabanına Aralık 2009’da SQL injection ile girildi. 32 milyondan fazla hesabın parolası düz metin olarak saklanıyordu, yani hiçbir Hash yoktu. Liste internete yayıldı. Imperva’nın analizine göre en yaygın parola 123456’ydı ve 290.731 kişi bunu kullanıyordu.
- **Zaman çizelgesi:**
  - `Aralık 2009` SQL injection açığı bildiriliyor; saldırgan veritabanını ele geçirmiş.
  - `14–16 Aralık` Sızıntı kamuoyuna duyuruluyor.
  - `Ocak 2010` Imperva 32 milyon parolanın analizini yayımlıyor.
  - `Bugün` “rockyou.txt” sözlük saldırılarının standart listesi.
- **Görsel:** En yaygın 5 parolanın yatay çubuk grafiği. Sıra: 123456 · 12345 · 123456789 · Password · iloveyou. Yalnızca bilinen sayılar yazılır: 123456 → 290.731; Password → 61.958; iloveyou → 51.622. Diğer ikisi sırayla, sayısız. Altında not: "Kaynak: Imperva, 2010".
- **Kullanılan zayıflık:** Düz metin saklama, zayıf ve tekrar kullanılan parolalar.
- **İşe yarayacak önlem:** Salt + bcrypt/Argon2id; uzun, tekrar kullanılmayan parola; Multi-Factor Authentication.
- **Ders:** Bir sitenin hatası, aynı parolayı kullanan herkesin bütün hesaplarını tehlikeye atar.
- **Kaynaklar:**
  - The Register, 21 Ocak 2010: https://www.theregister.com/2010/01/21/lame_passwords_exposed_by_rockyou_hack/
  - Dark Reading, 16 Aralık 2009: https://www.darkreading.com/cyberattacks-data-breaches/social-networking-developer-site-database-hacked-in-sql-injection-attack
- **İkinci olay:** Snowflake, 2024 (mevcut kart ve credential stuffing animasyonu).

#### K7 · Microsoft NTLM’den vazgeçiyor, 2024–2026
- **Sayı:** `30+ yıl`.
- **Ne oldu?** NTLM, 1990’lardan beri Windows ağlarında kullanılan bir kimlik doğrulama protokolü. Giriş cevabı parolanın Hash’inden hesaplandığı için tekrar (replay), aktarma (relay) ve pass-the-hash saldırılarına açık. Microsoft, Haziran 2024’te NTLM’in bütün sürümlerini kullanımdan kaldırılan özellikler listesine aldı. Ocak 2026’da da sonraki Windows Server sürümünde varsayılan olarak kapatılacağını duyurdu.
- **Zaman çizelgesi:**
  - `1993` NTLM Windows NT ile geliyor.
  - `2000` Kerberos, Windows 2000 ile varsayılan protokol oluyor; NTLM yedek olarak kalıyor.
  - `Haziran 2024` NTLM kullanımdan kaldırılıyor (deprecated).
  - `Ocak 2026` Varsayılan olarak kapatma planı açıklanıyor.
- **Kullanılan zayıflık:** Tazeliği kontrol edilmeyen ve Hash’e dayanan giriş mesajı.
- **İşe yarayacak önlem:** Kerberos, nonce ve zaman damgası, Credential Guard.
- **Ders:** Eski protokoller yıllarca yedek olarak kalır; saldırganlar en zayıf yolu seçer.
- **Görsel:** Mevcut mini animasyon (NTLM kilidi söner, Kerberos bileti yerine geçer) ve bunun altında 1993–2026 zaman çizgisi.
- **Kaynaklar:**
  - Microsoft Learn, “Deprecated features in the Windows client”: https://learn.microsoft.com/windows/whats-new/deprecated-features
  - Microsoft Windows IT Pro blogu (NTLM duyuruları): https://techcommunity.microsoft.com/category/windows/blog/windows-itpro-blog

> Kodlama aracı: Microsoft bağlantılarının çalıştığını doğrula. Çalışmıyorsa Microsoft'un aynı duyuruya ait güncel sayfasını bul ve kullandığın adresi ILERLEME.md'ye yaz.

#### K8 · Linus Tech Tips, 23 Mart 2023
- **Sayı:** `15 milyon abone`.
- **Ne oldu?** 15 milyondan fazla abonesi olan Linus Tech Tips YouTube kanalı ve iki kardeş kanalı 23 Mart 2023’te ele geçirildi. Bir çalışan, sponsorluk teklifi gibi görünen bir e-postadaki “PDF” dosyasını açtı. Dosya aslında zararlı yazılımdı ve tarayıcıdaki oturum Cookie’lerini kopyaladı. Saldırganlar parola ya da Multi-Factor Authentication gerekmeden kanallara girip kripto dolandırıcılığı yayınları yaptı.
- **Zaman çizelgesi:**
  - `Saldırıdan önce` Sahte sponsorluk e-postası geliyor.
  - `Dosya açılıyor` Zararlı yazılım tarayıcıdaki oturum Cookie’lerini çalıyor.
  - `23 Mart` Kanallar ele geçiriliyor; videolar kaldırılıp dolandırıcılık yayınları açılıyor.
  - `24 Mart` Kanallar geri alınıyor; Linus olayın nasıl olduğunu anlatan bir video yayımlıyor.
- **Kullanılan zayıflık:** Oturum Cookie’sinin taşıyıcı belirteç olması; girişten sonra kimliğin yeniden sorulmaması.
- **İşe yarayacak önlem:** Ek dosyaları açmadan önce doğrulamak, EDR, kısa oturum süresi, hassas işlemde yeniden doğrulama.
- **Ders:** Multi-Factor Authentication girişi korur; giriş yapılmış oturumu korumaz.
- **Görsel:** Stilize bir e-posta ("Sponsorluk teklifi.pdf" eki, dosya simgesinin altında gerçek uzantı ".scr" vurgulu). Ardından bir tarayıcıdan saldırgana uçan Cookie kartı ve "Parola sorulmadı" damgası. YouTube logosu ve arayüzü yok.
- **Kaynaklar:**
  - CyberArk, 27 Mart 2023: https://www.cyberark.com/resources/blog/ltt-attack-targets-session-cookies-to-push-crypto-scam
  - Kaspersky Daily, “Hacking YouTube channels with stolen cookies”: https://www.kaspersky.com/blog/youtubers-takeovers/48375/
- **İkinci olay:** BGP hijacking, 2008 (mevcut kart).

#### K9 · WannaCry, 12 Mayıs 2017
- **Sayı:** `200.000+ bilgisayar`.
- **Ne oldu?** 12 Mayıs 2017’de WannaCry fidye yazılımı bir solucan gibi dünyaya yayıldı. 100’den fazla ülkede 200.000’den fazla bilgisayarın dosyalarını şifreledi. Kullandığı Windows SMB açığının yaması iki ay önce, 14 Mart’ta yayımlanmıştı; yamayı yüklemeyenler etkilendi. İngiltere’de NHS’e bağlı en az 81 kurum etkilendi, binlerce randevu ve ameliyat iptal edildi. Aynı akşam bir araştırmacının bulduğu “kill switch” yayılmayı durdurdu.
- **Zaman çizelgesi:**
  - `14 Mart 2017` Microsoft MS17-010 yamasını yayımlıyor.
  - `Mart–Nisan` NHS Digital kurumları yama için uyarıyor.
  - `12 Mayıs` WannaCry yayılıyor; NHS olağanüstü durum ilan ediyor.
  - `12 Mayıs akşamı` Kill switch etkinleştiriliyor, yayılma duruyor.
- **Kullanılan zayıflık:** Yaması çıkmış ama yüklenmemiş açık (n-day).
- **İşe yarayacak önlem:** Hızlı yama, ağ bölümleme, eski sistemlerden (Windows XP) çıkmak.
- **Ders:** Yamanın yayımlanması yetmez; yüklenmediği her gün bir risktir.
- **Görsel:** Dünya haritasında saat saat yayılan kırmızı noktalar (12 Mayıs). Sağda NHS sayaçları: "81 / 236 kurum", "≈ 19.000 iptal edilen randevu (tahmin)". Fidye ekranının birebir kopyası **yapılmaz**.
- **Kaynaklar:**
  - İngiltere Sayıştayı (NAO), “Investigation: WannaCry cyber attack and the NHS”: https://www.nao.org.uk/reports/investigation-wannacry-cyber-attack-and-the-nhs/
  - NAO özet raporu (PDF): https://www.nao.org.uk/wp-content/uploads/2017/10/Investigation-WannaCry-cyber-attack-and-the-NHS-Summary.pdf
- **Not:** Mevcut kartta "150 ülke" yazıyor; NAO raporu "en az 100 ülke" diyor. Ekranda **"100’den fazla ülke"** kullanılır.
- **İkinci olay:** Stuxnet, 2010 (mevcut kart).

#### K10 · Heartbleed, Nisan 2014
- **Sayı:** `İstek başına 64 KB`, altında `Güvenli sitelerin ≈ %17’si`.
- **Ne oldu?** OpenSSL kütüphanesindeki bir sınır kontrolü eksikliği, Nisan 2014’te Heartbleed adıyla duyuruldu. İstemci “4 bayt gönderiyorum, 64 KB geri yolla” dediğinde sunucu uzunluğu kontrol etmeden belleğinden veri gönderiyordu: parolalar, Cookie’ler, özel anahtar parçaları. Duyurulduğunda güvenli web sitelerinin yaklaşık %17’si etkileniyordu. Kanada Gelir İdaresi saldırıya uğradı ve vergi beyan sistemini günlerce kapattı.
- **Zaman çizelgesi:**
  - `Aralık 2011` Hatalı kod OpenSSL’e giriyor.
  - `Mart–Nisan 2014` Google’dan Neel Mehta ve Codenomicon ekibi açığı ayrı ayrı buluyor.
  - `7 Nisan 2014` Açık ve düzeltilmiş sürüm (1.0.1g) aynı gün yayımlanıyor.
  - `8 Nisan` Kanada Gelir İdaresi sistemini kapatıyor.
- **Kullanılan zayıflık:** İstemcinin bildirdiği uzunluğun doğrulanmaması (okuma taşması).
- **İşe yarayacak önlem:** Sınır kontrolü, bellek güvenli dil, hızlı yama ve sertifika yenileme.
- **Ders:** Tek satırlık bir sınır kontrolü eksikliği, internetin önemli bir bölümünü etkileyebilir.
- **Görsel:** Mevcut mini animasyon (istek 4 bayt / 64 bayt, bellek şeridinden sızan kutular). Ek olarak tek satırlık kod kutusu: `memcpy(bp, pl, payload);` ve "uzunluk kontrolü yok" etiketi.
- **Kaynaklar:**
  - OWASP, “Heartbleed Bug”: https://owasp.org/www-community/vulnerabilities/Heartbleed_Bug
  - Kanada Hazine Kurulu açıklaması, 13 Nisan 2014: https://www.canada.ca/en/news/archive/2014/04/statement-president-treasury-board.html
  - NVD, CVE-2014-0160: https://nvd.nist.gov/vuln/detail/CVE-2014-0160
- **İkinci olay:** Code Red, 2001 (mevcut kart).

### 3.4 Konuşmacı notları (olay adımı)

Her olayın notu: "Önce sayıyı söyleyin. Sonra zaman çizelgesinden 2 noktayı gösterin. Son ekranda bu olayı az önceki laboratuvarla bağlayın: '{Zayıflık}'ı gördük, '{önlem}' olsaydı ne olurdu?" Kodlama aracı bunu her konunun bilgileriyle doldurur.

---

## 4. Öncelikler

| Öncelik | İş |
|---|---|
| **1** (pazar öğlene kadar) | § 1.1–1.7 genel kurallar. § 2'de bütün konuların kontrol açıklamaları, günlük, durum etiketi, canlı döngüler, hedef görevler ve meydan okumalar. Secure senaryosu (açık Wi-Fi). § 3 gerçek olay sayfaları (SVG görseller ve kaynaklar). |
| **2** (vakit kalırsa) | SameSite ve kötü site senaryosu (yetişmezse SameSite kaldırılır). Wikimedia Commons görselleri. |

---

## 5. Kabul testleri

- [ ] Bütün laboratuvarlarda **her kontrolün** altında görünür bir açıklama ve bir `ⓘ` kartı var. Ayarlar açılır kutusu yok; Gelişmiş bölümü açık.
- [ ] Otomatik test: her laboratuvarda her kontrol değiştirildiğinde 1 sn içinde sahnede görünür bir değişiklik oluyor (SVG/DOM farkı) **ve** günlüğe bir satır düşüyor. Değişiklik olmayan kontrol testte hata verir.
- [ ] Hiçbir kontrol işleyicisi yalnızca `paint()` çağırmıyor (`samesite` dahil); kod incelemesiyle doğrulandı.
- [ ] `prep()` hiçbir kontrolü haber vermeden değiştirmiyor. Değiştirdiği her durumda günlükte `ℹ` satırı ve bildirim var.
- [ ] Her konunun son görevi hedef görevi; kabul edilen bütün yollar testte ayrı ayrı denendi ve her biri kendi `done` balonunu gösteriyor.
- [ ] Görevler bitince kontroller toplanmıyor; Serbest deney bölümü ve 2 meydan okuma görünüyor; "Cevabı gör" çalışıyor.
- [ ] Durum etiketi her laboratuvarda doğru durumu gösteriyor (her durum için bir test).
- [ ] Secure: kapalıyken http:// tıklamasında Cookie dinleyiciye gidiyor, açıkken gitmiyor.
- [ ] Gerçek olay adımları 3 beat'li (ikinci olay varsa 4). Zaman çizelgesi ve "Bu konuyla bağı" ekranı var. Bütün kaynak bağlantıları yeni sekmede açılıyor ve **çalışıyor** (otomatik bağlantı testi: HTTP 200 ya da yönlendirme).
- [ ] Sitede haber fotoğrafı ya da kişi fotoğrafı yok. Kullanılan her görselin lisansı ILERLEME.md'de.
- [ ] Ders süresi toplamı 60 dk (Radar 5,5; quiz 4,75).
- [ ] `check:text` (yeni sınırlar), `check:terms`, smoke, test:scenes, test:labs, test:anlatim ve audit (kesik metin dahil) geçiyor.
- [ ] 1280×720 ve 390×844'te bütün Sen dene panelleri ve olay sayfaları kaydırmadan ya da panel içinde düzgün kayarak okunuyor. Panelin içinde kaydırma bu adımlarda serbest.
- [ ] `npm run build` yapıldı, `dist/multi` güncel.
