/** Mô phỏng khói lửa hai chiều trên lưới (phương pháp stable fluids), đủ để thấy tác dụng của cỡ voxel, lực nổi và nhiễu loạn. */
export const DW = 128, DH = 160; // cỡ vùng mô phỏng, tính bằng cm
export class Fluid {
  w: number; h: number; u: Float32Array; v: Float32Array; d: Float32Array; t: Float32Array; private a: Float32Array; private b: Float32Array; private p: Float32Array; private dv: Float32Array; f = 0; sparks: { x: number; y: number; vx: number; vy: number; age: number }[] = []; private s = 7;
  constructor(public cell: number) { this.w = DW / cell; this.h = DH / cell; const n = this.w * this.h, z = () => new Float32Array(n); this.u = z(); this.v = z(); this.d = z(); this.t = z(); this.a = z(); this.b = z(); this.p = z(); this.dv = z(); }
  private r() { this.s = (this.s * 16807) % 2147483647; return this.s / 2147483647; }
  at(q: Float32Array, x: number, y: number) { const { w, h } = this; x = Math.max(0, Math.min(w - 1.001, x)); y = Math.max(0, Math.min(h - 1.001, y)); const i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * w + i; return (q[k] * (1 - fx) + q[k + 1] * fx) * (1 - fy) + (q[k + w] * (1 - fx) + q[k + w + 1] * fx) * fy; }
  private adv(q: Float32Array, o: Float32Array, dt: number, keep: number) { const { w, h, u, v } = this, c = dt / this.cell; for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) o[k] = this.at(q, i - u[k] * c, j - v[k] * c) * keep; q.set(o); }
  /** Một khung hình, 1/30 giây. Vận tốc tính bằng cm/giây, trục y hướng lên. */
  step(buoy: number, turb: number, follow: boolean) {
    const { w, h, u, v, d, t, a, b, p, dv, cell } = this, dt = 1 / 30, T = this.f * dt;
    for (let y = 0; y < Math.max(1, Math.round(6 / cell)); y++) for (let x = 0; x < w; x++) { const cx = (x + 0.5) * cell - DW / 2; if (Math.abs(cx) > 13) continue; const k = (y + 1) * w + x, n = 0.75 + 0.25 * Math.sin(cx * 0.9 + T * 9) * Math.cos(cx * 0.37 - T * 6); t[k] = Math.max(t[k], n); d[k] = Math.max(d[k], n * 0.8); }
    for (let j = 1, k = w; j < h - 1; j++) for (let i = 0; i < w; i++, k++) { v[k] += dt * (t[k] * buoy * 640 - d[k] * 14); if (turb && (t[k] > 0.02 || d[k] > 0.02)) { const X = i * cell, Y = j * cell, g = turb * 330 * dt; u[k] += g * (Math.sin(Y * 0.21 - T * 7.3 + Math.sin(X * 0.13)) + 0.6 * Math.sin(Y * 0.47 + X * 0.31 + T * 11)); v[k] += g * 0.3 * Math.sin(X * 0.29 + T * 5.1 + Math.cos(Y * 0.17)); } }
    p.fill(0); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; dv[k] = -0.5 * (u[k + 1] - u[k - 1] + v[k + w] - v[k - w]); }
    for (let n = 0; n < 24; n++) for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; p[k] = (dv[k] + p[k - 1] + p[k + 1] + p[k - w] + p[k + w]) * 0.25; }
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; u[k] -= 0.5 * (p[k + 1] - p[k - 1]); v[k] -= 0.5 * (p[k + w] - p[k - w]); }
    for (let i = 0; i < w; i++) { v[i] = 0; v[i + w] = Math.max(0, v[i + w]); }
    a.set(u); b.set(v); const c = dt / cell, nu = this.p, nv = this.dv; for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { const x = i - a[k] * c, y = j - b[k] * c; nu[k] = this.at(a, x, y) * 0.995; nv[k] = this.at(b, x, y) * 0.995; } u.set(nu); v.set(nv);
    this.adv(d, a, dt, 0.985); this.adv(t, a, dt, 0.962);
    for (let n = 0; n < 2; n++) this.sparks.push({ x: DW / 2 + (this.r() - 0.5) * 22, y: 5, vx: (this.r() - 0.5) * 60, vy: 90 + this.r() * 70, age: 0 });
    for (const s of this.sparks) { s.age++; if (follow) { const x = s.x / cell - 0.5, y = s.y / cell - 0.5; s.vx = this.at(u, x, y) + (this.r() - 0.5) * 14; s.vy = this.at(v, x, y) + 4; } else s.vy -= 98 * dt; s.x += s.vx * dt; s.y += s.vy * dt; } this.sparks = this.sparks.filter((s) => s.age < 45 && s.y > 0 && s.y < DH);
    this.f++;
  }
  paint(img: ImageData) { const { w, h, d, t } = this, o = img.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (h - 1 - j) * w + i, q = (j * w + i) * 4, T = Math.min(1, t[k] * 1.25), D = Math.min(1, d[k] * 0.9), s = 0.42 * D, g = 1 - D * 0.55; const e = Math.max(0, T - 0.12) / 0.88; o[q] = 255 * Math.min(1, 0.055 * g + s * 0.95 + e * 1.7); o[q + 1] = 255 * Math.min(1, 0.065 * g + s * 0.95 + e * e * 1.05); o[q + 2] = 255 * Math.min(1, 0.09 * g + s + e ** 4 * 0.8); o[q + 3] = 255; } }
}
