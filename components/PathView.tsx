"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Lang, LessonMeta, Module, Track } from "@/lib/types";
import { t, levelKey } from "@/lib/i18n";
import { useHydrated, useStore } from "@/lib/store";
import { hours, trackLessons } from "@/lib/path";
import Icon from "./Icon";
import LessonCard from "./LessonCard";
import ProgressBar from "./ProgressBar";
import TrackQuiz from "./TrackQuiz";

/** Trang Lộ trình: xem theo lộ trình (mặc định) hoặc theo module, tức cả kho bài. */
export default function PathView({ lang, lessons, modules, tracks }: { lang: Lang; lessons: LessonMeta[]; modules: Module[]; tracks: Track[] }) {
  const hydrated = useHydrated(), router = useRouter(), { profile, completed, finished, updateProfile } = useStore(), done = hydrated ? completed : [];
  const [tab, setTab] = useState<"track" | "module">("track"), [ask, setAsk] = useState(false);
  // Link cũ (#M5) và link tới module đều mở tab Theo module.
  useEffect(() => { const h = decodeURIComponent(location.hash.slice(1)); if (!h) return; setTab("module"); setTimeout(() => document.getElementById(h)?.scrollIntoView(), 60); }, []);
  const ready = lessons.filter((l) => l.hasContent).length;
  const Tab = ({ v, n }: { v: "track" | "module"; n: string }) => <button type="button" role="tab" id={`tab-${v}`} aria-controls="path-panel" aria-selected={tab === v} onClick={() => setTab(v)} className={`min-h-11 border-b-2 px-1 text-[15px] ${tab === v ? "border-accent font-semibold" : "border-transparent text-muted hover:text-ink"}`}>{n}</button>;
  return (
    <div>
      <h1 className="text-[28px] font-extrabold leading-9 tracking-tight">{t(lang, "path_title")}</h1>
      <p className="mt-2 max-w-2xl text-muted">{t(lang, "path_sub")}</p>
      <div role="tablist" aria-label="Cách xem" className="mt-6 flex gap-6 border-b border-line"><Tab v="track" n={`Theo lộ trình (${tracks.length})`} /><Tab v="module" n={`Theo module (${ready} bài)`} /></div>
      <div role="tabpanel" id="path-panel" aria-labelledby={`tab-${tab}`} className="mt-6">
        {tab === "track" ? <>
          {ask ? <TrackQuiz tracks={tracks} onPick={(id) => { updateProfile({ track: id }); router.push(`/${lang}/path/${id}/`); }} /> : <button type="button" onClick={() => setAsk(true)} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-raised px-4 text-sm hover:border-accent"><Icon name="Compass" size={18} className="text-accent-ink" />Chưa biết chọn gì? Trả lời 3 câu hỏi</button>}
          <ul className="mt-4 grid gap-4 md:grid-cols-2">{tracks.map((tr) => {
            const all = trackLessons(lessons, tr), ls = all.filter((l) => l.hasContent), d = ls.filter((l) => done.includes(l.id)).length, mine = hydrated && profile?.track === tr.id, wait = all.length - ls.length;
            return <li key={tr.id}><Link href={`/${lang}/path/${tr.id}/`} className={`group flex h-full flex-col rounded-lg border bg-raised p-5 hover:border-accent ${mine ? "border-accent" : "border-line"}`}>
              <span className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-accent-soft text-accent-ink"><Icon name={tr.icon} size={22} /></span><span className="min-w-0 flex-1"><span className="block text-lg font-bold leading-7 group-hover:text-accent-ink">{tr.title[lang]}</span><span className="block text-sm leading-[22px] text-muted">{tr.desc[lang]}</span></span>
                {mine ? <span className="rounded-sm bg-accent-soft px-2 text-[12px] font-semibold leading-6 text-accent-ink">Đang học</span> : hydrated && finished.includes(tr.id) ? <span className="rounded-sm bg-success-soft px-2 text-[12px] font-semibold leading-6">Đã xong</span> : null}</span>
              <span className="mt-3 block flex-1">{tr.goal}</span>
              <span className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px] leading-5 text-muted"><span>{ls.length} bài, khoảng {hours(ls.reduce((s, l) => s + l.minutes, 0))} giờ đọc</span>{wait > 0 && <span className="inline-flex items-center gap-1 font-medium text-ink"><Icon name="Hammer" size={13} />Đang soạn thêm {wait} bài</span>}</span>
              {d > 0 && <span className="mt-3 block"><ProgressBar value={d} max={ls.length} label={`Tiến độ ${tr.title[lang]}`} /></span>}
            </Link></li>; })}</ul>
        </> : <ol className="space-y-10">{modules.map((m) => { const ls = lessons.filter((l) => l.module === m.id); return (
          <li key={m.id} id={m.id} className="scroll-mt-24">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><Icon name={m.icon} size={22} className="text-accent-ink" /><h2 className="text-[22px] font-bold leading-[30px]">{m.title[lang]}</h2><span className="text-[12px] font-semibold leading-[18px] text-muted">{t(lang, levelKey(m.level))}</span></div>
            <p className="mt-1 text-muted">{m.blurb[lang]}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{ls.map((l) => <LessonCard key={l.id} lesson={l} lang={lang} done={done.includes(l.id)} />)}</div>
          </li>); })}</ol>}
      </div>
    </div>
  );
}
