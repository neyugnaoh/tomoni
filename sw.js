/* Service worker — app shell + data + media caching.
 * - media:  cache-first (immutable, keyed by id)
 * - data/*: network-first (so GitHub Pages updates propagate), cache fallback offline
 * - shell:  stale-while-revalidate (fast load, updates next visit)
 * Bump VERSION when you change cached shell files.
 */
const VERSION = "jl-v73";
const KVG_CACHE = "jl-kanjivg"; // stroke-order SVGs: immutable, survive version bumps
const SHELL = [
  "./", "./index.html", "./styles.css", "./app.js", "./reading.js",
  "./lib/lifeos-config.js", "./lib/lifeos-link.js",
  "./data/vocab.js", "./data/bundled.js", "./data/n5-kanji.js", "./data/kanji-extra.js", "./data/exercises.js",
  "./manifest.json", "./icon.svg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== KVG_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  if (url.pathname.includes("/exercises-local/")) return; // audio: let the browser handle (Range requests), never cache

  // KanjiVG stroke SVGs (jsDelivr): cache-first so writing practice works offline after first view.
  if (url.hostname === "cdn.jsdelivr.net" && url.pathname.includes("/KanjiVG/")) {
    e.respondWith(caches.open(KVG_CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }

  // Media: cache-first (files never change — keyed by id).
  // Only cache successful responses, so a transient 404 (e.g. an image fetched
  // before it was added) never gets stuck in the cache.
  if (url.pathname.includes("/media/")) {
    e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }

  // Data (vocab/bundled): network-first so content updates show up, cache fallback offline.
  if (sameOrigin && url.pathname.includes("/data/")) {
    e.respondWith(
      fetch(req).then((res) => { if (res && res.ok) caches.open(VERSION).then((c) => c.put(req, res.clone())); return res; })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Shell + everything else: stale-while-revalidate.
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && res.ok && sameOrigin) caches.open(VERSION).then((c) => c.put(req, res.clone()));
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
