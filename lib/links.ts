import explained from "@/content/explained.json";
import lessons from "@/content/lessons.json";
import { SOURCES, docUrl, splitKey } from "./app";
/** Liên kết ngắn dùng trong nội dung: "L2.3" là bài học, "rs-dome-light" là mục có giải thích, "doc:rs:html/…" là trang gốc. */
export function resolve(s: string, lang: string): { href: string; label: string; ext?: boolean } | null {
  if (!s) return null;
  if (/^L\d/.test(s)) return { href: `/${lang}/lessons/${s}/`, label: `Bài ${s.slice(1)}: ${lessons.find((l) => l.id === s)!.title.vi}` };
  if (s.startsWith("doc:")) { const { src, path } = splitKey(s.slice(4)); return { href: docUrl(src, path), label: `Tài liệu ${SOURCES[src].name}`, ext: true }; }
  return { href: `/${lang}/catalog/${s}/`, label: `Mục ${explained.find((e) => e.id === s)!.name}` };
}
