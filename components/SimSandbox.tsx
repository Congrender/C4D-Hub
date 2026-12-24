"use client";
import { useEffect, useRef, useState } from "react";
import { Database, Play } from "lucide-react";
import { nf } from "@/lib/app";
import { DH, DW, Fluid } from "@/lib/fluid";
import { Foot, Range, Seg, Tasks } from "./sandbox-ui";
/** Lửa trại hai chiều: chạy từng khung như Pyro, có hoặc không có cache. */
const END = 90; type Snap = { img: ImageData; sp: Fluid["sparks"] };
export default function SimSandbox() {
  const cv = useRef<HTMLCanvasElement>(null), [cell, setCell] = useState("4"), [buoy, setBuoy] = useState(0.5), [turb, setTurb] = useState(0), [spk, setSpk] = useState("self"), [f, setF] = useState(0), [done, setDone] = useState(0), [run, setRun] = useState<"" | "play" | "cache">(""), [hasCache, setHas] = useState(false), snaps = useRef<Snap[]>([]), last = useRef<Snap | null>(null), [won, setWon] = useState([false, false, false]);
  const draw = (s: Snap | null) => { const c = cv.current; if (!c) return; const g = c.getContext("2d")!; g.fillStyle = "#0e1117"; g.fillRect(0, 0, c.width, c.height); if (!s) return; const t = document.createElement("canvas"); t.width = s.img.width; t.height = s.img.height; t.getContext("2d")!.putImageData(s.img, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(t, 0, 0, c.width, c.height); const k = c.width / DW; for (const p of s.sp) { const a = 1 - p.age / 45; g.fillStyle = `rgba(255,${190 + 40 * a},${110 * a + 40},${0.35 + 0.65 * a})`; g.beginPath(); g.arc(p.x * k, (DH - p.y) * k, 1.1 * k * (0.5 + a * 0.5), 0, 7); g.fill(); } };
  // Đổi thông số là mô phỏng cũ không còn đúng
  useEffect(() => { snaps.current = []; setHas(false); setRun("play"); }, [cell, buoy, turb, spk]);
  useEffect(() => { if (!run) return; const keep = run === "cache", F = new Fluid(+cell); let id = 0, tm = 0; const img = () => new ImageData(F.w, F.h); if (keep) snaps.current = [];
    const g = (t: number) => { if (keep || t - tm > 30) { tm = t; F.step(buoy, turb, spk === "fire"); const m = img(); F.paint(m); const s = { img: m, sp: F.sparks.map((x) => ({ ...x })) }; last.current = s; if (keep) snaps.current.push(s); draw(s); setF(F.f); setDone(F.f); } if (F.f < END) id = requestAnimationFrame(g); else { if (keep) setHas(true); setRun(""); } };
    id = requestAnimationFrame(g); return () => cancelAnimationFrame(id); }, [run, cell, buoy, turb, spk]);
  const scrub = (n: number) => { setRun(""); setF(n); if (hasCache && n > 0) draw(snaps.current[n - 1]); };
  useEffect(() => setWon((o) => { const w = [o[0] || (hasCache && !run && f < END && f > 0), o[1] || (spk === "fire" && turb >= 0.4), o[2] || cell === "1"]; return w.every((v, i) => v === o[i]) ? o : w; }), [hasCache, run, f, spk, turb, cell]);
  const wrong = !run && !hasCache && f !== done, vox = (DW / +cell) ** 2 * (DH / +cell);
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid sm:grid-cols-[minmax(0,320px)_1fr]">
        <div className="relative bg-[#0e1117]"><canvas ref={cv} width={DW * 4} height={DH * 4} role="img" aria-label="Ngọn lửa bốc lên từ dưới, có khói và tia lửa" className="mx-auto block h-[360px] w-auto sm:h-[400px]" />{wrong && <p className="absolute inset-x-3 top-3 !m-0 rounded-md bg-black/80 p-2 text-center text-[13px] text-white">Khung {f} chưa có kết quả. Hình đang thấy vẫn là khung {done}.</p>}</div>
        <div className="space-y-4 border-t border-line p-4 sm:border-l sm:border-t-0">
          <Seg label="Voxel Size" opts={[["4", "4 cm"], ["2", "2 cm"], ["1", "1 cm"]]} value={cell} onChange={setCell} />
          <p className="!mb-0 !mt-1 text-[13px] text-muted">Khối 3D cùng cỡ cần {nf(vox)} voxel{cell !== "4" && `, gấp ${(4 / +cell) ** 3} lần mức 4 cm`}.</p>
          <Range id="sm-b" label="Temperature Buoyancy" hint="lực nổi của khí nóng" value={buoy} min={0.1} max={1.2} step={0.1} onChange={setBuoy} /><Range id="sm-t" label="Turbulence" hint="độ rối" value={turb} min={0} max={1} step={0.1} onChange={setTurb} />
          <Seg label="Tia lửa" opts={[["self", "Tự bay"], ["fire", "Theo luồng khí (Pyro Advect)"]]} value={spk} onChange={setSpk} />
        </div>
      </div>
      <div className="border-t border-line p-4"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => { setRun(""); requestAnimationFrame(() => setRun("play")); }} className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-on-accent"><Play size={16} aria-hidden />Chạy từ đầu</button><button type="button" disabled={run === "cache"} onClick={() => setRun("cache")} className="inline-flex h-10 items-center gap-2 rounded-md border border-line px-4 text-sm font-semibold hover:border-accent"><Database size={16} aria-hidden />{run === "cache" ? `Đang lưu ${f}/${END}` : hasCache ? "Đã cache" : "Cache"}</button></div>
        <label htmlFor="sm-f" className="mt-3 flex justify-between text-sm"><b>Timeline</b><span className="font-mono text-[13px]">khung {f} / {END}</span></label><input id="sm-f" type="range" min={1} max={END} value={Math.max(1, f)} onChange={(e) => scrub(+e.target.value)} className="h-8 w-full accent-[var(--accent)]" /></div>
      <p role="status" className={`!m-0 border-t border-line px-4 py-3 text-sm ${wrong ? "bg-warning-soft" : "bg-accent-soft"}`}>{wrong ? "Mỗi khung được tính từ khung trước, nên không nhảy cóc được. Bấm Cache rồi kéo lại." : hasCache ? "Đã cache: kéo timeline tới đâu cũng đúng. Đổi bất kỳ thông số nào thì phải cache lại." : cell === "1" ? "Voxel nhỏ: ngọn lửa có nhiều cuộn nhỏ hơn. Dáng lửa cũng đổi, không chỉ nét hơn." : turb < 0.3 ? "Lửa khá thẳng và hiền. Tăng Turbulence để có lưỡi lửa liếm." : spk === "self" ? "Tia lửa bay theo đường riêng rồi rơi xuống, tách rời khỏi lửa. Cho chúng đi theo luồng khí." : "Tia lửa giờ cuộn theo lửa, trông như cùng một đám cháy."}</p>
      <Tasks title="Thử làm ba việc này" items={[{ t: "Cache lại, rồi kéo timeline tới một khung bất kỳ", done: won[0] }, { t: "Cho lửa rối hơn và tia lửa bay theo luồng khí", done: won[1] }, { t: "Hạ Voxel Size xuống 1 cm và xem số voxel", done: won[2] }]} />
      <Foot onReset={() => { setCell("4"); setBuoy(0.5); setTurb(0); setSpk("self"); }}>Mô phỏng hai chiều trong trình duyệt. Pyro thật chạy ba chiều, con số không dùng lại được.</Foot>
    </figure>
  );
}
