"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Lang, Track } from "@/lib/types";
import { useHydrated, useStore } from "@/lib/store";
import { trackIds } from "@/lib/path";
type Row = { id: string; title: string };
function useTrack(tracks: Track[]) { const h = useHydrated(), id = useStore((s) => s.profile?.track); return h ? tracks.find((t) => t.id === id) : undefined; }
/** Vị trí của bài trong lộ trình đang chọn, đặt cạnh tên module. */
export function TrackSpot({ id, tracks, ready }: { id: string; tracks: Track[]; ready: string[] }) {
  const t = useTrack(tracks); if (!t) return null;
  const ls = trackIds(t).filter((x) => ready.includes(x)), i = ls.indexOf(id);
  return <span> · {i >= 0 ? <Link className="hover:text-ink" href={`/vi/path/${t.id}/`}>Bài {i + 1}/{ls.length}, lộ trình {t.title.vi}</Link> : t.extra.includes(id) ? `Nên xem thêm, lộ trình ${t.title.vi}` : `Ngoài lộ trình ${t.title.vi}`}</span>;
}
/** Bài trước, bài sau theo lộ trình đang chọn. Bài ngoài lộ trình thì dẫn về bài đang học dở. */
export default function LessonNav({ id, lang, tracks, lessons }: { id: string; lang: Lang; tracks: Track[]; lessons: Row[] }) {
  const t = useTrack(tracks), done = useStore((s) => s.completed);
  const ls = t ? trackIds(t).flatMap((x) => lessons.find((l) => l.id === x) ?? []) : lessons, i = ls.findIndex((l) => l.id === id);
  const prev = i > 0 ? ls[i - 1] : undefined, next = i >= 0 ? ls[i + 1] : ls.find((l) => !done.includes(l.id) && l.id !== id);
  const c = "inline-flex min-h-10 min-w-0 items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-sm hover:bg-hover";
  return <nav aria-label="Bài trước, bài sau" className="ml-auto flex min-w-0 flex-wrap justify-end gap-2">{prev && <Link href={`/${lang}/lessons/${prev.id}/`} className={c} title={prev.title}><ArrowLeft size={16} aria-hidden className="shrink-0" />Bài trước</Link>}{next && <Link href={`/${lang}/lessons/${next.id}/`} className={c}><span className="min-w-0">{i < 0 ? "Về lộ trình: " : ""}{next.title}</span><ArrowRight size={16} aria-hidden className="shrink-0" /></Link>}{!next && i >= 0 && <Link href={`/${lang}/path/`} className={c}>Hết lộ trình. Xem lộ trình khác<ArrowRight size={16} aria-hidden className="shrink-0" /></Link>}</nav>;
}
