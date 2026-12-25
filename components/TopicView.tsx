"use client";
import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, ChevronLeft, ExternalLink } from "lucide-react";
import data from "@/content/topics.json";
import diagnose from "@/content/diagnose.json";
import glossary from "@/content/glossary.json";
import news from "@/content/news.json";
import { docUrl, engineSrcs, splitKey, type Src } from "@/lib/app";
import { useHydrated, useStore } from "@/lib/store";
import type { Lang, LessonMeta } from "@/lib/types";
import EngineSwitch from "./EngineSwitch";
import Icon from "./Icon";
import LessonCard from "./LessonCard";
import { DocLink, PageHead, SrcTag } from "./bits";
export type Tool = { id: string; name: string; what: string; src: Src };
type Pick = { when: string; use: string; to: string; only?: string };
const T = data.topics, NAME: Record<string, string> = { redshift: "Redshift", octane: "Octane" };
const B = ({ s }: { s: string }) => <>{s.split("**").map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))}</>;
const linkC = "font-semibold text-link underline";
function Use({ p, lang }: { p: Pick; lang: string }) {
  if (p.to.startsWith("doc:")) { const { src, path } = splitKey(p.to.slice(4)); return <a href={docUrl(src, path)} target="_blank" rel="noopener" className={linkC}>{p.use}<ExternalLink size={13} aria-hidden className="ml-1 inline align-[-1px]" /><span className="sr-only"> (trang gốc, tab mới)</span></a>; }
  return <Link href={/^[A-Z]/.test(p.to) ? `/${lang}/lessons/${p.to}/` : `/${lang}/catalog/${p.to}/`} className={linkC}>{p.use}</Link>;
}
export function TopicsIndex({ lang }: { lang: string }) {
  const h = useHydrated(), completed = useStore((s) => s.completed), done = h ? completed : [];
  return (
    <div className="space-y-9">
      <PageHead eyebrow="Tra theo chủ đề" title="Kiến thức">Lộ trình dạy từng bước. Ở đây mỗi trang gom trọn một chủ đề: hiểu ý chính, biết lúc nào dùng công cụ nào, rồi đi tiếp tới bài học hoặc chỗ sửa lỗi.</PageHead>
      {data.groups.map((g) => <section key={g.id} id={g.id} className="scroll-mt-20"><h2 className="flex items-center gap-2 text-xl font-bold"><Icon name={g.icon} size={20} className="text-accent-ink" />{g.name}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{T.filter((t) => t.group === g.id).map((t) => { const n = t.lessons.filter((l) => done.includes(l)).length; return <li key={t.id}><Link href={`/${lang}/topics/${t.id}/`} className="flex h-full items-start gap-3 rounded-lg border border-line bg-raised p-4 hover:border-accent"><Icon name={t.icon} size={22} className="mt-0.5 shrink-0 text-accent-ink" /><span className="min-w-0 flex-1"><b className="block font-semibold leading-6">{t.name}</b><span className="block text-sm leading-5 text-muted">{t.sub}</span><span className="mt-2 block text-[13px] text-muted">{n ? `Đã học ${n}/${t.lessons.length} bài` : `${t.lessons.length} bài học`}</span></span></Link></li>; })}</ul></section>)}
    </div>
  );
}
export default function TopicView({ id, lang, lessons, tools }: { id: string; lang: Lang; lessons: LessonMeta[]; tools: Tool[] }) {
  const t = T.find((x) => x.id === id)!, i = T.indexOf(t), next = T[i + 1], group = data.groups.find((g) => g.id === t.group)!;
  const h = useHydrated(), st = useStore((s) => s.engine), engine = h ? st : "redshift", completed = useStore((s) => s.completed), visit = useStore((s) => s.visit), done = h ? completed : [], srcs = engineSrcs(engine), okSrc = (s: string) => srcs.includes(s as Src);
  useEffect(() => { visit({ kind: "page", id: `topic:${id}`, title: t.name, href: `/topics/${id}/` }); }, [id, t.name, visit]);
  const pick = (t.pick as Pick[]).filter((p) => !p.only || engine === "both" || p.only === engine), split = (t.pick as Pick[]).some((p) => p.only), mine = tools.filter((x) => okSrc(x.src) && !t.pick.some((p) => p.to === x.id)), fix = diagnose.filter((d) => t.fix.includes(d.id)), terms = glossary.terms.filter((x) => t.terms.includes(x.id));
  const fresh = [...news.old.map((n) => ({ ...n, d: n.now })), ...news.new.filter((n) => n.lv < 3)].filter((n) => okSrc(n.s) && t.lessons.includes(n.l) && !(n.l.startsWith("L4") && t.lessons.length > 3)).slice(0, 4), docs = t.docs.map(([k, name]) => ({ ...splitKey(k), name })).filter((d) => okSrc(d.src));
  const h2 = "text-xl font-bold";
  return (
    <article>
      <Link href={`/${lang}/topics/#${group.id}`} className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm text-muted hover:text-ink"><ChevronLeft size={16} aria-hidden />Kiến thức, {group.name}</Link>
      <header className="mt-1 flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-accent-soft"><Icon name={t.icon} size={24} className="text-accent-ink" /></span><div><h1 className="text-[28px] font-extrabold leading-9 tracking-tight">{t.name}</h1><p className="text-muted">{t.sub}</p></div></header>
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0 space-y-9">
          <div className="max-w-3xl space-y-3 text-[17px] leading-7">{t.idea.map((p) => <p key={p}><B s={p} /></p>)}</div>
          <section><div className="flex flex-wrap items-center justify-between gap-3"><h2 className={h2}>Chọn gì khi nào</h2>{split && <EngineSwitch />}</div>
            <table className="mt-3 w-full overflow-hidden rounded-lg border border-line bg-raised text-left"><thead className="sr-only"><tr><th>Bạn muốn</th><th>Dùng</th></tr></thead><tbody className="divide-y divide-line">{pick.map((p) => <tr key={p.when + p.use + p.only} className="block p-4 sm:table-row sm:p-0"><td className="block sm:table-cell sm:w-1/2 sm:px-4 sm:py-3">{p.when}</td><td className="block sm:table-cell sm:px-4 sm:py-3"><Use p={p} lang={lang} />{engine === "both" && p.only && <span className="ml-2 whitespace-nowrap text-[13px] text-muted">{NAME[p.only]}</span>}</td></tr>)}</tbody></table></section>
          <section><h2 className={h2}>Nhớ khi làm</h2><ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 marker:text-accent-ink">{t.keep.map((k) => <li key={k}><B s={k} /></li>)}</ul></section>
          <section><h2 className={h2}>Bài học</h2><div className="mt-3 grid gap-2 sm:grid-cols-2">{t.lessons.map((l) => <LessonCard key={l} lesson={lessons.find((x) => x.id === l)!} lang={lang} done={done.includes(l)} />)}</div></section>
          {mine.length > 0 && <section><h2 className={h2}>Công cụ khác cùng chủ đề</h2><ul className="mt-3 grid gap-2 sm:grid-cols-2">{mine.map((x) => <li key={x.id}><Link href={`/${lang}/catalog/${x.id}/`} className="block h-full rounded-lg border border-line bg-raised p-4 hover:border-accent"><span className="flex flex-wrap items-center gap-x-3"><b className="font-semibold">{x.name}</b><SrcTag src={x.src} /></span><span className="mt-0.5 block text-[15px] text-muted">{x.what}</span></Link></li>)}</ul></section>}
          {next && <Link href={`/${lang}/topics/${next.id}/`} className="flex items-center gap-3 rounded-lg border border-line bg-raised p-4 hover:border-accent"><span className="min-w-0 flex-1"><span className="block text-[13px] text-muted">Chủ đề tiếp</span><b className="font-semibold">{next.name}</b></span><ArrowRight size={18} aria-hidden /></Link>}
        </div>
        <aside className="space-y-7 text-[15px]">
          <section><h2 className="font-semibold">Khi có lỗi</h2><ul className="mt-1">{fix.map((d) => <li key={d.id}><Link href={`/${lang}/help/#${d.id}`} className="flex min-h-11 items-center gap-2 text-link hover:underline"><Icon name={d.icon} size={16} className="shrink-0" />{d.name}</Link></li>)}</ul></section>
          {fresh.length > 0 && <section><h2 className="font-semibold">Khác với video cũ, hoặc mới có</h2><ul className="mt-2 space-y-3">{fresh.map((n) => <li key={n.t}><b className="block font-semibold">{n.t}</b><span className="text-muted">{n.d}</span></li>)}</ul><Link href={`/${lang}/whats-new/`} className="mt-2 inline-flex min-h-11 items-center text-link underline">Xem trang Mới trong 2027</Link></section>}
          <section><h2 className="font-semibold">Thuật ngữ</h2><ul className="mt-2 flex flex-wrap gap-1.5">{terms.map((x) => <li key={x.id}><Link href={`/${lang}/glossary/#${x.id}`} title={x.def} className="inline-flex min-h-9 items-center rounded-md border border-line px-2.5 text-sm hover:border-accent">{x.term}</Link></li>)}</ul></section>
          {docs.length > 0 && <section><h2 className="font-semibold">Tài liệu gốc</h2><ul className="mt-1">{docs.map((d) => <li key={d.path}><DocLink src={d.src} path={d.path} className="inline-block py-2 text-link underline">{d.name}</DocLink></li>)}</ul></section>}
        </aside>
      </div>
    </article>
  );
}
