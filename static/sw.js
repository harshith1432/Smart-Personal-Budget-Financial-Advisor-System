const CACHE_NAME = 'smartbudget-v2';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/dashboard.html',
    '/css/style.css',
    '/js/auth.js',
    '/js/app.js',
    '/js/charts.js',
    '/manifest.json'
];

// Install event
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// Fetch event
self.addEventListener('fetch', (event) => {
    // We don't want to intercept API calls right now, only static assets
    if (event.request.url.includes('/auth') || event.request.url.includes('/expenses') || event.request.url.includes('/budgets') || event.request.url.includes('/ai') || event.request.url.includes('/analytics')) {
        return;
    }

    event.respondWith(
        fetch(event.request).catch(() => {
            return caches.match(event.request);
        })
    );
});
