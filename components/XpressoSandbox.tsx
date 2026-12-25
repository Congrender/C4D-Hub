"use client";
import { useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, PlayBar, useClock, useWon } from "./mini";
/** XPresso: vị trí xe đi qua Range Mapper rồi điều khiển góc xoay bánh. */
const W = 480, H = 320, R = 30, C = 2 * Math.PI * R, GY = 250;
export default function XpressoSandbox() {
  const [link, setLink] = useState("no"), [iu, setIu] = useState(100), [ou, setOu] = useState(180), [clamp, setClamp] = useState("yes"), c = useClock(120, () => {}), x = Math.round(c.f * 2.6);
  const raw = (x / iu) * ou, deg = link === "no" ? 0 : clamp === "yes" ? Math.min(raw, ou) : raw, need = (x / C) * 360, ratio = (ou / iu) * (C / 360), good = Math.abs(ratio - 1) < 0.03;
  const [won, clear] = useWon([link === "yes" && good && c.f > 20 && Math.abs(deg - need) < 12, link === "yes" && good && clamp === "no" && x > iu + 40]);
  const draw = (g: CanvasRenderingContext2D) => {
    const node = (nx: number, w: number, t: string, col: string, rows: string[]) => { g.fillStyle = "#1c222d"; g.strokeStyle = "#3a4356"; g.lineWidth = 1; g.beginPath(); g.roundRect(nx, 22, w, 74, 6); g.fill(); g.stroke(); g.fillStyle = col; g.beginPath(); g.roundRect(nx, 22, w, 22, [6, 6, 0, 0]); g.fill(); g.fillStyle = "#fff"; g.font = "600 12px system-ui, sans-serif"; g.fillText(t, nx + 8, 37); g.font = "12px system-ui, sans-serif"; g.fillStyle = "#c5cbd8"; rows.forEach((r, i) => g.fillText(r, nx + 10, 62 + i * 20)); };
    const wire = (a: number, b: number, on: boolean) => { if (on) { g.strokeStyle = "#ffc861"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(a, 58); g.lineTo(b, 58); g.stroke(); } g.fillStyle = "#e0635b"; g.beginPath(); g.arc(a, 58, 5, 0, 7); g.fill(); g.fillStyle = "#5b8def"; g.beginPath(); g.arc(b, 58, 5, 0, 7); g.fill(); };
    node(12, 118, "Xe", "#33425f", ["Position X", `${x} cm`]); node(172, 136, "Range Mapper", "#5a4a30", ["Input → Output", `${Math.round(raw)}°${clamp === "yes" && raw > ou ? ` bị chặn ở ${ou}°` : ""}`]); node(350, 118, "Bánh xe", "#2f4a37", ["Rotation B", `${Math.round(deg)}°`]); wire(130, 172, link === "yes"); wire(308, 350, link === "yes");
    g.fillStyle = "#1a2030"; g.fillRect(0, GY, W, H - GY); g.strokeStyle = "#4a5468"; g.lineWidth = 1; g.fillStyle = "#8992a6"; g.font = "11px system-ui, sans-serif"; for (let i = 0; i <= 320; i += 40) { g.beginPath(); g.moveTo(60 + i, GY); g.lineTo(60 + i, GY + 8); g.stroke(); g.fillText(`${i}`, 60 + i - 8, GY + 22); }
    const wx = 60 + x; g.fillStyle = "#6ea0ff"; g.beginPath(); g.roundRect(wx - 48, GY - 92, 110, 40, 10); g.fill(); g.beginPath(); g.roundRect(wx - 22, GY - 118, 58, 32, 10); g.fill();
    g.save(); g.translate(wx, GY - R); g.rotate((deg * Math.PI) / 180); g.fillStyle = "#2b2f3a"; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = "#c5cbd8"; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos((i * Math.PI) / 2) * 22, Math.sin((i * Math.PI) / 2) * 22); g.stroke(); } g.fillStyle = "#ffc861"; g.beginPath(); g.arc(0, R - 5, 4, 0, 7); g.fill(); g.restore();
    // vệt sơn: chấm vàng in xuống đường mỗi khi chạm đất
    g.fillStyle = "#ffc861"; const per = deg > 0 ? (x / deg) * 360 : Infinity; for (let i = 0; i * per <= x + 0.1 && i < 20; i++) g.fillRect(60 + i * per - 3, GY - 1, 6, 4);
  };
  return <Mini view={<><Pad w={W} h={H} label="Chiếc xe chạy, góc xoay của bánh lấy từ vị trí xe" draw={draw} deps={[c.f, link, iu, ou, clamp]} /><PlayBar c={c} /></>}
    side={<><Seg label="Dây nối" opts={[["no", "Chưa nối"], ["yes", "Đã nối"]]} value={link} onChange={setLink} /><Range id="xp-i" label="Input Upper" hint="xe chạy bao xa" value={iu} min={60} max={300} step={2} unit=" cm" onChange={setIu} /><Range id="xp-o" label="Output Upper" hint="thì bánh xoay bao nhiêu" value={ou} min={90} max={720} step={90} unit="°" onChange={setOu} /><Seg label="Clamp" opts={[["yes", "Bật"], ["no", "Tắt"]]} value={clamp} onChange={setClamp} /></>}
    status={link === "no" ? "Chưa nối dây: xe chạy mà bánh đứng yên." : clamp === "yes" && x > iu ? "Clamp đang bật nên bánh dừng ở điểm cuối, xe thì vẫn đi." : good ? "Bánh lăn khít mặt đường." : ratio > 1 ? "Bánh quay quá nhanh, như bị trượt tại chỗ." : "Bánh quay quá chậm, như bị kéo lê."}
    tasks={[{ t: "Cho bánh lăn khít đường. Bánh bán kính 30 cm có chu vi khoảng 188 cm", done: won[0] }, { t: "Cho bánh lăn tiếp khi xe đi quá Input Upper", done: won[1] }]}
    onReset={() => { setLink("no"); setIu(100); setOu(180); setClamp("yes"); clear(); c.rewind(); }} foot="Mô phỏng ý tưởng, không phải XPresso Editor thật." />;
}
