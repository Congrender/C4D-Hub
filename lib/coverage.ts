import fs from "node:fs";
import path from "node:path";
import conf from "@/content/coverage.json";
import where from "@/content/where.json";
import tried from "@/content/where-tested.json";
import deepJson from "@/content/deep.json";
import { SOURCES, splitKey, type Src } from "./app";
import { catalogRows, explained, getLessons, isTested, readLesson, summary, testParts } from "./content";
import { HUB_MAIN, HUB_SUPPORT } from "./hub";
import { topicKey } from "./topic";
/** Độ phủ, tính lại mỗi lần build từ nội dung thật. Chỉ content/coverage.json là khai báo tay: mục tiêu, chương không làm, bài nên thử trước. */
export interface Bar { id: string; label: string; done: number; total: number; note?: string }
/** [tên chương, số chủ đề, có giải thích, dùng trong bài, đã thử, lý do không làm] */
export type Chapter = [string, number, number, number, number, string];
export interface Use { e?: string; l?: string[]; v?: 1 }
const read = <T,>(f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/data", `${f}.json`), "utf8")) as T;
export function coverage() {
  const lessons = getLessons("vi"), ready = lessons.filter((l) => l.hasContent), files = new Map(ready.map((l) => [l.id, readLesson(l.id, "vi")!])), parts = (id: string) => testParts(files.get(id)!.fm, files.get(id)!.body), tested = new Set(ready.filter((l) => isTested(files.get(l.id)!.fm, files.get(l.id)!.body)).map((l) => l.id)), half = ready.filter((l) => !tested.has(l.id) && parts(l.id).some((p) => p.ok)).length;
  const rows = new Map(catalogRows().map((r) => [r[0], r])), used: Record<Src, Record<string, Use>> = { c4d: {}, rs: {}, oc: {} };
  for (const l of ready) for (const s of l.sources) { const { src, path: p } = splitKey(s.path), u = (used[src][topicKey(p)] ??= {}); (u.l ??= []).push(l.id); if (tested.has(l.id)) u.v = 1; }
  for (const e of explained) { const r = rows.get(e.id)!; (used[r[1]][topicKey(r[5])] ??= {}).e = e.id; }
  for (const id of Object.keys(summary)) { const r = rows.get(id)!; (used[r[1]][topicKey(r[5])] ??= {}).e ??= id; }
  const books = (Object.keys(SOURCES) as Src[]).map((src) => {
    const toc = read<[string, number, string][]>(`manual-${src}`), seen = new Set<string>(), ch: Chapter[] = []; let cur: Chapter | null = null;
    for (const [name, level, p] of toc) { if (level === 0 || !cur) { cur = [name, 0, 0, 0, 0, conf.skip.find((s) => s[0] === src && s[1] === name)?.[2] ?? ""]; ch.push(cur); }
      const k = topicKey(p); if (seen.has(k)) continue; seen.add(k); const u = used[src][k]; cur[1]++; if (u?.e) cur[2]++; if (u?.l) cur[3]++; if (u?.v) cur[4]++; }
    const live = ch.filter((c) => !c[5]), sum = (i: 1 | 2 | 3 | 4) => live.reduce((s, c) => s + c[i], 0), touched = [...seen].filter((k) => used[src][k]).length;
    return { src, links: toc.length, topics: sum(1), all: seen.size, touched, chapters: ch, used: used[src] };
  });
  const has = (f: string) => fs.existsSync(path.join(process.cwd(), "components", `${f}.tsx`)), nav = [...HUB_MAIN, ...HUB_SUPPORT], count = (ok: (l: (typeof lessons)[number]) => boolean) => { const x = lessons.filter(ok); return [x.filter((l) => l.hasContent).length, x.length]; };
  const total = books.reduce((s, b) => s + b.links, 0), missing = conf.sandboxes.filter((s) => !has(s[1])).map((s) => s[0]);
  const extra = fs.readdirSync(path.join(process.cwd(), "components")).filter((f) => /Sandbox\.tsx$/.test(f)).length - (conf.sandboxes.length - missing.length);
  const [theory, theoryAll] = count((l) => l.module !== "du-an"), [proj, projAll] = count((l) => l.module === "du-an"), deep = Object.keys(deepJson).length;
  const bars: Bar[] = [
    { id: "toc", label: "Mục lục tài liệu gốc, có link", done: total, total },
    { id: "lessons", label: "Bài học", done: ready.length, total: lessons.length, note: `Lý thuyết ${theory}/${theoryAll}, dự án ${proj}/${projAll}` },
    { id: "sandbox", label: "Phần tương tác trong kế hoạch", done: conf.sandboxes.length - missing.length, total: conf.sandboxes.length, note: `${missing.length ? `Thiếu: ${missing.join(", ")}. ` : ""}Đã làm thêm ${extra} cái ngoài kế hoạch` },
    { id: "pages", label: "Trang trong menu", done: nav.filter((n) => n.ready).length, total: nav.length, note: nav.some((n) => !n.ready) ? `Chưa có: ${nav.filter((n) => !n.ready).map((n) => n.label.vi).join(", ")}` : undefined },
    { id: "summary", label: "Mục có tiếng Việt", done: explained.length + Object.keys(summary).length, total: conf.targets.summary },
    { id: "explained", label: "Mục có giải thích riêng", done: explained.length, total: conf.targets.explained },
    { id: "deep", label: "Mục đào sâu từng tham số", done: deep, total: conf.targets.deep },
    { id: "where", label: "Mục có chỉ chỗ trong phần mềm", done: Object.keys(where).length, total: catalogRows().filter((r) => r[2] !== "read").length, note: `Ngày ${tried.date} đã thử ${tried.ids.length} mục chọn ngẫu nhiên trong ${tried.app}: cả ${tried.ids.length} đều tìm thấy, ${tried.fixed} mục phải sửa tên bảng. Các mục Octane chưa đối chiếu.` },
    { id: "tested", label: "Bài đã thử trong phần mềm", done: tested.size, total: lessons.length, note: `Bài có cả Redshift và Octane chỉ tính xong khi cả hai phần đã thử.${half ? ` Đang có ${half} bài mới thử một phần.` : ""}` },
  ];
  const stages: Bar[] = [
    { id: "frame", label: "Khung app", done: 1, total: 1 }, { id: "theory", label: "Bài lý thuyết", done: theory, total: theoryAll }, { id: "project", label: "Dự án thực hành", done: proj, total: projAll }, { id: "wide", label: "Mở rộng giải thích", done: explained.length, total: conf.targets.explained },
    { id: "test", label: "Thử trong phần mềm", done: tested.size, total: lessons.length },
  ];
  const queue = [...ready].filter((l) => !tested.has(l.id)).map((l) => ({ id: l.id, title: l.title.vi, parts: parts(l.id), why: conf.testFirst.find((t) => t[0] === l.id)?.[1] ?? "" })), rank = (id: string) => { const i = conf.testFirst.findIndex((t) => t[0] === id); return i < 0 ? 99 : i; };
  queue.sort((a, b) => rank(a.id) - rank(b.id));
  return { bars, stages, books, queue };
}
export type Coverage = ReturnType<typeof coverage>;
