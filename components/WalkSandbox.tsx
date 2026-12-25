"use client";
import { useState } from "react";
import { paint, pose } from "@/lib/walker";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, PlayBar, useClock, useWon } from "./mini";
/** Dáng đi theo kiểu CMotion: vài thông số cho cả chu kỳ, và bốn dáng chính. */
const W = 480, H = 330, PRE: Record<string, number[]> = { mac: [88, 18, 6, 4, 26, 30], nang: [70, 12, 20, 10, 14, 48], vui: [96, 34, 14, -3, 44, 22], ron: [54, 46, 4, 16, 8, 60] };
export default function WalkSandbox() {
  const [v, setV] = useState([88, 8, 0, 0, 0, 30]), [walk, setWalk] = useState("static"), [keys, setKeys] = useState("off"), [st, lift, bob, lean, arm, time] = v, c = useClock(240, () => {}), set = (i: number) => (x: number) => setV((o) => o.map((q, k) => (k === i ? x : q)));
  const G = { stride: st, lift, bob, lean, arm }, p = c.f / time, x = walk === "line" ? ((c.f / time) * st * 2) % 560 - 40 : 240;
  const [won, clear] = useWon([bob >= 14 && time >= 40 && lift <= 20, lift >= 38 && time >= 48 && st <= 66, walk === "line" && c.f > 40]);
  const draw = (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#1a2030"; g.fillRect(0, 262, W, 80); const off = walk === "static" ? (p * st * 2) % 40 : 0; g.strokeStyle = "#3a4560"; g.lineWidth = 2; for (let i = -40; i < W + 40; i += 40) { g.beginPath(); g.moveTo(i - off, 262); g.lineTo(i - off - 12, 276); g.stroke(); }
    if (keys === "on") ["Contact", "Down", "Passing", "Up"].forEach((t, i) => { const X = 66 + i * 116; paint(g, pose([0, 0.09, 0.25, 0.4][i], G), X, 258, 0.94); g.fillStyle = "#c5cbd8"; g.font = "14px system-ui, sans-serif"; g.textAlign = "center"; g.fillText(t, X, 300); g.textAlign = "left"; });
    else paint(g, pose(p, G), x, 258, 1.18);
  };
  return <Mini view={<><Pad w={W} h={H} label="Nhân vật que đi bộ" draw={draw} deps={[c.f, v, walk, keys]} /><PlayBar c={c} /></>}
    side={<><div><p className="!m-0 text-sm font-semibold">Mẫu dáng đi</p><div className="mt-1.5 flex flex-wrap gap-2">{[["mac", "Bình thường"], ["nang", "Nặng nề"], ["vui", "Vui vẻ"], ["ron", "Rón rén"]].map(([k, t]) => <button key={k} type="button" onClick={() => setV(PRE[k])} className="min-h-9 rounded-md border border-line px-3 text-[13px] hover:border-accent">{t}</button>)}</div></div>
      <Range id="wk-s" label="Stride" hint="sải chân" value={st} min={30} max={110} step={2} onChange={set(0)} /><Range id="wk-t" label="Time" hint="khung cho một chu kỳ" value={time} min={16} max={70} step={2} onChange={set(5)} /><Range id="wk-l" label="Lift" hint="nhấc chân" value={lift} min={0} max={56} step={2} onChange={set(1)} /><Range id="wk-b" label="Hông nhún" value={bob} min={0} max={26} step={2} onChange={set(2)} /><Range id="wk-n" label="Người nghiêng" value={lean} min={-10} max={24} step={2} unit="°" onChange={set(3)} /><Range id="wk-a" label="Tay vung" value={arm} min={0} max={56} step={2} unit="°" onChange={set(4)} />
      <Seg label="Walk" opts={[["static", "Static, tại chỗ"], ["line", "Line, đi tới"]]} value={walk} onChange={setWalk} /><Seg label="Bốn dáng chính" opts={[["off", "Ẩn"], ["on", "Hiện"]]} value={keys} onChange={setKeys} /></>}
    tasks={[{ t: "Dáng nặng nề: chậm, nhún sâu, chân nhấc thấp", done: won[0] }, { t: "Dáng rón rén: bước ngắn, chậm, nhấc chân cao", done: won[1] }, { t: "Cho nhân vật đi tới bằng Line", done: won[2] }]}
    onReset={() => { setV([88, 8, 0, 0, 0, 30]); setWalk("static"); setKeys("off"); clear(); c.rewind(); }} foot="Mô phỏng ý tưởng của CMotion. Tên Stride, Time, Lift giống trong phần mềm." />;
}
