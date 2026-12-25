/** Người que đi bộ, dùng cho bài Bước đi và bài ghép Motion Clip. p là pha 0 đến 1 của một chu kỳ hai bước. */
export interface Gait { stride: number; lift: number; bob: number; lean: number; arm: number }
export interface Pose { hip: [number, number]; chest: [number, number]; head: [number, number]; legs: [number, number][][]; arms: [number, number][][]; plant: number }
const ik = (a: [number, number], b: [number, number], l1: number, l2: number, k: number): [number, number][] => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(l1 + l2 - 0.3, Math.hypot(dx, dy) || 1), t = Math.atan2(dy, dx) + k * Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), m: [number, number] = [a[0] + Math.cos(t) * l1, a[1] + Math.sin(t) * l1]; return [a, m, [a[0] + (dx / Math.hypot(dx, dy)) * d, a[1] + (dy / Math.hypot(dx, dy)) * d]]; };
export function pose(p: number, g: Gait, wave = 0, still = 0): Pose {
  const foot = (q: number): [number, number] => { q = ((q % 1) + 1) % 1; const s = g.stride * (1 - still); return q < 0.5 ? [s / 2 - q * 2 * s, 0] : [-s / 2 + (q - 0.5) * 2 * s, -Math.sin((q - 0.5) * 2 * Math.PI) * g.lift * (1 - still)]; };
  const w = p * Math.PI * 4, hy = -98 + g.bob * (0.5 + 0.5 * Math.cos(w - 0.7)) * (1 - still), hip: [number, number] = [0, hy], le = (g.lean * Math.PI) / 180, chest: [number, number] = [Math.sin(le) * 62, hy - Math.cos(le) * 62], head: [number, number] = [chest[0] + Math.sin(le) * 26, chest[1] - 28];
  const sw = Math.cos(p * Math.PI * 2) * g.arm * (1 - still), arm = (a: number): [number, number][] => { const r = (a * Math.PI) / 180, e: [number, number] = [chest[0] + Math.sin(r) * 32, chest[1] + 4 + Math.cos(r) * 32], r2 = r + 0.35 + Math.max(0, a) * 0.01; return [[chest[0], chest[1] + 4], e, [e[0] + Math.sin(r2) * 30, e[1] + Math.cos(r2) * 30]]; };
  const R = arm(sw), up: [number, number][] = [[chest[0], chest[1] + 4], [chest[0] + 26, chest[1] - 14], [chest[0] + 30 + Math.sin(p * 30) * 12, chest[1] - 44]]; const mix = R.map((q, i) => [q[0] + (up[i][0] - q[0]) * wave, q[1] + (up[i][1] - q[1]) * wave] as [number, number]);
  return { hip, chest, head, legs: [ik(hip, foot(p), 51, 51, -1), ik(hip, foot(p + 0.5), 51, 51, -1)], arms: [arm(-sw), mix], plant: p % 1 < 0.5 ? 0 : 1 };
}
export function paint(g: CanvasRenderingContext2D, P: Pose, x: number, y: number, k = 1, a = 1) {
  const L = (pts: [number, number][], w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); pts.forEach((q) => g.lineTo(x + q[0] * k, y + q[1] * k)); g.stroke(); }; g.globalAlpha = a;
  const f = (l: [number, number][], c: string) => { L(l, 13, c); L([l[2], [l[2][0] + 14, l[2][1] + 1]], 9, c); };
  L(P.arms[0], 9, "#a3673f"); f(P.legs[1], "#4a6fb5"); L([P.hip, P.chest], 28, "#ffc861"); f(P.legs[0], "#6ea0ff"); g.fillStyle = "#e0a878"; g.beginPath(); g.arc(x + P.head[0] * k, y + P.head[1] * k, 19 * k, 0, 7); g.fill(); L(P.arms[1], 10, "#d9925f"); g.globalAlpha = 1;
}
