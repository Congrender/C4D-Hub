"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import lessonsJson from "@/content/lessons.json";
import explainedJson from "@/content/explained.json";
import { SOURCES, STATS, engineSrcs, fold, nf, type Src } from "@/lib/app";
import { useCatalog, useManual } from "@/lib/data";
import { useHydrated, useStore } from "@/lib/store";
import type { Lang } from "@/lib/types";
import { DocLink, PageHead } from "./bits";

const LESSONS: Record<string, string[]> = {};
for (const l of lessonsJson) for (const s of l.sources) (LESSONS[s.path] ??= []).push(l.id);
const EXPL = new Set(explainedJson.map((e) => e.id));
/** Mục lục ba bộ tài liệu, đúng thứ tự gốc, mở từng nhánh. Bấm vào mở trang gốc. */
export default function ManualView({ lang, ready }: { lang: Lang; ready: string[] }) {
  const h = useHydrated();
  const engine = useStore((s) => s.engine);
  const srcs = h ? engineSrcs(engine) : (["c4d"] as Src[]);
  const [pick, setPick] = useState<Src>("c4d");
  const src = srcs.includes(pick) ? pick : "c4d";
  const rows = useManual(src);
  const cat = useCatalog();
  const byPath = useMemo(() => Object.fromEntries((cat ?? []).filter((r) => r[1] === src && EXPL.has(r[0])).map((r) => [r[5], r[0]])), [cat, src]);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(200);
  useEffect(() => { setOpen(new Set()); setLimit(200); }, [src]);
  useEffect(() => setLimit(200), [q]);
  const tree = useMemo(() => {
    const parent: number[] = [], kids: number[] = [], st: number[] = [];
    (rows ?? []).forEach(([, d], i) => { st.length = d; parent[i] = d ? st[d - 1] : -1; st[d] = i; kids[i] = 0; if (d) kids[parent[i]]++; });
    return { parent, kids };
  }, [rows]);
  const list = useMemo(() => {
    if (!rows) return [];
    const w = fold(q.trim()).split(/\s+/).filter(Boolean);
    if (w.length) return rows.map((_, i) => i).filter((i) => w.every((x) => fold(rows[i][0]).includes(x)));
    const vis: boolean[] = [];
    return rows.map((_, i) => i).filter((i) => (vis[i] = tree.parent[i] < 0 || (vis[tree.parent[i]] && open.has(tree.parent[i]))));
  }, [rows, q, open, tree]);
  const crumbs = (i: number) => { const c: string[] = []; for (let p = tree.parent[i]; p >= 0; p = tree.parent[p]) c.unshift(rows![p][0]); return c.join(" › "); };
  return (
    <div>
      <PageHead eyebrow="Tài liệu gốc" title="Mục lục đầy đủ của ba bộ tài liệu">{nf(Object.values(STATS.manual).reduce((a, b) => a + b, 0))} mục, giữ đúng thứ tự của hãng. Bấm vào tên để đọc trang gốc bằng tiếng Anh ở tab mới.</PageHead>
      <div role="tablist" aria-label="Bộ tài liệu" className="mt-6 grid gap-2 sm:grid-cols-3">
        {srcs.map((s) => (
          <button key={s} role="tab" type="button" aria-selected={src === s} onClick={() => setPick(s)} className={`rounded-lg border p-3 text-left ${src === s ? "border-accent bg-accent-soft" : "border-line bg-raised hover:border-line-strong"}`}>
            <span className="block font-semibold">{SOURCES[s].name}</span><span className="block text-[13px] leading-5 text-muted">{nf(STATS.manual[s])} mục, cập nhật {SOURCES[s].docs}</span>
          </button>
        ))}
      </div>
      {src === "oc" && <p className="mt-3 rounded-md bg-warning-soft p-3 text-sm">Tài liệu Octane cũ hơn phần mềm hiện hành ({SOURCES.oc.version}). Một số tính năng mới có thể chưa có ở đây.</p>}
      <label className="relative mt-4 block"><span className="sr-only">Lọc mục lục</span><Search size={16} className="absolute left-3 top-3.5 text-muted" aria-hidden />
        <input id="man-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Tìm theo tiêu đề trong tài liệu ${SOURCES[src].name}…`} className="h-11 w-full rounded-md border border-line bg-raised pl-9 pr-3 focus:border-accent" /></label>
      <p className="my-3 text-sm text-muted" aria-live="polite">{!rows ? "Đang tải…" : q.trim() ? `${nf(list.length)} mục khớp` : "Bấm mũi tên để mở nhánh."}</p>
      <ul className="overflow-hidden rounded-lg border border-line bg-raised">
        {rows && list.slice(0, limit).map((i) => {
          const [title, d, path] = rows[i]; const has = tree.kids[i] > 0; const on = open.has(i); const ls = LESSONS[`${src}:${path}`] ?? [];
          return (
            <li key={i} className="flex min-h-11 items-center gap-1 border-b border-line pr-3 last:border-0 hover:bg-hover" style={{ paddingLeft: q.trim() ? 12 : 4 + Math.min(d, 5) * 18 }}>
              {!q.trim() && (has ? <button type="button" aria-expanded={on} aria-label={`${on ? "Đóng" : "Mở"} ${title}`} onClick={() => setOpen((o) => { const n = new Set(o); if (on) n.delete(i); else n.add(i); return n; })} className="grid h-11 w-9 shrink-0 place-items-center text-muted hover:text-ink"><ChevronRight size={16} className={`transition-transform ${on ? "rotate-90" : ""}`} aria-hidden /></button> : <span className="w-9 shrink-0" />)}
              <span className="min-w-0 flex-1 py-2"><DocLink src={src} path={path} className={`break-words hover:text-accent-ink ${d === 0 ? "font-semibold" : ""}`}>{title}</DocLink>{q.trim() && tree.parent[i] >= 0 && <span className="block text-[12px] leading-[18px] text-muted">{crumbs(i)}</span>}</span>
              {ls.filter((x) => ready.includes(x)).map((x) => <Link key={x} href={`/${lang}/lessons/${x}/`} className="shrink-0 rounded-sm bg-accent-soft px-2 text-[12px] font-semibold leading-6 text-accent-ink">Bài {x.slice(1)}</Link>)}
              {byPath[path] && <Link href={`/${lang}/catalog/${byPath[path]}/`} className="shrink-0 rounded-sm bg-info-soft px-2 text-[12px] font-semibold leading-6">Giải thích</Link>}
              {has && !q.trim() && <span className="shrink-0 font-mono text-[12px] text-muted">{nf(tree.kids[i])}</span>}
            </li>
          );
        })}
      </ul>
      {list.length > limit && <button type="button" onClick={() => setLimit(limit + 400)} className="mt-4 h-11 w-full rounded-md border border-line bg-raised font-medium hover:border-accent">Xem thêm ({nf(list.length - limit)} mục)</button>}
    </div>
  );
}
