"use client";
import { useRef, useState } from "react";
import { nf } from "@/lib/app";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, PlayBar, useClock, useWon } from "./mini";
/** Khối chất lỏng đổ xuống: bán kính hạt, độ nhớt, và lớp vỏ Liquid Mesh. Cách tính theo Clavet 2005, hai chiều. */
const W = 240, H = 160;
interface S { x: Float32Array; y: Float32Array; u: Float32Array; v: Float32Array; n: number; r: number }
const fill = (r: number): S => { const d = r * 1.9, x: number[] = [], y: number[] = []; let row = 0; for (let b = H - 34; b > 34; b -= d * 0.88, row++) for (let a = 16 + (row % 2) * d * 0.5; a < 84; a += d) { x.push(a); y.push(b); } const n = x.length; return { x: Float32Array.from(x), y: Float32Array.from(y), u: new Float32Array(n), v: new Float32Array(n), n, r }; };
export default function LiquidSandbox() {
  const [r, setR] = useState("4"), [visc, setVisc] = useState(0), [view, setView] = useState("dots"), [inf, setInf] = useState(1.2), sim = useRef(fill(4));
  const step = (f: number) => {
    if (f === 0) { sim.current = fill(+r); return; }
    const { x, y, u, v, n, r: R } = sim.current, h = R * 3.4, sub = 3, dt = 1 / sub, cols = Math.ceil(W / h) + 1, mu = visc / 10;
    for (let s = 0; s < sub; s++) {
      const grid = new Map<number, number[]>(), ox = x.slice(), oy = y.slice();
      for (let i = 0; i < n; i++) { v[i] += 0.16 * dt; x[i] += u[i] * dt; y[i] += v[i] * dt; const k = Math.floor(y[i] / h) * cols + Math.floor(x[i] / h), a = grid.get(k); if (a) a.push(i); else grid.set(k, [i]); }
      const near: number[][] = Array.from({ length: n }, () => []);
      for (let i = 0; i < n; i++) { const cx = Math.floor(x[i] / h), cy = Math.floor(y[i] / h); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const j of grid.get((cy + b) * cols + cx + a) ?? []) if (j > i && (x[j] - x[i]) ** 2 + (y[j] - y[i]) ** 2 < h * h) near[i].push(j); }
      const d1 = new Float32Array(n), d2 = new Float32Array(n);
      for (let i = 0; i < n; i++) for (const j of near[i]) { const q = 1 - Math.hypot(x[j] - x[i], y[j] - y[i]) / h; d1[i] += q * q; d1[j] += q * q; d2[i] += q * q * q; d2[j] += q * q * q; }
      for (let i = 0; i < n; i++) for (const j of near[i]) { const dx = x[j] - x[i], dy = y[j] - y[i], l = Math.hypot(dx, dy) || 1e-4, q = 1 - l / h, m = Math.max(-0.4 * R, Math.min(0.4 * R, (0.045 * (d1[i] + d1[j] - 4.4) * q + 0.16 * (d2[i] + d2[j]) * q * q) * R * 0.12)); x[i] -= (dx / l) * m; y[i] -= (dy / l) * m; x[j] += (dx / l) * m; y[j] += (dy / l) * m; }
      for (let i = 0; i < n; i++) { if (x[i] < R) x[i] = R; if (x[i] > W - R) x[i] = W - R; if (y[i] > H - 6 - R) y[i] = H - 6 - R; if (x[i] > 150 - R && x[i] < 160 + R && y[i] > H - 40 - R) { if (y[i] < H - 38) y[i] = H - 40 - R; else x[i] = x[i] < 155 ? 150 - R : 160 + R; } u[i] = ((x[i] - ox[i]) / dt) * 0.999; v[i] = ((y[i] - oy[i]) / dt) * 0.999; }
      if (mu > 0) for (let k = 0; k < 1 + Math.round(mu * 3); k++) for (let i = 0; i < n; i++) for (const j of near[i]) { const q = 1 - Math.hypot(x[j] - x[i], y[j] - y[i]) / h; if (q > 0) { const a = ((u[j] - u[i]) * q * mu) / 5, b = ((v[j] - v[i]) * q * mu) / 5; u[i] += a; v[i] += b; u[j] -= a; v[j] -= b; } }
      if (mu > 0) for (let i = 0; i < n; i++) if (y[i] > H - 7 - R) u[i] *= 1 - mu * 0.4;
    }
  };
  const c = useClock(180, step), re = (g: () => void) => { g(); c.stop(); setTimeout(c.rewind); };
  const [won, clear] = useWon([visc >= 7 && c.f > 60, view === "mesh" && inf >= 1.8 && inf <= 3.2 && c.f > 10]);
  const draw = (g: CanvasRenderingContext2D) => {
    const { x, y, n, r: R } = sim.current;
    if (view === "dots") { g.fillStyle = "#5aa0ff"; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x[i], y[i], R * 0.92, 0, 7); g.fill(); } }
    else {
      const w = W, hh = H, F = new Float32Array(w * hh), k = R * inf * 1.15; for (let i = 0; i < n; i++) { const x0 = Math.max(0, Math.floor(x[i] - k)), x1 = Math.min(w - 1, Math.ceil(x[i] + k)), y0 = Math.max(0, Math.floor(y[i] - k)), y1 = Math.min(hh - 1, Math.ceil(y[i] + k)); for (let b = y0; b <= y1; b++) for (let a = x0; a <= x1; a++) { const d = ((a - x[i]) ** 2 + (b - y[i]) ** 2) / (k * k); if (d < 1) F[b * w + a] += (1 - d) ** 2; } }
      const im = new ImageData(w, hh); for (let i = 0; i < w * hh; i++) { const o = Math.max(0, Math.min(1, (F[i] - 0.32) * 5)), up = i >= w ? F[i] - F[i - w] : 0, l = Math.max(0, Math.min(1, 0.45 + up * 1.6)); im.data[i * 4] = 40 + 120 * l; im.data[i * 4 + 1] = 110 + 110 * l; im.data[i * 4 + 2] = 200 + 55 * l; im.data[i * 4 + 3] = 255 * o; }
      const t = document.createElement("canvas"); t.width = w; t.height = hh; t.getContext("2d")!.putImageData(im, 0, 0); g.imageSmoothingQuality = "high"; g.drawImage(t, 0, 0);
    }
    g.fillStyle = "#8d97ad"; g.fillRect(0, H - 6, W, 6); g.fillRect(150, H - 40, 10, 36);
  };
  return <Mini view={<><Pad w={W} h={H} label="Khối chất lỏng đổ xuống và tràn qua vách" draw={draw} deps={[c.f, view, inf, r]} /><PlayBar c={c} /></>}
    side={<><Seg label="Default Radius" opts={[["5", "Lớn"], ["4", "Vừa"], ["2.8", "Nhỏ"]]} value={r} onChange={(v) => re(() => setR(v))} /><p className="!mb-0 !mt-1 text-[13px] text-muted">{nf(fill(+r).n)} hạt cho cùng một khối nước.</p>
      <Range id="lq-v" label="Viscosity" hint="độ nhớt" value={visc} min={0} max={10} onChange={setVisc} /><Seg label="Hiển thị" opts={[["dots", "Hạt"], ["mesh", "Liquid Mesh"]]} value={view} onChange={setView} />{view === "mesh" && <Range id="lq-i" label="Influence Scale" hint="tầm nối giữa các hạt" value={inf} min={0.8} max={5} step={0.2} onChange={setInf} />}</>}
    status={view === "mesh" ? (inf < 1.8 ? "Vỏ quá mỏng: vẫn thấy từng viên. Tăng Influence Scale." : inf > 3.2 ? "Vỏ quá dày: giọt văng ra thành cục to." : "Vỏ vừa đủ liền mạch, khoảng hai tới ba lần bán kính hạt.") : visc >= 7 ? "Chảy chậm và dồn cục như mật ong." : visc < 2 ? "Chảy nhanh và bắn tung như nước." : "Hơi sánh, như dầu hoặc sơn."}
    tasks={[{ t: "Biến nước thành mật ong", done: won[0] }, { t: "Tạo mặt nước liền mạch, không thấy từng viên", done: won[1] }]}
    onReset={() => { setR("4"); setVisc(0); setView("dots"); setInf(1.2); clear(); c.stop(); setTimeout(c.rewind); }} foot="Mô phỏng hai chiều với vài trăm hạt. Cảnh thật cần hàng trăm nghìn hạt." />;
}
