import type { Metadata } from "next";
import Link from "next/link";
import { DocLink, SrcTag, Verified } from "@/components/bits";
import DeepView, { deepOf, deepSlug } from "@/components/DeepView";
import ItemIcon, { ItemTile } from "@/components/ItemIcon";
import WhereBox from "@/components/WhereBox";
import AskMore from "@/components/AskMore";
import groupsJson from "@/content/catalog-groups.json";
import { catalogRows, catTypes, explained, getLessons, summary, viName, type Explained } from "@/lib/content";
import { docUrl } from "@/lib/app";
import type { Lang } from "@/lib/types";

export const dynamicParams = false;
export const generateStaticParams = () => [...explained.map((e) => e.id), ...Object.keys(summary)].map((id) => ({ id }));
const rows = catalogRows(), byId = new Map(explained.map((e) => [e.id, e])), ready = (id: string) => byId.has(id) || id in summary;
const what = (id: string) => byId.get(id)?.what ?? summary[id] ?? "";
const row = (id: string) => rows.find((r) => r[0] === id)!;
export async function generateMetadata({ params }: PageProps<"/[lang]/catalog/[id]">): Promise<Metadata> { const { id } = await params; return { title: viName(id) ? `${row(id)[3]}: ${viName(id)}` : row(id)[3], description: what(id) }; }
const h2 = "text-[20px] font-bold leading-7";
export default async function Page({ params }: PageProps<"/[lang]/catalog/[id]">) {
  const { lang: l, id } = await params; const lang = l as Lang;
  const full = byId.get(id), e: Omit<Explained, "name"> = full ?? { id, what: what(id), when: [], params: [], pitfalls: [], related: [], lessons: [], pair: undefined }; const [, src, ty, name, crumb, path] = row(id); const type = catTypes.find((x) => x.id === ty)!;
  const deep = deepOf(id);
  const pair = e.pair ? row(e.pair) : null; const has = ready;
  const near = full && e.related.length > 2 ? [] : rows.filter((r) => r[2] === ty && r[1] === src && r[4] === crumb && r[0] !== id && ready(r[0]) && !e.related.includes(r[0])).slice(0, 8);
  const group = (groupsJson as Record<string, string>)[crumb.split(" › ").at(-1)!];
  const lessons = getLessons(lang).filter((x) => e.lessons.includes(x.id) && x.hasContent);
  return (
    <article className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0 space-y-8">
        <header>
          <nav aria-label="Đường dẫn" className="text-sm text-muted"><Link href={`/${lang}/catalog/`} className="hover:text-ink">Danh mục</Link> › <Link href={`/${lang}/catalog/#${ty}`} className="hover:text-ink">{type.title.vi}</Link></nav>
          <div className="mt-3 flex items-start gap-4"><ItemTile id={id} type={ty} size={36} className="h-14 w-14 rounded-lg" />
            <div className="min-w-0"><h1 className="text-[28px] font-extrabold leading-9 tracking-tight sm:text-[32px]">{name}</h1>{viName(id) && <p className="text-lg font-semibold text-accent-ink">{viName(id)}</p>}<p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1"><SrcTag src={src} /><span className="text-[13px] text-muted">{group ?? crumb}</span></p></div></div>
          <p className="mt-5 max-w-[65ch] text-lg leading-8">{e.what}</p>
          <p className="mt-3"><Verified status="docs" /></p>
          <WhereBox id={id} />
        </header>
        {e.when.length > 0 && <section><h2 className={h2}>Dùng khi nào</h2><ul className="mt-2 list-disc space-y-1.5 pl-5">{e.when.map((x) => <li key={x}>{x}</li>)}</ul></section>}
        {!full && <section className="rounded-lg border border-line bg-raised p-4"><p>Mục này mới có tóm tắt. Thông số đầy đủ nằm ở trang gốc, bằng tiếng Anh.</p><AskMore id={id} name={name} /></section>}
        {deep ? <DeepView id={id} /> : e.params.length > 0 && <section><h2 className={h2}>Tham số nên biết trước</h2><dl className="mt-3 divide-y divide-line rounded-lg border border-line bg-raised">{e.params.map(([k, v]) => <div key={k} className="grid gap-1 p-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4"><dt className="font-semibold">{k}</dt><dd className="m-0 text-ink/85">{v}</dd></div>)}</dl></section>}
        {e.pitfalls.length > 0 && <section id="loi" className="scroll-mt-20"><h2 className={h2}>Khi không như ý</h2><div className="mt-3 space-y-2">{e.pitfalls.map(([a, b]) => <div key={a} className="rounded-lg bg-warning-soft p-4"><p className="font-semibold">{a}</p><p>{b}</p></div>)}</div></section>}
      </div>
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <DocLink src={src} path={path} className="block rounded-md bg-accent px-4 py-2.5 text-center font-semibold text-on-accent [&>svg]:text-on-accent">Đọc trang gốc</DocLink>
        {deep && <nav aria-label="Trong mục này" className="hidden rounded-lg border border-line bg-raised p-4 lg:block"><p className="text-sm font-semibold">Trong mục này</p><ul className="mt-1">{[...deep.groups.map((g, i) => [deepSlug(i), g.t]), ["cong-thuc", "Công thức nhanh"], ...(e.pitfalls.length ? [["loi", "Khi không như ý"]] : [])].map(([h, t]) => <li key={h}><a href={`#${h}`} className="block py-1 text-link hover:underline">{t}</a></li>)}</ul></nav>}
        {pair && <section className="rounded-lg border border-line bg-raised p-4"><h2 className="text-sm font-semibold">Gần tương đương ở {pair[1] === "rs" ? "Redshift" : "Octane"}</h2>{has(pair[0]) ? <Link href={`/${lang}/catalog/${pair[0]}/`} className="mt-1 block text-link underline">{pair[3]}</Link> : <a href={docUrl(pair[1], pair[5])} target="_blank" rel="noopener" className="mt-1 block text-link underline">{pair[3]}</a>}<p className="mt-1 text-[13px] leading-5 text-muted">Cùng mục đích, tham số không giống hệt.</p></section>}
        {lessons.length > 0 && <section className="rounded-lg border border-line bg-raised p-4"><h2 className="text-sm font-semibold">Học trong bài</h2>{lessons.map((x) => <Link key={x.id} href={`/${lang}/lessons/${x.id}/`} className="mt-1 block text-link underline">{x.id.slice(1)}. {x.title[lang]}</Link>)}</section>}
        {e.related.length > 0 && <section className="rounded-lg border border-line bg-raised p-4"><h2 className="text-sm font-semibold">Liên quan</h2><ul className="mt-2 space-y-2">{e.related.map((x) => <li key={x} className="flex gap-2.5"><ItemIcon id={x} type={row(x)[2]} size={20} className="mt-0.5 shrink-0" /><span className="min-w-0"><Link href={`/${lang}/catalog/${x}/`} className="text-link underline">{row(x)[3]}</Link>{viName(x) && <span className="block text-[13px] leading-5 text-muted">{viName(x)}</span>}</span></li>)}</ul></section>}
        {near.length > 0 && <section className="rounded-lg border border-line bg-raised p-4"><h2 className="text-sm font-semibold">Cùng nhóm</h2><ul className="mt-2 space-y-2">{near.map((r) => <li key={r[0]} className="flex gap-2.5"><ItemIcon id={r[0]} type={r[2]} size={20} className="mt-0.5 shrink-0" /><span className="min-w-0"><Link href={`/${lang}/catalog/${r[0]}/`} className="text-link underline">{r[3]}</Link>{viName(r[0]) && <span className="block text-[13px] leading-5 text-muted">{viName(r[0])}</span>}</span></li>)}</ul></section>}
      </aside>
    </article>
  );
}
