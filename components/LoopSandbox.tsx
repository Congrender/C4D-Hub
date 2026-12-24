"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Foot, Seg, Tasks } from "./sandbox-ui";
/** Mối nối của một vòng lặp 5 giây, 30 khung/giây. Hình học và phép tính đều chính xác theo khung. */
const N = 150, STEP = 360 / N, SPAN = 8;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const bump = (d: number) => { const x = Math.max(0, 1 - Math.abs(d) / 70); return x * x * (3 - 2 * x); };
export default function LoopSandbox() {
  const [key, setKey] = useState("149"), [end, setEnd] = useState("150"), [curve, setCurve] = useState("spline"), [from, setFrom] = useState("in"), [f, setF] = useState(0), [play, setPlay] = useState<"" | "all" | "seam">(""), fr = useRef(f); fr.current = f;
  const K = +key, E = +end, ang = (x: number) => { const t = Math.min(1, x / K); return 360 * (curve === "linear" ? t : ease(t)); }, field = (x: number) => { const t = Math.min(1, x / K); return from === "out" ? -190 + 380 * t : -40 + 230 * t; };
  // Chuỗi khung quanh mối nối: SPAN khung cuối rồi SPAN khung đầu
  const seq = [...Array(SPAN + 1)].map((_, i) => E - SPAN + i).concat([...Array(SPAN)].map((_, i) => i)), steps = seq.slice(1).map((x, i) => { let d = ang(x) - ang(seq[i]); if (x === 0) d += 360; return Math.round(d * 10) / 10; });
  const seam = steps[SPAN], pop = Math.abs(bump(-60 - field(E)) - bump(-60 - field(0))) + Math.abs(bump(-field(E)) - bump(-field(0))) + Math.abs(bump(60 - field(E)) - bump(60 - field(0))) > 0.02;
  const lin = curve === "linear", dup = lin && seam < STEP * 0.6, clean = lin && Math.abs(seam - STEP) < 0.1;
  useEffect(() => { if (!play) return; let id = 0, last = performance.now(), i = SPAN - 6; const gap = play === "seam" ? 180 : 1000 / 30; if (play === "seam") setF(seq[i]);
    const g = (t: number) => { if (t - last >= gap) { const k = Math.floor((t - last) / gap); last += k * gap; if (play === "seam") { i = i + 1 >= seq.length ? 0 : i + 1; setF(seq[i]); } else setF((fr.current + k) % (E + 1)); } id = requestAnimationFrame(g); }; id = requestAnimationFrame(g); return () => cancelAnimationFrame(id); }, [play, key, end, curve, from]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = Math.min(f, E), a = ang(cur), x = field(cur), max = Math.max(...steps, STEP * 1.5);
  const btn = (k: "all" | "seam", n: string) => <button type="button" aria-pressed={play === k} onClick={() => setPlay(play === k ? "" : k)} className={`inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold ${k === "all" ? "bg-accent text-on-accent" : "border border-line hover:border-accent"}`}>{play === k ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{n}</button>;
  const [won, setWon] = useState([false, false, false]);
  useEffect(() => setWon((o) => { const n = [o[0] || (clean && E === 149), o[1] || !pop, o[2] || (clean && !pop)]; return n.every((v, i) => v === o[i]) ? o : n; }), [clean, pop, E]);
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid sm:grid-cols-[1fr_1fr]">
        <div className="grid place-items-center bg-[#12151c]"><svg viewBox="-130 -100 260 200" role="img" aria-label={`Logo ở khung ${cur}, xoay ${Math.round(a)} độ`} className="w-full">
          <circle cx={x} cy="0" r="70" fill="none" stroke="#8fb6ff" strokeOpacity="0.45" strokeDasharray="4 5" />
          <g transform={`rotate(${a})`}><circle r="84" fill="none" stroke="#5c6b8a" strokeWidth="5" strokeDasharray="110 22" /><circle cx="0" cy="-84" r="8" fill="#ffb454" /></g>
          {[-60, 0, 60].map((c) => { const b = bump(c - x), s = 1 + b * 0.5; return <g key={c} transform={`translate(${c * 0.78} ${-b * 14}) rotate(${b * 90}) scale(${s})`}><rect x="-15" y="-15" width="30" height="30" rx="7" fill={b > 0.02 ? "#8fb6ff" : "#dfe6f5"} /></g>; })}
          <text x="-122" y="92" fill="#b8c2d8" fontSize="11">khung {cur}</text>
        </svg></div>
        <div className="border-t border-line p-4 sm:border-l sm:border-t-0">
          <p className="!m-0 text-sm font-semibold">Vòng xoay được bao nhiêu độ ở mỗi khung</p>
          <svg viewBox="0 0 300 130" className="mt-2 w-full" role="img" aria-label={`Ở mối nối vòng xoay thêm ${seam} độ, bình thường là ${STEP} độ`}>
            <line x1="0" x2="300" y1={112 - (STEP / max) * 92} y2={112 - (STEP / max) * 92} stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 4" />
            {steps.map((s, i) => { const w = 300 / steps.length, h = Math.max(1.5, (s / max) * 92), at = i === SPAN, bad = lin && Math.abs(s - STEP) > 0.1; return <g key={i}><rect x={i * w + 2} y={112 - h} width={w - 4} height={h} rx="2" fill={bad ? "var(--danger)" : at ? "var(--success)" : "var(--accent)"} fillOpacity={at || bad ? 1 : 0.55} /><text x={i * w + w / 2} y="125" textAnchor="middle" fontSize="8.5" fill="currentColor" fillOpacity={at ? 1 : 0.6} fontWeight={at ? 700 : 400}>{seq[i + 1]}</text></g>; })}
          </svg>
          <p className="!m-0 text-[13px] leading-5 text-muted">Cột 0 là mối nối: từ khung {E} về khung 0. Nét đứt là mức đều, 2.4° mỗi khung.</p>
          <div className="mt-3 flex flex-wrap gap-2">{btn("all", "Phát cả vòng")}{btn("seam", "Phát chậm mối nối")}</div>
        </div>
      </div>
      <div className="grid gap-4 border-t border-line p-4 sm:grid-cols-2">
        <Seg label="Khóa 360° đặt ở khung" opts={[["149", "149"], ["150", "150"]]} value={key} onChange={setKey} /><Seg label="Render từ 0 tới khung" opts={[["149", "149"], ["150", "150"]]} value={end} onChange={setEnd} />
        <Seg label="Kiểu khóa của vòng xoay" opts={[["spline", "Spline (mặc định)"], ["linear", "Linear"]]} value={curve} onChange={setCurve} /><Seg label="Field (vòng nét đứt) xuất phát" opts={[["in", "Trên logo"], ["out", "Ngoài logo"]]} value={from} onChange={setFrom} />
      </div>
      <p role="status" className={`!m-0 border-t border-line px-4 py-3 text-sm ${clean && !pop ? "bg-success-soft" : "bg-warning-soft"}`}>{clean && !pop ? "Vòng lặp kín. Mỗi khung xoay đúng 2.4°, kể cả ở mối nối, và Field không chạm logo ở hai đầu." : [!lin && "Vòng xoay chậm lại rồi dừng ở mỗi đầu, nên logo khựng một nhịp sau mỗi 5 giây.", dup && `Từ khung ${E} về khung 0, vòng không xoay thêm: hai khung giống hệt nhau, mắt thấy một cái giật nhẹ.`, pop && "Field bắt đầu ngay trên logo, nên các khối nhảy hình ở khung 0."].filter(Boolean).join(" ")}</p>
      <Tasks title="Làm cho vòng lặp kín" items={[{ t: "Vòng xoay đều qua mối nối, tổng cộng đúng 150 khung", done: won[0] }, { t: "Các khối không nhảy hình ở khung 0", done: won[1] }, { t: "Cả hai cùng lúc", done: won[2] }]} />
      <Foot onReset={() => { setKey("149"); setEnd("150"); setCurve("spline"); setFrom("in"); setF(0); setPlay(""); }}>30 khung/giây, 5 giây. Mô phỏng phép tính theo khung, không phải Cinema 4D.</Foot>
    </figure>
  );
}
