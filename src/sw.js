// The deploy script (scripts/stage.ts) replaces "dev" with a hash of the site
// files: each deploy changes this file, so the browser installs the new worker,
// which saves a new offline copy and deletes the old one.
const CACHE_VERSION = "dev";

const CACHE_PREFIX = "wordle-";
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

// Relative to this file, so the game works under any path.
const ASSETS = [
  "./",
  "./index.html",
  "./app.webmanifest",
  "./style.css",
  "./words.js",
  "./score.js",
  "./script.js",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

const sw = /** @type {ServiceWorkerGlobalScope} */ (/** @type {unknown} */ (self));

sw.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        // "reload" skips the HTTP cache, so a new version never stores old files.
        cache.addAll(ASSETS.map((url) => new Request(url, { cache: "reload" })))
      )
      .then(() => sw.skipWaiting())
  );
});

sw.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => sw.clients.claim())
  );
});

/**
 * @param {Request} request
 * @returns {Promise<Response | undefined>}
 */
async function fromCache(request) {
  const cache = await caches.open(CACHE_NAME);
  const navigate = request.mode === "navigate";
  const response = await cache.match(request, { ignoreSearch: navigate });
  return response || (navigate ? cache.match("./") : undefined);
}

/** @param {Request} request */
async function networkFirst(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const cached = await fromCache(request);
    if (cached) {
      return cached;
    }
    throw error;
  }
}

// Online, every file comes from the network, as if there were no worker;
// the cache is only the offline copy.
sw.addEventListener("fetch", (event) => {
  const request = event.request;
  if (
    request.method === "GET" &&
    new URL(request.url).origin === sw.location.origin
  ) {
    event.respondWith(networkFirst(request));
  }
});
