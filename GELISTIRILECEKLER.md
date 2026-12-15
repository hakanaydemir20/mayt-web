# GELİŞTİRİLECEK KISIMLAR

> **Yeni bir Claude / AI oturumu için:** Bu repoyu çektiysen önce bu dosyayı oku.
> Listeyi kullanıcıya özetle ve **hangi maddeyle başlanacağını sorup onay al.**
> Onay gelmeden kod değiştirme. Bitirdiğin maddeyi `[x]` yap ve altına kısa not düş.
> Push yalnızca sahibin açık onayıyla yapılır.

Canlı site: https://hakanaydemir20.github.io/mayt-web/
Yerel çalıştırma: proje klasöründe `python -m http.server 8095` → http://127.0.0.1:8095/
Büyük dosyalar (`index.html`, `koleksiyon.html`) baştan sona okunmaz; `grep` ile ilgili kısım bulunur.

## 1. MÜŞTERİ KAZANDIRACAK İŞLER (öncelikli)
- [ ] **Tasarımdan teklife:** Kapını Tasarla'da seçilen model/renk/desen/kol/ölçü tek tıkla WhatsApp veya form ile teklif talebine dönüşsün; tasarımın görüntüsü (mevcut `mayt:snapshot`) eklensin.
- [ ] **Anlık fiyat aralığı:** Ölçü ve modele göre "yaklaşık ₺X–Y" tahmini gösterilsin (fiyat tablosu sahipten alınacak).
- [ ] **Tasarım paylaşma linki:** Seçimler URL parametresine yazılsın; link açılınca aynı kapı yüklensin.
- [ ] **Referanslar ve yorumlar:** Gerçek müşteri yorumları ve teslim edilen iş fotoğrafları bölümü.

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

## TAMAMLANANLAR
- [x] Ana sayfa: "Kapını Tasarla" kutusu yerine animasyonlu kapı imalatı (ölçü → kesim → freze → boya → montaj → teslim).
