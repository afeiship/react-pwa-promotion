/* 文档站的 Service Worker。
 *
 * 静态文件 + 构建期打版本号（scripts/stamp.mjs 把 __BUILD_ID__ 换成构建指纹）：
 * SW 脚本内容一变，浏览器就会装新的 worker 并停在 waiting 状态，
 * 这正是 @jswork/react-pwa-promotion 弹出「新版本已就绪」的触发条件。
 * 所以千万不要在这里调用 skipWaiting()，等用户点按钮走 message 通道。
 */
const BUILD = '__BUILD_ID__';
const CACHE = `docs-${BUILD}`;
const SHELL = ['./', './manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE && key.startsWith('docs-')).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  const type = typeof event.data === 'string' ? event.data : event.data?.type;
  if (type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 页面导航：网络优先，断网时回退到缓存里的同一路径或首页外壳
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          void caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || (await caches.match(new URL('./', self.location).href)) || Response.error();
        }),
    );
    return;
  }

  // 静态资源：先给缓存、同时后台更新，资源名带 hash 所以不会串版本
  if (/\.(?:js|css|png|svg|woff2?|webmanifest)$/.test(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((response) => {
            if (response.ok) void cache.put(request, response.clone());
            return response;
          })
          .catch(() => null);
        return cached || (await network) || Response.error();
      })(),
    );
  }
});
