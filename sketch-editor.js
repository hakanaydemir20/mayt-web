// MAYT desen çizim aracı — SolidWorks çizim (sketch) mantığı.
// Birim mm; kapı 900 × 2100, güvenli CNC kenar payı 50 mm. Çizim, 45° V-çakı oluk merkez hattıdır.
const NS = "http://www.w3.org/2000/svg";
const DW = 900, DH = 2100, MARGIN = 50, GRID = 5;
const dlg = document.getElementById("pattern-editor");
const board = document.getElementById("sk-board");
const layer = name => board.querySelector(`[data-${name}]`);
const L = { ents: layer("ents"), pts: layer("pts"), prev: layer("prev"), inf: layer("inf"), dims: layer("dims"), grid: layer("grid") };
const hintEl = document.getElementById("sk-hint");
const coordEl = document.getElementById("sk-coord");
const valueEl = document.getElementById("sk-value");
const applyBtn = document.getElementById("editor-apply");
const target = document.getElementById("custom-pattern");

const TOOLS = {
  select: { name: "Seç", steps: ["Varlık seç · Shift ile çoklu seçim · Delete ile sil"] },
  line: { name: "Çizgi", steps: ["Başlangıç noktasını tıkla", "Sonraki noktayı tıkla · Çift tık / Esc / sağ tık: zinciri bitir · Uzunluk yazıp Enter"] },
  rect: { name: "Köşe dikdörtgen", steps: ["İlk köşeyi tıkla", "Karşı köşeyi tıkla · Ölçü: 400x600 Enter"] },
  crect: { name: "Merkez dikdörtgen", steps: ["Merkezi tıkla", "Köşeyi tıkla · Ölçü: 400x600 Enter"] },
  circle: { name: "Daire", steps: ["Merkezi tıkla", "Yarıçapı belirle · Yarıçap yazıp Enter"] },
  carc: { name: "Merkez noktalı yay", steps: ["Merkezi tıkla", "Başlangıç noktasını tıkla (yarıçap)", "Bitiş noktasını tıkla · fareyi yay yönünde gezdir"] },
  arc3: { name: "3 noktalı yay", steps: ["Başlangıç noktasını tıkla", "Bitiş noktasını tıkla", "Yayın geçtiği noktayı tıkla"] },
  spline: { name: "Spline", steps: ["İlk noktayı tıkla", "Noktaları tıkla · Çift tık / Esc / Enter: bitir"] }
};

let ents = [], applied = [], selected = new Set();
let tool = "line", pts = [], chainStart = null, cursor = null, snapInfo = null;
let arcSweep = 0, arcLast = 0;
let undoStack = [], redoStack = [];
let gridOn = true, snapOn = true;
let view = { x: -70, y: -70, w: DW + 140, h: DH + 140 };
let panDrag = null, lastClick = { t: 0, x: 0, y: 0 };

/* ---------- geometri ---------- */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ang = (c, p) => Math.atan2(p[1] - c[1], p[0] - c[0]);
const onCircle = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const norm2pi = a => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
const fmt = v => (Math.round(v * 10) / 10).toLocaleString("tr-TR");

function circumcenter(a, b, c) {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  if (Math.abs(d) < 1e-6) return null;
  const s = p => p[0] * p[0] + p[1] * p[1];
  return [(s(a) * (b[1] - c[1]) + s(b) * (c[1] - a[1]) + s(c) * (a[1] - b[1])) / d,
          (s(a) * (c[0] - b[0]) + s(b) * (a[0] - c[0]) + s(c) * (b[0] - a[0])) / d];
}
function arc3(a, b, p) {
  const c = circumcenter(a, b, p);
  if (!c) return null;
  const r = dist(c, a), s = ang(c, a);
  const eB = norm2pi(ang(c, b) - s), eP = norm2pi(ang(c, p) - s);
  return { t: "arc", c, r, s, e: eP < eB ? eB : eB - 2 * Math.PI };
}
function rectLines(a, b) {
  const p = [a, [b[0], a[1]], b, [a[0], b[1]]];
  return p.map((q, i) => ({ t: "line", a: q, b: p[(i + 1) % 4] }));
}
function catmull(points, per = 14) {
  if (points.length < 3) return points.slice();
  const out = [], P = [points[0], ...points, points[points.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(points[points.length - 1]);
  return out;
}
function tess(e) {
  if (e.t === "line") return { pts: [e.a, e.b], closed: false };
  if (e.t === "circle") return { pts: Array.from({ length: 96 }, (_, i) => onCircle(e.c, e.r, i / 96 * 2 * Math.PI)), closed: true };
  if (e.t === "arc") {
    const n = Math.max(8, Math.ceil(Math.abs(e.e) / (Math.PI / 48)));
    return { pts: Array.from({ length: n + 1 }, (_, i) => onCircle(e.c, e.r, e.s + e.e * i / n)), closed: false };
  }
  return { pts: catmull(e.p), closed: false };
}
function pathD(e) {
  const P = p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  if (e.t === "line") return `M${P(e.a)}L${P(e.b)}`;
  if (e.t === "circle") { const [x, y] = e.c; return `M${x - e.r} ${y}A${e.r} ${e.r} 0 1 0 ${x + e.r} ${y}A${e.r} ${e.r} 0 1 0 ${x - e.r} ${y}`; }
  if (e.t === "arc") {
    const end = onCircle(e.c, e.r, e.s + e.e);
    return `M${P(onCircle(e.c, e.r, e.s))}A${e.r} ${e.r} 0 ${Math.abs(e.e) > Math.PI ? 1 : 0} ${e.e > 0 ? 1 : 0} ${P(end)}`;
  }
  return "M" + tess(e).pts.map(P).join("L");
}
function keyPoints(e) {
  if (e.t === "line") return [{ p: e.a, k: "end" }, { p: e.b, k: "end" }, { p: [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], k: "mid" }];
  if (e.t === "circle") return [{ p: e.c, k: "center" }, ...[0, .5, 1, 1.5].map(q => ({ p: onCircle(e.c, e.r, q * Math.PI), k: "quad" }))];
  if (e.t === "arc") return [{ p: e.c, k: "center" }, { p: onCircle(e.c, e.r, e.s), k: "end" }, { p: onCircle(e.c, e.r, e.s + e.e), k: "end" }, { p: onCircle(e.c, e.r, e.s + e.e / 2), k: "mid" }];
  return [{ p: e.p[0], k: "end" }, { p: e.p[e.p.length - 1], k: "end" }];
}
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
function entDist(p, e) {
  const { pts: q, closed } = tess(e);
  let d = Infinity;
  for (let i = 1; i < q.length; i++) d = Math.min(d, segDist(p, q[i - 1], q[i]));
  if (closed) d = Math.min(d, segDist(p, q[q.length - 1], q[0]));
  return d;
}
function inside(e) {
  return tess(e).pts.every(([x, y]) => x >= MARGIN - .5 && x <= DW - MARGIN + .5 && y >= MARGIN - .5 && y <= DH - MARGIN + .5);
}

/* ---------- görünüm ---------- */
function setView() { board.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`); }
function fit() { view = { x: -70, y: -70, w: DW + 140, h: DH + 140 }; setView(); draw(); }
function mmPerPx() { const m = board.getScreenCTM(); return m && m.a ? 1 / m.a : 2; }
function toMm(ev) {
  const { x, y } = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(board.getScreenCTM().inverse());
  return [x, y];
}

/* ---------- yakalama (inference) ---------- */
function anchor() {
  if (!pts.length) return null;
  if (tool === "carc" && pts.length === 2) return null;
  if (tool === "circle" || tool === "crect" || tool === "carc") return pts[0];
  return pts[pts.length - 1];
}
function snap(raw, useAnchor = true) {
  const tol = 10 * mmPerPx();
  const info = { p: raw.slice(), kind: null, guides: [], hv: "" };
  if (snapOn) {
    let best = null, bd = tol;
    const cands = [];
    ents.forEach(e => cands.push(...keyPoints(e)));
    if (chainStart) cands.push({ p: chainStart, k: "end" });
    pts.forEach(p => cands.push({ p, k: "end" }));
    cands.push({ p: [DW / 2, DH / 2], k: "origin" });
    for (const c of cands) { const d = dist(c.p, raw); if (d < bd) { bd = d; best = c; } }
    if (best) { info.p = best.p.slice(); info.kind = best.k; return info; }
    const a = useAnchor ? anchor() : null;
    let lockX = false, lockY = false;
    if (a) {
      const dx = raw[0] - a[0], dy = raw[1] - a[1], deg = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI);
      if (Math.hypot(dx, dy) > tol && (deg < 4 || deg > 176)) { info.p[1] = a[1]; lockY = true; info.hv = "H"; }
      else if (Math.hypot(dx, dy) > tol && Math.abs(deg - 90) < 4) { info.p[0] = a[0]; lockX = true; info.hv = "V"; }
    }
    // Uç noktalarla yatay/dikey hizalama (kesik kılavuz çizgisi)
    const align = cands.filter(c => c.k !== "quad").map(c => c.p);
    if (!lockX) { const q = align.find(q => Math.abs(q[0] - raw[0]) < tol * .7 && (!a || q !== a)); if (q) { info.p[0] = q[0]; lockX = true; info.guides.push([q, "x"]); } }
    if (!lockY) { const q = align.find(q => Math.abs(q[1] - raw[1]) < tol * .7 && (!a || q !== a)); if (q) { info.p[1] = q[1]; lockY = true; info.guides.push([q, "y"]); } }
    if (gridOn) { if (!lockX) info.p[0] = Math.round(info.p[0] / GRID) * GRID; if (!lockY) info.p[1] = Math.round(info.p[1] / GRID) * GRID; }
  }
  return info;
}

/* ---------- çizim (SVG) ---------- */
function el(tag, attrs, parent) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent?.appendChild(n);
  return n;
}
function previewEnts() {
  const c = cursor;
  if (!c || !pts.length) return [];
  const [a, b] = pts;
  switch (tool) {
    case "line": return [{ t: "line", a: pts[pts.length - 1], b: c }];
    case "rect": return rectLines(a, c);
    case "crect": return rectLines([2 * a[0] - c[0], 2 * a[1] - c[1]], c);
    case "circle": return [{ t: "circle", c: a, r: dist(a, c) }];
    case "arc3": return pts.length === 1 ? [{ t: "line", a, b: c, ghost: true }] : [arc3(a, b, c)].filter(Boolean);
    case "carc": return pts.length === 1 ? [{ t: "line", a, b: c, ghost: true }] : [{ t: "arc", c: a, r: dist(a, b), s: ang(a, b), e: arcSweep }];
    case "spline": return [{ t: "spline", p: [...pts, c] }];
  }
  return [];
}
function dimsText() {
  const c = cursor;
  if (!c || !pts.length) return "";
  const a = pts[pts.length - 1];
  if (tool === "line") return `${fmt(dist(a, c))} mm · ${fmt((-ang(a, c) * 180 / Math.PI + 360) % 360)}°`;
  if (tool === "rect") return `${fmt(Math.abs(c[0] - pts[0][0]))} × ${fmt(Math.abs(c[1] - pts[0][1]))} mm`;
  if (tool === "crect") return `${fmt(2 * Math.abs(c[0] - pts[0][0]))} × ${fmt(2 * Math.abs(c[1] - pts[0][1]))} mm`;
  if (tool === "circle") return `R ${fmt(dist(pts[0], c))} mm`;
  if (tool === "carc") return pts.length === 1 ? `R ${fmt(dist(pts[0], c))} mm` : `R ${fmt(dist(pts[0], pts[1]))} · ${fmt(Math.abs(arcSweep) * 180 / Math.PI)}°`;
  if (tool === "arc3" && pts.length === 2) { const e = arc3(pts[0], pts[1], c); return e ? `R ${fmt(e.r)} mm` : ""; }
  return "";
}
function draw() {
  const u = mmPerPx();
  board.style.setProperty("--u", u);
  L.grid.style.display = gridOn ? "" : "none";
  for (const k of ["ents", "pts", "prev", "inf", "dims"]) L[k].replaceChildren();
  ents.forEach((e, i) => el("path", { d: pathD(e), class: selected.has(i) ? "sel" : "", "data-i": i }, L.ents));
  ents.forEach(e => keyPoints(e).filter(k => k.k === "end" || k.k === "center").forEach(({ p, k }) =>
    el(k === "center" ? "circle" : "rect", k === "center" ? { cx: p[0], cy: p[1], r: 2.2 * u, class: "c" } : { x: p[0] - 2 * u, y: p[1] - 2 * u, width: 4 * u, height: 4 * u }, L.pts)));
  const prev = previewEnts();
  prev.forEach(e => el("path", { d: pathD(e), class: (e.ghost ? "ghost " : "") + (inside(e) ? "" : "bad") }, L.prev));
  if (tool === "spline") pts.forEach(p => el("circle", { cx: p[0], cy: p[1], r: 3 * u, class: "sp" }, L.prev));
  if (cursor && snapInfo && tool !== "select") {
    for (const [q, axis] of snapInfo.guides) el("path", { d: axis === "x" ? `M${q[0]} ${q[1]}V${cursor[1]}` : `M${q[0]} ${q[1]}H${cursor[0]}`, class: "guide" }, L.inf);
    if (snapInfo.kind) {
      const s = 6 * u, [x, y] = cursor;
      const shape = snapInfo.kind === "center" || snapInfo.kind === "origin" ? el("circle", { cx: x, cy: y, r: s }, L.inf)
        : snapInfo.kind === "mid" ? el("path", { d: `M${x} ${y - s}L${x + s} ${y + s * .8}L${x - s} ${y + s * .8}Z` }, L.inf)
        : snapInfo.kind === "quad" ? el("path", { d: `M${x} ${y - s}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z` }, L.inf)
        : el("rect", { x: x - s, y: y - s, width: 2 * s, height: 2 * s }, L.inf);
      shape.setAttribute("class", "snap");
    }
    if (snapInfo.hv) {
      const t = el("text", { x: cursor[0] + 10 * u, y: cursor[1] + 22 * u, class: "hv", "font-size": 12 * u }, L.inf);
      t.textContent = snapInfo.hv === "H" ? "— Yatay" : "| Dikey";
    }
  }
  const dt = dimsText();
  if (dt && cursor) {
    const t = el("text", { x: cursor[0] + 12 * u, y: cursor[1] - 10 * u, "font-size": 13 * u }, L.dims);
    t.textContent = dt;
  }
  applyBtn.disabled = !ents.length;
  document.getElementById("sk-undo").disabled = !undoStack.length;
  document.getElementById("sk-redo").disabled = !redoStack.length;
  document.getElementById("sk-delete").disabled = !selected.size;
  document.getElementById("sk-finish").disabled = !pts.length;
  hint();
}
function hint(msg) {
  const t = TOOLS[tool];
  const step = t.steps[Math.min(pts.length, t.steps.length - 1)];
  hintEl.textContent = msg || `${t.name}: ${step}`;
  hintEl.classList.toggle("warn", !!msg);
  if (msg) clearTimeout(hint.t), hint.t = setTimeout(() => hint(), 2600);
}

/* ---------- komutlar ---------- */
function snapshot() { undoStack.push(JSON.stringify(ents)); if (undoStack.length > 100) undoStack.shift(); redoStack = []; }
function commit(list) {
  list = list.filter(Boolean);
  if (!list.length) return false;
  if (!list.every(inside)) { hint("Çizim güvenli alanın (kenardan 50 mm) dışına taşıyor."); return false; }
  snapshot();
  ents.push(...list.map(({ ghost, ...e }) => e));
  return true;
}
function endChain() {
  if (tool === "spline" && pts.length >= 2) commit([{ t: "spline", p: pts.slice() }]);
  pts = []; chainStart = null; arcSweep = 0;
  draw();
}
function setTool(name) {
  endChain();
  tool = name;
  selected.clear();
  dlg.querySelectorAll("[data-tool]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tool === tool)));
  board.dataset.tool = tool;
  draw();
}
function addPoint(p) {
  const last = pts[pts.length - 1];
  if (last && dist(last, p) < 1e-3) return; // çift tıklamanın ikinci tıkı
  switch (tool) {
    case "line":
      if (!pts.length) { pts = [p]; chainStart = p; break; }
      if (!commit([{ t: "line", a: last, b: p }])) return;
      if (chainStart && dist(p, chainStart) < 1e-3) { pts = []; chainStart = null; break; }
      pts = [p];
      break;
    case "rect": case "crect":
      if (!pts.length) { pts = [p]; break; }
      if (Math.abs(p[0] - pts[0][0]) < 1 || Math.abs(p[1] - pts[0][1]) < 1) return hint("Dikdörtgen için iki eksende de mesafe gerekir.");
      if (commit(tool === "rect" ? rectLines(pts[0], p) : rectLines([2 * pts[0][0] - p[0], 2 * pts[0][1] - p[1]], p))) pts = [];
      break;
    case "circle":
      if (!pts.length) { pts = [p]; break; }
      if (dist(pts[0], p) < 2) return;
      if (commit([{ t: "circle", c: pts[0], r: dist(pts[0], p) }])) pts = [];
      break;
    case "carc":
      if (!pts.length) { pts = [p]; break; }
      if (pts.length === 1) { if (dist(pts[0], p) < 2) return; pts.push(p); arcSweep = 0; arcLast = ang(pts[0], p); break; }
      trackArc(p);
      if (Math.abs(arcSweep) < .02) return;
      if (commit([{ t: "arc", c: pts[0], r: dist(pts[0], pts[1]), s: ang(pts[0], pts[1]), e: arcSweep }])) { pts = []; arcSweep = 0; }
      break;
    case "arc3":
      if (pts.length < 2) { pts.push(p); break; }
      if (commit([arc3(pts[0], pts[1], p)])) pts = [];
      break;
    case "spline":
      pts.push(p);
      if (!chainStart) chainStart = p;
      break;
  }
  draw();
}
function trackArc(p) {
  const a = ang(pts[0], p);
  arcSweep = Math.max(-2 * Math.PI + .01, Math.min(2 * Math.PI - .01, arcSweep + wrap(a - arcLast)));
  arcLast = a;
}
function selectAt(raw, additive) {
  const tol = 8 * mmPerPx();
  let best = -1, bd = tol;
  ents.forEach((e, i) => { const d = entDist(raw, e); if (d < bd) { bd = d; best = i; } });
  if (!additive) selected.clear();
  if (best >= 0) selected.has(best) && additive ? selected.delete(best) : selected.add(best);
  draw();
}
function deleteSelected() {
  if (!selected.size) return;
  snapshot();
  ents = ents.filter((_, i) => !selected.has(i));
  selected.clear();
  draw();
}
function mirror() {
  const src = selected.size ? ents.filter((_, i) => selected.has(i)) : ents.slice();
  if (!src.length) return hint("Aynalanacak varlık yok.");
  const m = p => [DW - p[0], p[1]];
  const out = src.map(e => e.t === "line" ? { t: "line", a: m(e.a), b: m(e.b) }
    : e.t === "circle" ? { t: "circle", c: m(e.c), r: e.r }
    : e.t === "arc" ? { t: "arc", c: m(e.c), r: e.r, s: Math.PI - e.s, e: -e.e }
    : { t: "spline", p: e.p.map(m) });
  if (commit(out)) { selected.clear(); draw(); }
}
function undo() {
  if (pts.length) { pts.length > 1 && tool !== "line" ? pts.pop() : (pts = [], chainStart = null); return draw(); }
  if (!undoStack.length) return;
  redoStack.push(JSON.stringify(ents));
  ents = JSON.parse(undoStack.pop());
  selected.clear();
  draw();
}
function redo() {
  if (!redoStack.length) return;
  undoStack.push(JSON.stringify(ents));
  ents = JSON.parse(redoStack.pop());
  draw();
}
// Sayısal giriş (SolidWorks'te çizerken ölçü yazmak gibi)
function applyValue(text) {
  const n = text.replace(/,/g, ".").split(/[x×*;\s]+/).map(Number.parseFloat).filter(Number.isFinite);
  valueEl.value = "";
  if (!n.length || !pts.length) return hint("Önce bir başlangıç noktası seç, sonra ölçüyü yaz.");
  const c = cursor || [pts[0][0] + 1, pts[0][1]];
  const last = pts[pts.length - 1];
  const dir = (from) => { const d = dist(from, c); return d > 1e-6 ? [(c[0] - from[0]) / d, (c[1] - from[1]) / d] : [1, 0]; };
  if (tool === "line") { const d = dir(last); return addPoint([last[0] + d[0] * n[0], last[1] + d[1] * n[0]]); }
  if (tool === "rect" || tool === "crect") {
    const w = n[0], h = n[1] ?? n[0], sx = Math.sign(c[0] - pts[0][0]) || 1, sy = Math.sign(c[1] - pts[0][1]) || 1;
    const k = tool === "rect" ? 1 : .5;
    return addPoint([pts[0][0] + sx * w * k, pts[0][1] + sy * h * k]);
  }
  if (tool === "circle") return addPoint([pts[0][0] + n[0], pts[0][1]]);
  if (tool === "carc") {
    if (pts.length === 1) { const d = dir(pts[0]); return addPoint([pts[0][0] + d[0] * n[0], pts[0][1] + d[1] * n[0]]); }
    arcSweep = (arcSweep < 0 ? -1 : 1) * Math.min(359.9, n[0]) * Math.PI / 180;
    if (commit([{ t: "arc", c: pts[0], r: dist(pts[0], pts[1]), s: ang(pts[0], pts[1]), e: arcSweep }])) pts = [];
    return draw();
  }
  hint("Bu araçta ölçü girişi yok.");
}

/* ---------- olaylar ---------- */
/* Dokunmatik: tek parmak bas-sürükle-bırak = önizlemeli nokta; iki parmak = sıkıştır/kaydır */
const touches = new Map();
let pinch = null, touchTap = false;
function touchMid() { const [a, b] = [...touches.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; }
board.addEventListener("pointerdown", ev => {
  if (ev.pointerType === "touch") {
    ev.preventDefault();
    try { board.setPointerCapture(ev.pointerId); } catch {}
    touches.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (touches.size === 2) {
      touchTap = false;
      const m = touchMid();
      pinch = { ...m, view: { ...view }, u: mmPerPx(), p: toMm({ clientX: m.x, clientY: m.y }) };
    } else if (touches.size === 1) {
      touchTap = true;
      const raw = toMm(ev);
      snapInfo = tool === "select" ? null : snap(raw);
      cursor = snapInfo ? snapInfo.p : raw;
      if (tool === "carc" && pts.length === 2) trackArc(cursor);
      draw();
    }
    return;
  }
  if (ev.button === 1) { // orta tuş: kaydır (SolidWorks'te Ctrl+orta; burada kalıcı)
    ev.preventDefault();
    panDrag = { x: ev.clientX, y: ev.clientY, vx: view.x, vy: view.y, u: mmPerPx() };
    board.setPointerCapture(ev.pointerId);
    return;
  }
  if (ev.button === 2) { ev.preventDefault(); return endChain(); }
  if (ev.button !== 0) return;
  const raw = toMm(ev);
  if (tool === "select") return selectAt(raw, ev.shiftKey);
  const now = performance.now();
  const dbl = now - lastClick.t < 350 && Math.hypot(ev.clientX - lastClick.x, ev.clientY - lastClick.y) < 6;
  lastClick = { t: now, x: ev.clientX, y: ev.clientY };
  if (dbl && (tool === "line" || tool === "spline")) return endChain();
  snapInfo = snap(raw);
  cursor = snapInfo.p;
  addPoint(cursor);
});
board.addEventListener("pointermove", ev => {
  if (ev.pointerType === "touch" && touches.has(ev.pointerId)) {
    touches.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pinch && touches.size === 2) {
      const m = touchMid(), k = Math.max(.2, Math.min(5, pinch.d / Math.max(m.d, 1)));
      const w = Math.max(60, Math.min(4000, pinch.view.w * k)), kk = w / pinch.view.w;
      const u = pinch.u * kk;
      view = { x: pinch.p[0] - (pinch.p[0] - pinch.view.x) * kk - (m.x - pinch.x) * u,
               y: pinch.p[1] - (pinch.p[1] - pinch.view.y) * kk - (m.y - pinch.y) * u, w, h: pinch.view.h * kk };
      setView(); draw();
      return;
    }
    if (!touchTap) return;
  }
  if (panDrag) {
    view.x = panDrag.vx - (ev.clientX - panDrag.x) * panDrag.u;
    view.y = panDrag.vy - (ev.clientY - panDrag.y) * panDrag.u;
    setView();
    return;
  }
  const raw = toMm(ev);
  snapInfo = tool === "select" ? null : snap(raw);
  cursor = snapInfo ? snapInfo.p : raw;
  if (tool === "carc" && pts.length === 2) trackArc(cursor);
  coordEl.textContent = `X ${fmt(cursor[0])}  Y ${fmt(cursor[1])} mm`;
  draw();
});
board.addEventListener("pointercancel", ev => { touches.delete(ev.pointerId); if (touches.size < 2) pinch = null; touchTap = false; });
board.addEventListener("pointerup", ev => {
  if (ev.pointerType === "touch" && touches.has(ev.pointerId)) {
    touches.delete(ev.pointerId);
    if (touches.size < 2) pinch = null;
    if (touchTap && touches.size === 0) {
      touchTap = false;
      if (tool === "select") return selectAt(toMm(ev), false);
      if (cursor) addPoint(cursor);
      draw();
    }
    if (touches.size === 0) touchTap = false;
    return;
  } if (panDrag) { panDrag = null; board.releasePointerCapture(ev.pointerId); draw(); } });
board.addEventListener("pointerleave", ev => { if (ev.pointerType !== "touch" && !panDrag) { cursor = null; draw(); } });
board.addEventListener("contextmenu", ev => ev.preventDefault());
board.addEventListener("auxclick", ev => ev.preventDefault());
board.addEventListener("wheel", ev => {
  ev.preventDefault();
  const p = toMm(ev), f = Math.exp(Math.max(-200, Math.min(200, ev.deltaY)) * .0016);
  const w = Math.max(60, Math.min(4000, view.w * f)), k = w / view.w;
  view = { x: p[0] - (p[0] - view.x) * k, y: p[1] - (p[1] - view.y) * k, w, h: view.h * k };
  setView(); draw();
}, { passive: false });

dlg.addEventListener("cancel", ev => { ev.preventDefault(); }); // Esc diyaloğu kapatmaz, komutu bitirir
dlg.addEventListener("keydown", ev => {
  if (ev.target === valueEl) {
    if (ev.key === "Enter") { ev.preventDefault(); applyValue(valueEl.value); board.focus(); }
    else if (ev.key === "Escape") { valueEl.value = ""; board.focus(); }
    return;
  }
  if (ev.target.closest?.("button") && (ev.key === "Enter" || ev.key === " ")) return;
  const k = ev.key.toLowerCase();
  if ((ev.ctrlKey || ev.metaKey) && k === "z") { ev.preventDefault(); return undo(); }
  if ((ev.ctrlKey || ev.metaKey) && k === "y") { ev.preventDefault(); return redo(); }
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (ev.key === "Escape") { ev.preventDefault(); return pts.length ? endChain() : setTool("select"); }
  if (ev.key === "Enter") { ev.preventDefault(); return endChain(); }
  if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); return deleteSelected(); }
  if (/^[0-9.,]$/.test(ev.key) && pts.length) { ev.preventDefault(); valueEl.focus(); valueEl.value += ev.key; return; }
  const map = { l: "line", r: "rect", c: "circle", a: "carc", s: "spline" };
  if (map[k]) { ev.preventDefault(); return setTool(map[k]); }
  if (k === "f") { ev.preventDefault(); return fit(); }
  if (k === "g") { ev.preventDefault(); return toggle("grid"); }
});
function toggle(which) {
  if (which === "grid") gridOn = !gridOn; else snapOn = !snapOn;
  document.getElementById("sk-grid").setAttribute("aria-pressed", String(gridOn));
  document.getElementById("sk-snap").setAttribute("aria-pressed", String(snapOn));
  draw();
}
dlg.querySelectorAll("[data-tool]").forEach(b => b.addEventListener("click", () => setTool(b.dataset.tool)));
const actions = {
  "sk-finish": endChain, "sk-mirror": mirror, "sk-delete": deleteSelected, "sk-undo": undo, "sk-redo": redo,
  "sk-fit": fit, "sk-grid": () => toggle("grid"), "sk-snap": () => toggle("snap"),
  "sk-clear": () => { if (ents.length) { snapshot(); ents = []; selected.clear(); } endChain(); }
};
for (const id in actions) document.getElementById(id).addEventListener("click", actions[id]);

/* ---------- aç / uygula ---------- */
document.getElementById("open-editor").addEventListener("click", () => {
  ents = JSON.parse(JSON.stringify(applied));
  undoStack = []; redoStack = []; selected.clear(); pts = []; chainStart = null; cursor = null;
  dlg.showModal();
  setTool(tool === "select" ? "line" : tool);
  requestAnimationFrame(fit);
  board.focus();
});
document.getElementById("editor-cancel").addEventListener("click", () => { endChain(); dlg.close(); });
document.getElementById("sk-close").addEventListener("click", () => { endChain(); dlg.close(); });
applyBtn.addEventListener("click", () => {
  endChain();
  if (!ents.length) return;
  applied = JSON.parse(JSON.stringify(ents));
  const g = target.querySelector("g");
  g.replaceChildren(...applied.map(e => el("path", { d: pathD(e) })));
  const polys = applied.map(e => { const t = tess(e); return { c: t.closed, p: t.pts.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]) }; });
  target.dataset.polys = JSON.stringify(polys);
  const pattern = document.getElementById("pattern");
  pattern.querySelector('[value="custom"]').disabled = false;
  pattern.value = "custom";
  pattern.dispatchEvent(new Event("change"));
  dlg.close();
});
