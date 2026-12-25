"use client";
import { useState } from "react";
import { Range } from "./sandbox-ui";
import { Mini, Pad, useWon } from "./mini";
/** Mặt bằng phòng ngủ theo kích thước thật. */
const W = 480, H = 390;
export default function RoomSandbox() {
  const [w, setW] = useState(260), [d, setD] = useState(260), [t, setT] = useState(4), [door, setDoor] = useState(60), [sill, setSill] = useState(30), [h, setH] = useState(220);
  const side = (w - 160) / 2, foot = d - 200, okWalk = side >= 60 && foot >= 70, okWall = t >= 10 && t <= 25, okDoor = door >= 80 && door <= 100, okH = h >= 260 && h <= 330, okS = sill >= 80 && sill <= 100, [won, clear] = useWon([okWalk, okWalk && okWall && okDoor && okH && okS]);
  const k = Math.min(0.6, 250 / (d + 2 * t), 290 / (w + 2 * t)), ox = 16 + (300 - (w + 2 * t) * k) / 2, oy = 24;
  const draw = (g: CanvasRenderingContext2D) => {
    const X = (v: number) => ox + (v + t) * k, Y = (v: number) => oy + (v + t) * k; g.fillStyle = "#d5dae4"; g.fillRect(X(-t), Y(-t), (w + 2 * t) * k, (d + 2 * t) * k); g.fillStyle = "#1c2230"; g.fillRect(X(0), Y(0), w * k, d * k); g.strokeStyle = "#2b3347"; g.lineWidth = 1; for (let i = 100; i < w; i += 100) { g.beginPath(); g.moveTo(X(i), Y(0)); g.lineTo(X(i), Y(d)); g.stroke(); } for (let i = 100; i < d; i += 100) { g.beginPath(); g.moveTo(X(0), Y(i)); g.lineTo(X(w), Y(i)); g.stroke(); }
    const bx = side; g.fillStyle = "#5b76a8"; g.beginPath(); g.roundRect(X(bx), Y(0), 160 * k, Math.min(200, d) * k, 5); g.fill(); g.fillStyle = "#cdd8ee"; g.beginPath(); g.roundRect(X(bx + 10), Y(8), 64 * k, 40 * k, 4); g.roundRect(X(bx + 86), Y(8), 64 * k, 40 * k, 4); g.fill();
    const zone = (x: number, y: number, a: number, b: number, ok: boolean) => { if (a <= 0 || b <= 0) return; g.fillStyle = ok ? "rgba(95,211,148,.2)" : "rgba(224,99,91,.35)"; g.fillRect(X(x), Y(y), a * k, b * k); }; zone(0, 0, side, 200, side >= 60); zone(bx + 160, 0, side, 200, side >= 60); zone(0, 200, w, foot, foot >= 70);
    g.fillStyle = "#1c2230"; g.fillRect(X(20), Y(d) - 1, door * k, t * k + 2); g.strokeStyle = okDoor ? "#5fd394" : "#ff8f87"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(20), Y(d)); g.lineTo(X(20), Y(d - door)); g.stroke(); g.beginPath(); g.arc(X(20), Y(d), door * k, -Math.PI / 2, 0); g.stroke(); g.fillStyle = "#8fc3ff"; g.fillRect(X(w) + (t * k) / 2 - 2, Y(40), 4, 120 * k);
    if (foot > 0) { g.fillStyle = "#ffc861"; g.beginPath(); g.ellipse(X(Math.min(w - 40, 150)), Y(200 + Math.max(22, foot / 2)), 25 * k, 14 * k, 0, 0, 7); g.fill(); g.beginPath(); g.arc(X(Math.min(w - 40, 150)), Y(200 + Math.max(22, foot / 2)), 10 * k, 0, 7); g.fill(); }
    g.fillStyle = "#c5cbd8"; g.font = "13px system-ui, sans-serif"; g.fillText(`${w} × ${d} cm, ${((w * d) / 10000).toFixed(1)} m²`, 16, 16); g.fillText("Nhìn từ trên", 16, 306);
    const ex = 340, base = 268, s = 0.72; g.fillStyle = "#1c2230"; g.fillRect(ex, base - h * s, 126, h * s); g.strokeStyle = "#d5dae4"; g.lineWidth = 3; g.strokeRect(ex, base - h * s, 126, h * s); const wt = Math.min(210, h - 15); g.fillStyle = okS ? "#8fc3ff" : "#b06a66"; g.fillRect(ex + 66, base - wt * s, 46, Math.max(4, (wt - sill) * s)); g.fillStyle = "#ffc861"; g.beginPath(); g.arc(ex + 32, base - 158 * s, 9, 0, 7); g.fill(); g.beginPath(); g.roundRect(ex + 20, base - 144 * s, 24, 144 * s, 8); g.fill(); g.fillStyle = "#c5cbd8"; g.fillText("Nhìn ngang", ex, 292); g.fillText("Người cao 170", ex, 310);
  };
  return <Mini view={<Pad w={W} h={H - 70} label="Mặt bằng và mặt cắt phòng ngủ" draw={draw} deps={[w, d, t, door, sill, h]} />}
    side={<><Range id="rm-w" label="Rộng" value={w} min={220} max={450} step={10} unit=" cm" onChange={setW} /><Range id="rm-d" label="Sâu" value={d} min={220} max={450} step={10} unit=" cm" onChange={setD} /><Range id="rm-h" label="Cao tới trần" value={h} min={200} max={400} step={10} unit=" cm" onChange={setH} /><Range id="rm-t" label="Tường dày" value={t} min={2} max={40} step={2} unit=" cm" onChange={setT} /><Range id="rm-o" label="Cửa đi rộng" value={door} min={50} max={130} step={5} unit=" cm" onChange={setDoor} /><Range id="rm-s" label="Bệ cửa sổ cao" value={sill} min={0} max={150} step={10} unit=" cm" onChange={setSill} /></>}
    status={!okWalk ? "Vùng đỏ quá hẹp, người không đi qua được. Giường 160 × 200 cm, lối đi nên từ 60 cm." : !okWall ? (t < 10 ? "Tường mỏng như giấy: ánh sáng dễ lọt và mép cửa trông giả." : "Tường dày như pháo đài.") : !okDoor ? "Cửa phòng ngủ thường rộng 80 đến 100 cm." : !okH ? "Trần nhà ở thường cao 260 đến 330 cm." : !okS ? "Bệ cửa sổ thường cao 80 đến 100 cm, ngang hông người." : "Phòng có kích thước đáng tin. Dựng 3D được rồi."}
    tasks={[{ t: "Đủ lối đi quanh giường", done: won[0] }, { t: "Mọi kích thước đều hợp lý", done: won[1] }]}
    onReset={() => { setW(260); setD(260); setT(4); setDoor(60); setSill(30); setH(220); clear(); }} foot="Các khoảng số là mức hay gặp ở nhà ở, dùng để kiểm tra bằng mắt." />;
}
