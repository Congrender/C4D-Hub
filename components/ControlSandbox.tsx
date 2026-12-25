"use client";
import { useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, useWon } from "./mini";
/** Một thanh trượt điều khiển cả bàn tay, có giới hạn hai đầu. */
const W = 480, H = 330;
const FG = [{ x: 178, y: 170, l: [58, 40, 30], a: -98, c: 0 }, { x: 206, y: 160, l: [66, 46, 32], a: -92, c: 1 }, { x: 235, y: 160, l: [62, 44, 31], a: -86, c: 2 }, { x: 263, y: 170, l: [50, 34, 26], a: -79, c: 3 }];
export default function ControlSandbox() {
  const [way, setWay] = useState("each"), [one, setOne] = useState([0, 0, 0, 0, 0]), [fist, setFist] = useState(0), [spread, setSpread] = useState(0), [lim, setLim] = useState("off");
  const cl = (v: number) => (lim === "on" ? Math.max(0, Math.min(100, v)) : v), curl = way === "each" ? one.map(cl) : [0, 1, 2, 3, 4].map(() => cl(fist)), broken = curl.some((v) => v > 105 || v < -8), same = Math.max(...curl) - Math.min(...curl) < 12;
  const [won, clear] = useWon([way === "one" && !broken && curl[0] >= 90, way === "one" && lim === "on" && fist > 110]);
  const draw = (g: CanvasRenderingContext2D) => {
    const seg = (x: number, y: number, x2: number, y2: number, w: number, bad: boolean) => { g.strokeStyle = bad ? "#e0635b" : "#d99a70"; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = "rgba(60,35,22,.35)"; g.lineWidth = 1; g.beginPath(); g.arc(x, y, w / 2, 0, 7); g.stroke(); };
    g.fillStyle = "#d99a70"; g.beginPath(); g.roundRect(162, 160, 116, 118, 26); g.fill(); g.fillRect(184, 260, 72, 60);
    // ngón co lại: nhìn từ mặt, đốt ngắn dần rồi gập xuống lòng bàn tay
    FG.forEach((f, k) => { let x = f.x, y = f.y; const base = f.a + (k - 1.5) * spread * 0.16, v = curl[k] / 100; f.l.forEach((l, i) => { const th = v * (i === 0 ? 80 : i === 1 ? 95 : 60) + (i ? v * (i === 1 ? 80 : 165) : 0), c = Math.cos((th * Math.PI) / 180), r = (base * Math.PI) / 180, nx = x + Math.cos(r) * l * c, ny = y + Math.sin(r) * l * c; seg(x, y, nx, ny, 25 - i * 2, curl[k] > 105 || curl[k] < -8); x = nx; y = ny; }); });
    const t = curl[4] / 100, r = ((-152 + t * 128) * Math.PI) / 180, x1 = 172 + Math.cos(r) * 52, y1 = 236 + Math.sin(r) * 52, r2 = r + ((10 + t * 30) * Math.PI) / 180; seg(172, 236, x1, y1, 28, broken && curl[4] > 105); seg(x1, y1, x1 + Math.cos(r2) * 36, y1 + Math.sin(r2) * 36, 24, broken && curl[4] > 105);
    if (way === "one") { const v = cl(fist); g.strokeStyle = "#8d97ad"; g.lineWidth = 4; g.beginPath(); g.moveTo(350, 200); g.lineTo(450, 200); g.stroke(); g.fillStyle = "#ffc861"; g.beginPath(); g.arc(350 + Math.max(-20, Math.min(120, v)), 200, 11, 0, 7); g.fill(); g.fillStyle = "#c5cbd8"; g.font = "14px system-ui, sans-serif"; g.fillText("Nắm tay", 372, 178); g.fillText(`${v}%`, 388, 232); }
  };
  return <Mini view={<Pad w={W} h={H} label="Bàn tay co duỗi theo thanh trượt" draw={draw} deps={[way, one, fist, spread, lim]} />}
    side={<><Seg label="Cách điều khiển" opts={[["each", "Từng ngón"], ["one", "Một thanh User Data"]]} value={way} onChange={setWay} />
      {way === "each" ? ["Trỏ", "Giữa", "Áp út", "Út", "Cái"].map((t, i) => <Range key={t} id={`ct-${i}`} label={t} value={one[i]} min={-40} max={160} step={5} unit="%" onChange={(v) => setOne((o) => o.map((q, k) => (k === i ? v : q)))} />) : <><Range id="ct-f" label="Nắm tay" value={fist} min={-40} max={160} step={5} unit="%" onChange={setFist} /><Range id="ct-p" label="Xòe ngón" value={spread} min={0} max={100} step={5} unit="%" onChange={setSpread} /></>}
      <Seg label="Giới hạn 0 đến 100%" opts={[["off", "Tắt"], ["on", "Bật"]]} value={lim} onChange={setLim} /></>}
    status={broken ? "Ngón tay đang gập quá mức và xuyên vào lòng bàn tay." : way === "each" ? (same ? "Muốn nắm tay phải kéo năm thanh, và đặt năm khóa." : "Mỗi ngón một kiểu. Hợp để chỉ trỏ, nhưng lâu.") : "Một thanh, một khóa, cả bàn tay cùng cử động."}
    tasks={[{ t: "Nắm tay bằng đúng một thanh trượt", done: won[0] }, { t: "Kéo quá 110% mà ngón không gãy", done: won[1] }]}
    onReset={() => { setWay("each"); setOne([0, 0, 0, 0, 0]); setFist(0); setSpread(0); setLim("off"); clear(); }} foot="Hình vẽ hai chiều minh họa cách gom thông số." />;
}
