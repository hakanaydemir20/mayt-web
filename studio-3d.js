import * as THREE from "./vendor/three/three.module.min.js";
import { catalogPattern } from "./studio-catalog-patterns.js";

// MAYT stüdyo 3B sahnesi. Ölçüler metre; 900×2100×42 mm temsilidir, imalat kesiti değildir.
const stage = document.getElementById("stage");
const host = document.getElementById("real-stage");
const mobile = matchMedia("(pointer: coarse)").matches || innerWidth < 780;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
} catch {
  host.textContent = "Bu tarayıcıda WebGL kullanılamıyor. Tasarımına 2B görünümden devam edebilirsin.";
  host.classList.add("webgl-message");
}
if (renderer) init();

function init() {
  stage.classList.add("gl-ok");
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  host.classList.remove("webgl-message");
  host.replaceChildren(renderer.domElement);
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), mobile ? 4 : 8);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#2a2420");
  const camera = new THREE.PerspectiveCamera(34, 1, .03, 40);

  /* ---------- Ortam ışığı (HDRI benzeri, yerel üretim) ---------- */
  {
    const env = new THREE.Scene();
    const basic = c => new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide });
    const shell = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 12), [
      basic("#6f655b"), basic("#6f655b"), basic("#d8d2c8"), basic("#5a4536"), basic("#7a7066"), basic("#7a7066")
    ]);
    shell.position.y = 2;
    env.add(shell);
    const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
    const windowPanel = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), glow(9, 8.4, 7.6));
    windowPanel.position.set(-5.9, 2.2, 1.5);
    windowPanel.rotation.y = Math.PI / 2;
    env.add(windowPanel);
    for (const x of [-2, 0, 2]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(.5, 3.5), glow(4.5, 4.3, 4));
      strip.position.set(x, 4.95, 0);
      strip.rotation.x = Math.PI / 2;
      env.add(strip);
    }
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(5, 2), glow(1.6, 1.7, 1.9));
    fill.position.set(0, 2, 5.9);
    fill.rotation.y = Math.PI;
    env.add(fill);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(env, .035).texture;
    scene.environmentIntensity = .62;
    pmrem.dispose();
  }

  /* ---------- Malzemeler ---------- */
  const lacquer = (color) => new THREE.MeshPhysicalMaterial({
    color, roughness: .36, metalness: 0, clearcoat: .55, clearcoatRoughness: .2
  });
  const leafFace = lacquer("#f1ede2");
  const leafEdge = lacquer("#f1ede2");
  const jamb = lacquer("#4d4035");
  const wall = new THREE.MeshStandardMaterial({ color: "#cdbfac", roughness: .93 });
  const backWall = new THREE.MeshStandardMaterial({ color: "#a89886", roughness: .95 });
  const skirting = new THREE.MeshStandardMaterial({ color: "#ebe4d8", roughness: .5 });
  const gasket = new THREE.MeshStandardMaterial({ color: "#26221f", roughness: .8 });
  const steel = new THREE.MeshStandardMaterial({ color: "#d3d6d8", roughness: .26, metalness: 1, envMapIntensity: 1.5, envMap: scene.environment });
  const handleMat = new THREE.MeshPhysicalMaterial({ color: "#393835", roughness: .45, metalness: .3, clearcoat: .3 });
  const keyhole = new THREE.MeshBasicMaterial({ color: "#050505" });

  /* ---------- Yardımcılar ---------- */
  function mesh(geometry, material, parent, x = 0, y = 0, z = 0, shadow = true) {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    part.castShadow = shadow;
    part.receiveShadow = true;
    parent.add(part);
    return part;
  }
  // Kenarları yuvarlatılmış kutu (radius r); ölçüler tam w×h×d.
  function roundBox(w, h, d, r = .002, seg = 2) {
    r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2 + r); s.lineTo(w / 2 - r, -h / 2 + r);
    s.lineTo(w / 2 - r, h / 2 - r); s.lineTo(-w / 2 + r, h / 2 - r); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: seg, curveSegments: 4, steps: 1 });
    g.translate(0, 0, -(d - 2 * r) / 2);
    return planarUV(g);
  }
  function rbox(parent, material, x, y, z, w, h, d, r, seg) {
    return mesh(roundBox(w, h, d, r, seg), material, parent, x, y, z);
  }
  function planarUV(g, sx = 1 / .9, sy = 1 / 2.1) {
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * sx, p.getY(i) * sy);
    return g;
  }
  // Döner profil (rozet, topuz): [yarıçap, yükseklik] noktaları, eksen +Z'ye çevrilir.
  function lathe(profile, seg = 40) {
    const g = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), seg);
    g.rotateX(Math.PI / 2);
    return g;
  }
  function cylinder(r, len, seg = 24) { return new THREE.CylinderGeometry(r, r, len, seg); }
  function disposeChildren(group) {
    for (const child of [...group.children]) {
      child.traverse(o => o.geometry?.dispose());
      group.remove(child);
    }
  }

  /* ---------- Prosedürel dokular ---------- */
  function noise2(x, y) { // değer gürültüsü
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = noise2(xi, yi), b = noise2(xi + 1, yi), c = noise2(xi, yi + 1), d = noise2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // Ceviz kaplama: dikey akışlı damar, açık zemin (malzeme rengiyle çarpılır).
  function veneerCanvas(w, h, seed = 0) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d"), img = ctx.createImageData(w, h), px = img.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const nx = x / w, ny = y / h;
        const warp = smoothNoise(nx * 3 + seed, ny * 2.2) * 2.4 + smoothNoise(nx * 9, ny * 6 + seed) * .45;
        const ring = Math.sin((nx * 30 + warp * 4) * Math.PI) * .7 + Math.sin((nx * 83 + warp * 7) * Math.PI) * .3;
        const fine = smoothNoise(nx * 220 + seed, ny * 7) - .5;
        const pore = noise2(Math.floor(x * .5) + seed, Math.floor(y * .08)) > .992 ? -.05 : 0;
        const v = .86 + ring * .07 + fine * .14 + pore + (smoothNoise(nx * 2, ny * 1.3 + seed) - .5) * .12;
        const i = (y * w + x) * 4;
        px[i] = 255 * Math.min(1, v * 1.04); px[i + 1] = 255 * Math.min(1, v * .98); px[i + 2] = 255 * Math.min(1, v * .93); px[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }
  // Meşe lamine parke: kaydırmalı tahtalar, ton farkı, derz.
  function floorCanvas(size) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d"), img = ctx.createImageData(size, size), px = img.data;
    const planks = 6, pw = size / planks;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const col = Math.floor(x / pw);
        const off = (col * 0.37 % 1) * size;
        const yy = (y + off) % size;
        const row = Math.floor(yy / (size / 2));
        const id = col * 7 + row * 3;
        const tone = (noise2(id, 3.1) - .5) * .09;
        const lx = (x % pw) / pw;
        const grain = Math.sin((lx * 14 + smoothNoise(lx * 4 + id, yy / size * 3) * 3) * Math.PI) * .045
          + (smoothNoise(lx * 90 + id, yy / size * 4) - .5) * .11;
        const seam = (x % pw < 1.6 || yy % (size / 2) < 1.6) ? -.32 : 0;
        const v = .82 + tone + grain + seam;
        const i = (y * size + x) * 4;
        px[i] = 255 * v; px[i + 1] = 255 * v * .86; px[i + 2] = 255 * v * .72; px[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }
  function canvasTexture(canvas, srgb, repeat) {
    const t = new THREE.CanvasTexture(canvas);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
    return t;
  }
  const grain = canvasTexture(veneerCanvas(mobile ? 256 : 512, mobile ? 512 : 1024), true);
  const frameGrain = canvasTexture(veneerCanvas(256, 512, 17), true);

  /* ---------- Ölçüler ---------- */
  const W = .90, H = 2.10, D = .042;
  const gapS = .003, gapT = .003, gapB = .008;
  const CW = W + gapS * 2, CH = H + gapT + gapB;      // kasa iç açıklığı
  const JT = .024;                                     // kasa (pervaz astarı) kalınlığı
  const WALL_T = .15, WZ = WALL_T / 2;                 // duvar yüzleri z = ±WZ
  const JD = WALL_T + .004;                            // kasa derinliği
  const leafZ = WZ + .002 - .004 - D / 2;               // kanat merkezi (ön yüz kasa önünden 4 mm içeride)
  const hingeX = -CW / 2, hingeZ = leafZ + D / 2 + .002;

  /* ---------- Oda ---------- */
  const room = new THREE.Group();
  scene.add(room);
  // Sıva dokusu: ince gürültü + hafif mala izi (renk ve bump için).
  function plasterCanvas(size, seed) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d"), img = ctx.createImageData(size, size), px = img.data;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const nx = x / size, ny = y / size;
      const v = .5 + (smoothNoise(nx * 6 + seed, ny * 6) - .5) * .35 + (smoothNoise(nx * 40, ny * 40 + seed) - .5) * .3
        + (noise2(x + seed, y) - .5) * .18;
      const i = (y * size + x) * 4;
      px[i] = px[i + 1] = px[i + 2] = 255 * Math.min(1, Math.max(0, v)); px[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }
  const plasterBump = canvasTexture(plasterCanvas(mobile ? 256 : 512, 3), false, 3);
  wall.bumpMap = plasterBump; wall.bumpScale = .6; wall.color.set("#cbbfae"); wall.roughness = .88;
  backWall.bumpMap = plasterBump; backWall.bumpScale = .6; backWall.color.set("#c3b3a0");
  const ceilMat = new THREE.MeshStandardMaterial({ color: "#f2eee6", roughness: .95 });
  const frontWall = new THREE.MeshStandardMaterial({ color: "#d4c6b2", roughness: .9, bumpMap: plasterBump, bumpScale: .6 });

  // Parke: renk + pürüzlülük (derzler mat, yüzey yarı parlak)
  const floorCv = floorCanvas(mobile ? 512 : 1024);
  const floorMat = new THREE.MeshStandardMaterial({
    color: "#a89279", roughness: .5, map: canvasTexture(floorCv, true, 8),
    roughnessMap: canvasTexture(floorCv, false, 8), bumpMap: canvasTexture(floorCv, false, 8), bumpScale: 1.2
  });
  floorMat.roughnessMap.colorSpace = THREE.NoColorSpace;
  const floor = mesh(new THREE.PlaneGeometry(14, 14), floorMat, room, 0, 0, 0, false);
  floor.rotation.x = -Math.PI / 2;
  const RW = CW + 2 * JT + .016, RH = CH + JT + .008;  // kaba açıklık
  const WH = 2.8, side = 4.6;
  rbox(room, wall, -(RW / 2 + side / 2), WH / 2, 0, side, WH, WALL_T, .001, 1);
  rbox(room, wall, RW / 2 + side / 2, WH / 2, 0, side, WH, WALL_T, .001, 1);
  rbox(room, wall, 0, RH + (WH - RH) / 2, 0, RW + .02, WH - RH, WALL_T, .001, 1);

  // Tek yüzlü iç kabuk: dışarıdan bakınca görünmez (kamera odadan çıksa da manzarayı kapatmaz).
  function shellPlane(mat, w, h, x, y, z, ry = 0, rx = 0) {
    const p = mesh(new THREE.PlaneGeometry(w, h), mat, room, x, y, z, false);
    p.rotation.set(rx, ry, 0, "YXZ");
    return p;
  }
  // Arka oda (açıklıktan görünen)
  const BD = 3.6;
  const back = shellPlane(backWall, 6, WH, 0, WH / 2, -WZ - BD);
  const backSides = [-1, 1].map(s => shellPlane(backWall, BD, WH, s * 2.6, WH / 2, -WZ - BD / 2, -s * Math.PI / 2));
  shellPlane(ceilMat, 5.2, BD, 0, WH, -WZ - BD / 2, 0, Math.PI / 2);
  // Ön oda (kameranın bulunduğu)
  const FD = 6;
  for (const s of [-1, 1]) shellPlane(frontWall, FD, WH, s * 3.4, WH / 2, WZ + FD / 2, -s * Math.PI / 2);
  shellPlane(frontWall, 6.8, WH, 0, WH / 2, WZ + FD, Math.PI);
  shellPlane(ceilMat, 6.8, FD, 0, WH, WZ + FD / 2, 0, Math.PI / 2);
  back.receiveShadow = true;

  // Süpürgelik + kartonpiyer (her iki yüz)
  const molding = new THREE.MeshStandardMaterial({ color: "#f0ebe1", roughness: .45 });
  for (const face of [1, -1]) {
    for (const s of [-1, 1]) {
      const len = side - .06;
      const x = s * (RW / 2 + .085 + len / 2);
      rbox(room, skirting, x, .045, face * (WZ + .007), len, .09, .014, .003, 2);
      rbox(room, skirting, x, .093, face * (WZ + .004), len, .008, .008, .002, 1);
    }
    rbox(room, molding, 0, WH - .035, face * (WZ + .02), 6.8, .07, .04, .006, 2);
    rbox(room, molding, 0, WH - .075, face * (WZ + .008), 6.8, .012, .016, .003, 1);
  }

  // Elektrik anahtarı (kilit tarafı, 1.05 m)
  const switchMat = new THREE.MeshPhysicalMaterial({ color: "#f4f2ee", roughness: .3, clearcoat: .5 });
  rbox(room, switchMat, RW / 2 + .2, 1.05, WZ + .005, .086, .086, .01, .004, 3);
  rbox(room, switchMat, RW / 2 + .2, 1.05, WZ + .011, .05, .05, .006, .003, 2);

  // Ön oda: konsol, vazo, tablo, halı
  const oak = new THREE.MeshStandardMaterial({ color: "#8a6545", roughness: .55, map: frameGrain });
  const blackMetal = new THREE.MeshStandardMaterial({ color: "#1d1c1a", roughness: .5, metalness: .7 });
  const cx = -1.5, cz = WZ + .2;
  rbox(room, oak, cx, .8, cz, 1.1, .035, .34, .006, 2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    mesh(cylinder(.011, .78, 12), blackMetal, room, cx + sx * .5, .39, cz + sz * .13);
  rbox(room, oak, cx, .2, cz, 1.0, .02, .3, .004, 1);
  const ceramic = new THREE.MeshPhysicalMaterial({ color: "#e9e1d3", roughness: .25, clearcoat: .8 });
  const vase = mesh(lathe([[0, 0], [.05, 0], [.075, .08], [.06, .2], [.03, .27], [.035, .3], [0, .3]], 32), ceramic, room, cx - .3, .818, cz);
  vase.rotation.x = -Math.PI / 2;
  // Vazoda kuru pampas otu: kavisli saplar + yumuşak püsküller
  const stem = new THREE.MeshStandardMaterial({ color: "#8a7656", roughness: .8 });
  const plume = new THREE.MeshStandardMaterial({ color: "#e6d6b8", roughness: 1, transparent: true, opacity: .92 });
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, lean = .1 + noise2(i, 2) * .14, hgt = .55 + noise2(i, 4) * .25;
    const b0 = new THREE.Vector3(cx - .3, 1.08, cz);
    const tip = new THREE.Vector3(cx - .3 + Math.cos(a) * lean, 1.08 + hgt, cz + Math.sin(a) * lean * .6);
    const curve = new THREE.QuadraticBezierCurve3(b0, new THREE.Vector3(cx - .3 + Math.cos(a) * lean * .2, 1.08 + hgt * .6, cz), tip);
    mesh(new THREE.TubeGeometry(curve, 12, .0022, 5), stem, room);
    const dir = curve.getTangent(1);
    for (let k = 0; k < 6; k++) {
      const pt = curve.getPoint(.78 + k * .04);
      const tuft = mesh(new THREE.SphereGeometry(.022, 8, 6), plume, room, pt.x, pt.y, pt.z, false);
      tuft.scale.set(1 - k * .08, 2.2, 1 - k * .08);
      tuft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    }
  }
  rbox(room, ceramic, cx + .25, .835, cz, .26, .03, .2, .004, 1);       // kitap yığını
  rbox(room, oak, cx + .25, .862, cz, .22, .024, .17, .003, 1);
  // Tablo
  const artCv = document.createElement("canvas"); artCv.width = 256; artCv.height = 320;
  { const g = artCv.getContext("2d");
    g.fillStyle = "#efe7d8"; g.fillRect(0, 0, 256, 320);
    g.fillStyle = "#c46a3c"; g.beginPath(); g.arc(150, 130, 62, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#3d4a46"; g.fillRect(40, 200, 176, 70);
    g.fillStyle = "#d8b98a"; g.fillRect(70, 90, 40, 150); }
  const art = new THREE.MeshStandardMaterial({ map: canvasTexture(artCv, true), roughness: .8 });
  rbox(room, blackMetal, cx, 1.55, WZ + .012, .64, .8, .024, .003, 1);
  mesh(new THREE.PlaneGeometry(.6, .76), art, room, cx, 1.55, WZ + .025, false);
  // Halı
  // Halı: tek parça, yuvarlatılmış kenarlı, kapının önünde tamamı görünür
  const rugCv = document.createElement("canvas"); rugCv.width = 512; rugCv.height = 320;
  { const g = rugCv.getContext("2d");
    g.fillStyle = "#b3a38c"; g.fillRect(0, 0, 512, 320);
    g.strokeStyle = "#8c7b64"; g.lineWidth = 10; g.strokeRect(22, 22, 468, 276);
    g.lineWidth = 3; g.strokeRect(40, 40, 432, 240);
    const d = g.getImageData(0, 0, 512, 320);
    for (let i = 0; i < d.data.length; i += 4) { const n = (noise2(i * .37, 1.3) - .5) * 22; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
    g.putImageData(d, 0, 0); }
  const rug = new THREE.MeshStandardMaterial({ map: canvasTexture(rugCv, true), roughness: 1 });
  const rugGeo = roundBox(1.4, .62, .006, .003, 3);
  rugGeo.attributes.uv.array.forEach((v, i, arr) => { arr[i] = i % 2 ? v * 2.1 / .62 + .5 : v * .9 / 1.4 + .5; });
  const rugMesh = mesh(rugGeo, rug, room, 0, .003, WZ + .4);
  rugMesh.rotation.x = -Math.PI / 2;

  // Arka oda: pencere (gün ışığı), bitki, oturma bankı
  const sky = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.35, 2.2) });
  const winX = .9, winZ = -WZ - BD + .01;
  mesh(new THREE.PlaneGeometry(1.4, 1.5), sky, room, winX, 1.55, winZ, false);
  for (const [w, h, x, y] of [[1.5, .05, 0, .78], [1.5, .05, 0, -.78], [.05, 1.6, -.73, 0], [.05, 1.6, .73, 0], [.035, 1.5, 0, 0], [1.4, .035, 0, .25]])
    rbox(room, molding, winX + x, 1.55 + y, winZ + .02, w, h, .04, .004, 1);
  // Saksı bitkisi (kauçuk/ficus): eğrisel saplar, damarlı ve kıvrık geniş yapraklar
  const leafCv = document.createElement("canvas"); leafCv.width = 128; leafCv.height = 256;
  { const g = leafCv.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 128, 0);
    gr.addColorStop(0, "#2f4a24"); gr.addColorStop(.5, "#4b6d34"); gr.addColorStop(1, "#2f4a24");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
    g.strokeStyle = "#a7b98a"; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 256); g.lineTo(64, 0); g.stroke();
    g.strokeStyle = "#6f8d52"; g.lineWidth = 1.2;
    for (let y = 240; y > 10; y -= 18) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * 30, y - 14, 64 + s * 62, y - 30); g.stroke(); }
    const d = g.getImageData(0, 0, 128, 256);
    for (let i = 0; i < d.data.length; i += 4) { const n = (noise2(i * .11, 7.7) - .5) * 14; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
    g.putImageData(d, 0, 0); }
  const plantLeaf = new THREE.MeshPhysicalMaterial({ map: canvasTexture(leafCv, true), roughness: .42, clearcoat: .35, clearcoatRoughness: .4, side: THREE.DoubleSide, sheen: .3, sheenColor: new THREE.Color("#9fcf7a") });
  function leafGeometry(len, wid, droop, fold) {
    const g = new THREE.PlaneGeometry(1, 1, 6, 12);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2, t = p.getY(i) + .5;           // u: -1..1, t: 0 (sap) .. 1 (uç)
      const w = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), .75) * (1 - .25 * t) * wid / 2;
      const x = u * w, y = t * len;
      const z = -droop * t * t * len + Math.abs(u) * w * fold;  // uca doğru sarkma + orta damardan katlanma
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
  }
  const stemMat = new THREE.MeshStandardMaterial({ color: "#5d6b3c", roughness: .7 });
  const potMat = new THREE.MeshPhysicalMaterial({ color: "#d9d2c6", roughness: .55, clearcoat: .25, bumpMap: plasterBump, bumpScale: .4 });
  const soilMat = new THREE.MeshStandardMaterial({ color: "#2b2119", roughness: 1, bumpMap: plasterBump, bumpScale: 3 });
  function pottedPlant(px, pz, scale = 1, seed = 1) {
    const grp = new THREE.Group();
    grp.position.set(px, 0, pz); grp.scale.setScalar(scale);
    room.add(grp);
    const potG = lathe([[0, 0], [.11, 0], [.12, .01], [.165, .3], [.175, .31], [.175, .335], [.155, .335], [.15, .32], [0, .3]], 48);
    const potMesh = mesh(potG, potMat, grp); potMesh.rotation.x = -Math.PI / 2;
    const soil = mesh(new THREE.CircleGeometry(.152, 32), soilMat, grp, 0, .305, 0); soil.rotation.x = -Math.PI / 2;
    const Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), tw = new THREE.Quaternion();
    const N = 22;
    for (let i = 0; i < N; i++) {
      const r1 = noise2(i, seed), r2 = noise2(i, seed + 3), r3 = noise2(i, seed + 7);
      const a = i * 2.399 + r1 * .5, t = i / (N - 1);
      const h = .55 + t * .75 + r2 * .12;                       // yaprak sapı yüksekliği
      const spread = .06 + (1 - t) * .22 + r3 * .06;
      const base = new THREE.Vector3(Math.cos(a) * .03, .3, Math.sin(a) * .03);
      const tip = new THREE.Vector3(Math.cos(a) * spread, .3 + h, Math.sin(a) * spread);
      const mid = new THREE.Vector3(Math.cos(a) * spread * .3, .3 + h * .6, Math.sin(a) * spread * .3);
      const curve = new THREE.QuadraticBezierCurve3(base, mid, tip);
      mesh(new THREE.TubeGeometry(curve, 10, .0045 * (1.2 - t * .5), 5), stemMat, grp);
      const len = .2 + (1 - t) * .09 + r1 * .05;
      const leaf = mesh(leafGeometry(len, len * .52, .18 + r2 * .2, .22), plantLeaf, grp, tip.x, tip.y, tip.z);
      const dir = new THREE.Vector3(Math.cos(a), .55 + t * 1.2, Math.sin(a)).normalize();
      q.setFromUnitVectors(Y, dir);
      tw.setFromAxisAngle(dir, (r3 - .5) * 1.2);
      leaf.quaternion.copy(tw.multiply(q));
    }
    return grp;
  }
  const salonBack = new THREE.Group(); // arka oda eşyaları (oda tipine göre değişir)
  room.add(salonBack);
  salonBack.add(pottedPlant(-1.4, -WZ - BD + .5, 1.05, 1));
  pottedPlant(-2.55, WZ + .35, .8, 5);   // ön oda, konsolun yanı
  const fabric = new THREE.MeshStandardMaterial({ color: "#7d8a86", roughness: 1 });
  rbox(salonBack, fabric, .9, .23, -WZ - BD + .45, 1.6, .2, .5, .05, 3);
  rbox(salonBack, fabric, .9, .5, -WZ - BD + .24, 1.6, .4, .14, .05, 3);
  for (const sx of [-.75, .75]) rbox(salonBack, fabric, .9 + sx, .36, -WZ - BD + .4, .14, .3, .6, .05, 3);

  /* ---------- Kasa, pervaz, stop ---------- */
  const frame = new THREE.Group();
  scene.add(frame);
  // Kasa astarı
  rbox(frame, jamb, -(CW / 2 + JT / 2), CH / 2 + JT / 2, 0, JT, CH + JT, JD, .0015);
  rbox(frame, jamb, CW / 2 + JT / 2, CH / 2 + JT / 2, 0, JT, CH + JT, JD, .0015);
  rbox(frame, jamb, 0, CH + JT / 2, 0, CW + 2 * JT, JT, JD, .0015);
  // Kapı stopu (kanadın oturduğu diş) + conta
  const stopFront = leafZ - D / 2 - .003, stopDepth = .014, stopIn = .012;
  const stopZ = stopFront - stopDepth / 2;
  rbox(frame, jamb, -(CW / 2 - stopIn / 2), CH / 2, stopZ, stopIn, CH, stopDepth, .0012);
  rbox(frame, jamb, CW / 2 - stopIn / 2, CH / 2, stopZ, stopIn, CH, stopDepth, .0012);
  rbox(frame, jamb, 0, CH - stopIn / 2, stopZ, CW, stopIn, stopDepth, .0012);
  for (const s of [-1, 1]) rbox(frame, gasket, s * (CW / 2 - .0045), CH / 2, stopFront + .0012, .005, CH - .01, .003, .001, 1);
  rbox(frame, gasket, 0, CH - .0045, stopFront + .0012, CW - .01, .005, .003, .001, 1);
  // Karşılık (strike plate)
  rbox(frame, steel, CW / 2 + .0006, 1.05, leafZ, .0012, .07, .022, .0005, 1);
  rbox(frame, gasket, CW / 2 + .0008, 1.05, leafZ + .002, .0012, .016, .008, .0004, 1);

  // Pervaz: profil kesiti boy boyunca uzatılır, köşeler 45° gönye ile kesilir.
  // Kesit (u, h): u = açıklık kenarından duvara doğru genişlik, h = duvardan dışa kalınlık.
  const casingGroup = new THREE.Group();
  frame.add(casingGroup);
  const CASINGS = {
    flat:    { w: .070 }, wide: { w: .100 }, classic: { w: .078 },
    bombe:   { w: .070 }, bevel: { w: .075 }, flush: { w: 0 }
  };
  function profileShape(kind, w) {
    const s = new THREE.Shape(), r = .003, T = .018;
    s.moveTo(0, 0); s.lineTo(w, 0);
    if (kind === "classic") {
      // dışta yuvarlatılmış kenar, düz alan, iç kenarda ters kavisli (cove) geçiş + yarım yuvarlak boncuk
      s.lineTo(w, .008); s.quadraticCurveTo(w, .013, w - .005, .013);
      s.lineTo(.034, .013); s.quadraticCurveTo(.021, .0135, .017, .02);
      s.absarc(.0085, .02, .0085, 0, Math.PI, false);
    } else if (kind === "bombe") {
      s.lineTo(w, .006); s.quadraticCurveTo(w / 2, .032, 0, .006);
    } else if (kind === "bevel") {
      s.lineTo(w, T - .002); s.lineTo(w - .002, T); s.lineTo(.009, T); s.lineTo(0, T - .009);
    } else { // flat / wide: düz, kenarları R3
      s.lineTo(w, T - r); s.absarc(w - r, T - r, r, 0, Math.PI / 2, false);
      s.lineTo(r, T); s.absarc(r, T - r, r, Math.PI / 2, Math.PI, false);
    }
    s.closePath();
    return s;
  }
  // (u,h,t) uzayındaki uzatılmış kesiti dünya konumuna eşler; uçlarda gönye kaydırması uygular.
  function casingPiece(shape, L, place, flip) {
    const g = new THREE.ExtrudeGeometry(shape, { depth: L, bevelEnabled: false, curveSegments: 10, steps: 1 });
    const p = g.attributes.position, n = g.attributes.normal;
    const v = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      place(p.getX(i), p.getY(i), p.getZ(i), L, v, false);
      place(n.getX(i), n.getY(i), n.getZ(i), L, q, true);
      p.setXYZ(i, v.x, v.y, v.z); n.setXYZ(i, q.x, q.y, q.z);
    }
    if (flip) for (let i = 0; i < p.count; i += 3) {
      for (const attr of [p, n, g.attributes.uv]) {
        const k = attr.itemSize, a = attr.array;
        for (let j = 0; j < k; j++) { const t = a[(i + 1) * k + j]; a[(i + 1) * k + j] = a[(i + 2) * k + j]; a[(i + 2) * k + j] = t; }
      }
    }
    // Gönye yüzlerinin (kapaklar) normallerini yeni konumdan hesapla
    const cap = g.groups.find(gr => gr.materialIndex === 0);
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    for (let i = cap.start; i < cap.start + cap.count; i += 3) {
      A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2);
      B.sub(A); C.sub(A); B.cross(C).normalize();
      for (let j = 0; j < 3; j++) n.setXYZ(i + j, B.x, B.y, B.z);
    }
    g.clearGroups();
    planarUV(g);
    return mesh(g, jamb, casingGroup);
  }
  const shadowGap = new THREE.MeshStandardMaterial({ color: "#151210", roughness: 1 });
  function buildCasing(kind) {
    disposeChildren(casingGroup);
    const spec = CASINGS[kind] || CASINGS.flat;
    const reveal = .005, xi = CW / 2 + reveal, yi = CH + reveal;
    if (!spec.w) {
      // Gizli kasa: pervaz yok; kasa duvarla aynı yüzde, çevresinde 8 mm gölge derzi
      for (const face of [1, -1]) {
        const z = face * (WZ - .004);
        for (const sx of [-1, 1]) rbox(casingGroup, shadowGap, sx * (CW / 2 + JT + .004), (CH + JT) / 2, z, .008, CH + JT + .008, .009, .0005, 1);
        rbox(casingGroup, shadowGap, 0, CH + JT + .004, z, CW + 2 * JT + .016, .008, .009, .0005, 1);
      }
      return;
    }
    const shape = profileShape(kind, spec.w);
    for (const face of [1, -1]) {
      const z0 = face * JD / 2;
      for (const side of [-1, 1]) {
        casingPiece(shape, yi, (u, h, t, L, out, dir) => dir
          ? out.set(side * u, t, face * h)
          : out.set(side * (xi + u), t >= L - 1e-7 ? yi + u : t, z0 + face * h), side * face > 0);
      }
      casingPiece(shape, 2 * xi, (u, h, t, L, out, dir) => dir
        ? out.set(t, u, face * h)
        : out.set(t <= 1e-7 ? -(xi + u) : t >= L - 1e-7 ? xi + u : t - xi, yi + u, z0 + face * h), face < 0);
    }
  }


  /* ---------- Kanat ---------- */
  const pivot = new THREE.Group();
  let leafW = W, doorKind = "single"; // kapı tipi: single | glass | sliding | double
  pivot.position.set(hingeX, gapB, hingeZ);
  scene.add(pivot);
  const leafLocal = new THREE.Vector3(gapS, 0, leafZ - hingeZ); // kanat sol-alt köşesi (pivot içinde)
  const R = .0025;
  const leafShape = new THREE.Shape();
  leafShape.moveTo(R, R); leafShape.lineTo(W - R, R); leafShape.lineTo(W - R, H - R); leafShape.lineTo(R, H - R); leafShape.closePath();
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: D - 2 * R, bevelEnabled: true, bevelThickness: R, bevelSize: R, bevelSegments: 3, steps: 1 });
  leafGeo.translate(0, 0, -(D - 2 * R) / 2);
  {
    const p = leafGeo.attributes.position, uv = leafGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / W, p.getY(i) / H);
  }
  const leaf = mesh(leafGeo, [leafFace, leafEdge], pivot, leafLocal.x, leafLocal.y, leafLocal.z);

  // Desen dokuları: 45° V-kanal yükseklik alanından normal + AO haritası
  const TW = mobile ? 512 : 1024, TH = TW * 2;
  const heightCanvas = Object.assign(document.createElement("canvas"), { width: TW, height: TH });
  const normalCanvas = Object.assign(document.createElement("canvas"), { width: TW, height: TH });
  const aoCanvas = Object.assign(document.createElement("canvas"), { width: TW, height: TH });
  const normalMap = canvasTexture(normalCanvas, false);
  const aoMap = canvasTexture(aoCanvas, false);
  leafFace.normalMap = normalMap;
  leafFace.clearcoatNormalMap = normalMap;
  leafFace.aoMap = aoMap;
  leafFace.aoMapIntensity = 1;
  const grooveWidth = .013; // 45° V-çakı, ~6,5 mm derinlik → 13 mm ağız
  leafFace.normalScale.set(1.6, 1.6);
  leafFace.clearcoatNormalScale.set(1.6, 1.6);
  // Renk haritası: (ceviz damarı ×) oluk içi koyulaşması — oyma her ışıkta okunur
  const cavCanvas = Object.assign(document.createElement("canvas"), { width: TW, height: TH });
  const faceCanvas = Object.assign(document.createElement("canvas"), { width: TW, height: TH });
  const faceMap = canvasTexture(faceCanvas, true);
  let faceWood = false;
  function composeFace(wood) {
    faceWood = wood;
    const ctx = faceCanvas.getContext("2d");
    ctx.globalCompositeOperation = "source-over";
    if (wood) ctx.drawImage(grain.image, 0, 0, TW, TH);
    else { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, TW, TH); }
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(cavCanvas, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    faceMap.needsUpdate = true;
  }
  function toPx(dx, dy) { // tasarım birimi (200×400) → doku pikseli
    const x = .018 + dx / 200 * (W - .036);
    const yFromTop = .018 + dy / 400 * (H - .036);
    return [x / W * TW, yFromTop / H * TH];
  }
  function patternPaths(kind) {
    if (kind.startsWith("catalog-")) return catalogPattern(kind);
    const paths = []; // her biri {pts, closed}
    if (kind === "atlas") for (const [a, b] of [[106, 36], [232, 162], [358, 288]]) paths.push({ pts: [[20, a], [180, b]] });
    if (kind === "panel") for (const [t, b] of [[35, 188], [213, 365]]) paths.push({ pts: [[25, t], [175, t], [175, b], [25, b]], closed: true });
    if (kind === "line") for (const x of [35, 61, 87, 113, 139, 165]) paths.push({ pts: [[x, 31], [x, 370]] });
    // Yeni MAYT desenleri (2026-12)
    if (kind === "frame") paths.push({ pts: [[30, 40], [170, 40], [170, 360], [30, 360]], closed: true });
    if (kind === "hline") for (const y of [80, 130, 180, 230, 280, 330]) paths.push({ pts: [[22, y], [178, y]] });
    if (kind === "arch") {
      const pts = [[40, 370], [40, 150]];
      for (let i = 1; i < 24; i++) { const t = Math.PI - i / 24 * Math.PI; pts.push([100 + 60 * Math.cos(t), 150 - 60 * Math.sin(t)]); }
      pts.push([160, 150], [160, 370]);
      paths.push({ pts, closed: true });
    }
    if (kind === "grid") {
      for (const x of [70, 130]) paths.push({ pts: [[x, 30], [x, 370]] });
      for (const y of [100, 170, 240, 310]) paths.push({ pts: [[20, y], [180, y]] });
    }
    if (kind === "diamond") {
      paths.push({ pts: [[100, 40], [170, 200], [100, 360], [30, 200]], closed: true });
      paths.push({ pts: [[100, 105], [142, 200], [100, 295], [58, 200]], closed: true });
    }
    if (kind === "custom") {
      // Çizim aracı: mm cinsinden çoklu çizgiler (kapı 900 × 2100, üstten ölçülü)
      let polys = [];
      try { polys = JSON.parse(document.getElementById("custom-pattern").dataset.polys || "[]"); } catch {}
      for (const { p, c } of polys) paths.push({ pts: p, closed: c, mm: true });
    }
    return paths;
  }
  function buildPattern(kind) {
    const ctx = heightCanvas.getContext("2d", { willReadFrequently: true });
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, TW, TH);
    const paths = patternPaths(kind);
    const gw = grooveWidth / W * TW;
    const levels = Math.max(6, Math.ceil(gw * 1.5));
    ctx.globalCompositeOperation = "lighten";
    ctx.lineCap = "round";
    ctx.lineJoin = "miter";
    for (let k = 0; k < levels; k++) {
      const v = Math.round(255 * (k + 1) / levels);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = Math.max(.6, gw * (1 - k / levels));
      for (const { pts, closed, mm } of paths) {
        ctx.beginPath();
        pts.forEach(([x, y], i) => { const [px, py] = mm ? [x / 1000 / W * TW, y / 1000 / H * TH] : toPx(x, y); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
        if (closed) ctx.closePath();
        ctx.stroke();
      }
    }
    const src = ctx.getImageData(0, 0, TW, TH).data;
    const nctx = normalCanvas.getContext("2d"), actx = aoCanvas.getContext("2d");
    const nimg = nctx.createImageData(TW, TH), aimg = actx.createImageData(TW, TH);
    const cctx = cavCanvas.getContext("2d"), cimg = cctx.createImageData(TW, TH);
    const n = nimg.data, a = aimg.data, c = cimg.data;
    const depthScale = gw / 2 / 255; // V tabanında derinlik = yarım genişlik → 45° yüzey
    const h = (x, y) => src[((Math.min(TH - 1, Math.max(0, y)) * TW) + Math.min(TW - 1, Math.max(0, x))) * 4] * depthScale;
    for (let y = 0; y < TH; y++) {
      for (let x = 0; x < TW; x++) {
        const i = (y * TW + x) * 4;
        const d = src[i];
        if (!d && !src[i + 4] && !src[i - 4] && !src[i + TW * 4] && !src[i - TW * 4]) {
          n[i] = 128; n[i + 1] = 128; n[i + 2] = 255; n[i + 3] = 255;
          a[i] = a[i + 1] = a[i + 2] = 255; a[i + 3] = 255;
          c[i] = c[i + 1] = c[i + 2] = 255; c[i + 3] = 255;
          continue;
        }
        // yükseklik = -derinlik
        const dx = (h(x + 1, y) - h(x - 1, y)) / 2;   // ∂derinlik/∂x
        const dy = (h(x, y + 1) - h(x, y - 1)) / 2;   // ∂derinlik/∂y(canvas)
        let nx = dx, ny = -dy, nz = 1;                // n = (-∂h/∂u, -∂h/∂v, 1), h=-derinlik, v=-y
        const len = Math.hypot(nx, ny, nz);
        n[i] = (nx / len * .5 + .5) * 255; n[i + 1] = (ny / len * .5 + .5) * 255; n[i + 2] = (nz / len * .5 + .5) * 255; n[i + 3] = 255;
        const ao = 255 * (1 - .92 * Math.pow(d / 255, .7));
        a[i] = a[i + 1] = a[i + 2] = ao; a[i + 3] = 255;
        const cav = 255 * (1 - .42 * Math.pow(d / 255, .6));
        c[i] = c[i + 1] = c[i + 2] = cav; c[i + 3] = 255;
      }
    }
    nctx.putImageData(nimg, 0, 0);
    actx.putImageData(aimg, 0, 0);
    normalMap.needsUpdate = true;
    aoMap.needsUpdate = true;
    cctx.putImageData(cimg, 0, 0);
    composeFace(faceWood);
  }

  /* ---------- Menteşeler (gizli olmayan, çift boğumlu) ---------- */
  const hingeR = .0075;
  const hingeParts = [];
  for (const y of [.25, 1.06, 1.86]) {
    const knuckle = .052, split = .0015;
    const lower = mesh(cylinder(hingeR, knuckle, 28), steel, frame, hingeX, y - knuckle / 2 - split / 2, hingeZ);
    const upper = mesh(cylinder(hingeR, knuckle, 28), steel, pivot, 0, y - gapB + knuckle / 2 + split / 2, 0);
    hingeParts.push(lower, upper);
    const cap = new THREE.SphereGeometry(hingeR, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    mesh(cap, steel, upper, 0, knuckle / 2, 0).scale.y = .45;
    const bottomCap = mesh(cap, steel, lower, 0, -knuckle / 2, 0);
    bottomCap.scale.y = -.45;
    mesh(cylinder(.002, .004, 10), steel, upper, 0, knuckle / 2 + .0035, 0);
  }

  /* ---------- Kilit karşılığı, kilit alın sacı ---------- */
  const edgeX = leafLocal.x + W;
  const latchParts = [rbox(pivot, steel, edgeX + .0006, 1.05 - gapB, leafLocal.z, .0012, .2, .02, .0005, 1)];
  const latchBolt = rbox(pivot, steel, edgeX + .003, 1.05 - gapB + .012, leafLocal.z, .006, .018, .011, .002, 2);
  const latchX = latchBolt.position.x;
  latchParts.push(latchBolt, rbox(pivot, steel, edgeX + .0016, 1.05 - gapB - .045, leafLocal.z, .002, .012, .008, .0008, 1));

  /* ---------- Kulp ---------- */
  const hardware = new THREE.Group();
  pivot.add(hardware);
  const handleAnchor = new THREE.Object3D();
  pivot.add(handleAnchor);
  // Kulp rengi (yüzey) seçimden okunur: data-metal = renk, data-r = pürüzlülük, data-m = metaliklik
  function applyHandleFinish() {
    const o = document.getElementById("handle-finish")?.selectedOptions[0]?.dataset || {};
    const m = Number(o.m ?? 1);
    Object.assign(handleMat, { roughness: Number(o.r ?? .35), metalness: m, clearcoat: m < .5 ? .25 : 0, envMapIntensity: m > .5 ? 1.7 : 1 });
    handleMat.envMap = scene.environment;
    handleMat.color.set(o.metal || "#393835");
    handleMat.needsUpdate = true;
  }
  const spindles = [];
  let handleKind = "lever";
  function buildHardware(kind) {
    disposeChildren(hardware);
    spindles.length = 0;
    handleKind = kind;
    const hx = leafLocal.x + leafW - .07, hy = 1.05 - gapB;
    handleAnchor.position.set(hx, hy, leafLocal.z + D / 2);
    for (const s of (doorKind === "sliding" ? [1] : [1, -1])) { // sürgüde arka yüz duvara bakar
      // Arka yüz döndürülmez, aynalanır: kol iki yüzde de menteşe tarafını gösterir.
      const face = new THREE.Group();
      face.position.set(hx, 0, leafLocal.z + s * D / 2);
      face.scale.z = s;
      hardware.add(face);
      const square = kind === "square";
      const roseGeo = square ? roundBox(.054, .054, .008, .0028, 3) : lathe([[0, 0], [.025, 0], [.026, .002], [.025, .006], [.021, .0085], [0, .009]]);
      const escGeo = square ? roundBox(.04, .04, .007, .0025, 3) : lathe([[0, 0], [.0175, 0], [.018, .0015], [.016, .006], [0, .0065]]);
      const zOff = square ? .004 : 0; // roundBox merkezli, lathe tabanlı
      if (kind === "pull" || kind === "pullsq") {
        const sq = kind === "pullsq";
        for (const oy of [-.15, .15]) {
          if (sq) rbox(face, handleMat, 0, hy + oy, .018, .016, .016, .036, .002, 2);
          else {
            mesh(lathe([[0, 0], [.011, 0], [.0115, .002], [.009, .004], [0, .0045]], 28), handleMat, face, 0, hy + oy, 0);
            mesh(cylinder(.0075, .036, 24), handleMat, face, 0, hy + oy, .02).rotation.x = Math.PI / 2;
          }
        }
        if (sq) rbox(face, handleMat, 0, hy, .043, .02, .40, .014, .003, 3);
        else {
          mesh(cylinder(.0095, .38, 32), handleMat, face, 0, hy, .042);
          for (const oy of [-.19, .19]) mesh(new THREE.SphereGeometry(.0095, 24, 12), handleMat, face, 0, hy + oy, .042).scale.y = .4;
        }
      } else {
        mesh(roseGeo, handleMat, face, 0, hy, zOff);
        // Kol/topuz göbek (spindle) ekseninde döner: z ekseni, +açı = kol ucu aşağı
        const spin = new THREE.Group();
        spin.position.set(0, hy, 0);
        face.add(spin);
        spindles.push(spin);
        if (kind === "round") {
          mesh(cylinder(.0095, .028, 28), handleMat, spin, 0, 0, .022).rotation.x = Math.PI / 2;
          mesh(lathe([[0, 0], [.012, 0], [.02, .008], [.027, .02], [.0285, .03], [.025, .04], [.014, .046], [0, .0475]], 48), handleMat, spin, 0, 0, .03);
          mesh(roundBox(.03, .004, .002, .0008, 1), handleMat, spin, 0, 0, .0776); // dönüşü gösteren ince sırt
        } else if (square) {
          rbox(spin, handleMat, 0, 0, .026, .017, .017, .036, .002, 2);
          rbox(spin, handleMat, -.058, 0, .044, .132, .015, .015, .002, 2);
        } else {
          mesh(cylinder(.0095, .03, 28), handleMat, spin, 0, 0, .023).rotation.x = Math.PI / 2;
          if (kind === "roundbar") {
            mesh(new THREE.SphereGeometry(.0095, 28, 16), handleMat, spin, 0, 0, .038);
            mesh(cylinder(.0095, .118, 32), handleMat, spin, -.059, 0, .038).rotation.z = Math.PI / 2;
            mesh(new THREE.SphereGeometry(.0095, 28, 16), handleMat, spin, -.118, 0, .038).scale.x = .55;
          } else if (kind === "flat") {
            mesh(roundBox(.026, .026, .012, .004, 3), handleMat, spin, -.002, 0, .041);
            rbox(spin, handleMat, -.064, 0, .042, .124, .026, .008, .0035, 3);
          } else {
            mesh(new THREE.SphereGeometry(.0115, 28, 16), handleMat, spin, 0, 0, .039);
            rbox(spin, handleMat, -.06, 0, .041, .13, .019, .017, .0065, 3);
          }
        }
      }
      // Kilit göbeği rozeti + anahtar yuvası
      const ey = hy - .085;
      mesh(escGeo, handleMat, face, 0, ey, square ? .0035 : 0);
      mesh(cylinder(.0026, .0012, 16), keyhole, face, 0, ey + .002, .0074).rotation.x = Math.PI / 2;
      mesh(new THREE.PlaneGeometry(.0024, .0075), keyhole, face, 0, ey - .0025, .0075, false);
    }
  }

  /* ---------- Işıklar ---------- */
  const hemi = new THREE.HemisphereLight("#f3ece2", "#6b5240", .22);
  scene.add(hemi);
  const key = new THREE.DirectionalLight("#ffe7cc", 3.6);
  key.position.set(-2.6, 3.6, 3.4);
  key.target.position.set(0, 1, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -.4, near: 1.5, far: 9 });
  key.shadow.bias = -.0008;
  key.shadow.normalBias = .02;
  key.shadow.radius = 3;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight("#dfe7ff", .5);
  rim.position.set(2.5, 2.8, -3);
  scene.add(rim);
  const backLight = new THREE.PointLight("#ffdcb5", 3.2, 6, 1.6);
  backLight.position.set(.6, 2.5, -1.8);
  scene.add(backLight);
  // Arka oda pencere gün ışığı + ön oda tavan ışığı
  const sun = new THREE.SpotLight("#fff1dc", 14, 7, .7, .6, 1.4);
  sun.position.set(.9, 1.7, -3.6); sun.target.position.set(-.2, 0, -.6);
  scene.add(sun, sun.target);
  const ceilLight = new THREE.PointLight("#ffe2bf", 4, 6, 1.5);
  ceilLight.position.set(.2, 2.6, 2.2);
  scene.add(ceilLight);


  /* ---------- Ayaklı abajur (kapının sağı) + gece/gündüz ---------- */
  const lampX = RW / 2 + .62, lampZ = WZ + .32;
  const brass = new THREE.MeshStandardMaterial({ color: "#b08d57", roughness: .35, metalness: 1, envMap: scene.environment });
  const lampBase = mesh(lathe([[0, 0], [.15, 0], [.15, .012], [.1, .025], [.012, .03], [0, .03]], 36), blackMetal, room, lampX, 0, lampZ);
  lampBase.rotation.x = -Math.PI / 2;
  mesh(cylinder(.009, 1.38, 12), brass, room, lampX, .72, lampZ);
  const shadeMat = new THREE.MeshStandardMaterial({ color: "#efe2c8", roughness: .9, side: THREE.DoubleSide, emissive: "#ffb766", emissiveIntensity: 0, transparent: true, opacity: .96 });
  const shade = mesh(new THREE.CylinderGeometry(.16, .22, .3, 40, 1, true), shadeMat, room, lampX, 1.52, lampZ, false);
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(.25, .22, .18) });
  mesh(new THREE.SphereGeometry(.035, 16, 12), bulbMat, room, lampX, 1.47, lampZ, false);
  const lampLight = new THREE.PointLight("#ffb46b", 0, 7, 1.6);
  lampLight.position.set(lampX, 1.47, lampZ);
  lampLight.castShadow = !mobile;
  lampLight.shadow.mapSize.set(512, 512);
  lampLight.shadow.bias = -.002;
  lampLight.shadow.radius = 6;
  scene.add(lampLight);
  const downGlow = new THREE.SpotLight("#ffb46b", 0, 3, 1.1, .8, 1.5);
  downGlow.position.set(lampX, 1.4, lampZ); downGlow.target.position.set(lampX - .3, 0, lampZ + .3);
  scene.add(downGlow, downGlow.target);
  const dayVals = { hemi: hemi.intensity, key: key.intensity, rim: rim.intensity, back: backLight.intensity, sun: sun.intensity, ceil: ceilLight.intensity, env: scene.environmentIntensity, steel: steel.envMapIntensity };
  const daySky = sky.color.clone(), nightSky = new THREE.Color(.025, .035, .08);
  const dayBg = scene.background.clone(), nightBg = new THREE.Color("#0b0a0a");
  let night = 0, nightGoal = 0;
  function applyNight(n) {
    const d = 1 - n;
    hemi.intensity = dayVals.hemi * (d + n * .2);
    key.intensity = dayVals.key * d;
    rim.intensity = dayVals.rim * (d + n * .25);
    backLight.intensity = dayVals.back * (d + n * .08);
    sun.intensity = dayVals.sun * d;
    ceilLight.intensity = dayVals.ceil * d;
    scene.environmentIntensity = dayVals.env * (d + n * .07);
    steel.envMapIntensity = dayVals.steel * (d + n * .15);
    key.castShadow = n < .98;
    lampLight.intensity = 4 * n;
    downGlow.intensity = 6 * n;
    shadeMat.emissiveIntensity = 1.4 * n;
    bulbMat.color.setRGB(.25 + n * 5, .22 + n * 3.6, .18 + n * 1.8);
    sky.color.lerpColors(daySky, nightSky, n);
    scene.background.lerpColors(dayBg, nightBg, n);
    renderer.toneMappingExposure = 1 + n * .35;
  }
  /* ---------- Ses (Web Audio ile sentez; dosya yok) ---------- */
  const sfx = (() => {
    let ctx, out, noise;
    const enabled = () => stage.dataset.sound !== "off";
    function ready() {
      if (!enabled()) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        out = ctx.createDynamicsCompressor();
        const master = ctx.createGain();
        master.gain.value = .55;
        out.connect(master).connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    function env(g, t, peak, attack, decay) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    }
    function burst(t, { freq, q = 6, gain = .5, attack = .002, decay = .06, type = "bandpass", rate = 1 }) {
      const src = ctx.createBufferSource();
      src.buffer = noise; src.playbackRate.value = rate;
      const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = ctx.createGain(); env(g, t, gain, attack, decay);
      src.connect(f).connect(g).connect(out);
      src.start(t, Math.random() * .5); src.stop(t + attack + decay + .05);
    }
    function tone(t, { f0, f1 = f0, gain = .3, attack = .003, decay = .12, type = "sine" }) {
      const o = ctx.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + attack + decay);
      const g = ctx.createGain(); env(g, t, gain, attack, decay);
      o.connect(g).connect(out); o.start(t); o.stop(t + attack + decay + .05);
    }
    // Metal tık: kısa yüksek frekans gürültü + rezonans "ping"
    function metal(t, pitch = 1, gain = .5) {
      burst(t, { freq: 3800 * pitch, q: 9, gain, decay: .035 });
      tone(t, { f0: 2650 * pitch, f1: 2500 * pitch, gain: gain * .22, decay: .07, type: "triangle" });
      burst(t + .004, { freq: 1500 * pitch, q: 4, gain: gain * .5, decay: .05 });
    }
    return {
      press() { if (!ready()) return; const t = ctx.currentTime; metal(t, 1, .35); burst(t + .02, { freq: 900, q: 3, gain: .12, decay: .09 }); },
      unlatch() { if (!ready()) return; const t = ctx.currentTime; metal(t, .8, .55); },
      release() { if (!ready()) return; const t = ctx.currentTime; metal(t, 1.15, .28); tone(t + .01, { f0: 1900, f1: 1700, gain: .05, decay: .18, type: "sine" }); },
      swing(opening) { // kanadın hava sesi + hafif menteşe sürtünmesi
        if (!ready()) return; const t = ctx.currentTime;
        burst(t, { freq: opening ? 520 : 460, q: .7, gain: .09, attack: .25, decay: .9, type: "lowpass", rate: .5 });
        tone(t + .05, { f0: opening ? 420 : 380, f1: opening ? 360 : 330, gain: .012, attack: .2, decay: .6, type: "sawtooth" });
      },
      strike() { if (!ready()) return; const t = ctx.currentTime; metal(t, .9, .4); },
      close() { // kanat kasaya oturur: tok gövde sesi + dilin yerine oturması
        if (!ready()) return; const t = ctx.currentTime;
        tone(t, { f0: 95, f1: 48, gain: .9, attack: .004, decay: .28 });
        burst(t, { freq: 380, q: .8, gain: .5, decay: .16, type: "lowpass" });
        burst(t, { freq: 1200, q: 1.5, gain: .12, decay: .05 });
        metal(t + .045, .85, .45);
      }
    };
  })();

  /* ---------- Kapı tipi: tek kanat / camlı / sürgülü / çift kanat ---------- */
  // Kanat geometrisi: w genişlik, isteğe bağlı cam boşluğu, desen dokusu u0..u1 aralığından okunur.
  const GLASS = { side: .15, bottom: .98, top: .2 }; // cam boşluğu kenar payları (m)
  function doorLeafGeo(w, hole, u0 = 0, u1 = 1) {
    const sh = new THREE.Shape();
    sh.moveTo(R, R); sh.lineTo(w - R, R); sh.lineTo(w - R, H - R); sh.lineTo(R, H - R); sh.closePath();
    if (hole) {
      const x0 = GLASS.side, x1 = w - GLASS.side, y0 = GLASS.bottom, y1 = H - GLASS.top;
      const hp = new THREE.Path();
      hp.moveTo(x0, y0); hp.lineTo(x0, y1); hp.lineTo(x1, y1); hp.lineTo(x1, y0); hp.closePath();
      sh.holes.push(hp);
    }
    const g = new THREE.ExtrudeGeometry(sh, { depth: D - 2 * R, bevelEnabled: true, bevelThickness: R, bevelSize: R, bevelSegments: 3, steps: 1 });
    g.translate(0, 0, -(D - 2 * R) / 2);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + p.getX(i) / w * (u1 - u0), p.getY(i) / H);
    return g;
  }
  const geoCache = {};
  const geoFor = (key, make) => geoCache[key] || (geoCache[key] = make());
  // Buzlu cam + çıtalar (iki yüzde)
  const glassMat = new THREE.MeshPhysicalMaterial({ color: "#eef3f2", roughness: .42, transmission: .92, thickness: .006, ior: 1.5, metalness: 0, transparent: true, opacity: .96 });
  const glassGroup = new THREE.Group();
  pivot.add(glassGroup);
  {
    const gw = W - 2 * GLASS.side, gh = H - GLASS.top - GLASS.bottom;
    const cx = leafLocal.x + W / 2, cy = GLASS.bottom + gh / 2;
    mesh(new THREE.BoxGeometry(gw + .01, gh + .01, .006), glassMat, glassGroup, cx, cy, leafLocal.z, false);
    const bead = .016;
    for (const s of [1, -1]) {
      const z = leafLocal.z + s * (D / 2 - .004);
      rbox(glassGroup, leafFace, cx, cy + gh / 2 - bead / 2, z, gw, bead, .012, .002, 1);
      rbox(glassGroup, leafFace, cx, cy - gh / 2 + bead / 2, z, gw, bead, .012, .002, 1);
      rbox(glassGroup, leafFace, cx - gw / 2 + bead / 2, cy, z, bead, gh, .012, .002, 1);
      rbox(glassGroup, leafFace, cx + gw / 2 - bead / 2, cy, z, bead, gh, .012, .002, 1);
    }
  }
  // Çift kanat: ikinci kanat sağ kasaya menteşeli, ters yöne açılır
  const pivot2 = new THREE.Group();
  pivot2.position.set(-hingeX, gapB, hingeZ);
  scene.add(pivot2);
  const halfW = W / 2 - .0015;
  const leaf2 = mesh(doorLeafGeo(halfW, false, .5 + .0015 / W, 1), [leafFace, leafEdge], pivot2, -gapS - halfW, 0, leafLocal.z);
  for (const y of [.25, 1.06, 1.86]) {
    mesh(cylinder(.0075, .052, 28), steel, pivot2, 0, y - gapB + .027, 0);
    mesh(cylinder(.0075, .052, 28), steel, pivot2, 0, y - gapB - .027, 0);
  }
  pivot2.visible = false;
  // Sürgü rayı: duvarın önünde, açıklığın üstünde; kanat sağa kayar
  const slideRail = new THREE.Group();
  scene.add(slideRail);
  const slideZ = WZ + .07;                       // sürgü kanadının merkez düzlemi
  const railMat = new THREE.MeshStandardMaterial({ color: "#2a2826", roughness: .4, metalness: .8, envMap: scene.environment });
  rbox(slideRail, railMat, (W - .06) / 2, CH + JT + .06, slideZ, 2 * W + .1, .05, .035, .004, 2);
  for (const x of [.12, W - .12]) rbox(slideRail, railMat, -W / 2 + x, CH + .02, slideZ, .03, .08, .012, .003, 1); // askı plakaları kanatla kayar → pivot'a eklenir
  const slideHangers = slideRail.children.splice(1);
  for (const h of slideHangers) { h.position.x -= hingeX; h.position.y -= gapB; h.position.z = leafLocal.z; pivot.add(h); }
  slideRail.visible = false;
  glassGroup.visible = false;
  for (const h of slideHangers) h.visible = false;

  function applyDoorKind(kind) {
    if (!["single", "glass", "sliding", "double"].includes(kind)) kind = "single";
    if (kind === doorKind && leaf.geometry) return;
    doorKind = kind;
    const double = kind === "double", sliding = kind === "sliding";
    leafW = double ? halfW : W;
    leaf.geometry = double ? geoFor("half", () => doorLeafGeo(halfW, false, 0, .5 - .0015 / W))
      : kind === "glass" ? geoFor("glass", () => doorLeafGeo(W, true)) : leafGeo;
    glassGroup.visible = kind === "glass";
    pivot2.visible = double;
    slideRail.visible = sliding;
    for (const h of slideHangers) h.visible = sliding;
    for (const h of hingeParts) h.visible = !sliding;
    for (const l of latchParts) l.visible = !sliding && !double;
    // sürgü kanadı duvarın önünde durur; diğerleri kasada
    pivot.position.z = sliding ? slideZ - leafLocal.z : hingeZ;
    pivot.position.x = hingeX;
    pivot.rotation.y = 0;
    lastHandle = ""; // kulp yeniden kurulsun (konum/yüz değişti)
  }

  /* ---------- Oda tipi: salon / yatak odası / banyo (arka oda) ---------- */
  const bedroomBack = new THREE.Group(), bathBack = new THREE.Group();
  room.add(bedroomBack, bathBack);
  {
    // Yatak: başlık, baza, şilte, nevresim, yastıklar + komodin ve gece lambası
    const bz = -WZ - BD, bx = .35;
    const head = new THREE.MeshStandardMaterial({ color: "#8d7f6f", roughness: 1 });
    const linen = new THREE.MeshStandardMaterial({ color: "#efe9df", roughness: .95 });
    const duvet = new THREE.MeshStandardMaterial({ color: "#b9a68c", roughness: 1 });
    rbox(bedroomBack, head, bx, .62, bz + .06, 1.75, 1.1, .1, .03, 3);
    rbox(bedroomBack, oak, bx, .17, bz + 1.1, 1.66, .26, 2.0, .01, 2);
    rbox(bedroomBack, linen, bx, .38, bz + 1.1, 1.6, .18, 1.95, .05, 3);
    rbox(bedroomBack, duvet, bx, .48, bz + 1.35, 1.7, .06, 1.45, .03, 3);
    for (const sx of [-.4, .4]) rbox(bedroomBack, linen, bx + sx, .53, bz + .32, .62, .14, .36, .06, 3);
    rbox(bedroomBack, oak, bx - 1.22, .28, bz + .3, .46, .56, .42, .01, 2);
    const lampShade = new THREE.MeshStandardMaterial({ color: "#efe2c8", roughness: .9 });
    mesh(cylinder(.012, .3, 12), brassLike(), bedroomBack, bx - 1.22, .71, bz + .3);
    mesh(new THREE.CylinderGeometry(.1, .14, .18, 28, 1, true), lampShade, bedroomBack, bx - 1.22, .9, bz + .3);
  }
  function brassLike() { return new THREE.MeshStandardMaterial({ color: "#b08d57", roughness: .35, metalness: 1, envMap: scene.environment }); }
  // Banyo: fayans duvar/zemin, lavabo dolabı, ayna, havlu
  function tileCanvas(w, h, cols, rows, base, grout) {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const g = c.getContext("2d");
    g.fillStyle = grout; g.fillRect(0, 0, w, h);
    const tw = w / cols, th = h / rows;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const n = (noise2(k * 3.1, r * 7.7) - .5) * 10;
      const col = new THREE.Color(base).offsetHSL(0, 0, n / 255);
      g.fillStyle = "#" + col.getHexString();
      g.fillRect(k * tw + 1.5, r * th + 1.5, tw - 3, th - 3);
    }
    return c;
  }
  const tileWall = new THREE.MeshPhysicalMaterial({ map: canvasTexture(tileCanvas(512, 512, 4, 8, "#e9e7e2", "#bdb7ad"), true, 1), roughness: .25, clearcoat: .6 });
  tileWall.map.repeat.set(6, 2.8);
  const tileFloorMat = new THREE.MeshStandardMaterial({ map: canvasTexture(tileCanvas(512, 512, 4, 4, "#8f8a83", "#5d5850"), true, 1), roughness: .5 });
  tileFloorMat.map.repeat.set(9, 6);
  {
    const fl = mesh(new THREE.PlaneGeometry(5.2, BD), tileFloorMat, bathBack, 0, .0015, -WZ - BD / 2, false);
    fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
    const bz = -WZ - BD, vx = -1.0;
    const cab = new THREE.MeshPhysicalMaterial({ color: "#3e4a4c", roughness: .5, clearcoat: .3 });
    const top = new THREE.MeshPhysicalMaterial({ color: "#f3f1ec", roughness: .15, clearcoat: .8 });
    rbox(bathBack, cab, vx, .55, bz + .26, 1.0, .42, .48, .006, 2);         // asma lavabo dolabı
    rbox(bathBack, top, vx, .775, bz + .27, 1.02, .03, .5, .004, 2);
    const bowl = mesh(lathe([[0, 0], [.2, 0], [.21, .01], [.2, .11], [.19, .12], [0, .03]], 40), top, bathBack, vx, .79, bz + .28);
    bowl.scale.set(1, 1, .7);
    mesh(cylinder(.011, .2, 16), steel, bathBack, vx, .89, bz + .08);       // batarya
    mesh(cylinder(.008, .12, 16), steel, bathBack, vx, .98, bz + .13).rotation.x = Math.PI / 2;
    const mirror = new THREE.MeshStandardMaterial({ color: "#d9dee0", roughness: .04, metalness: 1, envMap: scene.environment, envMapIntensity: 1.4 });
    rbox(bathBack, mirror, vx, 1.55, bz + .02, .8, .9, .012, .004, 1);
    const towel = new THREE.MeshStandardMaterial({ color: "#c9b8a0", roughness: 1 });
    mesh(cylinder(.008, .6, 12), steel, bathBack, -2.58, 1.2, bz + 1.6).rotation.x = Math.PI / 2;
    rbox(bathBack, towel, -2.56, 1.0, bz + 1.6, .03, .42, .5, .01, 2);
    bathBack.add(pottedPlant(-1.75, bz + .3, .55, 9));
  }
  const rooms = { salon: salonBack, yatak: bedroomBack, banyo: bathBack };
  let roomKind = "";
  function applyRoom(kind) {
    if (!rooms[kind]) kind = "salon";
    if (kind === roomKind) return;
    roomKind = kind;
    for (const [k, g] of Object.entries(rooms)) g.visible = k === kind;
    const m = kind === "banyo" ? tileWall : backWall;
    back.material = m;
    for (const p of backSides) p.material = m;
  }
  applyRoom("salon");

  /* ---------- Senkron + kamera ---------- */
  let lastHandle = "", lastPattern = "", lastFinish = "", lastFrameKey = "", lastCasing = "";
  const cam = { yaw: -.21, pitch: .14, roll: 0, zoom: 1, panX: 0, panY: 0, swing: 0, detail: 0 };
  // Kapı mekanizması: kol basılır → dil çekilir → kanat döner → kol yayla döner
  const door = { want: false, unlatched: false, lever: 0, leverGoal: 0, bump: 0 };
  const OPEN = -Math.PI * .52, PRESS = .62;
  let swingVel = 0;
  const goal = { ...cam };
  let frameId = 0, last = 0, renderWidth = 0, renderHeight = 0;
  const tmp = new THREE.Vector3(), focus = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();

  function num(v, fallback) { const n = Number.parseFloat(v); return Number.isFinite(n) ? n : fallback; }
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 20);
  const WALLS = { cream: "#cbbfae", white: "#e6e2da", greige: "#b9b0a4", sage: "#a9b3a0", blue: "#9eabb5", anthracite: "#5b5a58" };
  const FLOOR_TONES = {honey:"#a89279", pale:"#dedfdb", dark:"#67584f"};
  function sync() {
    floorMat.color.set(FLOOR_TONES[stage.dataset.floor] || FLOOR_TONES.honey);
    const wc = WALLS[stage.dataset.wall] || WALLS.cream;
    wall.color.set(wc); frontWall.color.set(wc).offsetHSL(0, 0, .02); backWall.color.set(wc).offsetHSL(0, 0, -.05);
    nightGoal = stage.dataset.night === "true" ? 1 : 0;
    const vars = stage.style;
    const shade = vars.getPropertyValue("--door").trim() || "#eee6d9";
    leafFace.color.set(shade);
    leafEdge.color.set(shade);
    const frameColor = vars.getPropertyValue("--frame").trim() || shade;
    jamb.color.set(frameColor);
    skirting.color.set(vars.getPropertyValue("--skirting").trim() || "#ebe4d8");
    applyDoorKind(stage.dataset.doorType || "single");
    applyRoom(stage.dataset.roomType || "salon");
    if (lastHandle !== stage.dataset.handle) { lastHandle = stage.dataset.handle; buildHardware(lastHandle); }
    applyHandleFinish();
    if (lastFinish !== stage.dataset.finish) {
      lastFinish = stage.dataset.finish;
      const wood = lastFinish === "walnut";
      leafEdge.map = wood ? grain : null;
      leafFace.map = faceMap;
      composeFace(wood);
      for (const m of [leafFace, leafEdge]) {
        m.roughness = wood ? .58 : .34;
        m.clearcoat = wood ? .25 : .6;
        m.clearcoatRoughness = wood ? .45 : .18;
        m.needsUpdate = true;
      }
    }
    const frameKey = document.getElementById("frame-color")?.value || "match";
    const casing = document.getElementById("frame")?.value || "flat";
    const woodFrame = frameKey === "walnut" || frameKey === "oak" || (frameKey === "match" && lastFinish === "walnut");
    if (frameKey + woodFrame !== lastFrameKey) {
      lastFrameKey = frameKey + woodFrame;
      const wood = woodFrame;
      jamb.map = wood ? frameGrain : null;
      jamb.roughness = wood ? .58 : .36;
      jamb.needsUpdate = true;
    }
    if (casing !== lastCasing) {
      lastCasing = casing;
      buildCasing(casing);
    }
    const signature = stage.dataset.pattern + (stage.dataset.pattern === "custom" ? document.getElementById("custom-pattern").dataset.polys || "" : "");
    if (lastPattern !== signature) {
      lastPattern = signature;
      buildPattern(stage.dataset.pattern);
    }
    const desired = THREE.MathUtils.degToRad(num(stage.querySelector(".room").style.getPropertyValue("--yaw"), -12));
    goal.yaw = cam.yaw + Math.atan2(Math.sin(desired - cam.yaw), Math.cos(desired - cam.yaw));
    goal.pitch = THREE.MathUtils.degToRad(num(stage.dataset.pitch, 8));
    goal.roll = THREE.MathUtils.degToRad(num(stage.dataset.roll, 0));
    goal.zoom = num(stage.dataset.zoom, 1);
    goal.panX = num(stage.dataset.panX, 0);
    goal.panY = num(stage.dataset.panY, 0);
    goal.detail = stage.dataset.detail === "true" ? 1 : 0;
    door.want = stage.dataset.view === "3d" && stage.dataset.open === "true";
    request();
  }
  // Kapı kanadına tıklayınca aç/kapat (sürükleme değilse)
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let downAt = null;
  host.addEventListener("pointerdown", e => { downAt = e.button === 0 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
  host.addEventListener("pointerup", e => {
    if (!downAt || stage.dataset.view !== "3d") return;
    const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y), quick = performance.now() - downAt.t < 400;
    downAt = null;
    if (moved > 5 || !quick) return;
    const r = host.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.intersectObjects([pivot, pivot2], true).length) document.getElementById("door-action")?.click();
  });
  host.addEventListener("pointermove", e => {
    if (e.buttons || stage.dataset.view !== "3d" || e.pointerType !== "mouse") return;
    const r = host.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    host.style.cursor = ray.intersectObjects([pivot, pivot2], true).length ? "pointer" : "";
  });
  // Görüntüyü PNG olarak indir (2B veya 3B, o anki kadraj)
  function capture(callback) {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    draw(performance.now());
    renderer.domElement.toBlob(callback, "image/png");
  }
  window.addEventListener("mayt:compare", event => capture(event.detail));
  // AR / 3B paylaşım için kapıyı (kasa + kanat + donanım) kapalı hâlde GLB olarak dışa aktar
  window.addEventListener("mayt:export-glb", async event => {
    const done = event.detail;
    const saved = { r: pivot.rotation.y, r2: pivot2.rotation.y, x: pivot.position.x };
    try {
      const { GLTFExporter } = await import("./vendor/three/GLTFExporter.js");
      pivot.rotation.y = 0; pivot2.rotation.y = 0; pivot.position.x = hingeX;
      scene.updateMatrixWorld(true);
      const glb = await new GLTFExporter().parseAsync([frame, pivot, pivot2, slideRail], { binary: true, onlyVisible: true, maxTextureSize: 1024 });
      done(new Blob([glb], { type: "model/gltf-binary" }));
    } catch (err) {
      console.error(err);
      done(null);
    } finally {
      pivot.rotation.y = saved.r; pivot2.rotation.y = saved.r2; pivot.position.x = saved.x;
      request();
    }
  });
  window.addEventListener("mayt:snapshot", () => {
    capture(b => {
      if (!b) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = "mayt-kapi-tasarimi.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
  });
  function request() { if (!frameId) { last = performance.now(); frameId = requestAnimationFrame(draw); } }

  function draw(now) {
    frameId = 0;
    const flat = stage.dataset.view !== "3d";
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) return;
    const dt = Math.min(.05, Math.max(.001, (now - last) / 1000));
    last = now;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const kCam = reduce ? 1 : 1 - Math.exp(-dt * 16);
    let moving = 0;
    for (const k of ["yaw", "pitch", "roll", "zoom", "panX", "panY", "detail"]) {
      cam[k] += (goal[k] - cam[k]) * kCam;
      moving += Math.abs(goal[k] - cam[k]);
    }
    // --- kapı + kol animasyonu ---
    const lever = handleKind !== "pull" && handleKind !== "pullsq";
    if (door.want) {
      if (!door.unlatched) {
        if (lever && !door.leverGoal) sfx.press();
        door.leverGoal = lever ? PRESS : 0;
        if (!lever || reduce || door.lever > PRESS * .92) { door.unlatched = true; sfx.unlatch(); sfx.swing(true); }
      }
      if (door.unlatched) goal.swing = OPEN;
      if (Math.abs(cam.swing) > .35 && door.leverGoal) { door.leverGoal = 0; sfx.release(); } // kapı aralanınca kol bırakılır
    } else {
      if (door.unlatched || goal.swing) sfx.swing(false);
      door.unlatched = false;
      door.leverGoal = 0;
      goal.swing = 0;
    }
    const prevSwing = cam.swing;
    if (reduce) { cam.swing = goal.swing; swingVel = 0; }
    else {
      // kritik sönümlü yay: yumuşak kalkış ve duruş (gerçek kapı ataleti)
      for (let t = dt, h; t > 0; t -= h) {
        h = Math.min(t, 1 / 120);
        swingVel += (9 * (goal.swing - cam.swing) - 6 * swingVel) * h;
        cam.swing += swingVel * h;
      }
    }
    // Kapanırken dil karşılığa çarpar: son ~7°'de içeri itilir, kapanınca yerine oturur
    if (!door.want && Math.abs(cam.swing) < .07 && Math.abs(cam.swing) > .004) {
      if (door.bump < .5 && !door.struck) { door.struck = true; sfx.strike(); }
      door.bump = 1;
    }
    if (!door.want && door.struck && Math.abs(cam.swing) <= .004) { door.struck = false; sfx.close(); }
    if (door.want) door.struck = false;
    else door.bump += (0 - door.bump) * (reduce ? 1 : 1 - Math.exp(-dt * 30));
    const kLever = reduce ? 1 : 1 - Math.exp(-dt * (door.leverGoal > door.lever ? 16 : 11));
    door.lever += (door.leverGoal - door.lever) * kLever;
    const leverAngle = door.lever * (handleKind === "round" ? 1.6 : 1); // topuz daha çok döner
    for (const sp of spindles) sp.rotation.z = leverAngle;
    latchBolt.position.x = latchX - .0062 * Math.max(door.lever / PRESS, door.bump);
    moving += Math.abs(goal.swing - cam.swing) + Math.abs(door.leverGoal - door.lever) + door.bump + Math.abs(prevSwing - cam.swing) + Math.abs(swingVel);
    if (door.want && !door.unlatched) moving += 1;
    if (doorKind === "sliding") { // sürgü: kanat raya asılı, sağa kayar
      pivot.rotation.y = 0;
      pivot.position.x = hingeX + (cam.swing / OPEN) * (W - .06);
    } else { pivot.rotation.y = cam.swing; pivot.position.x = hingeX; }
    pivot2.rotation.y = -cam.swing;
    if (Math.abs(nightGoal - night) > 1e-3) {
      night += (nightGoal - night) * (reduce ? 1 : 1 - Math.exp(-dt * 4));
      if (Math.abs(nightGoal - night) < 2e-3) night = nightGoal;
      applyNight(night);
      moving += 1;
    }

    const aspect = width / height;
    const base = aspect < 1.05 ? 4.6 : 4.05;
    const distance = THREE.MathUtils.lerp(base, 1.0, cam.detail) * cam.zoom;
    pivot.updateMatrixWorld();
    handleAnchor.getWorldPosition(tmp);
    focus.set(0, 1.08, .02).lerp(tmp, cam.detail);
    const radius = distance * Math.cos(cam.pitch);
    camera.aspect = aspect;
    camera.position.set(focus.x + Math.sin(cam.yaw) * radius, focus.y + Math.sin(cam.pitch) * distance, focus.z + Math.cos(cam.yaw) * radius);
    camera.up.set(0, 1, 0);
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    const panScale = distance * .5;
    const offset = right.multiplyScalar(-cam.panX * panScale).add(up.multiplyScalar(cam.panY * panScale));
    camera.position.add(offset);
    focus.add(offset);
    camera.lookAt(focus);
    camera.rotateZ(cam.roll);
    camera.updateProjectionMatrix();
    if (width !== renderWidth || height !== renderHeight) {
      renderer.setSize(width, height, false);
      renderWidth = width;
      renderHeight = height;
    }
    if (flat) { // 2B: ölçekli önden görünüş (ortografik, kapı kapalı)
      const vh = 2.62, cy = 1.16;
      const vw = Math.max(vh * aspect, 1.5);
      const hh = vw / aspect / 2;
      ortho.left = -vw / 2; ortho.right = vw / 2; ortho.top = hh; ortho.bottom = -hh;
      ortho.position.set(0, cy, 6); ortho.lookAt(0, cy, 0);
      ortho.updateProjectionMatrix();
      renderer.render(scene, ortho);
      stage.style.setProperty("--px-per-m", (height / (2 * hh)).toFixed(2));
    } else renderer.render(scene, camera);
    if (moving > 1e-4) frameId = requestAnimationFrame(draw);
  }
  window.addEventListener("mayt:studio-change", sync);
  new ResizeObserver(sync).observe(host);
  sync();
}
