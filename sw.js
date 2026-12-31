// Raise VERSION on every release: it is what makes installed phones download the new files.
const VERSION = 'truco-v11';
const FILES = [
  './',
  'manifest.webmanifest',
  'css/styles.css',
  'js/app.js',
  'js/board.js',
  'js/burn.js',
  'js/drag.js',
  'js/fireworks.js',
  'js/score.js',
  'js/sound.js',
  'js/theme.js',
  'img/madera-cedro.svg',
  'img/madera-clasica.svg',
  'img/madera-roble.svg',
  'img/pano.svg',
  'audio/pay-per-view.mp3',
  'icons/icon.svg',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((key) => key.startsWith('truco-') && key !== VERSION);
    await Promise.all(old.map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const page = request.mode === 'navigate' ? './' : request;
    return (await cache.match(page, { ignoreSearch: true })) ?? fetch(request);
  })());
});
