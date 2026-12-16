/* SRSC Games service worker (helps make the site installable as a phone app).
   It is deliberately small and careful:
   - It always asks the internet first, so pupils always get the newest version of every page.
   - Only if the internet is down does it fall back to a saved copy of the three menu pages.
   - It does not touch game files, audio or anything from other websites.
   If you change this file, raise the number in CACHE so phones throw away the old copies. */
const CACHE = 'srsc-menu-v1';
const SAVED = [
  './',
  './tahun-2/',
  './tahun-3/',
  './manifest.webmanifest',
  './shared/menu-btn.js',
  './shared/remote-host.js',
  './shared/install-banner.js',
  './shared/img/srsc-logo.png',
  './shared/img/favicon.png',
  './shared/img/logo-96.png',
  './shared/img/app/icon-192.png',
  './shared/img/app/icon-512.png'
].map(u => new URL(u, self.registration.scope).href);

self.addEventListener('install', e => {
  // save the menu pages; if one fails to download, install anyway (the site still works online)
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SAVED.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // remove copies from older versions of this file
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('srsc-menu-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.hash = '';
  const saved = SAVED.includes(url.href);
  // Leave everything else (games, audio, fonts, other websites) to the browser as normal
  if (!saved) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(url.href, copy)); }
      return res;
    }).catch(() => caches.match(url.href, { ignoreSearch: true }).then(r => r || Response.error()))
  );
});
