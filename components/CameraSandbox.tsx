"use client";
import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import { useHydrated, useStore } from "@/lib/store";
import { Foot, NoGL, Range, Seg } from "./sandbox-ui";
/** Máy ảnh thấu kính mỏng: chụp cảnh từ nhiều điểm trên thấu kính rồi cộng lại. Đơn vị cảnh là cm, sensor rộng 36 mm. */
type P = { f: number; n: number; focus: number; auto: boolean; bokeh: boolean; keep: boolean; dist: number; filmic: boolean };
const START: P = { f: 50, n: 2.8, focus: 400, auto: true, bokeh: true, keep: true, dist: 400, filmic: false };
const STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
const NAMES = { redshift: ["Focal Length", "Aperture (f/#)", "Focus Distance"], octane: ["Focal Length", "F-Stop", "Focal Depth"], both: ["Focal Length", "Aperture / F-Stop", "Focus Distance / Focal Depth"] };
const dist = (p: P) => (p.keep ? p.f * 8 : p.dist);
/** Vùng nét, cm. Vòng nhòe cho phép 0.03 mm. */
const dof = (f: number, n: number, s: number) => { const H = (f * f) / (n * 0.03) + f, S = s * 10; return [(H * S) / (H + S - f) / 10, S >= H ? Infinity : (H * S) / (H - S + f) / 10]; };
async function build(el: HTMLElement) {
  const T = await import("three"), ren = new T.WebGLRenderer({ antialias: false }); ren.setPixelRatio(1); ren.domElement.className = "block h-full w-full"; el.appendChild(ren.domElement);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 16 / 9, 5, 12000); sc.background = new T.Color(0.035, 0.05, 0.085); sc.fog = new T.Fog(new T.Color(0.035, 0.05, 0.085), 900, 3600);
  sc.add(new T.HemisphereLight(0xbfd0ff, 0x30281f, 0.9)); const key = new T.DirectionalLight(0xfff0dc, 3); key.position.set(-300, 420, 320); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const k = key.shadow.camera; k.left = k.bottom = -900; k.right = k.top = 900; k.far = 3000; key.shadow.normalBias = 3; sc.add(key); ren.shadowMap.enabled = true;
  const add = (g: THREE.BufferGeometry, c: number, x: number, y: number, z: number, r = 0.55) => { const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: r })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; sc.add(m); return m; };
  add(new T.PlaneGeometry(9000, 9000), 0x59616f, 0, 0, 0, 0.9).rotation.x = -Math.PI / 2;
  add(new T.LatheGeometry([[0, 0], [30, 0], [30, 8], [22, 16], [13, 40], [10, 90], [13, 108], [20, 114], [10, 120], [0, 121]].map(([x, y]) => new T.Vector2(x, y)), 48), 0xff8a4c, 0, 0, 0, 0.35); add(new T.SphereGeometry(21, 48, 32), 0xff8a4c, 0, 138, 0, 0.35);
  const col = new T.CylinderGeometry(20, 20, 300, 32), cap = new T.BoxGeometry(60, 16, 60), bulb = new T.SphereGeometry(5, 16, 12);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const z = -160 - i * 260, x = s * 175; add(col, 0xa9b4c8, x, 150, z); add(cap, 0xa9b4c8, x, 308, z); add(cap, 0xa9b4c8, x, 8, z); const b = new T.Mesh(bulb, new T.MeshBasicMaterial({ color: new T.Color(s > 0 ? 9 : 14, s > 0 ? 7 : 6, s > 0 ? 12 : 2.2), fog: false })); b.position.set(s * 125, 190 + (i % 3) * 22, z + 60); sc.add(b); }
  add(new T.SphereGeometry(13, 32, 24), 0x6fae7d, 42, 100, 95); add(new T.SphereGeometry(9, 32, 24), 0x6fae7d, -46, 82, 105);
  const qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), A = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }), B = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false });
  const V = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}";
  const addM = new T.ShaderMaterial({ uniforms: { t: { value: A.texture } }, vertexShader: V, fragmentShader: "uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}", blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false });
  const outM = new T.ShaderMaterial({ uniforms: { t: { value: B.texture }, g: { value: 1 } }, vertexShader: V, fragmentShader: "uniform sampler2D t;uniform float g;varying vec2 u;void main(){vec3 c=max(texture2D(t,u).rgb*g,0.);c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(min(c,1.),1.);}", depthTest: false, depthWrite: false });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), addM); quad.frustumCulled = false; qs.add(quad); ren.autoClear = false;
  let id = 0, last: P = START; const TOTAL = 72;
  const draw = (p: P) => {
    last = p; cancelAnimationFrame(id); const w = A.width, h = A.height; if (w < 8) return; const D = dist(p), F = p.auto ? D : p.focus, R = p.bokeh ? p.f / 10 / (2 * p.n) : 0; let n = 0;
    cam.fov = (2 * Math.atan((36 * 9) / 16 / 2 / p.f) * 180) / Math.PI; ren.setRenderTarget(B); ren.setClearColor(0, 1); ren.clear();
    const f = () => {
      for (let j = 0; j < 6; j++, n++) { const r = R * Math.sqrt((n + 0.5) / TOTAL), a = n * 2.399963, dx = r * Math.cos(a), dy = r * Math.sin(a);
        cam.position.set(dx, 108 + dy, D); cam.rotation.set(0, 0, 0); cam.updateProjectionMatrix(); const e = cam.projectionMatrix.elements; e[8] += (-e[0] * dx) / F + (((n * 0.754877) % 1) - 0.5) * (2 / w); e[9] += (-e[5] * dy) / F + (((n * 0.56984) % 1) - 0.5) * (2 / h); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
        ren.setRenderTarget(A); ren.clear(); ren.render(sc, cam); quad.material = addM; ren.setRenderTarget(B); ren.render(qs, qc); }
      quad.material = outM; outM.uniforms.g.value = ((p.filmic ? 16 / (p.n * p.n) : 1) * 1) / n; ren.setRenderTarget(null); ren.render(qs, qc); if (n < TOTAL) id = requestAnimationFrame(f);
    }; f();
  };
  const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio, 1.5), a = Math.round(w * d), b = Math.round(h * d); ren.setSize(a, b, false); A.setSize(a, b); B.setSize(a, b); draw(last); }); ro.observe(el);
  return { draw, dispose() { ro.disconnect(); cancelAnimationFrame(id); A.dispose(); B.dispose(); ren.dispose(); ren.domElement.remove(); } };
}
export default function CameraSandbox() {
  const box = useRef<HTMLDivElement>(null), live = useRef<Awaited<ReturnType<typeof build>> | null>(null), [p, setP] = useState(START), cur = useRef(p), [fail, setFail] = useState(false); cur.current = p;
  const h = useHydrated(), engine = useStore((s) => s.engine), L = NAMES[h ? engine : "both"], set = (x: Partial<P>) => setP((o) => ({ ...o, ...x }));
  useEffect(() => { let dead = false; build(box.current!).then((x) => { if (dead) x.dispose(); else { live.current = x; x.draw(cur.current); } }).catch(() => setFail(true)); return () => { dead = true; live.current?.dispose(); live.current = null; }; }, []);
  useEffect(() => { live.current?.draw(p); }, [p]);
  const D = dist(p), F = p.auto ? D : p.focus, [a, b] = dof(p.f, p.n, F), m = (x: number) => (x / 100).toFixed(x < 1000 ? 2 : 1).replace(".", ",") + " m", aov = (2 * Math.atan(18 / p.f) * 180) / Math.PI;
  const sharp = !p.bokeh || (D >= a && D <= b), MAX = 1500, X = (d: number) => 24 + (Math.min(d, MAX) / MAX) * 560, half = Math.tan((aov / 2) * (Math.PI / 180));
  const note = !p.bokeh ? "Bokeh đang tắt nên mọi thứ đều nét, dù khẩu độ là bao nhiêu." : !sharp ? "Nhân vật nằm ngoài vùng nét. Đưa khoảng lấy nét về đúng khoảng cách tới nhân vật." : p.filmic && p.n < 2.8 ? "Kiểu Filmic: mở khẩu vừa xóa phông vừa cho nhiều sáng hơn, nên ảnh cháy. Phải bù bằng ISO hoặc tốc độ màn trập." : p.filmic && p.n > 5.6 ? "Kiểu Filmic: khép khẩu làm ảnh tối đi, giống máy ảnh thật." : p.keep && p.f <= 28 ? "Góc rộng và máy đứng sát: hàng cột trải dài, không gian sâu hút." : p.keep && p.f >= 85 ? "Ống dài và máy lùi xa: hàng cột như dồn lại sau lưng nhân vật, phông mờ mịn." : "Nhân vật nét, phông mờ vừa. Đổi tiêu cự và để ý hàng cột phía sau.";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative aspect-video bg-[#12151c]"><div ref={box} role="img" aria-label={`Ảnh chụp ở tiêu cự ${p.f} mm, f/${p.n}`} className="absolute inset-0 overflow-hidden" /><NoGL show={fail} /></div>
      <svg viewBox="0 0 640 96" className="block w-full bg-[#12151c]" role="img" aria-label={`Nhìn từ trên: vùng nét từ ${m(a)} đến ${b === Infinity ? "vô cực" : m(b)}`}>
        {p.bokeh && <rect x={X(a)} width={Math.max(2, X(b) - X(a))} y="12" height="72" fill="#6ea0ff" opacity=".22" />}
        <path d={`M24 48L${X(MAX)} ${48 - half * 560}M24 48L${X(MAX)} ${48 + half * 560}`} stroke="#8992a6" strokeDasharray="4 4" /><rect x="8" y="41" width="16" height="14" rx="2" fill="#dfe5f2" />
        {p.bokeh && <line x1={X(F)} x2={X(F)} y1="8" y2="88" stroke="#6ea0ff" strokeWidth="2" />}<circle cx={X(D)} cy="48" r="7" fill="#ff8a4c" />
        {Array.from({ length: 7 }, (_, i) => D + 160 + i * 260).filter((d) => d < MAX).map((d) => [-1, 1].map((s) => <circle key={d + "" + s} cx={X(d)} cy={48 + s * 26} r="4" fill="#a9b4c8" />))}
        <text x="632" y="92" fontSize="12" textAnchor="end" fill="#aab3c5">nhìn từ trên xuống</text>
      </svg>
      <dl className="!m-0 grid grid-cols-3 gap-px border-y border-line bg-line text-sm">{[["Góc nhìn ngang", aov.toFixed(0) + "°"], ["Máy cách nhân vật", m(D)], ["Vùng nét", !p.bokeh ? "toàn cảnh" : `${m(a)} – ${b === Infinity ? "∞" : m(b)}`]].map(([k, v]) => <div key={k} className="bg-raised px-3 py-2"><dt className="text-[12px] leading-4 text-muted">{k}</dt><dd className="!m-0 font-mono text-[13px]">{v}</dd></div>)}</dl>
      <div className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2">
        <div className="space-y-3">
          <Range id="cm-f" label={L[0]} hint="tiêu cự" value={p.f} min={18} max={135} unit=" mm" onChange={(f) => set({ f })} />
          <Seg label="Khi đổi tiêu cự" opts={[["1", "Giữ cỡ nhân vật"], ["0", "Máy đứng yên"]]} value={p.keep ? "1" : "0"} onChange={(v) => set({ keep: v === "1", dist: dist(p) })} />
          {!p.keep && <Range id="cm-d" label="Khoảng cách máy" hint="" value={p.dist} min={150} max={1080} step={10} unit=" cm" onChange={(d) => set({ dist: d })} />}
          <Seg label="Bokeh" opts={[["1", "Bật"], ["0", "Tắt"]]} value={p.bokeh ? "1" : "0"} onChange={(v) => set({ bokeh: v === "1" })} />
        </div>
        <div className="space-y-3">
          <div><label htmlFor="cm-n" className="flex items-baseline justify-between text-sm"><span><b className="font-semibold">{L[1]}</b> <span className="text-muted">khẩu độ</span></span><span className="font-mono text-[13px]">f/{p.n}</span></label><input id="cm-n" type="range" min={0} max={7} step={1} value={STOPS.indexOf(p.n)} aria-valuetext={`f/${p.n}`} onChange={(e) => set({ n: STOPS[+e.target.value] })} className="h-8 w-full accent-[var(--accent)]" /></div>
          <Seg label="Lấy nét" opts={[["1", "Tự bám nhân vật"], ["0", "Đặt tay"]]} value={p.auto ? "1" : "0"} onChange={(v) => set({ auto: v === "1", focus: Math.round(D) })} />
          {!p.auto && <Range id="cm-s" label={L[2]} hint="" value={p.focus} min={60} max={1500} step={5} unit=" cm" onChange={(focus) => set({ focus })} />}
          <Seg label="Khẩu độ có đổi độ sáng không?" opts={[["0", "Không (EV only)"], ["1", "Có (Filmic)"]]} value={p.filmic ? "1" : "0"} onChange={(v) => set({ filmic: v === "1" })} />
        </div>
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <Foot onReset={() => setP(START)}>Tính theo công thức thấu kính mỏng, sensor rộng 36 mm. Không phải ảnh render của Redshift hay Octane.</Foot>
    </figure>
  );
}
