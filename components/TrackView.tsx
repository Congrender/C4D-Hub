"use client";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { Lang, LessonMeta, Track } from "@/lib/types";
import { useHydrated, useStore } from "@/lib/store";
import { hours, nextLesson, skippable, trackLessons } from "@/lib/path";
import Icon from "./Icon";
import LessonCard from "./LessonCard";
import ProgressBar from "./ProgressBar";
/** Một lộ trình: học xong làm được gì, các giai đoạn, dự án, bài nên xem thêm. */
export default function TrackView({ lang, track, lessons, tracks }: { lang: Lang; track: Track; lessons: LessonMeta[]; tracks: Track[] }) {
  const h = useHydrated(), { profile, completed, finished, updateProfile } = useStore(), done = h ? completed : [], by = new Map(lessons.map((l) => [l.id, l]));
  const all = trackLessons(lessons, track), ls = all.filter((l) => l.hasContent), d = ls.filter((l) => done.includes(l.id)).length, wait = all.length - ls.length, next = nextLesson(ls, done, h ? profile : null), mine = h && profile?.track === track.id, skip = skippable(h ? profile : null), no = new Map(ls.map((l, i) => [l.id, i + 1]));
  const only = all.filter((l) => !tracks.some((t) => t.id !== track.id && t.stages.some((s) => s.l.includes(l.id)))).length;
  return (
    <div>
      <nav aria-label="Đường dẫn" className="text-sm text-muted"><Link href={`/${lang}/path/`} className="hover:text-ink">Lộ trình học</Link></nav>
      <h1 className="mt-2 flex items-center gap-3 text-[28px] font-extrabold leading-9 tracking-tight"><Icon name={track.icon} size={30} className="shrink-0 text-accent-ink" />{track.title[lang]}</h1>
      <p className="mt-2 max-w-2xl text-lg leading-7">{track.goal}</p>
      <p className="mt-2 text-sm text-muted">{ls.length} bài, khoảng {hours(ls.reduce((s, l) => s + l.minutes, 0))} giờ đọc, chưa tính thực hành. {only} bài chỉ có ở lộ trình này.{wait > 0 && ` Đang soạn thêm ${wait} bài.`}</p>
      {h && finished.includes(track.id) && <p className="mt-4 rounded-md bg-success-soft px-4 py-3">{d < ls.length ? `Bạn đã hoàn thành lộ trình này. Có ${ls.length - d} bài mới.` : "Bạn đã hoàn thành lộ trình này."}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {next && <Link href={`/${lang}/lessons/${next.id}/`} onClick={() => { if (!mine) updateProfile({ track: track.id }); }} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-5 py-2 font-semibold text-on-accent">{d ? "Học tiếp" : "Bắt đầu"}: {next.title[lang]}<ArrowRight size={18} aria-hidden className="shrink-0" /></Link>}
        {mine ? <span className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent-ink"><Check size={18} aria-hidden />Lộ trình đang học</span> : <button type="button" onClick={() => updateProfile({ track: track.id })} className="min-h-11 rounded-md border border-line px-4 text-sm hover:border-accent">Chọn lộ trình này</button>}
      </div>
      <div className="mt-5 max-w-md"><p className="mb-1 flex justify-between text-[13px] text-muted"><span>Tiến độ</span><span className="font-mono">{d}/{ls.length}</span></p><ProgressBar value={d} max={ls.length} label={`Tiến độ ${track.title[lang]}`} /></div>
      <ol className="mt-10 space-y-10">{track.stages.map((s, i) => { const x = s.l.filter((id) => by.get(id)?.hasContent), k = x.filter((id) => done.includes(id)).length; return (
        <li key={s.t}><div className="flex items-baseline gap-3"><span className="kbd">{i + 1}</span><h2 className="text-[22px] font-bold leading-[30px]">{s.t}</h2><span className="ml-auto font-mono text-sm text-muted">{k}/{x.length}</span></div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{s.l.map((id) => <LessonCard key={id} lesson={by.get(id)!} no={no.get(id)} lang={lang} done={done.includes(id)} highlight={next?.id === id} dim={skip.has(id) && !done.includes(id)} />)}</div></li>); })}</ol>
      <section className="mt-12"><h2 className="text-lg font-bold">Nên xem thêm</h2><p className="text-sm text-muted">Không bắt buộc, không tính vào tiến độ.</p><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{track.extra.map((id) => <LessonCard key={id} lesson={by.get(id)!} lang={lang} done={done.includes(id)} />)}</div></section>
    </div>
  );
}
