"use client";
import { useRef, useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, at, useWon } from "./mini";
/** Character Object: chỉnh các núm cho khớp với nhân vật, rồi Bind và thử cử động. */
const W = 480, H = 380, CX = 240; type V = [number, number];
const N = ["vai", "khuỷu", "cổ tay", "hông", "gối", "cổ chân"], GOAL: V[] = [[52, 128], [106, 150], [156, 168], [24, 226], [30, 284], [32, 340]], START: V[] = [[38, 104], [72, 132], [104, 158], [18, 200], [20, 250], [20, 300]];
export default function RigFitSandbox() {
  const [tab, setTab] = useState("adjust"), [sym, setSym] = useState("off"), [L, setL] = useState(START), [R, setR] = useState(START), [pose, setPose] = useState(60), hold = useRef<{ s: -1 | 1; i: number } | null>(null);
  const err = (a: V[]) => a.map((p, i) => Math.hypot(p[0] - GOAL[i][0], p[1] - GOAL[i][1])), off = [...err(L), ...err(R)].filter((d) => d > 9).length, [won, clear] = useWon([off === 0, tab === "bind" && off === 0 && pose >= 30]);
  const rot = (p: V, c: V, a: number): V => { const x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const draw = (g: CanvasRenderingContext2D) => {
    const a = tab === "bind" ? (-pose * Math.PI) / 180 : 0;
    const limb = (s: number, pts: V[], w: number[]) => { g.strokeStyle = "#c98a66"; for (let i = 0; i < pts.length - 1; i++) { g.lineWidth = w[i]; g.beginPath(); g.moveTo(CX + s * pts[i][0], pts[i][1]); g.lineTo(CX + s * pts[i + 1][0], pts[i + 1][1]); g.stroke(); } };
    for (const s of [-1, 1]) { const J = s < 0 ? L : R, el = J[1]; // phần da xa hơn khuỷu của rig thì xoay quanh khuỷu của rig
      const along = (t: number): V => (t < 1 ? [GOAL[0][0] + (GOAL[1][0] - GOAL[0][0]) * t, GOAL[0][1] + (GOAL[1][1] - GOAL[0][1]) * t] : [GOAL[1][0] + (GOAL[2][0] + 16 - GOAL[1][0]) * (t - 1), GOAL[1][1] + (GOAL[2][1] + 6 - GOAL[1][1]) * (t - 1)]);
      const ux = J[1][0] - J[0][0], uy = J[1][1] - J[0][1], ul = Math.hypot(ux, uy) || 1, pts = Array.from({ length: 25 }, (_, i) => { const p = along(i / 12), k = ((p[0] - el[0]) * ux + (p[1] - el[1]) * uy) / ul, m = Math.max(0, Math.min(1, k / 14 + 0.5)); const q = rot(p, el, a); return [p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m] as V; });
      limb(s, pts, pts.map((_, i) => 27 - i * 0.35)); limb(s, [GOAL[3], GOAL[4], [GOAL[5][0], GOAL[5][1] + 6]], [36, 30]); g.lineWidth = 20; g.beginPath(); g.moveTo(CX + s * 30, 354); g.lineTo(CX + s * 46, 356); g.stroke(); }
    g.fillStyle = "#c98a66"; g.beginPath(); g.roundRect(CX - 56, 108, 112, 132, 34); g.fill(); g.beginPath(); g.arc(CX, 62, 38, 0, 7); g.fill(); g.fillRect(CX - 12, 92, 24, 24); g.fillStyle = "#3b2a22"; g.beginPath(); g.arc(CX - 13, 58, 4, 0, 7); g.arc(CX + 13, 58, 4, 0, 7); g.fill();
    for (const s of [-1, 1] as const) { const J = s < 0 ? L : R, pj = J.map((p, i) => (i === 2 ? rot(p, J[1], a) : p)); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 2; for (const c of [[0, 1, 2], [3, 4, 5]]) { g.beginPath(); c.forEach((i) => g.lineTo(CX + s * pj[i][0], pj[i][1])); g.stroke(); }
      pj.forEach((p, i) => { const good = Math.hypot(J[i][0] - GOAL[i][0], J[i][1] - GOAL[i][1]) <= 9; g.lineWidth = 3; g.strokeStyle = good ? "#5fd394" : "#ffc861"; g.fillStyle = "rgba(14,17,23,.55)"; g.beginPath(); g.arc(CX + s * p[0], p[1], 9, 0, 7); g.fill(); g.stroke(); }); }
  };
  const move = (s: -1 | 1, i: number, p: V) => { const put = (a: V[]) => a.map((q, k) => (k === i ? p : q)); if (s < 0 || sym === "on") setL(put); if (s > 0 || sym === "on") setR(put); };
  return <Mini view={<Pad w={W} h={H} label="Bộ xương mẫu đặt lên nhân vật" draw={draw} deps={[L, R, tab, pose]} className={tab === "adjust" ? "cursor-pointer touch-none" : ""}
    onPointerDown={(e) => { if (tab !== "adjust") return; const [x, y] = at(e, W, H); let b = 24; for (const s of [-1, 1] as const) (s < 0 ? L : R).forEach((p, i) => { const d = Math.hypot(CX + s * p[0] - x, p[1] - y); if (d < b) { b = d; hold.current = { s, i }; } }); if (hold.current) e.currentTarget.setPointerCapture(e.pointerId); }}
    onPointerMove={(e) => { const h = hold.current; if (!h) return; const [x, y] = at(e, W, H); move(h.s, h.i, [Math.max(4, h.s * (x - CX)), Math.max(20, Math.min(H - 14, y))]); }} onPointerUp={() => (hold.current = null)} onPointerCancel={() => (hold.current = null)} />}
    side={<><Seg label="Bước" opts={[["adjust", "Adjust, chỉnh núm"], ["bind", "Bind, rồi thử tay"]]} value={tab} onChange={setTab} />{tab === "adjust" ? <><Seg label="Symmetry" opts={[["off", "Tắt"], ["on", "Bật"]]} value={sym} onChange={(v) => { setSym(v); if (v === "on") setR(L); }} /><button type="button" onClick={() => { setL(GOAL); setR(GOAL); }} className="min-h-10 rounded-md border border-line px-3 text-sm hover:border-accent">Xem đáp án</button></> : <Range id="rf-p" label="Gập khuỷu" value={pose} min={0} max={110} step={5} unit="°" onChange={setPose} />}</>}
    status={tab === "bind" ? (off ? "Khớp chưa đặt đúng chỗ nên cánh tay gãy sai vị trí. Quay lại Adjust." : "Khuỷu gập đúng chỗ.") : off ? `Còn ${off} núm vàng chưa đúng khớp. Núm ở ${N.slice(0, 3).join(", ")}, ${N.slice(3).join(", ")}. Bật Symmetry để chỉnh một bên là đủ.` : "Mọi núm đã khớp. Sang bước Bind."}
    tasks={[{ t: "Đưa mọi núm về đúng khớp", done: won[0] }, { t: "Bind rồi gập tay, khuỷu gập đúng chỗ", done: won[1] }]}
    onReset={() => { setTab("adjust"); setSym("off"); setL(START); setR(START); setPose(60); clear(); }} foot="Mô phỏng ý tưởng của các tab Adjust và Binding, chỉ với tay và chân." />;
}
