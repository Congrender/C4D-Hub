"use client";
import { useEffect, useRef, useState } from "react";
import { CircleCheck, RotateCcw } from "lucide-react";
import { makeStage, type Stage } from "@/lib/stage";
/** Tập điều hướng khung nhìn bằng đúng tổ hợp phím của Cinema 4D. */
type Act = "orbit" | "pan" | "zoom" | "frame";
const TASK: { id: Act; t: string; k: string }[] = [{ id: "orbit", t: "Xoay quanh vật", k: "Alt + chuột trái, hoặc giữ 3 + chuột trái" }, { id: "pan", t: "Dời khung nhìn", k: "Alt + chuột giữa, hoặc giữ 1 + chuột trái" }, { id: "zoom", t: "Tiến lại gần, lùi ra xa", k: "Alt + chuột phải, giữ 2 + chuột trái, hoặc lăn chuột" }, { id: "frame", t: "Đưa vật đang chọn về giữa", k: "Phím S" }];
const POS: [number, number, number] = [420, 300, 620];
export default function NavSandbox() {
  const box = useRef<HTMLDivElement>(null), st = useRef<Stage | null>(null), keys = useRef(new Set<string>()), tgt = useRef<[number, number, number]>([0, 40, 0]);
  const [done, setDone] = useState<Act[]>([]), [now, setNow] = useState(""), [active, setActive] = useState(false), [fail, setFail] = useState(false);
  const mark = (a: Act) => setDone((d) => (d.includes(a) ? d : [...d, a]));
  const aim = () => { const s = st.current; if (!s) return; s.cam.lookAt(...tgt.current); s.render(); };
  const reset = () => { const s = st.current; if (!s) return; s.cam.position.set(...POS); tgt.current = [0, 40, 0]; aim(); };
  useEffect(() => {
    let dead = false; const el = box.current!;
    makeStage(el, { pos: POS, target: [0, 40, 0], orbit: false }).then((s) => {
      if (dead) return s.dispose(); st.current = s; const { T } = s; const add = (g: import("three").BufferGeometry, c: number, x: number, y: number, z: number, hot = false) => { const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.5 })); m.position.set(x, y, z); s.scene.add(m); if (hot) { const e = new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({ color: 0xffa040 })); e.position.copy(m.position); s.scene.add(e); } };
      add(new T.BoxGeometry(90, 90, 90), 0xffc861, 0, 45, 0, true); add(new T.SphereGeometry(48, 32, 20), 0x6f93d8, 170, 48, -60); add(new T.ConeGeometry(48, 110, 32), 0x7fb98a, -170, 55, -30); s.render();
    }).catch(() => setFail(true));
    const wheel = (e: WheelEvent) => { if (document.activeElement !== el) return; e.preventDefault(); zoom(e.deltaY * 0.0012); setNow("Lăn chuột: đổi khoảng cách"); mark("zoom"); };
    const zoom = (k: number) => { const s = st.current; if (!s) return; const t = tgt.current, c = s.cam.position, d = Math.hypot(c.x - t[0], c.y - t[1], c.z - t[2]), n = Math.max(120, Math.min(2600, d * Math.exp(k))) / d; c.set(t[0] + (c.x - t[0]) * n, t[1] + (c.y - t[1]) * n, t[2] + (c.z - t[2]) * n); aim(); };
    let mode: Act | null = null, lx = 0, ly = 0, sum = 0;
    const down = (e: PointerEvent) => { el.focus({ preventScroll: true }); const k = keys.current; mode = e.altKey ? (["orbit", "pan", "zoom"] as const)[e.button] ?? null : e.button === 0 ? (k.has("3") ? "orbit" : k.has("1") ? "pan" : k.has("2") ? "zoom" : e.pointerType === "touch" ? "orbit" : null) : null; if (!mode) { setNow("Giữ Alt, hoặc giữ phím 1, 2, 3 trong lúc kéo chuột."); return; } e.preventDefault(); lx = e.clientX; ly = e.clientY; sum = 0; el.setPointerCapture(e.pointerId); setNow({ orbit: "Đang xoay quanh vật", pan: "Đang dời khung nhìn", zoom: "Đang đổi khoảng cách", frame: "" }[mode]); };
    const mv = (e: PointerEvent) => { const s = st.current; if (!mode || !s) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; sum += Math.abs(dx) + Math.abs(dy); if (sum > 40) mark(mode); const c = s.cam.position, t = tgt.current;
      if (mode === "zoom") return zoom(-(dx - dy) * 0.005); const x = c.x - t[0], y = c.y - t[1], z = c.z - t[2], r = Math.hypot(x, y, z);
      if (mode === "orbit") { const a = Math.atan2(x, z) - dx * 0.008, b = Math.max(-0.2, Math.min(1.5, Math.asin(y / r) + dy * 0.008)); c.set(t[0] + r * Math.cos(b) * Math.sin(a), t[1] + r * Math.sin(b), t[2] + r * Math.cos(b) * Math.cos(a)); }
      else { const e = s.cam.matrixWorld.elements, k = r * 0.0012, mx = -dx * k, my = dy * k, v = [e[0] * mx + e[4] * my, e[1] * mx + e[5] * my, e[2] * mx + e[6] * my]; c.set(c.x + v[0], c.y + v[1], c.z + v[2]); tgt.current = [t[0] + v[0], t[1] + v[1], t[2] + v[2]]; } aim(); };
    const up = () => { mode = null; };
    const kd = (e: KeyboardEvent) => { keys.current.add(e.key); if (e.key === "Alt") e.preventDefault(); if (e.key.toLowerCase() === "s" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); const s = st.current; if (!s) return; const t = tgt.current, c = s.cam.position, d = Math.hypot(c.x - t[0], c.y - t[1], c.z - t[2]) || 1, u = [(c.x - t[0]) / d, (c.y - t[1]) / d, (c.z - t[2]) / d]; tgt.current = [0, 45, 0]; c.set(u[0] * 330, 45 + u[1] * 330, u[2] * 330); aim(); setNow("S: vật đang chọn về giữa khung nhìn"); mark("frame"); } };
    const ku = (e: KeyboardEvent) => { keys.current.delete(e.key); }, clr = () => { keys.current.clear(); setActive(false); }, foc = () => setActive(true), cm = (e: Event) => e.preventDefault();
    const L: [string, EventListener][] = [["pointerdown", down as EventListener], ["pointermove", mv as EventListener], ["pointerup", up], ["pointercancel", up], ["keydown", kd as EventListener], ["keyup", ku as EventListener], ["blur", clr], ["focus", foc], ["contextmenu", cm]]; L.forEach(([a, b]) => el.addEventListener(a, b)); el.addEventListener("wheel", wheel, { passive: false });
    return () => { dead = true; L.forEach(([a, b]) => el.removeEventListener(a, b)); el.removeEventListener("wheel", wheel); st.current?.dispose(); st.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative bg-[#12151c]"><div ref={box} tabIndex={0} role="application" aria-label="Khung nhìn tập điều hướng" className="h-[320px] w-full overflow-hidden outline-none focus:shadow-[inset_0_0_0_2px_#6ea0ff] sm:h-[380px]" />
        {fail ? <p className="absolute inset-0 !m-0 grid place-items-center p-6 text-center text-sm text-white/80">Trình duyệt này không mở được khung 3D.</p> : <p aria-live="polite" className="pointer-events-none absolute left-3 top-3 !m-0 rounded-md bg-black/60 px-3 py-1.5 text-[13px] text-white/90">{now || (active ? "Sẵn sàng. Làm bốn việc bên dưới." : "Bấm vào khung này để bắt đầu.")}</p>}</div>
      <ul className="!m-0 grid !list-none gap-px bg-line !p-0 sm:grid-cols-2">{TASK.map((x) => { const ok = done.includes(x.id); return <li key={x.id} className="!m-0 flex gap-3 bg-raised p-3"><CircleCheck size={20} aria-hidden className={`mt-0.5 shrink-0 ${ok ? "text-success" : "text-line-strong opacity-40"}`} /><span><b className="block font-semibold">{x.t}{ok && <span className="sr-only"> (đã làm)</span>}</b><span className="block text-[13px] leading-5 text-muted">{x.k}</span></span></li>; })}</ul>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 text-[13px] leading-5 text-muted"><span>Tổ hợp phím theo tài liệu Cinema 4D. Trên điện thoại, kéo một ngón để xoay.</span><button type="button" onClick={() => { reset(); setDone([]); setNow(""); }} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 hover:bg-hover hover:text-ink"><RotateCcw size={14} aria-hidden />Đặt lại</button></figcaption>
    </figure>
  );
}
