"use client";
import { useEffect, useRef, useState } from "react";
import { makeStage, type Stage } from "@/lib/stage";
import { Range, Seg } from "./sandbox-ui";
/** Kéo biên dạng 2D, xem Lathe xoay thành khối. */
type Pt = [number, number];
const PRE: Record<string, { n: string; p: Pt[] }> = {
  glass: { n: "Ly", p: [[62, 6], [58, 12], [9, 26], [8, 90], [46, 118], [66, 160], [56, 208]] },
  vase: { n: "Bình", p: [[40, 6], [62, 34], [82, 78], [66, 124], [30, 156], [30, 184], [50, 208]] },
  bowl: { n: "Bát", p: [[34, 6], [30, 22], [58, 40], [86, 66], [102, 96], [108, 124], [110, 146]] },
};
const smooth = (p: Pt[], k = 10): Pt[] => { const o: Pt[] = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < k; j++) { const t = j / k, f = (m: 0 | 1) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); o.push([Math.max(0.5, f(0)), f(1)]); } } o.push(p[p.length - 1]); return o; };
export default function LatheSandbox() {
  const box = useRef<HTMLDivElement>(null), st = useRef<Stage | null>(null), svg = useRef<SVGSVGElement>(null);
  const [pts, setPts] = useState<Pt[]>(PRE.glass.p), [ang, setAng] = useState(360), [sub, setSub] = useState(32), [fail, setFail] = useState(false), [ready, setReady] = useState(false);
  const held = useRef(-1);
  useEffect(() => { let dead = false; makeStage(box.current!, { pos: [170, 230, 560], target: [0, 100, 0] }).then((s) => { if (dead) s.dispose(); else { st.current = s; setReady(true); } }).catch(() => setFail(true)); return () => { dead = true; st.current?.dispose(); st.current = null; }; }, []);
  useEffect(() => { const s = st.current; if (!s) return; const { T } = s; const g = new T.LatheGeometry(smooth(pts).map(([x, y]) => new T.Vector2(x, y)), sub, 0, (ang * Math.PI) / 180); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xffc861, roughness: 0.35, side: T.DoubleSide })), w = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x0b0e14, wireframe: true, transparent: true, opacity: 0.12 })); s.scene.add(m, w); s.render(); return () => { s.scene.remove(m, w); g.dispose(); m.material.dispose(); w.material.dispose(); }; }, [pts, ang, sub, ready]);
  const set = (i: number, x: number, y: number) => setPts((o) => o.map((p, k) => (k === i ? [Math.round(Math.max(2, Math.min(115, x))), Math.round(Math.max(2, Math.min(214, y)))] : p)));
  const cur = Object.keys(PRE).find((k) => PRE[k].p === pts) ?? "";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid grid-cols-2 gap-px bg-line">
        <div className="bg-[#12151c]">
          <svg ref={svg} viewBox="-10 -6 140 232" className="block h-[320px] w-full touch-none" role="group" aria-label="Biên dạng spline"
            onPointerMove={(e) => { if (held.current < 0) return; const s = svg.current!, m = s.getScreenCTM()!.inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); set(held.current, q.x, 220 - q.y); }} onPointerUp={() => (held.current = -1)} onPointerCancel={() => (held.current = -1)}>
            <line x1="0" x2="0" y1="0" y2="222" stroke="#8bc34a" strokeWidth="1.5" /><text x="5" y="8" fontSize="8" fill="#8bc34a">trục Y</text>
            <polyline points={smooth(pts).map(([x, y]) => `${x},${220 - y}`).join(" ")} fill="none" stroke="#ffc861" strokeWidth="2.5" />
            {pts.map(([x, y], i) => <circle key={i} cx={x} cy={220 - y} r="5.5" fill="#12151c" stroke="#fff" strokeWidth="2" tabIndex={0} role="slider" aria-label={`Điểm ${i + 1}, bán kính`} aria-valuenow={x} aria-valuemin={2} aria-valuemax={115} className="cursor-grab outline-none focus-visible:stroke-[#6ea0ff]"
              onPointerDown={(e) => { held.current = i; svg.current!.setPointerCapture(e.pointerId); }} onKeyDown={(e) => { const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, 3], ArrowDown: [0, -3] }[e.key]; if (d) { e.preventDefault(); set(i, x + d[0], y + d[1]); } }} />)}
          </svg>
        </div>
        <div className="relative bg-[#12151c]"><div ref={box} role="img" aria-label="Khối tạo bởi Lathe" className="absolute inset-0 cursor-grab overflow-hidden" />{fail && <p className="absolute inset-0 !m-0 grid place-items-center p-4 text-center text-sm text-white/80">Trình duyệt này không mở được khung 3D.</p>}</div>
      </div>
      <div className="grid gap-4 p-4 sm:grid-cols-3">
        <Seg label="Biên dạng mẫu" opts={Object.entries(PRE).map(([k, v]) => [k, v.n] as const)} value={cur} onChange={(k) => setPts(PRE[k].p)} />
        <Range id="lt-a" label="Angle" hint="góc xoay" value={ang} min={30} max={360} step={10} unit="°" onChange={setAng} />
        <Range id="lt-s" label="Subdivision" hint="độ tròn" value={sub} min={3} max={64} onChange={setSub} />
      </div>
      <figcaption className="border-t border-line px-4 py-2 text-[13px] leading-5 text-muted">Kéo các chấm trắng ở bên trái. Đây là mô phỏng khái niệm, không phải Cinema 4D.</figcaption>
    </figure>
  );
}
