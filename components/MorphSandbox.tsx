"use client";
import { useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, useWon } from "./mini";
/** Pose Morph: trộn các pose của một khuôn mặt, và mí mắt đi thẳng hay đi cong. */
const W = 480, H = 330;
export default function MorphSandbox() {
  const [tab, setTab] = useState("face"), [smile, setSmile] = useState(0), [brow, setBrow] = useState(0), [o, setO] = useState(0), [l, setL] = useState(0), [r, setR] = useState(0), [lid, setLid] = useState(50), [rot, setRot] = useState("linear");
  const [won, clear] = useWon([tab === "face" && smile >= 60 && ((l >= 90 && r <= 20) || (r >= 90 && l <= 20)), tab === "face" && o >= 70 && brow >= 60 && smile <= 30, tab === "lid" && rot === "rot" && lid >= 40 && lid <= 70]);
  const face = (g: CanvasRenderingContext2D) => {
    const cx = 240, cy = 168, s = smile / 100, b = brow / 100, m = o / 100; g.fillStyle = "#e0a878"; g.beginPath(); g.ellipse(cx, cy, 112, 126 + m * 8, 0, 0, 7); g.fill();
    if (s > 0.05) { g.fillStyle = `rgba(210,95,80,${s * 0.35})`; g.beginPath(); g.ellipse(cx - 70, cy + 28, 20, 13, 0, 0, 7); g.ellipse(cx + 70, cy + 28, 20, 13, 0, 0, 7); g.fill(); }
    for (const [sx, c] of [[-1, l / 100], [1, r / 100]]) { const ex = cx + sx * 44, ey = cy - 22, op = Math.max(0.03, 1 - c - s * 0.18) * (1 + b * 0.15); g.save(); g.beginPath(); g.ellipse(ex, ey, 23, 27 * op, 0, 0, 7); g.fillStyle = "#fff"; g.fill(); g.clip(); g.fillStyle = "#3a2a24"; g.beginPath(); g.arc(ex, ey, 12, 0, 7); g.fill(); g.restore(); g.strokeStyle = "#7a4a33"; g.lineWidth = 3; g.beginPath(); g.ellipse(ex, ey, 23, 27 * op, 0, Math.PI, 0); g.stroke(); g.lineWidth = 8; g.strokeStyle = "#4a3026"; g.beginPath(); g.moveTo(ex - 24, ey - 40 - b * 20 + (sx < 0 ? 2 : 6)); g.quadraticCurveTo(ex, ey - 50 - b * 26, ex + 24, ey - 40 - b * 20 + (sx < 0 ? 6 : 2)); g.stroke(); }
    const mw = 34 + s * 26 - m * 20, my = cy + 58, up = s * 24; g.fillStyle = "#7c2f2b"; g.strokeStyle = "#a5503f"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - mw, my - up); g.quadraticCurveTo(cx, my + up * 0.9 - m * 22 + 2, cx + mw, my - up); g.quadraticCurveTo(cx, my + up * 1.5 + m * 48 + 5, cx - mw, my - up); g.closePath(); g.fill(); g.stroke();
  };
  const eye = (g: CanvasRenderingContext2D) => {
    const cx = 215, cy = 170, R = 92, k = lid / 100, a0 = (-118 * Math.PI) / 180, a1 = (12 * Math.PI) / 180, L = R + 9; g.fillStyle = "#eef0f4"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.fillStyle = "#4d86c9"; g.beginPath(); g.arc(cx, cy, R, -0.42, 0.42); g.quadraticCurveTo(cx + R * 0.72, cy, cx + R * Math.cos(-0.42), cy + R * Math.sin(-0.42)); g.fill();
    const n = 26, P: [number, number][] = []; let hit = false; for (let i = 0; i <= n; i++) { const f = i / n, p = a0 + 0.02 - (1 - f) * 0.7, q = a0 + (a1 - a0) * f - (1 - f) * 0.7; const A = [cx + L * Math.cos(p), cy + L * Math.sin(p)], B = [cx + L * Math.cos(q), cy + L * Math.sin(q)], t = p + (q - p) * k, c = rot === "rot" ? [cx + L * Math.cos(t), cy + L * Math.sin(t)] : [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; if (Math.hypot(c[0] - cx, c[1] - cy) < R) hit = true; P.push([c[0], c[1]]); }
    g.lineWidth = 11; for (let i = 1; i < P.length; i++) { g.strokeStyle = Math.hypot(P[i][0] - cx, P[i][1] - cy) < R ? "#e0635b" : "#e0a878"; g.beginPath(); g.moveTo(...P[i - 1]); g.lineTo(...P[i]); g.stroke(); }
    g.fillStyle = "#c5cbd8"; g.font = "14px system-ui, sans-serif"; g.fillText("Mắt nhìn ngang. Mí trên đang khép.", 14, 26); if (hit) { g.fillStyle = "#ff9a92"; g.fillText("Phần đỏ: mí đi xuyên qua nhãn cầu", 14, 48); }
  };
  return <Mini view={<Pad w={W} h={H} label={tab === "face" ? "Khuôn mặt đổi theo các pose" : "Mí mắt khép qua nhãn cầu"} draw={tab === "face" ? face : eye} deps={[tab, smile, brow, o, l, r, lid, rot]} />}
    side={<><Seg label="Cảnh" opts={[["face", "Trộn biểu cảm"], ["lid", "Mí mắt"]]} value={tab} onChange={setTab} />{tab === "face" ? <><Range id="mo-s" label="Cười" value={smile} min={0} max={100} step={5} unit="%" onChange={setSmile} /><Range id="mo-b" label="Nhướn mày" value={brow} min={0} max={100} step={5} unit="%" onChange={setBrow} /><Range id="mo-o" label="Miệng chữ O" value={o} min={0} max={100} step={5} unit="%" onChange={setO} /><Range id="mo-l" label="Nhắm mắt trái" value={l} min={0} max={100} step={5} unit="%" onChange={setL} /><Range id="mo-r" label="Nhắm mắt phải" value={r} min={0} max={100} step={5} unit="%" onChange={setR} /></> : <><Range id="mo-k" label="Khép mí" value={lid} min={0} max={100} step={5} unit="%" onChange={setLid} /><Seg label="Đường đi của điểm" opts={[["linear", "Đường thẳng"], ["rot", "Rotational, đường cong"]]} value={rot} onChange={setRot} /></>}</>}
    tasks={[{ t: "Nháy một mắt và cười", done: won[0] }, { t: "Làm mặt ngạc nhiên", done: won[1] }, { t: "Khép mí nửa chừng mà không xuyên nhãn cầu", done: won[2] }]}
    onReset={() => { setTab("face"); setSmile(0); setBrow(0); setO(0); setL(0); setR(0); setLid(50); setRot("linear"); clear(); }} foot="Mỗi thanh là một pose. Các pose cộng dồn lên dáng gốc." />;
}
