/* Khói lửa nhỏ để minh họa Pyro và volume. smoke sim <n> <buoy> <vort> <steps> <turb> > khói.bin ; smoke draw <tệp> dens aniso shadow temp emis lx ly lz sky exp > ppm
   Lưới n x 1.5n x n. Lực nổi, giữ xoáy, khử phân kỳ kiểu Jacobi. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static int X, Y, Z; typedef float F;
#define I(x, y, z) ((x) + X * ((y) + (size_t)Y * (z)))
static inline float cl(float a, float l, float h) { return a < l ? l : a > h ? h : a; }
static float smp(const F *f, float x, float y, float z) { x = cl(x, 0, X - 1.001f); y = cl(y, 0, Y - 1.001f); z = cl(z, 0, Z - 1.001f); int i = x, j = y, k = z; float a = x - i, b = y - j, c = z - k; const F *p = f + I(i, j, k); size_t dx = 1, dy = X, dz = (size_t)X * Y;
#define L(q) ((q)[0] * (1 - a) + (q)[dx] * a)
  return (L(p) * (1 - b) + L(p + dy) * b) * (1 - c) + (L(p + dz) * (1 - b) + L(p + dz + dy) * b) * c; }
static float hs(int a, int b, int c) { unsigned x = a * 374761393u + b * 668265263u + c * 2147483647u; x = (x ^ (x >> 13)) * 1274126177u; return ((x ^ (x >> 16)) & 65535) / 65535.f; }
static float vn(float x, float y, float z) { int i = floorf(x), j = floorf(y), k = floorf(z); float a = x - i, b = y - j, c = z - k, r = 0; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); for (int q = 0; q < 8; q++) r += hs(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2)) * ((q & 1) ? a : 1 - a) * ((q >> 1 & 1) ? b : 1 - b) * ((q >> 2) ? c : 1 - c); return r; }
#define PAR _Pragma("omp parallel for schedule(static)")
#define FOR(m) for (int z = m; z < Z - m; z++) for (int y = m; y < Y - m; y++) for (int x = m; x < X - m; x++)
static void sim(int n, float buoy, float vort, int steps, float turb) {
  X = Z = n; Y = n * 3 / 2; size_t N = (size_t)X * Y * Z; F *a[12]; for (int i = 0; i < 12; i++) a[i] = calloc(N, sizeof(F)); F *u = a[0], *v = a[1], *w = a[2], *d = a[3], *t = a[4], *p = a[5], *q = a[6], *dv = a[7], *b[5] = {a[8], a[9], a[10], a[11], calloc(N, 4)}; float h = 96.f / n; /* đơn vị theo lưới chuẩn 96 */
  for (int s = 0; s < steps; s++) {
    PAR FOR(1) { float fx = (x + .5f) * h, fy = (y + .5f) * h, fz = (z + .5f) * h; float r = sqrtf((fx - 48) * (fx - 48) + (fy - 9) * (fy - 9) * 2 + (fz - 48) * (fz - 48)), k = cl((11 - r) / 3, 0, 1); size_t i = I(x, y, z); if (k > 0) { float m = .55f + .9f * vn(fx * .22f, fy * .22f - s * .12f, fz * .22f + s * .07f); d[i] = fmaxf(d[i], k * m); t[i] = fmaxf(t[i], k * m); }
      v[i] += (buoy * t[i] * .16f - .012f * d[i]); if (turb > 0 && d[i] > .01f) { u[i] += turb * (vn(fx * .09f, fy * .09f - s * .05f, fz * .09f) - .5f); w[i] += turb * (vn(fx * .09f + 40, fy * .09f - s * .05f, fz * .09f) - .5f); } }
    if (vort > 0) { F *cx = b[0], *cy = b[1], *cz = b[2], *m = b[3]; PAR FOR(1) { size_t i = I(x, y, z), Dy = X, Dz = (size_t)X * Y; cx[i] = (w[i + Dy] - w[i - Dy] - v[i + Dz] + v[i - Dz]) / (2 * h); cy[i] = (u[i + Dz] - u[i - Dz] - w[i + 1] + w[i - 1]) / (2 * h); cz[i] = (v[i + 1] - v[i - 1] - u[i + Dy] + u[i - Dy]) / (2 * h); m[i] = sqrtf(cx[i] * cx[i] + cy[i] * cy[i] + cz[i] * cz[i]); }
      PAR FOR(2) { size_t i = I(x, y, z), Dy = X, Dz = (size_t)X * Y; float gx = m[i + 1] - m[i - 1], gy = m[i + Dy] - m[i - Dy], gz = m[i + Dz] - m[i - Dz], l = 1 / (sqrtf(gx * gx + gy * gy + gz * gz) + 1e-5f); gx *= l; gy *= l; gz *= l; float e = vort * h; u[i] += e * (gy * cz[i] - gz * cy[i]); v[i] += e * (gz * cx[i] - gx * cz[i]); w[i] += e * (gx * cy[i] - gy * cx[i]); } }
    PAR FOR(1) { size_t i = I(x, y, z); dv[i] = (u[i + 1] - u[i - 1] + v[i + X] - v[i - X] + w[i + (size_t)X * Y] - w[i - (size_t)X * Y]) * .5f; }
    int it = n > 60 ? 36 : 24; for (int k = 0; k < it; k++) { PAR FOR(1) { size_t i = I(x, y, z), Dz = (size_t)X * Y; q[i] = (p[i - 1] + p[i + 1] + p[i - X] + p[i + X] + p[i - Dz] + p[i + Dz] - dv[i]) / 6; } F *o = p; p = q; q = o; }
    PAR FOR(1) { size_t i = I(x, y, z), Dz = (size_t)X * Y; u[i] -= .5f * (p[i + 1] - p[i - 1]); v[i] -= .5f * (p[i + X] - p[i - X]); w[i] -= .5f * (p[i + Dz] - p[i - Dz]); }
    F *f[5] = {u, v, w, d, t}; static const float dec[5] = {.998f, .998f, .998f, .992f, .972f};
    PAR FOR(1) { size_t i = I(x, y, z); float bx = x - u[i] / h, by = y - v[i] / h, bz = z - w[i] / h; for (int k = 0; k < 5; k++) b[k][i] = smp(f[k], bx, by, bz) * dec[k]; }
    for (int k = 0; k < 5; k++) { F *o = f[k]; f[k] = b[k]; b[k] = o; } u = f[0]; v = f[1]; w = f[2]; d = f[3]; t = f[4]; }
  int hd[3] = {X, Y, Z}; fwrite(hd, 4, 3, stdout); fwrite(d, 4, N, stdout); fwrite(t, 4, N, stdout);
}
static float tm(float x) { x = fmaxf(x, 0); x = x * (2.51f * x + .03f) / (x * (2.43f * x + .59f) + .14f); x = cl(x, 0, 1); return x < .0031308f ? 12.92f * x : 1.055f * powf(x, 1 / 2.4f) - .055f; }
static void bb(float k, float *c) { /* màu vật đen gần đúng, k: 0..1 -> 900..5500 K */ c[0] = fminf(1, k * 2.4f) * 1.0f; c[1] = powf(cl(k * 1.35f - .12f, 0, 1), 1.5f) * .85f; c[2] = powf(cl(k * 1.2f - .5f, 0, 1), 1.8f) * .8f; }
int main(int n, char **a) {
  if (!strcmp(a[1], "sim")) { sim(atoi(a[2]), atof(a[3]), atof(a[4]), atoi(a[5]), atof(a[6])); return 0; }
  FILE *f = fopen(a[2], "rb"); int hd[3]; if (fread(hd, 4, 3, f) != 3) return 1; X = hd[0]; Y = hd[1]; Z = hd[2]; size_t N = (size_t)X * Y * Z; F *d = malloc(N * 4), *t = malloc(N * 4), *T = malloc(N * 4); if (fread(d, 4, N, f) != N || fread(t, 4, N, f) != N) return 1; fclose(f);
  float dens = atof(a[3]), g = atof(a[4]), sh = atof(a[5]), te = atof(a[6]), em = atof(a[7]), l[3] = {atof(a[8]), atof(a[9]), atof(a[10])}, sky = atof(a[11]), ex = atof(a[12]), li = atof(a[13]); float ln = sqrtf(l[0] * l[0] + l[1] * l[1] + l[2] * l[2]); for (int i = 0; i < 3; i++) l[i] /= ln; float h = 96.f / X;
  PAR for (int z = 0; z < Z; z++) for (int y = 0; y < Y; y++) for (int x = 0; x < X; x++) { float s = 0, st = 1.6f / h; float px = x, py = y, pz = z; for (int i = 0; i < 70; i++) { px += l[0] * st; py += l[1] * st; pz += l[2] * st; if (px < 0 || py < 0 || pz < 0 || px > X - 1 || py > Y - 1 || pz > Z - 1) break; s += smp(d, px, py, pz); } T[I(x, y, z)] = s * 1.6f * dens * sh * .1f; }
  int W = 400, H = 300; unsigned char *im = malloc(W * H * 3); float cx = 48, cy = 62, dist = 330, fv = tanf(24.5 * 3.14159f / 360);
  PAR for (int yy = 0; yy < H; yy++) for (int xx = 0; xx < W; xx++) { float c[3] = {0, 0, 0}, tr = 1; float dx = (2 * (xx + .5f) / W - 1) * fv * W / H, dy = (1 - 2 * (yy + .5f) / H) * fv, dz = -1, q = 1 / sqrtf(dx * dx + dy * dy + 1); dx *= q; dy *= q; dz *= q; float ct = dx * l[0] + dy * l[1] + dz * l[2], st = .7f;
    float ph[3]; for (int k = 0; k < 3; k++) { float gg = g * powf(.5f, k); ph[k] = (1 - gg * gg) / powf(1 + gg * gg - 2 * gg * ct, 1.5f); } float jt = hs(xx, yy, 3);
    for (float s = dist - 60 + jt * st; s < dist + 60 && tr > .004f; s += st) { float px = (cx + dx * s) / h - .5f, py = (cy + dy * s) / h - .5f, pz = (48 + dist + dz * s) / h - .5f; if (px < 0 || py < 0 || pz < 0 || px > X - 1 || py > Y - 1 || pz > Z - 1) continue; float D = smp(d, px, py, pz); if (D < .002f) continue; float e = 1 - expf(-D * dens * .1f * st), tau = smp(T, px, py, pz), L = 0, w = 1; for (int k = 0; k < 3; k++) { L += w * ph[k] * expf(-tau * powf(.42f, k)); w *= .5f; } L *= 1.25f * li; float am = sky * (.55f + .45f * cl(py / Y, 0, 1)); float cc[3] = {L * 1.0f + am * .8f, L * .97f + am * .9f, L * .92f + am * 1.1f}; float K = smp(t, px, py, pz) * te, b[3] = {0, 0, 0}; if (em > 0) bb(cl(K * 1.15f - .1f, 0, 1.3f), b); for (int k = 0; k < 3; k++) c[k] += tr * (e * cc[k] * .8f + em * b[k] * cl(K, 0, 2) * .11f * st); tr *= 1 - e; }
    float v = .055f + .05f * (1 - fabsf(yy / 150.f - 1)); float bg[3] = {v, v * 1.02f, v * 1.1f}; for (int k = 0; k < 3; k++) im[(yy * W + xx) * 3 + k] = tm((c[k] + tr * bg[k]) * ex) * 255 + .5f; }
  printf("P6\n%d %d\n255\n", W, H); fwrite(im, 1, W * H * 3, stdout); return 0;
}
