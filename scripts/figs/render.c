/* Path tracer nhỏ để vẽ ảnh minh họa thông số. Không phải Redshift hay Octane, chỉ mô phỏng cùng nguyên lý.
   gcc -O3 -march=native -ffast-math -fopenmp render.c -o render -lm ; ./render < scene.txt > out.ppm */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { return (V){x, y, z}; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
static inline V had(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline V norm(V a) { return mul(a, 1 / sqrtf(dot(a, a) + 1e-20f)); }
#define PI 3.14159265f
typedef struct { unsigned s; } R;
static inline float rnd(R *r) { r->s ^= r->s << 13; r->s ^= r->s >> 17; r->s ^= r->s << 5; return (r->s >> 8) * (1.f / 16777216.f); }
typedef struct { V base; float metal, rough, ior, spec, coat, coatr, dark, trans; V tcol; float depth, thin, sss; V rad; float fuzz, aniso; V emis; int tex; float ts, tr, tw, disp; } M;
typedef struct { V c; float r; int m; } S;
typedef struct { V a, e1, e2, na, nb, nc; int m; } T;
typedef struct { V c, u, w, n; V e; float area, spread; int vis; } L;
typedef struct { V lo, hi; int l, n; } B;
static M mats[64]; static S sph[2048]; static T *tri; static L lig[16]; static B *bvh; static int nm, ns, nt, nl, nb;
static V ce, ct, bgc = {.02, .02, .022}, sund, sunc; static float fov = 30, apt = 0, foc = 1, envi = 1, envr = 0, sunca = 2, clampv = 1e9, expo = 1; static V skyh, skyz, skyg; static int tone = 0, fake = 1, pers = 0; static float fogs = 0, foge = 0, fogg = 0, fogh = 0, foga = 0, edge = 1; static int blades = 0, envm = 0, bgv = 1, W = 400, H = 300, spp = 64, maxd = 6, maxs = 12;
static V env(V d) {
  float a = envr * PI / 180, c = cosf(a), s = sinf(a); V e = v(c * d.x + s * d.z, d.y, -s * d.x + c * d.z); V r;
  if (envm == 0) { float k = .35f + .35f * fmaxf(e.y, 0); r = v(k, k, k * 1.04f); }
  else if (envm == 1) { float h = fmaxf(e.y, 0); r = e.y < 0 ? v(.16, .14, .12) : v(.75f - .55f * powf(h, .5f), .85f - .45f * powf(h, .5f), 1.f - .15f * h); float g = fmaxf(dot(e, norm(v(.7, .55, .45))), 0); r = add(r, mul(v(1, .85, .6), 2.f * powf(g, 60))); }
  else if (envm == 2) { float h = fmaxf(e.y, 0), g = fmaxf(dot(e, norm(v(.85, .16, .5))), 0); r = e.y < 0 ? v(.07, .055, .06) : add(mul(v(.6, .29, .19), expf(-5 * h)), mul(v(.12, .16, .33), 1 - expf(-3 * h))); if (e.y > -.02f) r = add(r, mul(v(3, 1.4, .5), powf(g, 24))); }
  else if (envm == 3) { float k = e.y < 0 ? .3f : .8f; r = v(k, k, k * 1.02f); }
  else if (envm == 5) { float h = fmaxf(e.y, 0), g = fmaxf(dot(d, sund), 0), k = 1 - expf(-3.2f * h); r = e.y < 0 ? mul(skyh, .32f) : add(mul(skyh, 1 - k), mul(skyz, k)); r = add(r, mul(skyg, .55f * powf(g, 8) + 2.2f * powf(g, 90))); }
  else { r = v(.05, .05, .055); float x = atan2f(e.x, e.z), y = asinf(e.y); (void)x; (void)y; if (e.y < 0) r = v(.07, .07, .07); }
  return mul(r, envi);
}
static inline float hbox(const B *b, V o, V id, float tm) { /* trả khoảng cách vào hộp, 1e30 nếu trượt */
  float x1 = (b->lo.x - o.x) * id.x, x2 = (b->hi.x - o.x) * id.x, y1 = (b->lo.y - o.y) * id.y, y2 = (b->hi.y - o.y) * id.y, z1 = (b->lo.z - o.z) * id.z, z2 = (b->hi.z - o.z) * id.z;
  float a = fmaxf(fmaxf(fminf(x1, x2), fminf(y1, y2)), fminf(z1, z2)), c = fminf(fminf(fmaxf(x1, x2), fmaxf(y1, y2)), fmaxf(z1, z2)); a = fmaxf(a, 0); return c >= a && a < tm ? a : 1e30f;
}
typedef struct { float t; V n, g; int m; } Hit;
static int hit(V o, V d, float tm, Hit *h) {
  h->t = tm; h->m = -1;
  for (int i = 0; i < ns; i++) { V q = sub(o, sph[i].c); float b = dot(q, d), c = dot(q, q) - sph[i].r * sph[i].r, k = b * b - c; if (k < 0) continue; k = sqrtf(k); float t = -b - k; if (t < 1e-3f) t = -b + k; if (t < 1e-3f || t >= h->t) continue; h->t = t; h->m = sph[i].m; h->n = h->g = mul(add(q, mul(d, t)), 1 / sph[i].r); }
  if (nt) { V id = v(1 / (fabsf(d.x) < 1e-9f ? 1e-9f : d.x), 1 / (fabsf(d.y) < 1e-9f ? 1e-9f : d.y), 1 / (fabsf(d.z) < 1e-9f ? 1e-9f : d.z)); int st[96], sp = 0; float sd[96]; st[0] = 0; sd[0] = hbox(&bvh[0], o, id, h->t); if (sd[0] < 1e29f) sp = 1;
    while (sp) { sp--; if (sd[sp] >= h->t) continue; const B *b = &bvh[st[sp]]; if (!b->n) { float d0 = hbox(&bvh[b->l], o, id, h->t), d1 = hbox(&bvh[b->l + 1], o, id, h->t); int n0 = b->l, n1 = b->l + 1; if (d1 > d0) { float t = d0; d0 = d1; d1 = t; n0++; n1--; } if (d0 < 1e29f) { st[sp] = n0; sd[sp++] = d0; } if (d1 < 1e29f) { st[sp] = n1; sd[sp++] = d1; } continue; }
      for (int i = b->l; i < b->l + b->n; i++) { const T *t = &tri[i]; V p = cross(d, t->e2); float det = dot(t->e1, p); if (fabsf(det) < 1e-12f) continue; float iv = 1 / det; V s = sub(o, t->a); float u = dot(s, p) * iv; if (u < 0 || u > 1) continue; V q = cross(s, t->e1); float w = dot(d, q) * iv; if (w < 0 || u + w > 1) continue; float k = dot(t->e2, q) * iv; if (k < 1e-3f || k >= h->t) continue; h->t = k; h->m = t->m; h->n = norm(add(add(mul(t->na, 1 - u - w), mul(t->nb, u)), mul(t->nc, w))); h->g = norm(cross(t->e1, t->e2)); if (dot(h->g, h->n) < 0) h->g = mul(h->g, -1); } } }
  return h->m >= 0;
}
static float h2(int a, int b) { unsigned x = a * 374761393u + b * 668265263u; x = (x ^ (x >> 13)) * 1274126177u; return ((x ^ (x >> 16)) & 65535) / 65535.f; }
static V brick(float u, float w, float ts, float tr, float tw) { float a = tr * PI / 180, c = cosf(a), s = sinf(a), x = (c * u + s * w) + .5f, y = (-s * u + c * w) + .5f; x *= ts; y *= ts; if (tw < .5f && (x < 0 || x > 1 || y < 0 || y > 1)) return v(.012, .012, .012);
  x -= floorf(x); y -= floorf(y); float ry = y * 8; int j = (int)ry; float rx = x * 4 + (j & 1) * .5f; int i = (int)floorf(rx); float fx = rx - i, fy = ry - j; if (fx < .045f || fy < .09f) return v(.55, .53, .5); float q = h2(i & 3, j); return v(.42f + .22f * q, .13f + .09f * q, .085f + .05f * q); }
static V texc(const M *m, V p, float *ro) {
  if (m->tex == 2) { float k = .5f + .5f * sinf(p.y * 9 + 2.2f * sinf(p.x * 3.1f + p.z * 2)); *ro = k > .5f ? m->rough : m->ts; return m->base; }
  return brick(p.x / 2.6f, p.y / 2.6f - .5f, m->ts, m->tr, m->tw); }
static float h3(int a, int b, int c) { return h2(a + c * 57, b - c * 113); }
static float vn(V p) { int i = (int)floorf(p.x), j = (int)floorf(p.y), k = (int)floorf(p.z); float x = p.x - i, y = p.y - j, z = p.z - k, r = 0; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z); for (int a = 0; a < 8; a++) r += h3(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2)) * ((a & 1) ? x : 1 - x) * ((a >> 1 & 1) ? y : 1 - y) * ((a >> 2) ? z : 1 - z); return r; }
static float fb(V p) { float r = 0, a = .5f; for (int i = 0; i < 5; i++) { r += a * vn(p); p = add(mul(p, 2.03f), v(3.1, 1.7, 5.3)); a *= .5f; } return r / .97f; }
static float ss(float a, float b, float x) { x = fminf(fmaxf((x - a) / (b - a), 0), 1); return x * x * (3 - 2 * x); }
/* tex 4: mặt nạ noise (cỡ, ngưỡng, hạt giống); tex 5: mặt nạ đều. Trả độ hiện của lớp trên. */
static float mask(const M *m, V p) { if (m->tex == 5) return m->ts; return ss(m->tr - .05f, m->tr + .05f, fb(add(mul(p, m->ts), v(m->tw, m->tw * 2, 0)))); }
/* tex 6: chiếu ba phía; tw 0 màu trơn, 1 gạch, 2 gạch theo UV của cầu */
static V tri3(const M *m, V p, V n) { p.y -= 1; if (m->tw > 1.5f) { V q = norm(p); return brick(atan2f(q.x, q.z) / (2 * PI) * 2.2f * m->ts, asinf(q.y) / PI * 1.2f * m->ts, 1, 0, 1); } float a = fabsf(n.x), b = fabsf(n.y), c = fabsf(n.z), mx = fmaxf(a, fmaxf(b, c)), t = mx - fmaxf(m->tr, .012f) * mx; a = fmaxf(a - t, 0); b = fmaxf(b - t, 0); c = fmaxf(c - t, 0); float s = a + b + c; a /= s; b /= s; c /= s; V A = v(.16, .36, .75), B = v(.85, .55, .16), C = v(.15, .5, .42); if (m->tw > .5f) { A = brick(p.z / 2.6f, p.y / 2.6f, m->ts, 0, 1); B = brick(p.x / 2.6f, p.z / 2.6f, m->ts, 0, 1); C = brick(p.x / 2.6f, p.y / 2.6f, m->ts, 0, 1); } return add(add(mul(A, a), mul(B, b)), mul(C, c)); }
static int occ(V o, V d, float tm) { /* có vật đục chắn không */
  for (int i = 0; i < ns; i++) { if (mats[sph[i].m].trans >= .5f && fake) continue; V q = sub(o, sph[i].c); float b = dot(q, d), c = dot(q, q) - sph[i].r * sph[i].r, k = b * b - c; if (k < 0) continue; k = sqrtf(k); float t = -b - k; if (t < 1e-3f) t = -b + k; if (t >= 1e-3f && t < tm) return 1; }
  if (!nt) return 0; V id = v(1 / (fabsf(d.x) < 1e-9f ? 1e-9f : d.x), 1 / (fabsf(d.y) < 1e-9f ? 1e-9f : d.y), 1 / (fabsf(d.z) < 1e-9f ? 1e-9f : d.z)); int st[96], sp = 0; st[sp++] = 0;
  while (sp) { const B *b = &bvh[st[--sp]]; if (hbox(b, o, id, tm) > 1e29f) continue; if (!b->n) { st[sp++] = b->l; st[sp++] = b->l + 1; continue; }
    for (int i = b->l; i < b->l + b->n; i++) { const T *t = &tri[i]; if (mats[t->m].trans >= .5f && fake) continue; V p = cross(d, t->e2); float det = dot(t->e1, p); if (fabsf(det) < 1e-12f) continue; float iv = 1 / det; V s = sub(o, t->a); float u = dot(s, p) * iv; if (u < 0 || u > 1) continue; V q = cross(s, t->e1); float w = dot(d, q) * iv; if (w < 0 || u + w > 1) continue; float k = dot(t->e2, q) * iv; if (k >= 1e-3f && k < tm) return 1; } }
  return 0; }
static int glassy = 0;
static V shadow(V o, V d, float tm) { if (occ(o, d, tm)) return v(0, 0, 0); if (!glassy || !fake) return v(1, 1, 1); V k = v(1, 1, 1); for (int i = 0; i < 12; i++) { Hit h; if (!hit(o, d, tm, &h)) return k; M *m = &mats[h.m]; if (m->trans < .5f || !fake) return v(0, 0, 0); k = mul(had(k, v(sqrtf(m->tcol.x), sqrtf(m->tcol.y), sqrtf(m->tcol.z))), .93f); o = add(o, mul(d, h.t + 1e-3f)); tm -= h.t + 1e-3f; if (tm <= 0) return k; } return k; }
static void frame(V n, V *t, V *b) { V a = fabsf(n.y) < .95f ? v(0, 1, 0) : v(1, 0, 0); *t = norm(cross(a, n)); *b = cross(n, *t); }
static V cosd(V n, R *r) { float a = 2 * PI * rnd(r), u = rnd(r), s = sqrtf(u); V t, b; frame(n, &t, &b); return norm(add(add(mul(t, s * cosf(a)), mul(b, s * sinf(a))), mul(n, sqrtf(1 - u)))); }
static V ggx(V n, V wo, float ax, float ay, R *r) { V t, b; frame(n, &t, &b); V o = v(dot(wo, t), dot(wo, b), dot(wo, n)); V vh = norm(v(ax * o.x, ay * o.y, o.z)); float l = vh.x * vh.x + vh.y * vh.y; V t1 = l > 0 ? mul(v(-vh.y, vh.x, 0), 1 / sqrtf(l)) : v(1, 0, 0), t2 = cross(vh, t1); float rr = sqrtf(rnd(r)), p = 2 * PI * rnd(r), a = rr * cosf(p), c = rr * sinf(p), s = .5f * (1 + vh.z); c = (1 - s) * sqrtf(fmaxf(1 - a * a, 0)) + s * c; V h = add(add(mul(t1, a), mul(t2, c)), mul(vh, sqrtf(fmaxf(0, 1 - a * a - c * c)))); h = norm(v(ax * h.x, ay * h.y, fmaxf(1e-6f, h.z))); return add(add(mul(t, h.x), mul(b, h.y)), mul(n, h.z)); }
static float g1(float c, float a) { float t2 = (1 - c * c) / (c * c + 1e-9f); return 2 / (1 + sqrtf(1 + a * a * t2)); }
static float fres(float c, float eta) { float s2 = (1 - c * c) / (eta * eta); if (s2 >= 1) return 1; float k = sqrtf(1 - s2), a = (c - eta * k) / (c + eta * k), b = (eta * c - k) / (eta * c + k); return .5f * (a * a + b * b); }
/* tex 8: ảnh nạp bằng lệnh bmp. ts: cách phủ (0 cầu tâm 0,1,0; 1 tấm đứng; 2 mặt sàn); tr: 0 màu, 1 độ ráp, 2 mặt nạ của lớp trên */
static float *bm; static int bw, bh;
static V bmp(const M *m, V p) { float u, w; if (m->ts < .5f) { V q = norm(v(p.x, p.y - 1, p.z)); u = atan2f(q.x, q.z) / (2 * PI) + .5f; w = acosf(fminf(fmaxf(q.y, -1), 1)) / PI; } else if (m->ts < 1.5f) { u = p.x / 2.6f + .5f; w = 1 - p.y / 2.6f; } else { u = p.x / 8 + .5f; w = p.z / 8 + .5f; }
  float x = fminf(fmaxf(u, 0), .99999f) * bw - .5f, y = fminf(fmaxf(w, 0), .99999f) * bh - .5f; int i = (int)floorf(x), j = (int)floorf(y); float fx = x - i, fy = y - j; V r = v(0, 0, 0); for (int k = 0; k < 4; k++) { int a = i + (k & 1), b = j + (k >> 1); a = m->ts < .5f ? (a + bw) % bw : a < 0 ? 0 : a >= bw ? bw - 1 : a; b = b < 0 ? 0 : b >= bh ? bh - 1 : b; float *c = bm + (b * bw + a) * 3; r = add(r, mul(v(c[0], c[1], c[2]), ((k & 1) ? fx : 1 - fx) * ((k >> 1) ? fy : 1 - fy))); } return r; }
/* tex 7: bẩn theo khe (bán kính, độ mạnh, kiểu: 0 khe, 1 cạnh, 2 khe có noise) */
static V dirt(const M *m, V p, V n, R *r) { float o = 0, R_ = m->ts; if (m->tw > 1.5f) R_ *= .2f + 1.9f * ss(.35f, .65f, fb(mul(p, 3.2f))); for (int i = 0; i < 8; i++) { Hit h; V d = cosd(m->tw == 1 ? mul(n, -1) : n, r); V q = add(p, mul(d, 3e-3f)); if (hit(q, d, R_, &h)) o += 1 - h.t / R_ * .6f; } o = fminf(o / 8 * m->tr, 1); return add(mul(m->base, 1 - o), mul(m->tw == 1 ? v(.82, .74, .6) : v(.035, .025, .018), o)); }
static V nee(V p, V n, R *r) { V s = v(0, 0, 0);
  for (int i = 0; i < nl; i++) { L *l = &lig[i]; V q = add(l->c, add(mul(l->u, rnd(r) - .5f), mul(l->w, rnd(r) - .5f))), d = sub(q, p); float d2 = dot(d, d), dd = sqrtf(d2); d = mul(d, 1 / dd); float c1 = dot(n, d), c2 = -dot(l->n, d); if (c1 <= 0 || c2 <= 0) continue; float sf = l->spread >= 1 ? 1 : powf(c2, 2 / (l->spread * l->spread) - 2) / (l->spread); V sh = shadow(p, d, dd - 2e-3f); s = add(s, mul(had(l->e, sh), sf * c1 * c2 * l->area / (d2 * PI))); }
  if (sunc.x > 0) { V t, b; frame(sund, &t, &b); float a = 2 * PI * rnd(r), k = sqrtf(rnd(r)) * tanf(sunca * PI / 180); V d = norm(add(sund, add(mul(t, k * cosf(a)), mul(b, k * sinf(a))))); float c = dot(n, d); if (c > 0) s = add(s, mul(had(sunc, shadow(p, d, 1e9f)), c)); }
  return s; }
static float phase(float g, float c) { return (1 - g * g) / (4 * PI * powf(fmaxf(1 + g * g - 2 * g * c, 1e-4f), 1.5f)); }
static float fogd(float y) { return fogh > 0 ? expf(-fmaxf(y, 0) / fogh) : 1; }
static V fogl(V p, V d, R *r) { V s = v(foga, foga, foga * 1.05f); for (int i = 0; i < nl; i++) { L *l = &lig[i]; V q = add(l->c, add(mul(l->u, rnd(r) - .5f), mul(l->w, rnd(r) - .5f))), w = sub(q, p); float d2 = dot(w, w), dd = sqrtf(d2); w = mul(w, 1 / dd); float c2 = -dot(l->n, w); if (c2 <= 0) continue; float sf = l->spread >= 1 ? 1 : powf(c2, 2 / (l->spread * l->spread) - 2) / (l->spread); s = add(s, mul(had(l->e, shadow(p, w, dd - 2e-3f)), sf * c2 * l->area / fmaxf(d2, .25f) * phase(fogg, dot(d, w)))); }
  if (sunc.x > 0) s = add(s, mul(had(sunc, shadow(p, sund, 1e9f)), PI * phase(fogg, dot(d, sund)))); return s; }
static float fogod(V o, V d, float t) { float s = 0; if (fogh <= 0) return foge * t; for (int i = 0; i < 12; i++) s += fogd(o.y + d.y * t * (i + .5f) / 12); return foge * s * t / 12; }
static V trace(V o, V d, R *r) {
  V th = v(1, 1, 1), out = v(0, 0, 0); int cnt = 1, nd = 0, nsp = 0, prim = 1, ch3 = -1; M *in = 0;
  for (int b = 0; b < 64; b++) {
    Hit h; int ok = hit(o, d, 1e9f, &h); L *hl = 0; float tl = h.t;
    for (int i = 0; i < nl; i++) { L *l = &lig[i]; if (prim && !l->vis) continue; float c = dot(d, l->n); if (c >= 0) continue; float t = dot(sub(l->c, o), l->n) / c; if (t < 1e-3f || t >= tl) continue; V q = sub(add(o, mul(d, t)), l->c); if (fabsf(dot(q, l->u)) > dot(l->u, l->u) * .5f || fabsf(dot(q, l->w)) > dot(l->w, l->w) * .5f) continue; tl = t; hl = l; }
    if (b == 0 && (fogs > 0 || foge > 0)) { float tx = fminf(tl, 45), t = rnd(r) * tx; V p = add(o, mul(d, t)); out = add(out, mul(fogl(p, d, r), fogs * fogd(p.y) * tx * expf(-fogod(o, d, t)))); th = mul(th, expf(-fogod(o, d, tx))); }
    if (in && in->depth > 0) { float k = fminf(tl, 50) / in->depth; th = had(th, v(powf(in->tcol.x, k), powf(in->tcol.y, k), powf(in->tcol.z, k))); }
    if (hl) { if (cnt && (nd == 0 || (!fake && nd == 1))) { V e = had(th, prim ? v(fminf(hl->e.x, 3), fminf(hl->e.y, 3), fminf(hl->e.z, 3)) : hl->e); out = add(out, e); } break; }
    if (!ok) { V e = prim && !bgv ? bgc : env(d); if (bgv == 2 && !prim) e = v(0, 0, 0); if (cnt && nd == 0 && sunc.x > 0 && dot(d, sund) > cosf(sunca * PI / 180) && (bgv || !prim)) e = add(e, mul(sunc, 1 / (PI * powf(tanf(sunca * PI / 180), 2)))); out = add(out, had(th, e)); break; }
    M *m = &mats[h.m]; V p = add(o, mul(d, h.t)), n = h.n; int back = dot(h.g, d) > 0; if (back) { n = mul(n, -1); h.g = mul(h.g, -1); } if (dot(n, d) > -1e-3f) n = norm(add(n, mul(d, -(dot(n, d) + 2e-3f)))); V wo = mul(d, -1); float nv = fmaxf(dot(n, wo), 1e-4f); if (dot(m->emis, m->emis) > 0) { out = add(out, had(th, m->emis)); break; } prim = 0;
    while (m->tex == 4 || m->tex == 5 || (m->tex == 8 && m->tr > 1.5f)) { if (rnd(r) < (m->tex == 8 ? bmp(m, p).x : mask(m, p))) break; m++; } M mt; if (m->tex == 8 && m->tr < 1.5f) { V c = bmp(m, p); mt = *m; if (m->tr > .5f) mt.rough = c.x; else mt.base = c; m = &mt; } else if (m->tex && m->tex != 3 && m->tex != 4 && m->tex != 5 && m->tex != 8) { mt = *m; mt.base = m->tex == 6 ? tri3(m, p, n) : m->tex == 7 ? dirt(m, p, n, r) : texc(m, p, &mt.rough); m = &mt; }
    V alb = m->base, q = add(p, mul(h.g, 2e-3f)); float a = fmaxf(m->rough * m->rough, 1e-3f), ax = a * (1 + m->aniso), ay = fmaxf(a * (1 - m->aniso), 1e-3f); int dif = 0;
    if (in || (back && m->trans > .5f && m->thin < .5f)) { V hh = ggx(n, wo, a, a, r); float io = m->ior + (m->disp > 0 ? m->disp * (ch3 - 1) : 0); float c = dot(hh, wo), F = fres(c, 1 / io); V nd2; if (rnd(r) < F) nd2 = sub(mul(hh, 2 * c), wo); else { float e = io, k = sqrtf(fmaxf(0, 1 - e * e * (1 - c * c))); nd2 = sub(mul(hh, e * c - k), mul(wo, e)); in = 0; q = sub(p, mul(h.g, 2e-3f)); } d = norm(nd2); o = q; cnt = 1; if (++nsp > maxs) break; continue; }
    if (m->fuzz > 0 && rnd(r) < m->fuzz * (.12f + .88f * powf(1 - nv, 2.2f))) { alb = v(.85, .85, .88); dif = 1; }
    if (!dif && m->coat > 0) { float ca = fmaxf(m->coatr * m->coatr, 1e-3f); V hh = ggx(n, wo, ca, ca, r); float c = fmaxf(dot(hh, wo), 1e-4f); if (rnd(r) < m->coat * fres(c, 1.6f)) { d = sub(mul(hh, 2 * c), wo); float nl_ = dot(n, d); if (nl_ <= 0) break; th = mul(th, g1(nl_, ca)); o = q; cnt = 1; if (++nsp > maxs) break; continue; } if (m->dark > 0) { float k = 1 + .9f * m->dark; alb = v(powf(alb.x, k), powf(alb.y, k), powf(alb.z, k)); } }
    if (!dif) { V hh = ggx(n, wo, ax, ay, r); float c = fmaxf(dot(hh, wo), 1e-4f); int me = rnd(r) < m->metal; float F = me ? 1 : m->spec * fres(c, m->ior); V film = v(1, 1, 1); if (m->tex == 3 && m->ts > 0) { float ct_ = sqrtf(1 - (1 - c * c) / 2.6f), k = 4 * PI * 1.6f * m->ts * ct_; film = v(2 * powf(sinf(k / 1300), 2), 2 * powf(sinf(k / 1100), 2), 2 * powf(sinf(k / 900), 2)); film = add(v(.5, .5, .5), mul(film, .5f)); F = fminf(1, F * 2.2f); }
      if (rnd(r) < F) { d = sub(mul(hh, 2 * c), wo); float nl_ = dot(n, d); if (nl_ <= 0) break; if (me) { float k = powf(1 - c, 5); th = had(th, add(mul(alb, 1 - k), v(k, k, k))); } th = had(mul(th, g1(nl_, a)), film); o = q; cnt = 1; if (++nsp > maxs) break; continue; }
      if (rnd(r) < m->trans) { if (m->depth <= 0) th = had(th, m->tcol); if (m->thin > .5f) { o = sub(p, mul(h.g, 2e-3f)); cnt = 1; if (++nsp > maxs) break; continue; } if (m->disp > 0 && ch3 < 0) { ch3 = (int)(rnd(r) * 2.999f); th = had(th, v(ch3 == 0 ? 3 : 0, ch3 == 1 ? 3 : 0, ch3 == 2 ? 3 : 0)); } float e = 1 / (m->ior + (m->disp > 0 ? m->disp * (ch3 - 1) : 0)), k = sqrtf(fmaxf(0, 1 - e * e * (1 - c * c))); d = norm(sub(mul(hh, e * c - k), mul(wo, e))); in = &mats[h.m]; o = sub(p, mul(h.g, 2e-3f)); cnt = 1; if (++nsp > maxs) break; continue; }
      if (rnd(r) < m->sss) { int ch = (int)(rnd(r) * 2.999f); float mf = ch == 0 ? m->rad.x : ch == 1 ? m->rad.y : m->rad.z, al = ch == 0 ? m->base.x : ch == 1 ? m->base.y : m->base.z; al = 1 - powf(1 - al, 2.2f); V x = sub(p, mul(h.g, 2e-3f)), w = mul(cosd(n, r), -1); float tt = 3; int out2 = 0; for (int i = 0; i < 256; i++) { float s = -logf(1 - rnd(r) * .9999f) * mf; Hit g; if (hit(x, w, s, &g)) { V gn = dot(g.g, w) > 0 ? g.g : mul(g.g, -1); p = add(x, mul(w, g.t)); n = gn; h.g = gn; q = add(p, mul(gn, 2e-3f)); out2 = 1; break; } x = add(x, mul(w, s)); tt *= al; if (rnd(r) > .98f) { tt = 0; break; } tt /= .98f; float z = 1 - 2 * rnd(r), f = 2 * PI * rnd(r), G = m->disp; if (fabsf(G) > .01f) { float k = (1 - G * G) / (1 + G * z); z = (1 + G * G - k * k) / (2 * G); } float ss = sqrtf(fmaxf(0, 1 - z * z)); V ta, tb; frame(w, &ta, &tb); w = norm(add(add(mul(ta, ss * cosf(f)), mul(tb, ss * sinf(f))), mul(w, z))); } if (!out2 || tt <= 0) break; alb = v(ch == 0 ? tt : 0, ch == 1 ? tt : 0, ch == 2 ? tt : 0); }
    }
    th = had(th, alb); V e = had(th, nee(q, n, r)); float mx = fmaxf(e.x, fmaxf(e.y, e.z)); if (nd > 0 && mx > clampv) e = mul(e, clampv / mx); out = add(out, e); if (++nd > maxd) break; d = cosd(n, r); if (dot(d, h.g) <= 0) break; o = q; cnt = 0;
    if (b > 4) { float k = fminf(fmaxf(th.x, fmaxf(th.y, th.z)), .97f); if (rnd(r) > k) break; th = mul(th, 1 / k); }
  }
  return out;
}
static void build(int id, int l, int n) { B *b = &bvh[id]; b->lo = v(1e9, 1e9, 1e9); b->hi = v(-1e9, -1e9, -1e9); for (int i = l; i < l + n; i++) for (int k = 0; k < 3; k++) { V p = k == 0 ? tri[i].a : add(tri[i].a, k == 1 ? tri[i].e1 : tri[i].e2); b->lo = v(fminf(b->lo.x, p.x), fminf(b->lo.y, p.y), fminf(b->lo.z, p.z)); b->hi = v(fmaxf(b->hi.x, p.x), fmaxf(b->hi.y, p.y), fmaxf(b->hi.z, p.z)); }
  if (n <= 4) { b->l = l; b->n = n; return; } V cl = v(1e9, 1e9, 1e9), ch = v(-1e9, -1e9, -1e9); /* chia theo diện tích hộp (SAH, 24 ngăn) */
#define CEN(t, AX) (AX == 0 ? (t)->a.x + ((t)->e1.x + (t)->e2.x) * .333f : AX == 1 ? (t)->a.y + ((t)->e1.y + (t)->e2.y) * .333f : (t)->a.z + ((t)->e1.z + (t)->e2.z) * .333f)
  for (int i = l; i < l + n; i++) { V c = v(CEN(&tri[i], 0), CEN(&tri[i], 1), CEN(&tri[i], 2)); cl = v(fminf(cl.x, c.x), fminf(cl.y, c.y), fminf(cl.z, c.z)); ch = v(fmaxf(ch.x, c.x), fmaxf(ch.y, c.y), fmaxf(ch.z, c.z)); }
  enum { NB = 24 }; float best = 1e30f; int ba = -1, bk = 0; float lo3[3] = {cl.x, cl.y, cl.z}, hi3[3] = {ch.x, ch.y, ch.z};
  for (int a = 0; a < 3; a++) { if (hi3[a] - lo3[a] < 1e-6f) continue; float sc = NB * .9999f / (hi3[a] - lo3[a]); int ct_[NB] = {0}; V lo[NB], hi[NB]; for (int k = 0; k < NB; k++) { lo[k] = v(1e9, 1e9, 1e9); hi[k] = v(-1e9, -1e9, -1e9); }
    for (int i = l; i < l + n; i++) { int q = (CEN(&tri[i], a) - lo3[a]) * sc; q = q < 0 ? 0 : q >= NB ? NB - 1 : q; ct_[q]++; for (int k = 0; k < 3; k++) { V p = k == 0 ? tri[i].a : add(tri[i].a, k == 1 ? tri[i].e1 : tri[i].e2); lo[q] = v(fminf(lo[q].x, p.x), fminf(lo[q].y, p.y), fminf(lo[q].z, p.z)); hi[q] = v(fmaxf(hi[q].x, p.x), fmaxf(hi[q].y, p.y), fmaxf(hi[q].z, p.z)); } }
    float ar[NB]; V L_ = v(1e9, 1e9, 1e9), H_ = v(-1e9, -1e9, -1e9); int c = 0;
#define GROW(q) L_ = v(fminf(L_.x, lo[q].x), fminf(L_.y, lo[q].y), fminf(L_.z, lo[q].z)), H_ = v(fmaxf(H_.x, hi[q].x), fmaxf(H_.y, hi[q].y), fmaxf(H_.z, hi[q].z)), c += ct_[q]
#define AREA (c ? ((H_.x - L_.x) * (H_.y - L_.y) + (H_.y - L_.y) * (H_.z - L_.z) + (H_.z - L_.z) * (H_.x - L_.x)) * c : 0)
    for (int k = NB - 1; k > 0; k--) { GROW(k); ar[k] = AREA; } L_ = v(1e9, 1e9, 1e9); H_ = v(-1e9, -1e9, -1e9); c = 0;
    for (int k = 0; k < NB - 1; k++) { GROW(k); if (!c || c == n) continue; float z = AREA + ar[k + 1]; if (z < best) { best = z; ba = a; bk = k; } } }
  int m = l;
  if (ba >= 0) { float sc = NB * .9999f / (hi3[ba] - lo3[ba]); for (int i = l; i < l + n; i++) { int q = (CEN(&tri[i], ba) - lo3[ba]) * sc; q = q < 0 ? 0 : q >= NB ? NB - 1 : q; if (q <= bk) { T t = tri[i]; tri[i] = tri[m]; tri[m++] = t; } } }
  if (m == l || m == l + n) m = l + n / 2;
  int c = nb; nb += 2; b->l = c; b->n = 0; build(c, l, m - l); build(c + 1, m, l + n - m); }
static V rv(void) { V a; if (scanf("%f %f %f", &a.x, &a.y, &a.z) != 3) exit(2); return a; } static float rf(void) { float a; if (scanf("%f", &a) != 1) exit(3); return a; }
static float tm1(float x) { x = fmaxf(x, 0); if (tone == 1) x = fminf(x * .8f, 1); else if (tone == 2) x = 1 - expf(-x * .95f); else x = x * (2.51f * x + .03f) / (x * (2.43f * x + .59f) + .14f); x = fminf(x, 1); return x < .0031308f ? 12.92f * x : 1.055f * powf(x, 1 / 2.4f) - .055f; }
int main(void) {
  char k[32]; tri = malloc(sizeof(T) * 400000); while (scanf("%31s", k) == 1) {
    if (!strcmp(k, "cam")) { ce = rv(); ct = rv(); fov = rf(); apt = rf(); foc = rf(); blades = rf(); } else if (!strcmp(k, "env")) { envm = rf(); envi = rf(); envr = rf(); bgv = rf(); }
    else if (!strcmp(k, "opt")) { W = rf(); H = rf(); spp = rf(); maxd = rf(); maxs = rf(); clampv = rf(); expo = rf(); } else if (!strcmp(k, "sun")) { sund = norm(rv()); sunca = rf(); sunc = rv(); }
    else if (!strcmp(k, "light")) { L *l = &lig[nl++]; l->c = rv(); l->u = rv(); l->w = rv(); l->e = rv(); l->spread = rf(); l->vis = rf(); V c = cross(l->u, l->w); l->area = sqrtf(dot(c, c)); l->n = norm(c); }
    else if (!strcmp(k, "mat")) { M *m = &mats[nm++]; m->tex = 0; m->disp = 0; m->base = rv(); m->metal = rf(); m->rough = rf(); m->ior = rf(); m->spec = rf(); m->coat = rf(); m->coatr = rf(); m->dark = rf(); m->trans = rf(); m->tcol = rv(); m->depth = rf(); m->thin = rf(); m->sss = rf(); m->rad = rv(); m->fuzz = rf(); m->aniso = rf(); m->emis = rv(); }
    else if (!strcmp(k, "mx")) { M *m = &mats[nm - 1]; m->tex = rf(); m->ts = rf(); m->tr = rf(); m->tw = rf(); m->disp = rf(); } else if (!strcmp(k, "sky")) { skyh = rv(); skyz = rv(); skyg = rv(); } else if (!strcmp(k, "tone")) tone = rf(); else if (!strcmp(k, "fog")) { fogs = rf(); foge = rf(); fogg = rf(); fogh = rf(); foga = rf(); } else if (!strcmp(k, "edge")) edge = rf(); else if (!strcmp(k, "pers")) pers = rf(); else if (!strcmp(k, "fake")) fake = rf();
    else if (!strcmp(k, "bmp")) { char f[256]; if (scanf("%d %d %255s", &bw, &bh, f) != 3) return 1; bm = malloc(sizeof(float) * bw * bh * 3); FILE *q = fopen(f, "rb"); if (!q || fread(bm, sizeof(float), bw * bh * 3, q) != (size_t)(bw * bh * 3)) return 1; fclose(q); }
    else if (!strcmp(k, "sph")) { S *s = &sph[ns++]; s->c = rv(); s->r = rf(); s->m = rf(); } else if (!strcmp(k, "tri")) { T *t = &tri[nt++]; t->a = rv(); t->e1 = sub(rv(), t->a); t->e2 = sub(rv(), t->a); t->na = rv(); t->nb = rv(); t->nc = rv(); t->m = rf(); } else { fprintf(stderr, "? %s\n", k); return 1; } }
  for (int i = 0; i < nm; i++) if (mats[i].trans >= .5f) glassy = 1;
  if (nt) { bvh = malloc(sizeof(B) * (nt * 2 + 4)); nb = 1; build(0, 0, nt); }
  V f = norm(sub(ct, ce)), rt = norm(cross(f, v(0, 1, 0))), up = cross(rt, f); float sh = 0; if (pers) { sh = f.y / sqrtf(f.x * f.x + f.z * f.z); f = norm(v(f.x, 0, f.z)); up = v(0, 1, 0); } float th = tanf(fov * PI / 360); unsigned char *im = malloc(W * H * 3);
#pragma omp parallel for schedule(dynamic, 4)
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { R r = {(unsigned)(y * W + x + 1) * 2654435761u | 1}; for (int i = 0; i < 8; i++) rnd(&r); V s = v(0, 0, 0);
    for (int i = 0; i < spp; i++) { float px = (2 * (x + rnd(&r)) / W - 1) * th * W / H, py = (1 - 2 * (y + rnd(&r)) / H) * th; V d = norm(add(f, add(mul(rt, px), mul(up, py + sh)))), o = ce;
      if (apt > 0) { V fp = add(ce, mul(d, foc / dot(d, f))); float a = 2 * PI * rnd(&r), q = powf(rnd(&r), 1 / (1 + edge)); if (blades > 2) { float w = 2 * PI / blades, m = fmodf(a, w) - w / 2; q *= cosf(w / 2) / cosf(m); } o = add(ce, add(mul(rt, apt * q * cosf(a)), mul(up, apt * q * sinf(a)))); d = norm(sub(fp, o)); }
      V c = trace(o, d, &r); if (c.x == c.x && c.y == c.y && c.z == c.z) s = add(s, c); }
    s = mul(s, expo / spp); unsigned char *p = im + (y * W + x) * 3; p[0] = tm1(s.x) * 255 + .5f; p[1] = tm1(s.y) * 255 + .5f; p[2] = tm1(s.z) * 255 + .5f; }
  printf("P6\n%d %d\n255\n", W, H); fwrite(im, 1, W * H * 3, stdout); return 0;
}
