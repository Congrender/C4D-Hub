/** Nhiễu mượt và cách vẽ từng điểm ảnh vào một vùng của canvas Pad. */
const hash = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const vnoise = (x: number, y: number, s = 1) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = (p: number, q: number, t: number) => p + (q - p) * t; return m(m(hash(i, j, s), hash(i + 1, j, s), a), m(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), b); };
export const fbm = (x: number, y: number, s = 1) => vnoise(x, y, s) * 0.55 + vnoise(x * 2.1, y * 2.1, s + 1) * 0.3 + vnoise(x * 4.3, y * 4.3, s + 2) * 0.15;
let cv: HTMLCanvasElement | null = null;
export function pixels(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, step: number, f: (u: number, v: number) => [number, number, number]) {
  const nx = Math.round(w / step), ny = Math.round(h / step); cv ??= document.createElement("canvas"); cv.width = nx; cv.height = ny; const c = cv.getContext("2d")!, im = c.createImageData(nx, ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = f((i + 0.5) * step, (j + 0.5) * step), k = (j * nx + i) * 4; im.data[k] = q[0]; im.data[k + 1] = q[1]; im.data[k + 2] = q[2]; im.data[k + 3] = 255; }
  c.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(cv, x, y, w, h);
}
