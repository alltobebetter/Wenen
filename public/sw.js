/* 纸上 Wenen 离线缓存（v3）：网络优先，断网才回退缓存——
   未版本化的 app.js/style.css 若用 cache-first 会永远端旧版（经典 stale bug），
   故同源请求一律先走网络并顺手更新缓存，离线时才用缓存兜底 */
const CACHE = "wenen-v3";
const SHELL = [
  "/",
  "/index.html",
  "/style.css",
  "/app.js",
  "/i18n.js",
  "/manifest.webmanifest",
  "/icons/icon.svg",
  "/fonts/newsreader-latin.woff2",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches
            .open(CACHE)
            .then((cache) => cache.put(event.request, copy))
            .catch(() => {
              /* 配额不足等写入失败直接吞掉，不影响本次响应 */
            });
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(event.request, { ignoreSearch: true });
        if (hit) return hit;
        if (event.request.mode === "navigate") return caches.match("/index.html");
        return Response.error();
      })
  );
});
