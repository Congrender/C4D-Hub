"use client";
import { useState } from "react";
import type { Lang, Track } from "@/lib/types";
import { t, type DictKey } from "@/lib/i18n";
import { useStore, type Experience } from "@/lib/store";
import TrackQuiz from "./TrackQuiz";
import { ENGINES, type Engine } from "@/lib/app";

function Choice({ selected, onClick, title, desc }: { selected: boolean; onClick: () => void; title: string; desc?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`rounded-lg border p-4 text-left transition-colors ${selected ? "border-accent bg-accent-soft" : "border-line bg-raised hover:border-line-strong"}`}
    >
      <span className="block font-semibold">{title}</span>
      {desc && <span className="mt-1 block text-sm leading-[22px] text-muted">{desc}</span>}
    </button>
  );
}

export default function Onboarding({ lang, tracks }: { lang: Lang; tracks: Track[] }) {
  const setProfile = useStore((s) => s.setProfile);
  const skip = useStore((s) => s.skipOnboarding);
  const [step, setStep] = useState(0);
  const [experience, setExp] = useState<Experience | null>(null);
  const [track, setTrack] = useState<string | null>(null);
  const [engine, setEng] = useState<Engine | null>(null);
  const [help, setHelp] = useState(false);
  const setEngine = useStore((s) => s.setEngine);

  const steps: { q: DictKey; ok: boolean; body: React.ReactNode }[] = [
    {
      q: "ob_q_exp",
      ok: !!experience,
      body: (["none", "some", "other3d"] as Experience[]).map((e) => (
        <Choice key={e} selected={experience === e} onClick={() => setExp(e)} title={t(lang, e === "none" ? "ob_exp_none" : e === "some" ? "ob_exp_some" : "ob_exp_other")} />
      )),
    },
    {
      q: "ob_q_goal",
      ok: !!track,
      body: <>{tracks.map((tr) => <Choice key={tr.id} selected={track === tr.id} onClick={() => setTrack(tr.id)} title={tr.title[lang]} desc={tr.desc[lang]} />)}<button type="button" onClick={() => setHelp(!help)} aria-expanded={help} className="rounded-lg border border-dashed border-line-strong p-4 text-left hover:border-accent"><span className="block font-semibold">Chưa biết chọn gì?</span><span className="mt-1 block text-sm leading-[22px] text-muted">Trả lời 3 câu, app gợi ý cho bạn</span></button></>,
    },
    {
      q: "ob_q_engine",
      ok: !!engine,
      body: ENGINES.map((e) => <Choice key={e.id} selected={engine === e.id} onClick={() => setEng(e.id)} title={e.label} desc={e.id === "both" ? "Hiện cả hai cạnh nhau, hợp khi bạn chưa chọn." : `Bài học và danh mục chỉ hiện phần Cinema 4D và ${e.label}.`} />),
    },
  ];
  const cur = steps[step];
  const last = step === steps.length - 1;

  return (
    <section aria-labelledby="ob-title" className="mx-auto max-w-2xl py-6">
      <h1 id="ob-title" className="text-[28px] font-extrabold leading-9 tracking-tight">{t(lang, "ob_title")}</h1>
      <p className="mt-2 text-muted">{t(lang, "ob_sub")}</p>
      <ol className="mt-6 flex gap-2" aria-label={`${step + 1}/${steps.length}`}>
        {steps.map((_, i) => (
          <li key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-accent" : "bg-sunken"}`} />
        ))}
      </ol>
      <fieldset className="mt-8">
        <legend className="text-[22px] font-bold leading-[30px]">{t(lang, cur.q)}</legend>
        <div role="radiogroup" className="mt-4 grid gap-3 sm:grid-cols-2">{cur.body}</div>
      </fieldset>
      {step === 1 && help && <div className="mt-4"><TrackQuiz tracks={tracks} onPick={(id) => { setTrack(id); setHelp(false); setStep(2); }} /></div>}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        {step > 0 && (
          <button type="button" onClick={() => setStep(step - 1)} className="h-10 rounded-md border border-line px-4 font-medium hover:bg-hover">
            {t(lang, "ob_back")}
          </button>
        )}
        <button
          type="button"
          disabled={!cur.ok}
          onClick={() => {
            if (!last) setStep(step + 1);
            else { setEngine(engine!); setProfile({ experience: experience!, track: track!, minutesPerDay: 20 }); }
          }}
          className="h-10 rounded-md bg-accent px-5 font-semibold text-on-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t(lang, last ? "ob_finish" : "ob_next")}
        </button>
        <span className="ml-auto flex flex-wrap gap-x-4 gap-y-1">
          <button type="button" onClick={() => skip(true)} className="text-sm text-link underline">
            {t(lang, "ob_ref_only")}
          </button>
          <button type="button" onClick={() => skip()} className="text-sm text-link underline">
            {t(lang, "ob_skip")}
          </button>
        </span>
      </div>
    </section>
  );
}
