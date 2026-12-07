/* Kirjainpelit — Offline PWA Service Worker
 * Versioned Cache-First for precached static assets (zero per-navigation network storms)
 * Instant cached HTML + non-blocking background revalidation on document navigations
 */
const CACHE_NAME = 'kirjainpelit-cache-v10';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './shared/palette.css',
  './shared/style.css',
  './shared/ui.js',
  './shared/hub-icons.js',
  './shared/audio.js',
  './shared/words.js',
  './shared/art.js',
  './shared/scheduler.js',
  './shared/games.js',
  './games/tavutus/',
  './games/tavutus/index.html',
  './games/tavutus/style.css',
  './games/tavutus/app.js'
];

const MEDIA_ASSETS = [
  './fonts/andika-regular.woff2',
  './fonts/andika-bold.woff2',
  './img/words/banaani.webp',
  './img/words/helikopteri.webp',
  './img/words/jaateloauto.webp',
  './img/words/kirahvi.webp',
  './img/words/kissa.webp',
  './img/words/kitara.webp',
  './img/words/koira.webp',
  './img/words/krokotiili.webp',
  './img/words/kuu.webp',
  './img/words/liikennevalot.webp',
  './img/words/lumiukko.webp',
  './img/words/luu.webp',
  './img/words/omena.webp',
  './img/words/paloauto.webp',
  './img/words/perhonen.webp',
  './img/words/pilvi.webp',
  './img/words/puu.webp',
  './img/words/sateenvarjo.webp',
  './img/words/sukka.webp',
  './img/words/vene.webp'
];

let cachePromise = null;
function getCache() {
  if (!cachePromise) {
    cachePromise = caches.open(CACHE_NAME);
  }
  return cachePromise;
}

self.addEventListener('install', event => {
  event.waitUntil(
    getCache().then(cache => cache.addAll([...CORE_ASSETS, ...MEDIA_ASSETS]))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isDocument = req.mode === 'navigate'
    || req.destination === 'document'
    || url.pathname.endsWith('/')
    || url.pathname.endsWith('.html');

  event.respondWith(
    getCache().then(async cache => {
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) {
        if (isDocument) {
          event.waitUntil(
            fetch(req).then(res => {
              if (res && res.ok) return cache.put(req, res.clone());
            }).catch(() => {})
          );
        }
        return cached;
      }

      const res = await fetch(req);
      if (res && res.ok) {
        event.waitUntil(cache.put(req, res.clone()));
      }
      return res;
    })
  );
});
