"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Foot, Range, Seg } from "./sandbox-ui";
/** Hai khóa và một F-Curve chỉnh được. Đường cong Bézier bậc ba, trục ngang là thời gian. */
type H = [number, number];
type C = { a: H; b: H; step?: boolean };
const PRE: Record<string, { n: string; c: C; note: string }> = {
  linear: { n: "Linear", c: { a: [0.33, 0.33], b: [0.67, 0.67] }, note: "Linear: các vệt cách đều nhau, tức là tốc độ không đổi. Hợp với máy móc, băng chuyền; với vật có trọng lượng thì trông cứng." },
  ease: { n: "Ease Ease", c: { a: [0.42, 0], b: [0.58, 1] }, note: "Ease Ease: hai tay nắm nằm ngang. Vệt dày ở hai đầu và thưa ở giữa, tức là khởi hành êm rồi dừng êm." },
  out: { n: "Ease Out", c: { a: [0.5, 0], b: [0.67, 0.67] }, note: "Ease Out ở khóa đầu: rời khóa thật chậm rồi nhanh dần, như xe bắt đầu lăn bánh." },
  in: { n: "Ease In", c: { a: [0.33, 0.33], b: [0.4, 1] }, note: "Ease In ở khóa cuối: đi vào khóa chậm dần rồi dừng, như thang máy tới tầng." },
  over: { n: "Vọt lố", c: { a: [0.3, 0], b: [0.55, 1.45] }, note: "Tay nắm kéo cao hơn khóa cuối, nên vật vượt qua đích rồi mới lùi về. Tạo cảm giác nảy, nhưng cũng là lỗi hay gặp khi không cố ý." },
  step: { n: "Step", c: { a: [0.33, 0], b: [0.67, 1], step: true }, note: "Step: giá trị đứng yên rồi nhảy thẳng tới khóa sau. Dùng cho bật tắt đèn, đổi máy quay, phong cách stop motion." },
};
const bz = (p1: number, p2: number, s: number, p0 = 0, p3 = 1) => { const q = 1 - s; return q * q * q * p0 + 3 * q * q * s * p1 + 3 * q * s * s * p2 + s * s * s * p3; };
const val = (c: C, t: number) => { if (c.step) return t >= 1 ? 1 : 0; if (t <= 0) return 0; if (t >= 1) return 1; let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (bz(c.a[0], c.b[0], m) < t) lo = m; else hi = m; } return bz(c.a[1], c.b[1], (lo + hi) / 2); };
const X = (t: number) => 40 + t * 400, Y = (v: number) => 210 - v * 140;
export default function CurveSandbox() {
  const [c, setC] = useState<C>(PRE.linear.c), [len, setLen] = useState(40), [play, setPlay] = useState(false), [t, setT] = useState(0.35);
  const held = useRef<"a" | "b" | null>(null), now = useRef(t); now.current = t;
  useEffect(() => { if (!play) return; const total = len / 30 + 0.5; let id = 0; const t0 = performance.now() - (now.current >= 1 ? 0 : now.current * len / 30) * 1000; const f = (x: number) => { setT(Math.min(1, (((x - t0) / 1000) % total) / (len / 30))); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, [play, len]);
  const cur = Object.keys(PRE).find((k) => PRE[k].c === c) ?? "";
  const put = (k: "a" | "b", x: number, y: number) => setC((o) => ({ a: o.a, b: o.b, [k]: [Math.max(0, Math.min(1, x)), Math.max(-0.35, Math.min(1.5, y))] }));
  const N = Math.round(len / 2), line = c.step ? `M${X(0)},${Y(0)}H${X(1)}V${Y(1)}` : `M${X(0)},${Y(0)}C${X(c.a[0])},${Y(c.a[1])} ${X(c.b[0])},${Y(c.b[1])} ${X(1)},${Y(1)}`;
  const flat = (v: number, k: number) => Math.abs(v - k) < 0.05, v = val(c, t);
  const note = cur ? PRE[cur].note : c.b[1] > 1.08 ? "Tay nắm cuối cao hơn khóa, nên vật vượt qua đích rồi lùi về." : c.a[1] < -0.06 ? "Tay nắm đầu chúc xuống, nên vật lùi lấy đà trước khi đi." : flat(c.a[1], 0) && flat(c.b[1], 1) ? "Hai tay nắm nằm ngang: khởi hành êm, dừng êm. Tay nắm càng dài, đoạn chậm càng lâu." : "Chỗ đường cong dốc là lúc vật đi nhanh. Chỗ gần nằm ngang là lúc vật gần như đứng yên.";
  const track = (y: number, f: (t: number) => number, col: string, name: string) => <g><text x="40" y={y - 17} fontSize="12" fill="#aab3c5">{name}</text><line x1="40" x2="440" y1={y} y2={y} stroke="#2b3140" strokeWidth="2" />{Array.from({ length: N + 1 }, (_, i) => <line key={i} x1={40 + f(i / N) * 400} x2={40 + f(i / N) * 400} y1={y - 8} y2={y + 8} stroke={col} strokeWidth="1.6" opacity=".55" />)}<circle cx={40 + f(t) * 400} cy={y} r="11" fill={col} /></g>;
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="bg-[#12151c]">
        <svg viewBox="0 0 480 372" className="mx-auto block w-full max-w-[640px] touch-pan-y select-none" role="group" aria-label="F-Curve và chuyển động"
          onPointerMove={(e) => { if (!held.current) return; const m = e.currentTarget.getScreenCTM()!.inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); put(held.current, (q.x - 40) / 400, (210 - q.y) / 140); }} onPointerUp={() => (held.current = null)} onPointerCancel={() => (held.current = null)}>
          {[0, 0.25, 0.5, 0.75, 1].map((k) => <g key={k}><line x1={X(k)} x2={X(k)} y1="14" y2="252" stroke="#232936" /><text x={X(k)} y="266" fontSize="11" textAnchor="middle" fill="#8992a6">{Math.round(k * len)}</text></g>)}
          {[0, 1].map((k) => <line key={k} x1="40" x2="440" y1={Y(k)} y2={Y(k)} stroke="#2f3747" />)}<text x="6" y={Y(0) + 4} fontSize="11" fill="#8992a6">0</text><text x="6" y={Y(1) + 4} fontSize="11" fill="#8992a6">400</text>
          <line x1={X(t)} x2={X(t)} y1="14" y2="252" stroke="#6ea0ff" strokeWidth="1.5" /><path d={line} fill="none" stroke="#ffc861" strokeWidth="3" /><circle cx={X(t)} cy={Y(v)} r="5" fill="#6ea0ff" />
          {!c.step && (["a", "b"] as const).map((k) => { const [x, y] = c[k], o = k === "a" ? 0 : 1; return <g key={k}><line x1={X(o)} y1={Y(o)} x2={X(x)} y2={Y(y)} stroke="#fff" strokeWidth="1.5" /><circle cx={X(x)} cy={Y(y)} r="18" fill="transparent" className="touch-none cursor-grab" onPointerDown={(e) => { held.current = k; e.currentTarget.ownerSVGElement!.setPointerCapture(e.pointerId); }} /><circle data-handle={k} cx={X(x)} cy={Y(y)} r="7" fill="#12151c" stroke="#fff" strokeWidth="2.2" className="cursor-grab touch-none outline-none focus-visible:stroke-[#6ea0ff]" tabIndex={0} role="slider" aria-label={k === "a" ? "Tay nắm khóa đầu" : "Tay nắm khóa cuối"} aria-valuenow={Math.round(y * 400)} aria-valuemin={-140} aria-valuemax={600}
            onPointerDown={(e) => { held.current = k; e.currentTarget.ownerSVGElement!.setPointerCapture(e.pointerId); }} onKeyDown={(e) => { const d = { ArrowLeft: [-0.04, 0], ArrowRight: [0.04, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key]; if (d) { e.preventDefault(); put(k, x + d[0], y + d[1]); } }} /></g>; })}
          {[0, 1].map((k) => <rect key={k} x={X(k) - 6} y={Y(k) - 6} width="12" height="12" fill="#ff8a5c" transform={`rotate(45 ${X(k)} ${Y(k)})`} />)}
          {track(302, (x) => val(c, x), "#ffc861", "Theo đường cong trên")}{track(350, (x) => x, "#7f8aa3", "Đi đều, để so sánh")}
        </svg>
      </div>
      <div className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Seg label="Kiểu nội suy" opts={Object.entries(PRE).map(([k, x]) => [k, x.n] as const)} value={cur} onChange={(k) => setC(PRE[k].c)} />
        <Range id="cv-l" label="Khoảng cách khóa" hint="khung hình" value={len} min={10} max={90} step={2} onChange={setLen} />
      </div>
      <div className="flex items-center gap-3 px-4 pb-4"><button type="button" onClick={() => { if (!play && t >= 1) setT(0); setPlay(!play); }} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md bg-[#6ea0ff] px-4 text-sm font-semibold text-[#0d1220]">{play ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{play ? "Dừng" : "Phát"}</button><input type="range" min={0} max={1} step={0.005} value={t} aria-label="Khung hiện tại" onChange={(e) => { setPlay(false); setT(+e.target.value); }} className="h-8 min-w-0 flex-1 accent-[var(--accent)]" /><span className="w-20 text-right font-mono text-[13px]">khung {Math.round(t * len)}</span></div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <Foot onReset={() => { setPlay(false); setC(PRE.linear.c); setLen(40); setT(0.35); }}>Kéo hai chấm trắng để đổi đường cong. Mỗi vạch trên đường chạy cách nhau 2 khung hình.</Foot>
    </figure>
  );
}
