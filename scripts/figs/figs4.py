"""Hình đợt bốn: tách mảnh, rải cây, MoSpline, ràng buộc, dáng, vật chặn, lưới từ volume, bo cạnh ảo, chồng vật liệu, chiếu ba phía, vết bẩn."""
import math, random
import numpy as np
from figs import Sc, fig, mo, col, rot, D, ball, soft, cc, tube, cage, mix, PAL
from figs2 import cl, rbox
from figs3 import n3, fbm, tube8, BLUE, GOLD, bsph
I3 = np.eye(3); nrm = lambda a: np.asarray(a, float) / (np.linalg.norm(a) + 1e-12)
# ---- Fracture
def shards(k):
    s = mo(((1.0, 3.0, 9.0), (0, 1.15, 0), 30), 180); rn = random.Random(11)
    for g in range(3):
        c0 = np.array((-2.1 + 2.1 * g, 1.1, 0)); m = s.m(base=[(.18, .4, .85), (.2, .62, .72), (.88, .6, .2)][g], rough=.35); ob = (np.array((rn.uniform(-.15, .15), [.55, -.45, .35][g], rn.uniform(-.3, .3))), rot("z", [.35, -.3, .4][g]) @ rot("y", [.5, -.5, .4][g]))
        for q in range(8):
            a0, a1 = 2 * math.pi * q / 8 + .02, 2 * math.pi * (q + 1) / 8 - .02; N, B = 7, 14; P = []
            for i in range(N + 1):
                a = a0 + (a1 - a0) * i / N
                for j in range(B): b = 2 * math.pi * j / B; P.append(((.62 + .24 * math.cos(b)) * math.cos(a), (.62 + .24 * math.cos(b)) * math.sin(a), .24 * math.sin(b)))
            P = np.array(P); F_ = [(i * B + j, (i + 1) * B + j, (i + 1) * B + (j + 1) % B, i * B + (j + 1) % B) for i in range(N) for j in range(B)]
            if k == 1: P = P @ ob[1].T + ob[0]
            if k == 2: c = P.mean(0); R = rot("x", rn.uniform(-1, 1)) @ rot("y", rn.uniform(-1, 1)); P = (P - c) @ R.T + c * 1.36 + np.array([rn.uniform(-.12, .12), rn.uniform(-.12, .12), rn.uniform(-.3, .3)])
            P = P + c0; s.tris(P, F_, m, smooth=True); [s.tris(np.vstack([P[e * B:(e + 1) * B], P[e * B:(e + 1) * B].mean(0)]), [(j, (j + 1) % B, B) for j in range(B)], m) for e in (0, N)]
    return s
fig("frmode")(lambda: [shards(k) for k in range(3)])
# ---- Scatter
hgt = lambda x, z: 1.45 * math.exp(-((x - .9) ** 2 + (z + .5) ** 2) / 1.1) + .75 * math.exp(-((x + 1.5) ** 2 + (z + .9) ** 2) / .8) + .07 * n3(np.array((x * 1.4, 1, z * 1.4)))
def nor(x, z): e = .02; return nrm((hgt(x - e, z) - hgt(x + e, z), 2 * e, hgt(x, z - e) - hgt(x, z + e)))
def land(mode="area", n=420, ok=lambda x, y, z, N: True, al=0., size=lambda x, z: 1, path=False, tint=None):
    s = mo(((3.4, 4.4, 7.4), (0, .5, 0), 30), 170); gm = s.m(base=(.36, .33, .22), rough=.9, spec=0); tr = s.m(base=(.2, .12, .07), rough=.9, spec=0); gr = [s.m(base=c, rough=.8, spec=.2) for c in ((.1, .3, .12), (.16, .38, .13), (.24, .42, .14))]; n0 = 70; g = np.linspace(-2.5, 2.5, n0 + 1); P = [(x, .1 + hgt(x, z), z) for z in g for x in g]; k = n0 + 1; s.tris(P, [(j * k + i, (j + 1) * k + i, (j + 1) * k + i + 1, j * k + i + 1) for j in range(n0) for i in range(n0)], gm, smooth=True)
    for e in range(4):
        for a, b in zip(g, g[1:]): q = [(a, 2.5), (b, 2.5), (a, -2.5), (b, -2.5)][:2] if e == 0 else [(a, -2.5), (b, -2.5)] if e == 1 else [(-2.5, a), (-2.5, b)] if e == 2 else [(2.5, a), (2.5, b)]; s.tris([(q[0][0], 0, q[0][1]), (q[1][0], 0, q[1][1]), (q[1][0], .1 + hgt(*q[1]), q[1][1]), (q[0][0], .1 + hgt(*q[0]), q[0][1])], [(0, 1, 2, 3)], gm)
    rn = random.Random(5); pts = []
    if mode == "area": pts = [(rn.uniform(-2.4, 2.4), rn.uniform(-2.4, 2.4)) for _ in range(n)]
    if mode == "grid": q = np.linspace(-2.3, 2.3, 17); pts = [(x, z) for x in q for z in q]
    if mode == "spl": pts = [((1.75 + .45 * math.cos(5 * a)) * math.cos(a), (1.75 + .45 * math.cos(5 * a)) * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 84, endpoint=False)]
    if path: pm = s.m(base=(.62, .56, .46), rough=.9, spec=0); T = np.linspace(-2.5, 2.5, 60); L = [(road(z) + d * .24, .118 + hgt(road(z) + d * .24, z), z) for z in T for d in (-1, 1)]; s.tris(L, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(59)], pm)
    for x, z in pts:
        r = [rn.random() for _ in range(3)]; y = hgt(x, z); N = nor(x, z)
        if not ok(x, y, z, N): continue
        h = .34 * (.7 + .6 * r[0]) * size(x, z); up = nrm(np.array((0, 1., 0)) * (1 - al) + N * al); u = nrm(np.cross(up, (.3, .1, 1))); w = np.cross(u, up); o = np.array((x, .09 + y, z)); A = np.linspace(0, 2 * math.pi, 7, endpoint=False); ring = lambda rad, t: [o + up * t + rad * (math.cos(a) * u + math.sin(a) * w) for a in A]; m = gr[int(r[1] * 3)] if tint is None else tint(s, x, z, gr)
        s.tris(ring(.018, 0) + ring(.018, h * .3), [(i, (i + 1) % 7, 7 + (i + 1) % 7, 7 + i) for i in range(7)], tr)
        for rad, t0, t1 in ((.3, .2, .72), (.22, .5, 1.)): s.tris(ring(rad * h, h * t0) + [o + up * h * t1], [(i, (i + 1) % 7, 7) for i in range(7)] + [tuple(range(7))], m)
    return s
road = lambda z: -.35 + .55 * math.sin(z * 1.3)
fig("scmode")(lambda: [land("area", 300), land("grid"), land("spl")])
fig("scalt")(lambda: [land(), land(ok=lambda x, y, z, N: y < .42 + .16 * n3(np.array((x * 9, 2, z * 9))))])
fig("scslope")(lambda: [land(n=600), land(n=600, ok=lambda x, y, z, N: N[1] > math.cos(D(24)))])
fig("scalign")(lambda: [land(al=k, n=330) for k in (0, 1.)])
fig("scprox")(lambda: [land(path=True, n=520), land(path=True, n=520, ok=lambda x, y, z, N: abs(x - road(z)) > .42), land(path=True, n=520, ok=lambda x, y, z, N: abs(x - road(z)) > .3, size=lambda x, z: cl((abs(x - road(z)) - .25) / 1.1, .3, 1.25))])
fig("scclus")(lambda: [land(n=700), land(n=1100, ok=lambda x, y, z, N: n3(np.array((x * 1.25 + 3, 4, z * 1.25)), 5) > .12)])
# ---- MoSpline
def fan(seg=12, bend=70., curl=0., width=lambda t: 1, end=1., L=2.5, spread=105., w=.06):
    s = mo(((.9, 2.2, 8.8), (0, 1.2, 0), 25), 180)
    for i in range(seg):
        a = 0 if seg == 1 else D(spread) * (i / (seg - 1) - .5); m = col(s, i / max(1, seg - 1)); d = np.array((math.sin(a), math.cos(a), 0)); side = 1 if a >= 0 else -1; p = np.array((0, .12, 0.)); n = 36; ds = L / n; Q = [p]; z = .5 * math.sin(i * 2.4)
        for k in range(n):
            if k / n >= end: break
            t = k / n; th = a + side * D(bend) * t + side * D(curl) * t * t; p = p + ds * np.array((math.sin(th) * math.cos(z * .5), math.cos(th), math.sin(z) * .45)); Q.append(p)
        for k, (u, v) in enumerate(zip(Q, Q[1:])): r = w * width(k / n); tube8(s, u, v, r, m); s.sph(v, r * .985, m)
    s.sph((0, .1, 0), .13, s.m(base=(.3, .33, .4), rough=.4)); return s
fig("msseg")(lambda: [fan(n) for n in (3, 9, 27)])
fig("msbend")(lambda: [fan(9, bend=b, curl=c) for b, c in ((0, 0), (75, 0), (40, 250))])
fig("mswidth")(lambda: [fan(9, w=.06), fan(9, w=.13, width=lambda t: 1.02 - t)])
fig("msgrow")(lambda: [fan(9, 40, 130, end=e) for e in (.3, .65, 1)])
# ---- Constraint
def aim(on):
    s = mo(((.6, 3.6, 8.2), (0, .7, 0), 30), 180); g = s.m(base=(.32, .35, .42), rough=.4); b = s.m(base=BLUE, rough=.35); t = np.array((1.15, 1.5, .9)); s.sph(t, .2, s.m(base=GOLD, rough=.3))
    for x in (-2.2, -.75, .75, 2.2):
        for z in (-1.1, .8):
            o = np.array((x, .62, z)); d = nrm(t - o) if on else np.array((1., 0, 0)); u = nrm(np.cross((0, 1, .01), d)); w = np.cross(d, u); s.box((x, .2, z), (.13, .2, .13), g); A = np.linspace(0, 2 * math.pi, 18, endpoint=False); r = lambda q, h: [o + d * h + q * (math.cos(a) * u + math.sin(a) * w) for a in A]; P = r(.12, -.42) + r(.12, .05) + r(.27, .05) + [o + d * .62] + [o - d * .42]; s.tris(P, [(i, (i + 1) % 18, 18 + (i + 1) % 18, 18 + i) for i in range(18)] + [(18 + i, 18 + (i + 1) % 18, 36 + (i + 1) % 18, 36 + i) for i in range(18)] + [(36 + i, 36 + (i + 1) % 18, 54) for i in range(18)] + [((i + 1) % 18, i, 55) for i in range(18)], b)
    return s
fig("cnaim")(lambda: [aim(k) for k in (0, 1)])
def clamp_(on):
    s = mo(((2.2, 3.2, 7.4), (0, 1.0, 0), 28), 190); f = lambda d: 1.05 + .28 * fbm(d * 1.7 + 4, 3, 2); n = 60; C = np.array((0, 1.15, 0)); P = []
    for i in range(n + 1):
        for j in range(n): a, b = math.pi * i / n, 2 * math.pi * j / n; d = np.array((math.sin(a) * math.cos(b), math.cos(a), math.sin(a) * math.sin(b))); P.append(C + d * f(d))
    s.tris(P, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(n) for j in range(n)], s.m(base=(.62, .62, .62), rough=.6), smooth=True)
    for i, a in enumerate(np.linspace(-1.5, 1.5, 9)):
        d = nrm((math.sin(a), .55 + .25 * math.cos(2 * a), .8 * math.cos(a) + .25)); p = C + d * (f(d) + .1) if on else np.array((-1.75 + i * .44, 2.0 + .22 * math.sin(i * 1.1), 1.35)); e = 1e-2; u0 = nrm(np.cross(d, (0, 1, .1))); v0 = np.cross(d, u0); g = lambda q: C + nrm(q) * f(nrm(q)); N = nrm(np.cross(g(d + e * u0) - g(d - e * u0), g(d + e * v0) - g(d - e * v0))); N = N if N @ d > 0 else -N; u = nrm(np.cross(N, (0, 1, .1))); s.box(p, (.15, .15, .09), col(s, i / 8), np.array((u, np.cross(N, u), N)).T if on else None)
    return s
fig("cnclamp")(lambda: [clamp_(k) for k in (0, 1)])
def spring(k, c):  # trục ngang là thời gian: đích nhảy lên một nấc, vật đuổi theo
    s = mo(((0, 2.0, 9.4), (0, 1.35, 0), 31), 190); g = s.m(base=(.25, .28, .34), rough=.5); dt = 1 / 240; y, v = .7, 0.; N = 25; P = []
    for f in range(N * 20):
        t = f / 20; tg = .7 if t < 4 else 1.75
        if f % 20 == 0: P.append((-2.95 + t * 5.9 / (N - 1), y, tg))
        for _ in range(1): v += ((tg - y) * k - v * c) * dt * .55; y += v * dt * .55
    for i, (x, y, tg) in enumerate(P): s.sph((x, y, 0), .15, col(s, i / (N - 1)))
    for a, b in (((-3.1, .7), (-2.05, .7)), ((-2.05, .7), (-2.05, 1.75)), ((-2.05, 1.75), (3.1, 1.75))): tube(s, np.array((*a, -.3)), np.array((*b, -.3)), .025, g)
    return s
fig("cnspring")(lambda: [spring(k, c) for k, c in ((160, 26), (160, 5), (160, 1.6))])
# ---- Pose Morph: khối cao su và mí mắt
def blob(A, B, n=64):
    s = mo(((1.8, 2.4, 7.4), (0, 1.15, 0), 28), 190); P = []
    for i in range(n + 1):
        for j in range(n):
            a, b = math.pi * i / n, 2 * math.pi * j / n; d = np.array((math.sin(a) * math.cos(b), math.cos(a), math.sin(a) * math.sin(b))); p = d.copy()
            pA = d * np.array((.74, 1.15, .74)) + (0, .22, 0); pA = pA * (1 - .28 * math.exp(-((d[1] - .1) / .3) ** 2) * np.array((1, 0, 1))); pB = d + nrm((1, .15, .35)) * 1.05 * math.exp(-(1 - d @ nrm((1, .15, .35))) * 7); P.append(p + A * (pA - p) + B * (pB - p))
    P = np.array(P); P[:, 1] -= P[:, 1].min(); s.tris(P, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(n) for j in range(n)], s.m(base=(.8, .3, .2), rough=.35), smooth=True); return s
fig("pmmix")(lambda: [blob(a, 0) for a in (0, .5, 1)])
fig("pmadd")(lambda: [blob(1, 0), blob(0, 1), blob(1, 1)])
def lid(k):
    """k: 0 mở, 1 nửa chừng đi thẳng, 2 nửa chừng đi cung"""
    s = mo(((1.9, 1.7, 6.6), (0, 1.02, 0), 22), 220); s.sph((0, 1.05, 0), .9, s.m(base=(.85, .85, .83), rough=.08)); d = nrm((.12, .02, 1)); ir = s.m(base=(.08, .3, .42), rough=.15); pu = s.m(base=(.01, .01, .01), rough=.1); s.sph(np.array((0, 1.05, 0)) + d * .62, .345, ir); s.sph(np.array((0, 1.05, 0)) + d * .8, .19, pu); m = s.m(base=(.75, .45, .34), rough=.5); U, V_ = 40, 30; op = [D(100), D(30)]; clo = [D(100), D(-28)]
    def pt(u, t, e): a = -math.pi / 2 + math.pi * u; h = e[0] + (e[1] - e[0]) * t; return np.array((math.sin(a), math.cos(a) * math.sin(h), math.cos(a) * math.cos(h)))
    P = []
    for r_ in (.965, .92):
        for i in range(U + 1):
            for j in range(V_ + 1): u, t = i / U, j / V_; a, b = pt(u, t, op), pt(u, t, clo); q = a if k == 0 else (a + b) / 2 if k == 1 else pt(u, t, [(x + y) / 2 for x, y in zip(op, clo)]); P.append(np.array((0, 1.05, 0)) + q * r_)
    w = V_ + 1; F_ = [(o + i * w + j, o + i * w + j + 1, o + (i + 1) * w + j + 1, o + (i + 1) * w + j) for o in (0, (U + 1) * w) for i in range(U) for j in range(V_)]; h = (U + 1) * w; F_ += [(i * w + V_, (i + 1) * w + V_, h + (i + 1) * w + V_, h + i * w + V_) for i in range(U)]; s.tris(P, F_, m, smooth=True); return s
fig("pmrot")(lambda: [lid(k) for k in (0, 1, 2)])
# ---- Collider
def bowl(s, m, n=60, C=(0, 1.95, 0), R=1.25, th=.1):
    P = []; pr = [(R, a) for a in np.linspace(0, math.pi / 2, 16)] + [(R - th, a) for a in np.linspace(math.pi / 2, 0, 16)]
    for r, a in pr:
        for j in range(n): b = 2 * math.pi * j / n; P.append((C[0] + r * math.sin(a) * math.cos(b), C[1] - r * math.cos(a), C[2] + r * math.sin(a) * math.sin(b)))
    k = len(pr); s.tris(P, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)], m, smooth=True)
def coshape(k):
    s = mo(((1.9, 3.3, 7.2), (0, 1.35, 0), 28), 200); bowl(s, s.m(base=BLUE, rough=.35)); e = s.m(base=(.95, .55, .12), rough=.5); L = lambda Q, cl_=True: [tube(s, np.array(a), np.array(b), .016, e) for a, b in zip(Q, Q[1:] + (Q[:1] if cl_ else []))]; T = np.linspace(0, 2 * math.pi, 40, endpoint=False); y0, y1, r = .68, 1.97, 1.27
    if k == 0: [L([(-r, y, -r), (r, y, -r), (r, y, r), (-r, y, r)]) for y in (y0, y1)]; [L([(x, y0, z), (x, y1, z)], False) for x in (-r, r) for z in (-r, r)]
    if k == 1: c = (y0 + y1) / 2; [L([(r * math.cos(h) * math.cos(t), c + r * math.sin(h), r * math.cos(h) * math.sin(t)) for t in T]) for h in (-.75, 0, .75)]; [L([(r * math.cos(t) * math.cos(a), c + r * math.sin(t), r * math.cos(t) * math.sin(a)) for t in T]) for a in (0, math.pi / 3, 2 * math.pi / 3)]
    if k >= 2:
        for a in (.3, .75, 1.2, math.pi / 2): L([(r * math.sin(a) * math.cos(t), 1.95 - r * math.cos(a), r * math.sin(a) * math.sin(t)) for t in T])
        for b in np.linspace(0, 2 * math.pi, 12, endpoint=False): L([(r * math.sin(a) * math.cos(b), 1.95 - r * math.cos(a), r * math.sin(a) * math.sin(b)) for a in np.linspace(0, math.pi / 2, 10)], False)
        if k == 2: [L([(r * math.cos(b), 1.97, r * math.sin(b)), (-r * math.cos(b), 1.97, -r * math.sin(b))], False) for b in np.linspace(0, math.pi, 6, endpoint=False)]
        else:
            q = 1.13; [L([(q * math.sin(a) * math.cos(t), 1.95 - q * math.cos(a), q * math.sin(a) * math.sin(t)) for t in T]) for a in (.45, .9, 1.35)]; [L([(q * math.sin(a) * math.cos(b), 1.95 - q * math.cos(a), q * math.sin(a) * math.sin(b)) for a in np.linspace(0, math.pi / 2, 10)], False) for b in np.linspace(0, 2 * math.pi, 12, endpoint=False)]
    return s
fig("coshape")(lambda: [coshape(k) for k in range(4)])
def drop(k):
    s = mo(((1.9, 5.4, 7.0), (0, .85, 0), 31), 200); bowl(s, s.m(base=(.62, .64, .68), rough=.35), C=(0, 1.35, 0)); rn = np.random.default_rng(3); n = 30; r = .23; p = np.c_[rn.uniform(-.3, .3, n), 2.0 + np.arange(n) * .5, rn.uniform(-.3, .3, n)]; v = np.zeros_like(p); C = np.array((0, 1.35, 0)); dt = 1 / 240
    for f in range(240 * 9):
        v[:, 1] -= 9.8 * dt; v *= .997; q = p + v * dt
        for it in range(8):
            for i in range(n):
                d = q[i + 1:] - q[i]; l = np.linalg.norm(d, axis=1); w = np.where(l < 2 * r)[0]
                for j in w: c = d[j] / (l[j] + 1e-9) * (2 * r - l[j]) * .5; q[i] -= c; q[i + 1 + j] += c
            rh = np.hypot(q[:, 0], q[:, 2])
            if k: d = q - C; l = np.linalg.norm(d, axis=1); m = (l > 1.15 - r) & (q[:, 1] < 1.35) & (rh < 1.25); q[m] = C + d[m] / l[m, None] * (1.15 - r)
            else: m = (rh < 1.25) & (q[:, 1] < 1.37 + r) & (q[:, 1] > 1.0); q[m, 1] = 1.37 + r; q[m, 0] = p[m, 0] * .8 + q[m, 0] * .2; q[m, 2] = p[m, 2] * .8 + q[m, 2] * .2; o = (rh >= 1.25) & (np.linalg.norm(q - C, axis=1) < 1.25 + r) & (q[:, 1] <= 1.37 + r); d = q[o] - C; q[o] = C + d / np.linalg.norm(d, axis=1, keepdims=True) * (1.25 + r)
            q[:, 1] = np.maximum(q[:, 1], r)
        v = (q - p) / dt; fl = q[:, 1] < r + .01; v[fl] *= .93; v[:] = np.clip(v, -7, 7); p = q
    print("", end=""); [s.sph(x, r, col(s, i / (n - 1))) for i, x in enumerate(p) if abs(x[0]) < 5 and abs(x[2]) < 4]; return s
fig("cohole")(lambda: [drop(k) for k in (0, 1)])
# ---- Volume Mesher
def vm(iso=0., red=0., h=.03, wire=False):
    from skimage.measure import marching_cubes
    ax = [np.arange(a, b + h, h) for a, b in ((-1.9, 1.9), (-1.3, 1.6), (-1.3, 1.3))]; X, Y, Z = np.meshgrid(*ax, indexing="ij"); q = np.stack([np.abs(X + .45) - .85, np.abs(Y + .15) - .85, np.abs(Z) - .85]); a = np.linalg.norm(np.maximum(q, 0), axis=0) + np.minimum(q.max(0), 0); b = np.sqrt((X - .62) ** 2 + (Y - .5) ** 2 + (Z - .25) ** 2) - .85; k = .3; t = np.clip(.5 + .5 * (b - a) / k, 0, 1); d = b * (1 - t) + a * t - k * t * (1 - t); V, T, _, _ = marching_cubes(d, iso, spacing=(h,) * 3); V = V + [x[0] for x in ax]; V[:, 1] += 1.0
    if red: import fast_simplification as fs; V, T = fs.simplify(V.astype(np.float32), T.astype(np.int32), red)
    s = mo(((2.4, 3.2, 7.4), (0, 1.0, 0), 25), 200); s.tris(V, [tuple(t) for t in T], s.m(base=BLUE, rough=.35), smooth=not wire)
    if wire:
        E = {tuple(sorted((t[i], t[(i + 1) % 3]))) for t in T for i in range(3)}; E = E if red else [q for q in E if np.linalg.norm(V[q[0]] - V[q[1]]) < 1.12 * h]; w = s.m(base=(.05, .06, .09), rough=.8, spec=0); e = np.array((2.4, 3.2, 7.4))
        [tube(s, V[a], V[b], .006 if not red else .009, w) for a, b in E]
    return s
fig("vmth")(lambda: [vm(i) for i in (-.16, 0, .16)])
fig("vmad")(lambda: [vm(h=.13, wire=True, red=r) for r in (0, .75, .95)])
# ---- Round Corners: lưới phẳng, chỉ bẻ hướng mặt
def fake(b, spp=220, near=False, real=False):
    s = Sc(spp); fl = s.m(base=(.5, .5, .51), rough=.9, spec=0); m = s.m(base=(.2, .42, .8), rough=.22); s.cyc(fl, z=-7, r=4); s.env(0, .75); s.light((-4, 7, 4), (0, 0, 0), 3.5, 3.5, (13, 12.8, 12.4)); s.light((4, 3, 5), (0, 1, 0), 1, 3, (4, 4.2, 4.6))
    if near: s.cam((3.6, 3.3, 6.2), (1.0, 1.72, -.5), 10)
    else: s.cam((3.6, 3.3, 6.2), (0, .95, 0), 25)
    if real: rbox(s, (0, 1, 0), 1, b, 10, m); return s
    h = 1.; g = np.unique(np.r_[np.linspace(-h, -h + b, 12), np.linspace(-h + b, h - b, 4), np.linspace(h - b, h, 12)]) if b > 0 else np.array((-1., 1.)); k = len(g)
    for d in range(3):
        for sg in (-1, 1):
            P, N = [], []
            for v in g:
                for u in g:
                    q = np.zeros(3); q[d] = sg * h; q[(d + 1) % 3] = u; q[(d + 2) % 3] = v; e = np.zeros(3); e[d] = sg
                    if b > 0: i = np.clip(q, -(h - b), h - b); e = nrm(q - i)
                    P.append(q + (0, 1, 0)); N.append(e)
            F_ = [(y * k + x, y * k + x + 1, (y + 1) * k + x + 1, (y + 1) * k + x) for y in range(k - 1) for x in range(k - 1)]; s.tris(P, F_ if sg > 0 else [f[::-1] for f in F_], m, N=np.array(N))
    return s
fig("rcrad")(lambda: [fake(b) for b in (0, .05, .16)])
fig("rcvs")(lambda: [fake(.16, near=True), fake(.16, near=True, real=True)])
# ---- Chồng vật liệu
METAL = dict(base=(.72, .72, .74), metal=1, rough=.28); PAINT = dict(base=(.62, .07, .05), rough=.32, ior=1.5); DUST = dict(base=(.42, .36, .28), rough=.95, spec=0)
def layers(L, spp=420):
    s = ball(spp=spp, **L[0][0]); j = [k for k, l in enumerate(s.l) if l.startswith("mat")][1]; ins = []
    from figs import mat
    for i, (k, mx) in enumerate(L):
        if i: ins.append(mat(**k)); s.nm += 1
        if mx: ins.append("mx " + mx)
    s.l[j + 1:j + 1] = ins; return s
fig("mbmask")(lambda: [layers([(PAINT, f"5 {k} 0 0 0"), (METAL, None)]) for k in (1, .5)] + [layers([(PAINT, "4 2.1 .47 3 0"), (METAL, None)])])
fig("mblay")(lambda: [layers([(METAL, None)]), layers([(PAINT, "4 2.1 .47 3 0"), (METAL, None)]), layers([(DUST, "4 5 .56 8 0"), (PAINT, "4 2.1 .47 3 0"), (METAL, None)])])
# ---- Chiếu ba phía
def tri_(ts, b, mode): s = ball(spp=260, rough=.6, spec=.3); j = [k for k, l in enumerate(s.l) if l.startswith("mat")][1]; s.l.insert(j + 1, f"mx 6 {ts} {b} {mode} 0"); return s
fig("tpamt")(lambda: [tri_(1, b, 0) for b in (0, .25, .8)])
fig("tptex")(lambda: [tri_(1.6, 0, 2), tri_(1.6, .3, 1)])
fig("tpscale")(lambda: [tri_(t, .3, 1) for t in (.9, 1.8, 3.6)])
# ---- Dirt
def grime(rad, st, mode=0, base=(.55, .52, .46)):
    s = Sc(150); fl = s.m(base=(.42, .43, .45), rough=.9, spec=0); m = s.m(base=base, rough=.6, spec=.4); s.l.append(f"mx 7 {rad} {st} {mode} 0"); s.cyc(fl); B = lambda c, h: s.box(c, h, m, None, .08); B((0, .16, 0), (1.35, .16, 1.0)); B((0, .42, 0), (1.1, .1, .8)); B((-.62, 1.0, 0), (.2, .48, .2)); B((.62, 1.0, 0), (.2, .48, .2)); B((0, 1.6, 0), (1.1, .12, .62)); B((0, 1.84, 0), (.85, .12, .45)); s.sph((0, .87, .1), .36, m); s.sph((0, 2.2, 0), .26, m); s.cam((2.9, 2.7, 6.6), (0, 1.08, 0), 25); s.env(0, .8); s.light((-3.5, 4.5, 3.5), (0, 1, 0), 2.5, 2.5, (10, 9.8, 9.5)); return s
fig("dtrad")(lambda: [grime(r, 2.6) for r in (.08, .3, .9)])
fig("dtstr")(lambda: [grime(.35, k) for k in (0, 1.3, 5)])
fig("dtmode")(lambda: [grime(.35, 3), grime(.45, 3.4, 2), grime(.13, 1.7, 1, (.16, .22, .3))])
# ---- Texture Displacement
def lod(n): return bsph(h=.34, mid=.5, n=n)
fig("tdlod")(lambda: [lod(n) for n in (26, 60, 230)])
def steps_(q):
    s = Sc(190); fl = s.m(base=(.42, .43, .45), rough=.9, spec=0); m = s.m(base=(.6, .56, .5), rough=.6, spec=.3); s.cyc(fl); n = 230; g = np.linspace(-1.7, 1.7, n + 1); f = lambda x, z: .55 * (1 + math.sin(x * 1.5 + .6) * math.cos(z * 1.2)) ; k = n + 1; h = (lambda y: math.floor(y * q) / q) if q else (lambda y: y); P = [(x, .15 + h(f(x, z)), z) for z in g for x in g]; s.tris(P, [(j * k + i, (j + 1) * k + i, (j + 1) * k + i + 1, j * k + i + 1) for j in range(n) for i in range(n)], m, smooth=True); s.cam((2.6, 3.5, 7.0), (0, .5, 0), 27); s.env(0, .5); s.light((-4, 2.6, 1.5), (0, .5, 0), 1.2, 1.2, (50, 49, 47)); return s
fig("tdbit")(lambda: [steps_(q) for q in (17, 0)])
