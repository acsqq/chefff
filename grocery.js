// [name, quantity, unit, section]. Quantity 0 means "check your pantry".
const NEEDS = {
  soup: [["Eggs",1,"","Protein"],["Tofu skin (tau kee)",85,"g","Protein"],["Tomato",1,"","Veg & dairy"],["Spinach",1,"cup","Veg & dairy"],["Garlic",0,"","Veg & dairy"],["Chicken bone broth",1,"serving","Pantry"],["Soy sauce",1,"tbsp","Pantry"],["Hoisin",1,"tbsp","Pantry"],["Sugar",1,"tsp","Pantry"],["Dashi powder",0,"","Pantry"]],
  pork: [["Sliced pork collar",140,"g","Protein"],["Cabbage",140,"g","Veg & dairy"],["Onion",15,"g","Veg & dairy"],["Enoki",50,"g","Veg & dairy"],["Dashi powder",0,"","Pantry"],["Fish sauce",0.5,"tbsp","Pantry"],["Chilli crunch (optional)",1,"tsp","Pantry"],["Ponzu (optional)",1,"tbsp","Pantry"]],
  gratin: [["Eggs",2,"","Protein"],["Silken/soft tofu",150,"g","Protein"],["Mozzarella",1,"handful","Veg & dairy"],["Tomato pasta sauce",5,"tbsp","Pantry"]],
  tofu: [["Sliced pork collar",170,"g","Protein"],["Silken/soft tofu",200,"g","Protein"],["Eggs",2,"","Protein"],["Soy sauce",1,"tbsp","Pantry"],["Ketchup",1,"tbsp","Pantry"],["Cornstarch",0.5,"tsp","Pantry"]],
  napa: [["Tofu puffs (tau pok)",8,"pcs","Protein"],["Napa cabbage",340,"g","Veg & dairy"],["Garlic",0,"","Veg & dairy"],["Soy sauce",1,"tbsp","Pantry"],["Oyster sauce",1,"tbsp","Pantry"],["Chilli powder",0,"","Pantry"]],
  eggs: [["Eggs",2,"","Protein"],["Silken/soft tofu",300,"g","Protein"],["Green onion",0,"","Veg & dairy"],["Soy sauce",1,"tbsp","Pantry"],["Sesame oil",1,"tsp","Pantry"],["Sesame seeds",0,"","Pantry"]]
};

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
let servings = load("servings", { soup: 1, pork: 1, gratin: 1, tofu: 1, napa: 1, eggs: 1 });
let ticked = load("ticked", {});

const box = (key, label) =>
  `<label class="check"><input type="checkbox" data-tick="${key}" ${ticked[key] ? "checked" : ""}><span>${label}</span></label>`;

function totals() {
  const all = {};
  for (const [id, needs] of Object.entries(NEEDS)) {
    const n = servings[id];
    if (!n) continue;
    for (const [name, qty, unit, section] of needs) {
      all[name] = all[name] || { qty: 0, unit, section };
      all[name].qty += qty * n;
    }
  }
  return all;
}

// Used by both Groceries and Pack, so the two always show the same servings.
function steppers() {
  return RECIPES.map(r => `<div class="step"><span>${r.name}</span>
    <button data-meal="${r.id}" data-by="-1" aria-label="Fewer ${r.name}">−</button><b>${servings[r.id]}</b>
    <button data-meal="${r.id}" data-by="1" aria-label="More ${r.name}">+</button></div>`).join("");
}

function groceries() {
  const all = Object.entries(totals());
  const sections = ["Protein", "Veg & dairy", "Pantry"].map(s => {
    const items = all.filter(([, v]) => v.section === s);
    if (!items.length) return "";
    return `<h2>${s}</h2>` + items.map(([name, v]) =>
      box("buy:" + name, v.qty ? `${name} <em>${v.qty}${v.unit === "g" ? "g" : " " + v.unit}</em>` : name)).join("");
  }).join("");
  return `<h1>Groceries</h1><p class="muted">How many of each meal are you making?</p>${steppers()}
    ${sections || '<p class="muted">Add a meal to see its groceries.</p>'}
    <div class="chips"><button data-clear="buy:">Untick all</button></div>`;
}

function freezeDay() {
  const kits = RECIPES.filter(r => servings[r.id]).map(r => {
    const n = servings[r.id];
    const contents = r.frozen.map(item => `<li>${item}</li>`).join("");
    const boxes = Array.from({ length: n }, (_, i) => box(`kit:${r.id}:${i}`, `Portion ${i + 1} of ${n} packed`)).join("");
    return `<h2>${r.name} <small class="muted">× ${n}</small></h2><p class="muted">In each portion:</p><ul>${contents}</ul>${boxes}`;
  }).join("");
  return `<h1>Freeze day checklist</h1><p class="muted">How many of each meal are you packing?</p>${steppers()}
    ${kits || '<p class="muted">Add a meal to see what to pack.</p>'}
    <h2>Finish</h2>${box("kit:label", "Label each bag with dish and date")}${box("kit:flat", "Freeze flat, raw meat in its own bag")}
    <p class="muted">Use within about 3 months. Add eggs and soft or silken tofu fresh.</p>
    <div class="chips"><button data-clear="kit:">Untick all</button></div>`;
}
