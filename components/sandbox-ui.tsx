"use client";
/** Thanh trượt và nhóm nút dùng chung cho mọi sandbox. */
export function Range({ id, label, hint, value, min, max, step = 1, unit = "", onChange }: { id: string; label: string; hint: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (n: number) => void }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-sm"><span><b className="font-semibold">{label}</b> <span className="text-muted">{hint}</span></span><span className="font-mono text-[13px]">{value}{unit}</span></label>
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

