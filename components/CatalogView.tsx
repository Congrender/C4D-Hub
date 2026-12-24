"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import explainedJson from "@/content/explained.json";
import deepIds from "@/content/deep-ids.json";
import typesJson from "@/content/catalog-types.json";
import { ENGINES, SOURCES, engineSrcs, fold, nf, type Src } from "@/lib/app";
import { useCatalog } from "@/lib/data";
import { useHydrated, useStore } from "@/lib/store";
import type { Lang } from "@/lib/types";
import Icon from "./Icon";
import { DocLink, PageHead, SrcTag } from "./bits";

const DEEP = new Set<string>(deepIds);
const WHAT = Object.fromEntries(explainedJson.map((e) => [e.id, e.what]));
const STEP = 60;
export default function CatalogView({ lang }: { lang: Lang }) {
  const rows = useCatalog();
  const h = useHydrated();
  const stored = useStore((s) => s.engine);
  const engine = h ? stored : "both";
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const [only, setOnly] = useState(false);
  const [limit, setLimit] = useState(STEP);
  useEffect(() => { const f = () => { const x = location.hash.slice(1); if (typesJson.some((y) => y.id === x)) setType(x); }; f(); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => setLimit(STEP), [type, q, only, engine]);
  const pool = useMemo(() => (rows ?? []).filter((r) => engineSrcs(engine).includes(r[1])), [rows, engine]);
  const count = useMemo(() => pool.reduce<Record<string, number>>((m, r) => ((m[r[2]] = (m[r[2]] ?? 0) + 1), m), {}), [pool]);
  const list = useMemo(() => {
    const w = fold(q.trim()).split(/\s+/).filter(Boolean);
    return pool.filter((r) => (type === "all" || r[2] === type) && (!only || WHAT[r[0]]) && w.every((x) => fold(`${r[3]} ${r[4]} ${WHAT[r[0]] ?? ""}`).includes(x))).sort((a, b) => Number(!!WHAT[b[0]]) + Number(DEEP.has(b[0])) - Number(!!WHAT[a[0]]) - Number(DEEP.has(a[0])));
  }, [pool, type, q, only]);
  const pick = (id: string) => { setType(id); history.replaceState(null, "", id === "all" ? location.pathname : `#${id}`); };
  const btn = (id: string, icon: string, label: string, n: number) => (
    <button key={id} type="button" aria-pressed={type === id} onClick={() => pick(id)} className={`flex min-h-10 w-full items-center gap-2 rounded-md px-3 text-left text-sm ${type === id ? "bg-accent-soft font-semibold text-ink" : "text-muted hover:bg-hover hover:text-ink"}`}>
      <Icon name={icon} size={16} className="shrink-0 text-accent-ink" /><span className="min-w-0 flex-1 truncate">{label}</span><span className="font-mono text-[12px]">{nf(n)}</span>
    </button>
  );
  const eng = ENGINES.find((e) => e.id === engine)!;
  return (
    <div>
      <PageHead eyebrow="Danh mục" title="Mọi công cụ, vật liệu và node">
        {rows ? `${nf(pool.length)} mục của Cinema 4D ${engine === "both" ? ", Redshift và Octane" : `và ${eng.label}`}. `.replace(" ,", ",") : ""}Mục có giải thích tiếng Việt xếp lên đầu; mục còn lại mở thẳng trang gốc.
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
              <input id="cat-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Lọc theo tên hoặc mô tả…" className="h-11 w-full rounded-md border border-line bg-raised pl-9 pr-3 focus:border-accent" /></label>
            <label className="lg:hidden"><span className="sr-only">Loại mục</span>
              <select id="cat-type" value={type} onChange={(e) => pick(e.target.value)} className="h-11 w-full rounded-md border border-line bg-raised px-3 sm:w-auto"><option value="all">Tất cả loại</option>{typesJson.map((x) => <option key={x.id} value={x.id}>{x.title.vi}</option>)}</select></label>
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input id="cat-only" type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />Chỉ mục có giải thích</label>
          </div>
          <p className="my-3 text-sm text-muted" aria-live="polite">{rows ? `${nf(list.length)} mục` : "Đang tải…"}</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {list.slice(0, limit).map(([id, src, ty, name, crumb, path]) => {
              const tt = typesJson.find((x) => x.id === ty)!;
              const body = (ext: boolean) => (<><span className="flex items-start gap-3"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${ext ? "bg-sunken" : "bg-accent-soft"}`}><Icon name={tt.icon} size={18} className={ext ? "text-muted" : "text-accent-ink"} /></span>
                <span className="min-w-0 flex-1"><span className="block font-semibold leading-6">{name}</span><span className="block text-[13px] leading-5 text-muted">{WHAT[id] ?? crumb}</span><span className="mt-1.5 flex flex-wrap gap-x-3"><SrcTag src={src as Src} /><span className="text-[12px] leading-[18px] text-muted">{tt.title.vi}</span>{DEEP.has(id) && <span className="rounded-sm bg-accent-soft px-1.5 text-[12px] font-semibold leading-[18px] text-accent-ink">Đào sâu</span>}</span></span></span></>);
              return (
                <li key={id}>
                  {WHAT[id] ? <Link href={`/${lang}/catalog/${id}/`} className="block h-full rounded-lg border border-line bg-raised p-3 hover:border-accent">{body(false)}</Link>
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
