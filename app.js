const app = document.getElementById("app");
let filter = "All", rice = 0;
const list = (items, frozen) => items.map(x => `<li>${x}${frozen ? '<span class="tag">FROZEN</span>' : ""}</li>`).join("");
const chips = (attr, options, current) => `<div class="chips">${options.map(([v, label]) =>
  `<button data-${attr}="${v}" aria-pressed="${v == current}">${label}</button>`).join("")}</div>`;

function home() {
  return `<h1>What are we cooking?</h1>` +
    chips("filter", [["All", "All"], ["Lunch", "Lunch (lighter)"], ["Dinner", "Dinner (heavier)"]], filter) +
    `<div class="grid">` + RECIPES.filter(r => filter == "All" || r.meal.includes(filter)).map(r =>
      `<a class="tile" href="#${r.id}"><span class="cover" style="--c:${r.color};--img:url(images/${r.id}.svg)"><i>${r.meal}</i></span><b>${r.name}</b><small>${r.mins} min · ${r.kcal} kcal</small></a>`
    ).join("") + `</div>`;
}

function recipe(r) {
  return `<div class="hero" style="--c:${r.color};--img:url(images/${r.id}.svg)"></div><p class="muted">${r.meal}</p><h1>${r.name}</h1>
  <div class="stats"><div><b>${r.mins} min</b>approx. cook</div><div><b>1</b>serving</div><div><b id="total">${r.kcal + rice}</b>kcal approx.</div></div>
  ${r.note ? `<p class="muted">${r.note}</p>` : ""}
  <h2>Add rice?</h2>${chips("rice", [[0, "No rice"], [100, "+100 kcal (~75g)"], [150, "+150 kcal (~115g)"], [200, "+200 kcal (~155g)"]], rice)}
  <h2>Ingredients</h2><ul class="ing">${list(r.frozen, true)}${list(r.fresh)}</ul>
  <h2>Method</h2><ol>${list(r.steps)}</ol>
  <div class="float"><a href="${r.tiktok}" target="_blank" rel="noopener">▶ Watch on TikTok</a></div>`;
}

function show() {
  const h = location.hash.slice(1), r = RECIPES.find(x => x.id == h);
  app.innerHTML = r ? recipe(r) : h == "freeze-day" ? freezeDay() : h == "groceries" ? groceries() : h == "freezer" ? freezer() : home();
}

app.addEventListener("click", e => {
  const b = e.target.closest("button"), li = e.target.closest(".ing li");
  if (li) li.classList.toggle("done");
  if (!b) return;
  if (b.dataset.meal) {
    servings[b.dataset.meal] = Math.max(0, Math.min(14, servings[b.dataset.meal] + Number(b.dataset.by)));
    save("servings", servings);
    for (const k in ticked) if (k.startsWith("buy:")) delete ticked[k];
    save("ticked", ticked);
    show();
  }
  if (b.dataset.stock) {
    stock[b.dataset.stock] = Math.max(0, (stock[b.dataset.stock] || 0) + Number(b.dataset.by));
    save("stock", stock);
    show();
  }
  if (b.dataset.clear) {
    for (const k in ticked) if (k.startsWith(b.dataset.clear)) delete ticked[k];
    save("ticked", ticked);
    show();
  }
  if (b.dataset.filter) { filter = b.dataset.filter; show(); }
  if (b.dataset.rice) {
    rice = Number(b.dataset.rice);
    b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x == b));
    document.getElementById("total").textContent = RECIPES.find(r => r.id == location.hash.slice(1)).kcal + rice;
  }
});
app.addEventListener("change", e => {
  const key = e.target.dataset.tick;
  if (!key) return;
  ticked[key] = e.target.checked;
  save("ticked", ticked);
});
addEventListener("hashchange", () => { rice = 0; show(); scrollTo(0, 0); });
show();

// Offline support (GitHub Pages only; ignored where service workers are blocked).
try { navigator.serviceWorker.register("sw.js").catch(() => {}); } catch {}
