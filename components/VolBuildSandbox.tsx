"use client";
import { useRef, useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, at, useWon } from "./mini";
/** Volume Builder nhìn theo lát cắt: hai khối, phép ghép, cỡ voxel và Smooth. */
const W = 480, H = 320, A: [number, number, number] = [195, 165, 82];
const box = (x: number, y: number, cx: number, cy: number) => { const a = Math.abs(x - cx) - 66, b = Math.abs(y - cy) - 44; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0); };
const OPS: Record<string, (a: number, b: number) => number> = { union: Math.min, sub: (a, b) => Math.max(a, -b), inter: Math.max };
export default function VolBuildSandbox() {
  const [op, setOp] = useState("union"), [vs, setVs] = useState("16"), [sm, setSm] = useState(0), [top, setTop] = useState("box"), [b, setB] = useState<[number, number]>([285, 150]), hold = useRef<[number, number] | null>(null);
  const v = +vs, nx = Math.ceil(W / v) + 1, ny = Math.ceil(H / v) + 1, F = new Float32Array(nx * ny), sd = (x: number, y: number) => { const c = Math.hypot(x - A[0], y - A[1]) - A[2], k = box(x, y, b[0], b[1]); return top === "box" ? OPS[op](c, k) : OPS[op](k, c); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[j * nx + i] = Math.max(-26, Math.min(26, sd(i * v, j * v)));
  for (let p = 0; p < sm * Math.max(1, Math.round((16 / v) ** 2 * 0.8)); p++) { const o = F.slice(); for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; F[k] = (o[k] * 2 + o[k - 1] + o[k + 1] + o[k - nx] + o[k + nx]) / 6; } }
  const overlap = Math.hypot(Math.max(Math.abs(A[0] - b[0]) - 66, 0), Math.max(Math.abs(A[1] - b[1]) - 44, 0)) < A[2] - 8;
  const [won, clear] = useWon([op === "sub" && overlap && v <= 8, op === "union" && overlap && sm >= 3 && v <= 8]);
  const count = F.reduce((s, x) => s + (Math.abs(x) < v * 3 ? 1 : 0), 0);
  const draw = (g: CanvasRenderingContext2D) => {
    const at4 = (i: number, j: number) => F[j * nx + i], P: [number, number][][] = [];
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], o: [number, number][] = []; for (let k = 0; k < 4; k++) { const p = c[k], q = c[(k + 1) % 4], a = at4(p[0], p[1]), d = at4(q[0], q[1]); if (a <= 0) o.push([p[0] * v, p[1] * v]); if (a <= 0 !== d <= 0) { const t = a / (a - d); o.push([(p[0] + (q[0] - p[0]) * t) * v, (p[1] + (q[1] - p[1]) * t) * v]); } } if (o.length > 2) P.push(o); }
    g.fillStyle = "#d98f5a"; g.strokeStyle = "#d98f5a"; g.lineWidth = 0.8; for (const p of P) { g.beginPath(); p.forEach((q) => g.lineTo(...q)); g.closePath(); g.fill(); g.stroke(); }
    if (v >= 8) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const f = at4(i, j); if (Math.abs(f) < v * 1.6) { g.fillStyle = f <= 0 ? "rgba(255,255,255,.75)" : "rgba(110,160,255,.8)"; g.fillRect(i * v - 1.2, j * v - 1.2, 2.4, 2.4); } }
    g.setLineDash([6, 5]); g.lineWidth = 1.6; g.strokeStyle = "#7fd1ae"; g.beginPath(); g.arc(A[0], A[1], A[2], 0, 7); g.stroke(); g.strokeStyle = "#6ea0ff"; g.strokeRect(b[0] - 66, b[1] - 44, 132, 88); g.setLineDash([]);
  };
  return <Mini view={<Pad w={W} h={H} label="Lát cắt của hai khối đang được ghép bằng voxel" draw={draw} deps={[op, vs, sm, top, b]} className="cursor-move touch-none" onPointerDown={(e) => { const [x, y] = at(e, W, H); hold.current = [x - b[0], y - b[1]]; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (!hold.current) return; const [x, y] = at(e, W, H); setB([Math.max(70, Math.min(W - 70, x - hold.current[0])), Math.max(50, Math.min(H - 50, y - hold.current[1]))]); }} onPointerUp={() => (hold.current = null)} onPointerCancel={() => (hold.current = null)} />}
    side={<><Seg label="Phép ghép" opts={[["union", "Union"], ["sub", "Subtract"], ["inter", "Intersect"]]} value={op} onChange={setOp} />{op === "sub" && <Seg label="Khối nào đi khoét" opts={[["box", "Hộp khoét cầu"], ["ball", "Cầu khoét hộp"]]} value={top} onChange={setTop} />}<Seg label="Voxel Size" opts={[["24", "24"], ["16", "16"], ["8", "8"], ["4", "4"]]} value={vs} onChange={setVs} /><Range id="vb-s" label="Smooth" hint="làm tan mép nối" value={sm} min={0} max={8} onChange={setSm} /></>}
    status={`${v >= 16 ? "Voxel to: góc bị vát, mép gợn." : "Voxel nhỏ: bám sát hình gốc."} Lớp voxel quanh bề mặt có ${count} ô ở lát cắt này. Kéo để dời cái hộp.`}
    tasks={[{ t: "Khoét một miếng, mép còn sắc", done: won[0] }, { t: "Nối hai khối mượt như đất sét", done: won[1] }]}
    onReset={() => { setOp("union"); setVs("16"); setSm(0); setTop("box"); setB([285, 150]); clear(); }} foot="Lát cắt hai chiều. Trong Cinema 4D, voxel là khối lập phương trong không gian." />;
}
