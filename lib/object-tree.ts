/** Mô hình cây đối tượng cho sandbox: generator tác động lên con, deformer tác động lên cha. */
export type Kind = "null" | "cube" | "spline" | "extrude" | "bend" | "twist";
export interface Node { id: string; kind: Kind; name: string; on: boolean; kids: Node[] }
export const DEF = (k: Kind) => k === "bend" || k === "twist";
export const clone = (t: Node[]): Node[] => t.map((n) => ({ ...n, kids: clone(n.kids) }));
export function find(t: Node[], id: string, parent: Node | null = null): { list: Node[]; i: number; parent: Node | null; node: Node } | null {
  for (let i = 0; i < t.length; i++) { if (t[i].id === id) return { list: t, i, parent, node: t[i] }; const r = find(t[i].kids, id, t[i]); if (r) return r; }
  return null;
}
const inside = (n: Node, id: string): boolean => n.id === id || n.kids.some((k) => inside(k, id));
/** Lý do không cho đặt, hoặc null nếu được */
export function why(node: Node, parent: Node | null): string | null {
  if (parent && inside(node, parent.id)) return "Không thể đặt một đối tượng vào bên trong chính nó.";
  if (parent?.kind === "extrude" && !DEF(node.kind) && node.kind !== "spline") return "Trong mô phỏng này, Extrude chỉ nhận spline hoặc deformer.";
  if (parent && DEF(parent.kind)) return "Trong mô phỏng này, deformer không chứa đối tượng khác.";
  return null;
}
/** Chuyển node tới vị trí i trong parent. Trả về cây mới hoặc lời giải thích. */
export function move(tree: Node[], id: string, parentId: string | null, index: number): Node[] | string {
  const t = clone(tree), f = find(t, id)!, p = parentId ? find(t, parentId)!.node : null, no = why(f.node, p); if (no) return no;
  const dest = p ? p.kids : t; f.list.splice(f.i, 1); if (dest === f.list && index > f.i) index--;
  dest.splice(Math.max(0, Math.min(index, dest.length)), 0, f.node); return t;
}
export function step(tree: Node[], id: string, dir: "up" | "down" | "in" | "out"): Node[] | string {
  const f = find(tree, id)!; const pid = f.parent?.id ?? null;
  if (dir === "up") return f.i > 0 ? move(tree, id, pid, f.i - 1) : "Đã ở trên cùng của nhóm này.";
  if (dir === "down") return f.i < f.list.length - 1 ? move(tree, id, pid, f.i + 2) : "Đã ở dưới cùng của nhóm này.";
  if (dir === "in") return f.i > 0 ? move(tree, id, f.list[f.i - 1].id, 1e9) : "Phải có một đối tượng nằm ngay phía trên để làm cha.";
  if (!f.parent) return "Đối tượng đã ở cấp ngoài cùng."; const g = find(tree, f.parent.id)!; return move(tree, id, g.parent?.id ?? null, g.i + 1);
}
/** Hình đã tính: điểm + tam giác, hoặc chỉ là đường (spline chưa có khối) */
export interface Shape { src: string; line: boolean; pts: Float32Array; idx: number[] }
export interface Params { seg: number; bend: number; twist: number }
function cube(seg: number): Shape {
  const w = 34, H = 110, pts: number[] = [], idx: number[] = [], n = 6;
  const face = (f: (u: number, v: number) => number[], nu: number, nv: number) => { const b = pts.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + nu + 1; idx.push(a, a + 1, c + 1, a, c + 1, c); } };
  const s = (t: number) => (t * 2 - 1) * w, y = (t: number) => (t * 2 - 1) * H, k = seg > 1 ? n : 1;
  face((u, v) => [s(u), y(v), w], k, seg); face((u, v) => [-s(u), y(v), -w], k, seg); face((u, v) => [w, y(v), -s(u)], k, seg); face((u, v) => [-w, y(v), s(u)], k, seg); face((u, v) => [s(u), H, -s(v)], k, k); face((u, v) => [s(u), -H, s(v)], k, k);
  for (let i = 0; i < pts.length; i += 3) pts[i] -= 120;
  return { src: "cube", line: false, pts: new Float32Array(pts), idx };
}
const DIV = 7, ARMS = 10;
function star(): Shape {
  const c: [number, number][] = Array.from({ length: ARMS }, (_, i) => { const a = Math.PI / 2 + (i / ARMS) * Math.PI * 2, r = i % 2 ? 46 : 105; return [Math.cos(a) * r, Math.sin(a) * r]; }), p: number[] = [];
  c.forEach(([x, y], i) => { const [X, Y] = c[(i + 1) % ARMS]; for (let k = 0; k < DIV; k++) p.push(120 + x + ((X - x) * k) / DIV, y + ((Y - y) * k) / DIV, 0); });
  return { src: "spline", line: true, pts: new Float32Array(p), idx: [] };
}
/** Đùn khép kín: các vòng dọc theo Z, hai nắp chia vòng đồng tâm để uốn được */
function extrude(s: Shape): Shape {
  const n = s.pts.length / 3, D = 5, R = 6, z = 34, p: number[] = [], idx: number[] = []; let cx = 0, cy = 0, cz = 0; for (let i = 0; i < n; i++) { cx += s.pts[i * 3] / n; cy += s.pts[i * 3 + 1] / n; cz += s.pts[i * 3 + 2] / n; }
  const quad = (a: number, b: number) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(a + i, a + j, b + j, a + i, b + j, b + i); } };
  for (let d = 0; d <= D; d++) for (let i = 0; i < n; i++) p.push(s.pts[i * 3], s.pts[i * 3 + 1], s.pts[i * 3 + 2] - z + (2 * z * d) / D);
  for (let d = 0; d < D; d++) quad(d * n, (d + 1) * n);
  for (const f of [1, -1]) { const b = p.length / 3; for (let r = 0; r <= R; r++) for (let i = 0; i < n; i++) { const t = 1 - r / R; p.push(cx + (s.pts[i * 3] - cx) * t, cy + (s.pts[i * 3 + 1] - cy) * t, cz + (s.pts[i * 3 + 2] - cz) * t + f * z); } for (let r = 0; r < R; r++) if (f > 0) quad(b + r * n, b + (r + 1) * n); else quad(b + (r + 1) * n, b + r * n); }
  return { src: "spline", line: false, pts: new Float32Array(p), idx };
}
/** Uốn/xoắn cả cụm quanh khung bao chung, như khi hộp deformer vừa khít với cha */
function deform(sh: Shape[], k: Kind, P: Params) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const s of sh) for (let i = 0; i < s.pts.length; i++) { lo[i % 3] = Math.min(lo[i % 3], s.pts[i]); hi[i % 3] = Math.max(hi[i % 3], s.pts[i]); }
  const cx = (lo[0] + hi[0]) / 2, cz = (lo[2] + hi[2]) / 2, L = Math.max(1, hi[1] - lo[1]), A = ((k === "bend" ? P.bend : P.twist) * Math.PI) / 180; if (Math.abs(A) < 1e-4) return;
  for (const s of sh) for (let i = 0; i < s.pts.length; i += 3) { const x = s.pts[i] - cx, h = s.pts[i + 1] - lo[1], z = s.pts[i + 2] - cz, a = (A * h) / L; if (k === "bend") { const R = L / A; s.pts[i] = cx + R - (R - x) * Math.cos(a); s.pts[i + 1] = lo[1] + (R - x) * Math.sin(a); } else { s.pts[i] = cx + x * Math.cos(a) - z * Math.sin(a); s.pts[i + 2] = cz + x * Math.sin(a) + z * Math.cos(a); } }
}
export function evaluate(n: Node, P: Params): Shape[] {
  if (DEF(n.kind)) return [];
  let out = n.kids.flatMap((k) => evaluate(k, P));
  if (n.kind === "cube") out = [cube(P.seg), ...out];
  if (n.kind === "spline") out = [star(), ...out];
  if (n.kind === "extrude" && n.on) out = out.map((s) => (s.line ? extrude(s) : s));
  if (out.length) for (const k of n.kids) if (DEF(k.kind) && k.on) deform(out, k.kind, P);
  return out;
}
