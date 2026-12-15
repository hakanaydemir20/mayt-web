# MAYT WEB

MAYT Kapı (İzmir, Buca, 1997'den beri) web sitesi: iç kapı imalatı, Kapını Tasarla ve Mutfak Tasarla 3B araçları, ürün kategorileri, e-katalog, blog ve SSS.

## 🔗 Siteyi görüntüle

**[▶ Siteyi aç — https://hakanaydemir20.github.io/mayt-web/](https://hakanaydemir20.github.io/mayt-web/)**

- [Ana sayfa](https://hakanaydemir20.github.io/mayt-web/)
- [Kapını Tasarla (2B/3B stüdyo, AR)](https://hakanaydemir20.github.io/mayt-web/kapini-tasarla.html)
- [Mutfak Tasarla (ölçü rehberi + 3B mutfak)](https://hakanaydemir20.github.io/mayt-web/mutfak-tasarla.html)
- [Ürünler (kategoriler)](https://hakanaydemir20.github.io/mayt-web/kategoriler.html)
- [E-katalog](https://hakanaydemir20.github.io/mayt-web/e-katalog.html) · [PDF](https://hakanaydemir20.github.io/mayt-web/MAYT-katalog.pdf)
- [İç kapı imalatı](https://hakanaydemir20.github.io/mayt-web/ic-kapi-imalati.html)
- [Blog](https://hakanaydemir20.github.io/mayt-web/blog/)
- [Sık sorulan sorular](https://hakanaydemir20.github.io/mayt-web/sss.html)

## Klasörler

| Yol | İçerik |
|---|---|
| `index.html`, `koleksiyon.html` | Ana sayfa ve koleksiyon |
| `kapini-tasarla.html`, `studio-3d.js`, `sketch-editor.js`, `studio-catalog-*.js` | Kapı tasarım stüdyosu (Three.js r180, yerel `vendor/three`); kapı tipi, oda tipi, AR (`vendor/model-viewer`, `vendor/three/GLTFExporter.js`) |
| `fiyatlar.js` | Fiyat tahmini tablosu (boşken fiyat kutusu gizli) |
| `mutfak-tasarla.html`, `mutfak-3d.js` | Mutfak ölçü rehberi ve 3B mutfak oluşturucu |
| `kategoriler.html`, `mutfak-dolabi.html`, `banyo-dolabi.html`, `dolap-gardirop.html`, `masa.html`, `dekorasyon.html` | Ürün kategorileri (veri: `tools/urunler.json`) |
| `e-katalog.html`, `MAYT-katalog.pdf`, `tools/build_katalog.py` | Dijital katalog ve PDF: `python tools/build_katalog.py .` (Pillow + reportlab) |
| `i18n-araclar.js` | Tasarım araçları için İngilizce (TR/EN anahtarı) |
| `analitik.js` | Olay ölçümü; varsayılan kapalı, GoatCounter veya GA4 ile açılır |
| `icerik/`, `videolar/` | Flow/Nano Banana prompt rehberi ve üretilecek videolar |
| `blog/`, `ic-kapi-imalati.html`, `sss.html`, `icerik.css` | SEO içerik sayfaları |
| `tools/build_seo.py` | İçerik sayfalarını ve `sitemap.xml`'i üretir: `python tools/build_seo.py .` |
| `gorseller/` | Ürün görselleri (`.webp` sitede, `.jpg` PDF ve paylaşım için) |
| `yedek-2026-12-11-onceki-surum/` | Yeni sürümden önceki (GitHub'daki eski) sitenin yedeği |

## Yerelde çalıştırma

```
python -m http.server 8095 --bind 127.0.0.1
```
Ardından http://127.0.0.1:8095/ adresini aç.

## Geliştirilecek kısımlar
Yol haritası: [GELISTIRILECEKLER.md](GELISTIRILECEKLER.md). Claude oturumları önce bu dosyayı okur (bkz. `CLAUDE.md`).
