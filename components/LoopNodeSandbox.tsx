"use client";
import { useState } from "react";
import { proj } from "@/lib/iso";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, useWon } from "./mini";
/** Range chạy một vòng lặp: mỗi lượt đặt một khối. Cầu thang thẳng, cầu thang xoắn. */
const W = 480, H = 370;
export default function LoopNodeSandbox() {
  const [n, setN] = useState(4), [rise, setRise] = useState(0), [run, setRun] = useState(0), [rot, setRot] = useState(0), [wide, setWide] = useState(120), [step, setStep] = useState("all");
  const lim = step === "all" ? n : Math.min(n, +step), straight = n >= 8 && rise >= 14 && rise <= 20 && run >= 24 && run <= 32 && rot === 0, spiral = n >= 12 && rise >= 12 && rot >= 15 && rot * (n - 1) >= 300 && run <= 6, [won, clear] = useWon([straight && rise * 2 + run >= 60 && rise * 2 + run <= 66, spiral]);
  const draw = (g: CanvasRenderingContext2D) => {
    type Q = { d: number; p: [number, number, number][]; l: number }; const Qs: Q[] = [], tall = 18, m = Math.max(1, rot ? 60 : 0), tr = Math.max(26, run + 2);
    for (let i = 0; i < lim; i++) { const a = (i * rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), y0 = i * rise; const T = (x: number, z: number): [number, number] => { const X = rot ? x + 18 : x - i * run, Z = z; return rot ? [X * c - Z * s, X * s + Z * c] : [X, Z]; };
      const x1 = rot ? wide : tr, zz = rot ? Math.max(14, Math.tan((rot * Math.PI) / 360) * 70) : wide / 2, B = [T(0, -zz), T(x1, -zz), T(x1, zz), T(0, zz)]; const mid = B.reduce((q, b) => q + b[0] + b[1], 0) / 4;
      Qs.push({ d: y0 * 3 + mid * 0.9 + 0.5, p: B.map((b) => [b[0], y0 + tall, b[1]] as [number, number, number]), l: 70 }); B.forEach((b, k) => { const e = B[(k + 1) % 4], nx = e[1] - b[1], nz = -(e[0] - b[0]); if (nx + nz > 0) Qs.push({ d: y0 * 3 + mid * 0.9, p: [[b[0], y0, b[1]], [e[0], y0, e[1]], [e[0], y0 + tall, e[1]], [b[0], y0 + tall, b[1]]], l: nx > nz ? 40 : 54 }); }); }
    const all = Qs.flatMap((q) => q.p.map((p) => proj(...p, 1, 0, 0))), x0 = Math.min(...all.map((p) => p[0]), -90), xx = Math.max(...all.map((p) => p[0]), 90), y0 = Math.min(...all.map((p) => p[1]), -80), yy = Math.max(...all.map((p) => p[1]), 40), k = Math.min(1.5, 420 / (xx - x0), 300 / (yy - y0)), ox = W / 2 - ((x0 + xx) / 2) * k, oy = 196 - ((y0 + yy) / 2) * k; void m;
    Qs.sort((a, b) => a.d - b.d).forEach((q) => { g.beginPath(); q.p.forEach((p) => g.lineTo(...proj(...p, k, ox, oy))); g.closePath(); g.fillStyle = `hsl(28 48% ${q.l}%)`; g.fill(); g.strokeStyle = "rgba(14,17,23,.7)"; g.lineWidth = 1; g.stroke(); });
    g.fillStyle = "#c5cbd8"; g.font = "13px ui-monospace, monospace"; g.fillText(step === "all" ? `Range: 0 → ${n}` : `i = ${lim - 1}:  y = ${(lim - 1) * rise}, ${rot ? `xoay = ${(lim - 1) * rot}°` : `x = ${(lim - 1) * run}`}`, 14, 22);
  };
  return <Mini view={<Pad w={W} h={H} label="Các bậc thang được đặt theo vòng lặp" draw={draw} deps={[n, rise, run, rot, wide, step]} />}
    side={<><Range id="ln-n" label="Range, End" hint="số lượt lặp" value={n} min={1} max={24} onChange={(v) => { setN(v); setStep("all"); }} /><Range id="ln-y" label="i × cao" hint="mỗi bậc cao" value={rise} min={0} max={24} unit=" cm" onChange={setRise} /><Range id="ln-x" label="i × tới" hint="mặt bậc" value={run} min={0} max={40} unit=" cm" onChange={setRun} /><Range id="ln-r" label="i × xoay" value={rot} min={0} max={45} step={5} unit="°" onChange={setRot} /><Range id="ln-w" label="Bề rộng bậc" value={wide} min={60} max={160} step={10} unit=" cm" onChange={setWide} /><Seg label="Xem tới lượt" opts={[["1", "1"], ["2", "2"], ["3", "3"], ["all", "Hết"]]} value={step} onChange={setStep} /></>}
    status={rise === 0 && run === 0 && rot === 0 ? `${n} khối đang nằm chồng khít một chỗ, vì lượt nào cũng ra cùng vị trí.` : `Hai lần chiều cao cộng mặt bậc: ${rise * 2 + run} cm. ${rot ? `Cả thang xoay ${rot * (n - 1)}°.` : rise * 2 + run >= 60 && rise * 2 + run <= 66 ? "Đi thoải mái." : "Thang dễ đi thường ở khoảng 60 đến 66."}`}
    tasks={[{ t: "Cầu thang thẳng từ 8 bậc, dễ đi", done: won[0] }, { t: "Cầu thang xoắn gần trọn một vòng, từ 12 bậc", done: won[1] }]}
    onReset={() => { setN(4); setRise(0); setRun(0); setRot(0); setWide(120); setStep("all"); clear(); }} foot="Trong node, i là con số Range đưa ra ở mỗi lượt." />;
}
