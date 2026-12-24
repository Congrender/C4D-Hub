// Chạy sau next build: ghi out/offline.json, danh sách tệp cho nút "Lưu toàn bộ" trong Cài đặt.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
let bytes = 0;
const files = walk("out").map((f) => relative("out", f)).filter((f) => /^(vi\/.*index\.html|index\.html|_next\/static\/.*\.(js|css|woff2?)|fig\/.*|data\/.*)$/.test(f)).map((f) => {
  const b = readFileSync(join("out", f)); bytes += /\.(webp|woff2?|png)$/.test(f) ? b.length : gzipSync(b).length;
  return f.replace(/index\.html$/, "");
});
writeFileSync("out/offline.json", JSON.stringify({ bytes, files }));
console.log(`offline.json: ${files.length} tệp, khoảng ${(bytes / 1e6).toFixed(1)} MB khi tải.`);
