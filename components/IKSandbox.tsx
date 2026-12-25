"use client";
import { useRef, useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, at, useWon } from "./mini";
/** Cánh tay hai khúc: FK xoay từng khớp, IK kéo bàn tay. */
const W = 480, H = 320, S = [130, 175], A = 115, B = 100, CUP = [300, 118], rad = Math.PI / 180;
export default function IKSandbox() {
  const [mode, setMode] = useState("fk"), [a, setA] = useState(35), [b, setB] = useState(-15), [goal, setGoal] = useState<[number, number]>([240, 250]), [pole, setPole] = useState("down"), hold = useRef(false);
  let sa = a * rad, el = b * rad, over = false;
  if (mode === "ik") { const dx = goal[0] - S[0], dy = goal[1] - S[1], d0 = Math.hypot(dx, dy) || 1; over = d0 > A + B; const d = Math.max(Math.abs(A - B) + 1, Math.min(A + B - 0.5, d0)), k = pole === "down" ? 1 : -1, c = Math.acos((A * A + d * d - B * B) / (2 * A * d)); sa = Math.atan2(dy, dx) + c * k; el = -k * (Math.PI - Math.acos((A * A + B * B - d * d) / (2 * A * B))); }
  const E = [S[0] + Math.cos(sa) * A, S[1] + Math.sin(sa) * A], T = [E[0] + Math.cos(sa + el) * B, E[1] + Math.sin(sa + el) * B], near = Math.hypot(T[0] - CUP[0], T[1] - CUP[1]) < 12, [won, clear] = useWon([mode === "fk" && near, mode === "ik" && near]);
  const draw = (g: CanvasRenderingContext2D) => {
    g.strokeStyle = "#2b3140"; g.lineWidth = 1; g.beginPath(); g.arc(S[0], S[1], A + B, 0, 7); g.stroke();
    g.fillStyle = "#3a4356"; g.beginPath(); g.roundRect(S[0] - 62, S[1] - 22, 70, 160, 24); g.fill(); g.beginPath(); g.arc(S[0] - 27, S[1] - 58, 28, 0, 7); g.fill();
    g.fillStyle = "#8d97ad"; g.fillRect(CUP[0] - 6, CUP[1] + 26, 130, 6); g.fillStyle = near ? "#7fd1ae" : "#ffc861"; g.fillRect(CUP[0] + 6, CUP[1] - 14, 26, 40); g.strokeStyle = near ? "#7fd1ae" : "#ffc861"; g.lineWidth = 5; g.beginPath(); g.arc(CUP[0] + 34, CUP[1] + 6, 10, -1.4, 1.4); g.stroke();
    const limb = (p: number[], q: number[], w: number) => { g.strokeStyle = "#d98f5a"; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }; limb(S, E, 30); limb(E, T, 24);
    const bone = (p: number[], q: number[]) => { g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }; bone(S, E); bone(E, T); for (const p of [S, E, T]) { g.fillStyle = "#6ea0ff"; g.beginPath(); g.arc(p[0], p[1], 7, 0, 7); g.fill(); }
    if (mode === "ik") { g.strokeStyle = "#7fd1ae"; g.lineWidth = 2; g.strokeRect(goal[0] - 11, goal[1] - 11, 22, 22); g.beginPath(); g.moveTo(goal[0] - 16, goal[1]); g.lineTo(goal[0] + 16, goal[1]); g.moveTo(goal[0], goal[1] - 16); g.lineTo(goal[0], goal[1] + 16); g.stroke(); }
  };
  const drag = (e: React.PointerEvent) => { const [x, y] = at(e, W, H); setGoal([Math.max(10, Math.min(W - 10, x)), Math.max(10, Math.min(H - 10, y))]); };
  return <Mini view={<Pad w={W} h={H} label="Cánh tay với tới cái cốc" draw={draw} deps={[mode, a, b, goal, pole]} className={mode === "ik" ? "cursor-move touch-none" : ""} onPointerDown={(e) => { if (mode !== "ik") return; hold.current = true; e.currentTarget.setPointerCapture(e.pointerId); drag(e); }} onPointerMove={(e) => hold.current && drag(e)} onPointerUp={() => (hold.current = false)} onPointerCancel={() => (hold.current = false)} />}
    side={<><Seg label="Cách điều khiển" opts={[["fk", "FK, xoay từng khớp"], ["ik", "IK, kéo bàn tay"]]} value={mode} onChange={setMode} />{mode === "fk" ? <><Range id="ik-a" label="Vai" hint="góc xoay" value={a} min={-120} max={120} unit="°" onChange={setA} /><Range id="ik-b" label="Khuỷu" hint="góc gập" value={b} min={-150} max={150} unit="°" onChange={setB} /></> : <><Range id="ik-x" label="Goal X" hint="hoặc kéo trong hình" value={Math.round(goal[0])} min={10} max={470} onChange={(v) => setGoal([v, goal[1]])} /><Range id="ik-y" label="Goal Y" hint="cao thấp" value={Math.round(H - goal[1])} min={10} max={310} onChange={(v) => setGoal([goal[0], H - v])} /><Seg label="Khuỷu chỉ về đâu (Pole Vector)" opts={[["down", "Xuống dưới"], ["up", "Lên trên"]]} value={pole} onChange={setPole} /></>}</>}
    status={near ? "Tay chạm vào cốc." : mode === "fk" ? "Chỉnh hai góc để bàn tay chạm cốc. Xoay vai là khuỷu lệch theo, phải chỉnh lại." : over ? "Goal xa hơn tầm với: tay duỗi thẳng và không theo kịp." : "Kéo ô vuông xanh, vai và khuỷu tự xoay theo."}
    tasks={[{ t: "Chạm cốc bằng FK", done: won[0] }, { t: "Chạm cốc bằng IK", done: won[1] }]}
    onReset={() => { setMode("fk"); setA(35); setB(-15); setGoal([240, 250]); setPole("down"); clear(); }} foot="Bản hai chiều với hai khúc xương, cùng cách giải với IK Solver kiểu 2D." />;
}
