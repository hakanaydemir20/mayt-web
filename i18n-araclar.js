/*
  Kapını Tasarla ve Mutfak Tasarla için İngilizce dil desteği.
  Dil, ana sayfadaki seçimle aynı yerde saklanır (localStorage "mayt_lang").
  Türkçe metinler sayfada kalır; EN seçilince metin düğümleri ve etiketler bu sözlükle çevrilir,
  sonradan eklenen metinler de (adımlar, durum mesajları) MutationObserver ile çevrilir.
  WhatsApp teklif mesajı MAYT'a gittiği için Türkçe kalır.
*/
(function () {
  const D = {
    // ortak
    "Ana sayfa": "Home", "Ürünler": "Products", "Koleksiyon": "Collection", "E-katalog": "E-catalogue", "Blog": "Blog", "SSS": "FAQ", "Site": "Site",
    "Kapını Tasarla": "Design Your Door", "Mutfak Tasarla": "Design Your Kitchen", "İç Kapı İmalatı": "Interior Doors",
    "Görselle birlikte gönder": "Send with image", "Tasarım linkini kopyala": "Copy design link", "Görüntüyü indir": "Download image",
    "Kapat": "Close", "×": "×", "Geri": "Back", "İleri": "Next", "Otomatik": "Auto", "Tümü": "All", "Özel": "Custom",
    "Link kopyalandı. Açan kişi aynı kapıyı görür.": "Link copied. Anyone who opens it sees the same door.",
    "Link kopyalandı. Açan kişi aynı mutfağı görür.": "Link copied. Anyone who opens it sees the same kitchen.",
    "Kopyalanamadı. Adres çubuğundaki linki paylaşabilirsin.": "Couldn't copy. You can share the link in the address bar.",
    "Adres çubuğundaki linki kopyalayabilirsin.": "You can copy the link from the address bar.",
    "Tasarım görüntüsü hazırlanıyor…": "Preparing the design image…",
    "Görüntü alınamadı; mesaj görselsiz açılıyor.": "Couldn't capture the image; opening the message without it.",
    "Görüntü alınamadı.": "Couldn't capture the image.",
    "Paylaşım menüsünden WhatsApp'ı seçtiysen teklifin bize ulaştı.": "If you picked WhatsApp in the share menu, your request has reached us.",
    "Görsel indirildi (mayt-kapi-tasarimi.png). Açılan WhatsApp sohbetine ekleyip gönder.": "Image downloaded (mayt-kapi-tasarimi.png). Attach it in the WhatsApp chat that opens and send.",
    "Görsel indirildi (mayt-mutfak-tasarimi.png). Açılan WhatsApp sohbetine ekleyip gönder.": "Image downloaded (mayt-mutfak-tasarimi.png). Attach it in the WhatsApp chat that opens and send.",
    "Yaklaşık fiyat": "Approximate price", "Kesin fiyat keşif ve ölçüden sonra verilir.": "The final price is given after the site visit and measurement.",
    // Kapını Tasarla
    "Kapı önizlemesi": "Door preview", "Önden görünüm": "Front view", "Üç boyutlu görünüm": "3D view", "Görünüm": "View", "2B": "2D", "3B": "3D",
    "3B görünüm kontrolleri": "3D view controls", "Bakış açısı": "Viewpoint", "Serbest": "Free", "Önden": "Front", "Çapraz": "Diagonal", "Arkadan": "Back",
    "Oda": "Room", "Salon": "Living room", "Yatak odası": "Bedroom", "Banyo": "Bathroom",
    "Mekân": "Setting", "Sıcak meşe": "Warm oak", "Aydınlık galeri": "Bright gallery", "Akşam antrasit": "Evening anthracite",
    "Sola döndür": "Turn left", "Sağa döndür": "Turn right", "Kulp detayı": "Handle detail", "Görünümü sıfırla": "Reset view",
    "Kapıyı aç": "Open door", "Kapıyı kapat": "Close door", "Oda ışığı: açık": "Room light: on", "Oda ışığı: kapalı": "Room light: off",
    "Duvar": "Wall", "Duvar rengi": "Wall colour", "Krem": "Cream", "Kırık beyaz": "Off-white", "Gri bej": "Grey beige", "Adaçayı": "Sage", "Puslu mavi": "Misty blue", "Antrasit": "Anthracite",
    "Karşılaştırma için kaydet": "Save for comparison", "Referans / Canlı": "Reference / Live", "Referansı kaldır": "Remove reference",
    "Referans solda. Tasarımı değiştirerek sağda karşılaştır.": "Reference on the left. Change the design to compare on the right.",
    "3B önizleme hazır olduğunda tekrar deneyin.": "Try again when the 3D preview is ready.", "Referans görüntüsü alınamadı.": "Couldn't capture the reference image.",
    "Kapıya tıkla: aç/kapat · Tekerlek: yakınlaştır · Orta tuş + sürükle: döndür · Shift + orta tuş: yatır · Ctrl + orta tuş / sağ tuş: kaydır · Çift tık: sıfırla": "Click the door: open/close · Wheel: zoom · Middle button + drag: orbit · Shift + middle: tilt · Ctrl + middle / right button: pan · Double-click: reset",
    "Dokunmatik: tek parmak döndür · iki parmak yakınlaştır/kaydır": "Touch: one finger orbits · two fingers zoom/pan",
    "Referans kanat · 900 × 2100 × 42 mm": "Reference leaf · 900 × 2100 × 42 mm",
    "Tasarım seçimleri": "Design options", "Kapı tipi": "Door type", "Tek kanat": "Single leaf", "Camlı": "Glazed", "Sürgülü": "Sliding", "Çift kanat": "Double leaf",
    "Camlı (buzlu cam)": "Glazed (frosted glass)", "Sürgülü (duvar önü ray)": "Sliding (wall-mounted track)",
    "Buzlu cam; cam türü ve ölçüsü üretimde netleşir.": "Frosted glass; the glass type and size are finalised in production.",
    "Kanat duvarın önündeki raya asılır ve sağa kayar. Sürgüde çekme kulbu kullanılır.": "The leaf hangs on a track in front of the wall and slides right. Sliding doors use a pull handle.",
    "Önizleme aynı açıklıkta iki kanat gösterir; gerçek çift kanat ölçüsü keşifte belirlenir.": "The preview shows two leaves in the same opening; the real double-door size is set during the site visit.",
    "Kapı rengi": "Door colour", "Hazır renkler": "Preset colours", "Kırık beyaz · RAL 9010": "Off-white · RAL 9010", "Gri bej · RAL 1019": "Grey beige · RAL 1019",
    "Antrasit · RAL 7016": "Anthracite · RAL 7016", "Ceviz": "Walnut", "Siyah · RAL 9005": "Black · RAL 9005", "Özel renk": "Custom colour", "RAL kodu": "RAL code",
    "Diğer renk seçenekleri": "More colour options", "Özel ton": "Custom shade", "Örn. 7016": "e.g. 7016", "Ekrandaki renkler yaklaşık tonlardır.": "On-screen colours are approximate.",
    "Örn. 7016 gibi bir RAL kodu gir.": "Enter a RAL code such as 7016.", "Bu kod teklifine eklendi. Önizleme için özel ton seçebilirsin.": "This code was added to your quote. Pick a custom shade for the preview.",
    "Kapı deseni": "Door pattern", "Düz": "Plain", "Atlas": "Atlas", "Atlas · Çapraz çizgiler": "Atlas · Diagonal lines", "İki panelli": "Two panels", "Dikey çizgili": "Vertical lines",
    "Çerçeve": "Frame", "Yatay çizgili": "Horizontal lines", "Kemerli": "Arched", "Kafes": "Grid", "Baklava": "Diamond", "Kendi çizimim": "My own drawing",
    "Önce 'Kendi desenini oluştur' ile çiz": "Draw first with 'Create your own pattern'",
    "Koleksiyon desenleri": "Collection patterns", "Kapı türü": "Door type", "Tüm modeller": "All models", "Lake": "Lacquer", "Panel": "Panel", "PVC": "PVC", "Melamin": "Melamine", "Kaplama": "Veneer",
    "Desen ailesi": "Pattern family", "Model ara": "Search model", "Örn. Mercan": "e.g. Mercan", "Koleksiyon modelleri": "Collection models",
    "Fotoğraflar katalogdan. 2B ve 3B desenler görsel referansa dayanır.": "Photos are from the catalogue. 2D and 3D patterns are based on visual reference.",
    "Dikey çizgi": "Vertical lines", "Yatay çizgi": "Horizontal lines", "Kemer": "Arch", "Dalga": "Wave", "Örgü": "Weave", "İç içe çerçeve": "Nested frames",
    "Tek panel": "One panel", "İki panel": "Two panels", "Üç panel": "Three panels", "Daralan": "Tapered", "Mercek": "Lens", "Bölmeli": "Divided", "Matrix": "Matrix", "Ahşap doku": "Wood texture",
    "Kulp modeli": "Handle model", "Klasik L kol": "Classic L lever", "Yuvarlak çubuk kol": "Round bar lever", "Yassı kol": "Flat lever", "Kare rozetli kol": "Square rose lever", "Topuz": "Knob",
    "Dikey çekme kulbu · yuvarlak": "Vertical pull · round", "Dikey çekme kulbu · köşeli": "Vertical pull · square", "Çekme yuvarlak": "Pull round", "Çekme köşeli": "Pull square",
    "Kasa rengi": "Frame colour", "Kapıyla aynı ton": "Same as door", "Siyah": "Black", "Meşe": "Oak",
    "Kulp rengi": "Handle finish", "Mat siyah": "Matte black", "Parlak krom": "Polished chrome", "Saten nikel / inox": "Satin nickel / stainless", "Parlak pirinç": "Polished brass",
    "Mat altın": "Matte gold", "Antik bronz": "Antique bronze", "Füme grafit": "Smoked graphite", "Mat beyaz": "Matte white",
    "Kasa modeli": "Casing", "Düz pervaz · 70 mm": "Flat casing · 70 mm", "Geniş düz pervaz · 100 mm": "Wide flat casing · 100 mm", "Klasik profilli pervaz": "Classic profiled casing",
    "Bombeli pervaz": "Convex casing", "Pahlı modern pervaz": "Bevelled modern casing", "Gizli kasa · pervazsız": "Concealed frame · no casing",
    "Süpürgelik rengi": "Skirting colour", "Kasayla aynı ton": "Same as frame", "Kendi desenini oluştur": "Create your own pattern",
    "Ölçü ve adet": "Size and quantity", "Genişlik (mm)": "Width (mm)", "Yükseklik (mm)": "Height (mm)", "Adet": "Qty",
    "Kapı boşluğunun ölçüsünü bilmiyorsan varsayılanı bırak; keşifte ölçüyü biz alırız.": "If you don't know the opening size, keep the default; we measure during the site visit.",
    "Geçerli aralık: genişlik 500–1300 mm, yükseklik 1800–2800 mm, adet 1–99.": "Valid range: width 500–1300 mm, height 1800–2800 mm, quantity 1–99.",
    "Tasarım önizlemesidir. Üretim seçeneklerini ve renk numunesini MAYT ile netleştirebilirsin.": "This is a design preview. Confirm production options and colour samples with MAYT.",
    "WhatsApp’tan teklif iste": "Request a quote on WhatsApp", "Duvarımda gör (AR)": "View on my wall (AR)", "Duvarımda gör": "View on my wall",
    "Kapını duvarında gör": "See your door on your wall", "Telefonunda": "On your phone, tap",
    "düğmesine bas, kamerayı kapı boşluğunun olduğu duvara tut. Kapı girdiğin ölçüde yerleşir. AR desteklemeyen cihazlarda kapıyı burada çevirerek inceleyebilirsin.": ", then point the camera at the wall with the door opening. The door is placed at the size you entered. On devices without AR you can rotate the door here.",
    "3B model hazırlanıyor…": "Preparing the 3D model…", "3B model hazırlanamadı. Sayfayı yenileyip tekrar dene.": "Couldn't prepare the 3D model. Refresh the page and try again.",
    "Bu cihazda AR başlatılamadı. Kapıyı burada 3B olarak inceleyebilirsin.": "AR couldn't start on this device. You can view the door in 3D here.",
    "3B görünüm yükleniyor…": "Loading 3D view…", "Bu tarayıcıda WebGL kullanılamıyor. Tasarımına 2B görünümden devam edebilirsin.": "WebGL isn't available in this browser. Continue in the 2D view.",
    "3B görünüm yüklenemedi. Yeniden denemek için 2B ve ardından 3B düğmesine basın.": "The 3D view couldn't load. Press 2D and then 3D to retry.",
    "Önceki sayfa": "Previous page", "Sonraki sayfa": "Next page",
    "İç mekan kapını online tasarla: rengi, deseni, kulpu ve kasayı seç; oda kapını önden veya üç boyutlu olarak incele. Beğendiğin tasarım için": "Design your interior door online: choose the colour, pattern, handle and frame, and view it from the front or in 3D. For the design you like, get a",
    "özel ölçü iç kapı imalatı": "custom-size interior door", "teklifi al.": "quote.",
    // çizim aracı
    "Kendi desenini oluştur ": "Create your own pattern", "Çizim araçları": "Drawing tools", "Seç (Esc)": "Select (Esc)", "Çizgi (L)": "Line (L)", "Köşe dikdörtgen (R)": "Corner rectangle (R)",
    "Merkez dikdörtgen": "Centre rectangle", "Daire (C)": "Circle (C)", "Merkez noktalı yay (A)": "Centre-point arc (A)", "3 noktalı yay": "3-point arc", "Spline (S)": "Spline (S)",
    "Komutu bitir (Esc / çift tık)": "Finish command (Esc / double-click)", "Orta eksene göre aynala": "Mirror about centre axis", "Seçileni sil (Delete)": "Delete selected (Delete)",
    "Tümünü temizle": "Clear all", "Geri al (Ctrl+Z)": "Undo (Ctrl+Z)", "Yinele (Ctrl+Y)": "Redo (Ctrl+Y)", "Izgara ve 5 mm adım (G)": "Grid and 5 mm snap (G)",
    "Otomatik yakalama (uç, orta, merkez, yatay/dikey)": "Auto snap (end, mid, centre, horizontal/vertical)", "Ekrana sığdır (F)": "Fit to screen (F)",
    "Kapı çizim alanı, 900 × 2100 mm": "Door drawing area, 900 × 2100 mm", "Ölçü (mm) ↵": "Size (mm) ↵", "Ölçü gir, mm": "Enter size, mm",
    "Kapı 900 × 2100 mm · kesik çizgi 50 mm güvenli kenar payı · çizim 45° V-oluk merkez hattıdır. Tekerlek: yakınlaştır · Orta tuş: kaydır · Sağ tık: komutu bitir.": "Door 900 × 2100 mm · dashed line is the 50 mm safe margin · drawing is the 45° V-groove centre line. Wheel: zoom · Middle button: pan · Right-click: finish command.",
    "Vazgeç": "Cancel", "Çizimi oluştur": "Apply drawing",
    // Mutfak Tasarla
    "Mutfak ölçüsü nasıl alınır?": "How to measure your kitchen", "Adımlar": "Steps", "Ölçülerini gir →": "Enter your measurements →",
    "Önce ölçülerini nasıl alacağını adım adım gör, sonra ölçülerini gir: düz, L, U veya adalı mutfağın 3B olarak oluşsun. Kapak rengini, tezgâhı, kulpu ve tezgâh arasını seç; tasarımını tek tıkla teklif talebine dönüştür.": "First see step by step how to take your measurements, then enter them: your straight, L, U or island kitchen is built in 3D. Choose door colour, worktop, handles and splashback, and turn your design into a quote request in one click.",
    "Duvar uzunlukları": "Wall lengths", "Tavan yüksekliği": "Ceiling height", "Pencere ve kapı": "Window and door", "Su ve gider": "Water and drain",
    "Ocak, doğalgaz ve prizler": "Hob, gas and sockets", "Kolon ve girintiler": "Columns and recesses",
    "Dolap gelecek her duvarı köşeden köşeye ölç. Ölçüyü tezgâh hizasında, yerden yaklaşık 90 cm yükseklikte al.": "Measure every wall that will get cabinets from corner to corner, at worktop height (about 90 cm from the floor).",
    "Duvar A: arka duvar": "Wall A: back wall", "Duvar B ve C: yan duvarlar (L ve U mutfakta)": "Walls B and C: side walls (L and U kitchens)",
    "Sıva bitmeden ölçüyorsan seramik ve sıva payı için her duvardan 2–3 cm düş.": "If plastering isn't finished, deduct 2–3 cm per wall for plaster and tiles.",
    "Yerden tavana yüksekliği birkaç noktadan ölç, en kısa değeri yaz. Üst dolapların ve boy dolapların yüksekliği buna göre belirlenir.": "Measure floor-to-ceiling height at several points and note the lowest. Wall and tall cabinet heights depend on it.",
    "Asma tavan ya da kartonpiyer varsa onun altına kadar ölç.": "If there is a suspended ceiling or cornice, measure to its underside.",
    "Pencerenin köşeye uzaklığını, genişliğini ve denizlik yüksekliğini ölç. Mutfak kapısının yerini ve açılış yönünü not et.": "Measure the window's distance from the corner, its width and sill height. Note the kitchen door position and swing direction.",
    "Pencere kanadı içeri açılıyorsa tezgâh üstündeki batarya ve dolap kanatlarıyla çakışmamalı.": "If the window opens inwards it must clear the tap and cabinet doors.",
    "Soğuk, sıcak su ve gider çıkışlarının köşeye uzaklığını ve yerden yüksekliğini ölç. Evye ve bulaşık makinesi bu noktaya göre yerleşir.": "Measure the cold/hot water and drain outlets' distance from the corner and height from the floor. The sink and dishwasher are placed accordingly.",
    "Çıkışların fotoğrafını metreyle birlikte çek, WhatsApp'tan gönder.": "Photograph the outlets with a tape measure and send it on WhatsApp.",
    "Doğalgaz vanasının, aspiratör (baca) çıkışının ve prizlerin konumunu ve yerden yüksekliğini ölç.": "Measure the position and height of the gas valve, extractor outlet and sockets.",
    "Gaz vanası ve ocak arası mesafe": "Distance between gas valve and hob", "Tezgâh üstü ve buzdolabı prizleri": "Worktop and fridge sockets",
    "Doğalgaz tesisatında değişiklik gerekiyorsa yetkili firmaya yaptırılmalıdır.": "Any change to the gas installation must be done by an authorised company.",
    "Duvardaki kolon, kiriş, boru kutusu ve girintilerin enini, derinliğini ve köşeye uzaklığını ölç.": "Measure the width, depth and corner distance of columns, beams, pipe boxes and recesses.",
    "Kolonlar dolap modüllerini değiştirir; küçük bir çıkıntı bile not edilmeli.": "Columns change the cabinet modules; note even small projections.",
    "Üstten görünüş (plan)": "Top view (plan)", "Önden görünüş (duvar)": "Front view (wall)", "Önden görünüş: pencere": "Front view: window", "Önden görünüş: tesisat": "Front view: plumbing",
    "Önden görünüş: ocak, doğalgaz, priz": "Front view: hob, gas, sockets", "Üstten görünüş: kolon ve girinti": "Top view: column and recess",
    "Gider": "Drain", "Soğuk · Sıcak": "Cold · Hot", "Gaz vanası": "Gas valve", "Prizler (tezgâh üstü)": "Sockets (above worktop)", "Aspiratör çıkışı": "Extractor outlet",
    "3B mutfak önizlemesi": "3D kitchen preview", "Sürükle: döndür · Tekerlek / iki parmak: yakınlaştır": "Drag: rotate · Wheel / two fingers: zoom", "Köşeden": "Corner", "Üstten": "Top",
    "3B mutfak yükleniyor…": "Loading 3D kitchen…", "Gece ışığı": "Night lighting",
    "Ölçüler ve seçimler": "Measurements and options", "Mutfak şekli": "Kitchen layout", "L": "L", "U": "U", "Adalı": "Island",
    "Ölçüler (cm)": "Measurements (cm)", "Duvar A": "Wall A", "Duvar B": "Wall B", "Duvar C": "Wall C", "Tavan": "Ceiling", "Ada uzunluğu": "Island length",
    "Duvar A arka duvardır; B solda, C sağda. Ölçüleri köşeden köşeye, tezgâh hizasında al.": "Wall A is the back wall; B is on the left, C on the right. Measure corner to corner at worktop height.",
    "Pencere ve beyaz eşya": "Window and appliances", "Duvar A'da pencere var": "There's a window on wall A", "Köşeye uzaklık (cm)": "Distance from corner (cm)", "Pencere genişliği (cm)": "Window width (cm)",
    "Boy dolap içinde buzdolabı": "Fridge in a tall unit", "Ankastre bulaşık makinesi": "Built-in dishwasher",
    "Evye pencerenin önüne, bulaşık makinesi evyenin yanına, ocak ve fırın en uygun boşluğa yerleşir; aradaki boşluklar 30–60 cm modüllerle dolar.": "The sink goes under the window, the dishwasher next to it, the hob and oven in the best free space; gaps fill with 30–60 cm modules.",
    "Hazır renk temaları": "Colour themes", "Renk teması": "Colour theme", "Beyaz & meşe": "White & oak", "Antrasit & mermer": "Anthracite & marble", "Adaçayı & pirinç": "Sage & brass",
    "Lacivert & beyaz": "Navy & white", "Ceviz & granit": "Walnut & granite",
    "Tezgâh": "Worktop", "Beyaz mermer": "White marble", "Calacatta": "Calacatta", "Siyah granit": "Black granite", "Masif meşe": "Solid oak", "Beton gri": "Concrete grey",
    "Kapak rengi": "Door colour", "Kaşmir": "Cashmere", "Zeytin": "Olive", "Lacivert": "Navy", "Ceviz tonu": "Walnut tone",
    "Üst dolaplar farklı renk olsun": "Different colour for wall cabinets", "Üst dolap rengi": "Wall cabinet colour", "Alt dolaplarla aynı": "Same as base cabinets",
    "Kapak modeli": "Door style", "Düz kapak": "Slab", "Çerçeveli": "Shaker", "Çizgili": "Fluted",
    "Kulp": "Handles", "Gola": "Gola", "Siyah çubuk": "Black bar", "İnox çubuk": "Steel bar", "Pirinç çubuk": "Brass bar", "Bas-aç": "Push-open",
    "Tezgâh arası": "Splashback", "Beyaz metro": "White metro", "Yeşil zellige": "Green zellige", "Tezgâhla aynı": "Same as worktop", "Boyalı cam": "Painted glass",
    "Önizlemedir; renkler ekrana göre değişir. Malzeme numunelerini showroom'da görebilir, ölçüyü keşifte netleştirebilirsin.": "This is a preview; colours vary by screen. See material samples in the showroom and confirm measurements during the site visit.",
    "WhatsApp’tan mutfak teklifi iste": "Request a kitchen quote on WhatsApp",
    "3B görünüm yüklenemedi. Seçimlerini yapıp teklif isteyebilirsin.": "The 3D view couldn't load. You can still make your choices and request a quote.",
    "Bu tarayıcıda 3B görünüm açılamıyor. Seçimlerini yapıp teklif isteyebilirsin.": "3D isn't available in this browser. You can still make your choices and request a quote."
  };
  const RULES = [
    [/^(.+) · Koleksiyon$/, m => m[1] + " · Collection"],
    [/^(.+) seçildi\. Önizleme fotoğraftaki desenin sadeleştirilmiş yorumudur\.$/, m => m[1] + " selected. The preview is a simplified take on the photo's pattern."],
    [/^ADIM (\d+) \/ (\d+)$/, m => `STEP ${m[1]} / ${m[2]}`],
    [/^(\d+)\. adım: (.+)$/, m => `Step ${m[1]}: ${D[m[2]] || m[2]}`],
    [/^Duvar ([ABC]) · (\d+) cm$/, m => `Wall ${m[1]} · ${m[2]} cm`],
    [/^Tavan · (\d+) cm$/, m => `Ceiling · ${m[1]} cm`],
    [/^Köşeden (\d+)$/, m => `From corner ${m[1]}`], [/^Yerden (\d+)$/, m => `From floor ${m[1]}`],
    [/^Genişlik (\d+)$/, m => `Width ${m[1]}`], [/^Derinlik (\d+)$/, m => `Depth ${m[1]}`], [/^En (\d+)$/, m => `Width ${m[1]}`],
    [/^Denizlik (\d+)$/, m => `Sill ${m[1]}`], [/^Tezgâh (\d+)$/, m => `Worktop ${m[1]}`],
    [/^Alt dolap$/, () => "Base cabinets"], [/^· Üst dolap$/, () => "· Wall cabinets"], [/^· Boy dolap$/, () => "· Tall units"], [/^· Tezgâh$/, () => "· Worktop"],
    [/^· (\d+) modül$/, m => `· ${m[1]} modules`],
    [/^Alt: (.+) · Üst: (.+)$/, m => `Base: ${D[m[1]] || m[1]} · Wall: ${D[m[2]] || m[2]}`],
    [/^(.+) adet toplamı$/, m => m[1] + " pcs total"]
  ];
  const tr2en = s => {
    const k = s.trim();
    if (!k) return null;
    if (Object.hasOwn(D, k)) return s.replace(k, D[k]);
    for (const [re, f] of RULES) { const m = k.match(re); if (m) return s.replace(k, f(m)); }
    // " · 3 adet toplamı" gibi bileşik notlar
    if (k.includes(" · ")) { const parts = k.split(" · "); const t = parts.map(p => D[p] ?? RULES.reduce((a, [re, f]) => a ?? (p.match(re) ? f(p.match(re)) : null), null) ?? p); if (t.join(" · ") !== k) return s.replace(k, t.join(" · ")); }
    return null;
  };
  let lang = "tr";
  try { lang = localStorage.getItem("mayt_lang") === "en" ? "en" : "tr"; } catch {}
  const ATTRS = ["aria-label", "title", "placeholder", "data-tip", "alt"];
  function translate(root) {
    if (root.nodeType === 3) { const t = tr2en(root.nodeValue); if (t !== null && t !== root.nodeValue) root.nodeValue = t; return; }
    if (root.nodeType !== 1 || root.closest?.("script,style")) return;
    for (const a of ATTRS) if (root.hasAttribute?.(a)) { const t = tr2en(root.getAttribute(a)); if (t !== null && t !== root.getAttribute(a)) root.setAttribute(a, t); }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { if (n.parentElement?.closest("script,style")) continue; const t = tr2en(n.nodeValue); if (t !== null && t !== n.nodeValue) n.nodeValue = t; }
      else for (const a of ATTRS) if (n.hasAttribute(a)) { const t = tr2en(n.getAttribute(a)); if (t !== null && t !== n.getAttribute(a)) n.setAttribute(a, t); }
    }
  }
  function start() {
    document.querySelectorAll("[data-lang-btn]").forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.langBtn === lang));
      b.addEventListener("click", () => {
        try { localStorage.setItem("mayt_lang", b.dataset.langBtn); } catch {}
        location.reload();
      });
    });
    if (lang !== "en") return;
    document.documentElement.lang = "en";
    const titles = { "Kapını Tasarla: 3B İç Kapı Tasarım Aracı | MAYT": "Design Your Door: 3D Interior Door Configurator | MAYT", "Mutfak Tasarla: 3B Mutfak Planlama ve Ölçü Rehberi | MAYT": "Design Your Kitchen: 3D Kitchen Planner and Measuring Guide | MAYT" };
    if (titles[document.title]) document.title = titles[document.title];
    // bağlama özel çeviri: data-en taşıyan öğenin son metni
    document.querySelectorAll("[data-en]").forEach(e => { const t = [...e.childNodes].reverse().find(n => n.nodeType === 3 && n.nodeValue.trim()); if (t) t.nodeValue = e.dataset.en; });
    translate(document.body);
    new MutationObserver(list => {
      for (const r of list) {
        if (r.type === "characterData") translate(r.target);
        else if (r.type === "attributes") translate(r.target);
        else r.addedNodes.forEach(translate);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
