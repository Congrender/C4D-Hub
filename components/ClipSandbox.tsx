"use client";
import { useState } from "react";
import { paint, pose } from "@/lib/walker";
import { Range } from "./sandbox-ui";
import { Mini, Pad, PlayBar, useClock, useWon } from "./mini";
/** Nối clip đi bộ với clip vẫy tay: đoạn chồng lên nhau và chuyển thế. */
const W = 480, H = 330, A = 90, B = 80, GA = { stride: 88, lift: 18, bob: 6, lean: 4, arm: 26 }, CY = 30;
export default function ClipSandbox() {
  const [ov, setOv] = useState(0), [cut, setCut] = useState(0), end = A + cut + B - ov, c = useClock(end, () => {}), s = A + cut - ov, f = c.f;
  const k = ov ? Math.max(0, Math.min(1, (f - s) / ov)) : f >= s ? 1 : 0, m = k * k * (3 - 2 * k), last = Math.min(f, A + cut), frac = ((A + cut - ov / 2) / CY * 2) % 1, plant = Math.min(frac, 1 - frac);
  const dist = (t: number) => { let d = 0; for (let i = 0; i < t; i++) { const q = ov ? Math.max(0, Math.min(1, (i - s) / ov)) : i >= s ? 1 : 0; d += (1 - q * q * (3 - 2 * q)) * ((88 * 2) / CY); } return d; };
  const smooth = ov >= 10 && ov <= 24, foot = plant < 0.17, [won, clear] = useWon([smooth && f >= end - 1, smooth && foot && f >= end - 1]);
  const draw = (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#1a2030"; g.fillRect(0, 232, W, 100); const cam = Math.max(0, dist(f) - 150); g.strokeStyle = "#3a4560"; g.lineWidth = 2; for (let i = -1; i < 14; i++) { const x = i * 40 - (cam % 40); g.beginPath(); g.moveTo(x, 232); g.lineTo(x - 10, 244); g.stroke(); }
    paint(g, pose(last / CY, GA, m, m), 90 + dist(f) - cam, 228, 1.05);
    const X = (t: number) => 20 + (t / 200) * 440, bar = (a: number, b: number, y: number, col: string, t: string) => { g.fillStyle = col; g.beginPath(); g.roundRect(X(a), y, X(b) - X(a), 22, 5); g.fill(); g.fillStyle = "#0e1117"; g.font = "600 13px system-ui, sans-serif"; g.fillText(t, X(a) + 8, y + 16); };
    bar(0, A + cut, 262, "#6ea0ff", "Đi bộ"); bar(s, s + B, 290, "#ffc861", "Vẫy tay"); if (ov) { g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(X(s), 258, X(A + cut) - X(s), 58); } g.fillStyle = "#fff"; g.fillRect(X(f) - 1, 254, 2, 66);
  };
  return <Mini view={<><Pad w={W} h={H} label="Nhân vật đi rồi dừng lại vẫy tay, bên dưới là hai đoạn clip" draw={draw} deps={[f, ov, cut]} /><PlayBar c={c} /></>}
    side={<><Range id="cl-o" label="Đoạn chồng nhau" hint="để trộn" value={ov} min={0} max={40} step={2} unit=" khung" onChange={(v) => { setOv(v); c.rewind(); }} /><Range id="cl-c" label="Cắt clip đi bộ" hint="sớm hay muộn hơn" value={cut} min={-14} max={14} unit=" khung" onChange={(v) => { setCut(v); c.rewind(); }} /></>}
    status={ov === 0 ? "Hai clip sát nhau: nhân vật giật từ đang bước sang đứng yên." : !smooth ? (ov < 10 ? "Đoạn trộn quá ngắn, vẫn còn giật." : "Đoạn trộn quá dài: chân trượt trên sàn trong lúc tay đã vẫy.") : foot ? "Chuyển mượt, và chuyển đúng lúc hai chân đều chạm đất." : "Chuyển mượt, nhưng một chân đang ở trên không. Đổi chỗ cắt vài khung."}
    tasks={[{ t: "Chuyển từ đi sang vẫy không bị giật", done: won[0] }, { t: "Chuyển đúng lúc hai chân đều chạm đất", done: won[1] }]}
    onReset={() => { setOv(0); setCut(0); clear(); c.rewind(); }} foot="Phát tới hết để chấm. Trong Timeline, hai thanh này là hai Motion Clip." />;
}
