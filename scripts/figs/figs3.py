"""Hình đợt ba: volume, vỡ mảnh, spline wrap, displacer, random field, dây, đối xứng, displacement và bump, sương, màng mỏng, máy ảnh."""
import math, random
import numpy as np
from figs import Sc, fig, mo, col, rot, D, ball, fld, soft, cc, tube, noise, rad, row, hf, mix, PAL
from figs2 import cl
nz = lambda P, sc, sd=3: np.array([n3(p * sc, sd) for p in P])
def n3(p, sd=3):  # noise mượt 3 chiều, khoảng -1..1
    i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): h = math.sin((i[0] + a) * 127.1 + (i[1] + b) * 311.7 + (i[2] + c) * 74.7 + sd * 19.19) * 43758.5453; r += (h - math.floor(h)) * (f[0] if a else 1 - f[0]) * (f[1] if b else 1 - f[1]) * (f[2] if c else 1 - f[2])
    return r * 2 - 1
fbm = lambda p, sd=3, o=3: sum(n3(p * 2 ** k, sd + k) / 2 ** k for k in range(o)) / 1.5
BLUE = (.2, .42, .8); GOLD = (.86, .55, .18)
# ---- Volume Builder: trường khoảng cách rồi marching cubes
def vol(mode="u", k=0., h=.05, flat=False):
    from skimage.measure import marching_cubes
    ax = [np.arange(a, b + h, h) for a, b in ((-1.9, 1.9), (-1.3, 1.6), (-1.3, 1.3))]; X, Y, Z = np.meshgrid(*ax, indexing="ij")
    q = np.stack([np.abs(X + .45) - .85, np.abs(Y + .15) - .85, np.abs(Z) - .85]); a = np.linalg.norm(np.maximum(q, 0), axis=0) + np.minimum(q.max(0), 0); b = np.sqrt((X - .62) ** 2 + (Y - .5) ** 2 + (Z - .25) ** 2) - .85
    if mode == "s": b = -b
    if mode == "u": d = np.minimum(a, b) if k == 0 else (lambda t: b * (1 - t) + a * t - k * t * (1 - t))(np.clip(.5 + .5 * (b - a) / k, 0, 1))
    else: d = np.maximum(a, b) if k == 0 else (lambda t: b * (1 - t) + a * t + k * t * (1 - t))(np.clip(.5 - .5 * (b - a) / k, 0, 1))
    V, T, _, _ = marching_cubes(d, 0, spacing=(h,) * 3); V = V + [x[0] for x in ax]; V[:, 1] -= V[:, 1].min(); s = mo(((2.4, 3.2, 7.4), (0, 1.0, 0), 25), 200); s.tris(V, [tuple(t) for t in T], s.m(base=BLUE, rough=.32), smooth=not flat); return s
fig("vbmode")(lambda: [vol(m, 0, .025) for m in "usi"])
fig("vbvox")(lambda: [vol("u", .25, h, flat=h > .1) for h in (.3, .14, .03)])
fig("vbrad")(lambda: [vol("u", k, .025) for k in (0, .35, 1.0)])
# ---- Voronoi Fracture: giao các nửa không gian
def cells(pts, half, sc=(1, 1, 1), gap=0.):
    from scipy.spatial import HalfspaceIntersection, ConvexHull
    pts = np.asarray(pts) / sc; hb = np.asarray(half) / sc; box = [(*(np.eye(3)[d] * s), -hb[d]) for d in range(3) for s in (-1, 1)]; out = []
    for i, p in enumerate(pts):
        dd = pts - p; o = np.argsort((dd ** 2).sum(1))[1:60]; H = np.array(box + [(*(pts[j] - p), -(pts[j] @ pts[j] - p @ p) / 2 + gap * np.linalg.norm((pts[j] - p) / sc)) for j in o])
        if (H[:, :3] @ p + H[:, 3] >= -1e-6).any(): continue  # mảnh bị khe hở nuốt mất
        V = HalfspaceIntersection(H, p).intersections; V = np.unique(np.round(V, 6), axis=0) * sc; hu = ConvexHull(V); c = V.mean(0); T = []
        for t in hu.simplices: a, b, e = V[t]; T.append(tuple(t) if np.cross(b - a, e - a) @ (a - c) > 0 else tuple(t[::-1]))
        out.append((V, T))
    return out
def frac(n=40, dist="u", gap=.013, sc=(1, 1, 1), sd=5, push=0., half=(1.15, 1.15, .6), spp=170):
    rn = np.random.default_rng(sd); h = np.array(half); P = rn.uniform(-1, 1, (n, 3)) * h * .98 if dist == "u" else np.clip(np.array((.45, .35, .3)) + rn.normal(0, .3, (n, 3)) * (1, 1, .8), -h * .97, h * .97)
    if dist == "n": P[: n // 6] = rn.uniform(-1, 1, (n // 6, 3)) * h * .97
    s = mo(((2.4, 2.7, 7.4), (0, 1.12, 0), 24 if not push else 27), spp)
    for i, (V, T) in enumerate(cells(P, h, sc, gap)):
        c = V.mean(0); s.tris(V + c * push + (0, h[1] * (1 + push) + .02, 0), T, s.ramp[int(rn.integers(0, 13))])
    return s
fig("vfcount")(lambda: [frac(n) for n in (8, 40, 200)])
fig("vfdist")(lambda: [frac(90, k) for k in "un"])
fig("vfoff")(lambda: [frac(40, gap=g, push=p) for g, p in ((.0, 0), (.013, 0), (.05, 0))])
fig("vfscale")(lambda: [frac(60, sc=x) for x in ((1, 1, 1), (1, 7, 1))])
def crack(on, n=46):
    s = mo(((2.0, 3.0, 7.2), (0, .85, 0), 25), 200); o = s.m(base=(.62, .62, .6), rough=.7); inn = s.m(base=(.78, .42, .2), rough=.75); H, W, L = 1.5, .75, 1.2
    def cut(y, z): p = np.array((0, y * 3.1, z * 3.1)); return .22 * y - .1 + (.2 * fbm(p, 3, 4) if on else 0)
    for sg in (-1, 1):
        P = [(sg * .42 + cut(y, z), y, z) for y in np.linspace(0, H, n) for z in np.linspace(-W, W, n)]; s.tris(P, [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(n - 1) for j in range(n - 1)], inn, smooth=False); x = sg * (.42 + L); Q = lambda A: s.tris(A, [(0, 1, 2, 3)], o)
        for a, b in zip(np.linspace(-W, W, n), np.linspace(-W, W, n)[1:]): e = lambda z, y: (sg * .42 + cut(y, z), y, z); Q([e(a, H), e(b, H), (x, H, b), (x, H, a)])
        for a, b in zip(np.linspace(0, H, n), np.linspace(0, H, n)[1:]): Q([(sg * .42 + cut(a, W), a, W), (x, a, W), (x, b, W), (sg * .42 + cut(b, W), b, W)])
        Q([(x, 0, -W), (x, H, -W), (x, H, W), (x, 0, W)])
    return s
fig("vfdet")(lambda: [crack(k) for k in (0, 1)])
# ---- Spline Wrap: mũi tên uốn theo đường
def wpath(t):
    e = cl(t, -9, 9); f = lambda u: np.array((3.0 * (u - .5) * 1.75, 1.1 + .75 * math.sin(u * 2 * math.pi * 1.1 + .3), .8 * math.cos(u * 2 * math.pi)))
    if e < 0: d = f(.001) - f(0); return f(0) + d / .001 * e
    if e > 1: d = f(1) - f(.999); return f(1) + d / .001 * (e - 1)
    return f(e)
def wrap(t0=0., t1=1., seg=120, size=lambda u: 1, twist=lambda u: 0, bent=True, spl=True):
    s = mo(((1.4, 2.8, 9.4), (0, 1.0, 0), 32), 170); T = np.linspace(0, 1, seg + 1); prof = lambda u: .3 if u < .72 else .62 * (1 - (u - .72) / .28) + .015; T = sorted(set(T) | ({.719, .721} if seg > 20 else set())); R = []; up = np.array((0, 1., 0)); G = []
    for u in T:
        if bent: t = t0 + (t1 - t0) * u; p = wpath(t); d = wpath(t + 1e-3) - wpath(t - 1e-3)
        else: p = np.array((-1.5 + 3 * u, 1.1, 0)); d = np.array((1., 0, 0))
        d /= np.linalg.norm(d); n = np.array((0, 1., 0)); n = n - d * (n @ d); n /= np.linalg.norm(n); b = np.cross(d, n); a = twist(u) + D(68); n, b = math.cos(a) * n + math.sin(a) * b, -math.sin(a) * n + math.cos(a) * b; w, k = prof(u) * size(u), .11 * size(u); G.append([p + b * x + n * y for x, y in ((w, k), (-w, k), (-w, -k), (w, -k))])
    G = np.array(G); n = len(G); C = [mix(PAL[0], PAL[2], i / 9) for i in range(10)]; ms = [s.m(base=c, rough=.35) for c in C]
    for i in range(n - 1): m = ms[min(9, int(T[i] * 10))]; s.tris(np.vstack([G[i], G[i + 1]]), [(j, (j + 1) % 4, 4 + (j + 1) % 4, 4 + j) for j in range(4)], m)
    s.tris(G[0], [(0, 1, 2, 3)], ms[0]); s.tris(G[-1], [(3, 2, 1, 0)], ms[9])
    if spl: g = s.m(base=(.08, .09, .12), rough=.8, spec=0); Q = [wpath(t) for t in np.linspace(0, 1, 70)]; [tube(s, a, b, .02, g) for a, b in zip(Q, Q[1:])]
    return s
fig("wrmode")(lambda: [wrap(bent=False), wrap(0, 1), wrap(0, .48)])
fig("wroff")(lambda: [wrap(o, o + .42) for o in (0, .3, .58)])
fig("wrend")(lambda: [wrap(.72, 1.0), wrap(.72, 1.14)])
fig("wrsize")(lambda: [wrap(), wrap(size=lambda u: .15 + 1.0 * u), wrap(size=lambda u: .35 + .9 * math.sin(math.pi * u))])
fig("wrrot")(lambda: [wrap(twist=lambda u, k=k: u * D(k)) for k in (0, 180, 720)])
fig("wrseg")(lambda: [wrap(seg=n, spl=False) for n in (5, 12, 120)])
# ---- Displacer
def plane(n=120, h=.55, f=lambda x, z: 1, sc=.85, smooth=True):
    s = mo(((3.2, 3.5, 7.2), (0, .35, 0), 27), 170); g = np.linspace(-1.75, 1.75, n + 1); P = np.array([(x, .2 + .75 * h + h * f(x, z) * fbm(np.array((x * sc + 7, .5, z * sc + 3)), 3, 3), z) for z in g for x in g]); m = s.m(base=BLUE, rough=.4); k = n + 1; s.tris(P, [(j * k + i, (j + 1) * k + i, (j + 1) * k + i + 1, j * k + i + 1) for j in range(n) for i in range(n)], m, smooth=smooth); return s
fig("dpheight")(lambda: [plane(h=x) for x in (0, .35, 1.0)])
fig("dpseg")(lambda: [plane(n=n, h=.9, smooth=n > 30) for n in (6, 20, 120)])
fig("dpfield")(lambda: [plane(h=1.0), plane(h=1.3, f=lambda x, z: soft((1.35 - rad(x, z)) / .8))])
def torus(k):
    s = mo(((2.6, 3.3, 7.0), (0, .7, 0), 26), 180); A, B = 150, 54; P, N = [], []
    for i in range(A):
        for j in range(B): a, b = 2 * math.pi * i / A, 2 * math.pi * j / B; n = np.array((math.cos(b) * math.cos(a), math.sin(b), math.cos(b) * math.sin(a))); N.append(n); P.append(np.array((1.25 * math.cos(a), 0, 1.25 * math.sin(a))) + .38 * n)
    P, N = np.array(P), np.array(N); h = np.array([abs(fbm(p * 2.3 + 5, 3, 2)) for p in P])[:, None] * .62; d = {0: N * 0, 1: N, 2: P / np.linalg.norm(P, axis=1, keepdims=True), 3: np.tile((0, 1., 0), (len(P), 1))}[k]; P = P + d * h; P[:, 1] -= P[:, 1].min() - .02; s.tris(P, [(i * B + j, i * B + (j + 1) % B, ((i + 1) % A) * B + (j + 1) % B, ((i + 1) % A) * B + j) for i in range(A) for j in range(B)], s.m(base=GOLD, rough=.35), smooth=True); return s
fig("dpdir")(lambda: [torus(k) for k in range(4)])
# ---- Random Field
nf = lambda x, z: soft((noise(x / .8 + 9, z / .8 + 5) - .1) / .8); sp = lambda x, z: soft((1 - rad(x, z) / 2.8) * 2.6)
fig("rfmul")(lambda: [fld(g, h=1.5) for g in (sp, nf, lambda x, z: sp(x, z) * nf(x, z))])
lo = lambda x, z: .35 + .3 * noise(x / 1.5 + 9, z / 1.5 + 5)
fig("rfmap")(lambda: [fld(g, h=1.6) for g in (lo, lambda x, z: soft((lo(x, z) - .4) / .2), lambda x, z: round(soft((lo(x, z) - .4) / .2) * 2) / 2)])
# ---- Dây: PBD một chiều
def rope(kind, n=60, bend=0., stretch=1., length=1.):
    A, B = np.array((-2.1, 2.5, 0)), np.array((2.1, 2.5, 0)); L0 = 5.4 if kind == "hang" else 3.4
    if kind == "hang": t = np.linspace(0, 1, n + 1); p = A + (B - A) * t[:, None]; p[:, 1] -= 1.2 * np.sin(math.pi * t)
    else:  # dầm mềm một đầu ngàm: giải thẳng đường cong cân bằng
        from scipy.integrate import solve_bvp
        x = np.linspace(0, 1, n + 1); y = np.zeros((2, n + 1))
        for w in np.geomspace(.2, bend, 12): r_ = solve_bvp(lambda t, y: np.vstack([y[1], w * (1 - t) * np.cos(y[0])]), lambda a, b: np.array((a[0], b[1])), x, y if y.shape[1] == len(x) else r_.sol(x), max_nodes=20000); y = r_.sol(x)
        th = y[0]; L0 = 2.6; p = np.array((-1.0, 2.75, 0)) + np.vstack([np.zeros(3), np.cumsum(np.stack([np.cos(th), np.sin(th), 0 * th], 1)[:-1] * L0 / n, 0)])
    h = L0 / n * length; v = np.zeros_like(p); fix = [0, n]; keep = p[fix].copy(); dt = 1 / 24 / 10; sb = 60 / n
    for f in range(24 * 12 * 10 if kind == "hang" else 0):
        v[:, 1] -= 9.8 * dt; v *= .996; q = p + v * dt; q[fix] = keep
        for it in range(12):
            for o in (0, 1): i = np.arange(o, n, 2); d = q[i + 1] - q[i]; l = np.linalg.norm(d, axis=1, keepdims=True); c = d * (.5 * stretch * (l - h) / (l + 1e-9)); q[i] += c; q[i + 1] -= c; q[fix] = keep
        w = q[:, 1] < .09; q[w, 1] = .09; v = (q - p) / dt; p = q
    s = mo(((.9, 2.3, 9.0), (0, 1.35, 0), 30), 180); m = s.m(base=(.78, .3, .14), rough=.55); g = s.m(base=(.3, .32, .36), rough=.5)
    for a, b in zip(p, p[1:]): tube8(s, a, b, .075, m)
    [s.sph(x, .0735, m) for x in p]
    if kind == "hang": [s.box((x, 1.3, 0), (.09, 1.3, .09), g) for x in (-2.2, 2.2)]
    else: s.box((-1.25, 1.42, 0), (.28, 1.42, .28), g)
    return s
def tube8(s, a, b, r, m):
    d = b - a; d = d / (np.linalg.norm(d) + 1e-9); u = np.cross(d, (.1, .2, .97)); u /= np.linalg.norm(u); w = np.cross(d, u); N = [math.cos(t) * u + math.sin(t) * w for t in np.linspace(0, 2 * math.pi, 14, endpoint=False)]; P = [a + r * x for x in N] + [b + r * x for x in N]; s.tris(P, [(i, (i + 1) % 14, 14 + (i + 1) % 14, 14 + i) for i in range(14)], m, N=np.array(N + N))
fig("rpseg")(lambda: [rope("hang", n) for n in (4, 10, 60)])
fig("rpbend")(lambda: [rope("arm", 48, bend=b) for b in (1.2, 9, 300)])
fig("rpstr")(lambda: [rope("hang", 40, stretch=k) for k in (1, 0.011)])
fig("rplen")(lambda: [rope("hang", 60, length=k) for k in (.82, 1, 1.3)])
# ---- Symmetry
def craft(parts):
    s = mo(((2.6, 3.7, 7.6), (0, .75, 0), 27), 190); a, b, c = s.m(base=BLUE, rough=.3), s.m(base=GOLD, rough=.35), s.m(base=(.3, .33, .4), rough=.3)
    def put(P, F_, m, sg): Q = np.array(P, float); Q[:, 0] *= sg; s.tris(Q, F_ if sg > 0 else [f[::-1] for f in F_], m)
    for sg in parts:
        put([(0, .55, 2.0), (0, 1.15, .3), (0, 1.05, -1.6), (.42, .75, .2), (.42, .75, -1.6), (.3, .4, .3), (.3, .4, -1.6), (0, .35, .3), (0, .35, -1.6)], [(0, 3, 1), (1, 3, 4, 2), (0, 5, 3), (3, 5, 6, 4), (0, 7, 5), (5, 7, 8, 6), (2, 4, 6, 8)], a, sg)
        put([(.35, .72, .7), (2.1, .82, -.75), (2.1, .82, -1.2), (.35, .72, -1.2), (.35, .6, .7), (2.1, .76, -.75), (2.1, .76, -1.2), (.35, .6, -1.2)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3)], b, sg)
        put([(0, 1.16, .55), (0, 1.36, .05), (0, 1.12, -.6), (.2, 1.0, .1)], [(0, 3, 1), (1, 3, 2)], c, sg)
    return s
def radial(n):
    s = mo(((1.6, 4.6, 6.4), (0, .2, 0), 27), 190); a = s.m(base=BLUE, rough=.3); b = s.m(base=GOLD, rough=.35); g = s.m(base=(.3, .33, .4), rough=.35); s.sph((0, .22, 0), .3, g)
    for i in range(max(n, 1)):
        R = rot("y", 2 * math.pi * i / max(n, 6 if n == 1 else n)); w = min(.36, 1.9 / max(n, 5)); P = [(0.3, .1, -.09), (0.3, .1, .09), (1.1, .1, w), (1.75, .1, 0), (1.1, .1, -w), (.3, .3, -.09), (.3, .3, .09), (1.1, .34, w), (1.75, .22, 0), (1.1, .34, -w)]; P = np.array(P) @ R.T; s.tris(P, [(5, 6, 7, 8, 9), (4, 3, 2, 1, 0)] + [(j, (j + 1) % 5, 5 + (j + 1) % 5, 5 + j) for j in range(5)], a); s.sph(np.array((1.95, .13, 0)) @ R.T, .12, b)
    return s
fig("syplanar")(lambda: [craft((1,)), craft((1, -1))])
fig("syslice")(lambda: [radial(n) for n in (1, 5, 12)])
def weld(on):
    s = mo(((2.2, 3.0, 7.0), (0, .9, 0), 24), 200); m = s.m(base=BLUE, rough=.28)
    def bx(x0, x1, xs):
        X = xs; P, F_, idx = [], [], {}
        def g(*p):
            if p not in idx: idx[p] = len(P); P.append(p)
            return idx[p]
        for a, b in zip(X, X[1:]): F_ += [(g(a, 0., 1.), g(b, 0., 1.), g(b, 2., 1.), g(a, 2., 1.)), (g(b, 0., -1.), g(a, 0., -1.), g(a, 2., -1.), g(b, 2., -1.)), (g(a, 2., 1.), g(b, 2., 1.), g(b, 2., -1.), g(a, 2., -1.)), (g(a, 0., -1.), g(b, 0., -1.), g(b, 0., 1.), g(a, 0., 1.))]
        a, b = X[0], X[-1]; F_ += [(g(a, 0., -1.), g(a, 0., 1.), g(a, 2., 1.), g(a, 2., -1.)), (g(b, 0., 1.), g(b, 0., -1.), g(b, 2., -1.), g(b, 2., 1.))]; Q, G = cc(P, F_, {tuple(sorted((g(0., *A), g(0., *B)))): 99 for A, B in (((0., 1.), (2., 1.)), ((2., 1.), (2., -1.)), ((2., -1.), (0., -1.)), ((0., -1.), (0., 1.)))} if not on else {}, 4); s.tris(np.array(Q) + (0, -.12, 0), G, m, smooth=True)
    if on: bx(-1.4, 1.4, (-1.4, 0., 1.4))
    else: bx(0, 1.4, (0., 1.4)); bx(-1.4, 0, (-1.4, 0.))
    return s
fig("syweld")(lambda: [weld(k) for k in (0, 1)])
# ---- Displacement, Bump
def bh(x, y, sc=1.):  # độ cao gạch 0..1, khớp với texture gạch trong render.c
    u = (x / 2.6 + .5) * sc; v = y / 2.6 * sc; u -= math.floor(u); v -= math.floor(v); ry = v * 8; j = int(ry); rx = u * 4 + (j & 1) * .5; fx = rx - math.floor(rx); fy = ry - j; e = min(min(fx - .045 / 2, 1 - fx + .0225) * 2, min(fy - .045, 1 - fy + .045)); return soft((e - .01) / .07)
def wall(h, n=(260, 260), bump=0., inv=1, cam=((3.1, 2.6, 6.6), (0, 1.25, 0), 25), low=False):
    s = Sc(170); fl = s.m(base=(.42, .43, .45), rough=.9, spec=0); m = s.m(rough=.7, spec=0); s.l.append("mx 1 1 0 1 0"); s.cyc(fl); X = np.linspace(-1.3, 1.3, n[0] + 1); Y = np.linspace(0, 2.6, n[1] + 1); H = np.array([[bh(x, min(y, 2.5999)) for x in X] for y in Y]); rn = np.array([[n3(np.array((x * 9, y * 9, 1.))) for x in X] for y in Y]) if n[0] > 100 else 0; H = H + .12 * rn; P = np.array([(x, y, h * H[j, i]) for j, y in enumerate(Y) for i, x in enumerate(X)]); k = n[0] + 1; N = None
    if bump: gy, gx = np.gradient(H, Y, X); N = np.stack([-gx * bump * inv, -gy * bump * inv, np.ones_like(H)], -1).reshape(-1, 3); N /= np.linalg.norm(N, axis=1, keepdims=True)
    s.tris(P, [(j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i) for j in range(n[1]) for i in range(n[0])], m, smooth=not low, N=N); s.cam(*cam); s.env(0, .45); s.light((-3.8, 4.4, 2.6), (0, 1.2, 0), 1.2, 1.2, (62, 61, 59)); return s
fig("rdscale")(lambda: [wall(h) for h in (0, .06, .2)])
fig("rdsub")(lambda: [wall(.14, n, low=n[0] < 50) for n in ((12, 12), (48, 48), (260, 260))])
fig("bmh")(lambda: [wall(0, bump=b) for b in (0, .05, .2)])
fig("bmflip")(lambda: [wall(0, bump=.13, inv=k) for k in (1, -1)])
def bsph(h=0., bump=0., mid=0., n=230):
    s = ball(spp=170, base=(.55, .53, .5), rough=.55); s.l = [l for l in s.l if not l.startswith("sph")]; P, N = [], []
    for i in range(n + 1):
        for j in range(n): a, b = math.pi * i / n, 2 * math.pi * j / n; N.append((math.sin(a) * math.cos(b), math.cos(a), math.sin(a) * math.sin(b)))
    N = np.array(N); H = np.array([soft(.5 + .75 * fbm(p * 3.2 + 4, 3, 3)) for p in N]); F_ = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(n) for j in range(n)]
    def nor(P): T = np.array([(f[0], f[i], f[i + 1]) for f in F_ for i in (1, 2)]); fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); M = np.zeros_like(P); [np.add.at(M, T[:, k], fn) for k in range(3)]; M[:n] = M[:n].sum(0); M[-n:] = M[-n:].sum(0); M /= np.linalg.norm(M, axis=1, keepdims=True) + 1e-12; return M * np.sign((M * N).sum(1, keepdims=True))
    Q = N * (1 + (H[:, None] - mid) * max(h, bump)) * .85; M = nor(Q); P = Q if h else N * .85; M = M if (h or bump) else N; s.tris(P + (0, .95, 0), F_, 1, N=M); return s
fig("rdrange")(lambda: [bsph(), bsph(h=.4), bsph(h=.4, mid=.5)])
fig("bumpvs")(lambda: [bsph(bump=.3, mid=.5), bsph(h=.3, mid=.5)])
# ---- Sương
def hall(s_, e, g=0., back=False, spp=800):
    s = Sc(spp); w = s.m(base=(.6, .59, .57), rough=.9, spec=0); b = s.m(base=(.2, .36, .62), rough=.6); r = s.m(base=(.7, .28, .16), rough=.7); X, Y, Z = 2.6, 3, 5; q = lambda P: s.tris(P, [(0, 1, 2, 3)], w)
    q([(-X, 0, Z), (X, 0, Z), (X, 0, -3), (-X, 0, -3)]); q([(-X, Y, -3), (X, Y, -3), (X, Y, Z), (-X, Y, Z)]); q([(-X, 0, -3), (X, 0, -3), (X, Y, -3), (-X, Y, -3)]); q([(X, 0, -3), (X, 0, Z), (X, Y, Z), (X, Y, -3)]); q([(-X, 0, Z), (-X, Y, Z), (X, Y, Z), (X, 0, Z)])
    zs = [-2.3, -1.5, -1.2, -.4, -.1, .7, 1.0, 1.8]; q([(-X, 0, Z), (-X, 0, -3), (-X, 1, -3), (-X, 1, Z)]); q([(-X, 2.6, Z), (-X, 2.6, -3), (-X, Y, -3), (-X, Y, Z)])
    for a, c in zip([-3] + zs[1::2], zs[0::2] + [Z]): q([(-X, 1, c), (-X, 1, a), (-X, 2.6, a), (-X, 2.6, c)])
    s.box((.75, .5, -1.3), .5, b, rot("y", D(25)), .06); s.sph((1.6, .38, .1), .38, r); s.cam((.4, 1.5, 4.8), (0, 1.25, -1), 46); s.env(3, .9, 0, 2); s.light((-X + .03, 1.8, -.2), (0, 1.7, -.2), 4, 1.6, (1.1, 1.2, 1.35)); s.sun((-.86, .62, -.16), .4, (8, 7.3, 5.9)); s.l.append(f"fog {s_} {e} {g} 0 .02"); s.o["cl"] = 6; s.o["d"] = 5; s.o["ex"] = 1.0; return s
fig("fgscat")(lambda: [hall(a, .02 + a * .4) for a in (0, .05, .3)])
def pillars(ext, h=0., spp=170):
    s = Sc(spp); fl = s.m(base=(.36, .35, .33), rough=.9, spec=0); c = [s.m(base=mix((.62, .3, .16), (.62, .3, .16), i), rough=.7) for i in range(1)][0]; P = [(-60, 0, 9), (60, 0, 9), (60, 0, -90), (-60, 0, -90)]; s.tris(P, [(0, 1, 2, 3)], fl)
    for i in range(9): [s.box((x, 1.5, 2 - i * 3.0), (.3, 1.5, .3), c, None, .06) for x in (-1.7, 1.7)]
    s.cam((.35, 1.55, 7.6), (0, 1.45, 0), 34); s.env(3, .9); s.sun((-.5, .6, .45), 1, (1.6, 1.5, 1.35)); s.l.append(f"fog {ext} {ext} 0 {h} .34"); s.o["ex"] = .62; return s
fig("fgview")(lambda: [pillars(2.3 / d) for d in (500, 70, 24)])
fig("fgheight")(lambda: [pillars(.06), pillars(.45, .3), pillars(.3, .8)])
def lamp(g):
    s = Sc(900); fl = s.m(base=(.3, .3, .32), rough=.9, spec=0); b = s.m(base=(.2, .22, .26), rough=.6); P = [(-20, 0, 9), (20, 0, 9), (20, 0, -20), (-20, 0, -20)]; s.tris(P, [(0, 1, 2, 3)], fl); s.sph((-.95, .8, .3), .8, b); s.box((1.25, .9, .1), (.45, .9, .45), b, rot("y", D(20)), .06); s.light((0, 2.3, -5), (0, 1.1, 4), 1.1, 1.1, (26, 24, 20)); s.cam((0, 1.35, 8.2), (0, 1.15, 0), 27); s.env(3, .05); s.l.append(f"fog .1 .05 {g} 0 .02"); s.o["cl"] = 8; return s
fig("fgani")(lambda: [lamp(g) for g in (-.5, 0, .6)])
# ---- Octane: glossy, scattering medium, ống kính
fig("gsspec")(lambda: [ball(spp=500, base=(.03, .16, .1), rough=.06, spec=x, ior=1.6) for x in (0, .4, 1)])
def film(t):
    s = ball(spp=700, base=(.015, .016, .02), rough=.16, ior=1.7); j = [k for k, l in enumerate(s.l) if l.startswith("mat")][1]; s.l.insert(j + 1, f"mx 3 {t} 0 0 0"); i = next(k for k, l in enumerate(s.l) if l.startswith("env")); s.l[i] = "env 0 1.5 0 1"; s.light((0, 5.5, .5), (0, 1, 0), 5, 5, (2.2, 2.2, 2.2)); return s
fig("gsfilm")(lambda: [film(t) for t in (0, 260, 520)])
def bok(e): s = row(20, 7, .42, 7, 0, spp=800, bok=True); s.l.append(f"edge {e}"); return s
fig("tledge")(lambda: [bok(e) for e in (1, 5)])
def tower(on):
    s = Sc(200); fl = s.m(base=(.42, .4, .37), rough=.9, spec=0); a = s.m(base=(.75, .73, .7), rough=.7); w = s.m(base=(.12, .2, .32), rough=.15); s.tris([(-60, 0, 20), (60, 0, 20), (60, 0, -60), (-60, 0, -60)], [(0, 1, 2, 3)], fl)
    for x, z, h, k in ((-2.4, -1, 7.2, .95), (.55, -2.2, 9.4, 1.05), (3.3, -.6, 6.0, .9)):
        s.box((x, h / 2, z), (k, h / 2, k), a, None, .01)
        for f in range(int(h / .8) - 1): s.box((x, .95 + f * .8, z), (k * .82, .24, k + .015), w, None, .02)
    s.l.append("sky .6 .7 .85 .12 .26 .6 1 .9 .75"); s.sun((-.55, .7, .5), .4, (2.6, 2.4, 2.1)); s.env(5, .9); s.cam((.5, 1.0, 9.5), (.5, 4.5, 0), 60); s.o["ex"] = .6
    if on: s.l.append("pers 1")
    return s
fig("tlpers")(lambda: [tower(k) for k in (0, 1)])
