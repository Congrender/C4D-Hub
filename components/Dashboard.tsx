"use client";
import Link from "next/link";
import { ArrowRight, ChevronRight, Play, Search, Settings2 } from "lucide-react";
import explainedJson from "@/content/explained.json";
import typesJson from "@/content/catalog-types.json";
import { ENGINES, SOURCES, STATS, engineSrcs, nf } from "@/lib/app";
import type { Lang, LessonMeta, Module, Track } from "@/lib/types";
import { t, type DictKey } from "@/lib/i18n";
import { useHydrated, useStore } from "@/lib/store";
import { trackLessons } from "@/lib/path";
import Onboarding from "./Onboarding";
import ProgressBar from "./ProgressBar";
import Icon from "./Icon";
import { SrcTag } from "./bits";
import { Ring, SectionTitle } from "./ui";
import { openSearch } from "./SearchDialog";

const card = "rounded-lg border border-line bg-raised";
/** Tổng quan theo khung Hub: học tiếp, tiến độ, tra cứu, kho nội dung. */
export default function Dashboard({ lang, lessons, modules, tracks }: { lang: Lang; lessons: LessonMeta[]; modules: Module[]; tracks: Track[] }) {
  const hydrated = useHydrated();
  const { profile, skippedOnboarding, completed, resetProfile, engine } = useStore();
  if (!hydrated) return <div className="h-96" aria-busy="true" />;
  if (!profile && !skippedOnboarding) return <Onboarding lang={lang} tracks={tracks} />;
  const track = tracks.find((x) => x.id === profile?.track);
  const mine = trackLessons(lessons, track);
  const open = lessons.filter((l) => l.hasContent && !completed.includes(l.id));
  const next = open.find((l) => mine.includes(l)) ?? open[0];
  const done = mine.filter((l) => completed.includes(l.id)).length;
  const srcs = engineSrcs(engine);
  const eng = ENGINES.find((e) => e.id === engine)!;
  const expl = explainedJson.filter((e) => srcs.includes(e.id.split("-")[0] as "c4d"));
  const head: DictKey = !next ? "ov_h_done" : done ? "ov_h_keep" : "ov_h_welcome";
  return (
    <div className="space-y-10">
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className={`${card} p-5 sm:p-6`}>
          <p className="flex items-center gap-2 text-sm font-semibold text-accent-ink"><Icon name="Sprout" size={16} /><span className="truncate">{track ? `${track.title[lang]}, render bằng ${engine === "both" ? "Redshift và Octane" : eng.label}` : "Học và tra cứu Cinema 4D bằng tiếng Việt"}</span></p>
          <h1 className="mt-2 text-[28px] font-extrabold leading-[1.15] tracking-tight sm:text-[34px]" style={{ textWrap: "balance" }}>{t(lang, head)}</h1>
          {next ? (
            <Link href={`/${lang}/lessons/${next.id}/`} className="group mt-5 flex items-center gap-4 rounded-lg border border-line bg-surface p-4 hover:border-accent">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-accent text-on-accent"><Play size={20} aria-hidden className="ml-0.5" fill="currentColor" /></span>
              <span className="min-w-0 flex-1"><span className="block text-[13px] leading-5 text-muted">{done ? "Học tiếp" : "Bắt đầu từ đây"}, bài {next.id.slice(1)}, {next.minutes} phút</span><span className="block font-semibold leading-6 group-hover:text-accent-ink">{next.title[lang]}</span></span>
              <ArrowRight size={20} aria-hidden className="shrink-0 text-muted" />
            </Link>
          ) : <p className="mt-5 rounded-lg bg-success-soft p-4">Bài mới sẽ hiện ở đây khi soạn xong.</p>}
          <div className="mt-4">
            {profile ? <Link href={`/${lang}/settings/`} className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-line px-3 text-[13px] text-muted hover:border-line-strong hover:text-ink"><Settings2 size={14} aria-hidden />Đổi lộ trình</Link>
              : <button type="button" onClick={resetProfile} className="min-h-10 rounded-md border border-line px-3 text-[13px] text-muted hover:border-line-strong hover:text-ink">Trả lời 3 câu hỏi để xếp lộ trình</button>}
          </div>
        </div>
        <div className={`${card} p-5 sm:p-6`}>
          <div className="flex items-center gap-5"><Ring value={done} max={mine.length} label="Tiến độ" /><div className="min-w-0"><p className="text-sm text-muted">Lộ trình {track?.title[lang] ?? "đầy đủ"}</p><p className="text-2xl font-bold">{done}/{mine.length} bài</p></div></div>
          <ul className="mt-5 space-y-3">
            {modules.filter((m) => !track || track.modules.includes(m.id)).map((m, i) => { const ls = lessons.filter((l) => l.module === m.id), d = ls.filter((l) => completed.includes(l.id)).length; return (
              <li key={m.id}><Link href={`/${lang}/path/#${m.id}`} className="group block"><span className="mb-1 flex justify-between gap-3 text-[13px]"><span className="truncate group-hover:text-accent-ink">Chặng {m.id.slice(1)}: {m.title[lang]}</span><span className="font-mono text-muted">{d}/{ls.length}</span></span><ProgressBar value={d} max={ls.length} label={m.title[lang]} /></Link></li>); })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="ov-ref">
        <SectionTitle id="ov-ref" icon="Search">Tra cứu nhanh</SectionTitle>
        <button type="button" onClick={() => dispatchEvent(new Event(openSearch))} className="flex h-14 w-full items-center gap-3 rounded-lg border border-line bg-raised px-4 text-left text-muted hover:border-accent">
          <Search size={20} className="shrink-0 text-accent-ink" aria-hidden /><span className="flex-1 truncate">Gõ “Cloner”, “đèn trời” hoặc “khói lửa”…</span><span className="hidden sm:inline-flex"><span className="kbd !text-[12px]">Ctrl K</span></span>
        </button>
        <div className="mt-3 flex flex-wrap gap-2">
          {typesJson.map((c) => <Link key={c.id} href={`/${lang}/catalog/#${c.id}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-line bg-raised px-3 text-sm hover:border-accent"><Icon name={c.icon} size={15} className="text-accent-ink" />{c.title[lang]}</Link>)}
        </div>
      </section>

      <section aria-labelledby="ov-ex">
        <SectionTitle id="ov-ex" icon="BookOpenText" right={<Link href={`/${lang}/catalog/`} className="shrink-0 text-sm text-accent-ink">Xem danh mục</Link>}>Đã có giải thích tiếng Việt</SectionTitle>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {expl.slice(0, 6).map((e) => <li key={e.id}><Link href={`/${lang}/catalog/${e.id}/`} className={`${card} flex h-full flex-col gap-1 p-4 hover:border-accent`}><SrcTag src={e.id.split("-")[0] as "c4d"} /><span className="font-semibold">{NAMES[e.id] ?? e.id}</span><span className="text-[13px] leading-5 text-muted">{e.what}</span></Link></li>)}
        </ul>
      </section>

      <section aria-labelledby="ov-man">
        <SectionTitle id="ov-man" icon="Library">Tài liệu gốc</SectionTitle>
        <ul className="grid gap-2 sm:grid-cols-3">
          {srcs.map((s) => <li key={s}><Link href={`/${lang}/manual/`} className={`${card} group flex items-center gap-3 p-4 hover:border-accent`}><span className="min-w-0 flex-1"><span className="block font-semibold">{SOURCES[s].name} {SOURCES[s].version}</span><span className="block text-[13px] leading-5 text-muted">{nf(STATS.manual[s])} mục, tài liệu ngày {SOURCES[s].docs}</span></span><ChevronRight size={18} className="shrink-0 text-muted" aria-hidden /></Link></li>)}
        </ul>
      </section>
    </div>
  );
}
const NAMES: Record<string, string> = { "c4d-cloner-object": "Cloner Object", "c4d-plain": "Plain Effector", "c4d-randomize": "Random Effector", "c4d-spherical-field": "Spherical Field", "rs-dome-light": "Dome Light", "rs-standard-material": "Standard Material", "oc-hdr-texture-environment": "HDR/Texture Environment", "oc-universal-material": "Universal Material", "oc-portal-material": "Portal Material" };
