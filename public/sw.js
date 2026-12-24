/* Đọc khi mất mạng. Mỗi lần đăng bản mới, trang gọi sw.js?v=<bản> nên kho cũ tự bị thay.
   Trang: lấy từ mạng trước, mất mạng mới dùng bản đã lưu, nên không bao giờ kẹt ở bản cũ. */
const V = new URL(location.href).searchParams.get("v") || "dev";
const CACHE = `c4dhub-${V}`, FONTS = "c4dhub-fonts";
const ROOT = new URL("./", location.href).pathname;
const OFF = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Đang mất mạng</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#151517;color:#f2f2f3;font:16px/26px system-ui,sans-serif"><main style="max-width:40ch;padding:24px"><h1 style="font-size:24px;line-height:32px;margin:0 0 8px">Trang này chưa được lưu</h1><p>Máy đang mất mạng, và trang này chưa từng được mở trên máy. Các trang đã mở vẫn đọc được.</p><p>Khi có mạng, vào Cài đặt và bấm “Lưu toàn bộ” để đọc mọi trang ở bất cứ đâu.</p><p><a style="color:#8fb4ff" href="${ROOT}vi/">Về trang Tổng quan</a></p></main></body></html>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("c4dhub-") && k !== CACHE && k !== FONTS) await caches.delete(k);
  await self.clients.claim();
})()));

const save = async (name, req, res) => { if (res.ok || res.type === "opaque") await (await caches.open(name)).put(req, res.clone()).catch(() => {}); return res; };
const cacheFirst = async (name, req) => (await (await caches.open(name)).match(req)) || save(name, req, await fetch(req));
/** Khóa lưu bỏ phần ?… để trang mở từ link có tham số vẫn khớp. */
const clean = (url) => url.origin + url.pathname;
const netFirst = async (req, url) => {
  try { return await save(CACHE, clean(url), await fetch(req, { cache: "no-cache" })); }
  catch (err) { const hit = await (await caches.open(CACHE)).match(clean(url)); if (hit) return hit; if (req.mode === "navigate") return new Response(OFF, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }); throw err; }
};
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  if (url.host === "fonts.googleapis.com" || url.host === "fonts.gstatic.com") return e.respondWith(cacheFirst(FONTS, req));
  if (url.origin !== location.origin || !url.pathname.startsWith(ROOT) || url.pathname.endsWith("/offline.json") || url.pathname.endsWith("/sw.js")) return;
  if (url.pathname.startsWith(`${ROOT}_next/static/`) || url.pathname.startsWith(`${ROOT}fig/`)) return e.respondWith(cacheFirst(CACHE, req));
  e.respondWith(netFirst(req, url));
});
