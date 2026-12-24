"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Foot, Range, Seg, Tasks } from "./sandbox-ui";
/** Chữ chạy vào từng ký tự. Mỗi ký tự có một thanh thời gian riêng, giống hệt cách Effector lệch nhau. */
const END = 120, FPS = 30;
const out = (t: number) => 1 - (1 - t) ** 3, spring = (t: number) => (t >= 1 ? 1 : 1 - Math.exp(-5.2 * t) * Math.cos(9.5 * t));
const ORD: Record<string, string> = { left: "Trái sang phải", mid: "Từ giữa ra", rand: "Ngẫu nhiên" };
export default function TypeSandbox() {
  const [txt, setTxt] = useState("KHAI TRƯƠNG"), [gap, setGap] = useState(8), [dur, setDur] = useState(6), [ord, setOrd] = useState("left"), [sty, setSty] = useState("up"), [ez, setEz] = useState("out"), [f, setF] = useState(40), [play, setPlay] = useState(false), now = useRef(f); now.current = f;
  const chars = [...txt], solid = chars.map((c, i) => [c, i] as const).filter(([c]) => c.trim()), n = solid.length;
  const rank = new Map<number, number>(); { const mid = (n - 1) / 2, key = (k: number) => (ord === "left" ? k : ord === "mid" ? Math.abs(k - mid) : (Math.sin(k * 127.1 + 3.7) * 43758.5453) % 1); const v = solid.map((_, k) => key(k)), s = [...new Set(v)].sort((a, b) => a - b); solid.forEach(([, i], k) => rank.set(i, s.indexOf(v[k]))); }
  const start = (i: number) => 5 + (rank.get(i) ?? 0) * gap, full = n ? Math.max(...solid.map(([, i]) => start(i))) + dur : 0, need = Math.max(45, Math.round(n * 4)), hold = Math.max(0, END - full), ok = n > 0 && hold >= need, flow = gap * 2 <= dur;
  const amt = (i: number) => { const t = Math.max(0, Math.min(1, (f - start(i)) / dur)); return ez === "out" ? out(t) : spring(t); };
  useEffect(() => { if (!play) return; let id = 0, last = performance.now(); const g = (t: number) => { const k = Math.floor(((t - last) / 1000) * FPS); if (k) { last += (k * 1000) / FPS; setF((now.current + k) % (END + 1)); } id = requestAnimationFrame(g); }; id = requestAnimationFrame(g); return () => cancelAnimationFrame(id); }, [play]);
  const [won, setWon] = useState([false, false, false]); useEffect(() => setWon((o) => { const w = [o[0] || ok, o[1] || flow, o[2] || (ok && flow && ord === "mid")]; return w.every((v, i) => v === o[i]) ? o : w; }), [ok, flow, ord]);
  const cw = chars.map((c) => (/\s/.test(c) ? 0.42 : /[IiljÌÍỈĨỊìíỉĩị1.,!:]/.test(c) ? 0.42 : /[MWmw]/.test(c) ? 0.98 : 0.78)), W = Math.max(cw.reduce((a, b) => a + b, 0), 5), size = Math.min(78, 590 / W), xs = cw.map((w, i) => (cw.slice(0, i).reduce((a, b) => a + b, 0) + w / 2 - cw.reduce((a, b) => a + b, 0) / 2) * size);
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <svg viewBox="0 0 640 210" role="img" aria-label={`Chữ ${txt} ở khung ${f}`} className="block w-full bg-[#12151c]">
        {chars.map((c, i) => { const a = amt(i), x = 320 + xs[i], o = Math.min(1, Math.max(0, (f - start(i)) / Math.min(4, dur))); return <text key={i} textAnchor="middle" fontWeight="800" fontSize={size} fill="#eef2fb" fillOpacity={o} transform={sty === "up" ? `translate(${x} ${128 + (1 - a) * 78})` : sty === "spin" ? `translate(${x} 128) translate(0 ${-size * 0.35}) rotate(${(1 - a) * -120}) scale(${Math.max(0, 0.4 + 0.6 * a)}) translate(0 ${size * 0.35})` : `translate(${x} ${128 - size * 0.35}) scale(${Math.max(0, a)}) translate(0 ${size * 0.35})`}>{c}</text>; })}
        <text x="14" y="198" fill="#b8c2d8" fontSize="12">khung {f} / {END}</text>
      </svg>
      <div className="border-t border-line p-4">
        <svg viewBox="0 0 640 118" className="w-full" role="img" aria-label={`Chữ hiện đủ ở khung ${full}, còn ${hold} khung để đọc`}>
          {full < END && <rect x={30 + (full / END) * 600} y="4" width={((END - full) / END) * 600} height="92" fill={ok ? "var(--success)" : "var(--warning)"} fillOpacity="0.16" />}
          {solid.map(([c, i], k) => { const h = 88 / Math.max(n, 6), y = 6 + k * h, s = start(i), x = 30 + (Math.min(s, END) / END) * 600, w = (Math.max(0, Math.min(dur, END - s)) / END) * 600; return <g key={i}><rect x={x} y={y} width={Math.max(w, 1)} height={Math.max(2, h - 2)} rx="1.5" fill="var(--accent)" /><text x="22" y={y + h * 0.75} textAnchor="end" fontSize={Math.min(11, h + 1)} fill="currentColor" fillOpacity="0.7">{c}</text></g>; })}
          <line x1={30 + (f / END) * 600} x2={30 + (f / END) * 600} y1="0" y2="98" stroke="currentColor" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((s) => <text key={s} x={30 + s * 150} y="113" textAnchor={s === 4 ? "end" : "middle"} fontSize="11" fill="currentColor" fillOpacity="0.65">{s} giây</text>)}
        </svg>
        <div className="mt-2 flex items-center gap-3"><button type="button" onClick={() => setPlay(!play)} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-on-accent">{play ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{play ? "Dừng" : "Phát"}</button><input type="range" min={0} max={END} value={f} aria-label="Khung hình" onChange={(e) => { setPlay(false); setF(+e.target.value); }} className="h-8 w-full accent-[var(--accent)]" /></div>
      </div>
      <div className="grid gap-x-8 gap-y-4 border-t border-line p-4 sm:grid-cols-2">
        <div><label htmlFor="ty-t" className="text-sm font-semibold">Chữ của bạn</label><input id="ty-t" value={txt} maxLength={20} onChange={(e) => setTxt(e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line bg-surface px-3" /></div>
        <Seg label="Thứ tự" opts={Object.entries(ORD)} value={ord} onChange={setOrd} />
        <Range id="ty-g" label="Lệch giữa hai chữ" hint="" value={gap} min={0} max={12} unit=" khung" onChange={setGap} /><Range id="ty-d" label="Mỗi chữ chạy trong" hint="" value={dur} min={2} max={30} unit=" khung" onChange={setDur} />
        <Seg label="Kiểu vào" opts={[["up", "Trồi lên"], ["spin", "Xoay lật"], ["pop", "Phóng ra"]]} value={sty} onChange={setSty} /><Seg label="Cách dừng" opts={[["out", "Chậm dần"], ["spring", "Nảy (Delay: Spring)"]]} value={ez} onChange={setEz} />
      </div>
      <p role="status" className={`!m-0 border-t border-line px-4 py-3 text-sm ${ok && flow ? "bg-success-soft" : "bg-warning-soft"}`}>{!n ? "Hãy gõ vài chữ." : `Chữ hiện đủ ở khung ${full}${full >= END ? ", sau khi clip đã hết" : `, còn ${(hold / FPS).toFixed(1)} giây để đọc`}. ${ok ? "Đủ để đọc hai lần." : `Cần khoảng ${(need / FPS).toFixed(1)} giây: giảm độ lệch hoặc cho mỗi chữ chạy nhanh hơn.`} ${flow ? "" : "Các chữ đang vào gần như từng cái một, trông như máy đánh chữ. Cho chúng chồng lên nhau nhiều hơn."}`}</p>
      <Tasks title="Thử làm ba việc này" items={[{ t: "Để người xem đọc được hai lần trước khi clip hết", done: won[0] }, { t: "Cho các chữ gối lên nhau: mỗi chữ chạy lâu ít nhất gấp đôi độ lệch", done: won[1] }, { t: "Giữ cả hai điều trên với thứ tự từ giữa ra", done: won[2] }]} />
      <Foot onReset={() => { setTxt("KHAI TRƯƠNG"); setGap(8); setDur(6); setOrd("left"); setSty("up"); setEz("out"); setF(40); setPlay(false); }}>Clip 4 giây, 30 khung/giây. Thời gian đọc là quy tắc tay, không phải con số của Cinema 4D.</Foot>
    </figure>
  );
}
