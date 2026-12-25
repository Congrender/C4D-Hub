"use client";
import { useMemo, useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, PlayBar, at, rnd, useClock, useWon } from "./mini";
/** Voronoi Fracture trên một tấm phẳng: số điểm, cách rải điểm, khe hở, vùng làm vỡ lan ra. */
const W = 480, H = 320, X0 = 70, Y0 = 40, X1 = 410, Y1 = 280; type P = [number, number];
const clip = (poly: P[], a: P, b: P): P[] => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], s = (p: P) => (p[0] - mx) * nx + (p[1] - my) * ny, o: P[] = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], u = s(p), v = s(q); if (u <= 0) o.push(p); if (u < 0 !== v < 0) { const t = u / (u - v); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
export default function FractureSandbox() {
  const [n, setN] = useState(30), [dist, setDist] = useState("uniform"), [hit, setHit] = useState<P>([240, 160]), [gap, setGap] = useState(0), [sort, setSort] = useState("field");
  const cells = useMemo(() => { const q = rnd(11), g = () => (q() + q() + q() + q() - 2) / 2, pts: P[] = []; let tries = 0; while (pts.length < n && tries++ < 4000) { const p: P = dist === "uniform" ? [X0 + q() * (X1 - X0), Y0 + q() * (Y1 - Y0)] : [hit[0] + g() * 230, hit[1] + g() * 180]; if (p[0] > X0 && p[0] < X1 && p[1] > Y0 && p[1] < Y1) pts.push(p); }
    return pts.map((p, i) => { let c: P[] = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]]; for (let j = 0; j < pts.length && c.length; j++) if (j !== i) c = clip(c, p, pts[j]); const m = c.reduce((a, v) => [a[0] + v[0] / c.length, a[1] + v[1] / c.length], [0, 0]); return { p, c, m, w: q(), h: 205 + q() * 40 }; }).filter((x) => x.c.length > 2); }, [n, dist, hit]);
  const area = (c: P[]) => Math.abs(c.reduce((s, p, i) => { const q = c[(i + 1) % c.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const c = useClock(90, () => {});
  const near = cells.filter((x) => Math.hypot(x.m[0] - hit[0], x.m[1] - hit[1]) < 60).map((x) => area(x.c)), far = cells.filter((x) => Math.hypot(x.m[0] - hit[0], x.m[1] - hit[1]) > 110).map((x) => area(x.c)), avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
  const [won, clear] = useWon([dist === "normal" && near.length > 4 && avg(near) * 2.5 < avg(far), sort === "field" && c.f > 60]);
  const draw = (g: CanvasRenderingContext2D) => {
    for (const [i, x] of cells.entries()) {
      const d = Math.hypot(x.m[0] - hit[0], x.m[1] - hit[1]), t = sort === "all" ? c.f : Math.max(0, c.f * 6 - d) / 6, e = t * t * 0.16, dx = ((x.m[0] - hit[0]) / (d + 30)) * Math.min(60, t * 1.6), y = Math.min(x.h + 70 - x.m[1], e + ((x.m[1] - hit[1]) / (d + 30)) * Math.min(20, t)), a = Math.min(1.4, t * 0.03) * (x.w - 0.5);
      g.save(); g.translate(x.m[0] + dx, x.m[1] + y); g.rotate(a); const k = Math.max(0.05, 1 - gap / Math.sqrt(area(x.c))); g.beginPath(); for (const p of x.c) g.lineTo((p[0] - x.m[0]) * k, (p[1] - x.m[1]) * k); g.closePath(); g.fillStyle = `hsl(${28 + ((i * 37) % 24)} 45% ${52 + ((i * 53) % 16)}%)`; g.fill(); g.lineWidth = 1; g.strokeStyle = "rgba(14,17,23,.75)"; g.stroke(); g.restore();
      if (c.f === 0) { g.fillStyle = "#1f8a4c"; g.beginPath(); g.arc(x.p[0], x.p[1], 2.4, 0, 7); g.fill(); }
    }
    g.strokeStyle = "#ff8585"; g.lineWidth = 2; g.beginPath(); g.arc(hit[0], hit[1], 9, 0, 7); g.moveTo(hit[0] - 14, hit[1]); g.lineTo(hit[0] + 14, hit[1]); g.moveTo(hit[0], hit[1] - 14); g.lineTo(hit[0], hit[1] + 14); g.stroke();
    if (sort === "field" && c.f > 0 && c.f < 60) { g.setLineDash([5, 5]); g.beginPath(); g.arc(hit[0], hit[1], c.f * 6, 0, 7); g.stroke(); g.setLineDash([]); }
  };
  return <Mini view={<><Pad w={W} h={H} label="Tấm phẳng bị chia thành các mảnh Voronoi" draw={draw} deps={[c.f, cells, gap, sort]} className="cursor-crosshair" onPointerDown={(e) => { const [x, y] = at(e, W, H); setHit([Math.max(X0 + 5, Math.min(X1 - 5, x)), Math.max(Y0 + 5, Math.min(Y1 - 5, y))]); c.rewind(); }} /><PlayBar c={c} /></>}
    side={<><Range id="vf-n" label="Point Amount" hint="số điểm, cũng là số mảnh" value={n} min={5} max={120} step={5} onChange={(v) => { setN(v); c.rewind(); }} /><Seg label="Distribution Type" opts={[["uniform", "Uniform, rải đều"], ["normal", "Normal, dồn vào giữa"]]} value={dist} onChange={(v) => { setDist(v); c.rewind(); }} /><Range id="vf-g" label="Offset Fragments" hint="khe giữa các mảnh" value={gap} min={0} max={8} onChange={setGap} /><Seg label="Khi nào mảnh rời ra" opts={[["all", "Cùng một lúc"], ["field", "Lan ra theo Field"]]} value={sort} onChange={(v) => { setSort(v); c.rewind(); }} /></>}
    status="Bấm vào tấm để đổi điểm va. Chấm xanh là điểm sinh ra từng mảnh."
    tasks={[{ t: "Mảnh nhỏ ở điểm va, mảnh to ở xa", done: won[0] }, { t: "Cho vết vỡ lan dần từ điểm va", done: won[1] }]}
    onReset={() => { setN(30); setDist("uniform"); setHit([240, 160]); setGap(0); setSort("field"); clear(); c.rewind(); }} foot="Bản hai chiều. Trong Cinema 4D các điểm nằm trong không gian ba chiều." />;
}
