/** Trải một chiếc hộp theo seam. 8 đỉnh, 12 cạnh, 6 mặt; mặt nào cũng khai báo ngược chiều kim đồng hồ khi nhìn từ ngoài. */
export type P2 = [number, number];
export const DIM = [1.4, 1, 0.8];
export const VTX = Array.from({ length: 8 }, (_, i) => [(i & 1 ? 0.5 : -0.5) * DIM[0], (i & 2 ? 0.5 : -0.5) * DIM[1], (i & 4 ? 0.5 : -0.5) * DIM[2]] as [number, number, number]);
export const FACES = [[4, 5, 7, 6], [5, 1, 3, 7], [1, 0, 2, 3], [0, 4, 6, 2], [6, 7, 3, 2], [0, 1, 5, 4]];
export const FNAME = ["Trước", "Phải", "Sau", "Trái", "Trên", "Dưới"];
export const EDGES = Array.from({ length: 8 }, (_, a) => [1, 2, 4].filter((b) => !(a & b)).map((b) => [a, a | b] as P2)).flat();
export const EF = EDGES.map(([a, b]) => FACES.flatMap((f, i) => (f.includes(a) && f.includes(b) ? [i] : [])));
const len = (a: number, b: number) => Math.hypot(...VTX[a].map((x, k) => x - VTX[b][k]));
const local = (f: number): P2[] => { const [a, b, , d] = FACES[f], w = len(a, b), h = len(a, d); return [[0, 0], [w, 0], [w, h], [0, h]]; };
export type Island = { faces: number[]; uv: Record<number, P2[]>; need: number; w: number; h: number };
export function islands(seam: boolean[]): Island[] {
  const seen = new Set<number>(), out: Island[] = [];
  for (let s = 0; s < 6; s++) { if (seen.has(s)) continue; seen.add(s); const uv: Record<number, P2[]> = { [s]: local(s) }, q = [s]; let used = 0;
    while (q.length) { const f = q.shift()!; EF.forEach((ef, e) => { if (seam[e] || !ef.includes(f)) return; const g = ef[0] === f ? ef[1] : ef[0]; if (seen.has(g)) return; seen.add(g); used++;
      const [va, vb] = EDGES[e], A = uv[f][FACES[f].indexOf(va)], B = uv[f][FACES[f].indexOf(vb)], L = local(g), a = L[FACES[g].indexOf(va)], b = L[FACES[g].indexOf(vb)];
      const dx = b[0] - a[0], dy = b[1] - a[1], n = dx * dx + dy * dy, ex = B[0] - A[0], ey = B[1] - A[1], c = (ex * dx + ey * dy) / n, r = (ey * dx - ex * dy) / n;
      uv[g] = L.map(([x, y]) => [A[0] + c * (x - a[0]) - r * (y - a[1]), A[1] + r * (x - a[0]) + c * (y - a[1])]); q.push(g); }); }
    const faces = Object.keys(uv).map(Number), inner = EF.filter((ef, e) => !seam[e] && faces.includes(ef[0]) && faces.includes(ef[1])).length, all = Object.values(uv).flat(), x0 = Math.min(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1]));
    for (const f of faces) uv[f] = uv[f].map(([x, y]) => [x - x0, y - y0]); out.push({ faces, uv, need: inner - used, w: Math.max(...all.map((p) => p[0])) - x0, h: Math.max(...all.map((p) => p[1])) - y0 }); }
  return out;
}
/** Xếp các đảo vào ô 0–1, giữ cùng một tỉ lệ. */
export function pack(isl: Island[]): Record<number, P2[]> {
  const g = 0.08, s = [...isl].sort((a, b) => b.h - a.h); let best: { k: number; at: P2[] } | null = null;
  for (let W = Math.max(...s.map((i) => i.w)); W < 9; W += 0.1) { let x = 0, y = 0, row = 0; const at: P2[] = []; for (const i of s) { if (x && x + i.w > W + 1e-6) { x = 0; y += row + g; row = 0; } at.push([x, y]); x += i.w + g; row = Math.max(row, i.h); } const k = Math.max(W, y + row); if (!best || k < best.k - 1e-9) best = { k, at }; }
  const uv: Record<number, P2[]> = {}, k = 0.94 / best!.k; s.forEach((i, n) => { for (const f of i.faces) uv[f] = i.uv[f].map(([x, y]) => [0.03 + (x + best!.at[n][0]) * k, 0.03 + (y + best!.at[n][1]) * k]); }); return uv;
}
export const frontal = () => Object.fromEntries(FACES.map((f, i) => [i, f.map((v) => [0.5 + (VTX[v][0] / DIM[0]) * 0.94, 0.5 + (VTX[v][1] / DIM[0]) * 0.94] as P2)])) as Record<number, P2[]>;
export const cubic = () => Object.fromEntries(FACES.map((_, i) => [i, local(i).map(([x, y]) => [0.03 + (x / 1.4) * 0.94, 0.03 + (y / 1.4) * 0.94] as P2)])) as Record<number, P2[]>;
