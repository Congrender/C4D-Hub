import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import modulesJson from "@/content/modules.json";
import lessonsJson from "@/content/lessons.json";
import tracksJson from "@/content/tracks.json";
import explainedJson from "@/content/explained.json";
import summaryJson from "@/content/summary.json";
import namesJson from "@/content/names.json";
import typesJson from "@/content/catalog-types.json";
import type { Lang, LessonMeta, Module, SearchDoc, Track } from "./types";

export const modules = modulesJson as Module[];
export const tracks = tracksJson as Track[];
export const catTypes = typesJson as { id: string; scope: "c4d" | "render"; icon: string; title: { vi: string; en: string } }[];
export interface Explained { id: string; name: string; what: string; when: string[]; params: string[][]; pitfalls: string[][]; related: string[]; pair?: string; lessons: string[] }
export const explained = explainedJson as Explained[];
/** Mục mới có một câu tóm tắt, và tên tiếng Việt của mọi mục đã viết. */
export const summary = summaryJson as Record<string, string>;
export const viName = (id: string) => (namesJson as unknown as Record<string, [string, string]>)[id]?.[0] ?? "";
const file = (id: string, lang: Lang) => path.join(process.cwd(), "content", "lessons", `${id}.${lang}.mdx`);
export const getLessons = (lang: Lang): LessonMeta[] => (lessonsJson as LessonMeta[]).map((l) => ({ ...l, hasContent: fs.existsSync(file(l.id, lang)) }));
export interface Frontmatter { title: string; verified: "docs" | "app"; checked: string; prerequisites?: string[]; tested?: ("redshift" | "octane")[] }
/** Bài có cả hai renderer thì mỗi bên một tình trạng thử. Bài chung trả về mảng rỗng. */
export interface TestPart { id: "redshift" | "octane"; label: string; ok: boolean }
export function testParts(fm: Frontmatter, body: string): TestPart[] {
  const both = body.includes('<Engine name="redshift">') && body.includes('<Engine name="octane">');
  return both ? (["redshift", "octane"] as const).map((id) => ({ id, label: id === "redshift" ? "Redshift" : "Octane", ok: fm.verified === "app" || !!fm.tested?.includes(id) })) : [];
}
/** Cả bài đã được người dùng xác nhận chưa. */
export const isTested = (fm: Frontmatter, body: string) => { const p = testParts(fm, body); return p.length ? p.every((x) => x.ok) : fm.verified === "app"; };
export function readLesson(id: string, lang: Lang) {
  if (!fs.existsSync(file(id, lang))) return null;
  const { data, content } = matter(fs.readFileSync(file(id, lang), "utf8"));
  return { fm: data as Frontmatter, body: content };
}
/** catalog.json đọc lúc build */
export const catalogRows = () => JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/data/catalog.json"), "utf8")) as [string, "c4d" | "rs" | "oc", string, string, string, string][];
export const searchDocs = (lang: Lang): SearchDoc[] => getLessons(lang).map((l) => ({ kind: "lesson", id: l.id, title: `${l.id} · ${l.title[lang]}`, sub: l.sources.map((s) => s.title).join(", "), href: `/${lang}/lessons/${l.id}/` }));
