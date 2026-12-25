"use client";
import { useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, PlayBar, useClock, useWon } from "./mini";
/** MoSpline mọc theo Start, End, Offset, và Tracer ghi lại đường đi của vật. */
const W = 480, H = 320; type P = [number, number];
const curve = (t: number): P => { const a = t * Math.PI * 4.2 - 0.6; return [60 + t * 330 + Math.cos(a) * 52 * (1 - t * 0.35), 175 + Math.sin(a) * 78 * (1 - t * 0.45)]; };
const PTS = Array.from({ length: 401 }, (_, i) => curve(i / 400)), LEN = PTS.reduce<number[]>((a, p, i) => { a.push(i ? a[i - 1] + Math.hypot(p[0] - PTS[i - 1][0], p[1] - PTS[i - 1][1]) : 0); return a; }, []), ALL = LEN[400];
const along = (u: number): P => { const d = Math.max(0, Math.min(1, u)) * ALL; let i = LEN.findIndex((x) => x >= d); if (i < 1) i = 1; const k = (d - LEN[i - 1]) / (LEN[i] - LEN[i - 1] || 1); return [PTS[i - 1][0] + (PTS[i][0] - PTS[i - 1][0]) * k, PTS[i - 1][1] + (PTS[i][1] - PTS[i - 1][1]) * k]; };
const orbit = (f: number, i: number): P => { const a = f * 0.11 + (i * Math.PI * 2) / 3, r = 62 + 40 * Math.sin(f * 0.05 + i); return [120 + f * 1.55 + Math.cos(a) * r, 160 + Math.sin(a) * r]; };
export default function GrowSandbox() {
  const [kind, setKind] = useState("mo"), [s, setS] = useState(0), [e, setE] = useState(60), [o, setO] = useState(0), [taper, setTaper] = useState("even"), [lim, setLim] = useState("none"), [amt, setAmt] = useState(20), [step, setStep] = useState(1), [anim, setAnim] = useState("end");
  const c = useClock(kind === "mo" ? 60 : 150, () => {}), t = c.f / 60, playing = c.f > 0;
  const S = s / 100, E = kind === "mo" && playing && anim === "end" ? Math.max(S, t) : e / 100, OF = playing && anim === "off" ? -E + t * (1 + E - S) : o / 100;
  const [won, clear] = useWon([kind === "mo" && anim === "end" && c.f >= 59 && taper === "tip", kind === "tr" && lim === "end" && c.f > 60]);
  const draw = (g: CanvasRenderingContext2D) => {
    if (kind === "mo") {
      g.setLineDash([4, 6]); g.strokeStyle = "#3a4356"; g.lineWidth = 2; g.beginPath(); PTS.forEach((p) => g.lineTo(...p)); g.stroke(); g.setLineDash([]);
      const a = S + OF, b = E + OF, N = 160; for (let i = 0; i < N; i++) { const u = a + ((b - a) * i) / N, v = a + ((b - a) * (i + 1)) / N; if (v <= 0 || u >= 1 || b - a < 0.002) continue; const w = taper === "tip" ? 13 * Math.pow(1 - i / N, 0.7) + 0.6 : 11; g.lineWidth = w; g.strokeStyle = `hsl(${120 + (i / N) * 30} 45% ${42 + (i / N) * 18}%)`; g.beginPath(); g.moveTo(...along(u)); g.lineTo(...along(v)); g.stroke(); }
      return;
    }
    g.lineCap = "butt"; for (let i = 0; i < 3; i++) { const from = lim === "end" ? Math.max(0, c.f - amt) : 0, pts: P[] = []; for (let f = from; f <= c.f; f += step) pts.push(orbit(f, i)); pts.push(orbit(c.f, i)); const col = ["#ffc861", "#6ea0ff", "#7fd1ae"][i]; for (let k = 1; k < pts.length; k++) { g.globalAlpha = lim === "end" ? k / pts.length : 1; g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.moveTo(...pts[k - 1]); g.lineTo(...pts[k]); g.stroke(); } g.globalAlpha = 1; g.fillStyle = "#fff"; g.beginPath(); g.arc(...orbit(c.f, i), 7, 0, 7); g.fill(); }
  };
  return <Mini view={<><Pad w={W} h={H} label={kind === "mo" ? "Dây leo mọc dọc theo spline" : "Ba quả cầu bay để lại vệt"} draw={draw} deps={[c.f, kind, s, e, o, taper, lim, amt, step, anim]} /><PlayBar c={c} /></>}
    side={<><Seg label="Công cụ" opts={[["mo", "MoSpline"], ["tr", "Tracer"]]} value={kind} onChange={(v) => { setKind(v); c.rewind(); }} />
      {kind === "mo" ? <><Range id="gr-s" label="Start" hint="điểm đầu" value={s} min={0} max={100} unit="%" onChange={(v) => { setS(Math.min(v, e)); c.rewind(); }} /><Range id="gr-e" label="End" hint="điểm cuối" value={e} min={0} max={100} unit="%" onChange={(v) => { setE(Math.max(v, s)); c.rewind(); }} /><Range id="gr-o" label="Offset" hint="trượt cả đoạn" value={o} min={-100} max={100} unit="%" onChange={(v) => { setO(v); c.rewind(); }} /><Seg label="Khi bấm Phát, đặt key cho" opts={[["end", "End từ 0 tới 100%"], ["off", "Offset"]]} value={anim} onChange={(v) => { setAnim(v); c.rewind(); }} /><Seg label="Độ dày" opts={[["even", "Đều"], ["tip", "Nhọn về ngọn"]]} value={taper} onChange={setTaper} /></>
        : <><Seg label="Limit" opts={[["none", "None"], ["end", "From End"]]} value={lim} onChange={setLim} />{lim === "end" && <Range id="gr-a" label="Amount" hint="độ dài vệt" value={amt} min={5} max={60} unit=" khung" onChange={setAmt} />}<Range id="gr-p" label="Sample Step" hint="mấy khung ghi một điểm" value={step} min={1} max={12} onChange={setStep} /></>}</>}
    tasks={[{ t: "Cho dây leo mọc từ gốc, ngọn nhọn", done: won[0] }, { t: "Cho vệt sáng ngắn, đuổi theo vật", done: won[1] }]}
    onReset={() => { setKind("mo"); setS(0); setE(60); setO(0); setTaper("even"); setLim("none"); setAmt(20); setStep(1); setAnim("end"); clear(); c.rewind(); }} foot="Mô phỏng khái niệm. Để có bề dày thật, cả hai đều cần nằm trong Sweep." />;
}
