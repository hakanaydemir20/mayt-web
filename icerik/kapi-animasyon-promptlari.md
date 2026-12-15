# Kapı animasyonları: Nano Banana + Google Flow sahne ve prompt rehberi

Bu dosya GELİŞTİRİLECEKLER 5. bölümdeki "Kapı animasyonları" maddesi içindir.
**Üretim manuel yapılır** (Google Flow stüdyosunda). Çıkan videolar `videolar/` klasörüne konunca siteye yerleştirilir.

## İş akışı

1. **Nano Banana (görsel):** Her sahne için önce tek kare "başlangıç görseli" üret. Referans olarak `gorseller/` içindeki gerçek ürün fotoğrafını yükle (ör. `mercan.jpg`), modelin desenini ve rengini koruması için aşağıdaki görsel promptunu kullan.
2. **Google Flow (video):** Başlangıç görselini "Frames to video" ile yükle, video promptunu yapıştır. 8 saniye, 16:9 (site) ve 9:16 (Instagram Reels) iki sürüm al.
3. **Kontrol:** Kapının deseni, kulpu ve rengi ürün fotoğrafıyla aynı mı? Logo, yazı ya da fazladan kulp/menteşe oluşmuş mu? Bozuk kareleri yeniden üret.
4. **Teslim:** `videolar/<model>-<sahne>.mp4` adıyla kaydet (ör. `videolar/mercan-acilis.mp4`). Mümkünse 1080p, 5 MB altı.

Genel kurallar (her prompta ekle):
> photorealistic interior, natural daylight, 35mm lens, shallow depth of field, no text, no logos, no watermark, door design exactly as in the reference photo, realistic hinges and handle, slow steady camera

## Sahneler

### 1. Kapı açılışı (ürün tanıtımı)
- **Görsel (Nano Banana):** "A modern Turkish apartment hallway, the interior door from the reference photo fully closed, warm oak parquet floor, off-white walls, soft morning light from the left, eye-level front view."
- **Video (Flow):** "The camera slowly dollies in toward the closed door. A hand presses the lever handle, the door swings open smoothly into a bright living room. Soft sunlight, gentle dust particles in the light. 8 seconds."

### 2. Atölyeden eve (imalat hikâyesi)
- **Görsel:** "A clean woodworking workshop, a CNC router cutting V-groove lines into a white MDF door panel, fine dust, warm light."
- **Video:** "Close-up of the CNC bit carving the groove pattern, then a match cut to the finished lacquered door installed in a living room. Calm, crafted mood. 8 seconds."

### 3. Renk değişimi (seçenek gösterimi)
- **Görsel:** "Front view of the reference door in off-white in a minimalist hallway."
- **Video:** "Static camera. The door colour smoothly transitions from off-white to grey beige to anthracite to walnut, the pattern stays identical. 8 seconds."

### 4. Gece / gündüz
- **Görsel:** "The reference door in a living room at dusk, floor lamp on, warm ambient light."
- **Video:** "Time-lapse from daylight to evening, the floor lamp turns on, warm glow on the lacquered door surface and grooves. 8 seconds."

### 5. Mutfak (Mutfak Tasarla tanıtımı)
- **Görsel:** referans `gorseller/mutfak-2.jpg` → "The kitchen from the reference photo, same cabinets and worktop, wide angle."
- **Video:** "Slow orbit around the kitchen from left to right, under-cabinet LED lights fade on. 8 seconds."

## Siteye yerleştirme (AI yapar)
Videolar `videolar/` klasörüne konduğunda:
- Ana sayfadaki imalat animasyonunun yanına ve ilgili kategori sayfasına `<video muted loop playsinline preload="none" poster="...">` olarak eklenir (otomatik oynatma yalnızca sessiz ve ekranda görünürken).
- Her video için kapak görseli (poster) ve kısa açıklama metni hazırlanır.
