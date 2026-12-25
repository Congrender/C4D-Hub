"use client";
import { useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, PlayBar, useClock, useWon } from "./mini";
/** Danh sách Field: hai vùng, cách trộn, và Freeze để vùng đã quét qua thì giữ lại. */
const W = 480, H = 330, N = 20, M = 13, X = (i: number) => 26 + i * 22.5, Y = (j: number) => 30 + j * 22.5;
export default function FieldMixSandbox() {
  const [op, setOp] = useState("normal"), [r, setR] = useState(70), [x, setX] = useState(300), [frz, setFrz] = useState("off"), c = useClock(90, () => {});
  const ax = 60 + c.f * 4, ball = (px: number, py: number, cx: number, cy: number, R: number) => { const t = Math.max(0, Math.min(1, (R - Math.hypot(px - cx, py - cy)) / (R * 0.35))); return t * t * (3 - 2 * t); };
  const moved = c.f > 0, cx = moved ? ax : 200, base = (px: number, py: number) => { if (frz === "on" && moved) { const near = Math.max(60, Math.min(ax, px)); return ball(px, py, near, 165, 105); } return ball(px, py, cx, 165, 105); };
  const val = (px: number, py: number) => { const a = base(px, py), b = ball(px, py, x, 165, r); return op === "normal" ? b : op === "add" ? Math.min(1, a + b) : op === "sub" ? Math.max(0, a - b) : op === "min" ? Math.min(a, b) : Math.max(a, b); };
  const d = Math.abs(x - cx), ring = op === "sub" && d < 14 && r >= 40 && r <= 90, lens = op === "min" && d > 30 && d < 150, [won, clear] = useWon([ring, lens, frz === "on" && c.f >= 89 && op !== "normal"]);
  const draw = (g: CanvasRenderingContext2D) => {
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const v = val(X(i), Y(j)); g.save(); g.translate(X(i), Y(j)); g.rotate(v * 0.785); const s = 5 + v * 11; g.fillStyle = `hsl(${218 - v * 190} ${50 + v * 40}% ${38 + v * 24}%)`; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); }
    g.setLineDash([5, 5]); g.lineWidth = 1.5; g.strokeStyle = "#8fb4ff"; g.beginPath(); g.arc(cx, 165, 105, 0, 7); g.stroke(); g.strokeStyle = "#ffc861"; g.beginPath(); g.arc(x, 165, r, 0, 7); g.stroke(); g.setLineDash([]);
  };
  return <Mini view={<><Pad w={W} h={H} label="Lưới khối vuông đổi cỡ và màu theo hai vùng Field" draw={draw} deps={[op, r, x, frz, c.f]} /><PlayBar c={c} /></>}
    side={<><Seg label="Cách trộn của vùng vàng" opts={[["normal", "Normal"], ["add", "Add"], ["sub", "Subtract"], ["min", "Min"], ["max", "Max"]]} value={op} onChange={setOp} /><Range id="fm-r" label="Bán kính vùng vàng" value={r} min={20} max={120} step={5} onChange={setR} /><Range id="fm-x" label="Vị trí vùng vàng" value={x} min={40} max={440} step={10} onChange={setX} /><Seg label="Lớp Freeze trên vùng xanh" opts={[["off", "Tắt"], ["on", "Bật"]]} value={frz} onChange={setFrz} /></>}
    status={op === "normal" ? "Normal ở độ mạnh 100%: lớp trên che hẳn lớp dưới, nên vùng xanh như không tồn tại." : op === "sub" ? "Subtract: vùng vàng khoét một lỗ trong vùng xanh." : op === "min" ? "Min: chỉ còn phần chung của hai vùng." : op === "max" ? "Max: lấy giá trị cao hơn, hai vùng gộp lại mà không quá mức." : "Add: chỗ chồng nhau cộng dồn."}
    tasks={[{ t: "Tạo một vành khuyên, giữa rỗng", done: won[0] }, { t: "Chỉ tác động vào phần chung của hai vùng", done: won[1] }, { t: "Bấm Phát, cho vùng xanh quét qua tới đâu giữ lại tới đó", done: won[2] }]}
    onReset={() => { setOp("normal"); setR(70); setX(300); setFrz("off"); c.rewind(); clear(); }} foot="Vùng xanh nằm dưới, vùng vàng nằm trên trong danh sách. Kéo về khung 0 để vùng xanh đứng giữa." />;
}
