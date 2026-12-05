/* Kirjainpelit — Offline PWA Service Worker
 * Core app shell: Stale-While-Revalidate
 * Media (/img/ and /fonts/): Precached and served Cache-First
 */
const CACHE_NAME = 'kirjainpelit-cache-v6';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './shared/palette.css',
  './shared/style.css',
  './shared/ui.js',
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
  './img/tavutus-tile.webp',
  './img/words/aurinko.webp',
  './img/words/auto.webp',
  './img/words/banaani.webp',
  './img/words/helikopteri.webp',
  './img/words/hiiri.webp',
  './img/words/jaa.webp',
  './img/words/jaatelo.webp',
  './img/words/jaateloauto.webp',
  './img/words/kala.webp',
  './img/words/kirahvi.webp',
  './img/words/kissa.webp',
  './img/words/kitara.webp',
  './img/words/koira.webp',
  './img/words/krokotiili.webp',
  './img/words/kukka.webp',
  './img/words/kuu.webp',
  './img/words/leipa.webp',
  './img/words/liikennevalot.webp',
  './img/words/lumiukko.webp',
  './img/words/luu.webp',
  './img/words/mansikka.webp',
  './img/words/muki.webp',
  './img/words/nalle.webp',
  './img/words/nappi.webp',
  './img/words/omena.webp',
  './img/words/pallo.webp',
  './img/words/paloauto.webp',
  './img/words/perhonen.webp',
  './img/words/pilvi.webp',
  './img/words/puu.webp',
  './img/words/reppu.webp',
  './img/words/sateenvarjo.webp',
  './img/words/sieni.webp',
  './img/words/sukka.webp',
  './img/words/suu.webp',
  './img/words/tahti.webp',
  './img/words/talo.webp',
  './img/words/tie.webp',
  './img/words/uuni.webp',
  './img/words/vene.webp',
  './img/words/vyo.webp'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll([...CORE_ASSETS, ...MEDIA_ASSETS]))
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

  const isMedia = /\/(img|fonts)\//.test(url.pathname);

  if (isMedia) {
    // Cache-First for static illustrations and fonts
    event.respondWith(
      caches.open(CACHE_NAME).then(async cache => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      })
    );
  } else {
    // Stale-While-Revalidate for core app shell
    event.respondWith(
      caches.open(CACHE_NAME).then(async cache => {
        const cached = await cache.match(req);
        const networkPromise = fetch(req).then(res => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => cached);
        return cached || networkPromise;
      })
    );
  }
});
