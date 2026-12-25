"use client";
import { useMemo, useState } from "react";
import { nf } from "@/lib/app";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, rnd, useWon } from "./mini";
/** Rải cây trên địa hình nhìn từ trên xuống: lọc theo độ cao, độ dốc, chừa đường, gom cụm. */
const W = 480, H = 320;
const bump = (x: number, y: number, cx: number, cy: number, r: number) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r));
const hgt = (x: number, y: number) => 0.92 * bump(x, y, 330, 105, 85) + 0.55 * bump(x, y, 110, 95, 95) + 0.35 * bump(x, y, 210, 290, 110) + 0.05 * Math.sin(x * 0.05) * Math.cos(y * 0.06) + 0.05;
const slope = (x: number, y: number) => (Math.atan(Math.hypot(hgt(x + 2, y) - hgt(x - 2, y), hgt(x, y + 2) - hgt(x, y - 2)) * 34) * 180) / Math.PI;
const road = (x: number) => 205 + Math.sin(x * 0.018) * 42;
const noise = (x: number, y: number) => Math.sin(x * 0.043 + 1.3) * Math.sin(y * 0.051 + 0.4) + 0.5 * Math.sin(x * 0.09 + y * 0.04) * Math.cos(y * 0.1 - 1);
let base: HTMLCanvasElement | null = null;
const ground = () => { if (base) return base; base = document.createElement("canvas"); base.width = W; base.height = H; const g = base.getContext("2d")!, im = g.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const h = hgt(x, y), s = slope(x, y), l = 0.75 + (hgt(x - 2, y - 2) - hgt(x + 2, y + 2)) * 5, k = (y * W + x) * 4, c = Math.abs(y - road(x)) < 9 ? [176, 156, 126] : h > 0.72 ? [226, 230, 236] : s > 38 ? [128, 118, 108] : [104 + h * 40, 128 + h * 12, 78]; for (let i = 0; i < 3; i++) im.data[k + i] = c[i] * Math.max(0.35, Math.min(1.25, l)); im.data[k + 3] = 255; } g.putImageData(im, 0, 0); return base; };
export default function ScatterSandbox() {
  const [n, setN] = useState(500), [alt, setAlt] = useState(100), [sl, setSl] = useState(90), [clr, setClr] = useState("no"), [clu, setClu] = useState("no"), [vary, setVary] = useState(0), [seed, setSeed] = useState(1);
  const pts = useMemo(() => { const q = rnd(seed * 17 + 3); return Array.from({ length: 1500 }, () => { const x = q() * W, y = q() * H; return { x, y, r: q(), h: hgt(x, y), s: slope(x, y), d: Math.abs(y - road(x)), c: noise(x, y) }; }); }, [seed]);
  const on = pts.slice(0, n).filter((p) => p.h * 100 <= alt && p.s <= sl && (clr === "no" || p.d > 17) && (clu === "no" || p.c > 0.15));
  const [won, clear] = useWon([on.length > 80 && !on.some((p) => p.h > 0.72 || p.s > 40), on.length > 80 && !on.some((p) => p.d < 9), clu === "yes" && vary >= 40]);
  const draw = (g: CanvasRenderingContext2D) => { g.drawImage(ground(), 0, 0); for (const p of [...on].sort((a, b) => a.y - b.y)) { const r = 5.2 * (1 + (p.r - 0.5) * 2 * (vary / 100) * 0.85); g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.ellipse(p.x + r * 0.7, p.y + r * 0.6, r, r * 0.75, 0.6, 0, 7); g.fill(); g.fillStyle = `hsl(${118 + p.r * 24} 42% ${20 + p.r * 9}%)`; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); g.fillStyle = `hsl(${112 + p.r * 24} 42% ${33 + p.r * 9}%)`; g.beginPath(); g.arc(p.x - r * 0.25, p.y - r * 0.28, r * 0.6, 0, 7); g.fill(); } };
  return <Mini view={<Pad w={W} h={H} label="Địa hình nhìn từ trên, có núi tuyết, vách đá, con đường và cây" draw={draw} deps={[on.length, n, alt, sl, clr, clu, vary, seed]} />}
    side={<><Range id="sc-n" label="Max Count" hint="số cây tối đa" value={n} min={100} max={1500} step={50} onChange={setN} /><Range id="sc-a" label="Altitude To" hint="độ cao tối đa" value={alt} min={20} max={100} step={2} unit="%" onChange={setAlt} /><Range id="sc-l" label="Slope" hint="độ dốc tối đa" value={sl} min={10} max={90} step={2} unit="°" onChange={setSl} /><Range id="sc-v" label="Biến thiên cỡ" hint="cây to cây nhỏ" value={vary} min={0} max={100} step={10} unit="%" onChange={setVary} /><Seg label="Proximity: chừa con đường" opts={[["no", "Không"], ["yes", "Có"]]} value={clr} onChange={setClr} /><Seg label="Cluster: gom thành cụm" opts={[["no", "Tắt"], ["yes", "Bật"]]} value={clu} onChange={setClu} /></>}
    status={`${nf(on.length)} cây còn lại sau khi lọc ${nf(n)} vị trí.`}
    tasks={[{ t: "Không cây nào mọc trên tuyết hoặc vách đá xám", done: won[0] }, { t: "Con đường trống cây", done: won[1] }, { t: "Rừng thành cụm, cây to nhỏ khác nhau", done: won[2] }]}
    onReset={() => { setN(500); setAlt(100); setSl(90); setClr("no"); setClu("no"); setVary(0); setSeed((s) => s + 1); clear(); }} foot="Bấm Đặt lại để có một lượt rải khác, giống đổi Seed." />;
}
