"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import data from "@/content/news.json";
import { SOURCES, docUrl, engineSrcs, splitKey, type Src } from "@/lib/app";
import { useHydrated, useStore } from "@/lib/store";
import { PageHead, SrcTag } from "./bits";
import { To } from "./HelpView";
const LV = [[1, "Nên biết ngay", "Dùng được từ những bài đầu."], [2, "Khi cần tới", "Lướt qua để biết là có."], [3, "Nâng cao", "Chưa cần khi mới học."]] as const;
const ver = (s: string, v: string) => (!v ? "" : s === "oc" && v.startsWith("2.") ? `plugin ${v}` : v);
const Src_ = ({ to }: { to: string }) => { const h = to.startsWith("doc:") ? (({ src, path }) => docUrl(src, path))(splitKey(to.slice(4))) : to; return <a href={h} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-muted underline hover:text-ink">Nguồn<ExternalLink size={12} aria-hidden /></a>; };
export default function NewsView({ lang }: { lang: string }) {
  const h = useHydrated(), engine = useStore((s) => s.engine), srcs = h ? engineSrcs(engine) : (["c4d", "rs"] as Src[]), [f, setF] = useState<Src | "">(""), on = f && srcs.includes(f) ? f : "", ok = (s: string) => (on ? s === on : srcs.includes(s as Src));
  const old = data.old.filter((x) => ok(x.s)), fresh = data.new.filter((x) => ok(x.s)), chip = (a: boolean) => `min-h-10 rounded-md border px-3 text-sm ${a ? "border-accent bg-accent-soft font-semibold" : "border-line hover:border-line-strong"}`;
  const foot = (x: { l: string; src: string }) => <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">{x.l && <To to={x.l} lang={lang} />}<Src_ to={x.src} /></p>;
  return (
    <div className="space-y-10">
      <PageHead eyebrow="Hỗ trợ" title="Mới trong 2027">Học theo video cũ mà không thấy nút như trong hình? Xem phần đầu. Muốn biết bản mới có gì đáng dùng thì xem phần sau.</PageHead>
      <div role="group" aria-label="Lọc theo phần mềm" className="!mt-6 flex flex-wrap gap-1.5">{(["", ...srcs] as (Src | "")[]).map((s) => <button key={s} type="button" aria-pressed={on === s} onClick={() => setF(s)} className={chip(on === s)}>{s ? SOURCES[s].name : "Tất cả"}</button>)}</div>
      {old.length > 0 && <section><h2 className="text-xl font-bold">Chỗ video cũ không còn khớp</h2><p className="mt-1 text-muted">Tính cả vài bản trước 2027, vì nhiều video quay từ lúc đó.</p>
        <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-raised">{old.map((x) => <li key={x.t} className="p-4 sm:p-5"><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h3 className="text-lg font-semibold">{x.t}</h3><SrcTag src={x.s as Src} />{x.v && <span className="text-[13px] text-muted">đổi từ {ver(x.s, x.v)}</span>}</div>
          <div className="mt-2 grid gap-x-4 gap-y-2 md:grid-cols-[minmax(0,5fr)_20px_minmax(0,7fr)]"><p><span className="block text-[13px] text-muted">Trong video cũ</span>{x.was}</p><ArrowRight size={18} className="mt-6 hidden text-muted md:block" aria-hidden /><p><span className="block text-[13px] text-muted">Bây giờ</span><b className="font-semibold">{x.now}</b></p></div>{foot(x)}</li>)}</ul></section>}
      {LV.map(([n, t, sub]) => { const l = fresh.filter((x) => x.lv === n); return l.length > 0 && <section key={n}><h2 className="text-xl font-bold">{t}</h2><p className="mt-1 text-muted">{sub}</p><ul className="mt-3 grid gap-2 md:grid-cols-2">{l.map((x) => <li key={x.t} className="flex flex-col rounded-lg border border-line bg-raised p-4"><div className="flex flex-wrap items-center gap-x-2 gap-y-1"><SrcTag src={x.s as Src} /><span className="text-[13px] text-muted">{ver(x.s, x.v)}</span></div><h3 className="mt-1.5 font-semibold">{x.t}</h3><p className="mt-1 flex-1">{x.d}</p>{foot(x)}</li>)}</ul></section>; })}
      <p className="max-w-3xl text-sm text-muted">Danh sách này chọn lọc cho người mới, không đủ mọi thay đổi. Phần Octane lấy từ diễn đàn OTOY, đọc qua kết quả tìm kiếm vì trang không mở được trực tiếp. Bản đầy đủ: <a className="text-link underline" target="_blank" rel="noopener" href={docUrl("c4d", "html/33010.html")}>Cinema 4D</a>, <a className="text-link underline" target="_blank" rel="noopener" href={docUrl("rs", "html/Release+Notes+Latest.html")}>Redshift</a>, <a className="text-link underline" target="_blank" rel="noopener" href="https://render.otoy.com/forum/viewtopic.php?t=85944">Octane</a>. Không thấy lỗi bạn gặp? Thử <Link href={`/${lang}/help/`} className="text-link underline">Gỡ rối</Link>.</p>
    </div>
  );
}
