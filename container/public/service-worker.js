// const CACHE_NAME = 'pwa-cache-v1';
// const urlsToCache = [
//     '/',
//     '/index.html',
//     '/static/js/bundle.js',
//     '/static/css/main.css',
//     '/manifest.json',
//     '/images/icon-192x192.png',
//     '/images/icon-512x512.png',
//     '/images/icon-maskable-192x192.png'
// ];

// self.addEventListener("install", (event) => {
//     event.waitUntil(
//         caches.open("app-cache-v1").then((cache) =>
//             cache.addAll(["/", "/index.html", "/manifest.json"])
//         )
//     );
//     self.skipWaiting();
// });

// self.addEventListener("activate", (event) => {
//     event.waitUntil(self.clients.claim());
// });

// self.addEventListener("fetch", (event) => {
//     event.respondWith(
//         caches.match(event.request).then((response) => {
//             return response || fetch(event.request);
//         })
//     );
// });


// service-worker.js

// Minimal service worker to allow PWA installation
self.addEventListener("install", (event) => {
    self.skipWaiting(); // Take control immediately
});

self.addEventListener("activate", (event) => {
    self.clients.claim(); // Start controlling all pages immediately
});

// No fetch listener, no caching, no offline support
