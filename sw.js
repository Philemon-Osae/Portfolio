
const CACHE_NAME = "phil-quiz-v9";

const APP_FILES = [
  "./",
  "./quiz.html",
  "./manifest.json",
  "./profile.jpg"
];

// Install and cache essential app files
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        for (const file of APP_FILES) {
          try {
            await cache.add(file);
          } catch (error) {
            console.warn("Could not cache:", file, error);
          }
        }
      })
      .then(() => self.skipWaiting())
  );
});

// Activate and remove older versions of this app's cache
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("phil-quiz-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Handle network and offline requests
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Only handle requests from this app's origin
  if (url.origin !== self.location.origin) return;

  // Navigation: network first, then offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          return (
            await caches.match(request) ||
            await caches.match("./quiz.html")
          );
        })
    );

    return;
  }

  // Static files: cache first, then network
  event.respondWith(
    caches.match(request)
      .then((cached) => cached || fetch(request))
  );
});
