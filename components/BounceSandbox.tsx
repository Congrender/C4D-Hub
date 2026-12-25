"use client";
import { useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, PlayBar, useClock, useWon } from "./mini";
/** Quả bóng nảy: khoảng cách giữa các khung, bẹp và giãn, độ cao giảm dần. */
const W = 480, H = 320, G = 280, R = 20, F = 90;
export default function BounceSandbox() {
  const [ease, setEase] = useState("even"), [keep, setKeep] = useState(100), [sq, setSq] = useState(0), [ghost, setGhost] = useState("on"), c = useClock(F, () => {});
  const pos = (f: number): { x: number; y: number; v: number; hit: number } => { let t = f, h = 190, dur = 13, first = true; for (let n = 0; n < 14; n++) { const len = first ? dur : dur * 2; if (t <= len || n === 13) { const u = first ? t / dur : t / dur - 1, a = Math.min(1, Math.abs(u)), y = h * (ease === "grav" ? 1 - a * a : 1 - a); return { x: 40 + f * 4.5, y: G - R - Math.max(0, y), v: ease === "grav" ? a * Math.sqrt(h / 190) : 0.6, hit: Math.min(t, len - t) < 1 && !(first && t < 1) ? Math.sqrt(h / 190) : 0 }; } t -= len; h *= first ? (keep / 100) : keep / 100; dur = Math.max(1.5, 13 * Math.sqrt(h / 190)); first = false; } return { x: 0, y: 0, v: 0, hit: 0 }; };
  const good = ease === "grav" && keep >= 45 && keep <= 85, [won, clear] = useWon([good && c.f >= F - 1, good && sq >= 15 && sq <= 45 && c.f >= F - 1]);
  const ball = (g: CanvasRenderingContext2D, f: number, a: number) => { const p = pos(f), k = sq / 100, s = p.hit ? 1 - k * p.hit : 1 + k * 0.55 * p.v * p.v, q = pos(f + 0.5), an = p.hit ? 0 : Math.atan2(q.y - p.y, q.x - p.x) - Math.PI / 2; g.save(); g.globalAlpha = a; g.translate(p.x, p.hit ? G - R * s : p.y); g.rotate(p.hit ? 0 : an * Math.min(1, k * 3)); g.scale(1 / Math.sqrt(s), s); g.fillStyle = "#ff9d5c"; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = "rgba(90,40,10,.6)"; g.lineWidth = 2; g.stroke(); g.restore(); };
  const draw = (g: CanvasRenderingContext2D) => { g.fillStyle = "#1a2030"; g.fillRect(0, G, W, H - G); if (ghost === "on") for (let f = 0; f <= F; f += 2) { const p = pos(f); g.fillStyle = f <= c.f ? "#6ea0ff" : "#38445c"; g.beginPath(); g.arc(p.x, p.y, 3, 0, 7); g.fill(); } if (ghost === "on") for (let f = Math.max(0, c.f - 8); f < c.f; f += 2) ball(g, f, 0.16); ball(g, c.f, 1); };
  return <Mini view={<><Pad w={W} h={H} label="Quả bóng nảy ngang màn hình" draw={draw} deps={[c.f, ease, keep, sq, ghost]} /><PlayBar c={c} /></>}
    side={<><Seg label="Đường cong lên xuống" opts={[["even", "Đều đều (Linear)"], ["grav", "Có trọng lực"]]} value={ease} onChange={setEase} /><Range id="bn-k" label="Độ cao giữ lại sau mỗi lần nảy" value={keep} min={30} max={100} step={5} unit="%" onChange={setKeep} /><Range id="bn-s" label="Bẹp và giãn" value={sq} min={0} max={70} step={5} unit="%" onChange={setSq} /><Seg label="Dấu vị trí từng khung" opts={[["on", "Hiện"], ["off", "Ẩn"]]} value={ghost} onChange={setGhost} /></>}
    status={ease === "even" ? "Các chấm cách đều: bóng trôi như bị kéo dây, không có sức nặng." : keep > 85 ? "Bóng nảy mãi không mất sức. Giảm độ cao sau mỗi lần nảy." : sq > 45 ? "Bẹp quá nhiều: trông như bong bóng nước." : sq < 15 ? "Chấm thưa ở dưới, dày ở đỉnh: đã có sức nặng. Bóng còn hơi cứng." : "Có sức nặng, có độ dẻo, và tắt dần."}
    tasks={[{ t: "Cho bóng nặng thật: nhanh khi rơi, chậm ở đỉnh, thấp dần", done: won[0] }, { t: "Thêm bẹp và giãn vừa đủ", done: won[1] }]}
    onReset={() => { setEase("even"); setKeep(100); setSq(0); setGhost("on"); clear(); c.rewind(); }} foot="Bấm Phát tới hết để chấm. Mỗi chấm cách nhau hai khung hình." />;
}
