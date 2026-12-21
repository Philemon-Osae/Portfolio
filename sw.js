const CACHE = "phil-quiz-v10-1";
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(["./", "./quiz.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./profile.jpg"])));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((key) => { if (key !== CACHE) return caches.delete(key); }))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.url.includes("quiz.html")) {
    e.respondWith(fetch(e.request).then((res) => { const copy = res.clone(); caches.open(CACHE).then((cache) => cache.put(e.request, copy)); return res; }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request)));
});