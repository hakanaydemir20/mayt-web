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
- [ ] İki tasarımı yan yana karşılaştırma.
- [ ] Oda tipi seçimi (yatak odası, banyo, salon) — farklı dekorlar.
- [ ] AR: telefon kamerasıyla kapıyı kendi duvarında görme.
- [ ] Çift kanat, sürgülü ve camlı kapı seçenekleri.

## 3. TEKNİK VE SEO
- [ ] Mobil hız (Lighthouse) ölçümü; görselleri WebP'ye çevirme, Three.js'i gecikmeli yükleme.
- [ ] Schema (LocalBusiness, FAQ), Google İşletme Profili bağlantısı, yerel SEO sayfaları (ör. "İstanbul iç kapı imalatı").
- [ ] Analitik: kaç kişi tasarım yaptı / kaçı teklif istedi.
- [ ] Kendi alan adı (ör. mayt.com.tr) bağlama.

## 4. İÇERİK
- [ ] Blog'a düzenli yeni yazılar.
- [ ] İmalat / showroom videosu.
- [ ] İngilizce dil desteğinin tüm sayfalarda eksiksiz çalışması.

## 5. ÜRÜN, KATALOG VE KATEGORİLER
Etiketler: 🤖 AI yapar · 🙋 Manuel/fiziksel (sahip yapar) · 🤝 Birlikte

- [ ] 🤖 **Daha fazla kapı modeli:** Yeni kapı tasarımlarıyla seçenekleri artırma (3D stüdyo dahil).
- [ ] 🤖 **3D hazır tasarım kütüphanesi:** Stüdyodaki hazır kapı tasarımları kütüphanesini genişletme, filtrelenebilir hale getirme.
- [ ] 🤖 **Ürün kategorileri:** Sadece kapı değil; Kapı, Mutfak, Dolap, Masa vb. ahşap mobilya kategorileri ve sayfaları açılacak.
- [ ] 🤝 **Kategorilere ürün yükleme:** Yeni kategorilere ürün ve görseller eklenecek. AI sayfa/kart yapısını kurar; ürün bilgisi ve görseller sahipten gelir.
- [ ] 🙋 **Ürün fotoğrafları:** Mutfak, dolap, masa vb. işlerin fotoğrafları çekilip `gorseller/` klasörüne (veya AI'ya) iletilecek.
- [ ] 🤖 **E-katalog:** Sayfaları çevrilebilen (flipbook) dijital katalog sayfası; kategorilere göre bölümler, PDF indirme.
- [ ] 🤝 **Kapı animasyonları (Google Flow + Nano Banana):** AI prompt ve sahne senaryolarını hazırlar; üretim Google Flow stüdyosunda manuel yapılır; çıkan videoları AI siteye yerleştirir.

## 6. MUTFAK TASARLA (3D MUTFAK OLUŞTURUCU)
Kapını Tasarla'ya benzer; ölç → gir → mutfak oluşsun.

- [ ] 🤖 **Ölçü alma animasyonu:** Mutfak yaptırmak isteyenlere hangi ölçüleri alacağını adım adım gösteren animasyon (duvar uzunlukları, tavan yüksekliği, pencere/kapı yeri ve ölçüsü, su/gider, ocak/doğalgaz ve priz konumları, kolon/girinti). Sonunda "Ölçülerini gir" butonu oluşturucuya götürür.
- [ ] 🤖 **Ölçü giriş ekranı:** Mutfak şekli seçimi (düz, L, U, ada) ve ölçü alanları; mobilde rahat kullanım.
- [ ] 🤖 **3D mutfak oluşturucu:** Girilen ölçülere göre alt/üst dolaplar, tezgâh ve beyaz eşya boşlukları otomatik yerleşsin (Three.js, `studio-3d.js` altyapısından yararlanılabilir).
- [ ] 🤖 **Seçim pencereleri (mini kartlar):** Hazır renk temaları, tezgâh/mermer seçimi, dolap (kapak) rengi, kulp modeli, kapak modeli, tezgâh arası (fayans) seçimi.
- [ ] 🤖 **Gerçekçi oda:** Gece/gündüz ışığı, duvar rengi, ekran görüntüsü indirme (kapı stüdyosundaki gibi).
- [ ] 🤖 **Tasarımdan teklife:** Mutfak tasarımı ve ölçüleri tek tıkla WhatsApp/form ile teklif talebine dönüşsün.
- [ ] 🙋 Gerçek mermer/tezgâh, kapak renkleri ve kulp seçeneklerinin listesi ve fotoğrafları sahipten alınacak.

## MANUEL / FİZİKSEL İŞLER (sahip)
- [ ] 🙋 Fiyat tablosu (fiyat aralığı özelliği için).
- [ ] 🙋 Müşteri yorumları ve teslim edilen iş fotoğrafları.
- [ ] 🙋 Google İşletme Profili açma/doğrulama.
- [ ] 🙋 Alan adı satın alma (ör. mayt.com.tr).
- [ ] 🙋 İmalat/showroom video çekimi.

## TAMAMLANANLAR
- [x] Ana sayfa: "Kapını Tasarla" kutusu yerine animasyonlu kapı imalatı (ölçü → kesim → freze → boya → montaj → teslim).
