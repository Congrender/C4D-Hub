"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import typesJson from "@/content/catalog-types.json";
import groupsJson from "@/content/catalog-groups.json";
import { ENGINES, SOURCES, engineSrcs, nf, type Src } from "@/lib/app";
import { rankItem, useCatalog, type CatRow } from "@/lib/data";
import { useHydrated, useStore } from "@/lib/store";
import type { Lang } from "@/lib/types";
import Icon from "./Icon";
import { DocLink, PageHead, SrcTag } from "./bits";

const GROUPS = groupsJson as Record<string, string>;
const LEVELS = ["Mọi mục", "Có tiếng Việt", "Có giải thích", "Có đào sâu"];
/** Nhóm con của một mục: phần cuối của đường dẫn trong mục lục gốc. */
const sub = (crumb: string) => crumb.split(" › ").at(-1)!;
const STEP = 60;
export default function CatalogView({ lang }: { lang: Lang }) {
  const rows = useCatalog();
  const h = useHydrated();
  const stored = useStore((s) => s.engine);
  const engine = h ? stored : "both";
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const [level, setLevel] = useState(0);
  const [grp, setGrp] = useState("");
  const [limit, setLimit] = useState(STEP);
  useEffect(() => { const f = () => { const x = location.hash.slice(1); if (typesJson.some((y) => y.id === x)) setType(x); }; f(); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => setLimit(STEP), [type, q, level, grp, engine]);
  const pool = useMemo(() => (rows ?? []).filter((r) => engineSrcs(engine).includes(r[1])), [rows, engine]);
  const count = useMemo(() => pool.reduce<Record<string, number>>((m, r) => ((m[r[2]] = (m[r[2]] ?? 0) + 1), m), {}), [pool]);
  const groups = useMemo(() => { const m = new Map<string, number>(); if (type !== "all") for (const r of pool) if (r[2] === type) m.set(sub(r[4]), (m.get(sub(r[4])) ?? 0) + 1); return m.size > 1 ? [...m] : []; }, [pool, type]);
  const list = useMemo(() => {
    const k = q.trim(), hit = (r: CatRow) => (k ? rankItem(r, k) : 1);
    return pool.filter((r) => (type === "all" || r[2] === type) && r[9] >= level && (!grp || sub(r[4]) === grp)).map((r) => [r, hit(r)] as const).filter((x) => x[1]).sort((a, b) => b[1] - a[1] || b[0][9] - a[0][9]).map((x) => x[0]);
  }, [pool, type, q, level, grp]);
  const pick = (id: string) => { setType(id); setGrp(""); history.replaceState(null, "", id === "all" ? location.pathname : `#${id}`); };
  const btn = (id: string, icon: string, label: string, n: number) => (
    <button key={id} type="button" aria-pressed={type === id} onClick={() => pick(id)} className={`flex min-h-10 w-full items-center gap-2 rounded-md px-3 text-left text-sm ${type === id ? "bg-accent-soft font-semibold text-ink" : "text-muted hover:bg-hover hover:text-ink"}`}>
      <Icon name={icon} size={16} className="shrink-0 text-accent-ink" /><span className="min-w-0 flex-1 truncate">{label}</span><span className="font-mono text-[12px]">{nf(n)}</span>
    </button>
  );
  const eng = ENGINES.find((e) => e.id === engine)!;
  return (
    <div>
      <PageHead eyebrow="Danh mục" title="Mọi công cụ, vật liệu và node">
        {rows ? `${nf(pool.length)} mục của Cinema 4D ${engine === "both" ? ", Redshift và Octane" : `và ${eng.label}`}. `.replace(" ,", ",") : ""}Tìm được bằng cả tên tiếng Anh lẫn tiếng Việt. Mọi mục đều có phần tiếng Việt, mục hay dùng có thêm giải thích và Đào sâu.
      </PageHead>
      <div className="mt-6 grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <nav aria-label="Loại mục" className="hidden self-start rounded-lg border border-line bg-raised p-2 lg:sticky lg:top-20 lg:block lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto">
          {btn("all", "Boxes", "Tất cả", pool.length)}
          {(["c4d", "render"] as const).map((s) => (
            <div key={s}>
              <p className="px-3 pb-1 pt-3 text-[12px] font-semibold text-muted">{s === "c4d" ? "Cinema 4D" : engine === "both" ? "Redshift và Octane" : eng.label}</p>
              {typesJson.filter((x) => x.scope === s).map((x) => btn(x.id, x.icon, x.title.vi, count[x.id] ?? 0))}
            </div>
          ))}
        </nav>
        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1"><span className="sr-only">Lọc danh mục</span><Search size={16} className="absolute left-3 top-3.5 text-muted" aria-hidden />
              <input id="cat-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Gõ tên Anh hoặc Việt, ví dụ: uốn cong" className="h-11 w-full rounded-md border border-line bg-raised pl-9 pr-3 focus:border-accent" /></label>
            <label className="lg:hidden"><span className="sr-only">Loại mục</span>
              <select id="cat-type" value={type} onChange={(e) => pick(e.target.value)} className="h-11 w-full rounded-md border border-line bg-raised px-3 sm:w-auto"><option value="all">Tất cả loại</option>{typesJson.map((x) => <option key={x.id} value={x.id}>{x.title.vi}</option>)}</select></label>
            <label><span className="sr-only">Mức giải thích</span><select id="cat-level" value={level} onChange={(e) => setLevel(Number(e.target.value))} className="h-11 w-full rounded-md border border-line bg-raised px-3 sm:w-auto">{LEVELS.map((x, i) => <option key={x} value={i}>{x}</option>)}</select></label>
          </div>
          {groups.length > 0 && <label className="mt-3 flex flex-wrap items-center gap-2 text-sm"><span className="text-muted">Nhóm</span><select id="cat-group" value={grp} onChange={(e) => setGrp(e.target.value)} className="h-11 min-w-0 max-w-full rounded-md border border-line bg-raised px-3"><option value="">Mọi nhóm</option>{groups.map(([g, n]) => <option key={g} value={g}>{GROUPS[g] ? `${GROUPS[g]} (${g})` : g} · {n}</option>)}</select></label>}
          <p className="my-3 text-sm text-muted" aria-live="polite">{rows ? `${nf(list.length)} mục` : "Đang tải…"}</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {list.slice(0, limit).map(([id, src, ty, name, crumb, path, vi, what, , lv]) => {
              const tt = typesJson.find((x) => x.id === ty)!;
              const body = (ext: boolean) => (<><span className="flex items-start gap-3"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${ext ? "bg-sunken" : "bg-accent-soft"}`}><Icon name={tt.icon} size={18} className={ext ? "text-muted" : "text-accent-ink"} /></span>
                <span className="min-w-0 flex-1"><span className="block font-semibold leading-6">{name}</span>{vi && <span className="block text-sm font-medium leading-5 text-accent-ink">{vi}</span>}<span className="mt-0.5 block text-[13px] leading-5 text-muted">{what || crumb}</span><span className="mt-1.5 flex flex-wrap gap-x-3"><SrcTag src={src as Src} /><span className="text-[12px] leading-[18px] text-muted">{tt.title.vi}</span>{lv === 3 && <span className="rounded-sm bg-accent-soft px-1.5 text-[12px] font-semibold leading-[18px] text-accent-ink">Đào sâu</span>}</span></span></span></>);
              return (
                <li key={id}>
                  {lv ? <Link href={`/${lang}/catalog/${id}/`} className="block h-full rounded-lg border border-line bg-raised p-3 hover:border-accent">{body(false)}</Link>
                    : <a href={SOURCES[src].base + path} target="_blank" rel="noopener" title="Mở trang gốc ở tab mới" className="block h-full rounded-lg border border-dashed border-line p-3 hover:border-line-strong">{body(true)}</a>}
                </li>
              );
            })}
          </ul>
          {list.length > limit && <button type="button" onClick={() => setLimit(limit + STEP * 2)} className="mt-4 h-11 w-full rounded-md border border-line bg-raised font-medium hover:border-accent">Xem thêm ({nf(list.length - limit)} mục)</button>}
          {rows && !list.length && <p className="rounded-lg border border-dashed border-line-strong p-8 text-center text-muted">Không có mục nào khớp. Thử bỏ bớt bộ lọc, hoặc đổi Renderer ở thanh trên.</p>}
        </div>
      </div>
    </div>
  );
}
