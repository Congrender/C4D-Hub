"use client";
import { CircleCheck, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
/** Thanh trượt và nhóm nút dùng chung cho mọi sandbox. */
export function Range({ id, label, hint = "", value, min, max, step = 1, unit = "", onChange }: { id: string; label: string; hint?: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (n: number) => void }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-sm"><span><b className="font-semibold">{label}</b> <span className="text-muted">{hint}</span></span><span className="whitespace-nowrap font-mono text-[13px]">{value}{unit}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="h-8 w-full accent-[var(--accent)]" />
    </div>
  );
}
export function Seg({ label, opts, value, onChange }: { label: string; opts: readonly (readonly [string, string])[]; value: string; onChange: (v: string) => void }) {
  return (
    <div><p className="!m-0 text-sm font-semibold">{label}</p>
      <div role="radiogroup" aria-label={label} className="mt-1 flex flex-wrap gap-1">
        {opts.map(([id, n]) => <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)} className={`h-9 rounded-md border px-3 text-[13px] ${value === id ? "border-accent bg-accent-soft font-semibold" : "border-line hover:border-line-strong"}`}>{n}</button>)}
      </div></div>
  );
}

/** Dòng chân sandbox: chú thích và nút Đặt lại. */
export function Foot({ children, onReset }: { children: ReactNode; onReset?: () => void }) {
  return <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 text-[13px] leading-5 text-muted"><span>{children}</span>{onReset && <button type="button" onClick={onReset} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 hover:bg-hover hover:text-ink"><RotateCcw size={14} aria-hidden />Đặt lại</button>}</figcaption>;
}
export const NoGL = ({ show }: { show: boolean }) => (show ? <p className="absolute inset-0 !m-0 grid place-items-center p-6 text-center text-sm text-white/80">Trình duyệt này không vẽ được khung 3D. Phần giải thích bên dưới vẫn đủ để học.</p> : null);
/** Danh sách việc tự chấm. */
export function Tasks({ title, items }: { title: string; items: { t: string; done: boolean }[] }) {
  return <div className="border-t border-line p-4"><p className="!m-0 text-sm font-semibold">{title}</p><ul className="!m-0 !mt-1 !list-none !p-0">{items.map((x) => <li key={x.t} className="!m-0 flex items-start gap-2 !p-0 py-0.5 text-[15px]"><CircleCheck size={18} aria-hidden className={`mt-1 shrink-0 ${x.done ? "text-success" : "text-muted opacity-50"}`} /><span>{x.t}{x.done && <b className="ml-2 text-[13px] font-semibold text-success">Xong</b>}</span></li>)}</ul></div>;
}
