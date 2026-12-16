# GELİŞTİRİLECEK KISIMLAR / YAPILACAKLAR LİSTESİ

> **Yeni bir Claude / AI oturumu için:** Bu repoyu çektiysen önce bu dosyayı oku.
> Listeyi kullanıcıya özetle ve **hangi maddeyle başlanacağını sorup onay al.**
> Onay gelmeden kod değiştirme. Bitirdiğin maddeyi `[x]` yap ve altına kısa not düş.
> Push yalnızca sahibin açık onayıyla yapılır.
> 🙋 işaretli (manuel/fiziksel) işleri AI yapmaz; kullanıcıya hatırlatır ve ne gerektiğini söyler.
> 1–4. bölümlerdeki işaretsiz maddeler varsayılan olarak 🤖 (AI) işidir; fiyat, yorum, fotoğraf gibi veriler sahipten istenir.

Canlı site: https://hakanaydemir20.github.io/mayt-web/
Yerel çalıştırma: proje klasöründe `python -m http.server 8095` → http://127.0.0.1:8095/
Büyük dosyalar (`index.html`, `koleksiyon.html`) baştan sona okunmaz; `grep` ile ilgili kısım bulunur.

## REVİZE — 17.12.2026 (Burcu'nun manuel incelemesi, website_analiz.docx)
_Uygulayan: burcu-bot (Claude)._
- [x] Ölçü alanları kaldırıldı (ölçüyü usta alır); yalnızca **adet** kaldı. Fiyat kutusu ve `fiyatlar.js` kaldırıldı (sitede fiyat olmayacak).
- [x] WhatsApp mesajı sadeleşti: model, renk, kapı tipi + camlı/camsız, kulp, adet, süpürgelik isteği. Kasa, ölçü ve link yok.
- [x] "Görselle birlikte gönder" ve "Tasarım linkini kopyala" kaldırıldı (seçim yine adres çubuğunda tutuluyor; e-katalogdan model açmak için).
- [x] Kapı tipi: tek kanat / sürgülü / çift kanat. **Cam artık ayrı bir seçenek** ("Camlı" kutusu), her tipte çalışıyor. Cam çeşitleri (yarım, boydan, WC camı, menfez, asansör cam) sitede tek tek sunulmuyor; notta görüşmede belirleneceği yazıyor.
- [x] Sürgülü kapı **duvar içi (cep)**: kanat sağdaki duvarın içine kayar, ray görünmez, iki yüzde gömme kulp. Sürgüden başka tipe geçince seçilen kulp geri geliyor (kulp artık zorla değiştirilmiyor).
- [x] **Hazır desenlerin tümü kaldırıldı** (Düz, Atlas, İki panelli, Dikey çizgili + 5 yeni). Sadece koleksiyon modelleriyle çalışılıyor; ilk model varsayılan. "Kendi desenini oluştur" duruyor.
- [x] "Desen ailesi" filtresi kaldırıldı, "Model ara" kaldı.
- [x] Standart renkler: Beyaz (RAL 9016), Kırık beyaz (RAL 9010), Mat beyaz, Antrasit (RAL 7016). RAL kodu girişi "Başka renk" altında duruyor.
- [x] Kasa modeli, kasa rengi ve süpürgelik rengi seçimleri kaldırıldı. Yerine "Kapınızla uyumlu süpürgelik ister misiniz?" sorusu: ayarlarda Evet/Hayır + ilk etkileşimden ~7 sn sonra yandan kayan kart (oturum başına bir kez). Cevap mesaja yazılıyor; "Evet" 3B'de süpürgeliği kapı renginde gösteriyor.
- [x] **Mutfak Tasarla kaldırıldı** (sayfa, `mutfak-3d.js`, menü ve footer linkleri, kategori sayfasındaki araç kutusu). Mutfak ölçüsü yazısının sonu WhatsApp'a yönlendiriyor.
- [ ] Kulp renkleri kulp modelleriyle birlikte güncellenecek (🙋 model listesi).
- [ ] Koleksiyon modeli → 3B desen aktarımı eksik (🙋 hangi modellerde neyin yanlış olduğu).
- [ ] E-katalog: şimdilik mevcut sürüm duruyor; 🙋 Burcu'nun tasarladığı katalog (PDF) gelince sayfa ona göre kurulacak.
- [ ] Blog yazıları doğruluk kontrolü (🙋 Burcu).
- [ ] Ana sayfa giriş animasyonu geliştirilecek (🙋 ne yönde: hız, sahneler, görseller).

## 1. MÜŞTERİ KAZANDIRACAK İŞLER (öncelikli)
- [x] **Tasarımdan teklife:** Kapını Tasarla'da seçilen model/renk/desen/kol/ölçü tek tıkla WhatsApp veya form ile teklif talebine dönüşsün; tasarımın görüntüsü (mevcut `mayt:snapshot`) eklensin.
  - _burcu-bot (Claude), 16.12.2026:_ "Ölçü ve adet" alanları eklendi (2B ölçü etiketleri de güncelleniyor). WhatsApp mesajına ölçü, adet ve tasarım linki giriyor. "Görselle birlikte gönder": telefonda paylaşım menüsüyle görsel + mesaj; bilgisayarda görsel iner, WhatsApp sohbeti açılır. Görüntü `mayt:compare` ile alınıyor, 3B modül yüklü değilse otomatik yükleniyor. Form yerine WhatsApp kullanıldı.
- [ ] **Anlık fiyat aralığı:** Ölçü ve modele göre "yaklaşık ₺X–Y" tahmini gösterilsin (fiyat tablosu sahipten alınacak).
  - _burcu-bot (Claude), 16.12.2026:_ Altyapı hazır: `fiyatlar.js` (kapı türü, kasa, kulp, özel renk ekleri; standart üstü ölçüde alanla orantılı). Tablo boş (`null`) olduğu için kutu gizli. **Bekleyen:** 🙋 fiyatlar.
- [x] **Tasarım paylaşma linki:** Seçimler URL parametresine yazılsın; link açılınca aynı kapı yüklensin.
  - _burcu-bot (Claude), 16.12.2026:_ Parametreler: r, c, ral, p, k, kr, ks, kk, s, g (genişlik), y (yükseklik), a (adet). Adres çubuğu her seçimde güncelleniyor; "Tasarım linkini kopyala" butonu (telefonda paylaşım menüsü). Kendi çizilen desen linke sığmadığı için eklenmiyor, mesajda görsel istenmesi notu var.
- [ ] **Referanslar ve yorumlar:** Gerçek müşteri yorumları ve teslim edilen iş fotoğrafları bölümü.
  - _Bekleyen:_ 🙋 gerçek yorumlar (isim/izin) ve iş fotoğrafları. Uydurma yorum eklenmeyecek.

## 2. 3D STÜDYO (`studio-3d.js`, `kapini-tasarla.html`)
- [x] İki tasarımı yan yana karşılaştırma.
  - _burcu-bot (Claude), 16.12.2026:_ Stüdyoda zaten vardı ("Karşılaştırma için kaydet" + kaydırmalı referans/canlı görünüm); ek iş gerekmedi.
- [x] Oda tipi seçimi (yatak odası, banyo, salon) — farklı dekorlar.
  - _burcu-bot (Claude), 16.12.2026:_ 3B kontrollerde "Oda" seçimi: Salon (mevcut), Yatak odası (yatak, komodin, lamba), Banyo (fayans duvar/zemin, lavabo dolabı, ayna, havlu). Arka odanın eşyaları ve duvar malzemesi değişiyor. Link parametresi `o`.
- [x] AR: telefon kamerasıyla kapıyı kendi duvarında görme.
  - _burcu-bot (Claude), 16.12.2026:_ "Duvarımda gör (AR)": kapı (kasa + kanat + kulp + desen) GLTFExporter ile GLB'ye aktarılıyor, model-viewer (vendor/model-viewer, yerel) ile `ar-placement="wall"`, girilen ölçüye göre ölçekli. Android: WebXR, iOS: Quick Look (USDZ otomatik). Masaüstünde 3B önizleme. **Not:** Gerçek telefonda denenmedi; ilk kontrolde iPhone ve Android'de test edilmeli.
- [x] Çift kanat, sürgülü ve camlı kapı seçenekleri.
  - _burcu-bot (Claude), 16.12.2026:_ "Kapı tipi" kartları: Tek kanat, Camlı (buzlu cam + çıtalar, kanatta gerçek boşluk), Sürgülü (duvar önü ray, sağa kayar, çekme kulbu otomatik), Çift kanat (aynı açıklıkta iki kanat, ters yöne açılır, desen iki kanada bölünür). WhatsApp mesajında ve linkte (`t`) var; `fiyatlar.js`'te `tip` eki.

## 3. TEKNİK VE SEO
- [x] Mobil hız (Lighthouse) ölçümü; görselleri WebP'ye çevirme, Three.js'i gecikmeli yükleme.
  - _burcu-bot (Claude), 16.12.2026:_ `gorseller/` için WebP kopyaları üretildi (7,8 MB → 3,2 MB); ana sayfa, koleksiyon ve stüdyo WebP kullanıyor, JPG'ler PDF ve paylaşım için duruyor. Three.js stüdyoda zaten yalnızca 3B açılınca yükleniyor; model-viewer (1 MB) yalnızca AR'a basınca. Lighthouse ölçümü bu ortamda yapılamadı (Google Fonts ve dış ağ kapalı); yayından sonra PageSpeed Insights ile ölçülmeli.
- [ ] Schema (LocalBusiness, FAQ), Google İşletme Profili bağlantısı, yerel SEO sayfaları (ör. "İstanbul iç kapı imalatı").
  - _burcu-bot (Claude), 16.12.2026:_ LocalBusiness (HomeAndConstructionBusiness) ve FAQPage zaten vardı. Eklenenler: kategori sayfalarında İzmir odaklı başlıklar + CollectionPage/Service/ItemList şeması, Mutfak Tasarla'da HowTo şeması, sitemap güncellendi. Firma İzmir'de olduğu için "İstanbul" sayfası açılmadı (yanıltıcı olur). **Bekleyen:** 🙋 Google İşletme Profili linki gelince `sameAs`'a eklenecek.
- [ ] Analitik: kaç kişi tasarım yaptı / kaçı teklif istedi.
  - _burcu-bot (Claude), 16.12.2026:_ Altyapı hazır: `analitik.js` (varsayılan kapalı). Olaylar: kapi_tasarim_basladi, kapi_teklif_gorselli, kapi_link_paylas, kapi_ar_ac, mutfak_tasarim_basladi, mutfak_teklif_gorselli, mutfak_link_paylas, katalog_pdf, whatsapp_tikla. **Bekleyen:** 🙋 GoatCounter adresi (çerezsiz, önerilen) veya GA4 kimliği (çerez onayı gerekir).
- [ ] Kendi alan adı (ör. mayt.com.tr) bağlama.
  - _Not:_ mayt.com.tr zaten Burcu'nun; site şu an orada cPanel'de (eski sürüm). Karar 🙋: yeni sürüm cPanel'e mi yüklenecek, yoksa alan adı GitHub Pages'e mi yönlendirilecek (CNAME + DNS)? Karar gelmeden CNAME eklenmedi.

## 4. İÇERİK
- [ ] Blog'a düzenli yeni yazılar.
  - _burcu-bot (Claude), 16.12.2026:_ 3 yeni yazı: "Mutfak ölçüsü nasıl alınır?", "Sürgülü kapı mı, açılır kapı mı?", "Camlı iç kapı" (`tools/build_seo.py`, 9 yazı). Madde sürekli olduğu için açık bırakıldı.
- [ ] İmalat / showroom videosu.
- [x] İngilizce dil desteğinin tüm sayfalarda eksiksiz çalışması.
  - _burcu-bot (Claude), 16.12.2026:_ Ana sayfa ve koleksiyon zaten tam (kontrol edildi). Kapını Tasarla ve Mutfak Tasarla'ya TR/EN anahtarı ve `i18n-araclar.js` eklendi (aynı `mayt_lang` ayarı; dinamik metinler dahil). Blog/SSS/kategori/e-katalog Türkçe SEO sayfaları: EN seçiliyse üstte "sayfa Türkçe" notu çıkıyor. Blog yazılarının İngilizce çevirisi istenirse ayrı iş.

## 5. ÜRÜN, KATALOG VE KATEGORİLER
Etiketler: 🤖 AI yapar · 🙋 Manuel/fiziksel (sahip yapar) · 🤝 Birlikte

- [x] 🤖 **Daha fazla kapı modeli:** Yeni kapı tasarımlarıyla seçenekleri artırma (3D stüdyo dahil).
  - _burcu-bot (Claude), 16.12.2026:_ 5 yeni desen (2B kart + 3B oluk): Çerçeve, Yatay çizgili, Kemerli, Kafes, Baklava. Kapı tipleri (camlı, sürgülü, çift kanat) ile birlikte kombinasyon sayısı arttı.
- [x] 🤖 **3D hazır tasarım kütüphanesi:** Stüdyodaki hazır kapı tasarımları kütüphanesini genişletme, filtrelenebilir hale getirme.
  - _burcu-bot (Claude), 16.12.2026:_ Koleksiyon desenlerine "Desen ailesi" filtresi ve "Model ara" kutusu eklendi (Türkçe karakter duyarsız). E-katalogdaki her model `kapini-tasarla.html?p=catalog-…` ile stüdyoda açılıyor.
- [x] 🤖 **Ürün kategorileri:** Sadece kapı değil; Kapı, Mutfak, Dolap, Masa vb. ahşap mobilya kategorileri ve sayfaları açılacak.
  - _burcu-bot (Claude), 16.12.2026:_ `kategoriler.html` + `mutfak-dolabi.html`, `banyo-dolabi.html`, `dolap-gardirop.html`, `masa.html`, `dekorasyon.html` (kapı → koleksiyon). Veri: `tools/urunler.json`, üretim: `python tools/build_seo.py .`. Menü ve footer güncellendi.
- [ ] 🤝 **Kategorilere ürün yükleme:** Yeni kategorilere ürün ve görseller eklenecek. AI sayfa/kart yapısını kurar; ürün bilgisi ve görseller sahipten gelir.
  - _burcu-bot (Claude), 16.12.2026:_ Yapı hazır; eldeki 4 fotoğraf (mutfak-1/2, banyo-1, dekorasyon-1) kartlara kondu. Masa ve dekorasyon boş ("fotoğraflar ekleniyor" notu). **Bekleyen:** 🙋 fotoğraflar ve ürün bilgisi.
- [ ] 🙋 **Ürün fotoğrafları:** Mutfak, dolap, masa vb. işlerin fotoğrafları çekilip `gorseller/` klasörüne (veya AI'ya) iletilecek.
- [x] 🤖 **E-katalog:** Sayfaları çevrilebilen (flipbook) dijital katalog sayfası; kategorilere göre bölümler, PDF indirme.
  - _burcu-bot (Claude), 16.12.2026:_ `e-katalog.html`: masaüstünde çift sayfa, telefonda tek sayfa çevirme (tıklama, ok tuşları, kaydırma), bölüm çipleri, içindekiler. `MAYT-katalog.pdf` (25 sayfa, 3 MB). Üretim: `python tools/build_katalog.py .` (index.html'deki 66 model + urunler.json).
- [ ] 🤝 **Kapı animasyonları (Google Flow + Nano Banana):** AI prompt ve sahne senaryolarını hazırlar; üretim Google Flow stüdyosunda manuel yapılır; çıkan videoları AI siteye yerleştirir.
  - _burcu-bot (Claude), 16.12.2026:_ 5 sahnelik prompt rehberi: `icerik/kapi-animasyon-promptlari.md`; videolar için `videolar/` klasörü açıldı. **Bekleyen:** 🙋 Flow'da üretim; videolar gelince siteye yerleştirilecek.

## 6. MUTFAK TASARLA (3D MUTFAK OLUŞTURUCU) — 17.12.2026'da kaldırıldı (mutfaklar 3ds Max ile çiziliyor)
Kapını Tasarla'ya benzer; ölç → gir → mutfak oluşsun.

- [x] 🤖 **Ölçü alma animasyonu:** Mutfak yaptırmak isteyenlere hangi ölçüleri alacağını adım adım gösteren animasyon (duvar uzunlukları, tavan yüksekliği, pencere/kapı yeri ve ölçüsü, su/gider, ocak/doğalgaz ve priz konumları, kolon/girinti). Sonunda "Ölçülerini gir" butonu oluşturucuya götürür.
  - _burcu-bot (Claude), 16.12.2026:_ 6 adımlı animasyonlu SVG rehber (duvar, tavan, pencere/kapı, su-gider, ocak/gaz/priz, kolon), otomatik oynatma + ileri/geri, sonunda "Ölçülerini gir" butonu. HowTo şeması.
- [x] 🤖 **Ölçü giriş ekranı:** Mutfak şekli seçimi (düz, L, U, ada) ve ölçü alanları; mobilde rahat kullanım.
  - _burcu-bot (Claude), 16.12.2026:_ Düz / L / U / Adalı kartları; Duvar A-B-C, tavan, ada uzunluğu (cm), pencere konumu/genişliği, buzdolabı ve bulaşık makinesi seçimi. Mobil uyumlu.
- [x] 🤖 **3D mutfak oluşturucu:** Girilen ölçülere göre alt/üst dolaplar, tezgâh ve beyaz eşya boşlukları otomatik yerleşsin (Three.js, `studio-3d.js` altyapısından yararlanılabilir).
  - _burcu-bot (Claude), 16.12.2026:_ `mutfak-3d.js` (Three.js): alt/üst/boy dolaplar, köşe modülleri, tezgâh, evye pencere önüne, bulaşık makinesi yanına, ocak+fırın en uygun boşluğa, davlumbaz; boşluklar 30–60 cm modüllerle doluyor. Ada: ocak, taşma ve tabureler. Alt/üst/boy dolap ve tezgâh metresi hesaplanıyor.
- [x] 🤖 **Seçim pencereleri (mini kartlar):** Hazır renk temaları, tezgâh/mermer seçimi, dolap (kapak) rengi, kulp modeli, kapak modeli, tezgâh arası (fayans) seçimi.
  - _burcu-bot (Claude), 16.12.2026:_ 5 hazır tema, 5 tezgâh (beyaz mermer, calacatta, siyah granit, meşe, beton), 9 kapak rengi (+ üst dolap ayrı renk), kapak modeli (düz, çerçeveli, çizgili), kulp (gola, siyah/inox/pirinç çubuk, bas-aç), tezgâh arası (metro, zellige, tezgâhla aynı, boyalı cam). Renkler ve malzemeler sahibin gerçek listesiyle güncellenecek (🙋).
- [x] 🤖 **Gerçekçi oda:** Gece/gündüz ışığı, duvar rengi, ekran görüntüsü indirme (kapı stüdyosundaki gibi).
  - _burcu-bot (Claude), 16.12.2026:_ Gece ışığı (dolap altı LED + sarkıt lambalar), duvar rengi, önden/köşeden/üstten bakış, sürükle-döndür, ekran görüntüsü indirme.
- [x] 🤖 **Tasarımdan teklife:** Mutfak tasarımı ve ölçüleri tek tıkla WhatsApp/form ile teklif talebine dönüşsün.
  - _burcu-bot (Claude), 16.12.2026:_ WhatsApp mesajına şekil, ölçüler, pencere, beyaz eşya, tüm seçimler, dolap/tezgâh metreleri ve tasarım linki ekleniyor; görselle gönderme ve link kopyalama var.
- [ ] 🙋 Gerçek mermer/tezgâh, kapak renkleri ve kulp seçeneklerinin listesi ve fotoğrafları sahipten alınacak.

## MANUEL / FİZİKSEL İŞLER (sahip)
- [ ] 🙋 Fiyat tablosu (fiyat aralığı özelliği için).
- [ ] 🙋 Müşteri yorumları ve teslim edilen iş fotoğrafları.
- [ ] 🙋 Google İşletme Profili açma/doğrulama.
- [ ] 🙋 Alan adı satın alma (ör. mayt.com.tr).
- [ ] 🙋 İmalat/showroom video çekimi.

## TAMAMLANANLAR
- [x] Ana sayfa: "Kapını Tasarla" kutusu yerine animasyonlu kapı imalatı (ölçü → kesim → freze → boya → montaj → teslim).
- [x] 16.12.2026 (burcu-bot / Claude): yukarıda [x] işaretli maddeler. Ayrıntılar her maddenin altındaki notlarda.
