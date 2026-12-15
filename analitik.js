/*
  MAYT analitik — VARSAYILAN OLARAK KAPALI.
  ----------------------------------------
  Ölçülen olaylar: tasarıma başlama, teklif isteme (WhatsApp), görselli teklif, link paylaşma, AR açma, katalog indirme.
  Açmak için aşağıdaki iki seçenekten BİRİNİ doldur:

  1) GoatCounter (önerilen: çerez kullanmaz, KVKK açısından sade, küçük siteler için ücretsiz)
     goatcounter.com'da hesap aç → "https://HESABIN.goatcounter.com/count" adresini goatcounter alanına yaz.
  2) Google Analytics 4: "G-XXXXXXX" ölçüm kimliğini ga4 alanına yaz.
     GA4 çerez kullanır; sitede çerez/aydınlatma metni ve onay gerekir.
*/
window.MAYT_ANALITIK = window.MAYT_ANALITIK || {
  goatcounter: "",
  ga4: ""
};

(function () {
  const cfg = window.MAYT_ANALITIK;
  const load = (src, attrs = {}) => {
    const s = document.createElement("script");
    s.async = true; s.src = src;
    for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
    document.head.append(s);
  };
  if (cfg.goatcounter) load("https://gc.zgo.at/count.js", { "data-goatcounter": cfg.goatcounter });
  if (cfg.ga4) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", cfg.ga4);
    load("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.ga4));
  }
  const sent = new Set();
  // maytOlay("kapi_teklif", {tip: "camli"}); tekil: true ise sayfa başına bir kez sayılır
  window.maytOlay = function (ad, veri = {}, tekil = false) {
    if (tekil) { if (sent.has(ad)) return; sent.add(ad); }
    if (cfg.goatcounter) {
      const send = () => window.goatcounter?.count?.({ path: ad, title: location.pathname, event: true });
      window.goatcounter?.count ? send() : setTimeout(send, 1500);
    }
    if (cfg.ga4 && window.gtag) window.gtag("event", ad, { sayfa: location.pathname, ...veri });
  };
  document.addEventListener("click", e => {
    const a = e.target.closest?.('a[href*="wa.me"]');
    if (a) window.maytOlay("whatsapp_tikla", { sayfa: location.pathname });
  });
})();
