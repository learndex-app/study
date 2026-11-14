const CACHE = "learndex-v3";
const SHELL = [
    "/",
    "/index.html",
    "/manifest.webmanifest",
    "/icons/icon-180.png?v=2",
    "/icons/icon-192.png?v=2",
    "/icons/icon-512.png?v=2",
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches
            .open(CACHE)
            .then((cache) => cache.addAll(SHELL))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE)
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;

    if (event.request.mode === "navigate") {
        event.respondWith(
            fetch(event.request)
                .then((response) => {
                    const copy = response.clone();
                    void caches
                        .open(CACHE)
                        .then((cache) => cache.put(event.request, copy));
                    return response;
                })
                .catch(() =>
                    caches
                        .match(event.request)
                        .then(
                            (cached) => cached || caches.match("/index.html"),
                        ),
                ),
        );
        return;
    }

    event.respondWith(
        caches.match(event.request).then(
            (cached) =>
                cached ||
                fetch(event.request).then((response) => {
                    if (response.ok) {
                        const copy = response.clone();
                        void caches
                            .open(CACHE)
                            .then((cache) => cache.put(event.request, copy));
                    }
                    return response;
                }),
        ),
    );
});
