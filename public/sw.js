// Plain JavaScript: this file is served as-is, it is not compiled.
const SHELL_CACHE = "together-shell-v9";
const STATIC_CACHE = "together-static-v1";
const STATIC_CACHE_LIMIT = 150;
const SHELL_URLS = [
  "/manifest.webmanifest",
  "/icons/icon-144.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
];
const KNOWN_CACHES = [SHELL_CACHE, STATIC_CACHE];

function isShellAsset(pathname) {
  return SHELL_URLS.includes(pathname) || pathname.startsWith("/icons/");
}

// `next dev` reuses chunk names between edits, so only cache them on deployed builds.
const IS_LOCAL_DEV = ["localhost", "127.0.0.1", "[::1]"].includes(self.location.hostname);

// Build output under /_next/static/ has content-hashed names and never changes.
function isImmutableAsset(pathname) {
  return !IS_LOCAL_DEV && pathname.startsWith("/_next/static/");
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) {
    return;
  }
  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }

  const response = await fetch(request);
  if (response.ok && response.type === "basic") {
    const copy = response.clone();
    caches
      .open(cacheName)
      .then((cache) => cache.put(request, copy))
      .then(() => (cacheName === STATIC_CACHE ? trimCache(STATIC_CACHE, STATIC_CACHE_LIMIT) : undefined))
      .catch(() => {});
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => !KNOWN_CACHES.includes(key)).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data?.json() ?? {};
  } catch {
    payload = { body: event.data?.text() };
  }

  const title = typeof payload.title === "string" ? payload.title : "Together";
  const body = typeof payload.body === "string" ? payload.body : "New message";
  const url = typeof payload.url === "string" ? payload.url : "/chat";
  const tag = typeof payload.tag === "string" ? payload.tag : "together-chat";

  event.waitUntil(
    (async () => {
      await self.registration.showNotification(title, {
        body,
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-144.png",
        tag,
        data: { url },
        renotify: true,
      });

      if (typeof payload.badge === "number" && "setAppBadge" in navigator) {
        await navigator.setAppBadge(payload.badge).catch(() => {});
      }
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(event.notification.data?.url ?? "/chat", self.location.origin).href;

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const client = windows.find((item) => "focus" in item);

      if (!client) {
        await self.clients.openWindow(targetUrl);
        return;
      }

      // Open the screen the notification is about, not whatever page was left open.
      if (client.url !== targetUrl && "navigate" in client) {
        try {
          await client.navigate(targetUrl);
        } catch {
          // navigate() is refused for uncontrolled clients; focusing is still useful.
        }
      }
      await client.focus();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Documents, RSC payloads and API calls go straight to the network (no respondWith).
  if (isImmutableAsset(url.pathname)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (isShellAsset(url.pathname)) {
    event.respondWith(cacheFirst(request, SHELL_CACHE));
  }
});
