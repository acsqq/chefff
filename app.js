const app = document.getElementById("app");
let filter = "All", rice = 0;
const list = (items, frozen) => items.map(x => `<li>${x}${frozen ? '<span class="tag">FROZEN</span>' : ""}</li>`).join("");
const chips = (attr, options, current) => `<div class="chips">${options.map(([v, label]) =>
  `<button data-${attr}="${v}" aria-pressed="${v == current}">${label}</button>`).join("")}</div>`;

function home() {
  return `<h1>What are we cooking?</h1>` +
    chips("filter", [["All", "All"], ["Lunch", "Lunch (lighter)"], ["Dinner", "Dinner (heavier)"]], filter) +
    `<div class="grid">` + RECIPES.filter(r => filter == "All" || r.meal == filter).map(r =>
      `<a class="tile" href="#${r.id}"><span class="cover" style="--c:${r.color};--img:url(images/${r.id}.jpg)">${r.meal}</span><b>${r.name}</b><small>${r.mins} min · ${r.kcal} kcal</small></a>`
    ).join("") + `</div>`;
}

function recipe(r) {
  return `<div class="hero" style="--c:${r.color};--img:url(images/${r.id}.jpg)">${r.meal}<h1>${r.name}</h1></div>
  <div class="stats"><div><b>${r.mins} min</b>approx. cook</div><div><b>1</b>serving</div><div><b id="total">${r.kcal + rice}</b>kcal approx.</div></div>
  ${r.note ? `<p class="muted">${r.note}</p>` : ""}
  <h2>Add rice?</h2>${chips("rice", [[0, "No rice"], [100, "+100 kcal (~75g)"], [150, "+150 kcal (~115g)"], [200, "+200 kcal (~155g)"]], rice)}
  <h2>Ingredients</h2><ul class="ing">${list(r.frozen, true)}${list(r.fresh)}</ul>
  <h2>Method</h2><ol>${list(r.steps)}</ol>
  <div class="float"><a href="${r.tiktok}" target="_blank" rel="noopener">▶ Watch on TikTok</a></div>`;
}

function freezeDay() {
  return `<h1>Freeze day</h1>` + RECIPES.map(r => `<h2>${r.name}</h2><ul>${list(r.frozen)}</ul>`).join("") +
    `<h2>Tips</h2><ul><li>Label each bag with the dish and date, and freeze it flat.</li><li>Keep raw meat in its own bag.</li><li>Use within about 3 months for best quality.</li><li>Add eggs and soft or silken tofu fresh.</li></ul>`;
}

function show() {
  const h = location.hash.slice(1), r = RECIPES.find(x => x.id == h);
  app.innerHTML = r ? recipe(r) : h == "freeze-day" ? freezeDay() : home();
}

app.addEventListener("click", e => {
  const b = e.target.closest("button"), li = e.target.closest(".ing li");
  if (li) li.classList.toggle("done");
  if (!b) return;
  if (b.dataset.filter) { filter = b.dataset.filter; show(); }
  if (b.dataset.rice) {
    rice = Number(b.dataset.rice);
    b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x == b));
    document.getElementById("total").textContent = RECIPES.find(r => r.id == location.hash.slice(1)).kcal + rice;
  }
});
addEventListener("hashchange", () => { rice = 0; show(); scrollTo(0, 0); });
show();
