/*
  MAYT — Kapını Tasarla fiyat tahmini tablosu
  --------------------------------------------
  Bu dosya BOŞ (null) olduğu sürece sitede fiyat kutusu GÖRÜNMEZ.
  Fiyatları girmek için: "window.MAYT_FIYAT = {" satırından "};" satırına kadar olan örnek bloğu
  bu açıklamanın dışına (en alttaki null satırının yerine) taşı ve rakamları kendi fiyatlarınla değiştir.

  Tüm tutarlar TL, BİR KAPI için (kasa ve montaj dahil mi hariç mi, "not" alanında yaz).
  kapi: kapı türüne göre [en düşük, en yüksek] fiyat. Standart ölçü (900×2100 = 1,89 m²) için.
        Daha büyük kapılarda fiyat alanla orantılı artar; daha küçükler standart fiyattan hesaplanır.
  tip: kapı tipine göre EK tutar (camlı, sürgülü, çift kanat).
  kasa: kasa modeline göre EK tutar (0 = fark yok).
  kulp: kulp rengine göre EK tutar.
  ozelRenk: RAL kodu veya özel ton seçilirse EK tutar.

window.MAYT_FIYAT = {
  standartAlan: 1.89,
  kapi: {
    lake:     [0, 0],
    panel:    [0, 0],
    pvc:      [0, 0],
    melamin:  [0, 0],
    kaplama:  [0, 0]
  },
  tip: { single: 0, glass: 0, sliding: 0, double: 0 }, // kapı tipine göre EK tutar
  kasa: { flat: 0, wide: 0, classic: 0, bombe: 0, bevel: 0, flush: 0 },
  kulp: { black: 0, chrome: 0, satin: 0, brass: 0, gold: 0, bronze: 0, graphite: 0, white: 0 },
  ozelRenk: 0,
  not: "KDV dahil, kasa ve montaj dahil. Kesin fiyat keşif ve ölçüden sonra verilir."
};
*/
window.MAYT_FIYAT = null;
