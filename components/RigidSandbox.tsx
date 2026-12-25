"use client";
import { useRef, useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, PlayBar, rnd, useClock, useWon } from "./mini";
/** Rigid Body hai chiều: hình va chạm của cái bát, và Substeps khi vật bay nhanh. */
const W = 480, H = 320, CX = 240, CY = 150, R = 100, FL = 290;
type B = { x: number; y: number; vx: number; vy: number; r: number; c: string };
type Seg2 = [number, number, number, number];
const arc = Array.from({ length: 19 }, (_, i) => { const a = (Math.PI * i) / 18; return [CX + R * Math.cos(a), CY + R * Math.sin(a) * 1.15] as [number, number]; });
const shell: Seg2[] = arc.slice(1).map((p, i) => [arc[i][0], arc[i][1], p[0], p[1]]);
const lid: Seg2 = [CX - R, CY, CX + R, CY], box: Seg2[] = [[CX - R, CY, CX + R, CY], [CX + R, CY, CX + R, CY + R * 1.15], [CX + R, CY + R * 1.15, CX - R, CY + R * 1.15], [CX - R, CY + R * 1.15, CX - R, CY]];
const WALL: Seg2 = [360, 90, 360, FL], COL = ["#ffc861", "#6ea0ff", "#7fd1ae", "#ff9d7a", "#c9a6ff"];
const start = (mode: string): B[] => { if (mode === "wall") return [{ x: 60, y: 190, vx: 70, vy: -3, r: 9, c: COL[0] }]; const q = rnd(7); return Array.from({ length: 22 }, (_, i) => ({ x: CX - 50 + (i % 6) * 20 + q() * 6, y: 60 - Math.floor(i / 6) * 26, vx: 0, vy: 0, r: 9 + q() * 3, c: COL[i % 5] })); };
export default function RigidSandbox() {
  const [mode, setMode] = useState("bowl"), [shape, setShape] = useState("hull"), [sub, setSub] = useState("1"), [bo, setBo] = useState(0.2), bs = useRef<B[]>(start("bowl"));
  const segs = mode === "wall" ? [WALL] : shape === "mesh" ? shell : shape === "hull" ? [lid, ...shell] : box;
  const step = (f: number) => {
    if (f === 0) { bs.current = start(mode); return; }
    const a = bs.current, n = +sub;
    for (let s = 0; s < n; s++) {
      for (const b of a) { b.vy += (mode === "wall" ? 0.25 : 0.9) / n; b.x += b.vx / n; b.y += b.vy / n; }
      for (let it = 0; it < 4; it++) {
        const hit = (b: B, nx: number, ny: number, d: number) => { b.x += nx * d; b.y += ny * d; const v = b.vx * nx + b.vy * ny; if (v < 0) { const e = v < -1.5 ? bo : 0; b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; b.vx *= 0.995; } };
        for (const b of a) {
          if (b.y > FL - b.r) hit(b, 0, -1, b.y - FL + b.r); if (b.x < b.r) hit(b, 1, 0, b.r - b.x); if (b.x > W - b.r) hit(b, -1, 0, b.x - W + b.r);
          for (const [x1, y1, x2, y2] of segs) { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy))), px = b.x - x1 - t * dx, py = b.y - y1 - t * dy, d = Math.hypot(px, py) || 1e-6; if (d < b.r + 3) hit(b, px / d, py / d, b.r + 3 - d); }
        }
        for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const p = a[i], q = a[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1e-6, o = p.r + q.r - d; if (o > 0) { const nx = dx / d, ny = dy / d; p.x -= (nx * o) / 2; p.y -= (ny * o) / 2; q.x += (nx * o) / 2; q.y += (ny * o) / 2; const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (v < 0) { const k = ((1 + (v < -1.5 ? bo : 0)) * v) / 2; p.vx += k * nx; p.vy += k * ny; q.vx -= k * nx; q.vy -= k * ny; } } }
      }
    }
  };
  const c = useClock(150, step), restart = (g: () => void) => { g(); c.rewind(); };
  const inside = bs.current.filter((b) => Math.hypot(b.x - CX, (b.y - CY) / 1.15) < R && b.y > CY).length, through = mode === "wall" && bs.current[0]?.x > WALL[0];
  const [won, clear] = useWon([mode === "bowl" && c.f > 90 && inside >= 15, mode === "wall" && c.f > 30 && !through]);
  const draw = (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#1a2030"; g.fillRect(0, FL, W, H - FL);
    const path = (l: Seg2[]) => { g.beginPath(); for (const [x1, y1, x2, y2] of l) { g.moveTo(x1, y1); g.lineTo(x2, y2); } g.stroke(); };
    if (mode === "bowl") { g.lineWidth = 6; g.strokeStyle = "#8d97ad"; path(shell); g.fillStyle = "rgba(255,120,120,.10)"; if (shape !== "mesh") { g.beginPath(); (shape === "box" ? box.map((s) => [s[0], s[1]]) : arc).forEach(([x, y]) => g.lineTo(x, y)); g.fill(); } g.lineWidth = 2; g.strokeStyle = "#ff8585"; g.setLineDash([6, 5]); path(segs); g.setLineDash([]); }
    else { g.lineWidth = 6; g.strokeStyle = "#8d97ad"; path([WALL]); }
    for (const b of bs.current) { g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); }
    g.fillStyle = "#c5cbd8"; g.font = "13px system-ui, sans-serif"; g.fillText(mode === "bowl" ? "Nét đứt đỏ: hình dùng để tính va chạm" : "Vách mỏng", mode === "bowl" ? 14 : 330, mode === "bowl" ? H - 10 : 80);
  };
  return <Mini view={<><Pad w={W} h={H} label="Các viên bi rơi vào một cái bát" draw={draw} deps={[c.f, mode, shape]} /><PlayBar c={c} /></>}
    side={<><Seg label="Cảnh" opts={[["bowl", "Thả bi vào bát"], ["wall", "Bắn bi vào vách"]]} value={mode} onChange={(v) => { setMode(v); bs.current = start(v); c.stop(); setTimeout(c.rewind); }} />
      {mode === "bowl" && <Seg label="Collision Shape của bát" opts={[["box", "Box"], ["hull", "Convex Hulls, Accuracy 0"], ["mesh", "Triangle Mesh"]]} value={shape} onChange={(v) => restart(() => setShape(v))} />}
      <Seg label="Substeps" opts={[["1", "1"], ["2", "2"], ["5", "5"], ["10", "10"]]} value={sub} onChange={(v) => restart(() => setSub(v))} />
      <Range id="rb-b" label="Bounciness" hint="độ nảy" value={bo} min={0} max={0.9} step={0.1} onChange={setBo} /></>}
    status={mode === "bowl" ? (c.f < 60 ? "Bấm Phát rồi xem bi có vào được lòng bát không." : inside >= 15 ? "Bi nằm trong lòng bát." : shape === "mesh" ? "Bi văng ra ngoài. Thử giảm Bounciness hoặc tăng Substeps." : "Bi nằm trên không khí: hình va chạm đã lấp kín lòng bát.") : c.f < 12 ? "Bấm Phát. Viên bi bay rất nhanh, mỗi khung đi 70 đơn vị." : through ? "Bi xuyên qua vách. Giữa hai lần tính, nó đã ở phía bên kia." : "Vách chặn được bi."}
    tasks={[{ t: "Cho bi nằm trong lòng bát", done: won[0] }, { t: "Bắn bi thật nhanh mà không xuyên vách", done: won[1] }]}
    onReset={() => { setMode("bowl"); setShape("hull"); setSub("1"); setBo(0.2); bs.current = start("bowl"); clear(); setTimeout(c.rewind); }} foot="Mô phỏng hai chiều để thấy nguyên lý, số liệu không phải của Cinema 4D." />;
}
