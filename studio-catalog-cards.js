import { models, catalogPattern } from "./studio-catalog-patterns.js";

const grid = document.getElementById("catalog-pattern-cards");
const filter = document.getElementById("catalog-pattern-filter");
const selection = document.getElementById("pattern");
const preview = document.getElementById("catalog-pattern-preview");
const note = document.getElementById("catalog-pattern-note");
const family = document.getElementById("catalog-pattern-family");
const search = document.getElementById("catalog-pattern-search");
const FAMILIES = {diagonal:"Çapraz",vertical:"Dikey çizgi",horizontal:"Yatay çizgi",arch:"Kemer",wave:"Dalga",lattice:"Kafes",weave:"Örgü",border:"Çerçeve",nested:"İç içe çerçeve",panel1:"Tek panel",panel2:"İki panel",panel3:"Üç panel",plain:"Düz",taper:"Daralan",lens:"Mercek",split:"Bölmeli",matrix:"Matrix",glazed:"Camlı",glazing:"Camlı",wood:"Ahşap doku"};
const categories = {lake:"Lake",panel:"Panel",pvc:"PVC",melamin:"Melamin",kaplama:"Kaplama"};
const buttons = new Map();
// Fiyat tahmini için model → kapı türü eşlemesi
window.MAYT_MODEL_TYPES = Object.fromEntries(models.map(m => [m.id, m.type]));

for (const f of [...new Set(models.map(m => m.family))].sort((a, b) => (FAMILIES[a] || a).localeCompare(FAMILIES[b] || b, "tr")))
  family?.add(new Option(FAMILIES[f] || f, f));
const norm = t => t.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
for (const model of models) {
  selection.add(new Option(model.name + " · Koleksiyon", model.id));
  const card = document.createElement("button");
  card.type = "button";
  card.dataset.model = model.id;
  const image = document.createElement("img");
  image.src = model.image;
  image.alt = "";
  image.loading = "lazy";
  image.decoding = "async";
  const title = document.createElement("strong");
  title.textContent = model.name;
  const type = document.createElement("small");
  type.textContent = categories[model.type] || model.type;
  card.append(image, title, type);
  card.addEventListener("click", () => {
    selection.value = model.id;
    selection.dispatchEvent(new Event("change", {bubbles:true}));
  });
  grid.append(card);
  buttons.set(model, card);
}

function updateCards() {
  for (const [model, card] of buttons) {
    const q = norm(search?.value.trim() || "");
    card.hidden = Boolean((filter.value && model.type !== filter.value) || (family?.value && model.family !== family.value) || (q && !norm(model.name).includes(q)));
    card.setAttribute("aria-pressed", String(model.id === selection.value));
  }
}

function showPattern() {
  updateCards();
  const paths = catalogPattern(selection.value);
  const model = models.find(item => item.id === selection.value);
  const geometry = paths.map(({pts, closed}) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg","path");
    element.setAttribute("d", "M" + pts.map(point => point.join(" ")).join("L") + (closed ? "Z" : ""));
    return element;
  });
  preview.replaceChildren(...geometry);
  preview.toggleAttribute("hidden", !model);
  note.textContent = model
    ? model.name + " seçildi. Önizleme fotoğraftaki desenin sadeleştirilmiş yorumudur."
    : "Fotoğraflar katalogdan. 2B ve 3B desenler görsel referansa dayanır.";
}

filter.addEventListener("change", updateCards);
family?.addEventListener("change", updateCards);
search?.addEventListener("input", updateCards);
selection.addEventListener("change", showPattern);
showPattern();
