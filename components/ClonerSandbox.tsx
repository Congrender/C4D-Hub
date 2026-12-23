"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

/** Mô phỏng khái niệm Cloner + Plain Effector + Spherical Field bằng Three.js. Không phải kết quả của Cinema 4D. */
const START = { mode: "grid", count: 12, act: "pos", strength: 100, radius: 260, inner: 0, x: 0 };
type P = typeof START;
const MODES = [["grid", "Grid"], ["linear", "Linear"], ["radial", "Radial"], ["honeycomb", "Honeycomb"]] as const;
const ACTS = [["pos", "Position"], ["scale", "Scale"], ["rot", "Rotation"]] as const;

function layout(mode: string, n: number): [number, number][] {
  const out: [number, number][] = [], g = 52, c = (n - 1) / 2;
  if (mode === "linear") for (let i = 0; i < n * 2; i++) out.push([(i - (n * 2 - 1) / 2) * g * 0.62, 0]);
  else if (mode === "radial") for (let r = 0; r < 3; r++) for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, R = n * 13 * (1 + r * 0.45); out.push([Math.cos(a) * R, Math.sin(a) * R]); }
  else for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push([(i - c + (mode === "honeycomb" && j % 2 ? 0.5 : 0)) * g, (j - c) * g * (mode === "honeycomb" ? 0.87 : 1)]);
  return out;
}
/** 1 ở tâm (hoặc trong vùng Inner), giảm mượt về 0 ở mép cầu */
const fall = (d: number, r: number, inner: number) => { const i = (r * inner) / 100; if (d <= i) return 1; if (d >= r) return 0; const t = 1 - (d - i) / (r - i); return t * t * (3 - 2 * t); };

function Range({ id, label, hint, value, min, max, step = 1, unit = "", onChange }: { id: string; label: string; hint: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (n: number) => void }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-sm"><span><b className="font-semibold">{label}</b> <span className="text-muted">{hint}</span></span><span className="font-mono text-[13px]">{value}{unit}</span></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="h-8 w-full accent-[var(--accent)]" />
    </div>
  );
}
function Seg({ label, opts, value, onChange }: { label: string; opts: readonly (readonly [string, string])[]; value: string; onChange: (v: string) => void }) {
  return (
    <div><p className="!m-0 text-sm font-semibold">{label}</p>
      <div role="radiogroup" aria-label={label} className="mt-1 flex flex-wrap gap-1">
        {opts.map(([id, n]) => <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)} className={`h-9 rounded-md border px-3 text-[13px] ${value === id ? "border-accent bg-accent-soft font-semibold" : "border-line hover:border-line-strong"}`}>{n}</button>)}
      </div></div>
  );
}

export default function ClonerSandbox() {
  const box = useRef<HTMLDivElement>(null);
  const [p, setP] = useState<P>(START);
  const [play, setPlay] = useState(false);
  const [fail, setFail] = useState(false);
  const live = useRef<{ draw: (p: P) => void } | null>(null);
  const cur = useRef(p); cur.current = p;
  const set = (x: Partial<P>) => setP((o) => ({ ...o, ...x }));

  useEffect(() => {
    let dead = false, off = () => {};
    (async () => {
      const T = await import("three");
      const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
      const el = box.current; if (dead || !el) return;
      let ren: InstanceType<typeof T.WebGLRenderer>;
      try { ren = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { setFail(true); return; }
      ren.setPixelRatio(Math.min(devicePixelRatio, 2)); el.appendChild(ren.domElement);
      ren.domElement.style.touchAction = "pan-y";
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 1, 8000); cam.position.set(620, 640, 980);
      const ctl = new OrbitControls(cam, ren.domElement); ctl.enableZoom = false; ctl.enablePan = false; ctl.maxPolarAngle = 1.45; ctl.target.set(0, 30, 0); ctl.update();
      scene.add(new T.HemisphereLight(0xdfe8ff, 0x20242e, 1.6)); const sun = new T.DirectionalLight(0xffffff, 2.4); sun.position.set(300, 700, 400); scene.add(sun);
      const grid = new T.GridHelper(1200, 24, 0x4a5468, 0x2b3140); grid.position.y = -20; scene.add(grid);
      const geo = new T.BoxGeometry(38, 38, 38), mat = new T.MeshStandardMaterial({ roughness: 0.55 });
      const mesh = new T.InstancedMesh(geo, mat, 400); mesh.frustumCulled = false; scene.add(mesh);
      const ball = new T.Group(); const sg = new T.SphereGeometry(1, 28, 18);
      ball.add(new T.Mesh(sg, new T.MeshBasicMaterial({ color: 0xf0b94a, transparent: true, opacity: 0.09, depthWrite: false })), new T.LineSegments(new T.WireframeGeometry(new T.SphereGeometry(1, 16, 10)), new T.LineBasicMaterial({ color: 0xf0b94a, transparent: true, opacity: 0.28 }))); scene.add(ball);
      const m = new T.Matrix4(), qn = new T.Quaternion(), eu = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), a = new T.Color(0x5b7cb8), b = new T.Color(0xffc861), c = new T.Color();
      const render = () => ren.render(scene, cam);
      const draw = (p: P) => {
        const pts = layout(p.mode, p.count); mesh.count = pts.length;
        pts.forEach(([x, z], i) => {
          const w = (fall(Math.hypot(x - p.x, z), p.radius, p.inner) * p.strength) / 100;
          v.set(x, p.act === "pos" ? w * 150 : 0, z); s.setScalar(p.act === "scale" ? Math.max(0.02, 1 + w * 0.35) : 1); if (p.act === "scale") { s.y = 1 + w * 4; v.y = (s.y - 1) * 19; }
          eu.set(0, p.act === "rot" ? w * Math.PI * 0.5 : 0, p.act === "rot" ? w * Math.PI * 0.5 : 0); qn.setFromEuler(eu);
          mesh.setMatrixAt(i, m.compose(v, qn, s)); mesh.setColorAt(i, c.copy(a).lerp(b, w));
        });
        mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        ball.position.set(p.x, 0, 0); ball.scale.setScalar(p.radius); render();
      };
      ctl.addEventListener("change", render);
      const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w) return; ren.setSize(w, h); cam.aspect = w / h; cam.fov = w < 480 ? 44 : 34; cam.updateProjectionMatrix(); draw(cur.current); }); ro.observe(el);
      live.current = { draw };
      off = () => { ro.disconnect(); ctl.dispose(); geo.dispose(); mat.dispose(); ren.dispose(); ren.domElement.remove(); live.current = null; };
    })().catch(() => setFail(true));
    return () => { dead = true; off(); };
  }, []);
  useEffect(() => { live.current?.draw(p); }, [p]);
  useEffect(() => {
    if (!play) return;
    let id = 0; const t0 = performance.now() - (Math.asin(Math.max(-1, Math.min(1, cur.current.x / 380))) / 1.1) * 1000;
    const f = (t: number) => { setP((o) => ({ ...o, x: Math.round(Math.sin(((t - t0) / 1000) * 1.1) * 380) })); id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
  }, [play]);

  const n = layout(p.mode, p.count).length;
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative bg-[#12151c]">
        <div ref={box} role="img" aria-label={`${n} khối nhân bản, vùng Field ở vị trí X ${p.x}`} className="h-[320px] w-full cursor-grab active:cursor-grabbing sm:h-[400px]" />
        {fail && <p className="absolute inset-0 !m-0 grid place-items-center p-6 text-center text-sm text-white/80">Trình duyệt này không mở được khung 3D. Phần giải thích bên dưới vẫn đủ để làm theo.</p>}
        <div className="pointer-events-none absolute left-3 top-3 rounded-md bg-black/55 px-3 py-2 font-mono text-[12px] leading-5 text-white/90" aria-hidden>
          <div>Cloner <span className="text-white/55">{n} bản sao</span></div><div className="pl-4">└ Cube</div><div>Plain</div><div className="pl-4 text-[#f0b94a]">Fields: Spherical Field</div>
        </div>
        <button type="button" onClick={() => setPlay(!play)} className="absolute bottom-3 left-3 inline-flex h-10 items-center gap-2 rounded-md bg-[#6ea0ff] px-4 text-sm font-semibold text-[#0d1220]">{play ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{play ? "Dừng" : "Cho Field chạy"}</button>
      </div>
      <div className="grid gap-x-8 gap-y-4 p-4 sm:grid-cols-2">
        <div className="space-y-3">
          <Seg label="Cloner › Mode" opts={MODES} value={p.mode} onChange={(mode) => set({ mode })} />
          <Range id="sb-count" label="Số bản sao" hint="mỗi cạnh" value={p.count} min={3} max={16} onChange={(count) => set({ count })} />
          <Seg label="Plain › Parameter" opts={ACTS} value={p.act} onChange={(act) => set({ act })} />
        </div>
        <div className="space-y-3">
          <Range id="sb-str" label="Strength" hint="của Effector" value={p.strength} min={0} max={100} unit="%" onChange={(strength) => set({ strength })} />
          <Range id="sb-x" label="Vị trí Field" hint="theo trục X" value={p.x} min={-380} max={380} unit=" cm" onChange={(x) => { setPlay(false); set({ x }); }} />
          <Range id="sb-r" label="Kích thước Field" hint="bán kính" value={p.radius} min={60} max={600} step={10} unit=" cm" onChange={(radius) => set({ radius })} />
          <Range id="sb-i" label="Vùng mạnh tối đa" hint="quanh tâm" value={p.inner} min={0} max={95} step={5} unit="%" onChange={(inner) => set({ inner })} />
        </div>
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 text-[13px] leading-5 text-muted">
        <span>Kéo chuột để xoay. Đây là mô phỏng khái niệm trong trình duyệt, không phải kết quả của Cinema 4D.</span>
        <button type="button" onClick={() => { setPlay(false); setP(START); }} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 hover:bg-hover hover:text-ink"><RotateCcw size={14} aria-hidden />Đặt lại</button>
      </figcaption>
    </figure>
  );
}
