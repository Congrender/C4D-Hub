/** Khối hộp chia ô, vẽ kiểu trục đo. Mỗi ô có thể đùn ra, thu nhỏ và đổi màu. Dùng cho các bài Capsule và node. */
export type Side = "top" | "left" | "right"; export interface Cell { h: number; inset: number; sel?: boolean; hide?: boolean }
type P3 = [number, number, number]; const C = Math.cos(Math.PI / 6), S = 0.5;
export const proj = (x: number, y: number, z: number, k: number, ox: number, oy: number): [number, number] => [ox + (x - z) * C * k, oy + (x + z) * S * k - y * k];
const TONE = { top: 76, left: 58, right: 44 };
export function box(g: CanvasRenderingContext2D, n: [number, number, number], u: number, ox: number, oy: number, cell: (s: Side, i: number, j: number) => Cell, wire = true) {
  const [X, Y, Z] = n, quad = (pts: P3[], light: number, sel?: boolean, line = wire) => { g.beginPath(); pts.forEach((p) => g.lineTo(...proj(...p, u, ox, oy))); g.closePath(); g.fillStyle = sel ? `hsl(28 90% ${light}%)` : `hsl(216 34% ${light}%)`; g.fill(); g.strokeStyle = line ? "rgba(10,14,22,.75)" : g.fillStyle as string; g.lineWidth = 1; g.stroke(); };
  // mặt trái nhìn theo +z, mặt phải nhìn theo +x, mặt trên theo +y
  const place = (s: Side, a: number, b: number, d: number): P3 => (s === "top" ? [a, Y + d, b] : s === "left" ? [a, b, Z + d] : [X + d, b, a]);
  const one = (s: Side, i: number, j: number) => { const c = cell(s, i, j); if (c.hide) { quad([place(s, i, j, 0), place(s, i + 1, j, 0), place(s, i + 1, j + 1, 0), place(s, i, j + 1, 0)], 16); return; } const k = c.inset / 2, a0 = i + k, a1 = i + 1 - k, b0 = j + k, b1 = j + 1 - k; quad([place(s, i, j, 0), place(s, i + 1, j, 0), place(s, i + 1, j + 1, 0), place(s, i, j + 1, 0)], TONE[s]); if (!c.h && !c.inset && !c.sel) return; const h = c.h, q = (p: [number, number], r: [number, number], t: number) => quad([place(s, p[0], p[1], 0), place(s, r[0], r[1], 0), place(s, r[0], r[1], h), place(s, p[0], p[1], h)], t, c.sel, wire);
    if (h > 0) { if (s === "top") { q([a0, b1], [a1, b1], TONE.left); q([a1, b0], [a1, b1], TONE.right); } else if (s === "left") { q([a1, b0], [a1, b1], TONE.right); q([a0, b1], [a1, b1], TONE.top); } else { q([a1, b0], [a1, b1], TONE.left); q([a0, b1], [a1, b1], TONE.top); } }
    if (h < 0) quad([place(s, a0, b0, 0), place(s, a1, b0, 0), place(s, a1, b1, 0), place(s, a0, b1, 0)], TONE[s] * 0.45); else quad([place(s, a0, b0, h), place(s, a1, b0, h), place(s, a1, b1, h), place(s, a0, b1, h)], TONE[s] + 4, c.sel); };
  for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) one("left", i, j); for (let j = 0; j < Y; j++) for (let i = 0; i < Z; i++) one("right", i, j); for (let j = 0; j < Z; j++) for (let i = 0; i < X; i++) one("top", i, j);
}
