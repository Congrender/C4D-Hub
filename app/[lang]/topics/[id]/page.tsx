import type { Metadata } from "next";
import TopicView from "@/components/TopicView";
import data from "@/content/topics.json";
import { catalogRows, explained, getLessons } from "@/lib/content";
import type { Lang } from "@/lib/types";
export const dynamicParams = false;
export const generateStaticParams = () => data.topics.map((t) => ({ id: t.id }));
const find = (id: string) => data.topics.find((t) => t.id === id)!;
export async function generateMetadata({ params }: PageProps<"/[lang]/topics/[id]">): Promise<Metadata> { const t = find((await params).id); return { title: t.name, description: t.sub }; }
export default async function Page({ params }: PageProps<"/[lang]/topics/[id]">) {
  const { lang, id } = await params, t = find(id), rows = new Map(catalogRows().map((r) => [r[0], r]));
  return <TopicView id={id} lang={lang as Lang} lessons={getLessons(lang as Lang).filter((l) => t.lessons.includes(l.id))} tools={t.tools.map((e) => { const x = explained.find((y) => y.id === e)!, r = rows.get(e)!; return { id: e, name: r[3], what: x.what, src: r[1] }; })} />;
}
