"use client";
import { useState } from "react";
import { fbm, pixels, vnoise } from "@/lib/paint";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, rnd, useWon } from "./mini";
/** Sàn gỗ theo kích thước thật: cỡ texture, lệch vân từng thanh, độ nhám. */
const W = 480, H = 330;
export default function ArchMatSandbox() {
  const [tile, setTile] = useState(700), [vary, setVary] = useState(0), [rough, setRough] = useState(0), [bump, setBump] = useState(0), [dir, setDir] = useState("x");
  const pw = tile / 14, okS = pw >= 10 && pw <= 22, [won, clear] = useWon([okS, okS && vary >= 35 && vary <= 80, okS && rough >= 25 && rough <= 60 && bump >= 10 && bump <= 50]);
  const R = Array.from({ length: 512 }, (() => { const r = rnd(11); return () => r(); })());
  const draw = (g: CanvasRenderingContext2D) => {
    // sàn rộng 400 cm, nhìn hơi chếch: dòng y xa thì co lại
    pixels(g, 0, 0, W, H, 2, (px, py) => { if (py < 66) { const s = 0.72 + 0.2 * (px / W), t = vnoise(px / 5, py / 5, 4) * 6; return [205 * s + t, 198 * s + t, 188 * s + t]; } const z = 1 / ((py + 30) / 140), X = (px - 240) * z * 0.92, Y = z * 235; const a = dir === "x" ? Y : X, b = dir === "x" ? X : Y; const row = Math.floor(a / pw), v = a / pw - row, len = pw * 9, off = R[(row * 7 + 400) & 511] * len, col = Math.floor((b + off) / len), u = (b + off) / len - col, id = ((row * 31 + col * 17) & 511), k = vary / 100, sh = R[id], so = sh * 900 * k, gr = fbm((b + so) / (pw * 2.2), (a + so * 3) / (pw * 0.16), 5), kn = fbm((b + so) / (pw * 1.3), (a + so) / (pw * 0.5), 8);
      let l = 0.62 + (gr - 0.5) * 0.36 + (kn - 0.5) * 0.16 + (sh - 0.5) * 0.34 * k; const px2 = z * 0.9, seam = Math.min(v, 1 - v) * pw, end = Math.min(u, 1 - u) * len; if (seam < Math.max(0.35, px2 * 0.7) || end < Math.max(0.35, px2 * 0.6)) l *= 0.62; l += (gr - 0.5) * (bump / 100) * 0.5; const wx = px - 330 + (py - 66) * 0.12, rr = rough / 100, blur = 10 + rr * 120, spec = (1 - rr * 0.82) * 0.75 * Math.exp(-((wx / (30 + blur)) ** 2)) * Math.exp(-(((py - 66) / (150 + rr * 130)) ** 2)) * (1 - (bump / 100) * gr * 0.9), c = [214 * l, 158 * l, 104 * l]; return [c[0] + spec * 215, c[1] + spec * 222, c[2] + spec * 232]; });
    g.fillStyle = "#eef4ff"; g.fillRect(292, 4, 76, 58); g.fillStyle = "#8d97ad"; g.fillRect(328, 4, 3, 58);
    const f = (x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s * 0.62); g.fillStyle = "rgba(20,14,10,.45)"; g.beginPath(); g.ellipse(4, 6, 13, 35, 0.12, 0, 7); g.fill(); g.fillStyle = "#2f3a52"; g.beginPath(); g.ellipse(0, 0, 12, 34, 0.12, 0, 7); g.fill(); g.fillStyle = "#e9edf5"; g.beginPath(); g.ellipse(0, -2, 8, 24, 0.12, 0, 7); g.fill(); g.restore(); }; f(120, 256, 0.95); f(152, 262, 0.95); g.font = "600 13px system-ui, sans-serif"; g.fillStyle = "rgba(14,17,23,.75)"; g.beginPath(); g.roundRect(80, 296, 124, 22, 6); g.fill(); g.fillStyle = "#fff"; g.fillText("Giày dài 27 cm", 92, 312);
  };
  return <Mini view={<Pad w={W} h={H} label="Sàn gỗ và một đôi giày để so cỡ" draw={draw} deps={[tile, vary, rough, bump, dir]} />}
    side={<><Range id="am-t" label="Một ô texture phủ" value={tile} min={60} max={900} step={20} unit=" cm" onChange={setTile} /><Range id="am-v" label="Lệch vân từng thanh" value={vary} min={0} max={100} step={5} unit="%" onChange={setVary} /><Range id="am-r" label="Roughness" value={rough} min={0} max={100} step={5} unit="%" onChange={setRough} /><Range id="am-b" label="Bump vân gỗ" value={bump} min={0} max={100} step={5} unit="%" onChange={setBump} /><Seg label="Hướng lát" opts={[["x", "Ngang phòng"], ["y", "Dọc phòng"]]} value={dir} onChange={setDir} /></>}
    status={`Mỗi thanh rộng ${pw.toFixed(0)} cm. ${pw > 22 ? "Thanh gỗ to hơn cả bàn chân, căn phòng thành nhà búp bê." : pw < 10 ? "Thanh gỗ nhỏ như que kem, căn phòng thành nhà thi đấu." : vary < 35 ? "Đúng cỡ. Nhưng thanh nào cũng giống nhau." : vary > 80 ? "Thanh nào cũng khác hẳn nhau, sàn rối mắt." : rough < 25 ? "Đẹp rồi, còn bóng như kính. Tăng roughness." : rough > 60 ? "Hơi khô. Sàn gỗ có sơn phủ thường còn bóng nhẹ." : bump < 10 ? "Thêm chút bump để vân gỗ bắt sáng." : "Sàn gỗ đáng tin."}`}
    tasks={[{ t: "Thanh gỗ đúng cỡ thật, so với đôi giày", done: won[0] }, { t: "Các thanh khác nhau vừa đủ", done: won[1] }, { t: "Bóng nhẹ và vân gỗ bắt sáng", done: won[2] }]}
    onReset={() => { setTile(700); setVary(0); setRough(0); setBump(0); setDir("x"); clear(); }} foot="Giả sử một ô texture chứa 14 thanh gỗ." />;
}
