"use client";
import { useRef, useState } from "react";
import { HALF, bend, type V2 } from "@/lib/arm";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, at, useWon } from "./mini";
/** Tô Weight cho cẳng tay: sửa vùng bị kéo nhầm và làm mềm khớp. */
const W = 480, H = 340, NX = 27, NY = 5, X = (i: number) => (400 / (NX - 1)) * i, Y = (j: number) => (j / (NY - 1) - 0.5) * 2 * HALF;
const init = (): number[] => Array.from({ length: NX * NY }, (_, k) => { const i = Math.floor(k / NY), j = k % NY, x = X(i); return x >= 200 ? 1 : x > 50 && x < 125 && j >= 2 ? 0.55 : 0; });
export default function WeightSandbox() {
  const [w, setW] = useState(init), [deg, setDeg] = useState(70), [mode, setMode] = useState("smooth"), [size, setSize] = useState(34), hold = useRef(false), [cur, setCur] = useState<V2 | null>(null);
  const T = (p: V2): V2 => [36 + p[0] * 0.98, 226 + p[1] * 0.98], P = w.map((v, k) => T(bend([X(Math.floor(k / NY)), Y(k % NY)], v, deg)));
  const paint = (q: V2) => setW((o) => o.map((v, k) => { const d = Math.hypot(P[k][0] - q[0], P[k][1] - q[1]); if (d > size) return v; const f = (1 - d / size) * 0.5 + 0.15; if (mode === "add") return Math.min(1, v + f); if (mode === "sub") return Math.max(0, v - f); const i = Math.floor(k / NY), j = k % NY, n = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].filter(([a, b]) => a >= 0 && a < NX && b >= 0 && b < NY); return v + (n.reduce((s, [a, b]) => s + o[a * NY + b], 0) / n.length - v) * Math.min(1, f * 1.4); }));
  const bad = w.filter((v, k) => X(Math.floor(k / NY)) < 135 && v > 0.08).length; let jump = 0; for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NY; j++) if (X(i) > 135) jump = Math.max(jump, Math.abs(w[(i + 1) * NY + j] - w[i * NY + j]));
  const hand = w.slice(-NY * 5).every((v) => v > 0.9), [won, clear] = useWon([bad === 0, jump < 0.36 && hand]);
  const col = (v: number) => `hsl(${220 - v * 200} 75% ${30 + v * 28}%)`;
  const draw = (g: CanvasRenderingContext2D) => {
    for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NY - 1; j++) { const a = i * NY + j, q = [a, a + NY, a + NY + 1, a + 1]; g.beginPath(); q.forEach((k) => g.lineTo(...P[k])); g.closePath(); g.fillStyle = col(q.reduce((s, k) => s + w[k], 0) / 4); g.fill(); g.strokeStyle = "rgba(0,0,0,.45)"; g.lineWidth = 0.8; g.stroke(); }
    const j = T([200, 0]); g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.moveTo(...T([0, 0])); g.lineTo(...j); g.lineTo(...T(bend([400, 0], 1, deg))); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(...j, 5, 0, 7); g.fill();
    if (cur) { g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 1.5; g.beginPath(); g.arc(cur[0], cur[1], size, 0, 7); g.stroke(); }
    g.font = "13px system-ui, sans-serif"; [["Theo bắp tay", 0], ["Nửa nửa", 0.5], ["Theo cẳng tay", 1]].forEach(([t, v], i) => { g.fillStyle = col(v as number); g.fillRect(14 + i * 118, 14, 14, 14); g.fillStyle = "#d5dae4"; g.fillText(t as string, 34 + i * 118, 26); });
  };
  return <Mini view={<Pad w={W} h={H} label="Cánh tay tô màu theo mức ảnh hưởng của xương cẳng tay" draw={draw} deps={[w, deg, cur, size]} className="cursor-crosshair touch-none" onPointerDown={(e) => { hold.current = true; e.currentTarget.setPointerCapture(e.pointerId); const q = at(e, W, H); setCur(q); paint(q); }} onPointerMove={(e) => { const q = at(e, W, H); setCur(q); if (hold.current) paint(q); }} onPointerUp={() => (hold.current = false)} onPointerCancel={() => (hold.current = false)} />}
    side={<><Seg label="Cọ" opts={[["add", "Add"], ["sub", "Subtract"], ["smooth", "Smooth"]]} value={mode} onChange={setMode} /><Range id="wt-s" label="Cỡ cọ" value={size} min={16} max={70} step={2} onChange={setSize} /><Range id="wt-d" label="Gập khuỷu để thử" value={deg} min={0} max={120} step={5} unit="°" onChange={setDeg} /></>}
    status={bad ? `${bad} điểm trên bắp tay đang bị cẳng tay kéo theo. Dùng Subtract tô lên vùng đó.` : !hand ? "Bàn tay đang mất weight. Dùng Add tô lại phần đầu tay." : jump >= 0.36 ? "Khớp còn gãy cứng. Dùng Smooth quét qua khuỷu vài lần." : "Khuỷu gập mềm, bắp tay đứng yên."}
    tasks={[{ t: "Bắp tay không còn bị kéo nhầm", done: won[0] }, { t: "Khuỷu chuyển mềm, bàn tay vẫn theo cẳng tay", done: won[1] }]}
    onReset={() => { setW(init()); setDeg(70); setMode("smooth"); setSize(34); clear(); }} foot="Màu và cọ mô phỏng Weight Tool, chỉ với hai xương." />;
}
