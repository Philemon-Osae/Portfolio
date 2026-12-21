const CACHE = "phil-quiz-v2";
const FILES = ["./", "./quiz.html", "./manifest.json", "./profile.jpg"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});
self.addEventListener("fetch", (e) => {
  e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request)));
});