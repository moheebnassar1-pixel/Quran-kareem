/* Quran Karim PWA — offline after first load (iPhone free web version) */
const CACHE = "quran-pwa-v105-2";
const CORE = [
  "./", "./index.html", "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/quran-pages-1.js", "./assets/quran-pages-2.js",
  "./assets/quran-pages-3.js", "./assets/quran-pages-4.js", "./assets/adhkar-data.js", "./assets/muyassar.json",
  "./assets/books/qisas.txt", "./assets/books/seerah.txt",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) =>
    Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // audio/tafsir streams: network as-is
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put("./index.html", copy));
      return r;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => {
    const net = fetch(req).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
