/** Path tracer nhỏ cho bài "Sampling và nhiễu": một căn phòng, đèn trần, một cầu mờ và một cầu gương. */
export type Opt = { light: number; direct: boolean; clay?: boolean; cap?: number; ball?: V };
export type Rect = [number, number, number, number];
type V = [number, number, number];
const EPS = 1e-4;
export class Tracer {
  sum: Float32Array; sq: Float32Array; cnt: Float32Array; n = 0; seed: number;
  constructor(public w: number, public h: number, public o: Opt, seed = 1) { this.sum = new Float32Array(w * h * 3); this.sq = new Float32Array(w * h); this.cnt = new Float32Array(w * h); this.seed = seed * 7919 + 17; }
  private r() { let t = (this.seed += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  /** Thêm một mẫu cho mọi pixel, hoặc chỉ cho vùng [x0, y0, x1, y1) */
  pass(q?: Rect) {
    const { w, h } = this; this.n++;
    for (let y = q?.[1] ?? 0; y < (q?.[3] ?? h); y++) for (let x = q?.[0] ?? 0; x < (q?.[2] ?? w); x++) {
      const px = ((x + this.r()) / w - 0.5) * 2 * (w / h) * 0.36, py = -((y + this.r()) / h - 0.5) * 2 * 0.36, l = 1 / Math.sqrt(px * px + py * py + 1);
      const c = this.trace([0, 1, 3.75], [px * l, py * l, -l]); const i = y * w + x; this.cnt[i]++; this.sum[i * 3] += c[0]; this.sum[i * 3 + 1] += c[1]; this.sum[i * 3 + 2] += c[2]; const m = (c[0] + c[1] + c[2]) / 3; this.sq[i] += m * m;
    }
  }
  private hit(o: V, d: V): { t: number; n: V; k: number } | null {
    let t = 1e9, n: V = [0, 0, 0], k = -1;
    const pl = (a: 0 | 1 | 2, v: number, s: number, id: number) => { if (d[a] * s < 0) { const q = (v - o[a]) / d[a]; if (q > EPS && q < t) { t = q; n = [0, 0, 0]; n[a] = s; k = id; } } };
    pl(0, -1, 1, 1); pl(0, 1, -1, 2); pl(1, 0, 1, 0); pl(1, 2, -1, 0); pl(2, -1, 1, 0);
    for (const [cx, cy, cz, r, id] of [[-0.42, 0.36, -0.35, 0.36, 3], [0.42, 0.3, 0.22, 0.3, 4]] as const) { const x = o[0] - cx, y = o[1] - cy, z = o[2] - cz, b = x * d[0] + y * d[1] + z * d[2], D = b * b - (x * x + y * y + z * z - r * r); if (D > 0) { const q = -b - Math.sqrt(D); if (q > EPS && q < t) { t = q; n = [(x + q * d[0]) / r, (y + q * d[1]) / r, (z + q * d[2]) / r]; k = id; } } }
    if (k < 0) return null;
    if (n[1] === -1 && k === 0 && Math.abs(o[0] + t * d[0]) < this.o.light && Math.abs(o[2] + t * d[2]) < this.o.light) k = 9;
    return { t, n, k };
  }
  private trace(o: V, d: V): V {
    const L = this.o.light, E = 1.5 / (L * L), out: V = [0, 0, 0]; let f: V = [1, 1, 1], spec = true, dif = false;
    for (let b = 0; b < 5; b++) {
      const h = this.hit(o, d); if (!h) break;
      if (h.k === 9) { if (spec || !this.o.direct) for (let i = 0; i < 3; i++) out[i] += f[i] * (b === 0 ? Math.min(E, 3) : dif && this.o.cap ? Math.min(E, this.o.cap) : E); break; }
      const p: V = [o[0] + h.t * d[0] + h.n[0] * EPS * 5, o[1] + h.t * d[1] + h.n[1] * EPS * 5, o[2] + h.t * d[2] + h.n[2] * EPS * 5];
      if (h.k === 4 && !this.o.clay) { const q = 2 * (d[0] * h.n[0] + d[1] * h.n[1] + d[2] * h.n[2]); d = [d[0] - q * h.n[0], d[1] - q * h.n[1], d[2] - q * h.n[2]]; f = [f[0] * 0.92, f[1] * 0.92, f[2] * 0.92]; o = p; spec = true; continue; }
      const c: V = this.o.clay ? [0.62, 0.62, 0.62] : h.k === 3 && this.o.ball ? this.o.ball : h.k === 1 ? [0.72, 0.22, 0.16] : h.k === 2 ? [0.2, 0.42, 0.72] : h.k === 3 ? [0.82, 0.68, 0.36] : [0.74, 0.73, 0.7];
      f = [f[0] * c[0], f[1] * c[1], f[2] * c[2]];
      if (this.o.direct) {
        const v: V = [(this.r() * 2 - 1) * L - p[0], 1.9999 - p[1], (this.r() * 2 - 1) * L - p[2]], r2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], r = Math.sqrt(r2), l: V = [v[0] / r, v[1] / r, v[2] / r], nl = l[0] * h.n[0] + l[1] * h.n[1] + l[2] * h.n[2];
        if (nl > 0 && l[1] > 0) { const s = this.hit(p, l); if (s && s.k === 9) { const g = (E * nl * l[1] * 4 * L * L) / (Math.PI * r2); for (let i = 0; i < 3; i++) out[i] += f[i] * g; } }
      }
      const a = 6.2831853 * this.r(), u = this.r(), s = Math.sqrt(u), x = s * Math.cos(a), y = s * Math.sin(a), z = Math.sqrt(1 - u), n = h.n;
      const t: V = Math.abs(n[1]) < 0.9 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]], tl = 1 / Math.hypot(...t); t[0] *= tl; t[1] *= tl; t[2] *= tl; const q: V = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
      d = [t[0] * x + q[0] * y + n[0] * z, t[1] * x + q[1] * y + n[1] * z, t[2] * x + q[2] * y + n[2] * z]; o = p; spec = false; dif = true;
    }
    return out;
  }
  /** Sai số trung bình của một pixel, ước lượng từ chính các mẫu đã lấy */
  noise() { let e = 0; const N = this.w * this.h; if (this.n < 2) return NaN; for (let i = 0; i < N; i++) { const m = (this.sum[i * 3] + this.sum[i * 3 + 1] + this.sum[i * 3 + 2]) / 3 / this.n; e += Math.max(0, this.sq[i] / this.n - m * m) / (this.n - 1); } return Math.sqrt(e / N); }
  paint(img: ImageData) { const d = img.data; for (let i = 0; i < this.w * this.h; i++) { for (let k = 0; k < 3; k++) { const v = (this.sum[i * 3 + k] / (this.cnt[i] || 1)) * 1.15; d[i * 4 + k] = 255 * Math.pow(Math.min(1, v / (1 + v * 0.35)), 1 / 2.2); } d[i * 4 + 3] = 255; } }
}
