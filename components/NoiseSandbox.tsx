"use client";
import { useEffect, useRef, useState } from "react";
import { Tracer } from "@/lib/tinytracer";
import { Seg } from "./sandbox-ui";

/** Render thật một căn phòng nhỏ ngay trong trình duyệt để thấy quan hệ giữa số mẫu và nhiễu. */
const W = 200, H = 180;
const SPP = [["2", "2"], ["4", "4"], ["16", "16"], ["64", "64"]] as const;
const LIGHT = [["0.09", "Nhỏ"], ["0.28", "Vừa"], ["0.6", "Lớn"]] as const;
const DIR = [["1", "Bật"], ["0", "Tắt"]] as const;
const f2 = (n: number) => (Number.isFinite(n) ? n.toLocaleString("vi-VN", { maximumFractionDigits: 3, minimumFractionDigits: 3 }) : "…");
export default function NoiseSandbox() {
  const a = useRef<HTMLCanvasElement>(null), b = useRef<HTMLCanvasElement>(null);
  const [spp, setSpp] = useState("4"), [light, setLight] = useState("0.28"), [dir, setDir] = useState("1");
  const [st, setSt] = useState({ na: NaN, nb: NaN, ta: 0, tb: 0, done: false });
  useEffect(() => {
    const n = +spp, o = { light: +light, direct: dir === "1" }; let id = 0, dead = false;
    const run = [{ c: a.current!, t: new Tracer(W, H, o, 1), n }, { c: b.current!, t: new Tracer(W, H, o, 2), n: n * 4 }].map((x) => ({ ...x, g: x.c.getContext("2d")!, img: new ImageData(W, H), ms: 0 }));
    setSt({ na: NaN, nb: NaN, ta: 0, tb: 0, done: false });
    const show = () => { for (const r of run) if (r.t.n) { r.t.paint(r.img); r.g.putImageData(r.img, 0, 0); } };
    const step = () => {
      if (dead) return; const t0 = performance.now();
      do { const r = run.find((x) => x.t.n < x.n); if (!r) break; const s = performance.now(); r.t.pass(); r.ms += performance.now() - s; } while (performance.now() - t0 < 24);
      show(); const done = run.every((x) => x.t.n >= x.n);
      if (done) setSt({ na: run[0].t.noise(), nb: run[1].t.noise(), ta: run[0].ms, tb: run[1].ms, done }); else id = requestAnimationFrame(step);
    };
    // Chỉ render khi khung đã hiện trên màn hình, để không tốn máy lúc mới mở bài.
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); id = requestAnimationFrame(step); } }); io.observe(a.current!);
    return () => { dead = true; io.disconnect(); cancelAnimationFrame(id); };
  }, [spp, light, dir]);
  const ratio = st.na / st.nb;
  const pane = (r: React.RefObject<HTMLCanvasElement | null>, n: number, noise: number, ms: number) => (
    <div className="min-w-0"><canvas ref={r} width={W} height={H} role="img" aria-label={`Căn phòng render với ${n} mẫu mỗi pixel`} className="block w-full bg-black [image-rendering:pixelated]" style={{ aspectRatio: `${W}/${H}` }} />
      <div className="px-3 py-2"><p className="!m-0 font-semibold">{n} mẫu mỗi pixel</p><p className="!m-0 text-[13px] leading-5 text-muted">Nhiễu đo được <span className="font-mono text-ink">{f2(noise)}</span></p><p className="!m-0 text-[13px] leading-5 text-muted">Thời gian <span className="font-mono text-ink">{ms ? `${(ms / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 2, minimumFractionDigits: 2 })} giây` : "…"}</span></p></div></div>
  );
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid grid-cols-2 gap-px bg-line [&>div]:bg-raised">{pane(a, +spp, st.na, st.ta)}{pane(b, +spp * 4, st.nb, st.tb)}</div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{st.done && Number.isFinite(ratio) ? <>Bên phải dùng <b>gấp 4 lần</b> số mẫu, nhiễu giảm khoảng <b>{ratio.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} lần</b>. Theo lý thuyết là 2 lần; nhiễu ngẫu nhiên nên mỗi lần đo lệch một chút.</> : "Đang render…"}</p>
      <div className="grid gap-4 border-t border-line p-4 sm:grid-cols-3">
        <Seg label="Số mẫu bên trái" opts={SPP} value={spp} onChange={setSpp} />
        <Seg label="Kích thước đèn" opts={LIGHT} value={light} onChange={setLight} />
        <Seg label="Ngắm thẳng vào đèn" opts={DIR} value={dir} onChange={setDir} />
      </div>
      <figcaption className="border-t border-line px-4 py-2 text-[13px] leading-5 text-muted">Hai ảnh do trình duyệt của bạn tính thật, bằng một chương trình dò tia nhỏ. Không phải Redshift hay Octane, nhưng nhiễu sinh ra theo cùng nguyên lý.</figcaption>
    </figure>
  );
}
