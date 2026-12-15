# MAYT e-katalog: index.html'deki kapı modelleri + tools/urunler.json'daki kategoriler →
#   e-katalog.html (sayfaları çevrilen dijital katalog) ve MAYT-katalog.pdf
# Çalıştır: python tools/build_katalog.py .
import json, os, re, sys, html
from io import BytesIO
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas as pdfcanvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader

ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
TYPES = [("lake", "Lake kapılar", "RAL renk seçenekleri, pürüzsüz yüzey ve CNC V-kanal desenler."),
         ("panel", "Panel kapılar", "Çerçeve ve panel hatlarıyla klasikten moderne."),
         ("kaplama", "Kaplama kapılar", "Ceviz ve meşe gibi doğal ağaç dokuları."),
         ("melamin", "Melamin kapılar", "Bakımı kolay, dayanıklı ve bütçe dostu yüzeyler."),
         ("pvc", "PVC kapılar", "Neme dayanıklı; banyo ve ıslak hacimler için uygun.")]
src = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
doors = []
for m in re.finditer(r'\{ name:"([^"]+)", group:"kapi", type:"([a-z]+)".*?img:"([^"]+)".*?colors:\[(.*?)\] \}', src):
    name, typ, img, cols = m.groups()
    doors.append({"ad": name, "tip": typ, "gorsel": img, "renk": ", ".join(re.findall(r'name:"([^"]+)"', cols)),
                  "id": "catalog-" + os.path.basename(img).rsplit(".", 1)[0]})
cats = json.load(open(os.path.join(ROOT, "tools", "urunler.json"), encoding="utf-8"))["kategoriler"]

# Sayfa planı: kapak, içindekiler, her kapı türü için 4'lü sayfalar, diğer kategoriler, arka kapak
pages = [{"tur": "kapak"}]
toc = []
pages.append({"tur": "icindekiler"})
for key, title, desc in TYPES:
    items = [d for d in doors if d["tip"] == key]
    if not items:
        continue
    toc.append({"baslik": title, "sayfa": len(pages)})
    for i in range(0, len(items), 4):
        pages.append({"tur": "kapilar", "baslik": title if i == 0 else title + " (devam)", "aciklama": desc if i == 0 else "", "ogeler": items[i:i + 4]})
for c in cats:
    items = c.get("urunler") or []
    if c.get("hazir") or not items:
        continue
    toc.append({"baslik": c["ad"], "sayfa": len(pages)})
    for i in range(0, len(items), 2):
        pages.append({"tur": "kategori", "baslik": c["baslik"], "aciklama": c["giris"] if i == 0 else "", "ogeler": items[i:i + 2], "link": c["slug"]})
pages.append({"tur": "arka"})
if len(pages) % 2 == 0:  # kapak tek, sonra tam açılımlar: toplam tek sayı olmalı
    pages.insert(-1, {"tur": "not"})
for t in toc:
    t["sayfa"] += 1  # 1'den başlayan sayfa numarası

# ---------------- PDF ----------------
pdfmetrics.registerFont(TTFont("DV", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("DVB", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("DVS", "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"))
W, H = A4
INK, MUTED, ORANGE, PAPER = (0.16, 0.14, 0.13), (0.43, 0.41, 0.40), (1, 0.44, 0), (0.984, 0.98, 0.957)
_img_cache = {}
def reader(path, max_side=700):
    if path not in _img_cache:
        jpg = path[:-5] + ".jpg" if path.endswith(".webp") and os.path.exists(os.path.join(ROOT, path[:-5] + ".jpg")) else path
        im = Image.open(os.path.join(ROOT, jpg)).convert("RGB")
        im.thumbnail((max_side, max_side))
        buf = BytesIO(); im.save(buf, "JPEG", quality=78); buf.seek(0)
        _img_cache[path] = (ImageReader(buf), im.size)
    return _img_cache[path]
def fit(c, path, x, y, w, h):
    r, (iw, ih) = reader(path)
    s = max(w / iw, h / ih)  # kırparak doldur
    c.saveState(); p = c.beginPath(); p.rect(x, y, w, h); c.clipPath(p, stroke=0)
    c.drawImage(r, x + (w - iw * s) / 2, y + (h - ih * s) / 2, iw * s, ih * s)
    c.restoreState()
def wrap(c, text, x, y, width, font="DV", size=10.5, lead=14, color=MUTED):
    c.setFont(font, size); c.setFillColorRGB(*color)
    line = ""
    for word in text.split():
        t = (line + " " + word).strip()
        if c.stringWidth(t, font, size) > width:
            c.drawString(x, y, line); y -= lead; line = word
        else:
            line = t
    if line:
        c.drawString(x, y, line); y -= lead
    return y
pdf = pdfcanvas.Canvas(os.path.join(ROOT, "MAYT-katalog.pdf"), pagesize=A4)
pdf.setTitle("MAYT Ürün Kataloğu"); pdf.setAuthor("MAYT Kapı · İzmir")
for n, pg in enumerate(pages, 1):
    pdf.setFillColorRGB(*PAPER); pdf.rect(0, 0, W, H, stroke=0, fill=1)
    t = pg["tur"]
    if t == "kapak":
        fit(pdf, "gorseller/mutfak-2.webp", 0, H * .38, W, H * .62)
        pdf.setFillColorRGB(*INK); pdf.setFont("DVS", 54); pdf.drawString(48, H * .28, "MAYT")
        pdf.setFont("DV", 16); pdf.drawString(50, H * .28 - 30, "Kapı · Mutfak · Dekorasyon")
        pdf.setFillColorRGB(*ORANGE); pdf.setFont("DVB", 13); pdf.drawString(50, H * .28 - 60, "ÜRÜN KATALOĞU 2026")
        pdf.setFillColorRGB(*MUTED); pdf.setFont("DV", 10.5); pdf.drawString(50, 50, "1997'den beri İzmir Buca'da özel ölçü üretim · mayt.com.tr")
    elif t == "icindekiler":
        pdf.setFillColorRGB(*INK); pdf.setFont("DVS", 30); pdf.drawString(50, H - 90, "İçindekiler")
        y = H - 140
        for e in toc:
            pdf.setFont("DV", 14); pdf.setFillColorRGB(*INK); pdf.drawString(50, y, e["baslik"])
            pdf.drawRightString(W - 50, y, str(e["sayfa"]))
            pdf.setStrokeColorRGB(.8, .78, .75); pdf.line(50, y - 8, W - 50, y - 8); y -= 34
        wrap(pdf, "Renk ve ölçü seçenekleri için showroom'umuzu ziyaret edebilir ya da +90 535 241 89 06 numarasından WhatsApp ile bize ulaşabilirsiniz. Ekran ve baskıda renkler gerçek numuneden farklı görünebilir.", 50, 120, W - 100)
    elif t in ("kapilar", "kategori"):
        pdf.setFillColorRGB(*INK); pdf.setFont("DVS", 24); pdf.drawString(40, H - 64, pg["baslik"])
        top = H - 84
        if pg.get("aciklama"):
            top = wrap(pdf, pg["aciklama"], 40, H - 88, W - 80) - 4
        items = pg["ogeler"]
        cols = 2
        rows = 2 if t == "kapilar" else 1
        gw, gh = (W - 80 - 20) / cols, (top - 60 - 20 * (rows - 1)) / rows
        for i, it in enumerate(items):
            cx, cy = 40 + (i % cols) * (gw + 20), top - (i // cols + 1) * gh - (i // cols) * 20
            fit(pdf, it["gorsel"], cx, cy + 46, gw, gh - 46)
            pdf.setFillColorRGB(*INK); pdf.setFont("DVB", 12.5); pdf.drawString(cx, cy + 28, it["ad"])
            sub = (it.get("renk") or "") if t == "kapilar" else it.get("aciklama", "")
            wrap(pdf, sub[:160], cx, cy + 13, gw, size=9.5, lead=12)
    elif t == "not":
        pdf.setFillColorRGB(*INK); pdf.setFont("DVS", 26); pdf.drawString(50, H - 90, "Notlar")
        pdf.setStrokeColorRGB(.82, .8, .77)
        for y in range(int(H - 140), 80, -28): pdf.line(50, y, W - 50, y)
    elif t == "arka":
        pdf.setFillColorRGB(*INK); pdf.setFont("DVS", 34); pdf.drawString(50, H * .6, "MAYT")
        y = wrap(pdf, "Seyhan Mah. 643. Sok. No:18, 35380 Buca / İzmir", 50, H * .6 - 34, W - 100, size=13, lead=20, color=INK)
        y = wrap(pdf, "WhatsApp ve telefon: +90 535 241 89 06", 50, y - 4, W - 100, size=13, lead=20, color=INK)
        y = wrap(pdf, "Instagram: @mayt_tr · Web: mayt.com.tr", 50, y - 4, W - 100, size=13, lead=20, color=INK)
        wrap(pdf, "Kapını ve mutfağını sitemizde 3B tasarlayabilir, tasarımını tek tıkla teklif talebine dönüştürebilirsin.", 50, y - 20, W - 100)
    if t not in ("kapak", "arka"):
        pdf.setFont("DV", 9); pdf.setFillColorRGB(*MUTED); pdf.drawCentredString(W / 2, 24, f"MAYT · Ürün Kataloğu 2026 · {n}")
    pdf.showPage()
pdf.save()

# ---------------- E-KATALOG HTML (veri) ----------------
data = json.dumps({"sayfalar": pages, "icindekiler": toc}, ensure_ascii=False)
tpl_path = os.path.join(ROOT, "e-katalog.html")
tpl = open(tpl_path, encoding="utf-8").read()
tpl = re.sub(r'(<script id="katalog-veri" type="application/json">)(.*?)(</script>)', lambda m: m.group(1) + data.replace("</", "<\\/") + m.group(3), tpl, flags=re.S)
open(tpl_path, "w", encoding="utf-8").write(tpl)
print("ok", len(pages), "sayfa,", len(doors), "kapı; PDF:", round(os.path.getsize(os.path.join(ROOT, "MAYT-katalog.pdf")) / 1e6, 2), "MB")
