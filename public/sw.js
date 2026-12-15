// Keeps the app working without internet after the first visit.
// Pages: newest from the network, saved copy when offline.
// Files in /assets/ have a hash in their name, so a saved copy is always right.
const CACHE = 'mindgarden-1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

const fetchAndKeep = async (request) => {
  const answer = await fetch(request);
  if (answer.ok) (await caches.open(CACHE)).put(request, answer.clone());
  return answer;
};

self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const hashed = url.pathname.includes('/assets/');
  e.respondWith(
    hashed
      ? caches.match(request).then((hit) => hit || fetchAndKeep(request))
      : fetchAndKeep(request).catch(async () => (await caches.match(request, { ignoreSearch: true })) || Response.error())
  );
});
