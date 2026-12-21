// Keeps the grocery page on the phone so it opens at once, even with no signal.
// The list itself comes from the household Google script and is never cached here.
const CACHE = "groceries-v5";
const FILES = ["./", "./index.html", "./recipe.html", "./pantry.html", "./recipes.html", "./zxing.min.js", "./icon-180.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("groceries-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;  // the list goes straight to Google
  // show the saved page at once, and refresh the saved copy in the background
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true}).then(hit => {
    const fresh = fetch(e.request).then(res => {
      if (res.ok) c.put(e.request.url.split("?")[0], res.clone());
      return res;
    }).catch(() => hit);
    return hit || fresh;
  })));
});
