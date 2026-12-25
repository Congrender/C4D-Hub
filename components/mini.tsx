"use client";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import { Foot, Tasks } from "./sandbox-ui";
/** Khung chung cho các sandbox nhỏ của chặng Chuyên đề: canvas bên trái, thông số bên phải, việc tự chấm ở dưới. */
export function Mini({ view, side, tasks, foot, onReset, status }: { view: ReactNode; side: ReactNode; tasks?: { t: string; done: boolean }[]; foot: ReactNode; onReset?: () => void; status?: ReactNode }) {
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col justify-center bg-[#0e1117]">{view}</div>
        <div className="space-y-4 border-t border-line p-4 md:border-l md:border-t-0">{side}</div>
      </div>
      {status && <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{status}</p>}
      {tasks && <Tasks title={`Thử làm ${tasks.length === 1 ? "việc này" : `${["", "", "hai", "ba"][tasks.length]} việc này`}`} items={tasks} />}
      <Foot onReset={onReset}>{foot}</Foot>
    </figure>
  );
}
/** Canvas vẽ theo hệ tọa độ w × h cố định, nét trên màn hình mật độ cao, co theo cột. */
export function Pad({ w, h, label, draw, deps, className = "", ...on }: { w: number; h: number; label: string; draw: (g: CanvasRenderingContext2D) => void; deps: unknown[]; className?: string } & Pick<React.ComponentProps<"canvas">, "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel">) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current; if (!c) return; const k = 2; if (c.width !== w * k) { c.width = w * k; c.height = h * k; } const g = c.getContext("2d")!; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = "#0e1117"; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = "round"; draw(g); }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} width={w * 2} height={h * 2} role="img" aria-label={label} className={`block h-auto w-full ${className}`} {...on} />;
}
/** Vị trí con trỏ theo tọa độ w × h của Pad, đúng cả khi trang phóng chữ. */
export const at = (e: React.PointerEvent, w: number, h: number): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h]; };
/** Đồng hồ 30 khung mỗi giây, tự dừng ở khung end. */
export function useClock(end: number, step: (f: number) => void) {
  const [f, setF] = useState(0), [run, setRun] = useState(false), fn = useRef(step); fn.current = step;
  const now = useRef(0);
  useEffect(() => { if (!run) return; let id = 0, last = 0; const g = (t: number) => { if (t - last >= 32) { last = t; now.current++; fn.current(now.current); setF(now.current); if (now.current >= end) return setRun(false); } id = requestAnimationFrame(g); }; id = requestAnimationFrame(g); return () => cancelAnimationFrame(id); }, [run, end]);
  return { f, run, play: () => { if (now.current >= end) { now.current = 0; setF(0); fn.current(0); } setRun(true); }, stop: () => setRun(false), rewind: () => { now.current = 0; setF(0); setRun(false); fn.current(0); }, again: () => { now.current = 0; setF(0); fn.current(0); setRun(true); } };
}
export function PlayBar({ c }: { c: ReturnType<typeof useClock> }) {
  return <div className="flex items-center gap-3 p-3"><button type="button" onClick={c.run ? c.stop : c.play} className="inline-flex h-10 items-center gap-2 rounded-md bg-[#6ea0ff] px-4 text-sm font-semibold text-[#0d1118]">{c.run ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{c.run ? "Dừng" : "Phát"}</button><button type="button" onClick={c.rewind} className="h-10 rounded-md border border-white/25 px-3 text-sm text-white hover:border-white/60">Về khung 0</button><span className="ml-auto font-mono text-[13px] text-white/80">Khung {c.f}</span></div>;
}
/** Nhớ việc đã làm xong: đã đạt một lần thì giữ, tới khi bấm Đặt lại. */
export function useWon(now: boolean[]): [boolean[], () => void] {
  const [w, setW] = useState(() => now.map(() => false));
  useEffect(() => { if (now.some((v, i) => v && !w[i])) setW(now.map((v, i) => v || w[i])); }, now); // eslint-disable-line react-hooks/exhaustive-deps
  return [w, () => setW(now.map(() => false))];
}
/** Số ngẫu nhiên có hạt giống, để hình không đổi mỗi lần vẽ. */
export const rnd = (seed: number) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
export type { RefObject };
