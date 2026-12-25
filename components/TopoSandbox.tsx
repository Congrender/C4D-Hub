"use client";
import { useState } from "react";
import { HALF, JOINT, auto, bend, type V2 } from "@/lib/arm";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, useWon } from "./mini";
/** Vòng cạnh quanh khớp: cùng một góc gập, thêm vòng đúng chỗ thì khuỷu tròn. */
const W = 480, H = 330;
export default function TopoSandbox() {
  const [n, setN] = useState(1), [gap, setGap] = useState(18), [base, setBase] = useState("3"), [deg, setDeg] = useState(110);
  const k = +base, cols = new Set<number>(); for (let i = 0; i <= 4 * k; i++) { const x = (400 / (4 * k)) * i; if (n === 0 || Math.abs(x - JOINT) > ((n - 1) / 2) * gap + 6) cols.add(x); } for (let i = 0; i < n; i++) cols.add(JOINT + (i - (n - 1) / 2) * gap);
  const xs = [...cols].sort((a, b) => a - b), rows = [-1, -0.5, 0, 0.5, 1], P = xs.map((x) => rows.map((r) => bend([x, r * HALF], auto(x, 70), deg)));
  const turn = (r: number) => { let m = 0; for (let i = 1; i < xs.length - 1; i++) { const a = P[i - 1][r], b = P[i][r], c = P[i + 1][r], d = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); m = Math.max(m, Math.abs(((d * 180) / Math.PI + 540) % 360 - 180)); } return m; };
  const crack = Math.round(turn(4)), faces = (xs.length - 1) * 8, ok = deg >= 100 && crack <= 36, [won, clear] = useWon([ok, ok && faces <= 96]);
  const T = (p: V2): V2 => [40 + p[0] * 0.95, 250 + p[1] * 0.95];
  const draw = (g: CanvasRenderingContext2D) => {
    for (let i = 0; i < xs.length - 1; i++) for (let r = 0; r < 4; r++) { const near = Math.abs((xs[i] + xs[i + 1]) / 2 - JOINT) < 40; g.beginPath(); for (const p of [P[i][r], P[i + 1][r], P[i + 1][r + 1], P[i][r + 1]]) g.lineTo(...T(p)); g.closePath(); g.fillStyle = near ? "#d98f5a" : "#c07f52"; g.fill(); g.strokeStyle = "rgba(14,17,23,.8)"; g.lineWidth = 1; g.stroke(); }
    for (const x of xs) if (n && Math.abs(x - JOINT) <= ((n - 1) / 2) * gap + 0.1) { const c = P[xs.indexOf(x)]; g.strokeStyle = "#6ea0ff"; g.lineWidth = 2.5; g.beginPath(); c.forEach((p) => g.lineTo(...T(p))); g.stroke(); }
    const e = T(bend([400, 0], 1, deg)), j = T([JOINT, 0]); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2; g.beginPath(); g.moveTo(...T([0, 0])); g.lineTo(...j); g.lineTo(...e); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(...j, 5, 0, 7); g.fill();
  };
  return <Mini view={<Pad w={W} h={H} label="Cánh tay gập ở khuỷu, thấy rõ các vòng cạnh" draw={draw} deps={[n, gap, base, deg]} />}
    side={<><Range id="tp-n" label="Vòng cạnh ở khuỷu" hint="vạch xanh" value={n} min={0} max={5} onChange={setN} />{n > 1 && <Range id="tp-g" label="Khoảng cách các vòng" value={gap} min={6} max={40} step={2} onChange={setGap} />}<Range id="tp-d" label="Góc gập" value={deg} min={0} max={130} step={5} unit="°" onChange={setDeg} /><Seg label="Lưới phần còn lại" opts={[["2", "Thưa"], ["3", "Vừa"], ["9", "Dày đều"]]} value={base} onChange={setBase} /></>}
    status={`${faces} mặt. Chỗ gãy lớn nhất ở mặt ngoài khuỷu: ${crack}°. ${crack <= 36 ? "Nhìn đã tròn." : "Còn thấy góc nhọn."}`}
    tasks={[{ t: "Gập từ 100° trở lên mà khuỷu vẫn tròn, chỗ gãy dưới 36°", done: won[0] }, { t: "Làm được như vậy với tối đa 96 mặt", done: won[1] }]}
    onReset={() => { setN(1); setGap(18); setBase("3"); setDeg(110); clear(); }} foot="Mặt cắt ngang của cánh tay. Trong Cinema 4D các vòng này chạy quanh cả ống tay." />;
}
