/** Cánh tay hai khúc nhìn ngang, dùng cho bài Lưới và bài Weight. Khớp ở x = 200, biến dạng tuyến tính như Skin kiểu Linear. */
export type V2 = [number, number];
export const JOINT = 200, LEN = 400, HALF = 28;
export const bend = (p: V2, w: number, deg: number): V2 => { const a = (-deg * Math.PI) / 180, x = p[0] - JOINT, y = p[1]; return [(1 - w) * p[0] + w * (JOINT + x * Math.cos(a) - y * Math.sin(a)), (1 - w) * p[1] + w * (x * Math.sin(a) + y * Math.cos(a))]; };
export const auto = (x: number, width: number) => { const t = Math.max(0, Math.min(1, (x - JOINT) / width + 0.5)); return t * t * (3 - 2 * t); };
