// Network first, so updates show up; the saved copy is used when offline.
const CACHE = "chefff-v5";
const FILES = ["./", "index.html", "style.css?v=4", "recipes.js", "grocery.js", "stock.js", "app.js?v=3", "images/logo.svg", "images/soup.svg", "images/pork.svg", "images/gratin.svg", "images/tofu.svg", "images/napa.svg", "images/eggs.svg",
  "manifest.webmanifest", "icons/icon.svg", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(res => {
      if (res.ok) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
