# V3.7 · Password “Sen dene” laboratuvarı: sıfırdan yeni kurgu

`#parola-dene` baştan yazılır (`labs/hash.js` ve `06-password.js` içindeki `lab`). Konunun diğer adımları değişmez.

## 1. Eski laboratuvarın sorunları

- **Üç ayrı model tek ekrana yığılmış:** (a) sızmış tablonun kırılması, (b) “Örnek parola” seçicisiyle tek bir parolanın tahmini süresi, (c) Multi-Factor Authentication ile giriş. Örnek parola seçmek yalnızca alttaki çubuk grafiği değiştiriyor; tabloyla ilgisi yok.
- **Salt + bcrypt seçmek tabloda görünür bir şey değiştirmiyor:** 123456 ve qwerty123 yine anında kırılıyor; öğrenci “önlem işe yaramadı” sanıyor. Salt’ın asıl etkisi (aynı parolanın farklı Hash vermesi) hiç gösterilmiyor.
- **Saldırganın süresi yok:** Hangi parolanın ne kadar sürede kırıldığı tabloda görünmüyor; süreler yalnızca ayrı bir logaritmik çubukta.
- **Mesajlar çelişiyor:** Durum etiketi ENGELLENDİ derken tabloda dört satır kırmızı “Kırıldı”.
- “Ekran kartlı düzenek” sekiz simgesi ve gri kelime listesi kutusu durağan ve anlamsız.

## 2. Yeni kurgu: “Sızıntıdan hesaba: bir parolanın yolculuğu”

Bir forum sitesinin (`ornek-forum.com`) kullanıcı tablosu sızar. Saldırgan tabloyu kendi bilgisayarında kırmaya çalışır, sonra kırdığı parolalarla kullanıcıların başka bir sitedeki (`ornek-magaza.com`) hesaplarına girmeyi dener (kullanıcılar aynı parolayı orada da kullanıyor). Her aşamanın **tek** bir önlemi vardır:

| Aşama | Ne olur? | Önlem (kontrol) |
|---|---|---|
| **1 · Sızıntı** | Forumun veritabanı saldırganın eline geçer. | `Saklama yöntemi`: Düz metin · MD5 · Salt + bcrypt |
| **2 · Kırma** | Saldırgan ekran kartlarıyla, verilen süre içinde tahmin dener. | `Saldırganın süresi`: 1 saat · 1 gün · 1 ay · 10 yıl |
| **3 · Giriş** | Kırılan parolalar mağaza sitesinde denenir (Credential stuffing). | `Multi-Factor Authentication` (mağaza sitesinde) |

Ekranın tamamı **tek bir tablo** etrafında kurulur: her satır bir kullanıcıdır ve satır soldan sağa üç aşamadan geçer. Öğrenci bir kullanıcının parolasının sızıntıdan hesaba kadar başına geleni tek satırda okur.

## 3. Ekran düzeni

```
┌ Sahne ───────────────────────────────────────────────────────────────────────────────┐
│  ① SIZINTI ──────────────▶  ② KIRMA ─────────────────────▶  ③ GİRİŞ                   │
│  ornek-forum.com veritabanı   Saldırganın bilgisayarı          ornek-magaza.com        │
│                               8 ekran kartı · 100 milyar/sn    Multi-Factor Auth: kapalı│
│                               Geçen süre ▓▓▓▓░░ 14 saat / 1 gün                       │
│ ┌──────────┬───────────────────────────┬──────────────────────────┬─────────────────┐ │
│ │Kullanıcı │ Veritabanında saklanan     │ Kırıldı mı?               │ Giriş           │ │
│ ├──────────┼───────────────────────────┼──────────────────────────┼─────────────────┤ │
│ │ayse.k    │ e10adc3949ba…f883e   ┐aynı │ ✕ 123456 · anında         │ ✕ Girildi       │ │
│ │emre.s    │ e10adc3949ba…f883e   ┘     │ ✕ 123456 · anında         │ ✕ Girildi       │ │
│ │mert.a    │ 3fc0a7acf087…4b8b1         │ ✕ qwerty123 · anında      │ ✕ Girildi       │ │
│ │zeynep.b  │ …                          │ ✕ galatasaray1905 · anında│ ✕ Girildi       │ │
│ │can.d     │ …                          │ ✕ T7#qL9!x · 18 saat      │ ✕ Girildi       │ │
│ │elif.t    │ …                          │ ✓ kırılamadı (≈ 2 yıl)    │ — deneme yok    │ │
│ │deniz.y   │ …                          │ ✓ kırılamadı (≈ 14 trilyon yıl)│ — deneme yok│ │
│ └──────────┴───────────────────────────┴──────────────────────────┴─────────────────┘ │
│  Özet: 5 / 7 parola kırıldı · 5 / 7 hesaba girildi                                     │
└ “Ne oldu?” günlüğü ───────────────────────────────────────────────────────────────────┘
```

- Üstte üç aşama başlığı, aralarında ok. Saldırı oynarken etkin aşamanın başlığı ve tablo sütunu vurgulanır.
- **Sütun 1 (Veritabanında saklanan):** seçilen saklama yöntemine göre:
  - Düz metin: parolanın kendisi (kırmızı arka plan, `düz metin` etiketi).
  - MD5: kısaltılmış Hash. **Aynı Hash’e sahip satırlar** (ayse.k ve emre.s) yan tarafta bir köşeli parantezle bağlanır ve `aynı Hash → aynı parola` yazar.
  - Salt + bcrypt: `$2b$12$` ile başlayan kısaltılmış değer; her satırda farklı. ayse.k ile emre.s artık farklı görünür; parantez kalkar ve kısa süre `Salt: aynı parola, farklı Hash` notu çıkar.
- **Kırma paneli:** tek bir ekran kartı simgesi ×8 yazısıyla ve **hız**: MD5’te `100 milyar tahmin/sn`, bcrypt’te `10.000 tahmin/sn`, düz metinde `kırmaya gerek yok`. Saklama yöntemi değişince hız sayısı yeni değere yuvarlanarak sayar (görünür geri bildirim). Altında **geçen süre çubuğu** (`14 saat / 1 gün`).
- **Sütun 2 (Kırıldı mı?):** oynatma sırasında satırlar kırıldıkları sırayla kırmızıya döner: `✕ parola · süre`. Bütçe içinde kırılamayanlar sonunda yeşil: `✓ kırılamadı (≈ süre)`.
- **Sütun 3 (Giriş):** yalnızca kırılan satırlar için: `✕ Girildi` (kırmızı) ya da Multi-Factor Authentication açıkken `🛡 İkinci adımda durdu` (yeşil). Kırılmayanlar `— deneme yok` (gri).
- **Özet satırı:** `{k} / 7 parola kırıldı · {g} / 7 hesaba girildi`.
- Eski “Örnek parola” seçicisi, sekiz simgeli düzenek, gri kelime listesi kutusu ve logaritmik çubuk grafik **kaldırılır**.

## 4. Kullanıcılar ve süreler (sabit veri)

| Kullanıcı | Parola | Türü | MD5 | Salt + bcrypt |
|---|---|---|---|---|
| ayse.k | 123456 | listenin başı | anında | anında |
| emre.s | 123456 | listenin başı | anında | anında |
| mert.a | qwerty123 | sızmış listede | anında | anında |
| zeynep.b | galatasaray1905 | kelime + yıl | anında | 12 gün |
| can.d | T7#qL9!x | 8 karakter rastgele | 18 saat | 21.000 yıl |
| elif.t | mavi-kedi-balkonda-uyuyor | 4 kelimelik cümle | 2 yıl | 20 milyon yıl |
| deniz.y | 16 karakter rastgele (ekranda `••••••••••••••••`) | 16 karakter rastgele | 14 trilyon yıl | 10²⁰ yıl |

- **Düz metin:** bütün satırlar oynatma başlar başlamaz “kırıldı” sayılır (`düz metin · kırmaya gerek yok`).
- Bir satır, süresi seçilen bütçeye eşit ya da küçükse kırılır. Bütçeler: 1 saat, 1 gün, 1 ay (30 gün), 10 yıl. **Varsayılan: MD5, 1 gün, Multi-Factor Authentication kapalı.**
- Kırılan parola sayıları (doğrulama için):

| | 1 saat | 1 gün | 1 ay | 10 yıl |
|---|---|---|---|---|
| Düz metin | 7 | 7 | 7 | 7 |
| MD5 | 4 | 5 | 5 | 6 |
| Salt + bcrypt | 3 | 3 | 4 | 4 |

- Varsayımlar ⓘ kartında yazar: `Saldırgan 8 ekran kartı kullanıyor: MD5’te saniyede yaklaşık 100 milyar, bcrypt’te (maliyet 12) yaklaşık 10.000 tahmin. Cümledeki kelimeler 50.000 kelimelik bir sözlükten seçilmiş sayıldı. Gerçek süreler donanıma göre değişir; oranlar aynı kalır.`

## 5. Oynatma

- `Saldırıyı başlat`: (1) satırlar forumdan saldırgana kayar (0,8 sn), (2) süre çubuğu 0’dan bütçeye ilerler (yaklaşık 4 sn; ölçek logaritmik, böylece “anında” kırılanlar ilk saniyede, 18 saatlik olan sona doğru kırılır), (3) kırılan satırlar sırayla mağaza sitesinde denenir (her biri 0,3 sn).
- Oynatma bittikten sonra bir kontrol değişirse tablo **1 sn içinde** yeni sonuca geçer: değişen hücreler kısa parlar; ardından yalnızca etkilenen aşama yeniden oynar (saklama ya da süre değiştiyse 2. ve 3. aşama, Multi-Factor Authentication değiştiyse yalnızca 3. aşama). Günlükte satır düşer.
- `Sahneyi sıfırla`: tabloyu sızıntı öncesine döndürür (görevler silinmez).
- Hareketi azalt açıkken kayma ve süre çubuğu animasyonu olmaz, sonuç doğrudan çizilir.

## 6. İçerik (`06-password.js` → `lab`)

### Görevler

| id | Tür | Metin | Kabul | Bitince (balon) |
|---|---|---|---|---|
| t1 | adım | `**Saldırıyı başlat**’a bas ve bir günde hangi parolaların kırıldığını izle.` | oynatma biter | `MD5 çok hızlı: 7 parolanın 5’i bir günde kırıldı ve hepsiyle hesaplara girildi.` |
| t2 | Hedef | `Bir günde kırılan parola sayısını en aza indir.` · ipucu: `Forumun parolaları nasıl sakladığını değiştir.` | saklama = Salt + bcrypt, bütçe = 1 gün, oynatılmış | `bcrypt tahmini milyonlarca kat yavaşlattı; ama listenin başındaki 3 parola yine kırıldı.` |
| t3 | Hedef | `Parolası kırılan kullanıcıların hesaplarına girilmesini engelle.` · ipucu: `Parola bilinse bile girişte istenecek ikinci bir şey düşün.` | Multi-Factor Authentication açık, oynatılmış, en az 1 kırık satır | `Parola kırıldı ama ikinci adım olmadan hiçbir hesaba girilemedi.` |

“Nerede?” ikinci basışta: t2 → Saklama yöntemi; t3 → Multi-Factor Authentication.

### Kontroller ve ⓘ kartları

| id | Tür | Etiket | Altındaki satır | ⓘ · Ne? / Neye karşı? / Sınırı |
|---|---|---|---|---|
| store | seg | `Saklama yöntemi` · `Düz metin` · `MD5` · `Salt + bcrypt` | `Forum parolaları veritabanında nasıl saklıyor?` | Parolanın veritabanındaki biçimi. / Sızan tablonun hızla çözülmesine. / Yaygın parolaları hiçbir yöntem kurtaramaz. |
| budget | seg | `Saldırganın süresi` · `1 saat` · `1 gün` · `1 ay` · `10 yıl` | `Saldırgan tabloyu ne kadar süre kırmaya çalışıyor?` | Saldırganın harcayacağı zaman (önlem değil, ayar). |
| run | düğme | `Saldırıyı başlat` | `Tabloyu sızdırır, kırar ve parolaları mağazada dener.` | (olay) |
| mfa | anahtar | `Multi-Factor Authentication` | `Mağaza sitesi paroladan sonra telefona gelen onayı da ister.` | İkinci doğrulama adımı. / Çalınmış ya da kırılmış parolayla girişe. / Parolayı korumaz; yalnızca girişi korur. |

### “Ne oldu?” günlüğü

| Olay | Satır |
|---|---|
| sızıntı | `⚠ ornek-forum.com’un kullanıcı tablosu sızdı: 7 kullanıcı.` |
| düz metin | `⚠ Parolalar düz metin saklanmış → saldırganın kırması gereken bir şey yok.` |
| MD5 aynı Hash | `⚠ ayse.k ile emre.s’in Hash’i aynı → biri kırılınca ikisi de kırılır.` |
| bcrypt | `🛡 Salt + bcrypt: aynı parolalar farklı görünüyor, tahmin hızı 100 milyardan 10.000’e düştü.` |
| kırma sonu | `⚠ {süre} içinde {k} / 7 parola kırıldı: {liste}.` |
| kırılamayan | `✓ {kullanıcı}: {süre} yetmedi (gerekli ≈ {t}). Uzunluk kazandırdı.` |
| giriş (kapalı) | `⚠ Kırılan parolalar ornek-magaza.com’da denendi → {g} hesaba girildi. Aynı parolayı iki sitede kullanmak bir sızıntıyı ikiye çevirir.` |
| giriş (açık) | `🛡 Parolalar doğruydu ama Multi-Factor Authentication ikinci adımda durdurdu → 0 hesaba girildi.` |
| kontrol değişimi | `ℹ Sen: {kontrol} → {aşama}. aşamadan yeniden oynatılıyor.` |

### Durum etiketi

| Durum | Ne zaman? | Alt satır |
|---|---|---|
| SALDIRI YOK | oynatılmadı | `Saldırıyı başlat’a bas` |
| SALDIRI BAŞARILI | en az 1 hesaba girildi ve kırılan ≥ 5 | `{k} parola kırıldı · {g} hesaba girildi` |
| KISMEN | en az 1 hesaba girildi ve kırılan < 5 | `{k} parola kırıldı · {g} hesaba girildi` |
| ENGELLENDİ | hiçbir hesaba girilmedi | `{k} parola kırıldı ama hiçbir hesaba girilemedi` |

### Meydan okumalar

| id | Metin | Cevap |
|---|---|---|
| c1 (ask) | `MD5’te ayse.k ile emre.s’in Hash’i neden aynı? Salt + bcrypt’te ne değişti?` | `Salt yokken aynı parola hep aynı Hash’i verir; birini kıran ikisini de kırar. Salt her kullanıcıya ayrı rastgele değer eklediği için Hash’ler farklılaşır; her parola ayrı ayrı kırılmak zorunda kalır.` |
| c2 | `Saldırgana 10 yıl ver ve MD5’te hâlâ kırılamayan parolayı bul.` (kabul: MD5 + 10 yıl oynatıldı) | `Yalnızca 16 karakter rastgele (≈ 14 trilyon yıl). 4 kelimelik cümle bile 2 yılda düştü: en etkili önlem uzunluk.` |

### Kontrol sorusu

- Soru: `Parolası kırılmış bir kullanıcının hesabını ne korur?`
- Seçenekler: `Multi-Factor Authentication` (doğru) · `Salt` · `bcrypt`
- Geri bildirim: `Salt ve bcrypt parolanın kırılmasını zorlaştırır; parola kırıldıktan sonra girişi yalnızca ikinci adım durdurur.`

### Kart

- `learned`: `Salt + bcrypt kırmayı yavaşlatır ama yaygın parolalar yine kırılır; kırılan parolaya karşı son engel Multi-Factor Authentication’dır.`

### Ⓘ “Gerçekte”

`RockYou (2009): 32 milyon parola düz metin saklanmıştı; en yaygını 123456 idi. Bu liste bugün sözlük saldırılarında ilk denenen listedir.`

## 7. Telefon

- Tablo yatay sığmazsa her satır kart olur: üstte kullanıcı adı, altında üç aşama alt alta (`Saklanan`, `Kırıldı mı?`, `Giriş`). Aşama başlıkları sahnenin üstünde yatay küçük bir şerit olarak kalır.

## 8. Kabul ölçütleri

- Varsayılanla `Saldırıyı başlat`: 5 kırık, 5 giriş, SALDIRI BAŞARILI, t1 tamamlanır.
- Bölüm 4’teki tablonun 12 hücresinin hepsi testle doğrulanır (`lab-recipes.mjs` → `parola`).
- MD5’te ayse.k ile emre.s’in saklanan değeri aynı ve parantezle bağlı; Salt + bcrypt’te farklı ve parantez yok.
- Saklama yöntemi değişince hız sayısı ve sütun 1 en geç 1 sn’de değişir.
- Salt + bcrypt + 1 gün: 3 kırık → t2 tamamlanır. Multi-Factor Authentication açıkken: 0 giriş, ENGELLENDİ, t3 tamamlanır.
- Durum etiketi ile tablo hiçbir zaman çelişmez (ENGELLENDİ yalnızca hiçbir hesaba girilmediğinde).
- 1024–1920 genişlikte ve 390 px telefonda taşma yok (`npm run smoke`). Mevcut testler geçer.

## 9. Teslim

- ILERLEME.md’ye “v3.7 · Password laboratuvarı yeniden kurgulandı” ve önce/sonra ekran görüntüsü.
- Uygulama raporundaki Password görevleri ve Ek-1 cevapları planlamacı tarafından bu dosyaya göre güncellendi.
