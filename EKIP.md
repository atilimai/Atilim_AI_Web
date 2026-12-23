# EKIP.md — Atılım AI Topluluk Sitesi

Bu dosya, siteye katkı verecek herkes ve **her yapay zeka aracı** için yazıldı.
Amacı: dosyaları baştan sona taramadan doğru yere dokunabilmen. Kodun *ne*
yaptığı koddan okunur; burada *neden* öyle olduğu ve nereye dokunursan neyin
kırılacağı yazıyor.

**Yapay zeka aracıyla çalışıyorsan okuma sırası:**

1. Bu dosyanın "Site 60 saniyede", "Sayfa haritası", "Tuzaklar" başlıkları
   — `index.html`'e dokunacaksan "Alan katmanı" da
2. Görsel bir karar vereceksen `DESIGN.md`, ürün bağlamı gerekiyorsa
   `PRODUCT.md` — ikisi de depo kökünde
3. Dokunacağın sayfanın ilgili bölümü

`index.html`'in tamamını okutma: tek dosyada stil + içerik + betik var.
Aradığın yeri numarayla değil, arayarak bul:

| Ne arıyorsan | Nasıl bulacaksın |
|---|---|
| haber akışı | `grep -n "haberler.json" index.html` |
| 3B alan katmanı | `grep -n "5. Alan" index.html` |
| betiğin bölümleri | `grep -n "^/\* ===" -A2 index.html` |
| bir stil kuralı | `grep -n "^\.sinif-adi{" index.html` |

Bu dosyada bilerek satır numarası ve bölüm numarası yok: ikisi de her
düzenlemede kayıyor, belge de sessizce yalan söylemeye başlıyor. Buraya
numara ekleme.

---

## Site 60 saniyede

Statik bir tanıtım sitesi ve haber arşivi. Derleme adımı, paket yöneticisi ve
bağımlılık **yok**; dosyalar olduğu gibi sunuluyor. Asıl adres
`https://atilimai.org/` (Vercel, `main`'den); eski GitHub Pages adresi
(`atilimai.github.io/Atilim_AI_Web/`) de yayında ve panelin yüklediği haber
görselleri hâlâ oradan çekiliyor, o yüzden kapatma. Üç içerik
sayfası var ve üçü de aynı veri dosyasını okuyor: `content/haberler.json`.
Dördüncü dosya `404.html` veri okumaz; sunucu onu yalnızca eksik adreslerde sunar.
Beşinci dosya `katil.html` da veri okumaz: her "Topluluğa katıl" bağlantısı
oraya gider. Altıncı dosya `duyurular.html` ikinci bir veri dosyasını okur,
`content/duyurular.json`; ana sayfanın `#duyurular` bölümü de onu okur
("Duyurular" başlığına bak).

İçerik elle düzenlenmiyor — haberleri kulübün [yönetim
paneli](https://github.com/atilimai/Atilim_AI_Panel) bu depoya commit atarak
yayımlıyor; duyuruları panelin WhatsApp botu aynı yoldan yazıyor.

## Sayfa haritası

### `index.html`

Tek dosyada stil + içerik + betik. Betik adlandırılmış bölümlere ayrılmış;
hepsini `grep -n "^/\* ===" -A2 index.html` ile listeleyebilirsin:

| Bölüm | Ne yapar |
|---|---|
| 1 · Kabuk | Nav durumu, mobil menü, aktif bölüm işareti |
| 2 · Belirme | Görünürlüğe göre beliren animasyonlar (`.reveal`) |
| **3 · Haftalık rapor** | **`content/haberler.json` buradan okunuyor** |
| **3a · Duyurular** | **`content/duyurular.json` buradan okunuyor** (Haftalık raporun altında, ayrı IIFE) |
| 4 · Etkinlik akordeonu | Etkinlik satırlarının açılıp kapanması ve gösterge işareti. Tarihi geçen satırı kaldırır, liste boşalırsa dipnotu açar; `#tl` yoksa betik hiçbir şey yapmaz |
| **5 · Alan** | **Kaydırmayla değişen 3B model katmanı — ayrı `<script>`, dosyanın en büyük parçası** |
| Görünüm denetimi | Dil ve tema paneli — ayrı `<script>`, beş sayfada aynı (bkz. "Tema ve dil") |

**Bölüm kimlikleri isimli:** kahraman `#giris`, Hakkımızda `#hakkimizda`,
Duyurular `#duyurular`, Haftalık rapor `#rapor`, Etkinlikler `#etkinlikler`, Projeler `#projeler`; çeviri
anahtarları da aynı adları taşır (`nav.rapor`, `rapor.baslik`…). 10 Kasım 2026'ya
kadar kimlikler `#s0`–`#s4` idi; eski `#sN` bağlantıları bilerek yönlendirilmedi.
Menü de aynı sırada. Aktif bölüm işareti ve alan katmanı sıraya değil
kimliğe ve bantlara bakıyor, o yüzden sırayı değiştirmek onları bozmaz.

Haberle ilgili her iş "Haftalık rapor" bölümünde. **Akışın üç durumu var ve
üçü ayrı cümle söyler:** yükleniyor, veri okundu ama sayı yok, istek düştü.
Üçüncüsü *"Haftalık rapor şu an yüklenemedi."* der ve bir **Yeniden dene**
düğmesi verir — yerelde `file://` ile açtığında ya da bağlantın koptuğunda
göreceğin budur. Yanıtın ilk baytı 10 saniyede gelmezse de bu duruma geçilir
(`ZAMAN_ASIMI`, üç sayfada aynı); geç gelen yanıt yine çizilir.

Bu ayrım şart, çünkü eskiden hata dalı sayfayı olduğu gibi bırakıyordu ve
statik biçimlendirme *"Henüz yayımlanmış bir sayı yok."* dediği için ağ hatası
boş arşiv gibi görünüyordu. Arşiv o sırada gerçekten boş olduğundan bu doğruydu,
ama ilk sayı 23 Eylül 2026'da yayımlandığından beri bağlantısı kopan her
ziyaretçiye site hiç yayın yapılmadığını söylerdi. İki durumu bir daha
birleştirme.

Ana sayfa sayının **tamamını değil ilk üç haberini** çiziyor (`GOSTER`
sabiti); gerisi sessizce düşmüyor, "kalan N haberi arşivde" satırıyla anılıp
arşive bırakılıyor. Panelin üst sınırı bir sayıda 25 haber, ve o sınırda
sınırsız akış telefonda sayfayı üç katına çıkarıyordu.

Eski notlarda geçen ama artık **olmayan** şeyler: ses sentezi, ses kontrolleri,
özel imleç ve mıknatıs düğmeler. Bunları arama; kod değil, tarih.

three.js'li parçacık alanı da kaldırıldı — ama yerine **ham WebGL ile yazılmış
yeni bir alan katmanı** geldi. Aşağıdaki "Alan katmanı" başlığına bak;
"kaldırılmış" diye silme.

### `haberler.html`

Bütün sayıların arşivi. Her haber bir kart; **tam metni olan kartlar tıklanınca
yerinde açılır**. İki sınıf var, karıştırma: `.acilir` kartın *açılabilir*
olduğunu işaretler (tam metni olmayan kartta hiç yoktur), `.acik` ise o an
*açık* olduğunu. Açılan bölümün kendisi `.tam`.

Tek bir tıklama dinleyicisi kartın üstünde durur ve bağlantı tıklamalarını
dışarıda bırakır — yoksa kaynağı yeni sekmede açarken kart da açılıp
kapanıyordu. **Açık `.tam` içine gelen tıklamaları da yok sayar**, ve kart
içinde seçili metin varsa hiçbir şey yapmaz. 11 Ekim 2026'ya kadar paragrafa
ya da metin arası görsele tıklamak kartı kapatıyordu: okur yazının ortasında
yerini kaybediyor, telefonda metne dokunmak bile yetiyordu. "Devamını oku" /
"Kapat" düğmesi bu süzgeçlere takılmaz; klavye de oradan çalışır.

### `haber.html`

Tek haberin ayrıntı sayfası. Adres: `haber.html?sayi=12&sira=0` — sayı numarası
ve o sayının içindeki sıra. Aynı JSON'u okur, ilgili haberi bulur, `icerik`
alanını paragraflara bölerek basar.

**Beş ayrı durum ayrı ayrı karşılanır** ve her biri gerçek bir `<h1>` ve kendi
`document.title`'ı ile çizilir; sayfa hiçbir durumda boş ya da başlıksız
kalmaz: adres eksik · adres bozuk · haber bulunamadı · tam metni yok ·
yüklenemedi. Hepsini `grep -n 'durum("' haber.html` ile görürsün. Veri
gelene kadar da boş değil: *"Yazı yükleniyor…"* satırı duruyor (`.yukleniyor`).
Bu satır `<main>`'in **dışında**, kapağın yerinde durur ve istek uçuştayken gövde
ile alt bilgi yerleşimde yoktur — nedeni "Tuzaklar"da, yükleme sırasında alt
bilgi maddesinde.

"Adres eksik" ile "adres bozuk" neden ayrı: `Number(null)` sıfır olduğu için
hiç parametresiz bir adres sayısal testi geçiyor ve kullanıcıya "sayı
düzenlenmiş olabilir" deniyordu. Parametrenin varlığı artık sayısal testten
**önce** sorgulanıyor.

Stil `haberler.html`'den devralındı; yazı gövdesi için birkaç kural eklendi.

### `duyurular.html`

Bütün duyuruların arşivi; `haberler.html`'in iskeleti, ama kart yok, satır var:
başlıksız, sol sütunda tarih + saat, yanında düz metin ve medya. Her duyuru her
zaman tam ve medyalı basılır (kısaltma yok). En yeni başta; sıra `zaman`'a göre
sitede kuruluyor, dosyanın sırasına güvenilmiyor. Ayrıntı "Duyurular" başlığında.

### `404.html`

Sunucunun (Vercel ve Pages) eksik adresler için sunduğu sayfa. Gece dünyasında tasarlandı, 13
Ekim 2026'dan beri her sayfa gibi temayı izliyor; renk bloğu ötekilerle aynı,
kendi kopyasını taşır, ortak stil dosyası yok.

**İçindeki her yol tam adrestir** (`https://atilimai.org/...`) ve bu bilinçli:
sunucu bu dosyayı eksik olan *her* yol için sunuyor, `/a/b/c` adresinde göreli
bir `haberler.html` `/a/b/haberler.html`'e çözülüp kırılıyordu. Kökten mutlak
yol da yetmiyor, çünkü aynı dosya Pages'te `/Atilim_AI_Web/` altında sunuluyor.
19 Ekim 2026'ya kadar yollar `/Atilim_AI_Web/...` idi: `atilimai.org`'da "Ana
sayfa" düğmesi yine 404'e gidiyor, yazı tipleri ve sekme simgesi inmiyordu.
**Alan adı değişirse bu dosyadaki bütün yolları güncelle** — yazı tipleri
dahil. Yerelde de yazı tipleri yayındaki siteden iner.

Denenen adresi `location.pathname`'den okuyup `textContent` ile basar; betik
yoksa o satır `hidden` kalır, boş bir etiket göstermez.

### `katil.html`

Katılım sayfası. Ana sayfadaki menü bağlantısı (`.kat`), kahramandaki birincil
düğme ve dört sayfanın alt bilgisindeki "Topluluğa katıl" buraya gelir.
`404.html` gibi kendi belirteç kopyasını taşır. **Veri okumaz.** Tek betiği
görünüm denetimi ve çeviri (bkz. "Tema ve dil"); JavaScript kapalıyken sayfa
Türkçe ve eksiksiz çalışır, yalnızca denetim görünmez.

Dört eşit satır (`ul.kapilar > li > a.kapi`): WhatsApp grubu, Instagram,
LinkedIn, e-posta. Eşitlik ekip kararı (12 Ekim 2026): sayfada bilerek birincil
düğme yok. Her satırın altındaki mono satır hedefi söyler (adres, kullanıcı adı);
marka logosu ve marka rengi yok. Bir kanal eklersen aynı `li` kalıbını kopyala ve
iki `span` arasındaki boşluğu koru — o boşluk olmadan ekran okuyucu etiketle
adresi tek kelime gibi okuyor ("WhatsApp grubuchat.whatsapp.com").

Discord bu sayfada yok, sitenin başka hiçbir yerinde de yok; ayrıntı aşağıda,
"Discord yayını" başlığında.

## Alan katmanı

`index.html`'in içinde, ayrı bir `<script>` içinde duran ham WebGL katmanı.
`grep -n "5. Alan" index.html` seni oraya götürür. **Kütüphane yok** — three.js
bilerek kaldırıldı, yerine gölgelendirici ve model üreticileri elle yazıldı.

Ne yapar: kaydırdıkça altı model arasında dönüşür — monogram, sinir ağı, difüzyon
(gürültüden şekle beş kare), dikkat matrisi, belirteç akışı, gradyan inişi.
Bant i, `yapici[i+1]`'i gösterir; yani beş bant, beş model, sayfadaki sırayla:
giriş|hakkımızda → sinir ağı, hakkımızda|duyurular → difüzyon,
duyurular|rapor → dikkat matrisi, rapor|etkinlikler → belirteç akışı,
etkinlikler|projeler → gradyan inişi. Monogram bantsız, giriş ekranındaki
dinlenme modelidir. Bölüm eklersen ya da çıkarırsan bant sayısı değişir; model
sayısıyla eşleştirmeyi yeniden kur (`p`, bantlarla 0..bant sayısı). Model sayısı her yerde
`yapici.length`'ten gelir; 6 model + boy + tohum = 8 öznitelik, WebGL1 alt
sınırı, bu yüzden kurulumda `MAX_VERTEX_ATTRIBS` ölçülür. İki hali var: okuma sütununun sağındaki
bölgede duran küçük **mercek**, bölümler arasındaki bandın içinde yatayda ortaya
açılıp bantla birlikte kayan **levha**. Levha ekranı kaplamaz; en çok 800 × 500
px'dir.

Neden bu kadar dikkat isteyen bir şey: **hiçbir koşulda metnin üstüne
düşmemesi** gerekiyor. Bu opasiteyle değil geometriyle sağlanıyor — sürücü
yalnızca `gl.scissor` dikdörtgeninin içine boyayabiliyor. Dikdörtgen boş alet
rayından **yalnızca bir bandın içindeyken** çıkar: bant yaklaşınca önce ray
boyunca dikey kayıp banda yerleşir, sola ancak ondan sonra açılır, bantla
birlikte sayfa gibi kayar, sonra raya kapanıp yerine döner.

12 Ekim 2026'ya kadar dikdörtgen mercekle levha arasında düz bir çizgide
kayıyordu. İki uç metinsizdi, aradaki kareler değildi: 1470 × 743'te hakkımızda
paragrafının, ölçüm satırlarının ve etkinlik çizgisinin üstünden geçiyordu.
Hedef bant da "ekranda en çok görünen" kuralıyla seçildiği için iki bant aynı
ekrana girince model birinden ötekine sıçrıyordu; tek karede 305 px ölçüldü.

**Kırmadan dokunmak için bilmen gerekenler:**

- **Yığın düzeni.** Tuval `z-index:0`'da ve konumlandırılmış olduğu için normal
  akıştaki metnin *üstüne* boyar; bu yüzden `main,footer{position:relative;
  z-index:1}` kuralı var. Bu seçiciyi **genişletme**. Bir kez `nav, .modal,
  .atla` da eklenmişti ve üçünün kendi `position`/`z-index` değerlerini ezip
  sticky başlığı, modali ve atlama bağlantısını bozmuştu — masaüstünde hiç
  görünmeden.
- **Geçiş bantları.** Bölümler arasındaki boş `.gecis` div'leri süs değil;
  levhanın açılacağı, içinde metin bulunmayan alanı onlar tanımlıyor. Silersen
  levha hali tamamen kaybolur. İçlerine metin koyma — bir başlık, bir açıklama,
  hiçbir şey. Yükseklikleri üç yerde kapanıyor: `no-alan`, azaltılmış hareket ve
  1152 px altı.
- **Sığdırma izdüşüm uzayında yapılır.** Perspektif böleni noktadan noktaya
  değiştiği için model uzayında hesaplanan sınır yanıltır ve eğik modeller
  (gradyan inişi) kırpılır. `ortala()` bunu her noktanın izdüşümünden, yalpalama
  aralığını tarayarak ölçüyor. Formülü basitleştirmeye kalkma.
- **1152 px altında alan katmanı hiç yok — kurulmuyor da.** Ne mercek, ne
  levha: bir medya sorgusu tuvali gizliyor, `.gecis` bantları `--sp-sec`'e
  kapanıyor, betik de ne WebGL bağlamı açıyor, ne parçacık üretiyor, ne kare
  istiyor. Kurulum `matchMedia("(min-width:1152px)")` ilk kez eşleşince
  yapılıyor (yüklemede ya da pencere genişleyince); aynı sorgunun `change`
  olayı daralınca döngüyü durduruyor, genişleyince geri getiriyor. Yeniden
  yükleme gerekmiyor. Bekleyen karenin kimliği tutulup iptal ediliyor: hızlı
  daralıp genişleyen pencerede iki döngü birden dönmesin.

  1 Ekim 2026'ya kadar döngü yalnızca *çizmeyi* atlıyordu (`EN < 1152`
  guard'ı) ve geri dönebilmek için kare istemeye devam ediyordu. Telefon yine
  de bağlamı açıp beş model için (o gün) 7.500 parçacık üretiyor, sonra saniyede 60
  kez uyanıp hiçbir şey çizmiyordu. 390 px'de, işlemci 4× yavaşlatılarak
  ölçüldü: alan kurulumu ~38 ms + logo görseli gelince ~15 ms (sayfanın kalan
  kurulum betiği ~3 ms), boştayken saniyede 4,4 ms ana iş parçacığı yükü.
  Sonra: ~2 ms, 0, bağlam yok, **0 kare**. Masaüstünde çizim pikselleri eski ve
  yeni kodla geri okunup karşılaştırıldı; aynı. Yan etki olarak bir hata da
  kapandı: dar açılıp genişletilen sayfa masaüstünde 7.500'lük seyrek alanla
  kalıyordu.

  Eskiden telefonda levha çalışıyordu ve bantlar `min(72vh,540px)` kalıyordu:
  dördü toplam ~1.780 px boş kaydırma ekliyor, arkasında da 7.500 parçacık
  dönüyordu. Ölçüldü — 390 px'de sayfa ~7.100 px'den 5.339 px'e indi. Kampüs
  kanallarındaki bir bağlantıdan gelen cihaz sınıfı bilgi taşımayan bir katman için pil
  ve ısı ödemesin. **Bu sınırı gevşetirsen o bedeli geri getirirsin.**
- **WebGL yoksa** gövdeye `no-alan` eklenir, tuval gizlenir, bantlar kapanır ve
  sayfa alan katmanı hiç yokmuş gibi görünür. Bu soru yalnızca 1152 px ve
  üstünde soruluyor; altında sınıf hiç gelmez, aynı işi medya sorgusu görür.
  `prefers-reduced-motion` açıksa döngü hiç başlamaz, tek durağan kare çizilir.
- **İçerik taşıyan hiçbir kap merceğin bölgesine girmemeli.** 1152 px üstünde
  `main .wrap` *ve* `footer .wrap` aynı sağ payı alıyor. `nav` bilerek dışarıda:
  o krom, hem de dikey olarak merceğin üstünde duruyor. Footer'a bu pay
  verilmeden önce o zamanki kapanış düğmesi 1920 px'de merceğin dikdörtgeninin içine
  düşüyordu, alt bilgi de gövde metninden ~600 px sağda hizasız duruyordu.
  Sayfaya tam genişlikte yeni bir içerik kabı eklersen aynı tuzağa düşersin.
- **Yol kuralını bozma.** `cizim()`'de açılma (`o`) yalnızca yakalama (`k`)
  1'e ulaştığı yerde sıfırdan büyük olabilir; bölgeler (`bolge()`) bu sırayla
  iç içe kurulu. Açılmayı yakalamadan önce başlatan bir değişiklik dikdörtgeni
  yine metnin üstünden geçirir. Scissor'ın banda kırpılması yalnızca güvenlik
  ağı; yol doğruysa hiçbir piksel kesmez.
- **Değişiklik yaptıysan iki testi koştur.** *Tarama:* `gl.scissor`'ı kancala,
  her çağrıda scissor'ı o anki `scrollY` ile kaydet, sayfayı her karede sabit
  adımla baştan sona (ve tersine) kaydır ve her kareyi `main` içindeki metin
  kutularıyla ve kenar çizgileriyle karşılaştır. Sonuç 0 olmalı. Görünmez
  `.gizli` etiketlerini sayma: 1 px kutuda kırpılıyorlar, ama metin aralıkları
  taşmış görünür. Yalnızca iki ucu ölçmek yetmez: eski yol iki uçta temizdi,
  aradaki karelerde metne biniyordu. *Kırpılma:* modeli dinlenme, banda bağlı
  ve tam açık halde çizip tuvali geri oku, scissor'ın dış 3 pikselinde yanan
  piksel say. Menünün altına ya da ekran kenarına değen kenarlar sayılmaz;
  diğerlerinde sıfırdan büyük her sonuç modelin kesildiği anlamına gelir.
- **Yerleşim önbelleği.** Bantların belgedeki yeri, mercek, menü yüksekliği ve
  bölgeler `olc()`'de bir kez ölçülür. Karede yalnızca `scrollY` okunur. `olc()`
  yükte, `resize`'da ve `main`'in boyutu değişince çağrılıyor; yerleşimi bunların
  dışında değiştiren bir şey eklersen onu da çağır, yoksa alan eski yerlere
  göre çizer.
- **Döngü uyur.** Kaydırma, yeniden boyutlandırma, `main`'in boyut değişikliği
  ve *çizilen dikdörtgenin içinde* hareket eden imleç etkinlik sayılır. Son
  etkinlikten `UYKU` (4,6 s) sonra, kaydırma yayı oturmuş ve imleç çekilmişse döngü
  son kareyi çizip durur; kehribar tarama ondan önce `SONUS` (0,6 s) içinde
  söner. Uyanınca saat kaldığı yerden sürer. Eskiden döngü sekme görünür
  olduğu sürece saniyede 60 kare dönüyordu (pil, ısı) ve kendiliğinden beş
  saniyeden uzun süren hareket WCAG 2.2.2'ye takılıyordu. Yeni bir etkinlik
  kaynağı eklersen `uyandir()`'ı çağır; çağırmazsan alan uyuyan karede kalır.

Ayrıntılı gerekçeler ve ölçülmüş kanıtlar `DESIGN.md` → Components → The field.

## Tema ve dil

13 Ekim 2026'dan beri ziyaretçi temayı ve arayüz dilini kendisi seçiyor (ekip
kararı). Beş çubuklu sayfada (`index`, `haberler`, `haber`, `katil`, `duyurular`) çubuğun
sonunda tek bir düğme var: o anki dilin kodu ("TR" / "EN") ve temanın simgesi
(ay / güneş). Düğme küçük bir panel açıyor: **Dil** (Türkçe / English) ve
**Tema** (Sistem / Koyu / Açık). `404.html`'de çubuk olmadığı için denetim de
yok; kayıtlı tercih orada da uygulanıyor. Ayrıntılı tasarım `DESIGN.md` →
Components → Görünüm denetimi.

**Nasıl çalışıyor:**

- **Başlangıç bloğu**, her sayfanın `<head>`'inde, `/* Görünüm başlangıcı`
  yorumuyla başlıyor ve **altı sayfada birebir aynı**. Kayıtlı temayı
  `<html data-tema>`'ya, kayıtlı dili `<html lang>`'a ilk boyamadan önce
  yazıyor; ortak metinleri (atlama bağlantısı, denetim, gezinme, durum
  cümleleri, ay adları) ve `window.atilimai` yardımcılarını (`t`, `cevir`,
  `tarih`, `tr`, `ekle`) tanımlıyor. Hemen altındaki ikinci betik sayfanın
  kendi metni: `atilimai.ekle({...})`.
- **Depo anahtarları:** `atilimai.tema` (`koyu` | `acik`; yoksa sistem) ve
  `atilimai.dil` (`en`; yoksa Türkçe). Denetim her yüklemede depoyu
  `atilimai.deneme` yazıp silerek yokluyor (yazılamıyorsa dil satırı gizli).
  Dil değişince `sessionStorage`'a `atilimai.odak` yazılıyor: yeniden
  yüklemeden sonra odak denetim düğmesine dönsün diye.
- **Geri/ileri önbelleği.** Önbellekten dönen sayfa bırakıldığı temayla gelir;
  başlangıç bloğu `pageshow`'da kaydı yeniden okuyor: tema farklıysa canlı
  düzeltiyor, dil farklıysa sayfayı yeniden yüklüyor.
- **Tema** belirteçle çalışıyor, betikle değil. Her sayfanın renk bloğu aynı:
  palet (gece ve gündüz) ve temaya göre değer alan roller (`--zemin`,
  `--yuzey`, `--metin`, `--lamba-iz`…). Kayıt yoksa `prefers-color-scheme`
  karar veriyor; JavaScript kapalıyken de. Sayfa yüzeyi **yalnızca rolleri**
  çağırır; üst çubuk ve mobil menü paleti doğrudan kullanır, çünkü çubuk her
  temada gece.
- **Tema canlı değişir, dil sayfayı yeniden yükler.** Her sayfanın betiği
  metnini tek dilde üretiyor; açık kartları ve odağı canlı yeniden çizmek
  yerine yükleme temiz bir sayfa veriyor. Kaydırma konumunu tarayıcı koruyor.
- **Alan katmanı** renklerini `--zemin`, `--ekran-iz`, `--lamba-iz`'den
  okuyor; tema değişince denetimin yaydığı `temadegisti` olayıyla yalnızca
  uniform'ları ve karışımı yeniliyor. Açık temada "mürekkep" kipinde çiziyor
  (`ZERO, ONE_MINUS_SRC_COLOR`): noktalar kağıdı koyultuyor.

**Metin eklerken:**

- Türkçe metin biçimlendirmede kalır; öğeye `data-i18n="anahtar"` ver ve
  sayfanın `atilimai.ekle` bloğuna `"anahtar": [null, "English"]` ekle.
  Nitelik için `data-i18n-nitelik="aria-label:anahtar"`. Simge taşıyan bir
  bağlantıda metni bir `<span>`'e al, yoksa çeviri simgeyi siler.
- Betiğin ürettiği metin `window.atilimai.t("anahtar")` ile gelir ve
  sözlükte iki dili birden taşır: `"anahtar": ["Türkçe", "English"]`.
  Değişken için `{n}`: `t("sayi", {n: 2})` → "2. sayı" / "Issue 2".
- **Panelden gelen metni çevirme.** Haberler Türkçe; basan öğeyi
  `window.atilimai.tr(öğe)`'den geçir, İngilizcede `lang="tr"` alır.
- **İngilizce karşılığı olmayan yeni bir metin İngilizce sayfada Türkçe
  kalır.** Bir anahtar unutulursa sayfa bozulmaz ama tutarsız görünür.

**Tuzaklar:**

- `cevir()` birkaç kez çağrılıyor: çubuğun hemen ardından, ilk ekranın
  ardından (ana sayfada kahramandan, arşivde kapaktan sonra) ve gövdenin
  sonunda. Yavaş ağda tarayıcı ayrıştırmanın ortasında boyuyor: kısılmış
  ağda çubuk 4–15 kare Türkçe göründü (13 Ekim 2026'da ölçüldü). Bu yüzden
  İngilizcede, çevrilmemiş `[data-i18n]` öğesi çevrilene kadar
  `visibility:hidden` (başlangıç bloğundaki `dil-bekle`, yer tutar, kaydırmaz);
  sınıf `DOMContentLoaded`'da kalkar, bir anahtar unutulsa bile metin
  sonsuza kadar gizli kalmaz. Gövde gizlenmiyor.
- **Başlık yazı tipi geç inince satırlar kırılmasın.** `--disp`'in ikinci adı
  "Newsreader Yedek": Georgia'yı Newsreader'ın ölçülerine getiren üç `local()`
  yüzü (`size-adjust`, `ascent/descent-override`, tarayıcıda ölçüldü). Kısılmış
  ağda ana sayfanın CLS'i Türkçede 0,018'den 0,0013'e, İngilizcede 0,059'dan
  0,0026'ya indi. Newsreader'ı değiştirirsen bu yüzdeleri yeniden ölç.
- Panelin önizlemesinde depo yok: tema oturum boyunca değişiyor, dil satırı
  gizli. `haberler.html`'e depoya dokunan yeni bir kod eklersen `try` içine al.
- Denetimin CSS'i, betiği ve biçimlendirmesi beş sayfada, başlangıç ve renk
  bloğu altı sayfada birebir aynı. Birini değiştirirsen hepsini değiştir.

## Kar

Yılbaşı için konmuş geçici bir efekt. 23 Aralık 2026 ile 2 Ocak 2027 arasında
(ikisi de dahil, Türkiye saatiyle) varsayılan olarak açık. 3 Ocak 00:00'da
deploy beklemeden kapanıyor; o sırada açık duran sayfada da diniyor.

Hepsi depo kökündeki `kar.js`'te. Çubuğu olan beş sayfa onu tek satırla
çağırıyor (`<script async src="kar.js"></script>`), sitenin geri kalanı karı
bilmiyor. Dosya silinse, hata verse ya da hiç inmese sayfalar aynen çalışır.
`async`'i `defer` yapma: `DOMContentLoaded` bu dosyayı beklemeye başlar,
İngilizce sayfada metin geç görünür.

Ziyaretçi karı dil ve tema panelindeki "Kar" satırından kapatıyor. O satırı da
`kar.js` ekliyor, panelin beş kopyasına dokunulmadı. Seçim `localStorage`'da
`atilimai.kar` = `kapali` diye duruyor; kayıt yoksa kar açık.

| Ne yapacaksan | Nasıl |
|---|---|
| hemen kapatmak | `kar.js`'in en üstünde `ACIK = false` |
| azaltmak ya da çoğaltmak | aynı yerde `YOGUNLUK` (1 normal, 2 iki katı) |
| bitişini izlemek | adrese `?kar-tarih=2027-01-02T23:59:50` ekle; saat o andan akar, on saniye sonra kar diner |
| dönem dışında görmek | `?kar-tarih=2026-12-28` |
| testleri koşmak | depo kökünde `node --test` (kurulacak paket yok) |

**Kırmadan dokunmak için bilmen gerekenler:**

- **Tuval yazının önünde duruyor.** Arkada durması daha doğru görünüyordu, önce
  öyle yapıldı; ama Chrome o zaman yazının ClearType yumuşatmasını kapatıyor.
  23 Aralık 2026'da ölçüldü: `haberler.html`'de 12.625 yazı pikseli değişti,
  tuval öne alınınca sıfır. Yazının üstüne kar düşmemesini `olc()` sağlıyor.
  Ekrandaki yazı, bağlantı ve görsellerin kutularını topluyor; tane kutuya 18 px
  kala solmaya başlıyor, kutunun içinde hiç çizilmiyor. Üstüne kar yağmaması
  gereken yeni bir öğe türü eklersen (grafik, harita) `DOLU` listesine yaz.
  Tuval ana sayfada yapışkan çubuğun altından başlıyor: arkasına uzansaydı
  tarayıcı çubuğun buzlu camını her karede yeniden bulanıklaştırırdı.
- **Çizim ayrı bir iş parçacığında (Worker).** Ana iş parçacığında çizerken
  `haberler.html` saniyede 500 ms işlemci harcıyordu, şimdi 6 ms. `kar.js`
  kendini bir kez daha Worker olarak açıyor; `motorKur`'un içine `window` ya da
  `document` kullanan bir şey eklersen orada patlar. Safari'de çizim hâlâ ana iş
  parçacığında: Worker yolu orada denenemedi, WebKit'in hata kayıtlarında da boş
  kalan tuvaller var.
- **Kendiliğinden durduğu yerler:** arka plandaki sekme, iki dakika
  dokunulmayan sayfa, hareketi azaltan cihaz, Windows'un karşıtlık temaları,
  panelin haber önizlemesi, kare hızını tutturamayan cihaz. Sonuncusu sekme
  kapanana kadar hatırlanıyor (`sessionStorage`, `atilimai.kar-yavas`);
  ziyaretçi panelden "Açık" derse bir daha deneniyor.
- **İki kurala bilerek uymuyor.** `DESIGN.md`'ye göre kendiliğinden oynayan her
  şey beş saniyede durmalı, "Alan katmanı"na göre de süs için telefonun pili
  harcanmaz. Kar on günlük bir süs ve kapatma düğmesi var, WCAG 2.2.2 de düğmeyi
  yeterli sayıyor. Kalıcı bir katmana örnek gösterme.
- **`404.html`'de kar yok**, çünkü panel yok: kapatma düğmesini koyacak yer
  olmazdı. Çubuğu ve paneli olan yeni bir sayfa açarsan satırı ona da ekle,
  adını `testler/kar.test.js`'in son testindeki listeye yaz.
- **Panelin adlarını kullanıyor:** `#ayarPanel`, `#ayarBtn`'ın içindeki
  `.gizli`, `.ayar-grup`, `.ayar-ad`, `.ayar-secenek`. Bunları değiştirirsen site
  bozulmaz ama kar sessizce kaybolur ya da satırı biçimsiz kalır.

**Kaldırmak için** (acelesi yok, dönem dışında tek bedeli sayfa başına bir dosya
isteği):

1. `kar.js` ile `testler/` klasörünü sil; klasörde başka test yok.
2. Beş sayfadaki satırı sil: `grep -n "kar.js" *.html`
3. Bu bölümü sil.

## Veri sözleşmesi

`content/haberler.json`:

```json
{
  "_aciklama": "elle düzenleyenler için not; kod okumaz",
  "sayilar": [
    {
      "sayi": 13,
      "tarih": "2026-08-26",
      "haberler": [
        {
          "etiket": "Model",
          "tarih": "24 Ağu",
          "baslik": "…",
          "ozet": "kartta görünen kısa metin",
          "icerik": "tam metin; boş satır paragraf ayırır, HTML değil",
          "link": "https://… (dış kaynak, boş olabilir)",
          "gorsel": "https://… (boş olabilir)",
          "kaynak": "Kaynak adı (boş olabilir)"
        }
      ]
    }
  ]
}
```

Kurallar:

- **Sayılar en yeniden eskiye sıralanır.** Ana sayfa `sayilar[0]`'ın ilk üç
  haberini gösterir, arşiv hepsini; Discord botu `sayilar[0]`'ı bütünüyle
  gönderir. Yeni sayı dizinin **başına** eklenir.
- `icerik` **düz metindir.** Boş satır paragrafları ayırır, tek satır sonu
  paragraf içinde kalır. Sayfalar metni `textContent` ile bastığı için
  içindeki etiketler yazıya dönüşür, çalışmaz.
- **Metin arası görsel:** ilk satırı tek başına bir adres olan blok, paragraf
  değil `<figure>` olarak çizilir; bloğun kalan satırları `<figcaption>` olur.

  ```
  Benchmarklar ile de önde gözüküyor:

  https://atilimai.github.io/Atilim_AI_Web/images/haberler/9f2c4a1b.webp
  Şekil 1 — SWE-bench sonuçları

  Fakat ne kadar lider gözükse de…
  ```

  Adresin **uzantısına bakılmaz** (panelden gelen bazı adreslerin yolunda
  uzantı yok, ör. `pbs.twimg.com/media/…?format=png`); görsel yüklenemezse
  figür, hedefe giden bir bağlantı paragrafına dönüşür. Kural üç yerde
  kopyalanmış durumda — biri değişirse hepsi değişmeli: `haberler.html`,
  `haber.html` ve `scripts/discord-gonder.js`. Paneldeki ikizi
  `src/lib/site/news.ts` → `icerikBloklari`.

  Panelden yüklenen görseller `images/haberler/<içerik hash'i>.webp` yolunda
  durur (ad, dosyanın SHA-256'sının ilk 16 hanesi; `.jpg` ve `.png` de
  kabul ediliyor); haberden çıkarılınca panel onları depodan da siler.
  `images/` altındaki diğer dosyalar sitenin kendi varlıkları, panel onlara
  dokunmaz.

  **Açıklama satırını boş bırakma.** Ekran okuyucunun görsel için duyduğu
  tek metin o: sayfalar onu hem `<figcaption>` hem `alt` olarak basıyor.
  Bu arşivdeki metin arası görseller tablo ve grafik, yani süs değil içerik;
  açıklamasız olan `alt=""` alıp ekran okuyucuda hiç duyulmuyordu (WCAG
  1.1.1). Görselin ne olduğunu yaz, verisini değil — *"Tablo — Sonnet 5.5,
  Sonnet 5, Opus 5.5 ve GPT-6 Sol'un sekiz testteki skorları (Anthropic)"*;
  önemli sayılar zaten çevresindeki paragrafta. 11 Ekim 2026'da arşivdeki
  beş açıklamasız görselin açıklaması bu biçimde yazıldı. Kapak görseli
  (`gorsel`) ise başlığı tekrar eden tanıtım görseli sayılır ve bilerek
  `alt=""` basılır: başlıkta olmayan bir bilgiyi kapağa değil metnin içine koy.

  **Başka sitenin görselini adresiyle gösterme; panelden yükle.** Dış adres
  ziyaretçinin IP'sini o siteye götürür, bağlantı ölünce de görsel kaybolur.
  1. sayının dört görseli `ares.shiftdelete.net` ve `pbs.twimg.com`'dan
  çekiliyordu; 11 Ekim 2026'da indirilip panelin adlandırmasıyla bu klasöre
  kondu, panel onları artık kendi görseli sayıyor.
- `icerik` doluysa: arşivde kart açılır, ana sayfada "Devamını oku" çıkar,
  başlık ayrıntı sayfasına bağlanır. Boşsa eski davranış sürer — başlık
  doğrudan `link`'e gider.
- Boş bırakılan alanlar hiç çizilmez (kaynak şeridi, görsel, düğmeler).

Bu dosyayı elle düzenlemek yerine panelden yayımla: panel doğrulama yapıyor
(boş sayı, tekrarlı numara, bozuk tarih, `http(s)` olmayan bağlantı reddedilir)
ve alan sırasını koruyarak yazıyor.

## Duyurular

Kulübün WhatsApp duyuruları sitede iki yerde görünür: ana sayfada
`#duyurular` (Hakkımızda ile Haftalık rapor arasında) ve hepsinin arşivi
`duyurular.html`. Kaynak `content/duyurular.json`.

**Nereden geliyor.** Başkan duyuruyu WhatsApp'ta kulübün Cloud API botuna iletir;
panelin webhook'u (`/api/whatsapp`) bunu bu depoya commit eder: `content/duyurular.json`
+ `images/duyurular/`. İletinin metni *olduğu gibi*, yazım düzeltmesiz yayımlanır.
Sitede gönderen adı ya da numarası **hiçbir yerde yok**: depoda, JSON'da, commit
mesajında da yok, kartta imza yok. Panelde 📢 Duyurular penceresi listeler,
raptiyeler ve siler. Bot ve panel akışının ayrıntısı panel deposunda
(`AGENTS.md` → "Duyurular hattı"). Bu dosyayı elle düzenlemek son çare; panel ve bot
sıralamayı, tekrar kontrolünü ve 3 raptiye sınırını sizin yerinize yapıyor.

**Veri sözleşmesi** (en yeni başta, bilinmeyen alanlar panelde serileştirmede atılır):

```json
{ "_aciklama": "Bot ve panel yazar; elle düzenleme gerekmez",
  "duyurular": [ { "id": "wamid.HBgM…", "capa": "d-9f2c1a7e", "mesajlar": ["wamid…"],
    "kaynak": "whatsapp", "zaman": "2026-10-18T14:32:00+03:00", "metin": "*Toplantı* yarın…",
    "sabit": false,
    "medya": [ { "tur": "gorsel", "src": "images/duyurular/9f2c1a7e44b0d3a1.webp", "en": 1600, "boy": 1067 },
               { "tur": "video", "src": "images/duyurular/ab12cd34ef567890.mp4" } ] } ] }
```

- `id` iletinin WhatsApp kimliği (içe aktarılanda `imp-` + özet), tekrar kontrolünün
  anahtarı. `capa` = `d-` + `sha256(id)`'nin ilk 8 hanesi; sitedeki `#d-…` çapası bu.
  `mesajlar` bu duyuruya birleşmiş bütün ileti kimlikleri.
- `kaynak` `whatsapp` | `aktarim` (bir kerelik geçmiş içe aktarımı).
- `zaman` `YYYY-MM-DDTHH:MM:SS+03:00`: Türkiye 2016'dan beri sabit UTC+3, yani
  gün ve saat dilimsiz okunabilir. Kartta tarih `atilimai.tarih(zaman.slice(0,10))`
  (ay adı ortak sözlükten, dile göre), saat `zaman.slice(11,16)`.
- `sabit` yoksa `false`. `medya[].src` göreli ve `images/duyurular/<16 hane>.(webp|mp4)`;
  sayfa bunun dışındaki her adresi atlar, `http(s)` ile başlayanı da.
- Metin en çok 4096 karakter (WhatsApp'ın sınırı; panel kesmez, reddeder). Biçim
  WhatsApp'ınki: `*kalın*`, `_italik_`, `~üstü çizili~`, `` `kod` ``, düz `http(s)` bağlantılar.
  Çizici yalnızca bunları üretir; HTML, `javascript:` bağlantı ve başka her şey düz metin kalır.

**Ana sayfada ne görünür (raptiye kuralı).** Sunucu en çok 3 `sabit: true` kabul eder;
sayfa da dosya elle bozulursa diye üçte keser (zamana göre en yeniler).

| Raptiyeli | Ana sayfada |
|---|---|
| 1 | yalnız o duyuru, **medyalı** ve kısaltmasız |
| 2–3 | raptiyeliler, yalnız metin (kısaltmalı) |
| 0 | en yeni üç duyuru, yalnız metin |

Metin ana sayfada 420 karakterde kısalır (sözcük sınırında, sonuna `…`, vekil çift
bölünmez); kısalan duyuruda "Devamı arşivde", kısalmayan ama medyası olanda
"Görsel/Video/Görseller arşivde" bağlantısı çıkar (medya ana sayfada yalnız tek raptiyelide basılır). Satırın altında "Arşivde N duyuru daha." ve "Bütün duyurular"
bağlantısı var. Bağlantı `duyurular.html#d-<capa>`: arşivde duyuruya iner.

**Çapa.** Arşiv çizildikten sonra `location.hash` `d-` + 8 onaltılık hane ise o satıra
`scrollIntoView({behavior:"instant"})` ile gider (`html{scroll-behavior:smooth}` animasyonlu
kaydırmayı kesiyordu), `focus({preventScroll:true})` ile odaklar ve `:target` ile
bir yüzey basamağı yukarı alır. Bilinmeyen çapa sessizce yok sayılır.

**Üç durum, üç ayrı cümle** (Haftalık rapordaki ders; bir daha birleştirme): yükleniyor
("Duyurular yükleniyor…"), okundu ama duyuru yok ("Henüz duyuru yok."), istek düştü
("Duyurular şu an yüklenemedi." + **Yeniden dene**; 10 sn'de ilk bayt gelmezse de).
Statik biçimlendirme boş-durum cümlesini söylediği için ağ hatası asla "duyuru yok" gibi
görünmemeli. Arşiv bugün boş: **geçmiş bir yayın varmış gibi yazma**. Duyuru metni
çevrilmez; İngilizcede satırlara `atilimai.tr(el)` ile `lang="tr"` konur.

**İki kopya çizici, birbirinden ayrı tutulmalı.** `temizDuyuru`, `waBicim` (+ `BICIM`),
`zamanYaz`, `duz`, `medyaYaz` ve `duyuruYaz` hem `index.html`'in "3a" bölümünde hem
`duyurular.html`'in betiğinde var; ortak dosya yok (derleme yok, sayfalar kendi kendine
yeter). Her kopyanın üstünde `/* kopya: index.html ↔ duyurular.html */` yazıyor. Birini
değiştirirsen ötekini de değiştir ve `grep -n "kopya: index.html" *.html` ile ikisini
karşılaştır. Fark bilerek: ana sayfa `kisalt`, `secilenler` ve `arsivBag`'ı da taşır;
arşivde `duyuruYaz` her zaman medyalı, kısaltmasız.

**Discord'a gitmez.** İş akışı yalnızca `content/haberler.json` değişince çalışır;
`content/duyurular.json` ve `images/duyurular/` onu tetiklemez. Duyuruyu Discord'a
yollamak istersen yeni bir karar ve ayrı bir iş akışı gerekir.

**`innerHTML` yok.** Bot metni de panelden gelen metin kadar güvensiz girdi:
`textContent`/`createTextNode` ile basılır, `href` ve `src` yalnızca denetlenmiş
kalıplarla girer.

## Discord yayını

**Site Discord'u anmıyor.** 12 Ekim 2026'dan beri sitede Discord bağlantısı yok
ve site metni botun raporu Discord'a gönderdiğinden söz etmiyor (ekip kararı).
Bot ise olduğu gibi çalışıyor. Kaldırılan her parçanın birebir kopyası ve geri
ekleme adımları [`discord.md`](discord.md)'de. HTML'deki geliştirici yorumları
botu ve kalıcı `?sira=` şemasını anlatmaya devam ediyor; onlar sitede görünmüyor,
silme.

`scripts/discord-gonder.js`, `.github/workflows/haftalik-rapor.yml` tarafından
**yalnızca `content/haberler.json` değiştiğinde** çalıştırılır.

- En yeni sayıyı okur, `content/.son-gonderilen` dosyasına bakar, o sayı daha
  önce gönderildiyse hiçbir şey yapmaz. Yani aynı sayıdaki düzeltme siteye
  yansır, Discord'a gitmez.
- Her haber ayrı bir embed olur. Discord bir mesajda en fazla 10 embed ve
  toplam 6000 karakter kabul ettiği için embed'ler gruplanıp arka arkaya
  birkaç mesaj halinde gönderilir.
- **Metin arası görsel satırları açıklamadan çıkarılır** (Discord'da çıplak bir
  bağlantı olarak durup kotadan yiyorlardı); varsa görselin açıklaması italik
  kalır. Haberin kendi `gorsel` alanı boşsa metindeki **ilk** görsel embed
  görseli olur — haber Discord'da da görselsiz kalmasın.
- Gönderimden sonra `.son-gonderilen` dosyasını `main`'e geri push eder
  (commit mesajında `[skip ci]` var, kendini tetiklemez).
- Webhook adresi `DISCORD_WEBHOOK` secret'ından gelir. **Asla koda yazma** —
  depoya girdiği anda adresi gören herkes kanala mesaj atabilir.

Yerelde denemek:

```bash
KURU_CALISMA=1 node scripts/discord-gonder.js          # göndermez, yazdırır
DISCORD_WEBHOOK="https://discord.com/api/webhooks/…" \
  node scripts/discord-gonder.js                       # gerçekten gönderir
```

## Yayınlama

`main`'e push → Vercel `atilimai.org`'u, GitHub Pages eski adresi otomatik
yayınlar. Derleme yok, genelde bir dakika. Discord botunun "Devamını oku"
bağlantıları da `atilimai.org`'a gidiyor (iş akışındaki `SITE_URL`, 19 Ekim
2026'dan beri).
Yayının bittiğini görmek için sayfayı sert yenile (Ctrl+Shift+R); tarayıcı eski
HTML'i önbellekte tutabiliyor.

## Tuzaklar

- **`file://` ile açma.** Sayfalar haberleri `fetch` ile okur, dosya
  protokolünde bu engellenir. Ana sayfa *"Haftalık rapor şu an yüklenemedi."*
  der, okuma sayfaları kendi hata kartını gösterir. Yerel sunucu kullan: depo
  kökünde `python -m http.server 8000` (ya da `npx serve .`), sonra
  `http://localhost:8000`. Telefondan bakmak için aynı ağda `localhost` yerine
  bilgisayarın IP adresini yaz. Değişikliği gerçek `content/haberler.json` ile
  dene; kaynağı, görseli ya da tam metni boş olan haber farklı çiziliyor.
- **`innerHTML` kullanma.** Panelden gelen metin kullanıcı girdisidir; her şey
  `textContent` ile basılıyor ve bu bilinçli. Tek istisna, sayfaların kendi
  oluşturduğu DOM düğümleridir.
- **Bağlantı alanları `href`/`src` niteliğine giriyor.** Panel `http(s)` dışını
  reddediyor, ama dosya elle de düzenlenebiliyor. Üç sayfa da her haberi
  çizmeden önce `temizHaber()`'den geçiriyor: `link` ve `gorsel` yalnızca
  `http(s)` ise kalıyor (`javascript:` bir bağlantı tıklanınca çalışırdı),
  metin alanları metne çevriliyor, nesne olmayan kayıt atlanıyor. Atlanan
  kayıt **sırayı kaydırmaz** — `?sira=` özgün dizindeki konumdur. Eskiden tek
  bir `null` kayıt bütün akışı ve arşivi "şu an yüklenemedi" diye düşürüyordu;
  ağ hatası olmayan bir şeyi ağ hatası diye. Yeni bir alan eklersen süzgece
  de ekle, üç kopyası var.
- **Üç sayfa aynı JSON'u okuyor.** Alan adı değiştirirsen `index.html`
  ("Haftalık rapor" bölümü), `haberler.html`, `haber.html` ve
  `scripts/discord-gonder.js` — dördü birden güncellenmeli. Panel tarafındaki
  sözleşme de (`src/lib/site/news.ts`) aynı adları kullanıyor.
- **Ayrıntı sayfası sıraya göre çalışıyor** (`?sira=0`). Bir sayının haber
  sırası değişirse eski bağlantılar başka habere düşer. Kalıcı bağlantı
  gerekiyorsa haberlere kimlik alanı eklemek gerekir — bugün yok.
- **Panelin önizlemesi bu depodaki `haberler.html`'i çekiyor.** Sayfanın kendi
  `fetch("content/haberler.json")` çağrısını taslak veriye yönlendirerek
  çiziyor. Yani o çağrının biçimini değiştirirsen panelin önizlemesi bozulur;
  buna dokunacaksan panel tarafında `src/lib/site/preview.ts` dosyasına da bak.
- **Altı sayfa belirteçlerini kendisi taşır, bilerek.** 13 Ekim 2026'dan beri
  renk bloğu (palet, koyu roller, iki açık tema bloğu) altı sayfada birebir
  aynı; boşluk, yarıçap ve ray belirteçleri sayfaya göre değişiyor, her sayfa
  yalnızca kullandığını tanımlıyor. Ortak bir stil dosyası panelin
  önizlemesini bozmazdı — önizleme şablona yayımlanmış sitenin `<base href>`'ini
  ekliyor, göreli bir `<link>` oraya çözülür — ama her sayfanın ilk çizimine
  engelleyici bir istek ekler, karşılığında giderilecek bir sapma yok. Bir
  belirtecin değerini değiştirirsen altı dosyada da ara:
  `grep -n -- "--lamba-d:" *.html`.
- **Dış kaynak yok.** Site hiçbir CDN'den kod çekmiyor; 11 Ekim 2026'dan beri
  yazı tiplerini de Google Fonts'tan değil `fonts/` klasöründen sunuyor (nasıl
  üretildikleri `fonts/README.md`'de). Google her yüzü latin + latin-ext diye
  ikiye bölüyordu ve Türkçe ikisini birden indiriyordu; ziyaretçinin IP'si de
  Google'a gidiyordu. Ana sayfada ~430 KB'tan 215 KB'a indi. Yeni bir karakter
  ya da ağırlık gerekirse dosyayı aynı yolla yeniden üret — CSS'e Google
  bağlantısı geri ekleme. `haberler.html`'deki her `src`'nin ikinci, mutlak
  Pages adresi panelin önizlemesi için: önizleme sayfayı kendi kökeninde
  çiziyor, göreli yol orada kırılıyor. Bir kütüphaneye ihtiyacın olduğunu
  düşünüyorsan önce "Kilitli kararlar"a bak.
- **Oklar simge, karakter değil.** `→ ↗ ← ▾` sitenin üç yazı tipinde de yok;
  sistem yazı tipinden çiziliyor ve ekran okuyucu "kuzeydoğu oku" diye
  okuyordu. Her sayfanın başında gizli bir `<svg class="tanimlar">` içinde
  `<symbol>`'ler var (`i-ileri`, `i-dis`, `i-geri`, `i-asagi`); bağlantıya
  `<svg class="ok" aria-hidden="true"><use href="#i-dis"/></svg>` koy, betikte
  `ikon("i-dis")`. **Yeni sekmede açılan her bağlantı** bunu `.gizli` bir
  " (yeni sekmede açılır)" ile söyler — betikte `yeniSekme(a)`.
- **Panelden gelen metni büyük harfe çevirme.** `.etiket` eskiden
  `text-transform:uppercase` taşıyordu; `lang="tr"` altında bu "Vision"ı
  "VİSİON" yapıyor. Kategorinin dili belli değil, o yüzden panelin yazdığı
  biçim basılıyor. Sitenin kendi Türkçe etiketleri ("Tamamlandı") büyük harf
  kalabilir.
- **Logo varlıkları türetilmiştir ve zincir beş dosya.** `images/ai_s.png`
  kaynaktır. Ondan üretilenler: `favicon.png` ve `images/ai_mark.png` (renkler
  ters çevrilip siyah atılarak), `favicon.svg` ve `apple-touch-icon.png` (A
  işaretinin geometrisi elle çizilerek), `images/og.jpg` (paylaşım kartı,
  `ai_mark.png`'yi kullanıyor). **Kaynağı değiştirirsen beşini de yeniden
  üret**, yoksa sekme logosu, nav işareti, telefon simgesi ve paylaşım kartı
  kaynaktan ayrı düşer.

  `favicon.svg` ile `apple-touch-icon.png` kaynağın birebir küçültülmüşü
  *değil*: kaynaktaki saç çizgisi 16 px'te kayboluyor, o yüzden çizgi
  kalınlaştırıldı ve sağdaki ince "i" dilimi elendi. Geometri iki dosyada da
  aynı (32'lik kutuda `M25 5.5 L7 25.5 L17 25.5` ve `M25 5.5 L25 22.6`,
  çizgi 2.2); birini değiştirirsen diğerini de değiştir.

  `images/og.jpg` tarayıcıda `<canvas>` ile üretiliyor — makinede
  ImageMagick/PIL yok, `sips` de birleştirme yapamıyor. Kartın metni
  değişirse görseli yeniden üretmek gerekir; metin JPEG'e gömülü.
  **Yazı tiplerini `document.fonts.load()`'a metinle birlikte geçir:** Google
  Fonts `latin-ext` alt kümesini yalnızca ihtiyaç duyulunca indiriyor, boş
  çağrıda `ğ`/`ı`/`ş` inmiyor ve canvas o harflerde yedek yazı tipine düşüyor.

- **Paylaşım kartı yalnızca yayımlandıktan sonra görünür.** `og:url`,
  `canonical`, `og:image` ve `sitemap.xml` 18 Ekim 2026'dan beri
  `https://atilimai.org/` adresini gösteriyor. Vercel'de birincil alan adı
  çıplak `atilimai.org`, `www` oraya yönlendirir: insanlar adresi `https`'siz
  yazıyor ve WhatsApp iki yönlendirmeli zincirde önizlemeden vazgeçiyordu; kazıyıcılar oradan çekiyor,
  yereldeki dosyadan değil. WhatsApp ve Discord daha önce paylaşılmış bir
  bağlantının önizlemesini günlerce önbellekte tutabilir; görseli değiştirince
  `og.jpg?v=N` sayısını artır ki yeni adres gibi çekilsin.
- **`atilim-ai-web.vercel.app` yedek değil.** Vercel Domains'te 308 ile
  `atilimai.org`'a yönlenir. Bazı mobil operatörler `*.vercel.app`'in yeni edge
  IP'lerine ulaşamıyor; bağlantı paylaşırken hep `atilimai.org` kullan.
- **Araç klasörleri.** `.serena/`, `.playwright-mcp/` ve `.impeccable/` üçü de
  `.gitignore`'da. `.impeccable/` tasarım sistemi sidecar'ını ve kritik arşivini
  tutar; yerel araç durumudur, depoya girmemeli.
- **Arşivde iki sayı var.** İlk bülten (1. sayı, 2 haber) 23 Eylül 2026'da,
  2. sayı (5 haber) 6 Ekim 2026'da panelden yayımlandı ve Discord'a gitti. Ondan önce `content/haberler.json`
  9 Eylül'de temizlenmişti; eski kayıtlar yer tutucuydu ve numaraları (12–14)
  hiçbir şey saymıyordu, numaralandırma 1'den başladı. Metin yazarken arşivin
  gösterdiğinden uzun bir yayın geçmişi ima etme. `index.html`'deki statik boş
  durum cümlesi yerinde kalıyor: betik yoksa gösterilen tek metin o.
- **Discord yalnızca aynı numarayı atlar.** `content/.son-gonderilen` şu an
  **2**. Betik en yeni sayının numarası bu değere *eşitse* hiçbir şey
  göndermiyor; farklı her numarayı, daha küçük olsa bile, gönderiyor. Bu
  dosyada eskiden "yalnızca 14'ten büyük numaralar gider" yazıyordu; betik hiç
  öyle karşılaştırmadı, 1. sayı da dosyada 15 dururken bu yüzden gitti. Bir
  sonraki sayıya 3 numarasını ver; 2. sayıdaki bir düzeltme Discord'a gitmez.
- **Dokunma hedefi 44 px, satır sonu `overflow-wrap:anywhere`.** İkisi de
  ölçülerek getirildi: panelin izin verdiği 200 karakterlik bölünmez bir başlık
  okuma sayfalarında binlerce piksel yatay taşma yapıyordu. Panelden **ya da
  GitHub API'sinden** veri basan yeni bir metin öğesi eklersen `overflow-wrap`
  vermeyi unutma — ızgara ve flex çocuklarına `min-width:0` da gerekiyor, yoksa
  kural yazsan bile öğe içeriğinin altına inemez.
- **Düzenli haftalık buluşma yok.** Ekip 1 Ekim 2026'da bu buluşmadan
  vazgeçti; gün, saat ve oda o gün hem siteden hem bu belgelerden kaldırıldı.
  Yeni bir ekip kararı olmadan sayfaya tekrarlayan bir program, bir oda ya da
  haftalık bir buluşmaya davet ekleme.
- **Rapor salı günü çıkar, salıdan salıya bir haftayı kapsar.** Ekip
  kararı; 11 Ekim 2026'da siteye yazıldı: ana sayfadaki rapor girişi
  ve arşivin giriş cümlesi bunu söylüyor. Buluşmanın aksine raporun sabit bir
  günü var; bu ikisini karıştırma. 1. sayı bir çarşamba (23 Eylül) çıkmıştı,
  kural ondan sonrası için geçerli — eski sayının tarihini "düzeltme". Gün
  değişirse iki cümleyi de, bu maddeyi de, `PRODUCT.md`'deki karşılığını da
  güncelle.
- **Etkinlikler tarihli, tek seferlik.** Liste 28 Eylül–19 Ekim 2026 arası
  boştu; 19 Ekim'de 20 Ekim'deki Öğrenci Toplulukları Tanıtım Günü eklendi
  (Atılım Meydan, 10.00–16.00; bilgiler üniversitenin afişinden). 3 Kasım'da o
  satır ve üç fotoğrafı kaldırıldı, yerine 6 Kasım Cuma'daki Tanışma Toplantısı
  geldi (V!be İncek, 18.30; açıklama topluluğun Instagram hikâyesindeki
  afişin davetinden yola çıkılarak yazıldı; dönem projeleri ve hackathon
  takımları kısmı, mekândaki oyun alanı (kutu oyunları, bilardo, dart) ve yer
  ekipten — afişte yer henüz
  yoktu; bitiş saati verilmedi, bilerek yazılmadı). 30 Kasım'da o satır
  kalktı, yerine 4 Aralık Cuma'daki AI Masterclass geldi (L3025, 18.00;
  metin ve program topluluğun afişinden ve iki WhatsApp duyurusundan, sınıf
  ve kayıt formu ikinci duyurudan; bitiş saati verilmedi). Kayıt formu
  satırın açıklamasının altında `a.tl-bag` ile bağlı; kalıbı `#etkinlikler`'deki
  yorumda. 4 Aralık'ta yanına atölyede kullanılan iki materyal eklendi
  ("Materyal - 1", "Materyal - 2"): `materyaller/ai-masterclass/` altında UTF-8
  `.txt`, `download` ile iner. Bağlantılar `.tl-baglar` kutusunda yan yana.
  Etkinliği listeden sildiğinde `materyaller/` altındaki klasörünü de sil.
  Satır kalıbı `#etkinlikler`'nin içinde yorum olarak duruyor. Açıklamanın altına isteğe bağlı bir
  fotoğraf şeridi konabiliyor (`figure.tl-foto`, üç kare): dosyalar
  `images/etkinlikler/` altında 640 px kare WebP, her birinin kendi `alt`
  metni ve İngilizcesi var (`data-i18n-nitelik="alt:…"`). Satır kalkınca
  şerit de sayfadan kalkar, dosyalar depoda kalır; etkinliği listeden
  sildiğinde görsellerini de sil. **Geçen etkinlik
  kendiliğinden kalkar:** betik, bitiş günü (`<li data-bitis="YYYY-AA-GG">`,
  yoksa `<time datetime>`) ziyaretçinin bugününden önce olan satırı siliyor,
  liste boşalınca `hidden` duran `.tl-bos` dipnotunu açıyor. Betik yoksa satır
  kalır; geçen etkinliği yine de listeden sil. Tarih ile gün adı ayrı
  `<span>`'lerde (gün adı `.gun`): çeviri öğenin bütün metnini değiştiriyor,
  gün adı tarihin içinde dursaydı İngilizcede silinirdi.
- **Ölçüm rakamları ekipten geliyor.** `#hakkimizda`'deki üç rakam (3 tamamlanan
  proje, 10 tamamlanan etkinlik, 0 yürüyen proje) 28 Eylül 2026'da verildi;
  proje sayısı 17 Ekim 2026'da `Project1-browsertracker` çıkınca 4'ten 3'e indi,
  etkinlik sayısı 3 Kasım 2026'da 20 Ekim Tanıtım Günü sayılınca 10'dan 11'e
  çıktı (ekip onayıyla). Tahminle güncelleme; doğrulanmamış bir rakam gösterilecekse görünür bir yer
  tutucuyla gösterilir. Proje kartlarının metni depoların README'lerinden;
  README'de olmayan bir iddia ekleme.
- **Bölüm başlıklarının üstüne etiket koyma.** Dört tanesi vardı (mono 12 px,
  büyük harf, kehribar) ve kaldırıldı: `DESIGN.md`'nin kod yazılmadan önce isim
  vererek reddettiği kalıbın kendisiydi, ayrıca kategori etiketini eylem
  rengiyle basmak İki Kaynak Kuralı'nı kırıyordu. Başlıklar kendi ağırlığını
  taşıyor, bölüm adları menüde zaten var.
- **API'den gelen sayıyı biçimlendirmeye gömme.** Ana sayfada artık dış API
  çağrısı yok: GitHub'dan dil, yıldız ve çatal sayısı çeken depo penceresi
  6 Ekim 2026'da kaldırıldı, çünkü Projeler kartlarının zaten bağladığı
  depoları ikinci kez listeliyordu. "3 tamamlanan proje" satırı artık `#projeler`'e
  giden bir bağlantı. Böyle bir veri geri gelirse kural aynı: değer `hidden`
  gelir ve yalnızca yanıt ulaşınca açılır. Kimliksiz GitHub çağrısı saatte 60
  ile sınırlı ve kampüs ağı tek IP paylaşıyor; istek sessizce düşünce HTML'e
  gömülü bir sayı canlı veri gibi ekranda kalır.
- **Açılır bir satıra durağan halde gösterge ver.** Etkinlik satırları ve
  ölçüm satırları yalnızca `:hover` opaklığıyla işaretliydi — imleç gelene
  kadar görünmez, dokunmatikte hiç görünmez. Etkinliklerin açıklamaları,
  içindeki "önkoşul yok, laptop yeterli" cümlesi dahil, kimsenin göremediği bir
  tetiğin arkasında kalıyordu. Şimdi çizilmiş bir chevron üç hali de söylüyor,
  ve **betik yoksa gizleniyor**: yapılamayacak bir etkileşimi haber vermesin.
- **Azaltılmış hareket iptalinin seçicisi, geçişi kuran kuralla aynı
  özgüllükte olmalı.** Akordeonun kapalı hali `.js` kapısının arkasına
  taşındığında kuran seçici `.js .tl .detay` (0,3,0) oldu, iptal ise
  `.tl .detay` (0,2,0) kaldı — `prefers-reduced-motion` kaynakta doğru
  görünürken sessizce çalışmayı bıraktı. Bir kurala kapı sınıfı eklersen
  azaltılmış hareket bloğuna da ekle.
- **Yükleme sırasında alt bilgi yok.** `haberler.html` ve `haber.html` ilk
  isteği başlatırken `<body>`'ye `bekliyor` koyuyor; `.bekliyor footer`
  (ayrıntı sayfasında ayrıca `.bekliyor #govde`) `display:none`. Her çıkış —
  içerik, boş arşiv, hata, zaman aşımı — sınıfı kaldırıyor; betik yoksa sınıf
  hiç gelmiyor. Neden: masaüstünde boş listenin altındaki alt bilgi ilk ekranın
  ortasında duruyor, veri gelince ekrandan itiliyordu. Ayrıntı sayfasında
  kapak gövdenin *üstünde* açıldığı için gövde 448 px birden aşağı sıçrıyordu.
  1440 × 900'de ölçülen CLS 0,134 ve 0,548'di (iyi sınırı 0,1; 0,25 üstü
  kötü), şimdi 0,026 ve 0,012. Telefonda hiç görünmüyordu, çünkü orada alt
  bilgi zaten ekranın altında başlıyor — **yükleme hâlini masaüstü boyutunda
  ölç.** Yeni bir yükleme hâli eklersen, içerik geldiğinde ittiği her görünür
  öğeyi o sırada yerleşimden çıkar, ve yeni bir çıkış yolu eklersen `bitti()`'yi
  çağır.

## Kilitli kararlar

- **Bağımlılık yok.** Çatı, paket yöneticisi, derleme adımı eklenmeyecek ve
  CDN'den betik çekilmeyecek. Site bu sadelikte olduğu için Pages'te bedavaya
  ve anında yayınlanıyor.
- **İçerik panelden gelir.** JSON'u elle düzenlemek son çare; doğrulama ve
  sorumluluk kaydı panel tarafında.
- **Tam metin düz metindir.** HTML kabul etmiyoruz; panelden ham HTML yazma
  seçeneği bilerek elendi.
- **Discord her sayıyı bir kez gönderir.** Düzeltmeler sessizdir.
- **Sitede Discord geçmez.** Katılım yolu `katil.html`; Discord bağlantısı ve
  "rapor Discord'a da gider" bilgisi site metnine eklenmez. Geri dönülecekse
  `discord.md`'den başla.
