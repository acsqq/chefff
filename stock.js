let stock = load("stock", {});

function freezer() {
  const rows = RECIPES.map(r => {
    const n = stock[r.id] || 0;
    const status = n === 0 ? "Out" : n === 1 ? "Low" : "";
    return `<div class="step"><span>${r.name}${status ? `<span class="tag">${status}</span>` : ""}</span>
      <button data-stock="${r.id}" data-by="-1" aria-label="Used one ${r.name}">−</button><b>${n}</b>
      <button data-stock="${r.id}" data-by="1" aria-label="Added one ${r.name}">+</button></div>`;
  }).join("");
  const total = RECIPES.reduce((sum, r) => sum + (stock[r.id] || 0), 0);
  return `<h1>In the freezer</h1><p class="muted">${total} ${total === 1 ? "kit" : "kits"}. Tap + when you pack one and − when you cook one.</p>${rows}`;
}
