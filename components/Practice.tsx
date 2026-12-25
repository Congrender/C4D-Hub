"use client";
import { useState } from "react";
import { useHydrated, useStore } from "@/lib/store";
import Icon from "./Icon";
export type PracticeSet = Record<string, { t: string; s: string[]; ok: string }>;
/** Bài tập ngắn của bài nền, đổi theo lộ trình đang chọn. Người học vẫn xem được bài của lộ trình khác. */
export default function Practice({ id, data, tracks }: { id: string; data: PracticeSet; tracks: { id: string; title: string; icon: string }[] }) {
  const h = useHydrated(), mine = useStore((s) => s.profile?.track), saved = useStore((s) => s.rubric), toggle = useStore((s) => s.toggleRubric), [pick, setPick] = useState<string>();
  const ls = tracks.filter((t) => data[t.id]), own = h ? ls.find((t) => t.id === mine) : undefined, t = ls.find((x) => x.id === pick) ?? own ?? ls[0], p = data[t.id], key = `bt-${id}-${t.id}`, done = h && !!saved[key]?.length;
  return (
    <div className="my-5 rounded-lg border border-line bg-raised">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line p-3 sm:px-4"><label htmlFor="bt-lo-trinh" className="text-sm text-muted">Lộ trình</label><select id="bt-lo-trinh" value={t.id} onChange={(e) => setPick(e.target.value)} className="h-10 min-w-0 rounded-md border border-line bg-surface px-3 text-sm font-semibold">{ls.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select>{own?.id === t.id && <span className="text-sm text-muted">Lộ trình của bạn</span>}</div>
      <div className="p-4"><p className="!m-0 flex items-start gap-2 text-[17px] font-bold"><Icon name={t.icon} size={20} className="mt-1 shrink-0 text-accent-ink" />{p.t}</p>
        <ol className="!mb-0 !mt-3">{p.s.map((x) => <li key={x}>{x}</li>)}</ol>
        <p className="!mb-0 !mt-4 rounded-md bg-success-soft px-3 py-2.5 text-sm"><b>Đạt khi:</b> {p.ok}</p>
        <label className="mt-3 flex min-h-10 w-fit cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={done} onChange={() => toggle(key, 0)} className="h-5 w-5 accent-[var(--accent)]" />Tôi đã làm xong</label>
      </div>
    </div>
  );
}
