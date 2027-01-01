# V3.6 · Zero-Day “Sen dene” laboratuvarı: sıfırdan yeni kurgu

`#zeroday-dene` baştan yazılır. Eski `labs/patch.js` ve `09-zero-day.js` içindeki `lab` bölümü bu dosyaya göre değiştirilir. Konunun diğer adımları (Nedir?, Kavram, Saldırı, Önlem, Gerçek olay) değişmez; yalnızca DUZELTME_LISTESI.md madde 2’deki zaman çizgisi düzeltmesi ayrıca yapılır ve **bu laboratuvarla aynı zaman çizgisi bileşenini** kullanır.

## 1. Eski laboratuvarın sorunları (kullanıcı geri bildirimi + inceleme)

- Mavi top hangi gecikme seçilirse seçilsin hep gün 180’e gidiyor; topun ne olduğu belli değil.
- “Yamayı yüklediğin gün: 190” yazıyor ama eksen 180’de bitiyor.
- “Yama yayımlandı” ve “Exploit herkese açık” rozetleri eksenin altında, kendi günlerine bağlı olmadan rastgele duruyor.
- “Kurum A” ve “Kurum B” kutuları boş; hiçbir işlevleri yok.
- Üç büyük renkli düğme (Hemen yükle / 14 gün test / 90 gün ertele) eylem düğmesi gibi görünüyor ama aslında aynı kaydırıcının üç değeri.
- Laboratuvar yalnızca yama gecikmesini öğretiyor; bu aslında **n-day**. Konunun adı olan **zero-day**, yani yama yokken ne olacağı hiç denenmiyor.

## 2. Yeni kurgu: “İki saldırı, bir zaman çizgisi”

Öğrenci 40 bilgisayarlı bir kurumun BT sorumlusudur. Aynı açık, aynı zaman çizgisinde iki kez kullanılır:

| Gün | Olay | Ne öğretir? |
|---|---|---|
| 0 | Hata koda girer | Açık uzun süre kimse fark etmeden durabilir. |
| 30 | Saldırgan açığı bulur | Zero-day penceresi başlar; üretici bilmiyor, yama yok. |
| **60** | **Hedefli saldırı (zero-day)** | Bölüm 1’deki bir bilgisayar e-posta ekiyle ele geçirilir. **Yama yoktur;** yalnızca katmanlı savunma işe yarar. |
| 100 | Üretici yamayı yayımlar | Zero-day biter, n-day başlar. Yama açığın yerini herkese de gösterir. |
| 131 | Exploit herkese açılır | Açığı kullanan kod internette yayımlanır; artık herkes kullanabilir. |
| **159** | **Solucan gelir (n-day)** | Yamasız bilgisayarları kendiliğinden tarayıp yayılır. **Zamanında yüklenen yama tamamen durdurur.** |

Ana fikir: **gün 60’ta yamanın hiçbir etkisi yoktur, çünkü yama yoktur; gün 159’da ise tek başına yama yeter.** Öğrenci bunu iki saldırının sonucunu yan yana görerek kendisi bulur.

Günler WannaCry’a göre ölçeklenmiştir: yama (MS17-010) 14 Mart 2017 = gün 100; exploit’in (EternalBlue) sızdırılması 14 Nisan 2017 = gün 131; WannaCry 12 Mayıs 2017 = gün 159. Yama ile solucan arası gerçekte de 59 gündür. Zero-day penceresinin uzunluğu (gün 30–100) temsilîdir.

## 3. Ekran düzeni

```
┌ Sahne ─────────────────────────────────────────────────────────┐  ┌ Görevler / Kontroller ┐
│ ZAMAN ÇİZGİSİ (gün 0–200, tek satır etiketler, üstte)          │  │ 1 Oynat …             │
│  ●Hata   ●Saldırgan  ●Hedefli   ●Yama   ●Exploit  ●Solucan     │  │ 2 Hedef …             │
│   koda     bulur      saldırı    çıkar   açılır    gelir       │  │ 3 Hedef …             │
│  ├──gri──┼────── kırmızı: zero-day · yama yok ──┼─ amber ─┼─yeşil│  │                       │
│                                   ▲ Bugün: gün 87      ⚑ Yaman  │  │ [▶ Oynat] [Baştan]    │
│                                                                 │  │ Yama politikası       │
│ KURUM AĞI  ┌Bölüm 1┐ ┌Bölüm 2┐ ┌Bölüm 3┐ ┌Bölüm 4┐               │  │ (Hemen|14 gün|90 gün) │
│            │▢▢▢▢▢ │ │▢▢▢▢▢ │ │▢▢▢▢▢ │ │▢▢▢▢▢ │  ← İnternet      │  │ ─────●──── gün 190    │
│            │▢▢▢▢▢ │ │▢▢▢▢▢ │ │▢▢▢▢▢ │ │▢▢▢▢▢ │                   │  │ Ağ bölümleme  ○       │
│                                                                 │  │ EDR           ○       │
│ SONUÇ  Gün 60 · Hedefli saldırı:  40 / 40 ele geçirildi         │  └───────────────────────┘
│        Gün 159 · Solucan:         40 / 40 şifrelendi            │
└─ “Ne oldu?” günlüğü ────────────────────────────────────────────┘
```

### 3.1. Zaman çizgisi

- Eksen **gün 0–200**, her 20 günde bir ince çentik, her 50 günde sayı.
- Altı olay **eksenin üstünde, tek satırda**; her etiket kendi gününe kısa dikey çizgiyle bağlı, kendi noktasının üstünde ortalı. Etiketler kısa ve en çok iki satır: `Hata koda girer` · `Saldırgan bulur` · `Hedefli saldırı` · `Yama çıkar` · `Exploit açılır` · `Solucan gelir`. İki saldırı noktası (60 ve 159) diğerlerinden büyük ve kırmızı çerçeveli.
- Bantlar eksenin **üzerine ortalı** (eksen bandın ortasından geçer):
  - gri 0–30 `kimse bilmiyor`
  - kırmızı 30–100 `zero-day · yama yok`
  - amber 100 → yaman `yama var, yüklenmedi`
  - yeşil yaman → 200 `yamalı`
  Bant adları bandın içinde (sığmazsa hemen altında), bantla aynı renkte.
- **“Bugün” göstergesi:** eksenin altında küçük bir ▲ ve `Bugün: gün N`. Yalnızca oynatırken hareket eder; senaryo **gün 170’te biter** ve gösterge orada durur (`Senaryo sonu · gün 170`). Hiçbir zaman başka bir anlam taşımaz.
- **“Yaman” bayrağı:** öğrencinin seçtiği yükleme günü, eksenin altında yeşil ⚑ ve `Yaman: gün Z`. Z > 170 ise bayrak kesik çizgiyle çizilir ve altında `solucan geldiğinde yoktu` yazar. Bayrak sürüklenebilir (gün 100–200 arası); sürüklemek kaydırıcıyı da günceller.
- Her olay noktasına tıklanınca (ya da üzerine gelince) küçük bir baloncukta o olayın açıklaması çıkar (günlükteki metnin aynısı).
- Hiçbir etiket, bant, bayrak ya da gösterge birbirinin üstüne binmez (smoke testi bunu denetler).

### 3.2. Kurum ağı

- 4 bölüm × 10 bilgisayar. **Kurum A / Kurum B kutuları kaldırılır.**
- Sağ kenarda küçük bir `İnternet` bulutu; iki saldırı da buradan, Bölüm 1’e girer.
- Bilgisayar durumları (simge + renk, renk körlüğü için simge şart):

| Durum | Görünüm |
|---|---|
| Temiz | gri çerçeve |
| Yamalı | yeşil çerçeve, küçük kalkan |
| Ele geçirildi (gün 60) | mor dolgu, göz simgesi |
| Şifrelendi (gün 159) | kırmızı dolgu, kilit simgesi |
| EDR durdurdu | mavi çerçeve, ✕’li kalkan, kısa parlama |

- Yayılma görünür: saldırı bir bilgisayardan komşularına ince çizgilerle sırayla geçer (bölüm içinde hızlı, bölümler arası geçiş belirgin).
- **Ağ bölümleme açıkken** bölüm kenarları kalın duvar olur; yayılma duvara çarpınca küçük kıvılcım ve durur.
- **Gün 100’den sonra yamalı olan bilgisayarlar** (yaman ≤ bugünse) yeşile döner; solucan yamalı bilgisayara çarpınca geri seker.
- Gün 60’ta ele geçirilen bilgisayarlar gün 100’de “olay müdahalesiyle temizlendi” olarak griye döner (günlükte satır); böylece gün 159 sonucu ayrı okunur.

### 3.3. Sonuç satırları

Ağın hemen altında, her zaman aynı yerde iki sabit satır (oynatılmadan önce `—`):

```
Gün 60  · Hedefli saldırı (zero-day):  X / 40 bilgisayar ele geçirildi   · yama henüz yoktu
Gün 159 · Solucan (n-day):             Y / 40 bilgisayar şifrelendi      · yaman gün Z’deydi
```

İkinci satırın sonu duruma göre: `yaman gün Z’deydi, solucandan önce` (yeşil) ya da `yaman gün Z’deydi, solucandan sonra` (kırmızı).

## 4. Kurallar (belirlenimci)

| Önlemler | Gün 60 · hedefli saldırı | Gün 159 · solucan (yama > gün 158 ise) |
|---|---|---|
| Hiçbiri | 40 | 40 |
| Ağ bölümleme | 10 (yalnızca Bölüm 1) | 10 |
| EDR | 4 (fark edene kadar) | 4 |
| İkisi birlikte | 1 | 1 |

- **Yama gün 60 sonucunu hiçbir zaman değiştirmez.**
- **Yama günü ≤ 158 ise gün 159 sonucu her durumda 0’dır.**
- Yama günü = 100 + gecikme. Hazır politikalar: Hemen yükle = gün 100, 14 gün test = gün 114, 90 gün ertele = gün 190. Kaydırıcı: gecikme 0–100 gün (gün 100–200).
- **Varsayılan:** 90 gün ertele, ağ bölümleme kapalı, EDR kapalı.

## 5. Oynatma ve “1 saniye kuralı”

- `▶ Oynat`: gün 0 → 170 yaklaşık **9 sn**. Her olayda gösterge 0,6 sn durur ve günlüğe satır düşer. Alt çubuktaki 0,5× / 0,25× hız bu oynatmaya da uygulanır; `Duraklat` durdurur.
- `Baştan`: gün 0’a döner, ağı temizler, sonuçları `—` yapar.
- Oynatma bittikten sonra bir kontrol değişirse: sonuç satırları **hemen** (≤ 1 sn) güncellenir, değişen satır kısa parlar; ardından gösterge etkilenen ilk olaya (önlem değiştiyse gün 55, yama değiştiyse gün 95) atlar ve oradan sona kadar **3 sn’de** hızlı oynar. Günlükte: `Sen: … → gün 95’ten yeniden oynatılıyor.`
- Oynatma sürerken kontrol değişirse yeni değer o andan itibaren geçerli olur (geçmiş olaylar yeniden hesaplanmaz; günlükte belirtilir).
- Geri sarılabilir: bütün durum `paint(gün)` ile o günden yeniden çizilir (V3 kuralı).
- Hareketi azalt açıkken yayılma çizgileri ve kıvılcımlar çizilmez; bilgisayarlar doğrudan son durumlarına geçer.

## 6. İçerik (`09-zero-day.js` → `lab`)

### Görevler

| id | Tür | Metin | Kabul | Bitince (balon) |
|---|---|---|---|---|
| t1 | adım | `**Oynat**’a bas ve iki saldırının sonucunu izle.` | oynatma gün 170’e ulaşır | `Yama yoktu, sonra da geç kaldı: iki saldırıda da kurum düştü.` |
| t2 | Hedef | `Solucan geldiğinde hiçbir bilgisayar şifrelenmesin.` · ipucu: `Yaman, solucanın geldiği günden önce olmalı.` | yama günü ≤ 158 ve sonuç oynatılmış | `Yama solucandan önce yüklendi; solucan hiçbir bilgisayara giremedi.` |
| t3 | Hedef | `Gün 60’taki zero-day saldırısında kaybı 1 bilgisayara indir.` · ipucu: `Bu saldırıda yama yok; yayılmayı ve şüpheli davranışı durduracak önlemleri düşün.` | ağ bölümleme + EDR açık ve sonuç oynatılmış | `Yama yokken katmanlı savunma kaybı 40’tan 1’e indirdi.` |

“Nerede?” ikinci basışta: t2 → yama politikası ve kaydırıcı; t3 → ağ bölümleme ve EDR.

### Kontroller ve ⓘ kartları

| id | Tür | Etiket | Altındaki satır | ⓘ · Ne? / Neye karşı? / Sınırı |
|---|---|---|---|---|
| play | düğme | `▶ Oynat` / oynarken `❚❚ Duraklat` | `Gün 0’dan 170’e kadar oynatır.` | Senaryoyu oynatır. / (olay) / — |
| reset | bağlantı | `Baştan` | — | — |
| policy | seg | `Yama politikası` · `Hemen` · `14 gün test` · `90 gün ertele` | `Yama yayımlandıktan sonra kurumda ne zaman yükleneceği.` | Kurumun yama kuralı. / Yaması çıkmış açıklara (n-day). / Yama çıkmadan önceki saldırılara etkisi yoktur. |
| delay | kaydırıcı | `Özel gecikme` · `{n} gün → gün {Z}` | — | Politikayı gün gün ayarlar; değişince seg seçimi kalkar. |
| seg | anahtar | `Ağ bölümleme` | `Ağ ayrı bölümlere ayrılır; saldırı bir bölümden diğerine geçemez.` | Ağı yalıtılmış parçalara bölmek. / Ağ içinde yayılmaya; yama gerektirmez. / Saldırının girdiği bölümü korumaz. |
| edr | anahtar | `EDR` | `Bilgisayardaki şüpheli davranışı izler ve süreci durdurur.` | Davranış izleyen uç nokta güvenliği. / İmzası bilinmeyen saldırılara, bu yüzden zero-day’e de. / Fark edene kadar birkaç bilgisayar gidebilir. |

Eski üç büyük renkli düğme kaldırılır.

### “Ne oldu?” günlüğü

| Olay | Satır |
|---|---|
| gün 30 | `ℹ Gün 30: Saldırgan açığı buldu. Üretici bilmiyor → zero-day penceresi başladı.` |
| gün 60 | `⚠ Gün 60: Hedefli saldırı Bölüm 1’e e-posta ekiyle girdi. Yama yok → {X} / 40 bilgisayar ele geçirildi.` |
| gün 60 (önlemle) | sonuna: `Ağ bölümleme yayılmayı Bölüm 1’de durdurdu.` / `EDR şüpheli süreci fark edip durdurdu.` |
| gün 100 | `🛡 Gün 100: Üretici yamayı yayımladı. Ele geçirilen bilgisayarlar temizlendi. Yama açığın yerini herkese de gösterdi.` |
| gün 131 | `⚠ Gün 131: Açığı kullanan kod (exploit) internette herkese açıldı.` |
| yama günü | `🛡 Gün {Z}: Yaman yüklendi; yamalı bilgisayarlar artık bu açıkla ele geçirilemez.` |
| gün 159 (yamasız) | `⚠ Gün 159: Solucan geldi. Yama yüklenmemişti → {Y} / 40 bilgisayar şifrelendi.` |
| gün 159 (yamalı) | `✓ Gün 159: Solucan geldi ama bütün bilgisayarlar yamalıydı → hiçbiri şifrelenmedi.` |
| kontrol değişimi | `ℹ Sen: {kontrol} → gün {g}’den yeniden oynatılıyor.` |

### Durum etiketi

| Durum | Ne zaman? | Alt satır |
|---|---|---|
| SALDIRI YOK | oynatılmadı | `Oynat’a bas` |
| SALDIRI BAŞARILI | iki sonuçtan biri 40 | `Gün 60: {X} · Gün 159: {Y} bilgisayar` |
| KISMEN | ikisi de < 40, ama Y > 0 ya da X > 1 | `Gün 60: {X} · Gün 159: {Y} bilgisayar` |
| ENGELLENDİ | Y = 0 ve X = 1 | `Solucan yamaya takıldı; zero-day’de kayıp 1’de kaldı` |

### Meydan okumalar

| id | Metin | Cevap |
|---|---|---|
| c1 | `Yamayı en geç kaç gün erteleyebilirsin?` | `58 gün (gün 158). Solucan gün 159’da geldi.` |
| c2 (ask) | `Hemen yükle seçiliyken gün 60’taki kayıp neden hiç değişmiyor?` | `Gün 60’ta henüz yama yoktu; zero-day’in anlamı bu. O gün yalnızca ağ bölümleme ve EDR işe yarar.` |

### Kontrol sorusu

- Soru: `Gün 60’taki saldırıya karşı yamayı erken yüklemek neden işe yaramadı?`
- Seçenekler: `O gün henüz yama yoktu; zero-day budur` (doğru) · `Yama yalnızca solucanlara karşı çalışır` · `Ağ bölümleme yamanın yüklenmesini engelledi`
- Geri bildirim: `Zero-day’de yama yoktur; kaybı yalnızca katmanlı savunma azaltır. Yama çıkınca ise hemen yüklemek gerekir: WannaCry yamadan 59 gün sonra geldi.`

### Kart

- `learned`: `Zero-day’de yama yoktur, kaybı katmanlı savunma azaltır; yama çıkınca hemen yüklenmezse solucan gelir.`

### Ⓘ “Gerçekte” satırı

Sahnenin sağ alt köşesinde küçük ⓘ `Gerçekte`: `WannaCry: yama 14 Mart 2017 (MS17-010) → exploit 14 Nisan’da sızdırıldı (EternalBlue) → solucan 12 Mayıs’ta geldi. Bu laboratuvardaki günler bu tarihlere göre ölçeklendi; zero-day penceresinin uzunluğu temsilîdir.`

## 7. Telefon

- Zaman çizgisi yatay kalır ama etiketler tek satır kısaltılır (`Hata`, `Bulur`, `Saldırı`, `Yama`, `Exploit`, `Solucan`); tam metin noktaya dokununca baloncukta.
- Ağ 2 × 2 bölüm. Sonuç satırları alt alta. Kontroller sahnenin altında.

## 8. Kabul ölçütleri

- Varsayılanla `Oynat`: X = 40, Y = 40, durum SALDIRI BAŞARILI, t1 tamamlanır.
- `Hemen` / `14 gün test` / kaydırıcı ≤ 58: Y = 0; X değişmez (40). Kaydırıcı 59: Y = 40.
- Yalnız ağ bölümleme: X = 10, Y = 10. Yalnız EDR: 4 / 4. İkisi: 1 / 1. İkisi + Hemen: 1 / 0 → ENGELLENDİ, t2 ve t3 tamamlanır.
- Oynatma sonrası her kontrol değişiminde sonuç satırları ≤ 1 sn’de güncellenir; yeniden oynatma ≤ 3 sn.
- Bugün göstergesi hiçbir koşulda gün 170’i geçmez; “Yaman” bayrağı her zaman seçilen gündedir (gün 190 → eksende 190’da, kesik).
- Hiçbir etiket çakışmaz; 1024–1920 genişlikte ve 390 px telefonda taşma yok (`npm run smoke`).
- `scripts/lab-recipes.mjs` içindeki `zeroday` tarifi yeni görevlere göre yeniden yazılır (t2 için `Hemen`, `14 gün test`, kaydırıcı 58 yolları; t3 için seg + edr); `npm run test:labs` geçer.
- `npm run test:scenes`: gün 0, 60, 100, 159, 170’e atlayıp geri sarınca aynı çizim.
- Mevcut bütün testler geçer.

## 9. Teslim

- ILERLEME.md’ye “v3.6 · Zero-Day laboratuvarı yeniden kurgulandı” bölümü ve önce/sonra ekran görüntüsü.
- Uygulama raporundaki Zero-Day görevleri ve Ek-1 cevapları bu dosyaya göre planlamacı tarafından güncellendi; metinler değişirse kullanıcıya bildirilir.
