"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, Columns2, Crop, Palette, Pause, Play, RotateCw } from "lucide-react";
import { Tracer, type Rect } from "@/lib/tinytracer";
import { useHydrated, useStore } from "@/lib/store";
import { Foot, Seg, Tasks } from "./sandbox-ui";
/** Cửa sổ render tương tác thu nhỏ: chạy thật, khoanh vùng, clay, lưu ảnh và so sánh. */
const W = 240, H = 200, MAX = 160, M = [0.5 + 0.119 / (0.72 * (W / H)), 0.775];
const N = { redshift: ["Start / Stop IPR", "Region Render", "Clay", "Snapshot", "So sánh A/B"], octane: ["Pause Render", "Render Region", "Clay Mode", "Store Render Buffer", "A/B comparison"], both: ["Chạy / dừng", "Region", "Clay", "Lưu ảnh", "So sánh A/B"] };
const BALL = { gold: [0.82, 0.68, 0.36], teal: [0.12, 0.55, 0.5], rose: [0.8, 0.2, 0.34] } as const;
export default function RenderViewSandbox() {
  const cv = useRef<HTMLCanvasElement>(null), sv = useRef<HTMLCanvasElement>(null), snap = useRef<ImageData | null>(null), kick = useRef(() => {});
  const [run, setRun] = useState(true), [tool, setTool] = useState(false), [rg, setRg] = useState<Rect | null>(null), [clay, setClay] = useState(false), [light, setLight] = useState("0.28"), [ball, setBall] = useState<keyof typeof BALL>("gold");
  const [ab, setAb] = useState(false), [cut, setCut] = useState(50), [has, setHas] = useState(""), [spp, setSpp] = useState(0), [won, setWon] = useState([false, false, false]), [again, setAgain] = useState(0), [drag, setDrag] = useState<[number, number, number, number] | null>(null);
  const live = useRef({ run, rg }); live.current = { run, rg };
  const h = useHydrated(), engine = useStore((s) => s.engine), L = N[h ? engine : "both"], win = (i: number) => setWon((o) => (o[i] ? o : o.map((x, k) => x || k === i))), scene = light + ball + clay;
  useEffect(() => {
    const c = cv.current!, g = c.getContext("2d")!, img = new ImageData(W, H), t = new Tracer(W, H, { light: +light, direct: true, cap: 1.5, clay, ball: [...BALL[ball]] }); let id = 0, seen = false, dead = false, last = -1;
    const step = () => {
      id = 0; if (dead || !seen) return; const { run, rg } = live.current, at = rg ? (rg[1] + 1) * W + rg[0] + 1 : W + 1;
      if (run && t.cnt[at] < MAX) { const t0 = performance.now(); do t.pass(rg ?? undefined); while (performance.now() - t0 < 16 && t.cnt[at] < MAX); t.paint(img); g.putImageData(img, 0, 0); if (t.cnt[at] !== last) setSpp((last = t.cnt[at])); id = requestAnimationFrame(step); }
    };
    kick.current = () => { if (!id) id = requestAnimationFrame(step); };
    const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) kick.current(); }); io.observe(c);
    return () => { dead = true; io.disconnect(); cancelAnimationFrame(id); };
  }, [light, ball, clay, again]);
  useEffect(() => kick.current(), [run, rg]);
  const at = (e: React.PointerEvent): [number, number] => { const b = e.currentTarget.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)), Math.max(0, Math.min(1, (e.clientY - b.top) / b.height))]; };
  const up = () => { if (!drag) return; const [a, b, c, d] = drag, r: Rect = [Math.floor(Math.min(a, c) * W), Math.floor(Math.min(b, d) * H), Math.ceil(Math.max(a, c) * W), Math.ceil(Math.max(b, d) * H)]; setDrag(null); if (r[2] - r[0] < 12 || r[3] - r[1] < 12) return setRg(null); setRg(r); if (r[0] < M[0] * W && r[2] > M[0] * W && r[1] < M[1] * H && r[3] > M[1] * H && (r[2] - r[0]) * (r[3] - r[1]) < W * H * 0.3) win(0); };
  const shot = () => { snap.current = cv.current!.getContext("2d")!.getImageData(0, 0, W, H); sv.current!.getContext("2d")!.putImageData(snap.current, 0, 0); setHas(scene); };
  useEffect(() => { if (ab && has && has !== scene) win(1); }, [ab, has, scene]);
  const box = drag ? [Math.min(drag[0], drag[2]), Math.min(drag[1], drag[3]), Math.abs(drag[2] - drag[0]), Math.abs(drag[3] - drag[1])] : rg ? [rg[0] / W, rg[1] / H, (rg[2] - rg[0]) / W, (rg[3] - rg[1]) / H] : null;
  const B = (i: number, I: typeof Play, on: boolean, f: () => void, off = false) => <button type="button" aria-pressed={on} disabled={off} onClick={f} className={`inline-flex h-10 items-center gap-1.5 rounded-md border px-2.5 text-[13px] disabled:opacity-40 ${on ? "border-accent bg-accent-soft font-semibold" : "border-line hover:border-accent"}`}><I size={16} aria-hidden />{L[i]}</button>;
  const note = tool && !rg ? "Kéo chuột trên ảnh để khoanh một vùng. Quả cầu gương ở góc phải dưới là chỗ đáng thử." : ab ? "Kéo thanh trượt để dời vạch so sánh: bên trái là ảnh đã lưu, bên phải là ảnh đang render." : clay ? "Mọi vật thành màu xám. Giờ chỉ còn ánh sáng để đánh giá, không bị màu đánh lừa." : rg ? "Chỉ vùng trong khung được tính tiếp, nên số mẫu ở đó tăng nhanh hơn nhiều. Phần còn lại đứng yên." : has === scene ? "Đã lưu ảnh. Giờ hãy đổi đèn hoặc màu quả cầu, rồi bật so sánh." : "Ảnh hiện ngay rồi mịn dần. Mỗi lần bạn đổi cảnh, nó bắt đầu lại từ đầu.";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="flex flex-wrap gap-1.5 border-b border-line p-3">{B(0, run ? Pause : Play, run, () => setRun(!run))}{B(1, Crop, tool, () => { setTool(!tool); if (tool) setRg(null); })}{B(2, Palette, clay, () => { setClay(!clay); win(2); })}{B(3, Camera, false, shot)}{B(4, Columns2, ab, () => setAb(!ab), !has)}</div>
      <div className="bg-black"><div className={`relative mx-auto max-w-[560px] select-none ${tool ? "cursor-crosshair touch-none" : ""}`} style={{ aspectRatio: `${W}/${H}` }}
        onPointerDown={(e) => { if (!tool) return; const p = at(e); e.currentTarget.setPointerCapture(e.pointerId); setDrag([...p, ...p]); }} onPointerMove={(e) => { if (drag) { const p = at(e); setDrag([drag[0], drag[1], ...p]); } }} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
        <canvas ref={cv} width={W} height={H} role="img" aria-label={`Căn phòng đang render, ${spp} mẫu`} className="absolute inset-0 h-full w-full" />
        <canvas ref={sv} width={W} height={H} aria-hidden className="absolute inset-0 h-full w-full" style={{ clipPath: `inset(0 ${100 - cut}% 0 0)`, visibility: ab ? "visible" : "hidden" }} />
        {ab && <span className="pointer-events-none absolute inset-y-0 w-0.5 bg-white" style={{ left: `${cut}%` }} />}
        {box && <span data-region className="pointer-events-none absolute border-2 border-[#6ea0ff] shadow-[0_0_0_1px_#000]" style={{ left: `${box[0] * 100}%`, top: `${box[1] * 100}%`, width: `${box[2] * 100}%`, height: `${box[3] * 100}%` }} />}
        <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/65 px-2 py-1 font-mono text-[12px] text-white">{spp}/{MAX} mẫu{rg ? " trong vùng" : ""}</span>
      </div></div>
      {ab && <div className="px-4 pt-2"><input type="range" min={0} max={100} value={cut} aria-label="Vạch so sánh" onChange={(e) => setCut(+e.target.value)} className="h-8 w-full accent-[var(--accent)]" /></div>}
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 p-4"><Seg label="Đèn trần" opts={[["0.09", "Nhỏ"], ["0.28", "Vừa"], ["0.6", "Lớn"]]} value={light} onChange={setLight} /><Seg label="Quả cầu bên trái" opts={[["gold", "Vàng"], ["teal", "Xanh ngọc"], ["rose", "Đỏ hồng"]]} value={ball} onChange={(v) => setBall(v as keyof typeof BALL)} /><button type="button" onClick={() => setAgain(again + 1)} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-[13px] hover:border-accent"><RotateCw size={14} aria-hidden />Render lại</button></div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <Tasks title="Thử làm ba việc này" items={[{ t: "Khoanh một vùng nhỏ quanh quả cầu gương", done: won[0] }, { t: "Lưu ảnh, đổi đèn hoặc màu, rồi bật so sánh", done: won[1] }, { t: "Xem cảnh ở chế độ clay", done: won[2] }]} />
      <Foot>Trình duyệt tính ảnh này thật, bằng một chương trình dò tia nhỏ. Tên nút đổi theo nút Renderer.</Foot>
    </figure>
  );
}
