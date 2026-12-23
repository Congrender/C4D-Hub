"use client";
import { ENGINES } from "@/lib/app";
import { useHydrated, useStore } from "@/lib/store";

/** Chọn renderer cho toàn ứng dụng. Phần duy nhất thêm vào thanh trên của khung Hub. */
export default function EngineSwitch() {
  const h = useHydrated();
  const engine = useStore((s) => s.engine);
  const set = useStore((s) => s.setEngine);
  return (
    <div role="radiogroup" aria-label="Renderer" className="flex h-11 items-center gap-0.5 rounded-md border border-line bg-raised p-1">
      {ENGINES.map((e) => {
        const on = h && engine === e.id;
        return (
          <button key={e.id} type="button" role="radio" aria-checked={on} aria-label={e.label} title={e.label} onClick={() => set(e.id)}
            className={`flex h-9 items-center gap-1.5 rounded-sm px-2 text-[13px] font-semibold sm:px-2.5 ${on ? "bg-accent-soft text-ink" : "text-muted hover:bg-hover hover:text-ink"}`}>
            {e.id !== "octane" && <span className="h-2 w-2 rounded-full bg-rs" aria-hidden />}
            {e.id !== "redshift" && <span className="h-2 w-2 rounded-full bg-oc" aria-hidden />}
            <span className="hidden md:inline">{e.label}</span>
            {e.id !== "both" && <span className="md:hidden">{e.short}</span>}
          </button>
        );
      })}
    </div>
  );
}
