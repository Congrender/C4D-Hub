"use client";
/** Lưu toàn bộ trang để đọc khi mất mạng. Kho cùng tên với public/sw.js, đổi theo từng bản đăng. */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const V = process.env.NEXT_PUBLIC_BUILD || "dev";
export const CACHE = `c4dhub-${V}`;
const KEY = "c4dhub-offline"; // "1": người dùng muốn giữ toàn bộ trang; bản đã tải nằm ở KEY-v
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch {} };

export const supported = () => typeof navigator !== "undefined" && "serviceWorker" in navigator && "caches" in window && process.env.NODE_ENV === "production";
export const wanted = () => get(KEY) === "1";
export const complete = () => wanted() && get(`${KEY}-v`) === V;

export async function listFiles(): Promise<{ bytes: number; files: string[] }> {
  const r = await fetch(`${BASE}/offline.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error("offline.json");
  return r.json();
}
export async function saveAll(onStep?: (done: number, total: number) => void) {
  const { files } = await listFiles(), cache = await caches.open(CACHE);
  let i = 0, done = 0;
  const work = async () => {
    while (i < files.length) {
      const url = new URL(`${BASE}/${files[i++]}`, location.origin).href;
      if (!(await cache.match(url))) { const r = await fetch(url, { cache: "no-cache" }); if (!r.ok) throw new Error(url); await cache.put(url, r); }
      onStep?.(++done, files.length);
    }
  };
  await Promise.all(Array.from({ length: 6 }, work));
  put(KEY, "1"); put(`${KEY}-v`, V);
}
export async function removeAll() { put(KEY, null); put(`${KEY}-v`, null); await caches.delete(CACHE); }

export async function start() {
  if (!supported()) return;
  try {
    const reg = await navigator.serviceWorker.register(`${BASE}/sw.js?v=${encodeURIComponent(V)}`, { scope: `${BASE}/`, updateViaCache: "none" });
    // Chờ bản mới nhận việc, để tệp tải lại không đi qua kho của bản cũ.
    const next = reg.installing ?? reg.waiting;
    if (next && next.state !== "activated") await new Promise<void>((ok) => { const t = setTimeout(ok, 15000); next.addEventListener("statechange", () => { if (next.state === "activated" || next.state === "redundant") { clearTimeout(t); ok(); } }); });
    // Có bản mới thì tải lại phần đã lưu, trừ khi máy đang bật tiết kiệm dữ liệu.
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (wanted() && !complete() && navigator.onLine && !saver) await saveAll();
  } catch {}
}
