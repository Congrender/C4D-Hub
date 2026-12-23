"use client";
import { useEffect, useRef, useState } from "react";
import { makeStage, type Stage } from "@/lib/stage";
import { Range, Seg } from "./sandbox-ui";
/** Catmull-Clark thật trên một khối hộp có vòng cạnh giữ góc. */
type M = { v: number[][]; f: number[][] };
/** Hộp chia theo các vị trí cắt cho trước ở mỗi trục */
function boxMesh(c: number[]): M {
  const v: number[][] = [], f: number[][] = [], id = new Map<string, number>(), n = c.length - 1; const S = [90, 60, 90];
  const at = (p: number[]) => { const k = p.map((x) => x.toFixed(3)).join(); if (!id.has(k)) { id.set(k, v.length); v.push(p.map((x, i) => x * S[i])); } return id.get(k)!; };
  for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = ([[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] as const).map(([a, b]) => { const p = [0, 0, 0]; p[ax] = s; p[(ax + 1) % 3] = c[a]; p[(ax + 2) % 3] = c[b]; return at(p); }); f.push(s > 0 ? q : q.reverse()); }
  return { v, f };
}
function catmull({ v, f }: M): M {
  const avg = (p: number[][]) => [0, 1, 2].map((k) => p.reduce((s, x) => s + x[k], 0) / p.length), fp = f.map((q) => avg(q.map((i) => v[i]))), E = new Map<string, { a: number; b: number; f: number[]; id: number }>(), vf: number[][] = v.map(() => []), ve: { a: number; b: number }[][] = v.map(() => []);
  f.forEach((q, fi) => q.forEach((a, i) => { vf[a].push(fi); const b = q[(i + 1) % 4], k = a < b ? `${a}_${b}` : `${b}_${a}`; let e = E.get(k); if (!e) { e = { a, b, f: [], id: 0 }; E.set(k, e); ve[a].push(e); ve[b].push(e); } e.f.push(fi); }));
  const out = v.map((p, i) => { const n = vf[i].length, F = avg(vf[i].map((x) => fp[x])), R = avg(ve[i].map((e) => avg([v[e.a], v[e.b]]))); return p.map((x, k) => (F[k] + 2 * R[k] + (n - 3) * x) / n); });
  const fo = out.length; out.push(...fp); for (const e of E.values()) { e.id = out.length; out.push(avg([v[e.a], v[e.b], ...e.f.map((x) => fp[x])])); }
  const eid = (a: number, b: number) => E.get(a < b ? `${a}_${b}` : `${b}_${a}`)!.id;
  return { v: out, f: f.flatMap((q, fi) => q.map((a, i) => [a, eid(a, q[(i + 1) % 4]), fo + fi, eid(q[(i + 3) % 4], a)])) };
}
export default function SubdivSandbox() {
  const box = useRef<HTMLDivElement>(null), st = useRef<Stage | null>(null);
  const [lv, setLv] = useState(3), [loop, setLoop] = useState("1"), [pos, setPos] = useState(70), [cage, setCage] = useState("1"), [fail, setFail] = useState(false), [ready, setReady] = useState(false), [cnt, setCnt] = useState([0, 0]);
  useEffect(() => { let dead = false; makeStage(box.current!, { pos: [270, 230, 400], target: [0, 0, 0], floor: -62 }).then((s) => { if (dead) s.dispose(); else { st.current = s; setReady(true); } }).catch(() => setFail(true)); return () => { dead = true; st.current?.dispose(); st.current = null; }; }, []);
  useEffect(() => {
    const p = pos / 100, base = boxMesh(loop === "1" ? [-1, -p, p, 1] : [-1, 1]); let m = base; for (let i = 0; i < lv; i++) m = catmull(m); setCnt([base.f.length, m.f.length]);
    const s = st.current; if (!s) return; const { T } = s, g = new T.Group();
    const lines = (q: M, color: number, op: number) => { const a: number[] = []; const seen = new Set<string>(); q.f.forEach((r) => r.forEach((x, i) => { const y = r[(i + 1) % 4], k = x < y ? `${x}_${y}` : `${y}_${x}`; if (!seen.has(k)) { seen.add(k); a.push(...q.v[x], ...q.v[y]); } })); const b = new T.BufferGeometry(); b.setAttribute("position", new T.Float32BufferAttribute(a, 3)); return new T.LineSegments(b, new T.LineBasicMaterial({ color, transparent: true, opacity: op })); };
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(m.v.flat(), 3)); geo.setIndex(m.f.flatMap(([a, b, c, d]) => [a, b, c, a, c, d])); let show = geo; if (lv === 0) show = geo.toNonIndexed(); show.computeVertexNormals();
    g.add(new T.Mesh(show, new T.MeshStandardMaterial({ color: 0x6f93d8, roughness: 0.4, side: T.DoubleSide }))); if (lv > 0 && lv < 4) g.add(lines(m, 0x0b0e14, 0.22)); if (cage === "1") g.add(lines(base, 0xffc861, 0.95)); s.scene.add(g); s.render();
    return () => { s.scene.remove(g); g.traverse((x) => { const o = x as import("three").Mesh; o.geometry?.dispose(); (o.material as import("three").Material)?.dispose?.(); }); };
  }, [lv, loop, pos, cage, ready]);
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative h-[320px] bg-[#12151c] sm:h-[360px]"><div ref={box} role="img" aria-label={`Khối hộp chia nhỏ ${lv} lần`} className="absolute inset-0 cursor-grab overflow-hidden" />{fail && <p className="absolute inset-0 !m-0 grid place-items-center p-6 text-center text-sm text-white/80">Trình duyệt này không mở được khung 3D.</p>}
        <p className="pointer-events-none absolute left-3 top-3 !m-0 rounded-md bg-black/60 px-3 py-1.5 text-[13px] leading-5 text-white/90">Bạn chỉnh <b className="text-[#ffc861]">{cnt[0]} mặt</b>, màn hình hiện <b>{cnt[1].toLocaleString("vi-VN")} mặt</b></p></div>
      <div className="grid gap-4 p-4 sm:grid-cols-2">
        <Range id="sd-l" label="Subdivision" hint="số lần chia nhỏ" value={lv} min={0} max={4} onChange={setLv} />
        <Range id="sd-p" label="Vị trí vòng cạnh" hint="gần mép thì sắc" value={pos} min={20} max={97} unit="%" onChange={(n) => { setPos(n); setLoop("1"); }} />
        <Seg label="Vòng cạnh giữ góc" opts={[["1", "Có"], ["0", "Không"]]} value={loop} onChange={setLoop} />
        <Seg label="Khung thô" opts={[["1", "Hiện"], ["0", "Ẩn"]]} value={cage} onChange={setCage} />
      </div>
      <figcaption className="border-t border-line px-4 py-2 text-[13px] leading-5 text-muted">Dùng cùng thuật toán Catmull-Clark với Subdivision Surface, chạy trong trình duyệt. Không phải Cinema 4D.</figcaption>
    </figure>
  );
}
