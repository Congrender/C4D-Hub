"use client";
import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import { makeStage, type Stage } from "@/lib/stage";
import { NoGL, Range, Seg } from "./sandbox-ui";
import { Mini, PlayBar, useClock, useWon } from "./mini";
/** Khăn phủ lên quả cầu: độ chia lưới, Bendiness, Stretchiness, Thickness. */
const SIZE = 260, BR = 62, BY = 62;
interface Sim { n: number; p: Float32Array; q: Float32Array }
const init = (n: number, pin: string): Sim => { const p = new Float32Array(n * n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = (i * n + j) * 3, u = (j / (n - 1) - 0.5) * SIZE, v = (i / (n - 1) - 0.5) * SIZE; p[k] = u; p[k + 1] = pin === "hang" ? 230 - (i / (n - 1)) * 60 : 150; p[k + 2] = pin === "hang" ? -30 + (i / (n - 1)) * 150 : v; } return { n, p, q: p.slice() }; };
export default function ClothSandbox() {
  const el = useRef<HTMLDivElement>(null), st = useRef<Stage | null>(null), mesh = useRef<THREE.Mesh | null>(null), [ok, setOk] = useState(false), [fail, setFail] = useState(false);
  const [n, setN] = useState("9"), [bend, setBend] = useState(5), [str, setStr] = useState(0), [th, setTh] = useState(1), [pin, setPin] = useState("free"), sim = useRef(init(9, "free")), [poke, setPoke] = useState(0);
  const show = () => { const m = mesh.current, s = sim.current; if (!m || !st.current) return; const a = m.geometry.getAttribute("position") as THREE.BufferAttribute; (a.array as Float32Array).set(s.p); a.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); st.current.render(); };
  const build = () => { const s = st.current; if (!s) return; const { T } = s, k = sim.current.n; if (mesh.current) { s.scene.remove(mesh.current); mesh.current.geometry.dispose(); } const g = new T.BufferGeometry(), ix: number[] = []; for (let i = 0; i < k - 1; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j; ix.push(a, a + k, a + 1, a + 1, a + k, a + k + 1); } g.setAttribute("position", new T.BufferAttribute(sim.current.p.slice(), 3)); g.setIndex(ix); mesh.current = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xd98f5a, roughness: 0.9, side: T.DoubleSide })); s.scene.add(mesh.current); show(); };
  useEffect(() => { let dead = false; makeStage(el.current!, { pos: [380, 300, 500], target: [0, 78, 0] }).then((s) => { if (dead) return s.dispose(); st.current = s; const b = new s.T.Mesh(new s.T.SphereGeometry(BR, 40, 28), new s.T.MeshStandardMaterial({ color: 0x5b86e5, roughness: 0.5 })); b.position.y = BY; s.scene.add(b); setOk(true); build(); }).catch(() => setFail(true)); return () => { dead = true; st.current?.dispose(); st.current = null; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const step = (f: number) => {
    if (f === 0) { sim.current = init(+n, pin); build(); setPoke(0); return; }
    const { n: k, p, q } = sim.current, L = SIZE / (k - 1), ks = 1 - str * 0.09, kb = Math.pow(1 - bend / 10, 2) * 0.9;
    const con = (a: number, b: number, d: number, s: number) => { a *= 3; b *= 3; const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, m = ((l - d) / l) * 0.5 * s; p[a] += x * m; p[a + 1] += y * m; p[a + 2] += z * m; p[b] -= x * m; p[b + 1] -= y * m; p[b + 2] -= z * m; };
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < k * k * 3; i++) { const v = (p[i] - q[i]) * 0.985; q[i] = p[i]; p[i] += v; if (i % 3 === 1) p[i] -= 0.32; }
      for (let it = 0; it < 10; it++) {
        for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const a = i * k + j; if (j + 1 < k) con(a, a + 1, L, ks); if (i + 1 < k) con(a, a + k, L, ks); if (i + 1 < k && j + 1 < k) { con(a, a + k + 1, L * Math.SQRT2, ks * 0.4); con(a + 1, a + k, L * Math.SQRT2, ks * 0.4); } if (kb > 0.01) { if (j + 2 < k) con(a, a + 2, L * 2, kb); if (i + 2 < k) con(a, a + 2 * k, L * 2, kb); } }
        for (let i = 0; i < k * k; i++) { const a = i * 3, x = p[a], y = p[a + 1] - BY, z = p[a + 2], d = Math.sqrt(x * x + y * y + z * z), r = BR + th; if (d < r) { const m = r / d; p[a] = x * m; p[a + 1] = y * m + BY; p[a + 2] = z * m; for (let c = 0; c < 3; c++) q[a + c] += (p[a + c] - q[a + c]) * 0.35; } if (p[a + 1] < th) { p[a + 1] = th; q[a] += (p[a] - q[a]) * 0.4; q[a + 2] += (p[a + 2] - q[a + 2]) * 0.4; } }
        if (pin === "hang") for (const a of [0, k - 1]) { const o = a * 3; p[o] = ((a / (k - 1)) - 0.5) * SIZE; p[o + 1] = 230; p[o + 2] = -30; }
      }
    }
    if (f % 5 === 0) { let c = 0; for (let i = 0; i < k - 1; i++) for (let j = 0; j < k - 1; j++) for (const t of [[0, k, 1], [1, k, k + 1]]) { let x = 0, y = 0, z = 0; for (const o of t) { const a = (i * k + j + o) * 3; x += p[a] / 3; y += p[a + 1] / 3; z += p[a + 2] / 3; } if (Math.hypot(x, y - BY, z) < BR - 0.15) c++; } setPoke(c); }
    show();
  };
  const c = useClock(130, step), re = (g: () => void) => { g(); c.stop(); setTimeout(c.rewind); };
  const [won, clear] = useWon([pin === "free" && c.f > 100 && poke === 0, pin === "hang" && c.f > 60]);
  return <Mini view={<><div className="relative"><div ref={el} role="img" aria-label="Tấm khăn rơi lên quả cầu" className="h-[320px] w-full overflow-hidden" />{!ok && !fail && <p className="absolute inset-0 !m-0 grid place-items-center text-sm text-white/70">Đang mở khung 3D…</p>}<NoGL show={fail} /></div><PlayBar c={c} /></>}
    side={<><Seg label="Độ chia lưới của khăn" opts={[["9", "8 × 8"], ["17", "16 × 16"], ["33", "32 × 32"]]} value={n} onChange={(v) => re(() => setN(v))} />
      <Range id="cl-b" label="Bendiness" hint="thấp thì cứng, cao thì mềm" value={bend} min={0} max={10} onChange={setBend} /><Range id="cl-s" label="Stretchiness" hint="độ giãn" value={str} min={0} max={10} onChange={setStr} /><Range id="cl-t" label="Thickness" hint="khoảng cách va chạm" value={th} min={0} max={8} unit=" cm" onChange={setTh} />
      <Seg label="Cách thả" opts={[["free", "Rơi tự do"], ["hang", "Ghim hai góc"]]} value={pin} onChange={(v) => re(() => setPin(v))} /></>}
    status={c.f < 40 ? "Bấm Phát để thả khăn. Kéo để xoay góc nhìn." : poke ? `${poke} mặt của khăn cắt vào quả cầu. Chia lưới dày hơn, hoặc tăng Thickness.` : "Không mặt nào cắt vào quả cầu."}
    tasks={[{ t: "Phủ khăn mà quả cầu không lòi qua", done: won[0] }, { t: "Ghim hai góc rồi thả", done: won[1] }]}
    onReset={() => { setN("9"); setBend(5); setStr(0); setTh(1); setPin("free"); clear(); c.stop(); setTimeout(c.rewind); }} foot="Bản rút gọn: khăn không tự va vào chính nó như trong Cinema 4D." />;
}
