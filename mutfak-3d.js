import * as THREE from "./vendor/three/three.module.min.js";

// MAYT Mutfak Tasarla — 3B mutfak oluşturucu.
// Ölçüler metre. Duvar A arka duvardır (z = 0, x: 0 → A). Duvar B sol (x = 0), Duvar C sağ (x = A).
// Sayfa durumu window.MUTFAK'tan okunur; "mutfak:change" olayında sahne yeniden kurulur.

const host = document.getElementById("k-stage");
const mobile = matchMedia("(pointer: coarse)").matches || innerWidth < 780;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false, powerPreference: "high-performance" });
} catch {
  host.textContent = "Bu tarayıcıda 3B görünüm açılamıyor. Seçimlerini yapıp teklif isteyebilirsin.";
  host.classList.add("webgl-message");
}
if (renderer) init();

function init() {
  host.classList.add("gl-ok");
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  host.replaceChildren(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#2a2420");
  const camera = new THREE.PerspectiveCamera(48, 1, .05, 60);

  /* ---------- Ortam (yumuşak yansımalar) ---------- */
  {
    const env = new THREE.Scene();
    const basic = c => new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide });
    env.add(new THREE.Mesh(new THREE.BoxGeometry(12, 6, 12), [basic("#6f655b"), basic("#6f655b"), basic("#e2dcd2"), basic("#5a4a3e"), basic("#8a8076"), basic("#8a8076")]));
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 7.6, 7) }));
    panel.position.set(0, 2.4, -5.9);
    env.add(panel);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, .04).texture;
    scene.environmentIntensity = .7;
    pm.dispose();
  }

  /* ---------- Yardımcılar ---------- */
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), mobile ? 4 : 8);
  function noise2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
  function smooth(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = noise2(xi, yi), b = noise2(xi + 1, yi), c = noise2(xi, yi + 1), d = noise2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(canvas, srgb = true, rx = 1, ry = 1) {
    const t = new THREE.CanvasTexture(canvas);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    return t;
  }
  function canvas(w, h, draw) {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    draw(c.getContext("2d"), w, h);
    return c;
  }
  // Yüzey dokuları (tezgâh, tezgâh arası, zemin)
  function marble(base, vein, seed, gold) {
    return canvas(1024, 512, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      const img = g.getImageData(0, 0, w, h), d = img.data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const n = smooth(x / 90 + seed, y / 90) * .6 + smooth(x / 30, y / 30 + seed) * .4;
        const t = Math.abs(Math.sin((x / w * 3 + y / h * 1.2 + n * 2.4) * Math.PI));
        const v = Math.pow(1 - t, 26);
        const i = (y * w + x) * 4;
        const vc = gold ? [176, 146, 98] : vein;
        for (let k = 0; k < 3; k++) d[i + k] = d[i + k] * (1 - v * .75) + vc[k] * v * .75 + (noise2(x, y + seed) - .5) * 6;
      }
      g.putImageData(img, 0, 0);
    });
  }
  function speckle(base, spots) {
    return canvas(512, 512, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        g.fillStyle = spots[i % spots.length];
        const r = noise2(i, 3) * 2.2 + .4;
        g.fillRect(noise2(i, 1) * w, noise2(i, 2) * h, r, r);
      }
    });
  }
  function wood(base, dark, seed) {
    return canvas(512, 1024, (g, w, h) => {
      const img = g.createImageData(w, h), d = img.data;
      const b = new THREE.Color(base), k = new THREE.Color(dark);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const n = smooth(x / 14 + seed, y / 260) * 1.6 + smooth(x / 4, y / 60) * .3;
        const ring = (Math.sin(n * 9 + x / 22) + 1) / 2;
        const t = Math.pow(ring, 3) * .7 + noise2(x, y) * .06;
        const i = (y * w + x) * 4;
        d[i] = (b.r + (k.r - b.r) * t) * 255; d[i + 1] = (b.g + (k.g - b.g) * t) * 255; d[i + 2] = (b.b + (k.b - b.b) * t) * 255; d[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    });
  }
  function tiles(cols, rows, base, grout, vary, offset) {
    return canvas(512, 512, (g, w, h) => {
      g.fillStyle = grout; g.fillRect(0, 0, w, h);
      const tw = w / cols, th = h / rows;
      for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
        const ox = offset && r % 2 ? tw / 2 : 0;
        const col = new THREE.Color(base).offsetHSL(0, 0, (noise2(c * 7.3, r * 3.1) - .5) * vary);
        g.fillStyle = "#" + col.getHexString();
        g.fillRect(c * tw + ox + 2, r * th + 2, tw - 4, th - 4);
        if (vary > .1) { // el yapımı (zellige) parlama farkı
          g.fillStyle = `rgba(255,255,255,${noise2(c, r) * .12})`;
          g.fillRect(c * tw + ox + 2, r * th + 2, (tw - 4) * .6, (th - 4) * .5);
        }
      }
    });
  }

  /* ---------- Seçenek tabloları (sayfadaki kimliklerle aynı) ---------- */
  const COUNTERS = {
    beyaz:     { name: "Beyaz mermer görünüm", map: () => marble("#eeece8", [150, 150, 152], 1), rough: .18, clear: .6 },
    calacatta: { name: "Calacatta (altın damar)", map: () => marble("#f2efe8", [0, 0, 0], 4, true), rough: .16, clear: .7 },
    granit:    { name: "Siyah granit", map: () => speckle("#1b1b1c", ["#3a3a3c", "#6a6a6e", "#0b0b0b", "#4b4640"]), rough: .22, clear: .6 },
    mese:      { name: "Masif meşe", map: () => wood("#c9a274", "#9c7550", 2), rough: .5, clear: .2 },
    beton:     { name: "Beton gri", map: () => speckle("#9b9893", ["#8d8a85", "#a9a6a0", "#85827c"]), rough: .7, clear: 0 }
  };
  const SPLASH = {
    metro:   { name: "Beyaz metro fayans", map: () => tiles(4, 8, "#f1efea", "#cfcac2", .03, true), rx: 3.3, ry: 1.2, rough: .15 },
    zellige: { name: "Yeşil zellige", map: () => tiles(6, 6, "#5f8a73", "#d7d1c6", .22, false), rx: 4, ry: 1.1, rough: .2 },
    mermer:  { name: "Tezgâhla aynı", map: null, rough: .2 },
    cam:     { name: "Boyalı cam", map: null, color: "#d8d2c6", rough: .04 }
  };
  const HANDLES = {
    gola:   { name: "Gola (kulpsuz profil)" },
    siyah:  { name: "Çubuk kulp · mat siyah", color: "#1c1c1c", metal: .3, rough: .5 },
    inox:   { name: "Çubuk kulp · inox", color: "#c9ccce", metal: 1, rough: .3 },
    pirinc: { name: "Çubuk kulp · pirinç", color: "#d7b77a", metal: 1, rough: .28 },
    push:   { name: "Bas-aç (kulpsuz)" }
  };

  /* ---------- Malzemeler ---------- */
  const doorMat = new THREE.MeshPhysicalMaterial({ color: "#eeeae2", roughness: .42, clearcoat: .35, clearcoatRoughness: .3 });
  const door2Mat = doorMat.clone();             // üst dolaplar (iki renkli temalar)
  const carcass = new THREE.MeshStandardMaterial({ color: "#efebe4", roughness: .6 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: "#2a2826", roughness: .6 });
  const counterMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: .2, clearcoat: .6 });
  const counterEdge = counterMat;
  const splashMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: .2, clearcoat: .4 });
  const handleMat = new THREE.MeshStandardMaterial({ color: "#1c1c1c", roughness: .5, metalness: .3 });
  const golaMat = new THREE.MeshStandardMaterial({ color: "#7d7f80", roughness: .35, metalness: 1 });
  const steel = new THREE.MeshStandardMaterial({ color: "#cfd2d4", roughness: .28, metalness: 1 });
  const blackGlass = new THREE.MeshPhysicalMaterial({ color: "#0e0e0f", roughness: .08, clearcoat: 1 });
  const fridgeMat = new THREE.MeshPhysicalMaterial({ color: "#d9dbdc", roughness: .25, metalness: .7, clearcoat: .4 });
  const wallMat = new THREE.MeshStandardMaterial({ color: "#e4ddd2", roughness: .9 });
  const ceilMat = new THREE.MeshStandardMaterial({ color: "#f4f1eb", roughness: .95 });
  // Parke: tahta şeritler, kaydırmalı derzler
  const parquet = canvas(1024, 1024, (g, w, h) => {
    const src = wood("#b3946f", "#9a7a58", 7);
    g.fillStyle = "#a88a66"; g.fillRect(0, 0, w, h);
    const n = 8, pw = w / n;
    for (let i = 0; i < n; i++) {
      const off = noise2(i, 9) * h;
      for (let k = -2; k < 3; k++) {
        const y = off + k * h * .5;
        const tone = .9 + noise2(i, k + 4) * .2;
        g.filter = `brightness(${tone})`;
        g.drawImage(src, (i * 61) % 400, 0, 80, 1024, i * pw, y, pw, h * .5);
      }
    }
    g.filter = "none";
    g.strokeStyle = "#5b4633"; g.lineWidth = 2;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * pw, 0); g.lineTo(i * pw, h); g.stroke(); }
    for (let i = 0; i < n; i++) for (let k = -1; k < 3; k++) { const y = noise2(i, 9) * h + k * h * .5; g.beginPath(); g.moveTo(i * pw, y); g.lineTo(i * pw + pw, y); g.stroke(); }
  });
  const floorMat = new THREE.MeshStandardMaterial({ map: tex(parquet, true, 1, 1), roughness: .55 });
  const sky = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.1) });
  const frameMat = new THREE.MeshStandardMaterial({ color: "#f3f1ec", roughness: .4 });
  const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0) });
  // Kapak yüzü: düz / çerçeveli (shaker) / dikey çizgili (fluted) — çizgili model normal haritasıyla
  const fluteNormal = tex(canvas(64, 8, (g, w, h) => {
    const img = g.createImageData(w, h), d = img.data;
    for (let x = 0; x < w; x++) {
      const t = (x / w) * Math.PI * 2, nx = Math.sin(t) * .8;
      for (let y = 0; y < h; y++) { const i = (y * w + x) * 4; d[i] = (nx * .5 + .5) * 255; d[i + 1] = 128; d[i + 2] = 230; d[i + 3] = 255; }
    }
    g.putImageData(img, 0, 0);
  }), false);

  /* ---------- Sahne grupları ---------- */
  const roomG = new THREE.Group(), kitchenG = new THREE.Group();
  scene.add(roomG, kitchenG);
  function clear(g) {
    g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    g.clear();
  }
  function box(parent, mat, x, y, z, w, h, d, shadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = shadow;
    parent.add(m);
    return m;
  }
  function plane(parent, mat, w, h, x, y, z, ry = 0, rx = 0) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0, "YXZ");
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  /* ---------- Işıklar ---------- */
  const hemi = new THREE.HemisphereLight("#f6efe6", "#6d5a48", .5);
  const sun = new THREE.DirectionalLight("#fff1dd", 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  const fill = new THREE.PointLight("#ffe6c8", 6, 12, 1.6);
  scene.add(hemi, sun, sun.target, fill);
  const nightLights = new THREE.Group();
  scene.add(nightLights);

  /* ---------- Yerleşim (modül planı) ---------- */
  const DEPTH = .6, BASE_H = .86, TOP = .04, UP_Y = 1.45, UP_H = .72, UP_D = .35, TALL_H = 2.14;
  const WIDTHS = [.6, .45, .4, .3];
  // Boşluğu standart modüllerle doldur (artan < 30 cm → dolgu)
  function fillGap(a, b) {
    const out = [];
    let x = a;
    while (b - x >= .299) {
      const w = WIDTHS.find(w => b - x - w >= -1e-6 && (b - x - w < 1e-6 || b - x - w >= .299)) || WIDTHS.find(w => b - x - w >= -1e-6);
      if (!w) break;
      out.push({ x0: x, x1: x + w, kind: out.length % 3 === 1 ? "drawer" : "door" });
      x += w;
    }
    if (b - x > .005) out.push({ x0: x, x1: b, kind: "filler" });
    return out;
  }
  // Bir sıra (run): uzunluk L, sabit öğeler [{x0,x1,kind}], kalanlar modülle dolar
  function layoutRun(L, fixed) {
    fixed = fixed.filter(f => f.x1 > f.x0).sort((a, b) => a.x0 - b.x0);
    const out = [];
    let x = 0;
    for (const f of fixed) { out.push(...fillGap(x, f.x0)); out.push(f); x = f.x1; }
    out.push(...fillGap(x, L));
    return out;
  }
  const snap = v => Math.round(v * 20) / 20; // 5 cm
  function largestGap(L, fixed, need) {
    const fx = fixed.slice().sort((a, b) => a.x0 - b.x0);
    let best = null, x = 0;
    for (const f of [...fx, { x0: L, x1: L }]) {
      if (f.x0 - x >= need && (!best || f.x0 - x > best[1] - best[0])) best = [x, f.x0];
      x = Math.max(x, f.x1);
    }
    return best;
  }

  function plan(s) {
    const A = s.a, B = s.shape === "L" || s.shape === "U" ? s.b : 0, C = s.shape === "U" ? s.c : 0;
    const runs = [];
    // Duvar A
    const fixedA = [];
    if (B) fixedA.push({ x0: 0, x1: .9, kind: "corner" });
    if (C) fixedA.push({ x0: A - .9, x1: A, kind: "corner" });
    if (s.fridge && !C) fixedA.push({ x0: A - .6, x1: A, kind: "fridge" });
    // Evye pencerenin ortasına (pencere yoksa A'nın ~1/3'üne)
    const winC = s.window ? s.winX + s.winW / 2 : A * .38;
    let sx = snap(Math.min(Math.max(winC - .4, (B ? .9 : 0)), A - .8 - (s.fridge && !C ? .6 : 0) - (C ? .9 : 0)));
    const sink = { x0: sx, x1: sx + .8, kind: "sink" };
    fixedA.push(sink);
    // Bulaşık makinesi evyenin yanına
    const dwR = { x0: sink.x1, x1: sink.x1 + .6, kind: "dishwasher" }, dwL = { x0: sink.x0 - .6, x1: sink.x0, kind: "dishwasher" };
    const free = r => r.x0 >= 0 && r.x1 <= A && !fixedA.some(f => f.x0 < r.x1 - 1e-6 && f.x1 > r.x0 + 1e-6);
    if (s.dishwasher) { if (free(dwR)) fixedA.push(dwR); else if (free(dwL)) fixedA.push(dwL); }
    // Ocak: L/U'da yan duvara, ada varsa adaya; yoksa A'daki en geniş boşluğa
    const cookOn = s.shape === "ada" ? "island" : B ? "B" : "A";
    if (cookOn === "A") {
      const gap = largestGap(A, fixedA, .6);
      if (gap) { const c = snap((gap[0] + gap[1]) / 2 - .3); fixedA.push({ x0: c, x1: c + .6, kind: "cooktop" }); }
    }
    runs.push({ wall: "A", L: A, items: layoutRun(A, fixedA) });
    if (B) {
      const L = B - DEPTH, fixedB = [];
      if (cookOn === "B") { const c = snap(Math.max(.3, L / 2 - .3)); if (c + .6 <= L) fixedB.push({ x0: c, x1: c + .6, kind: "cooktop" }); }
      runs.push({ wall: "B", L, items: layoutRun(L, fixedB) });
    }
    if (C) {
      const L = C - DEPTH, fixedC = [];
      if (s.fridge && L >= .6) fixedC.push({ x0: L - .6, x1: L, kind: "fridge" });
      runs.push({ wall: "C", L, items: layoutRun(L, fixedC) });
    }
    if (s.shape === "ada") {
      const L = s.island, fixedI = [];
      const c = snap(L / 2 - .3);
      if (L >= .9) fixedI.push({ x0: c, x1: c + .6, kind: "cooktop" });
      runs.push({ wall: "I", L, items: layoutRun(L, fixedI) });
    }
    return runs;
  }
  // Sıra uzunluk ekseni → dünya: her duvar için başlangıç, yön ve dışa normal
  function frameOf(wall, s) {
    const islandZ = DEPTH + 1.1 + .45;
    if (wall === "A") return { o: new THREE.Vector3(0, 0, 0), u: new THREE.Vector3(1, 0, 0), n: new THREE.Vector3(0, 0, 1) };
    if (wall === "B") return { o: new THREE.Vector3(0, 0, s.b), u: new THREE.Vector3(0, 0, -1), n: new THREE.Vector3(1, 0, 0) };
    if (wall === "C") return { o: new THREE.Vector3(s.a, 0, DEPTH), u: new THREE.Vector3(0, 0, 1), n: new THREE.Vector3(-1, 0, 0) };
    // Ada: mutfağa bakan yüz -z (duvar A'ya dönük)
    return { o: new THREE.Vector3(s.a / 2 + s.island / 2, 0, islandZ - .45), u: new THREE.Vector3(-1, 0, 0), n: new THREE.Vector3(0, 0, -1), island: true };
  }
  // B sırası duvarın köşesinden değil, A tezgâhının bittiği yerden başlar
  function runOrigin(run, s) {
    const f = frameOf(run.wall, s);
    if (run.wall === "B") f.o.set(0, 0, s.b); // z: B → DEPTH yönünde
    return f;
  }

  /* ---------- Kurulum ---------- */
  let state = null, stats = null;
  function build() {
    const s = state;
    clear(roomG); clear(kitchenG); clear(nightLights);
    const A = s.a, H = s.h;
    const depthZ = Math.max(s.shape === "L" || s.shape === "U" ? s.b : 0, s.shape === "U" ? s.c : 0, s.shape === "ada" ? DEPTH + 1.1 + .9 + 1.2 : 0, 3.2);
    const RX0 = -.0, RX1 = A, RZ = depthZ + 1.2;
    // Zemin + tavan
    plane(roomG, floorMat, A + 6, RZ + 4, A / 2, 0, RZ / 2, 0, -Math.PI / 2);
    floorMat.map.repeat.set((A + 6) / 1.4, (RZ + 4) / 2.8);
    plane(roomG, ceilMat, A + 6, RZ + 4, A / 2, H, RZ / 2, 0, Math.PI / 2);
    // Duvar A (pencere boşluklu)
    const sill = 1.05, wtop = Math.min(H - .25, 2.25);
    if (s.window) {
      const w0 = s.winX, w1 = s.winX + s.winW;
      const seg = (x0, x1, y0, y1) => { if (x1 - x0 > .001 && y1 - y0 > .001) plane(roomG, wallMat, x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2, 0); };
      seg(-3, w0, 0, H); seg(w1, A + 3, 0, H); seg(w0, w1, 0, sill); seg(w0, w1, wtop, H);
      plane(roomG, sky, s.winW, wtop - sill, (w0 + w1) / 2, (sill + wtop) / 2, -.12);
      // Pencere iç yüzleri + doğrama
      plane(roomG, wallMat, s.winW, .12, (w0 + w1) / 2, sill, -.06, 0, -Math.PI / 2);
      plane(roomG, wallMat, s.winW, .12, (w0 + w1) / 2, wtop, -.06, 0, Math.PI / 2);
      plane(roomG, wallMat, .12, wtop - sill, w0, (sill + wtop) / 2, -.06, Math.PI / 2);
      plane(roomG, wallMat, .12, wtop - sill, w1, (sill + wtop) / 2, -.06, -Math.PI / 2);
      const fz = -.09;
      for (const [x, y, w, h] of [[(w0 + w1) / 2, sill + .025, s.winW, .05], [(w0 + w1) / 2, wtop - .025, s.winW, .05], [w0 + .025, (sill + wtop) / 2, .05, wtop - sill], [w1 - .025, (sill + wtop) / 2, .05, wtop - sill], [(w0 + w1) / 2, (sill + wtop) / 2, .04, wtop - sill]])
        box(roomG, frameMat, x, y, fz, w, h, .05, false);
      box(roomG, counterMat, (w0 + w1) / 2, sill - .01, .01, s.winW + .06, .03, .04);
    } else plane(roomG, wallMat, A + 6, H, A / 2, H / 2, 0);
    // Yan duvarlar (B ve C her zaman var; L/U'da dolaplı)
    plane(roomG, wallMat, RZ + 4, H, -0, H / 2, RZ / 2 - .0, Math.PI / 2);
    plane(roomG, wallMat, RZ + 4, H, A, H / 2, RZ / 2, -Math.PI / 2);
    // Işıklar
    sun.position.set(s.window ? s.winX + s.winW / 2 + .8 : A / 2, 3.2, -2.5);
    sun.target.position.set(A / 2, 0, 1.6);
    Object.assign(sun.shadow.camera, { left: -A, right: A, top: 4, bottom: -2, near: .5, far: 12 });
    sun.shadow.camera.updateProjectionMatrix();
    fill.position.set(A / 2, H - .3, depthZ * .6 + .4);

    // Malzeme uygulaması
    const th = s.theme;
    doorMat.color.set(s.door);
    door2Mat.color.set(s.upperDoor || s.door);
    for (const m of [doorMat, door2Mat]) {
      const fl = s.front === "fluted";
      m.normalMap = fl ? fluteNormal : null;
      m.normalScale.set(.7, .7);
      m.needsUpdate = true;
    }
    const cDef = COUNTERS[s.counter] || COUNTERS.beyaz;
    if (counterMat.userData.key !== s.counter) {
      counterMat.map?.dispose();
      counterMat.map = tex(cDef.map());
      counterMat.userData.key = s.counter;
    }
    Object.assign(counterMat, { roughness: cDef.rough, clearcoat: cDef.clear });
    counterMat.needsUpdate = true;
    const sp = SPLASH[s.splash] || SPLASH.metro;
    if (splashMat.userData.key !== s.splash + s.counter) {
      splashMat.map?.dispose();
      splashMat.map = sp.map ? tex(sp.map(), true, sp.rx, sp.ry) : s.splash === "mermer" ? counterMat.map : null;
      splashMat.color.set(sp.color || "#ffffff");
      splashMat.roughness = sp.rough;
      splashMat.clearcoat = s.splash === "cam" ? 1 : .4;
      splashMat.userData.key = s.splash + s.counter;
      splashMat.needsUpdate = true;
    }
    const hd = HANDLES[s.handle] || HANDLES.gola;
    if (hd.color) { handleMat.color.set(hd.color); handleMat.metalness = hd.metal; handleMat.roughness = hd.rough; }
    wallMat.color.set(s.wall);

    // Dolaplar
    const runs = plan(s);
    stats = { base: 0, upper: 0, tall: 0, counter: 0, modules: 0 };
    for (const run of runs) buildRun(run, s);
    applyNight();
    request();
    window.dispatchEvent(new CustomEvent("mutfak:stats", { detail: stats }));
  }

  // UV'yi metre ölçeğine çevir (fluted ve damar dokuları kapak boyutundan bağımsız)
  function scaledBox(w, h, d, su = 1, sv = 1) {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      const ax = Math.abs(n.getX(i)) > .5 ? "x" : Math.abs(n.getY(i)) > .5 ? "y" : "z";
      const uw = ax === "x" ? d : w, vh = ax === "y" ? d : h;
      uv.setXY(i, uv.getX(i) * uw * su, uv.getY(i) * vh * sv);
    }
    return g;
  }
  function front(parent, mat, w, h, x, y, z, s, opts = {}) {
    // Kapak: ön yüzü +z yönüne bakar (yerel)
    const gap = .003, t = .019;
    const fw = w - gap * 2, fh = h - gap * 2;
    const flute = s.front === "fluted";
    const m = new THREE.Mesh(flute ? scaledBox(fw, fh, t, 1 / .03, 1) : new THREE.BoxGeometry(fw, fh, t), mat);
    m.position.set(x, y, z + t / 2);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    if (s.front === "shaker" && fw > .2 && fh > .12) {
      const r = Math.min(.065, fw * .14);
      for (const [px, py, pw, ph] of [[0, fh / 2 - r / 2, fw, r], [0, -fh / 2 + r / 2, fw, r], [-fw / 2 + r / 2, 0, r, fh - 2 * r], [fw / 2 - r / 2, 0, r, fh - 2 * r]])
        box(parent, mat, x + px, y + py, z + t + .004, pw, ph, .008);
    }
    // Kulp
    const hk = s.handle;
    if (hk === "siyah" || hk === "inox" || hk === "pirinc") {
      const vertical = opts.vertical;
      const len = vertical ? Math.min(.32, fh * .4) : Math.min(.3, fw * .6);
      const hx = vertical ? x + (opts.hingeLeft ? fw / 2 - .05 : -fw / 2 + .05) : x;
      const hy = vertical ? (opts.upper ? y - fh / 2 + len / 2 + .05 : y + fh / 2 - len / 2 - .05) : y + fh / 2 - .04;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, len, 14), handleMat);
      bar.position.set(hx, hy, z + t + .03);
      if (!vertical) bar.rotation.z = Math.PI / 2;
      bar.castShadow = true;
      parent.add(bar);
      for (const k of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .03, 10), handleMat);
        leg.rotation.x = Math.PI / 2;
        leg.position.set(vertical ? hx : hx + k * (len / 2 - .01), vertical ? hy + k * (len / 2 - .01) : hy, z + t + .015);
        parent.add(leg);
      }
    }
    return m;
  }

  function buildRun(run, s) {
    const f = runOrigin(run, s);
    const g = new THREE.Group();
    // yerel: x = sıra boyunca, z = duvardan dışarı (+z = mutfağa bakan yüz)
    const basis = new THREE.Matrix4().makeBasis(f.u, new THREE.Vector3(0, 1, 0), f.n);
    g.quaternion.setFromRotationMatrix(basis);
    g.position.copy(f.o);
    kitchenG.add(g);
    const island = run.wall === "I";
    const z0 = island ? -.9 : 0; // ada: arka yüz
    const gola = s.handle === "gola";
    const winA = run.wall === "A" && s.window ? [s.winX, s.winX + s.winW] : null;
    // Tezgâh (sıra boyu), köşede B/C sırası A'ya kadar uzanır
    const cL = run.L;
    // Tezgâh boy dolapların (buzdolabı) bulunduğu yerde kesilir
    const talls = run.items.filter(i => i.kind === "fridge");
    const ranges = [];
    let ra = 0;
    for (const t of talls) { ranges.push([ra, t.x0]); ra = t.x1; }
    ranges.push([ra, cL]);
    for (const [a, b] of ranges) {
      if (b - a < .05) continue;
      const ctop = new THREE.Mesh(scaledBox(b - a + (island ? .02 : 0), TOP, (island ? .9 : DEPTH) + .02, 1 / 1.6, 1 / .8), counterMat);
      ctop.position.set((a + b) / 2, BASE_H + TOP / 2, z0 + (island ? .45 : DEPTH / 2) + .01);
      ctop.castShadow = ctop.receiveShadow = true;
      g.add(ctop);
      stats.counter += b - a;
    }
    // Süpürgelik (baza)
    box(g, plinthMat, cL / 2, .05, z0 + (island ? .05 : 0) + (island ? .8 : DEPTH - .06) / 2 + (island ? 0 : 0), cL, .1, island ? .8 : DEPTH - .06);
    // Tezgâh arası (duvar sıralarında)
    if (!island) {
      const y0 = BASE_H + TOP, y1 = UP_Y;
      const cEnd = talls.length ? talls[0].x0 : cL; // boy dolabın arkasına fayans gerekmez
      const segs = (winA ? [[0, winA[0]], [winA[0], winA[1], 1.05], [winA[1], cL]] : [[0, cL]])
        .map(([a, b, t]) => [a, Math.min(b, cEnd), t]);
      for (const [a, b, top] of segs) {
        const yt = Math.min(top ?? y1, y1);
        if (b - a > .01 && yt - y0 > .01) {
          const sp = new THREE.Mesh(scaledBox(b - a, yt - y0, .008, 1, 1), splashMat);
          sp.position.set((a + b) / 2, (y0 + yt) / 2, .004);
          sp.receiveShadow = true;
          g.add(sp);
        }
      }
    }
    for (const it of run.items) {
      const w = it.x1 - it.x0, cx = (it.x0 + it.x1) / 2;
      stats.modules++;
      if (it.kind === "fridge") {
        stats.tall += w;
        box(g, carcass, cx, TALL_H / 2, DEPTH / 2, w, TALL_H, DEPTH);
        front(g, doorMat, w, 1.32, cx, .1 + 1.32 / 2, DEPTH, s, { vertical: true, hingeLeft: true });
        front(g, doorMat, w, TALL_H - .1 - 1.32, cx, .1 + 1.32 + (TALL_H - .1 - 1.32) / 2, DEPTH, s, { vertical: true, hingeLeft: true, upper: true });
        continue;
      }
      stats.base += w;
      const bodyD = island ? .9 : DEPTH;
      box(g, carcass, cx, .1 + (BASE_H - .1) / 2, z0 + bodyD / 2 - .01, w, BASE_H - .1, bodyD - .04);
      const fz = island ? 0 : DEPTH - .02;
      const fh = BASE_H - .1 - (gola ? .03 : 0);
      const fy = .1 + fh / 2;
      if (gola) box(g, golaMat, cx, BASE_H - .015, fz - .01, w, .03, .02, false);
      if (it.kind === "drawer") {
        const hs = [.18, (fh - .18) / 2, (fh - .18) / 2];
        let y = .1;
        for (const h of hs) { front(g, doorMat, w, h, cx, y + h / 2, fz, s); y += h; }
      } else if (it.kind === "dishwasher") {
        front(g, doorMat, w, fh, cx, fy, fz, s);
      } else if (it.kind === "cooktop") {
        // Ankastre fırın + ocak
        const oh = .6, ytop = .1 + fh;
        box(g, blackGlass, cx, ytop - oh / 2, fz + .01, w - .01, oh - .01, .02);
        box(g, steel, cx, ytop - .05, fz + .025, w - .06, .012, .012);
        front(g, doorMat, w, fh - oh, cx, .1 + (fh - oh) / 2, fz, s);
        box(g, blackGlass, cx, BASE_H + TOP + .003, z0 + (island ? .45 : DEPTH / 2), .58, .006, .51, false);
        for (const [dx, dz, r] of [[-.14, -.1, .09], [.14, -.1, .07], [-.14, .12, .07], [.14, .12, .09]]) {
          const ring = new THREE.Mesh(new THREE.RingGeometry(r * .92, r, 40), new THREE.MeshBasicMaterial({ color: "#3b3b3d" }));
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(cx + dx, BASE_H + TOP + .0065, z0 + (island ? .45 : DEPTH / 2) + dz * (island ? -1 : 1));
          g.add(ring);
        }
      } else if (it.kind === "sink") {
        for (const k of [-1, 1]) front(g, doorMat, w / 2, fh, cx + k * w / 4, fy, fz, s, { vertical: true, hingeLeft: k > 0 });
        // Evye çanağı + batarya
        const sz = z0 + DEPTH / 2 + .02;
        box(g, steel, cx, BASE_H + TOP - .09, sz, .6, .005, .4, false);
        for (const [dx, dz, ww, dd] of [[0, -.2, .6, .006], [0, .2, .6, .006], [-.3, 0, .006, .4], [.3, 0, .006, .4]])
          box(g, steel, cx + dx, BASE_H + TOP - .045, sz + dz, ww, .09, dd, false);
        const tap = new THREE.Mesh(new THREE.TorusGeometry(.12, .011, 12, 32, Math.PI), steel);
        tap.position.set(cx, BASE_H + TOP + .2, z0 + .12);
        tap.rotation.y = Math.PI / 2;
        g.add(tap);
        box(g, steel, cx, BASE_H + TOP + .04, z0 + .07, .05, .08, .05);
      } else if (it.kind === "corner" || it.kind === "filler") {
        front(g, doorMat, w, fh, cx, fy, fz, s, { vertical: true });
      } else {
        const two = w > .5;
        if (two) for (const k of [-1, 1]) front(g, doorMat, w / 2, fh, cx + k * w / 4, fy, fz, s, { vertical: true, hingeLeft: k > 0 });
        else front(g, doorMat, w, fh, cx, fy, fz, s, { vertical: true, hingeLeft: it.x0 > cL / 2 });
      }
      // Üst dolap / davlumbaz (duvar sıralarında, pencere üstünde yok)
      if (!island && !(winA && it.x1 > winA[0] + .01 && it.x0 < winA[1] - .01)) {
        if (it.kind === "cooktop") {
          // Davlumbaz: baca + kutu
          box(g, steel, cx, UP_Y + .05, .26, .6, .06, .5);
          box(g, steel, cx, (UP_Y + .08 + s.h) / 2, .14, .26, s.h - UP_Y - .08, .24);
        } else if (it.kind !== "fridge") {
          stats.upper += w;
          box(g, carcass, cx, UP_Y + UP_H / 2, UP_D / 2, w, UP_H, UP_D - .02);
          const two = w > .5 && it.kind !== "corner";
          if (two) for (const k of [-1, 1]) front(g, door2Mat, w / 2, UP_H, cx + k * w / 4, UP_Y + UP_H / 2, UP_D - .02, s, { vertical: true, hingeLeft: k > 0, upper: true });
          else front(g, door2Mat, w, UP_H, cx, UP_Y + UP_H / 2, UP_D - .02, s, { vertical: true, upper: true, hingeLeft: it.x0 > cL / 2 });
          // Dolap altı LED (gece)
          const led = box(g, ledMat, cx, UP_Y - .004, UP_D - .06, w - .04, .006, .012, false);
          led.userData.led = true;
        }
      }
    }
    // Ada tabure (2 adet) mutfağın dışına bakan tarafta
    if (island) {
      const seat = new THREE.MeshStandardMaterial({ color: "#6e5440", roughness: .6 });
      for (const k of [-1, 1]) {
        const sx = cL / 2 + k * Math.min(.45, cL / 4);
        const st = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .05, 28), seat);
        st.position.set(sx, .65, -1.25); st.castShadow = true; g.add(st);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .64, 10), plinthMat);
        leg.position.set(sx, .32, -1.25); g.add(leg);
      }
      // Tezgâh taşması (oturma tarafı)
      const over = new THREE.Mesh(scaledBox(cL, TOP, .3, 1 / 1.6, 1 / .8), counterMat);
      over.position.set(cL / 2, BASE_H + TOP / 2, -1.05);
      over.castShadow = over.receiveShadow = true;
      g.add(over);
      // Ada üstü sarkıt lambalar
      for (const k of [-1, 1]) {
        const lx = cL / 2 + k * cL / 4;
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, s.h - 1.75), plinthMat);
        cord.position.set(lx, (s.h + 1.75) / 2 + .1, -.45); g.add(cord);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(.14, .2, 32, 1, true), new THREE.MeshStandardMaterial({ color: "#222", roughness: .5, side: THREE.DoubleSide }));
        shade.position.set(lx, 1.75, -.45); g.add(shade);
        const p = new THREE.PointLight("#ffc98c", 0, 4, 1.8);
        p.position.set(lx, 1.68, -.45); p.userData.pendant = true; g.add(p);
      }
    }
  }

  /* ---------- Gece / gündüz ---------- */
  function applyNight() {
    const n = state?.night ? 1 : 0;
    hemi.intensity = n ? .08 : .55;
    sun.intensity = n ? 0 : 2.4;
    fill.intensity = n ? 2.5 : 5;
    sky.color.setRGB(n ? .03 : 2.2, n ? .04 : 2.2, n ? .09 : 2.1);
    scene.environmentIntensity = n ? .18 : .7;
    renderer.toneMappingExposure = n ? 1.25 : 1;
    ledMat.color.setRGB(n ? 6 : .9, n ? 4.6 : .9, n ? 2.8 : .88);
    clear(nightLights);
    if (n) {
      // dolap altı LED'ler: her sırada birkaç sıcak nokta ışık
      const leds = [];
      kitchenG.traverse(o => {
        if (o.userData.led) leds.push(o);
        if (o.userData.pendant) o.intensity = 3;
      });
      // en fazla 6 ışık: LED'ler eşit aralıklı seçilir (performans)
      const step = Math.max(1, Math.ceil(leds.length / 6));
      leds.filter((_, i) => i % step === 0).forEach(o => {
        const p = new THREE.PointLight("#ffcf94", 1.6 * Math.min(step, 2), 1.6, 2);
        o.getWorldPosition(p.position); p.position.y -= .05;
        nightLights.add(p);
      });
    } else kitchenG.traverse(o => { if (o.userData.pendant) o.intensity = 0; });
  }

  /* ---------- Kamera (sürükle: döndür, tekerlek/iki parmak: yakınlaştır) ---------- */
  const view = { yaw: -.35, pitch: .32, dist: 1 };
  let drag, pinch;
  const touches = new Map();
  host.style.touchAction = "none";
  host.addEventListener("pointerdown", e => {
    host.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), dist: view.dist }; drag = null; }
    else drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch };
  });
  host.addEventListener("pointermove", e => {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && touches.size === 2) { const [a, b] = [...touches.values()]; view.dist = Math.min(2, Math.max(.45, pinch.dist * pinch.d / Math.hypot(a[0] - b[0], a[1] - b[1]))); request(); return; }
    if (!drag) return;
    view.yaw = Math.max(-1.25, Math.min(1.25, drag.yaw + (e.clientX - drag.x) * .006));
    view.pitch = Math.max(.02, Math.min(1.35, drag.pitch + (e.clientY - drag.y) * .005));
    request();
  });
  const up = e => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; if (!touches.size) drag = null; };
  host.addEventListener("pointerup", up); host.addEventListener("pointercancel", up);
  host.addEventListener("wheel", e => { e.preventDefault(); view.dist = Math.min(2, Math.max(.45, view.dist * Math.exp(e.deltaY * .001))); request(); }, { passive: false });
  window.addEventListener("mutfak:view", e => {
    const v = { front: [0, .18, .95], corner: [-.65, .4, 1], top: [0, 1.3, 1.15] }[e.detail];
    if (v) { [view.yaw, view.pitch, view.dist] = v; request(); }
  });

  let frame = 0;
  function request() { if (!frame) frame = requestAnimationFrame(draw); }
  function draw() {
    frame = 0;
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const s = state;
    const depth = s.shape === "ada" ? 2.9 : Math.max(s.shape !== "duz" ? s.b : 0, s.shape === "U" ? s.c : 0, 2);
    const target = new THREE.Vector3(s.a / 2, 1.05, Math.min(depth, 2.6) * .42);
    const span = Math.max(s.a, depth * 1.2);
    const dist = (span * .62 + 2.1) * view.dist * (w / h < 1 ? 1.45 : 1);
    camera.fov = w / h < 1 ? 58 : 48;
    camera.position.set(target.x + Math.sin(view.yaw) * Math.cos(view.pitch) * dist, target.y + Math.sin(view.pitch) * dist, target.z + Math.cos(view.yaw) * Math.cos(view.pitch) * dist);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    // Kamerayı odanın içinde tut (tavan ve ön duvar yok sayılır; görünürlük için tavan yukarıdan gizlenir)
    roomG.children.forEach(o => { if (o.material === ceilMat) o.visible = camera.position.y < s.h - .05; });
    renderer.render(scene, camera);
  }
  new ResizeObserver(request).observe(host);
  window.addEventListener("mutfak:change", () => { state = window.MUTFAK; build(); });
  window.addEventListener("mutfak:capture", e => { cancelAnimationFrame(frame); frame = 0; draw(); renderer.domElement.toBlob(e.detail, "image/png"); });
  window.addEventListener("mutfak:night", () => { state = window.MUTFAK; applyNight(); request(); });
  if (window.MUTFAK) { state = window.MUTFAK; build(); }
}
