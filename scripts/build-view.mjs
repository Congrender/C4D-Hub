// Gộp Danh mục thành tệp nhẹ cho trình duyệt. Tự chạy trước khi build; chạy tay: node scripts/build-view.mjs
// public/data/view.json: [mã, nguồn, loại, tên, nhóm, đường dẫn, tên Việt, câu tóm tắt, từ khóa, mức 0 đến 3, đường menu nếu có]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const rd = (p) => JSON.parse(readFileSync(p, "utf8")), wr = (p, o) => writeFileSync(p, JSON.stringify(o));
const cat = rd("public/data/catalog.json"), exp = rd("content/explained.json"), sum = rd("content/summary.json"), names = rd("content/names.json"), deep = new Set(rd("content/deep-ids.json"));
const where = rd("content/where.json");
const by = new Map(exp.map((e) => [e.id, e]));
const rows = cat.map(([id, src, ty, name, crumb, path]) => { const e = by.get(id), n = names[id] ?? ["", ""]; return [id, src, ty, name, crumb, path, n[0], e?.what ?? sum[id] ?? "", n[1], deep.has(id) ? 3 : e ? 2 : sum[id] ? 1 : 0, ...(where[id]?.m ? [(where[id].m[0] ? where[id].m[0] + ": " : "") + where[id].m.slice(1).join(" › ")] : [])]; });
wr("public/data/view.json", rows);
wr("public/data/pitfalls.json", exp.flatMap((e) => e.pitfalls.map(([a, b]) => [e.id, e.name, a, b])));
mkdirSync("content/gen", { recursive: true });
// Tên các mục được nhắc trong thuật ngữ và gỡ rối, để không phải tải cả Danh mục.
const text = ["glossary", "diagnose"].map((f) => readFileSync(`content/${f}.json`, "utf8")).join(" ");
const used = new Set([...text.matchAll(/"((?:c4d|rs|oc)-[a-z0-9-]+)"/g)].map((m) => m[1]));
wr("content/gen/link-names.json", Object.fromEntries(cat.filter((r) => used.has(r[0])).map((r) => [r[0], r[3]])));
wr("content/gen/home.json", ["c4d", "rs", "oc"].flatMap((s) => exp.filter((e) => e.id.startsWith(s + "-")).slice(0, 6)).map(({ id, name, what }) => ({ id, name, what })));
console.log("view.json", rows.length, "mục |", [0, 1, 2, 3].map((k) => rows.filter((r) => r[9] === k).length).join(" / "), "(chưa có / tóm tắt / giải thích / đào sâu)");
