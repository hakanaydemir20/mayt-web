# MAYT WEB

MAYT Kapı (İzmir, Buca, 1997'den beri) web sitesi: iç kapı imalatı, Kapını Tasarla 3B stüdyosu, blog ve SSS.

## 🔗 Siteyi görüntüle

**[▶ Siteyi aç — https://hakanaydemir20.github.io/mayt-web/](https://hakanaydemir20.github.io/mayt-web/)**

- [Ana sayfa](https://hakanaydemir20.github.io/mayt-web/)
- [Kapını Tasarla (2B/3B stüdyo)](https://hakanaydemir20.github.io/mayt-web/kapini-tasarla.html)
- [İç kapı imalatı](https://hakanaydemir20.github.io/mayt-web/ic-kapi-imalati.html)
- [Blog](https://hakanaydemir20.github.io/mayt-web/blog/)
- [Sık sorulan sorular](https://hakanaydemir20.github.io/mayt-web/sss.html)

## Klasörler

| Yol | İçerik |
|---|---|
| `index.html`, `koleksiyon.html` | Ana sayfa ve koleksiyon |
| `kapini-tasarla.html`, `studio-3d.js`, `sketch-editor.js` | Kapı tasarım stüdyosu (Three.js r180, yerel `vendor/three`) |
| `blog/`, `ic-kapi-imalati.html`, `sss.html`, `icerik.css` | SEO içerik sayfaları |
| `tools/build_seo.py` | İçerik sayfalarını ve `sitemap.xml`'i üretir: `python tools/build_seo.py .` |
| `gorseller/` | Ürün görselleri |
| `yedek-2026-12-11-onceki-surum/` | Yeni sürümden önceki (GitHub'daki eski) sitenin yedeği |

## Yerelde çalıştırma

```
python -m http.server 8095 --bind 127.0.0.1
```
Ardından http://127.0.0.1:8095/ adresini aç.

## Geliştirilecek kısımlar
Yol haritası: [GELISTIRILECEKLER.md](GELISTIRILECEKLER.md). Claude oturumları önce bu dosyayı okur (bkz. `CLAUDE.md`).
