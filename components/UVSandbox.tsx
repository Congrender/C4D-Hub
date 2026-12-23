"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { makeStage, type Stage } from "@/lib/stage";
import { EDGES, EF, FACES, FNAME, VTX, cubic, frontal, islands, pack, type P2 } from "@/lib/uvbox";
import { Foot, NoGL, Seg, Tasks } from "./sandbox-ui";
/** Cắt seam trên hộp rồi trải phẳng. */
const S = 170, NONE = EDGES.map(() => false);
const cross = EF.map((f) => { const has = (a: number, b: number) => f.includes(a) && f.includes(b); return !(has(0, 1) || has(1, 2) || has(0, 3) || has(0, 4) || has(0, 5)); });
function checker() {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const x = c.getContext("2d")!; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "bold 46px sans-serif";
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = `hsl(${i * 40 + j * 9} ${(i + j) % 2 ? 62 : 48}% ${(i + j) % 2 ? 66 : 38}%)`; x.fillRect(i * 128, j * 128, 128, 128); x.fillStyle = (i + j) % 2 ? "#12151c" : "#fff"; x.fillText("ABCDEFGH"[i] + (8 - j), i * 128 + 64, j * 128 + 68); } return c;
}
export default function UVSandbox() {
  const box = useRef<HTMLDivElement>(null), st = useRef<Stage | null>(null), tex = useRef<THREE.CanvasTexture | null>(null), down = useRef<P2>([0, 0]);
  const [ready, setReady] = useState(false), [fail, setFail] = useState(false), [img, setImg] = useState(""), [mode, setMode] = useState("frontal"), [seam, setSeam] = useState(NONE), [won, setWon] = useState([false, false]), given = useRef(false);
  const isl = useMemo(() => islands(seam), [seam]), need = isl.reduce((s, i) => s + i.need, 0), closed = new Set(mode === "seam" ? isl.filter((i) => i.need).flatMap((i) => i.faces) : []);
  const uv = useMemo(() => (mode === "frontal" ? frontal() : mode === "cubic" ? cubic() : pack(isl)), [mode, isl]);
  useEffect(() => { let dead = false; makeStage(box.current!, { pos: [330, 260, 520], floor: -88, target: [0, -4, 0] }).then((s) => { if (dead) return s.dispose(); st.current = s; const c = checker(); setImg(c.toDataURL("image/jpeg", 0.8)); tex.current = new s.T.CanvasTexture(c); tex.current.colorSpace = s.T.SRGBColorSpace; tex.current.anisotropy = 8; setReady(true); }).catch(() => setFail(true)); return () => { dead = true; tex.current?.dispose(); st.current?.dispose(); st.current = null; }; }, []);
  useEffect(() => {
    const s = st.current; if (!s) return; const { T } = s, g = new T.Group();
    FACES.forEach((f, i) => { const geo = new T.BufferGeometry(), q = [0, 1, 2, 0, 2, 3]; geo.setAttribute("position", new T.Float32BufferAttribute(q.flatMap((k) => VTX[f[k]].map((x) => x * S)), 3)); geo.setAttribute("uv", new T.Float32BufferAttribute(q.flatMap((k) => uv[i][k]), 2)); geo.computeVertexNormals(); g.add(new T.Mesh(geo, new T.MeshStandardMaterial(closed.has(i) ? { color: 0x5b6272, roughness: 0.8 } : { map: tex.current, roughness: 0.75 }))); });
    EDGES.forEach(([a, b], e) => { const on = seam[e] && mode === "seam", A = new T.Vector3(...VTX[a]).multiplyScalar(S), B = new T.Vector3(...VTX[b]).multiplyScalar(S), m = new T.Mesh(new T.CylinderGeometry(on ? 3 : 1, on ? 3 : 1, A.distanceTo(B), 8), new T.MeshBasicMaterial({ color: on ? 0xffffff : 0x12151c })); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); g.add(m); });
    s.scene.add(g); s.render(); return () => { s.scene.remove(g); g.children.forEach((x) => { const m = x as THREE.Mesh; m.geometry.dispose(); (m.material as THREE.Material).dispose(); }); };
  }, [uv, seam, mode, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const cuts = seam.filter(Boolean).length;
  useEffect(() => { if (mode !== "seam" || need || given.current) return; setWon((o) => { const n = [true, o[1] || isl.length === 1]; return n[0] === o[0] && n[1] === o[1] ? o : n; }); }, [mode, need, isl]);
  const flip = (e: number) => { given.current = false; setMode("seam"); setSeam((o) => (mode === "seam" ? o.map((x, i) => (i === e ? !x : x)) : o.map((x, i) => (i === e ? true : x)))); };
  const pick = (cx: number, cy: number) => {
    const s = st.current!, r = s.ren.domElement.getBoundingClientRect(), { T } = s; s.cam.updateMatrixWorld();
    const seen = FACES.map((f) => { const [a, b, , d] = f.map((v) => new T.Vector3(...VTX[v]).multiplyScalar(S)); return b.clone().sub(a).cross(d.clone().sub(a)).dot(s.cam.position.clone().sub(a)) > 0; });
    let best = -1, bd = 18; EDGES.forEach(([a, b], e) => { if (!EF[e].some((f) => seen[f])) return; const [p, q] = [a, b].map((v) => { const t = new T.Vector3(...VTX[v]).multiplyScalar(S).project(s.cam); return [((t.x + 1) / 2) * r.width, ((1 - t.y) / 2) * r.height]; }); const dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((cx - r.left - p[0]) * dx + (cy - r.top - p[1]) * dy) / (dx * dx + dy * dy))), d = Math.hypot(p[0] + t * dx - cx + r.left, p[1] + t * dy - cy + r.top); if (d < bd) { bd = d; best = e; } }); if (best >= 0) flip(best);
  };
  const note = mode === "frontal" ? "Chiếu thẳng từ phía trước như máy chiếu. Mặt trước đẹp, còn các mặt trái, phải, trên, dưới bị kéo thành sọc vì không có chỗ riêng trên ảnh." : mode === "cubic" ? "Không mặt nào bị kéo giãn, nhưng cả sáu mặt nằm chồng lên nhau trên ảnh. Vẽ một vết xước thì cả sáu mặt đều có." : need ? `Phần màu xám còn khép kín nên chưa trải phẳng được. Cần thêm ít nhất ${need} đường cắt.` : isl.length === 1 ? "Một đảo duy nhất, không méo, và chỉ cần 7 đường cắt." : `Trải phẳng được, thành ${isl.length} đảo với ${cuts} đường cắt. Càng nhiều đảo thì càng nhiều chỗ hoa văn bị ngắt.`;
  const show = mode !== "seam" || !need;
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid gap-px bg-line sm:grid-cols-2">
        <div className="relative min-h-[300px] bg-[#12151c]"><div ref={box} role="img" aria-label="Chiếc hộp 3D, bấm vào cạnh để đánh dấu seam" className="absolute inset-0 cursor-pointer overflow-hidden" onPointerDown={(e) => (down.current = [e.clientX, e.clientY])} onPointerUp={(e) => { if (st.current && Math.hypot(e.clientX - down.current[0], e.clientY - down.current[1]) < 5) pick(e.clientX, e.clientY); }} /><NoGL show={fail} /><p className="pointer-events-none absolute left-3 top-3 !m-0 rounded-md bg-black/55 px-3 py-1.5 text-[12px] text-white/90">Bấm vào cạnh để cắt, kéo để xoay</p></div>
        <div className="grid place-items-center bg-[#12151c] p-3">
          <svg viewBox="-0.02 -0.02 1.04 1.04" className="block aspect-square w-full max-w-[320px]" role="img" aria-label="Bản trải UV trong ô 0 đến 1">
            {img && <image href={img} width="1" height="1" opacity={show ? 0.55 : 0.2} />}<rect width="1" height="1" fill="none" stroke="#8992a6" strokeWidth=".004" />
            {FACES.map((_, i) => { const p = uv[i], bad = closed.has(i), c = p.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]); return bad ? null : <g key={i}><polygon points={p.map(([x, y]) => `${x},${1 - y}`).join(" ")} fill="#6ea0ff" fillOpacity=".25" stroke="#fff" strokeWidth=".007" />{mode === "seam" && <text x={c[0]} y={1 - c[1]} fontSize=".05" fontWeight="700" textAnchor="middle" dominantBaseline="middle" fill="#fff" stroke="#12151c" strokeWidth=".012" paintOrder="stroke">{FNAME[i]}</text>}</g>; })}
            {mode !== "seam" && <g><rect x=".12" y=".44" width=".76" height=".12" rx=".02" fill="#12151c" fillOpacity=".88" /><text x=".5" y=".516" fontSize=".046" fontWeight="600" textAnchor="middle" fill="#fff">{mode === "frontal" ? "Mặt bên chỉ còn là một đường" : "6 mặt chồng lên nhau"}</text></g>}
          </svg>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 p-4">
        <Seg label="Cách tạo UV" opts={[["frontal", "Frontal"], ["cubic", "Cubic"], ["seam", "Seam + Unwrap"]]} value={mode} onChange={setMode} />
        <div className="flex gap-2"><button type="button" onClick={() => { given.current = false; setMode("seam"); setSeam(NONE); }} className="h-9 rounded-md border border-line px-3 text-[13px] hover:border-accent">Xóa seam</button><button type="button" onClick={() => { given.current = true; setMode("seam"); setSeam(cross); }} className="h-9 rounded-md border border-line px-3 text-[13px] hover:border-accent">Xem một đáp án</button></div>
        <details className="w-full text-sm"><summary className="cursor-pointer text-muted">Chọn cạnh bằng nút</summary><div className="mt-2 flex flex-wrap gap-1.5">{EF.map((f, e) => <button key={e} type="button" aria-pressed={seam[e]} onClick={() => flip(e)} className={`h-9 rounded-md border px-2.5 text-[13px] ${seam[e] ? "border-accent bg-accent-soft font-semibold" : "border-line"}`}>{FNAME[f[0]]} / {FNAME[f[1]]}</button>)}</div></details>
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <Tasks title="Thử làm hai việc này" items={[{ t: "Cắt seam sao cho cả hộp trải phẳng, không còn phần xám", done: won[0] }, { t: "Làm lại với ít đường cắt nhất, để cả hộp là một đảo", done: won[1] }]} />
      <Foot>Đây là mô phỏng khái niệm, không phải UV Editor của Cinema 4D.</Foot>
    </figure>
  );
}
