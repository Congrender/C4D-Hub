/** Dựng một cảnh nhỏ bằng CPU và tách thành các lớp tuyến tính, để cộng nhân lại thật sự ra đúng ảnh gốc. */
export const PW = 320, PH = 200;
export type Passes = Record<"dif" | "ref" | "emi" | "tint" | "vol" | "dep" | "beauty", Float32Array>;
type V = [number, number, number];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a: V): V => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; }, at = (o: V, d: V, t: number): V => [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
const SP: { c: V; r: number; a: V; f: number; e?: V }[] = [{ c: [-0.95, 0.7, 0], r: 0.7, a: [0.62, 0.1, 0.07], f: 0.06 }, { c: [0.75, 0.55, 0.5], r: 0.55, a: [0.03, 0.035, 0.04], f: 0.75 }, { c: [2.1, 0.8, -2.6], r: 0.8, a: [0.1, 0.33, 0.42], f: 0.05 }, { c: [-0.1, 0.2, 1.35], r: 0.2, a: [0, 0, 0], f: 0, e: [7.5, 3.4, 0.9] }, { c: [-2.9, 0.9, -4.2], r: 0.9, a: [0.55, 0.42, 0.12], f: 0.05 }];
const L = nrm([-0.55, 0.8, 0.45]), LC: V = [1.35, 1.22, 1.02], AM: V = [0.085, 0.1, 0.14], LP: V = [-0.1, 0.2, 1.35], LE: V = [0.5, 0.22, 0.05];
function hit(o: V, d: V, skip = -1) { let t = 1e9, k = -1; for (let i = 0; i < SP.length; i++) { if (i === skip) continue; const s = SP[i], q: V = [o[0] - s.c[0], o[1] - s.c[1], o[2] - s.c[2]], b = dot(q, d), h = b * b - dot(q, q) + s.r * s.r; if (h > 0) { const x = -b - Math.sqrt(h); if (x > 1e-3 && x < t) { t = x; k = i; } } } if (d[1] < 0) { const x = -o[1] / d[1]; if (x < t) { t = x; k = 99; } } return { t, k }; }
const sky = (d: V): V => { const k = Math.max(0, d[1]); return [0.05 + 0.05 * k, 0.065 + 0.08 * k, 0.1 + 0.16 * k]; };
function lit(p: V, n: V, a: V, k: number): V { const sh = hit(at(p, n, 2e-3), L).k >= 0 && hit(at(p, n, 2e-3), L).k !== 99 ? 0 : 1, nl = Math.max(0, dot(n, L)) * sh, q: V = [LP[0] - p[0], LP[1] - p[1], LP[2] - p[2]], r2 = dot(q, q), g = Math.max(0, dot(n, nrm(q))) / (r2 + 0.05), up = 0.6 + 0.4 * n[1], vis = k === 3 ? 0 : (() => { const h = hit(at(p, n, 2e-3), nrm(q), 3); return h.k >= 0 && h.t < Math.sqrt(r2) ? 0 : 1; })(); return [0, 1, 2].map((i) => a[i] * (LC[i] * nl + AM[i] * up * 1.6 + LE[i] * g * vis)) as V; }
const FL: V = [0.2, 0.195, 0.19], norm = (p: V, k: number): V => (k === 99 ? [0, 1, 0] : nrm([p[0] - SP[k].c[0], p[1] - SP[k].c[1], p[2] - SP[k].c[2]]));
export function build(): Passes {
  const z = (n: number) => new Float32Array(PW * PH * n), P: Passes = { dif: z(3), ref: z(3), emi: z(3), tint: z(3), vol: z(3), dep: z(3), beauty: z(3) }, o: V = [0, 1.25, 5.4], S = [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]], FC: V = [0.13, 0.17, 0.25];
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const i = (y * PW + x) * 3; for (const [sx, sy] of S) {
    const d = nrm([((x + sx) / PW - 0.5) * 1.28, -((y + sy) / PH - 0.5) * 0.8 - 0.1, -1]), h = hit(o, d), D: V = [0, 0, 0], R: V = [0, 0, 0], E: V = [0, 0, 0]; let t = 16;
    if (h.k < 0) { const s = sky(d); s.forEach((v, j) => (R[j] = v)); } else { t = Math.min(16, h.t); const p = at(o, d, h.t), n = norm(p, h.k), s = SP[h.k], e = s?.e; if (e) e.forEach((v, j) => (E[j] = v)); else { lit(p, n, s ? s.a : FL, h.k).forEach((v, j) => (D[j] = v)); const c = -dot(d, n), f0 = s ? s.f : 0.03, F = f0 + (1 - f0) * (1 - c) ** 5 * (s ? 1 : 0.35), r = nrm([d[0] + 2 * c * n[0], d[1] + 2 * c * n[1], d[2] + 2 * c * n[2]]), q = at(p, n, 2e-3), g = hit(q, r); let C: V; if (g.k < 0) C = sky(r); else { const gp = at(q, r, g.t), gs = SP[g.k]; C = gs?.e ?? lit(gp, norm(gp, g.k), gs ? gs.a : FL, g.k); } const sp = s ? Math.max(0, dot(r, L)) ** 900 * 38 : 0; C.forEach((v, j) => (R[j] = F * (v + sp * LC[j]))); } }
    const T = Math.exp(-0.06 * t); for (let j = 0; j < 3; j++) { const V0 = FC[j] * (1 - T) * 1.15; P.dif[i + j] += D[j] / 4; P.ref[i + j] += R[j] / 4; P.emi[i + j] += E[j] / 4; P.tint[i + j] += T / 4; P.vol[i + j] += V0 / 4; P.dep[i + j] += t / 16 / 4; }
  } for (let j = 0; j < 3; j++) P.beauty[i + j] = (P.dif[i + j] + P.ref[i + j] + P.emi[i + j]) * P.tint[i + j] + P.vol[i + j]; }
  return P;
}
export const show = (c: number) => { const v = Math.max(0, (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14)); return Math.min(1, v) ** (1 / 2.2); };
/** PNG 8 bit: cắt ở 1 rồi làm tròn 256 mức */
export const png = (c: number) => (Math.round(Math.min(1, Math.max(0, c)) ** (1 / 2.2) * 255) / 255) ** 2.2;
