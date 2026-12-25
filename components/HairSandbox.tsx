"use client";
import { useMemo, useState } from "react";
import { nf } from "@/lib/app";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, rnd, useWon } from "./mini";
/** Tóc trên một khối tròn: Guide định dáng, Hair Material thêm rối, bết, xoăn. */
const W = 480, H = 330, CX = 240, CY = 185, R = 92, N = 14;
export default function HairSandbox() {
  const [show, setShow] = useState("hair"), [n, setN] = useState(900), [len, setLen] = useState(70), [friz, setFriz] = useState(0), [clump, setClump] = useState(0), [curl, setCurl] = useState(0), [thick, setThick] = useState("tip");
  const roots = useMemo(() => { const q = rnd(23); return Array.from({ length: 2600 }, (_, i) => { const a = -Math.PI * 1.13 + q() * Math.PI * 1.26, k = Math.sqrt(q()); return { a, k, s: q(), t: q(), u: q(), g: i }; }).sort((x, y) => x.k - y.k); }, []);
  const tufts = useMemo(() => { const q = rnd(5); return Array.from({ length: 64 }, () => [-Math.PI * 1.13 + q() * Math.PI * 1.26, Math.sqrt(q())]); }, []);
  const strand = (a: number, k: number, s: number, t: number, u: number, raw: boolean) => {
    const x0 = CX + Math.cos(a) * R * k, y0 = CY + Math.sin(a) * R * k * 0.98, L = len * (raw ? 1 : 0.8 + s * 0.35), out: [number, number][] = [[x0, y0]]; let dx = Math.cos(a) * (0.35 + k * 0.65), dy = Math.sin(a) * (0.35 + k * 0.65) - 0.25, x = x0, y = y0, ph = t * 6.28;
    for (let i = 1; i <= N; i++) { const f = i / N; dy += 0.012 * (len / 25); const m = Math.hypot(dx, dy) || 1; x += (dx / m) * (L / N); y += (dy / m) * (L / N); let px = x, py = y; if (!raw) { const c = curl * 0.12 * Math.min(1, f * 2.5), z = friz * 0.16 * f; px += Math.cos(ph + f * (3 + curl * 0.11)) * c + Math.sin(i * 7.3 + u * 50) * z; py += Math.sin(ph + f * (3 + curl * 0.11)) * c + Math.cos(i * 5.1 + s * 60) * z; } out.push([px, py]); }
    return out;
  };
  const [won, clear] = useWon([len <= 35 && n >= 1500 && friz >= 10 && friz <= 50 && clump <= 30, clump >= 70 && friz <= 15 && len >= 60, curl >= 60 && len >= 80]);
  const draw = (g: CanvasRenderingContext2D) => {
    const bg = g.createRadialGradient(CX - 30, CY - 40, 10, CX, CY, R); bg.addColorStop(0, "#c98a66"); bg.addColorStop(1, "#7d4f37"); g.fillStyle = bg; g.beginPath(); g.arc(CX, CY, R, 0, 7); g.fill();
    if (show !== "guide") for (let r = 0; r < n; r++) { const h = roots[r * Math.floor(2600 / n)] ?? roots[r], p = strand(h.a, h.k, h.s, h.t, h.u, false); if (clump) { let bd = 9, bt = tufts[0]; for (const t of tufts) { const d = Math.hypot(Math.cos(t[0]) * t[1] - Math.cos(h.a) * h.k, Math.sin(t[0]) * t[1] - Math.sin(h.a) * h.k); if (d < bd) { bd = d; bt = t; } } const c = strand(bt[0], bt[1], 0.5, 0.3, 0.2, false); for (let i = 1; i <= N; i++) { const w = (clump / 100) * Math.pow(i / N, 0.7) * 0.95; p[i][0] += (c[i][0] - p[i][0]) * w; p[i][1] += (c[i][1] - p[i][1]) * w; } }
      const li = 20 + h.s * 14 + Math.max(0, Math.min(14, 7 + (CX - p[0][0]) * 0.09)) + h.k * 6; for (const [from, to, w] of thick === "tip" ? [[0, 5, 1.5], [5, 10, 1], [10, N, 0.5]] : [[0, N, 1.3]]) { g.strokeStyle = `hsl(${24 + h.t * 8} 48% ${li + from}%)`; g.lineWidth = w; g.beginPath(); for (let i = from; i <= to; i++) g.lineTo(p[i][0], p[i][1]); g.stroke(); } }
    if (show !== "hair") for (let i = 0; i < 26; i++) { const a = -Math.PI * 1.1 + (i % 13) * ((Math.PI * 1.2) / 12), p = strand(a, i < 13 ? 1 : 0.6, 0.5, 0, 0, true); g.strokeStyle = "#7fd1ae"; g.lineWidth = 2; g.beginPath(); p.forEach((q) => g.lineTo(q[0], q[1])); g.stroke(); g.fillStyle = "#7fd1ae"; g.beginPath(); g.arc(p[0][0], p[0][1], 3, 0, 7); g.fill(); }
  };
  return <Mini view={<Pad w={W} h={H} label="Tóc mọc trên một khối tròn" draw={draw} deps={[show, n, len, friz, clump, curl, thick]} />}
    side={<><Seg label="Hiện" opts={[["guide", "Guide"], ["hair", "Tóc"], ["both", "Cả hai"]]} value={show} onChange={setShow} /><Range id="hr-n" label="Count" hint="số sợi" value={n} min={100} max={2600} step={100} onChange={setN} /><Range id="hr-l" label="Length" hint="độ dài" value={len} min={15} max={130} step={5} onChange={setLen} /><Range id="hr-f" label="Frizz" hint="rối" value={friz} min={0} max={100} step={5} unit="%" onChange={setFriz} /><Range id="hr-c" label="Clump" hint="bết thành lọn" value={clump} min={0} max={100} step={5} unit="%" onChange={setClump} /><Range id="hr-u" label="Curl" hint="xoăn" value={curl} min={0} max={100} step={5} unit="%" onChange={setCurl} /><Seg label="Thickness" opts={[["tip", "Nhọn về ngọn"], ["even", "Đều"]]} value={thick} onChange={setThick} /></>}
    status={`${show === "guide" ? "26 Guide" : `26 Guide điều khiển ${nf(n)} sợi tóc`}. Chỉ Guide mới chải và mô phỏng, nên cảnh vẫn nhẹ.`}
    tasks={[{ t: "Lông thú: ngắn, dày, hơi rối", done: won[0] }, { t: "Tóc ướt: dài, bết thành lọn, không rối", done: won[1] }, { t: "Tóc xoăn dài", done: won[2] }]}
    onReset={() => { setShow("hair"); setN(900); setLen(70); setFriz(0); setClump(0); setCurl(0); setThick("tip"); clear(); }} foot="Hình vẽ minh họa, không phải tóc của Cinema 4D." />;
}
