// Kiểm tra trước khi đăng: dữ liệu trong content/, rồi trang đã build trong out/.
// Chạy: npm run build && npm test. Có BASE_PATH thì dùng đúng giá trị lúc build.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const base = process.env.BASE_PATH || "";
const errs = [];
const bad = (where, what) => errs.push(`${where}: ${what}`);
const json = (f) => JSON.parse(readFileSync(`content/${f}.json`, "utf8"));
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

// 1. Dữ liệu
const exp = json("explained"), deep = json("deep"), deepIds = json("deep-ids"), topics = json("topics").topics;
const list = Array.isArray(exp) ? exp : Object.entries(exp).map(([id, v]) => ({ id, ...v }));
const ids = new Set(list.map((e) => e.id));
const sums = json("summary");
const lessons = new Set(json("lessons").map((l) => l.id));
if (ids.size !== list.length) bad("explained", "có mã bị trùng");
for (const e of list) {
  if (!/^(c4d|rs|oc)-/.test(e.id)) bad(e.id, "mã phải bắt đầu bằng c4d-, rs- hoặc oc-");
  for (const r of e.related ?? []) { if (!ids.has(r) && !sums[r]) bad(e.id, `liên quan tới mục không có: ${r}`); if (r === e.id) bad(e.id, "liên quan tới chính nó"); }
  for (const l of e.lessons ?? []) if (!lessons.has(l)) bad(e.id, `bài không có: ${l}`);
  if (e.pair && !ids.has(e.pair)) bad(e.id, `cặp không có: ${e.pair}`);
}
// Lộ trình: mỗi bài thuộc đúng một module, có mặt ở ít nhất một lộ trình, học đúng thứ tự.
const LS = json("lessons"), mods = new Set(json("modules").map((m) => m.id)), tracks = json("tracks"), rubrics = json("rubrics"), warn = [];
const has = (id) => existsSync(`content/lessons/${id}.vi.mdx`), pre = (id) => has(id) ? JSON.parse(/^prerequisites:\s*(\[.*\])/m.exec(readFileSync(`content/lessons/${id}.vi.mdx`, "utf8"))?.[1] ?? "[]") : [];
if (lessons.size !== LS.length) bad("lessons", "có mã bài bị trùng");
for (const l of LS) { if (!mods.has(l.module)) bad(l.id, `module không có: ${l.module}`); if (has(l.id) && !l.sources.length) bad(l.id, "bài đã viết nhưng chưa khai nguồn"); for (const p of pre(l.id)) if (!lessons.has(p)) bad(l.id, `bài cần học trước không có: ${p}`); if (l.module === "du-an" && has(l.id) && !rubrics[l.id]) bad(l.id, "dự án chưa có bảng tự chấm"); }
for (const m of mods) { const n = LS.filter((l) => l.module === m).length; if (n > 14) warn.push(`module ${m} có ${n} bài, nên tách`); }
const main = new Map(tracks.map((t) => [t.id, t.stages.flatMap((s) => s.l)]));
for (const t of tracks) {
  const ls = main.get(t.id); if (new Set([...ls, ...t.extra]).size !== ls.length + t.extra.length) bad(t.id, "có bài bị lặp trong lộ trình");
  for (const id of [...ls, ...t.extra]) if (!lessons.has(id)) bad(t.id, `bài không có: ${id}`);
  if (!ls.some((id) => LS.find((l) => l.id === id)?.module === "du-an")) bad(t.id, "lộ trình chưa có dự án");
  ls.forEach((id, i) => { for (const p of pre(id)) { const j = ls.indexOf(p); if (j > i) bad(t.id, `${p} phải học trước ${id}`); } });
}
for (const [a, x] of main) for (const [b, y] of main) if (a < b) { const r = x.filter((id) => y.includes(id)).length / Math.min(x.length, y.length); if (r > 0.65) warn.push(`${a} và ${b} trùng nhau ${Math.round(r * 100)}%`); }
for (const id of lessons) if (!tracks.some((t) => main.get(t.id).includes(id) || t.extra.includes(id))) bad(id, "chưa thuộc lộ trình nào");
// Bài tập riêng theo lộ trình: bài nào có thì phải có cho mọi lộ trình đang dùng bài đó.
const practice = json("practice"), body = (id) => has(id) ? readFileSync(`content/lessons/${id}.vi.mdx`, "utf8") : "";
for (const [id, set] of Object.entries(practice)) { if (!body(id).includes("<Practice />")) bad(id, "có bài tập riêng nhưng trong bài chưa đặt <Practice />"); for (const t of tracks) { const use = main.get(t.id).includes(id); if (use && !set[t.id]) bad(id, `thiếu bài tập cho lộ trình ${t.id}`); } for (const t of Object.keys(set)) if (!main.has(t)) bad(id, `bài tập cho lộ trình không có: ${t}`); }
for (const id of lessons) if (body(id).includes("<Practice />") && !practice[id]) bad(id, "đặt <Practice /> nhưng chưa có bài tập trong practice.json");
const ic = json("icons"), shared = new Map(Object.entries(ic.share).flatMap(([k, v]) => v.split(" ").map((x) => [x, k]))), sprite = existsSync(`public/fig/icons-${ic.v}.svg`) ? readFileSync(`public/fig/icons-${ic.v}.svg`, "utf8") : "";
if (!sprite) bad("icons", "thiếu tệp icon, chạy python3 scripts/build-icons.py");
else for (const r of JSON.parse(readFileSync("public/data/catalog.json", "utf8"))) if (!ic.group[r[2]] || !sprite.includes(`id="${shared.get(r[0]) ?? r[0]}"`)) bad(r[0], "thiếu icon, chạy python3 scripts/build-icons.py");
for (const id of json("where-tested").ids) if (!json("where")[id]) bad(id, "đã thử nhưng không còn đường tới lệnh");
for (const [id, w] of Object.entries(json("where"))) { if (!JSON.parse(readFileSync("public/data/catalog.json", "utf8")).some((r) => r[0] === id)) bad(id, "có đường tới lệnh nhưng không có trong Danh mục"); if (!w.m && !w.n && !w.q) bad(id, "đường tới lệnh trống"); }
const inTopic = new Set(topics.flatMap((t) => t.tools));
for (const id of deepIds) if (!inTopic.has(id)) bad(id, "có đào sâu nhưng chưa thuộc chủ đề nào");
// Danh mục: mọi mục có tiếng Việt phải có tên Việt; mục đã giải thích phải đủ phần; câu tóm tắt ngắn gọn.
const cat = JSON.parse(readFileSync("public/data/catalog.json", "utf8")), catIds = new Set(cat.map((r) => r[0])), typeOf = new Map(cat.map((r) => [r[0], r[2]])), names = json("names"), summary = json("summary"), groups = json("catalog-groups"), DONE = json("catalog-done"), SAME = new Set(["Spline", "Mesh", "Deformer", "Effectors"]);
for (const [id, s] of Object.entries(summary)) { if (!catIds.has(id)) bad(id, "có tóm tắt nhưng không có trong Danh mục"); if (ids.has(id)) bad(id, "vừa có tóm tắt vừa có giải thích"); if (s.length > 170) bad(id, `tóm tắt dài ${s.length} ký tự, tối đa 170`); if (!names[id]) bad(id, "có tóm tắt nhưng thiếu tên tiếng Việt"); }
for (const id of Object.keys(names)) if (!catIds.has(id)) bad(id, "có tên tiếng Việt nhưng không có trong Danh mục");
for (const e of list) { if (!catIds.has(e.id)) bad(e.id, "có giải thích nhưng không có trong Danh mục"); if (!deepIds.includes(e.id) && DONE.includes(typeOf.get(e.id)) && (!e.when?.length || !e.params?.length)) bad(e.id, "giải thích thiếu “Dùng khi nào” hoặc thông số"); if (e.what.length > 170) bad(e.id, `câu mở đầu dài ${e.what.length} ký tự, tối đa 170`); }
for (const [id, , ty, , crumb] of cat) { if (DONE.includes(ty) && !(names[id] && (ids.has(id) || summary[id]))) bad(id, "thuộc nhóm đã làm xong nhưng còn thiếu tiếng Việt"); if (!groups[crumb.split(" › ").at(-1)] && !SAME.has(crumb.split(" › ").at(-1))) bad(id, `nhóm “${crumb}” chưa có tên tiếng Việt`); }
for (const id of deepIds) { if (!deep[id]) bad(id, "có trong deep-ids nhưng không có nội dung"); if (!ids.has(id)) bad(id, "đào sâu nhưng chưa có mục giải thích"); }
for (const [id, d] of Object.entries(deep)) for (const g of d.groups) for (const x of g.items)
  if (x.f && !x.f.startsWith("svg:")) x.c.forEach((_, i) => { const f = `public/fig/${x.f}-${i}.webp`; if (!existsSync(f)) bad(id, `thiếu ảnh ${f}`); });

// 2. Trang đã build
const idsIn = (x) => Array.isArray(x) ? x.flatMap(idsIn) : x && typeof x === "object" ? [...(typeof x.id === "string" ? [x.id] : []), ...Object.values(x).flatMap(idsIn)] : [];
const known = { help: new Set(idsIn(json("diagnose"))), glossary: new Set([...idsIn(json("glossary")), "terms", "renderer", "software"]), path: new Set([...mods]), catalog: new Set(json("catalog-types").types?.map?.((t) => t.id) ?? idsIn(json("catalog-types"))) };
let pages = 0, links = 0;
if (!existsSync("out")) bad("out", "chưa build, hãy chạy npm run build");
else {
  const html = walk("out").filter((f) => f.endsWith(".html"));
  const anchors = new Map(), text = new Map();
  for (const f of html) {
    const s = readFileSync(f, "utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (m) => m.slice(0, m.indexOf(">") + 1));
    const seen = new Set();
    for (const [, id] of s.matchAll(/\sid="([^"]+)"/g)) { if (seen.has(id)) bad(f, `id trùng: ${id}`); seen.add(id); }
    anchors.set(f, seen); text.set(f, s);
  }
  const target = (p) => { const f = join("out", decodeURIComponent(p)); if (existsSync(f)) return statSync(f).isDirectory() ? join(f, "index.html") : f; return null; };
  for (const [f, s] of text) {
    pages++;
    if (!/<title>[^<]+<\/title>/.test(s)) bad(f, "không có tiêu đề");
    for (const [tag] of s.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(tag)) bad(f, "ảnh không có chữ thay thế");
    for (const [, raw] of s.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const u = raw.replaceAll("&amp;", "&");
      if (/^(https?:|mailto:|data:|\/\/)/.test(u)) continue;
      links++;
      const [path, hash] = u.split("#"), p = path.split("?")[0];
      if (p && base && p !== base && !p.startsWith(`${base}/`)) { bad(f, `link thiếu ${base}: ${u}`); continue; }
      const t = p ? target(p.slice(base.length)) : f;
      if (!t || !existsSync(t)) { bad(f, `link hỏng: ${u}`); continue; }
      if (hash) {
        // Gỡ rối và Thuật ngữ mở mục bằng mã sau dấu #, nên so thêm với mã trong dữ liệu.
        const h = decodeURIComponent(hash), page = t.split("/").at(-2);
        if (t.endsWith(".svg")) { if (!sprite.includes(`id="${h}"`)) bad(f, `icon không có: ${u}`); continue; }
        if (!anchors.get(t)?.has(h) && !(known[page]?.has(h))) bad(f, `mục không có: ${u}`);
      }
    }
  }
}
if (warn.length) console.warn("Lưu ý:\n" + warn.join("\n"));
if (errs.length) { console.error(`${errs.length} lỗi:\n` + [...new Set(errs)].slice(0, 80).join("\n")); process.exit(1); }
console.log(`Ổn: ${list.length} mục giải thích, ${deepIds.length} mục đào sâu, ${topics.length} chủ đề, ${pages} trang, ${links} liên kết.`);
