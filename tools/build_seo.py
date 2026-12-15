# MAYT SEO içerik sayfalarını üretir. Çalıştır: python build_seo.py <site klasörü>
import json, sys, os, html
ROOT = sys.argv[1]
SITE = "https://www.mayt.com.tr/"
DATE = "2026-12-11"
DATE_NEW = "2026-12-16"
TR_MONTHS = ["", "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
def tr_date(d):
    y, m, g = d.split("-")
    return f"{int(g)} {TR_MONTHS[int(m)]} {y}"
WA = "https://wa.me/905352418906"
BIZ = {"@type": "HomeAndConstructionBusiness", "@id": SITE + "#business", "name": "MAYT Kapı", "url": SITE,
       "telephone": "+905352418906", "image": SITE + "og-image.jpg",
       "address": {"@type": "PostalAddress", "streetAddress": "Seyhan Mah. 643. Sok. No:18", "addressLocality": "Buca",
                   "addressRegion": "İzmir", "postalCode": "35380", "addressCountry": "TR"}}

NAV = [("./", "Ana sayfa"), ("kategoriler.html", "Ürünler"), ("koleksiyon.html", "Kapılar"),
       ("kapini-tasarla.html", "Kapını Tasarla"), ("mutfak-tasarla.html", "Mutfak Tasarla"), ("blog/", "Blog"), ("sss.html", "SSS"), ("./#iletisim", "İletişim")]

def page(path, title, desc, body, schema, crumbs, active, og_type="website", extra_head=""):
    depth = path.count("/")
    pre = "../" * depth
    url = SITE + (path[:-10] if path.endswith("index.html") else path)
    nav = "".join(f'<a href="{pre}{h}"{" aria-current=\"page\"" if h == active else ""}>{t}</a>' for h, t in NAV)
    crumb_html = '<nav class="crumbs" aria-label="Sayfa yolu"><ol>' + "".join(
        f'<li><a href="{pre}{'./' if h == 'index.html' else h}">{t}</a></li>' if h else f'<li aria-current="page">{t}</li>' for h, t in crumbs) + "</ol></nav>"
    crumb_ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": t, **({"item": SITE + ("" if h in ("./", "index.html") else h)} if h else {"item": url})}
        for i, (h, t) in enumerate(crumbs)]}
    lds = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in [*schema, crumb_ld])
    doc = f'''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="MAYT Kapı">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Ahşap iç kapı ve MAYT Kapı logosu">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{html.escape(title)}">
<meta name="twitter:description" content="{html.escape(desc)}">
<meta name="twitter:image" content="{SITE}og-image.jpg">
<meta name="twitter:image:alt" content="Ahşap iç kapı ve MAYT Kapı logosu">
{extra_head}<script src="{pre}analitik.js" defer></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zilla+Slab:wght@500;600;700&family=Hanken+Grotesk:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{pre}icerik.css">
{lds}
</head>
<body>
<a class="skip" href="#icerik">İçeriğe geç</a>
<div id="en-note" hidden style="background:#262321;color:#fbfaf4;padding:8px 16px;font-size:.9rem;text-align:center">This page is available in Turkish only. Use your browser's translate option, or try our <a href="{pre}kapini-tasarla.html" style="color:#ffb27a">door</a> and <a href="{pre}mutfak-tasarla.html" style="color:#ffb27a">kitchen</a> design tools in English.</div>
<script>try{{if(localStorage.getItem("mayt_lang")==="en")document.getElementById("en-note").hidden=false}}catch(e){{}}</script>
<header class="site-head"><div class="wrap">
<a class="brand" href="{pre or './'}" aria-label="MAYT Kapı ana sayfa">MAYT</a>
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu">Menü</button>
<nav class="menu" id="menu" aria-label="Ana menü">{nav}</nav>
<a class="btn" href="{WA}" target="_blank" rel="noopener">WhatsApp'tan teklif al</a>
</div></header>
<main id="icerik" class="wrap">
{crumb_html}
{body}
</main>
<footer class="site-foot"><div class="wrap">
<div class="foot-grid">
<div><h2>MAYT Kapı</h2><address>Seyhan Mah. 643. Sok. No:18<br>35380 Buca / İzmir<br><a href="tel:+905352418906">+90 535 241 89 06</a></address></div>
<div><h2>Ürünler</h2><ul><li><a href="{pre}koleksiyon.html">İç kapı modelleri</a></li><li><a href="{pre}ic-kapi-imalati.html">Özel ölçü iç kapı imalatı</a></li><li><a href="{pre}mutfak-dolabi.html">Mutfak</a></li><li><a href="{pre}banyo-dolabi.html">Banyo</a></li><li><a href="{pre}dolap-gardirop.html">Dolap ve gardırop</a></li><li><a href="{pre}e-katalog.html">E-katalog</a></li></ul></div>
<div><h2>Tasarla</h2><ul><li><a href="{pre}kapini-tasarla.html">Kapını 3B tasarla</a></li><li><a href="{pre}mutfak-tasarla.html">Mutfağını 3B tasarla</a></li></ul></div>
<div><h2>Rehberler</h2><ul><li><a href="{pre}blog/">Blog</a></li><li><a href="{pre}blog/oda-kapisi-olculeri.html">Oda kapısı ölçüleri</a></li><li><a href="{pre}blog/ahsap-kapi-mi-lake-kapi-mi.html">Ahşap mı, lake mi?</a></li><li><a href="{pre}sss.html">Sık sorulan sorular</a></li></ul></div>
<div><h2>İletişim</h2><ul><li><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="https://www.instagram.com/mayt_tr" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://maps.google.com/?q=MAYT+Kap%C4%B1+Dekorasyon+%C4%B0zmir" target="_blank" rel="noopener">Yol tarifi</a></li></ul></div>
</div>
<p class="copy">© 2026 MAYT — Kapı · Mutfak · Dekorasyon. 1997'den beri İzmir Buca'da özel üretim.</p>
</div></footer>
<script>
const t=document.querySelector(".menu-toggle"),m=document.getElementById("menu");
t.addEventListener("click",()=>{{const o=m.classList.toggle("open");t.setAttribute("aria-expanded",String(o));}});
</script>
</body>
</html>
'''
    out = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(out) or ROOT, exist_ok=True)
    open(out, "w", encoding="utf-8").write(doc)
    return url

def cta(pre, title="Kapınızı birlikte planlayalım", text="Ölçü, model ve renk konusunda kararsızsanız Buca showroom'umuzda örnekleri görebilir ya da WhatsApp'tan fotoğraf göndererek ön bilgi alabilirsiniz."):
    return f'''<section class="cta"><h2>{title}</h2><p>{text}</p><div class="btns">
<a class="btn" href="{WA}" target="_blank" rel="noopener">WhatsApp'tan yazın</a>
<a class="btn btn-ghost" href="{pre}kapini-tasarla.html">Kapını 3B tasarla</a></div></section>'''

# ---------------- BLOG YAZILARI ----------------
POSTS = []
def post(slug, title, h1, desc, tag, minutes, intro, toc, content, related, date=DATE):
    POSTS.append(dict(slug=slug, title=title, h1=h1, desc=desc, tag=tag, minutes=minutes, intro=intro, toc=toc, content=content, related=related, date=date))

post("ic-mekan-kapi-secimi", "İç Mekan Kapı Seçimi: 9 Adımda Doğru Kapı | MAYT",
 "İç mekan kapı seçimi: 9 adımda doğru kapıyı bulun",
 "İç mekan kapı seçerken malzeme, ölçü, renk, kasa, kulp ve ses yalıtımına nasıl karar verilir? Ev ve oda kapısı için adım adım rehber.",
 "Rehber", 7,
 "Bir iç mekan kapı, evde her gün onlarca kez dokunduğunuz, aynı zamanda odanın havasını belirleyen bir parçadır. Doğru seçim; ölçüyü, malzemeyi, rengi ve donanımı birlikte düşünmeyi gerektirir. Bu rehberde, ev kapısı ve oda kapısı seçerken sırayla sormanız gereken soruları topladık.",
 [("kullanim", "Kapının kullanım yerini belirleyin"), ("olcu", "Ölçüyü kapıdan önce alın"), ("malzeme", "Malzemeye karar verin"), ("renk", "Rengi mekânla birlikte seçin"), ("desen", "Yüzey ve desen"), ("kasa", "Kasa ve pervazı unutmayın"), ("donanim", "Kulp, menteşe ve kilit"), ("yalitim", "Ses ve ısı beklentisi"), ("butce", "Bütçe ve uzun vadeli maliyet")],
 '''<h2 id="kullanim">1. Kapının kullanım yerini belirleyin</h2>
<p>Yatak odası, banyo, mutfak ve salon kapısının beklentileri aynı değildir. <strong>Banyo kapısı</strong> nem ve buhara, <strong>mutfak kapısı</strong> sık temizliğe, <strong>çocuk odası kapısı</strong> darbelere dayanıklı olmalıdır. Yatak odası ve çalışma odasında ise ses geçirgenliği öne çıkar. İç mekan kapı seçimine “Bu kapı nerede ve nasıl kullanılacak?” sorusuyla başlamak, sonraki bütün kararları kolaylaştırır.</p>
<h2 id="olcu">2. Ölçüyü kapıdan önce alın</h2>
<p>Kapı modeli seçmeden önce duvardaki kaba açıklığın eni, yüksekliği ve <strong>duvar kalınlığı</strong> ölçülmelidir. Duvar kalınlığı, kasanın genişliğini belirler; sıva ve fayans kalınlığı da hesaba katılmalıdır. Yaygın oda kapısı ölçülerini <a href="oda-kapisi-olculeri.html">oda kapısı ölçüleri rehberimizde</a> ayrıntılı anlattık. Özel ölçü üretimde en güvenli yol, ölçünün yerinde ve üretici tarafından alınmasıdır.</p>
<h2 id="malzeme">3. Malzemeye karar verin</h2>
<p>İç kapılarda en çok tercih edilen seçenekler <strong>lake kapı</strong>, <strong>ahşap kaplama kapı</strong>, <strong>melamin</strong> ve <strong>PVC kapı</strong>dır. Lake yüzey pürüzsüz, istenen RAL renginde boyanabilen ve modern görünümlü bir seçenektir. Ahşap kaplama, doğal damar dokusuyla sıcak bir etki bırakır. Melamin ve PVC ise bütçe dostu ve bakımı kolay alternatiflerdir. Farklarını <a href="ahsap-kapi-mi-lake-kapi-mi.html">ahşap kapı mı, lake kapı mı?</a> yazımızda karşılaştırdık.</p>
<h2 id="renk">4. Rengi mekânla birlikte seçin</h2>
<p>Kapı rengi; zemin, süpürgelik ve duvar rengiyle birlikte değerlendirilmelidir. Kırık beyaz (RAL 9010) ve gri bej (RAL 1019) gibi tonlar küçük mekânları ferah gösterir. Antrasit (RAL 7016) ve siyah kapılar modern, kontrastlı bir etki yaratır. Ceviz ve meşe gibi ahşap tonları ise parke zeminle uyumlu, sıcak bir bütünlük sağlar. Ekranda gördüğünüz renkler yaklaşık olduğu için son kararı mutlaka gerçek numuneye bakarak verin.</p>
<h2 id="desen">5. Yüzey ve desen</h2>
<p>Düz kapılar sade ve zamansızdır. Panel görünümlü kapılar klasik bir hava verir. Lake kapılarda CNC ile açılan <strong>V-kanal desenler</strong> (dikey çizgiler, çapraz hatlar, çerçeveler) kapıya karakter katar. Kendi deseninizi denemek isterseniz <a href="../kapini-tasarla.html">Kapını Tasarla</a> aracımızda çizip 3B olarak görebilirsiniz.</p>
<h2 id="kasa">6. Kasa ve pervazı unutmayın</h2>
<p>Kapının görünümünü yalnızca kanat değil, <strong>kasa ve pervaz</strong> da belirler. Düz, geniş, klasik profilli ya da pahlı pervazlar farklı tarzlara uyar. Minimal bir görünüm isteyenler için pervazsız <strong>gizli kasa</strong> uygulamaları da mümkündür. Kasa rengi kapıyla aynı tonda olabileceği gibi zıt bir renkle vurgulanabilir.</p>
<h2 id="donanim">7. Kulp, menteşe ve kilit</h2>
<p>Kapı kolu her gün elinizin değdiği parçadır; ergonomisi ve yüzey kalitesi önemlidir. Mat siyah, saten nikel, krom ve pirinç seçenekleri farklı tarzlara uyum sağlar. Menteşe sayısı ve tipi kanadın ağırlığına göre seçilmeli; banyo ve WC kapılarında içeriden kilitlenebilen kilit tercih edilmelidir.</p>
<h2 id="yalitim">8. Ses ve ısı beklentisi</h2>
<p>Yatak odası ve çalışma odasında ses geçişini azaltmak için kanadın dolu gövdeli olması ve kasada conta bulunması fark yaratır. Kanat ile zemin arasındaki boşluk da sesi etkiler. Beklentinizi baştan söylemeniz, doğru gövde ve conta seçimini kolaylaştırır.</p>
<h2 id="butce">9. Bütçe ve uzun vadeli maliyet</h2>
<p>Ucuz bir kapı kısa sürede yıpranırsa yeniden değişim maliyeti doğar. Malzeme kalitesi, yüzey dayanımı, menteşe ve kilit kalitesi; montajın düzgünlüğüyle birlikte kapının ömrünü belirler. Teklifleri karşılaştırırken yalnızca fiyata değil, ölçü alma, montaj ve satış sonrası desteğe de bakın.</p>
<div class="note"><strong>Kısa kontrol listesi:</strong> kullanım yeri · kaba açıklık ve duvar kalınlığı · malzeme · renk numunesi · desen · kasa/pervaz modeli · kulp ve kilit · ses beklentisi · montaj dahil teklif.</div>''',
 ["oda-kapisi-olculeri", "ahsap-kapi-mi-lake-kapi-mi", "ozel-olcu-kapi-imalati"])

post("oda-kapisi-olculeri", "Oda Kapısı Ölçüleri: Standart Kapı Eni ve Boyu | MAYT",
 "Oda kapısı ölçüleri: standart kapı eni, boyu ve kasa genişliği",
 "Oda kapısı ölçüleri: yatak odası, banyo ve salon için yaygın iç kapı genişlikleri, kapı yüksekliği, kasa genişliği ve doğru ölçü alma yöntemi.",
 "Ölçü", 6,
 "“Standart oda kapısı ölçüsü kaç?” sorusu en sık duyduğumuz sorulardan biri. Türkiye'de yaygın kullanılan ölçüler olsa da her binanın kaba açıklığı ve duvar kalınlığı farklıdır. Aşağıdaki değerler fikir vermek içindir; sipariş için her zaman yerinde ölçü alınmalıdır.",
 [("terimler", "Ölçüde kullanılan terimler"), ("yaygin", "Yaygın iç kapı ölçüleri"), ("yukseklik", "Kapı yüksekliği"), ("kasa", "Duvar kalınlığı ve kasa genişliği"), ("nasil", "Kapı ölçüsü nasıl alınır?"), ("hatalar", "Sık yapılan ölçü hataları")],
 '''<h2 id="terimler">Ölçüde kullanılan terimler</h2>
<ul>
<li><strong>Kaba açıklık:</strong> Duvarda kapı için bırakılmış boşluğun eni ve yüksekliği.</li>
<li><strong>Kanat:</strong> Açılıp kapanan kapı gövdesi. Kanat eni, kaba açıklıktan kasa kalınlıkları ve montaj payı düşülerek bulunur.</li>
<li><strong>Kasa:</strong> Kanadın takıldığı, duvar kalınlığını saran çerçeve.</li>
<li><strong>Pervaz:</strong> Kasa ile duvar arasındaki birleşimi kapatan, duvarın iki yüzüne gelen çıta.</li>
</ul>
<h2 id="yaygin">Yaygın iç kapı ölçüleri</h2>
<p>Konutlarda sık karşılaşılan kanat genişlikleri aşağıdaki gibidir. Bunlar yönetmelik değeri değil, uygulamada yaygın görülen aralıklardır.</p>
<table><thead><tr><th>Kullanım</th><th>Yaygın kanat eni</th><th>Not</th></tr></thead><tbody>
<tr><td>Banyo / WC kapısı</td><td>70–80 cm</td><td>Dar koridorlarda 70 cm sık görülür.</td></tr>
<tr><td>Yatak odası, çocuk odası</td><td>80–90 cm</td><td>Mobilya geçişi için 80 cm ve üstü önerilir.</td></tr>
<tr><td>Salon / mutfak geçişi</td><td>90 cm ve üzeri</td><td>Geniş geçişlerde çift kanat da kullanılabilir.</td></tr>
<tr><td>Engelsiz kullanım</td><td>90 cm ve üzeri</td><td>Tekerlekli sandalye geçişi için net geçiş genişliği önemlidir.</td></tr>
</tbody></table>
<h2 id="yukseklik">Kapı yüksekliği</h2>
<p>İç kapılarda kanat yüksekliği çoğunlukla <strong>200–210 cm</strong> aralığındadır. Yüksek tavanlı mekânlarda daha yüksek, hatta tavana kadar uzanan kapılar da tercih edilebilir. Kanat ile bitmiş zemin arasında birkaç milimetrelik boşluk bırakılır; zemin kaplaması (parke, halı) henüz döşenmediyse bu kalınlık mutlaka hesaba katılmalıdır.</p>
<h2 id="kasa">Duvar kalınlığı ve kasa genişliği</h2>
<p>Kasa, duvarın tüm kalınlığını sarmalıdır. Duvar kalınlığı tuğla tipine, sıvaya ve fayansa göre değiştiği için aynı evde bile odadan odaya fark edebilir. Bu yüzden her kapı için duvar kalınlığı ayrı ayrı ölçülmelidir. Özel ölçü üretimde kasa genişliği duvara göre hazırlanır; böylece pervaz duvara düzgün oturur.</p>
<h2 id="nasil">Kapı ölçüsü nasıl alınır?</h2>
<ol>
<li>Kaba açıklığın enini <strong>üstten, ortadan ve alttan</strong> ölçün; en küçük değeri not edin.</li>
<li>Yüksekliği <strong>sağdan, ortadan ve soldan</strong> bitmiş zemin seviyesinden ölçün.</li>
<li>Duvar kalınlığını kapının iki yanından ve üstünden ölçün; sıva ve fayans dahil olsun.</li>
<li>Kapının hangi yöne ve hangi tarafa açılacağını (sağ/sol, içe/dışa) belirleyin.</li>
<li>Açıklığın gönyesini kontrol edin; köşegenler arasındaki fark, montaj payını etkiler.</li>
</ol>
<div class="note">Bu ölçüler ön bilgi içindir. MAYT'ta özel ölçü kapı siparişlerinde ölçü <a href="../ic-kapi-imalati.html">keşif aşamasında yerinde</a> alınır.</div>
<h2 id="hatalar">Sık yapılan ölçü hataları</h2>
<ul>
<li>Zemin kaplaması döşenmeden yükseklik ölçüp parke kalınlığını unutmak.</li>
<li>Duvar kalınlığını tek noktadan ölçmek.</li>
<li>Kapı açılış yönünü, priz ve anahtar konumlarını düşünmeden seçmek.</li>
<li>Kanat enini kaba açıklıkla karıştırmak.</li>
</ul>''',
 ["ic-mekan-kapi-secimi", "ozel-olcu-kapi-imalati", "kapi-modelleri-ve-renk-trendleri"])

post("ahsap-kapi-mi-lake-kapi-mi", "Ahşap Kapı mı, Lake Kapı mı? İç Kapı Malzemeleri | MAYT",
 "Ahşap kapı mı, lake kapı mı? İç kapı malzemeleri karşılaştırması",
 "Ahşap kaplama, lake, melamin ve PVC iç kapıların farkları: görünüm, dayanım, nem, bakım ve kullanım yerine göre hangi kapı malzemesi seçilmeli?",
 "Malzeme", 7,
 "İç kapı seçiminde en çok kararsız kalınan konu malzemedir. “Ahşap kapı” denince kimi masif ağacı, kimi ahşap kaplamayı anlar; lake, melamin ve PVC de sıkça karıştırılır. Bu yazıda yaygın iç kapı malzemelerini görünüm, dayanım ve bakım açısından karşılaştırıyoruz.",
 [("masif", "Masif ahşap kapı"), ("kaplama", "Ahşap kaplama kapı"), ("lake", "Lake kapı"), ("melamin", "Melamin ve laminat kapı"), ("pvc", "PVC kapı"), ("tablo", "Karşılaştırma tablosu"), ("hangisi", "Hangi oda için hangisi?")],
 '''<h2 id="masif">Masif ahşap kapı</h2>
<p>Tamamen ağaçtan yapılan kapılardır. Doğal ve ağır bir görünüm sunar, işçiliğe göre çok uzun ömürlü olabilir. Ancak ağaç, nem ve sıcaklık değişimiyle hareket eder; bu yüzden iyi kurutulmuş malzeme ve doğru yüzey koruması şarttır. Maliyeti genellikle diğer seçeneklerden yüksektir.</p>
<h2 id="kaplama">Ahşap kaplama kapı</h2>
<p>Gövdesi mühendislik ürünü bir malzemeden (örneğin MDF veya yonga levha) oluşan, yüzeyi ince doğal ağaç kaplama ile kaplanan kapılardır. Ceviz, meşe gibi ağaçların gerçek damar dokusunu sunarken masife göre daha stabildir; eğilme ve çatlama riski azalır. Günümüzde “ahşap kapı” olarak tercih edilen iç kapıların önemli bir kısmı bu gruptadır.</p>
<h2 id="lake">Lake kapı</h2>
<p>Lake kapı, MDF gövdenin astar ve boya katlarıyla kaplanıp zımparalanmasıyla elde edilen, pürüzsüz ve tek renkli bir yüzeydir. En büyük avantajı renk özgürlüğüdür: RAL kataloğundaki hemen her renk uygulanabilir. Yüzeye CNC ile <strong>V-kanal desenler</strong> açılabilir ve bu desenler boyayla bütünleşir. Modern ve minimal iç mekânlarda çok tercih edilir. Darbe ve çiziklere karşı dikkatli kullanılmalı, temizliğinde aşındırıcı ürün kullanılmamalıdır.</p>
<h2 id="melamin">Melamin ve laminat kapı</h2>
<p>Yüzeyi dekoratif kağıt emdirilmiş reçine ile kaplanan kapılardır. Ahşap desenli veya düz renkli seçenekleri vardır, çizilmeye karşı dayanımı iyidir ve bütçe dostudur. Renk ve desen seçenekleri üretici kataloğuyla sınırlıdır.</p>
<h2 id="pvc">PVC kapı</h2>
<p>Yüzeyi PVC folyo ile kaplanan kapılardır. Nem ve suya karşı dayanımı nedeniyle banyo ve ıslak hacimlerde tercih edilebilir. Kolay temizlenir; görünümü kullanılan folyoya bağlıdır.</p>
<h2 id="tablo">Karşılaştırma tablosu</h2>
<table><thead><tr><th></th><th>Ahşap kaplama</th><th>Lake</th><th>Melamin</th><th>PVC</th></tr></thead><tbody>
<tr><td>Görünüm</td><td>Doğal damar, sıcak</td><td>Pürüzsüz, istenen renk</td><td>Desenli/düz, katalogdan</td><td>Folyo desenine bağlı</td></tr>
<tr><td>Renk seçeneği</td><td>Ağaç türü + vernik tonu</td><td>Çok geniş (RAL)</td><td>Sınırlı</td><td>Sınırlı</td></tr>
<tr><td>Desen / oyma</td><td>Sınırlı</td><td>CNC V-kanal desenlere uygun</td><td>Sınırlı</td><td>Sınırlı</td></tr>
<tr><td>Neme dayanım</td><td>Orta</td><td>Orta-iyi (kenar koruması önemli)</td><td>Orta</td><td>İyi</td></tr>
<tr><td>Bakım</td><td>Nemli bez, ahşap bakım ürünü</td><td>Yumuşak bez, aşındırıcısız</td><td>Kolay</td><td>Çok kolay</td></tr>
</tbody></table>
<h2 id="hangisi">Hangi oda için hangisi?</h2>
<ul>
<li><strong>Salon ve yatak odası:</strong> Görünüm öncelikliyse lake veya ahşap kaplama.</li>
<li><strong>Banyo ve WC:</strong> Neme dayanıklı yüzey ve kenar koruması; PVC veya iyi korunmuş lake.</li>
<li><strong>Çocuk odası:</strong> Darbe ve çiziğe dayanıklı yüzey; melamin veya sert lake.</li>
<li><strong>Kiralık ev / bütçe odaklı:</strong> Melamin veya PVC.</li>
</ul>
<p>MAYT koleksiyonunda lake, panel, kaplama, melamin ve PVC iç kapı modellerini <a href="../koleksiyon.html">koleksiyon sayfamızda</a> inceleyebilirsiniz.</p>''',
 ["ic-mekan-kapi-secimi", "kapi-bakimi-ve-temizligi", "kapi-modelleri-ve-renk-trendleri"])

post("kapi-modelleri-ve-renk-trendleri", "Ev Kapısı Modelleri ve İç Kapı Renk Trendleri | MAYT",
 "Ev kapısı modelleri ve iç kapı renk trendleri",
 "Ev kapısı modellerinde öne çıkan tarzlar: düz lake, V-kanal desenli kapı, gizli kasa, ahşap doku ve antrasit, bej, beyaz renkler. Oda kapısı fikirleri.",
 "Tasarım", 6,
 "Kapı artık yalnızca bir geçiş elemanı değil; koridorun ve odanın tasarım dilini tamamlayan bir yüzey. Bu yazıda ev kapısı modellerinde öne çıkan tarzları ve renk seçimlerini, mekâna uyum açısından ele alıyoruz.",
 [("duz", "Düz ve minimal kapılar"), ("vkanal", "V-kanal desenli lake kapılar"), ("gizli", "Gizli kasa ve tavana kadar kapılar"), ("ahsap", "Ahşap dokular"), ("renk", "Renk seçimi"), ("aksesuar", "Kulp ve kasa ile bütünlük")],
 '''<h2 id="duz">Düz ve minimal kapılar</h2>
<p>Düz yüzeyli lake kapılar, her tarza uyan zamansız bir seçimdir. Özellikle duvar rengine yakın tonda seçildiğinde kapı mekânda “kaybolur” ve koridor daha geniş görünür.</p>
<h2 id="vkanal">V-kanal desenli lake kapılar</h2>
<p>CNC ile açılan 45° V-kanal oluklar; dikey çizgiler, çapraz hatlar ya da çerçeve görünümü oluşturur. Boya oluğun içine de işlediği için desen, ışık açısına göre gölge yaparak belirginleşir. Dikey çizgili desenler tavanı yüksek gösterir; çerçeveli (panel) desenler klasik ve modern arasında köprü kurar. MAYT'ın <a href="../index.html">MATRIX</a> modeli bu yaklaşımın örneklerindendir.</p>
<p>Kendi desen fikriniz varsa <a href="../kapini-tasarla.html">Kapını Tasarla</a> aracıyla çizgi, daire, yay ve spline kullanarak deseninizi çizip 3B kapı üzerinde görebilirsiniz.</p>
<h2 id="gizli">Gizli kasa ve tavana kadar kapılar</h2>
<p>Pervazsız, duvarla aynı hizada uygulanan gizli kasalar minimal mimarinin sevilen detaylarındandır. Yüksek tavanlı mekânlarda tavana kadar uzanan kapılar ise ferah ve etkileyici bir görünüm sağlar. Bu uygulamalar duvar ve sıva işçiliğiyle birlikte planlanmalıdır.</p>
<h2 id="ahsap">Ahşap dokular</h2>
<p>Ceviz ve meşe dokulu kapılar sıcak ve doğal bir atmosfer yaratır. Parke zeminle aynı ailede bir ton seçmek bütünlük sağlar; zıt tonlar ise kapıyı vurgular. Ahşap kapının avantajlarını <a href="ahsap-kapi-mi-lake-kapi-mi.html">malzeme karşılaştırmamızda</a> bulabilirsiniz.</p>
<h2 id="renk">Renk seçimi</h2>
<ul>
<li><strong>Kırık beyaz (RAL 9010):</strong> Ferah, aydınlık; küçük mekânlar için güvenli seçim.</li>
<li><strong>Gri bej (RAL 1019):</strong> Sıcak nötr; ahşap zeminle uyumlu.</li>
<li><strong>Antrasit (RAL 7016):</strong> Modern ve güçlü kontrast; açık duvarlarla etkileyici.</li>
<li><strong>Siyah (RAL 9005):</strong> Cesur, endüstriyel ve lüks bir etki.</li>
</ul>
<p>Renk seçerken günün farklı saatlerinde ışığın kapıya nasıl düştüğünü düşünün ve kararı gerçek numune üzerinde verin.</p>
<h2 id="aksesuar">Kulp ve kasa ile bütünlük</h2>
<p>Mat siyah kulp açık renk kapılarda grafik bir vurgu yaparken, saten nikel ve krom daha yumuşak bir geçiş sunar. Pirinç ve altın tonları sıcak renklerle zarif bir uyum yakalar. Kasa ve pervazı kapıyla aynı renkte seçmek sakin, zıt renkte seçmek çerçeveli bir görünüm sağlar.</p>''',
 ["ic-mekan-kapi-secimi", "ahsap-kapi-mi-lake-kapi-mi", "ozel-olcu-kapi-imalati"])

post("ozel-olcu-kapi-imalati", "Özel Ölçü Kapı İmalatı Nasıl Yapılır? | MAYT İzmir",
 "Özel ölçü kapı imalatı nasıl yapılır? Keşiften montaja süreç",
 "Özel ölçü iç kapı imalatı adım adım: keşif ve ölçü, projelendirme, atölyede üretim ve montaj. İzmir'de kapı imalatında nelere dikkat edilmeli?",
 "İmalat", 6,
 "Hazır kapılar standart ölçülerde üretilir; oysa binaların kapı boşlukları ve duvar kalınlıkları çoğu zaman standart değildir. Özel ölçü kapı imalatı, kapıyı mekâna uydurmak yerine mekâna göre üretmektir. MAYT olarak 1997'den beri İzmir Buca'daki atölyemizde izlediğimiz süreci anlatıyoruz.",
 [("neden", "Neden özel ölçü?"), ("kesif", "1. Keşif"), ("proje", "2. Projelendirme"), ("uretim", "3. Üretim"), ("montaj", "4. Montaj"), ("dikkat", "Kapı imalatında dikkat edilecekler")],
 '''<h2 id="neden">Neden özel ölçü?</h2>
<p>Eski binalarda, yenileme projelerinde ve mimari tasarımı özel mekânlarda kapı boşlukları farklı ölçülerdedir. Standart bir kapıyı bu boşluklara uydurmak; kasa boşlukları, yamalı pervazlar ve düzgün kapanmayan kanatlar gibi sorunlara yol açabilir. Özel ölçü imalatta kasa duvar kalınlığına, kanat ise açıklığa göre üretilir.</p>
<h2 id="kesif">1. Keşif</h2>
<p>Mekânınızı, ölçülerinizi ve zevkinizi yerinde dinleriz. Her kapı için kaba açıklık, duvar kalınlığı ve açılış yönü ayrı ayrı ölçülür. Zemin kaplaması, priz ve anahtar konumları gibi detaylar da bu aşamada not edilir.</p>
<h2 id="proje">2. Projelendirme</h2>
<p>Model, renk ve cam seçenekleri netleştirilir. İsteğe bağlı olarak mekânın 3 boyutlu görseli hazırlanır; böylece sonucu uygulamadan önce görebilirsiniz. Ön fikir edinmek için <a href="../kapini-tasarla.html">Kapını Tasarla</a> aracımızı da kullanabilirsiniz.</p>
<h2 id="uretim">3. Üretim</h2>
<p>Kapılar, alınan ölçülere göre özel üretim atölyemizde üretilir. Lake kapılarda gövde hazırlığı, CNC desen işleme, astar, zımpara ve boya katları; kaplama kapılarda kaplama ve vernik işlemleri bu aşamada yapılır. Kasa ve pervazlar da aynı renk ve ölçü bütünlüğünde hazırlanır.</p>
<h2 id="montaj">4. Montaj</h2>
<p>Tecrübeli ustalarımız kasayı terazisinde ve gönyesinde kurar, kanadı ayarlar, kilit ve kulpları takar. Kapı, kullanıma hazır şekilde teslim edilir.</p>
<h2 id="dikkat">Kapı imalatında dikkat edilecekler</h2>
<ul>
<li>Ölçünün üretici tarafından yerinde alınması.</li>
<li>Teklifin kanat, kasa, pervaz, donanım ve montajı ayrı ayrı içermesi.</li>
<li>Renk kararının gerçek numune üzerinden verilmesi.</li>
<li>Islak hacimler (banyo, WC) için uygun yüzey ve kenar koruması.</li>
<li>Gerekli yerlerde yangına dayanıklı veya güvenlikli kapı çözümlerinin değerlendirilmesi.</li>
</ul>
<p>İzmir'de özel ölçü iç kapı ihtiyacınız için <a href="../ic-kapi-imalati.html">iç kapı imalatı sayfamıza</a> göz atabilirsiniz.</p>''',
 ["oda-kapisi-olculeri", "ic-mekan-kapi-secimi", "kapi-bakimi-ve-temizligi"])

post("kapi-bakimi-ve-temizligi", "İç Kapı Bakımı ve Temizliği: Lake ve Ahşap Kapı | MAYT",
 "İç kapı bakımı ve temizliği: lake ve ahşap kapı nasıl korunur?",
 "Lake kapı, ahşap kaplama kapı ve PVC kapı nasıl temizlenir? Menteşe ayarı, kulp bakımı ve kapıyı uzun ömürlü kullanmak için pratik öneriler.",
 "Bakım", 5,
 "Doğru seçilmiş ve düzgün monte edilmiş bir iç kapı, basit bakım alışkanlıklarıyla uzun yıllar ilk günkü gibi kalabilir. Bu yazıda yüzey tipine göre temizlik ve küçük ayarlar için önerilerimizi topladık.",
 [("lake", "Lake kapı temizliği"), ("ahsap", "Ahşap kaplama kapı bakımı"), ("pvc", "Melamin ve PVC kapılar"), ("donanim", "Menteşe, kilit ve kulp"), ("nem", "Nem ve ısıya dikkat")],
 '''<h2 id="lake">Lake kapı temizliği</h2>
<ul>
<li>Toz için kuru, yumuşak mikrofiber bez kullanın.</li>
<li>Lekelerde ılık su ve az miktarda nötr deterjanla nemlendirilmiş bezle silin, ardından kurulayın.</li>
<li>Aşındırıcı krem, çamaşır suyu, aseton ve sert süngerlerden kaçının; parlaklığı bozabilir.</li>
<li>Montajdan sonraki ilk haftalarda yüzeye yapışkan bant yapıştırmayın.</li>
</ul>
<h2 id="ahsap">Ahşap kaplama kapı bakımı</h2>
<p>Ahşap kaplama kapılar nemli (ıslak değil) bezle damar yönünde silinmelidir. Doğrudan güneş alan kapılarda zamanla ton değişimi olabilir. Yüzeyde vernik aşınması görülürse üreticiye danışarak uygun bakım ürünü kullanılmalıdır.</p>
<h2 id="pvc">Melamin ve PVC kapılar</h2>
<p>Bu yüzeyler nemli bez ve nötr temizleyiciyle kolayca temizlenir. Kenar bantlarının su ile uzun süre temas etmemesine dikkat edin.</p>
<h2 id="donanim">Menteşe, kilit ve kulp</h2>
<ul>
<li>Kapı sürtüyor veya kapanmıyorsa menteşe ayarı gerekebilir; zorlamak kasaya zarar verir.</li>
<li>Kilit dili zor çalışıyorsa karşılık sacının hizasını kontrol ettirin.</li>
<li>Kulpları yüzeyine uygun şekilde silin; krom ve pirinçte aşındırıcı kullanmayın.</li>
<li>Gevşeyen kulp vidaları zamanında sıkılmalıdır.</li>
</ul>
<h2 id="nem">Nem ve ısıya dikkat</h2>
<p>Banyo kapılarında duş sonrası havalandırma, kapının ömrünü uzatır. Kalorifer peteğine çok yakın kapılarda sürekli sıcak hava yüzeyi yorabilir. Islak zemin temizliğinde kapı altına su birikmemesine dikkat edin.</p>''',
 ["ahsap-kapi-mi-lake-kapi-mi", "ic-mekan-kapi-secimi", "ozel-olcu-kapi-imalati"])


post("mutfak-olcusu-nasil-alinir", "Mutfak Ölçüsü Nasıl Alınır? Mutfak Dolabı İçin 6 Adım | MAYT",
 "Mutfak ölçüsü nasıl alınır? Mutfak dolabı yaptırmadan önce 6 adım",
 "Mutfak dolabı yaptırmadan önce duvar uzunlukları, tavan yüksekliği, pencere, su-gider, doğalgaz, priz ve kolon ölçüleri nasıl alınır? Adım adım rehber.",
 "Ölçü", 6,
 "Mutfak dolabı teklifinin doğru olması, ölçülerin doğru alınmasına bağlıdır. Kesin ölçü keşif sırasında üretici tarafından alınsa da, önceden aldığınız ölçüler yerleşimi planlamanızı ve ön teklif almanızı kolaylaştırır. Bu rehberde metre ve bir kâğıtla alabileceğiniz ölçüleri sırayla anlatıyoruz.",
 [("duvar", "1. Duvar uzunlukları"), ("tavan", "2. Tavan yüksekliği"), ("pencere", "3. Pencere ve kapı"), ("tesisat", "4. Su ve gider"), ("gaz", "5. Ocak, doğalgaz ve prizler"), ("kolon", "6. Kolon ve girintiler"), ("olculer", "Yaygın mutfak dolabı ölçüleri")],
 '''<h2 id="duvar">1. Duvar uzunlukları</h2>
<p>Dolap gelecek her duvarı köşeden köşeye ölçün. Ölçüyü tezgâh hizasında, yerden yaklaşık 90 cm yükseklikte alın; duvarlar her zaman tam düz olmadığı için alttan ve üstten de birer ölçü almak iyi olur. Kâğıda kabaca mutfağın planını çizip her duvara bir harf verin (A, B, C).</p>
<h2 id="tavan">2. Tavan yüksekliği</h2>
<p>Yerden tavana olan yüksekliği birkaç noktadan ölçün ve en kısa değeri not edin. Üst dolapların ve boy dolapların yüksekliği buna göre belirlenir. Asma tavan, kartonpiyer veya kiriş varsa onların altına kadar ölçün.</p>
<h2 id="pencere">3. Pencere ve kapı</h2>
<p>Pencerenin köşeye uzaklığını, genişliğini ve denizlik (pencere altı) yüksekliğini ölçün. Mutfak kapısının yerini, genişliğini ve açılış yönünü de not edin. Pencere kanadı içeri açılıyorsa batarya ve üst dolaplarla çakışmaması gerekir.</p>
<h2 id="tesisat">4. Su ve gider</h2>
<p>Soğuk ve sıcak su çıkışları ile gider borusunun köşeye uzaklığını ve yerden yüksekliğini ölçün. Evye ve bulaşık makinesi genellikle bu noktaya yakın yerleştirilir. Çıkışların fotoğrafını metre görünecek şekilde çekmek, uzaktan ön değerlendirme için çok işe yarar.</p>
<h2 id="gaz">5. Ocak, doğalgaz ve prizler</h2>
<p>Doğalgaz vanasının, aspiratör veya davlumbaz bacasının ve prizlerin konumunu ve yüksekliğini not edin. Buzdolabı, fırın, bulaşık makinesi ve tezgâh üstü cihazlar için yeterli priz olup olmadığını kontrol edin.</p>
<div class="note">Doğalgaz tesisatında yapılacak her değişiklik yetkili firma tarafından yapılmalıdır.</div>
<h2 id="kolon">6. Kolon ve girintiler</h2>
<p>Duvardaki kolon, kiriş, boru kutusu ve girintilerin enini, derinliğini ve köşeye uzaklığını ölçün. Küçük bir çıkıntı bile dolap modüllerinin ölçüsünü değiştirebilir.</p>
<h2 id="olculer">Yaygın mutfak dolabı ölçüleri</h2>
<p>Aşağıdaki değerler uygulamada sık görülen aralıklardır; projenize göre değişebilir.</p>
<table><thead><tr><th>Ölçü</th><th>Yaygın değer</th></tr></thead><tbody>
<tr><td>Alt dolap derinliği</td><td>yaklaşık 56–60 cm (tezgâhla 60–62 cm)</td></tr>
<tr><td>Tezgâh yüksekliği</td><td>yaklaşık 85–95 cm</td></tr>
<tr><td>Tezgâh ile üst dolap arası</td><td>yaklaşık 55–65 cm</td></tr>
<tr><td>Üst dolap derinliği</td><td>yaklaşık 30–35 cm</td></tr>
<tr><td>Modül genişlikleri</td><td>30, 40, 45, 60, 80, 90 cm gibi</td></tr>
</tbody></table>
<p>Ölçülerinizi aldıktan sonra <a href="../mutfak-tasarla.html">Mutfak Tasarla</a> aracımıza girerek düz, L, U veya adalı mutfağınızı 3B olarak görebilir, seçimlerinizle birlikte teklif isteyebilirsiniz.</p>''',
 ["oda-kapisi-olculeri", "ozel-olcu-kapi-imalati", "kapi-bakimi-ve-temizligi"], DATE_NEW)

post("surgulu-kapi-mi-acilir-kapi-mi", "Sürgülü Kapı mı, Açılır Kapı mı? İç Kapı Tipleri | MAYT",
 "Sürgülü kapı mı, açılır kapı mı? İç kapı tiplerini karşılaştırdık",
 "Tek kanat, çift kanat, duvar önü sürgülü ve gömme sürgülü iç kapıların farkları: yer kazancı, ses, kullanım ve montaj açısından hangi kapı tipi seçilmeli?",
 "Rehber", 5,
 "İç kapı seçerken model ve renkten önce kapının nasıl açılacağına karar vermek gerekir. Açılır (menteşeli) kapı en yaygın çözümdür; ancak dar koridorlarda, küçük odalarda ya da geniş geçişlerde sürgülü veya çift kanatlı kapılar daha iyi sonuç verebilir.",
 [("acilir", "Açılır (menteşeli) kapı"), ("cift", "Çift kanatlı kapı"), ("surgu", "Duvar önü sürgülü kapı"), ("gomme", "Gömme (cep) sürgülü kapı"), ("tablo", "Karşılaştırma"), ("karar", "Nasıl karar verilir?")],
 '''<h2 id="acilir">Açılır (menteşeli) kapı</h2>
<p>Kanat bir taraftaki menteşeler üzerinde döner. Kasa ve conta sayesinde kapandığında açıklığı iyi kapatır; ses ve ışık geçişini sınırlamak için en uygun tiptir. Ancak kanadın açılacağı alanın (kanat genişliği kadar bir çeyrek daire) boş kalması gerekir.</p>
<h2 id="cift">Çift kanatlı kapı</h2>
<p>Geniş salon ve yemek odası geçişlerinde kullanılır. İki kanat birlikte açıldığında geniş bir açıklık sağlar; günlük kullanımda tek kanat açılıp diğeri sabit tutulabilir. Her kanat daha dar olduğu için açılma alanı da küçülür.</p>
<h2 id="surgu">Duvar önü sürgülü kapı</h2>
<p>Kanat, açıklığın üstündeki raya asılır ve duvarın önünde yana kayar. Açılma alanı gerektirmediği için dar koridorlarda ve küçük odalarda yer kazandırır. Kanadın kayacağı duvarda priz, anahtar veya tablo olmamalıdır. Kanat ile duvar arasında boşluk kaldığından ses yalıtımı açılır kapıya göre daha sınırlıdır.</p>
<h2 id="gomme">Gömme (cep) sürgülü kapı</h2>
<p>Kanat, duvarın içine yerleştirilen bir kasetin içine kayar; açıkken görünmez. Hem yer kazandırır hem temiz bir görünüm sunar, fakat duvar içinde kaset için uygun kalınlık ve genellikle inşaat/tadilat aşamasında planlama gerekir.</p>
<h2 id="tablo">Karşılaştırma</h2>
<table><thead><tr><th></th><th>Açılır</th><th>Çift kanat</th><th>Duvar önü sürgü</th><th>Gömme sürgü</th></tr></thead><tbody>
<tr><td>Açılma alanı</td><td>Gerekir</td><td>Daha az gerekir</td><td>Gerekmez</td><td>Gerekmez</td></tr>
<tr><td>Ses ve ışık kesme</td><td>İyi</td><td>İyi</td><td>Sınırlı</td><td>Orta</td></tr>
<tr><td>Uygulama</td><td>Standart</td><td>Geniş açıklık</td><td>Mevcut duvara uygulanabilir</td><td>Duvar içi kaset gerekir</td></tr>
<tr><td>Uygun yer</td><td>Yatak odası, banyo</td><td>Salon geçişi</td><td>Dar koridor, mutfak, kiler</td><td>Yeni yapı, tadilat</td></tr>
</tbody></table>
<h2 id="karar">Nasıl karar verilir?</h2>
<ul><li>Kanadın açılacağı alanda mobilya veya geçiş varsa sürgülü kapıyı düşünün.</li><li>Yatak odası ve banyoda mahremiyet ve ses öncelikliyse açılır kapı daha uygundur.</li><li>Geniş geçişlerde çift kanat hem ferah hem dengeli bir görünüm verir.</li></ul>
<p><a href="../kapini-tasarla.html">Kapını Tasarla</a> aracında tek kanat, camlı, sürgülü ve çift kanat seçeneklerini 3B olarak deneyebilirsiniz.</p>''',
 ["ic-mekan-kapi-secimi", "oda-kapisi-olculeri", "camli-ic-kapi"], DATE_NEW)

post("camli-ic-kapi", "Camlı İç Kapı: Buzlu Cam, Işık ve Güvenlik | MAYT",
 "Camlı iç kapı: ne zaman tercih edilir, nelere dikkat edilir?",
 "Camlı iç kapı modelleri: buzlu ve şeffaf cam farkı, ışık geçişi, mahremiyet, temperli ve lamine cam güvenliği, mutfak ve salon kapılarında kullanım.",
 "Tasarım", 5,
 "Camlı iç kapılar, ışığı bir odadan diğerine taşıyarak koridorları ve iç mekânları aydınlatır. Doğru cam seçimiyle mahremiyet korunurken mekân daha ferah görünür. Bu yazıda camlı kapıların nerelerde işe yaradığını ve nelere dikkat etmek gerektiğini özetliyoruz.",
 [("nerede", "Nerelerde kullanılır?"), ("cam", "Cam türleri"), ("guvenlik", "Güvenlik"), ("tasarim", "Tasarım ipuçları")],
 '''<h2 id="nerede">Nerelerde kullanılır?</h2>
<p>Penceresiz veya az ışık alan koridorlarda, mutfak ve salon geçişlerinde ve çalışma odalarında camlı kapılar ışığı paylaştırır. Yatak odası ve banyoda ise mahremiyet için buzlu cam ya da camsız modeller daha uygundur.</p>
<h2 id="cam">Cam türleri</h2>
<ul><li><strong>Buzlu (kumlanmış veya asitlenmiş) cam:</strong> Işığı geçirir, görüntüyü bulanıklaştırır; mahremiyet ile aydınlığı dengeler.</li><li><strong>Şeffaf cam:</strong> Mekânları görsel olarak birleştirir; salon ve mutfak geçişlerinde tercih edilir.</li><li><strong>Desenli ve füme cam:</strong> Dekoratif etki için kullanılır; füme cam ışığı daha az geçirir.</li></ul>
<h2 id="guvenlik">Güvenlik</h2>
<p>Kapılarda kırıldığında keskin parçalara ayrılmayan güvenlik camlarının kullanılması önerilir. Temperli cam darbelere daha dayanıklıdır ve kırıldığında küçük parçalara ayrılır; lamine cam ise kırıldığında ara katman sayesinde bir arada kalır. Çocukların olduğu evlerde cam seçimi mutlaka üreticiyle birlikte yapılmalıdır.</p>
<h2 id="tasarim">Tasarım ipuçları</h2>
<ul><li>Cam oranı kapının karakterini belirler: üst yarıda cam klasik, dar dikey cam şeritler modern bir görünüm verir.</li><li>Cam çıtası kapıyla aynı renkte seçilirse sade, zıt renkte seçilirse çerçeveli bir etki oluşur.</li><li>Lake kapılarda cam boşluğu, V-kanal desenlerle birlikte de tasarlanabilir.</li></ul>
<p>Camlı kapının mekânınızda nasıl duracağını <a href="../kapini-tasarla.html">Kapını Tasarla</a> aracında "Camlı" seçeneğiyle görebilirsiniz.</p>''',
 ["surgulu-kapi-mi-acilir-kapi-mi", "kapi-modelleri-ve-renk-trendleri", "ic-mekan-kapi-secimi"], DATE_NEW)

BY = {p["slug"]: p for p in POSTS}
for p in POSTS:
    toc = '<nav class="toc" aria-label="İçindekiler"><strong>İçindekiler</strong><ol>' + "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in p["toc"]) + "</ol></nav>"
    rel = "".join(f'<li><a href="{r}.html">{BY[r]["h1"][:1].upper() + BY[r]["h1"][1:]}</a></li>' for r in p["related"])
    body = f'''<div class="hero"><p class="meta"><strong>{p["tag"]}</strong> · <time datetime="{p["date"]}">{tr_date(p["date"])}</time> · {p["minutes"]} dk okuma</p>
<h1>{p["h1"][:1].upper() + p["h1"][1:]}</h1><p class="lead">{p["intro"]}</p></div>
<div class="layout"><article class="prose">{toc}{p["content"]}{cta("../")}</article>
<aside class="side"><div class="card"><h2>İlgili yazılar</h2><ul>{rel}</ul></div>
<div class="card"><h2>Kapını tasarla</h2><p>Renk, desen, kulp ve kasa seç; kapını 3B olarak incele.</p><a class="btn" href="../kapini-tasarla.html">Tasarlamaya başla</a></div>
<div class="card"><h2>Showroom</h2><p>Seyhan Mah. 643. Sok. No:18, Buca / İzmir</p><a href="https://maps.google.com/?q=MAYT+Kap%C4%B1+Dekorasyon+%C4%B0zmir" target="_blank" rel="noopener">Yol tarifi al →</a></div></aside></div>'''
    url = SITE + f"blog/{p['slug']}.html"
    art = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["h1"][:110], "description": p["desc"],
           "datePublished": p["date"], "dateModified": p["date"], "inLanguage": "tr-TR", "mainEntityOfPage": url,
           "image": SITE + "og-image.jpg", "author": {"@type": "Organization", "name": "MAYT Kapı", "url": SITE},
           "publisher": {"@type": "Organization", "name": "MAYT Kapı"}}
    page(f"blog/{p['slug']}.html", p["title"], p["desc"], body, [art],
         [("index.html", "Ana sayfa"), ("blog/", "Blog"), ("", p["h1"].split(":")[0])], "blog/", "article",
         f'<meta property="article:published_time" content="{p["date"]}">\n')

# Blog ana sayfa
cards = "".join(f'<a class="post" href="{p["slug"]}.html"><span class="tag">{p["tag"]}</span><h2>{p["h1"][:1].upper() + p["h1"][1:]}</h2><p>{p["desc"]}</p><span class="more">Okumaya devam et →</span></a>' for p in POSTS)
page("blog/index.html", "İç Kapı Blogu: Oda Kapısı, Ahşap Kapı Rehberleri | MAYT",
     "İç mekan kapı, oda kapısı ve ahşap kapı seçimi, kapı ölçüleri, malzemeler, renk trendleri ve bakım üzerine MAYT rehberleri.",
     f'''<div class="hero"><h1>İç kapı rehberleri</h1><p class="lead">İç mekan kapı seçerken aklınıza takılan ölçü, malzeme, renk ve bakım sorularını İzmir'de 1997'den beri kapı üreten ekibimizin deneyimiyle yanıtlıyoruz.</p></div>
<div class="grid">{cards}</div>''',
     [{"@context": "https://schema.org", "@type": "Blog", "name": "MAYT İç Kapı Blogu", "url": SITE + "blog/", "inLanguage": "tr-TR",
       "blogPost": [{"@type": "BlogPosting", "headline": p["h1"], "url": SITE + f"blog/{p['slug']}.html", "datePublished": p["date"]} for p in POSTS]}],
     [("index.html", "Ana sayfa"), ("", "Blog")], "blog/")

# ---------------- SSS ----------------
FAQ = [
 ("İç kapı siparişinde ölçüyü kim alıyor?", "Özel ölçü siparişlerde ölçü, keşif aşamasında MAYT ekibi tarafından yerinde alınır. Her kapı için kaba açıklık, duvar kalınlığı ve açılış yönü ayrı ayrı ölçülür."),
 ("Standart oda kapısı ölçüsü nedir?", "Konutlarda yaygın kanat genişlikleri banyo için 70–80 cm, yatak odası için 80–90 cm aralığındadır; yükseklik çoğunlukla 200–210 cm'dir. Binadan binaya değiştiği için sipariş öncesi yerinde ölçü şarttır. Ayrıntılar için oda kapısı ölçüleri rehberimize bakabilirsiniz."),
 ("Hangi kapı malzemelerini üretiyorsunuz?", "Koleksiyonumuzda lake, panel, ahşap kaplama, melamin ve PVC iç kapı modelleri bulunur. Ayrıca yangına dayanıklı ve güvenlik odaklı kapı çözümleri sunuyoruz."),
 ("Lake kapıyı istediğim renkte yaptırabilir miyim?", "Evet. Lake kapılar RAL kataloğundaki renklerde üretilebilir. Ekranlarda renkler yaklaşık göründüğü için son karar gerçek renk numunesi üzerinden verilir."),
 ("Kapıya desen yaptırabilir miyim?", "Lake kapılarda CNC ile V-kanal desenler uygulanabilir. Kapını Tasarla aracımızda hazır desenleri deneyebilir veya kendi deseninizi çizip 3B olarak görebilirsiniz; üretime uygunluğu ekibimizle netleştirilir."),
 ("Kapıyı uygulamadan önce görebilir miyim?", "Projelendirme aşamasında isteğe bağlı olarak mekânınızın 3 boyutlu görselini hazırlayabiliyoruz. Ön fikir için web sitemizdeki 3B kapı tasarım aracını da kullanabilirsiniz."),
 ("Montaj yapıyor musunuz?", "Evet. Süreç keşif, projelendirme, üretim ve montaj adımlarından oluşur; kapılar ustalarımız tarafından kurulup kullanıma hazır teslim edilir."),
 ("Hangi bölgelere hizmet veriyorsunuz?", "Atölyemiz ve showroom'umuz İzmir Buca'dadır; İzmir genelinde hizmet veriyoruz. Farklı şehirlerdeki projeler için bizimle iletişime geçebilirsiniz."),
 ("Showroom'u ziyaret edebilir miyim?", "Evet. Seyhan Mah. 643. Sok. No:18, Buca / İzmir adresindeki showroom'umuzu ziyaret etmek için WhatsApp'tan randevu oluşturabilirsiniz."),
 ("Fiyat teklifi nasıl alırım?", "WhatsApp'tan +90 535 241 89 06 numarasına ölçü, model ve adet bilgisiyle yazabilirsiniz. Kapını Tasarla aracında yaptığınız seçimler de teklif mesajına otomatik eklenir. Kesin fiyat, yerinde ölçü ve model seçimi sonrası verilir."),
 ("Sadece kapı mı üretiyorsunuz?", "Hayır. Kapının yanında mutfak, banyo ve dekorasyon uygulamaları ile büyük ölçekli projelerde de çalışıyoruz."),
]
faq_html = "".join(f'<details{" open" if i == 0 else ""}><summary>{q}</summary><div><p>{a}</p></div></details>' for i, (q, a) in enumerate(FAQ))
page("sss.html", "Sık Sorulan Sorular: İç Kapı, Ölçü, Montaj | MAYT Kapı",
     "İç kapı ölçüsü, malzeme, lake renk, desen, montaj, teklif ve showroom hakkında sık sorulan sorular. MAYT Kapı, İzmir Buca.",
     f'''<div class="hero"><h1>Sık sorulan sorular</h1><p class="lead">İç kapı ölçüsü, malzeme seçimi, montaj ve teklif süreci hakkında en çok sorulanlar.</p></div>
<div class="layout"><section class="faq prose">{faq_html}{cta("")}</section>
<aside class="side"><div class="card"><h2>Rehberler</h2><ul><li><a href="blog/oda-kapisi-olculeri.html">Oda kapısı ölçüleri</a></li><li><a href="blog/ic-mekan-kapi-secimi.html">İç mekan kapı seçimi</a></li><li><a href="blog/ozel-olcu-kapi-imalati.html">Özel ölçü kapı imalatı</a></li></ul></div></aside></div>''',
     [{"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}],
     [("index.html", "Ana sayfa"), ("", "Sık sorulan sorular")], "sss.html")

# ---------------- İÇ KAPI İMALATI ----------------
page("ic-kapi-imalati.html", "İzmir İç Kapı İmalatı | Özel Ölçü Oda Kapısı — MAYT",
     "İzmir Buca'da 1997'den beri özel ölçü iç kapı imalatı: lake, ahşap kaplama, panel, melamin, PVC oda kapıları. Keşif, 3B proje, üretim, montaj.",
     f'''<div class="hero"><h1>İzmir'de özel ölçü iç kapı imalatı</h1>
<p class="lead">Ev ve oda kapılarınızı mekânınızın ölçüsüne, tarzına ve kullanımına göre üretiyoruz. MAYT, 1997'den beri İzmir Buca'daki atölyesinde iç mekan kapı, kasa ve pervaz imalatı yapıyor.</p>
<p style="margin-top:18px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="{WA}" target="_blank" rel="noopener">Ücretsiz ön bilgi al</a><a class="btn btn-ghost" href="koleksiyon.html">Modelleri incele</a></p></div>
<div class="layout"><div class="prose">
<h2>Ürettiğimiz iç kapı türleri</h2>
<div class="features">
<div class="card"><h3>Lake kapı</h3><p>RAL renk seçenekleri, pürüzsüz yüzey ve CNC V-kanal desen imkânı.</p></div>
<div class="card"><h3>Ahşap kaplama kapı</h3><p>Ceviz, meşe gibi doğal ağaç dokuları; sıcak ve zamansız görünüm.</p></div>
<div class="card"><h3>Panel kapı</h3><p>Çerçeve ve panel hatlarıyla klasikten moderne uyum.</p></div>
<div class="card"><h3>Melamin ve PVC kapı</h3><p>Bakımı kolay, bütçe dostu; ıslak hacimler için uygun seçenekler.</p></div>
<div class="card"><h3>Yangına dayanıklı kapı</h3><p>Güvenlik ve yangın gereksinimi olan alanlar için çözümler.</p></div>
<div class="card"><h3>Kasa ve pervaz</h3><p>Duvar kalınlığına göre kasa; düz, geniş, profilli veya gizli kasa seçenekleri.</p></div>
</div>
<h2>Fikirden montaja dört adım</h2>
<ol class="steps">
<li><strong>Keşif.</strong> Mekânınızı, ölçülerinizi ve zevkinizi yerinde dinleriz.</li>
<li><strong>Projelendirme.</strong> Model, renk ve cam seçeneklerini netleştiririz; isteğe bağlı 3B görselle sonucu önceden görürsünüz.</li>
<li><strong>Üretim.</strong> Özel üretim atölyemizde, ölçünüze göre titizlikle üretiriz.</li>
<li><strong>Montaj.</strong> Ustalarımız özenle kurar, kullanıma hazır şekilde teslim eder.</li>
</ol>
<h2>Neden özel ölçü iç kapı?</h2>
<p>Binaların kapı boşlukları ve duvar kalınlıkları çoğu zaman standart değildir. Özel ölçü üretimde kasa duvara, kanat açıklığa göre hazırlanır; pervaz düzgün oturur, kapı rahat açılıp kapanır. Süreci <a href="blog/ozel-olcu-kapi-imalati.html">özel ölçü kapı imalatı</a> yazımızda ayrıntılı anlattık; ölçülerle ilgili ön bilgi için <a href="blog/oda-kapisi-olculeri.html">oda kapısı ölçüleri</a> rehberine bakabilirsiniz.</p>
<h2>Kapınızı 3B tasarlayın</h2>
<p><a href="kapini-tasarla.html">Kapını Tasarla</a> aracıyla renk, RAL kodu, desen, kulp ve kasa seçip kapınızı 3B olarak inceleyebilir; tasarımınızı tek tıkla WhatsApp teklif mesajına ekleyebilirsiniz.</p>
{cta("", "İzmir'de iç kapı teklifi alın", "Ölçü, model ve adet bilgisini WhatsApp'tan gönderin; keşif randevusu için sizinle iletişime geçelim.")}
</div>
<aside class="side"><div class="card"><h2>Showroom</h2><p>Seyhan Mah. 643. Sok. No:18<br>35380 Buca / İzmir</p><p><a href="tel:+905352418906">+90 535 241 89 06</a></p><a href="https://maps.google.com/?q=MAYT+Kap%C4%B1+Dekorasyon+%C4%B0zmir" target="_blank" rel="noopener">Yol tarifi al →</a></div>
<div class="card"><h2>Rehberler</h2><ul><li><a href="blog/ic-mekan-kapi-secimi.html">İç mekan kapı seçimi</a></li><li><a href="blog/ahsap-kapi-mi-lake-kapi-mi.html">Ahşap mı, lake mi?</a></li><li><a href="blog/kapi-modelleri-ve-renk-trendleri.html">Kapı modelleri ve renkler</a></li><li><a href="sss.html">Sık sorulan sorular</a></li></ul></div></aside></div>''',
     [{"@context": "https://schema.org", "@type": "Service", "name": "Özel ölçü iç kapı imalatı", "serviceType": "İç kapı imalatı ve montajı",
       "provider": BIZ, "areaServed": {"@type": "City", "name": "İzmir"},
       "hasOfferCatalog": {"@type": "OfferCatalog", "name": "İç kapı türleri", "itemListElement": [
           {"@type": "Offer", "itemOffered": {"@type": "Product", "name": n}} for n in ["Lake iç kapı", "Ahşap kaplama iç kapı", "Panel kapı", "Melamin kapı", "PVC kapı", "Yangına dayanıklı kapı"]]}}],
     [("index.html", "Ana sayfa"), ("", "İç kapı imalatı")], "ic-kapi-imalati.html")


# ---------------- ÜRÜN KATEGORİLERİ (tools/urunler.json) ----------------
CATS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "urunler.json"), encoding="utf-8"))["kategoriler"]
def img_tag(src, alt, pre="", eager=False):
    webp = src[:-4] + ".webp" if src.endswith(".jpg") else ""
    load = "eager" if eager else "lazy"
    inner = f'<img src="{pre}{src}" alt="{html.escape(alt)}" loading="{load}" decoding="async" width="900" height="1200">'
    return f'<picture><source srcset="{pre}{webp}" type="image/webp">{inner}</picture>' if webp and os.path.exists(os.path.join(ROOT, webp)) else inner
CAT_CSS = '''<style>
.cat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px;margin:24px 0}
.cat-card{display:grid;grid-template-rows:auto 1fr;border:1px solid var(--line);border-radius:var(--r);overflow:hidden;background:#fff;color:var(--ink);text-decoration:none}
.cat-card:hover{border-color:var(--orange)}.cat-card picture,.cat-card img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}
.cat-card .ph{display:grid;place-items:center;aspect-ratio:4/3;background:linear-gradient(135deg,#efe5d4,#d9c7ad);font:600 1.6rem "Zilla Slab",serif;color:var(--walnut)}
.cat-card div{padding:14px 16px}.cat-card h2,.cat-card h3{margin:0 0 6px;font-size:1.3rem}.cat-card p{margin:0;color:var(--ink-soft);font-size:.95rem;line-height:1.5}
.tool-card{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:18px 20px;border-radius:var(--r);background:var(--cream);margin:18px 0}
.tool-card p{margin:0}.empty{padding:22px;border:1px dashed var(--line);border-radius:var(--r);color:var(--ink-soft)}
</style>
'''
cat_cards = ""
for c in CATS:
    pic = img_tag(c["kapak"], c["ad"]) if c.get("kapak") else f'<span class="ph">{c["ad"]}</span>'
    cat_cards += f'<a class="cat-card" href="{c["slug"]}">{pic}<div><h2>{c["ad"]}</h2><p>{c["kisa"]}</p></div></a>'
page("kategoriler.html", "Ürünler: Kapı, Mutfak, Banyo, Dolap, Masa | MAYT İzmir",
     "MAYT ürün kategorileri: iç kapı, mutfak dolabı, banyo dolabı, gardırop ve giyinme odası, masa ve dekorasyon. 1997'den beri İzmir Buca'da özel ölçü üretim.",
     f'''<div class="hero"><h1>Ürünlerimiz</h1><p class="lead">Kapıdan mutfağa, banyodan gardıroba kadar mekânınızı tamamlayan ahşap ürünleri ölçünüze göre üretiyoruz. Bir kategori seçin, örnek işlere ve seçeneklere göz atın.</p></div>
<div class="cat-grid">{cat_cards}</div>
<div class="tool-card"><p><strong>Kararsız mısınız?</strong> Tüm modelleri <a href="e-katalog.html">e-katalogda</a> sayfa sayfa inceleyin ya da PDF olarak indirin.</p><a class="btn" href="e-katalog.html">E-kataloğu aç</a></div>
{cta("")}''',
     [{"@context": "https://schema.org", "@type": "CollectionPage", "name": "MAYT ürün kategorileri", "url": SITE + "kategoriler.html", "inLanguage": "tr-TR",
       "hasPart": [{"@type": "WebPage", "name": c["ad"], "url": SITE + c["slug"]} for c in CATS]}],
     [("index.html", "Ana sayfa"), ("", "Ürünler")], "kategoriler.html", extra_head=CAT_CSS)

for c in CATS:
    if c.get("hazir"):
        continue
    items = c.get("urunler", [])
    if items:
        grid = '<div class="cat-grid">' + "".join(
            f'<article class="cat-card">{img_tag(u["gorsel"], u["ad"])}<div><h3>{html.escape(u["ad"])}</h3><p>{html.escape(u["aciklama"])}</p></div></article>' for u in items) + "</div>"
    else:
        grid = '<p class="empty">Bu kategoriye örnek iş fotoğrafları ekleniyor. Fikirlerinizi ve ölçülerinizi WhatsApp\'tan gönderin; size uygun seçenekleri birlikte planlayalım.</p>'
    tool = ""
    if c.get("arac"):
        a = c["arac"]
        tool = f'<div class="tool-card"><p><strong>{a["metin"]}.</strong> {a["aciklama"]}</p><a class="btn" href="{a["href"]}">{a["metin"]}</a></div>'
    bullets = "".join(f"<li>{m}</li>" for m in c.get("maddeler", []))
    others = "".join(f'<li><a href="{o["slug"]}">{o["ad"]}</a></li>' for o in CATS if o is not c)
    schema = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": c["baslik"], "url": SITE + c["slug"], "inLanguage": "tr-TR",
               "about": {"@type": "Service", "name": c["baslik"], "provider": BIZ, "areaServed": {"@type": "City", "name": "İzmir"}},
               **({"mainEntity": {"@type": "ItemList", "itemListElement": [
                   {"@type": "ListItem", "position": i + 1, "item": {"@type": "CreativeWork", "name": u["ad"], "image": SITE + u["gorsel"], "description": u["aciklama"]}}
                   for i, u in enumerate(items)]}} if items else {})}]
    page(c["slug"], c["seo_title"], c["seo_desc"],
         f'''<div class="hero"><h1>{c["baslik"]}</h1><p class="lead">{c["giris"]}</p>
<p style="margin-top:18px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="{WA}" target="_blank" rel="noopener">WhatsApp'tan bilgi al</a><a class="btn btn-ghost" href="e-katalog.html">E-katalog</a></p></div>
{tool}
<div class="layout"><div class="prose"><h2>Örnek işler</h2>{grid}
<h2>Neler yapıyoruz?</h2><ul>{bullets}</ul>
<h2>Süreç</h2><ol class="steps"><li><strong>Keşif.</strong> Mekânınızı ölçer, ihtiyaçlarınızı dinleriz.</li><li><strong>Projelendirme.</strong> Malzeme, renk ve yerleşimi netleştiririz; isteğe bağlı 3B görsel hazırlarız.</li><li><strong>Üretim.</strong> Atölyemizde ölçünüze göre üretiriz.</li><li><strong>Montaj.</strong> Ustalarımız kurar, kullanıma hazır teslim eder.</li></ol>
{cta("", "Projenizi birlikte planlayalım", "Ölçülerinizi ve beğendiğiniz örnekleri WhatsApp'tan gönderin; keşif randevusu için sizinle iletişime geçelim.")}</div>
<aside class="side"><div class="card"><h2>Diğer kategoriler</h2><ul>{others}</ul></div>
<div class="card"><h2>Showroom</h2><p>Seyhan Mah. 643. Sok. No:18, Buca / İzmir</p><a href="https://maps.google.com/?q=MAYT+Kap%C4%B1+Dekorasyon+%C4%B0zmir" target="_blank" rel="noopener">Yol tarifi al →</a></div></aside></div>''',
         schema, [("index.html", "Ana sayfa"), ("kategoriler.html", "Ürünler"), ("", c["ad"])], "kategoriler.html", extra_head=CAT_CSS)

# ---------------- SITEMAP ----------------
urls = ["", "koleksiyon.html", "ic-kapi-imalati.html", "kapini-tasarla.html", "mutfak-tasarla.html", "kategoriler.html", "e-katalog.html", "blog/", "sss.html"]
urls += [c["slug"] for c in CATS if not c.get("hazir")]
urls += [f"blog/{post['slug']}.html" for post in POSTS]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
    f"  <url><loc>{SITE}{url}</loc><lastmod>{DATE_NEW}</lastmod></url>\n" for url in urls) + "</urlset>\n"
open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write(sm)
print("ok", len(POSTS), "posts")
