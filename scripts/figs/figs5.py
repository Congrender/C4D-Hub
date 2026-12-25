"""Hình đợt năm, cho 30 mục Đào sâu thêm ngày 25/12: uốn, tiện, boolean, dựng lại lưới, làm dày, dán, lún, rung, bám đường, đẩy ra, lan, nhiễu, khớp nối, ramp, noise, chỉnh màu, kim loại, chaos, bloom."""
import hashlib, math, random, os, tempfile
import numpy as np, cv2
from figs import Sc, fig, F, mo, col, rot, D, ball, lit, tube, soft, mix, PAL
from figs2 import cl, smk, sim, rbox, Img
from figs3 import tube8, BLUE, GOLD
from figs4 import grime
TMP = tempfile.gettempdir(); nz = lambda a: np.asarray(a, float) / (np.linalg.norm(a) + 1e-12); Y1 = np.array((0, 1., 0)); LINE = dict(base=(.05, .06, .09), rough=.8, spec=0)
# ---- Texture tính bằng numpy
def H3(i, j, k, sd): h = np.sin(i * 127.1 + j * 311.7 + k * 74.7 + sd * 19.19) * 43758.5453; return h - np.floor(h)
def vn(P, sd=3):  # noise Perlin 0..1
    i = np.floor(P); f = P - i; u = f * f * f * (f * (f * 6 - 15) + 10); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                q = (i[..., 0] + a, i[..., 1] + b, i[..., 2] + c); z = H3(*q, sd) * 2 - 1; t = H3(*q, sd + 31) * 2 * math.pi; w = np.sqrt(1 - z * z); d = (f[..., 0] - a) * w * np.cos(t) + (f[..., 1] - b) * w * np.sin(t) + (f[..., 2] - c) * z
                r = r + d * (u[..., 0] if a else 1 - u[..., 0]) * (u[..., 1] if b else 1 - u[..., 1]) * (u[..., 2] if c else 1 - u[..., 2])
    return np.clip(.5 + r * .95, 0, 1)
def fb(P, o=5, g=.5, sd=3, ab=False):
    r = 0; a = 1; w = 0
    for k in range(o): n = vn(P * 2 ** k + 7.3 * k, sd + k); r = r + a * (np.abs(n * 2 - 1) if ab else n); w += a; a *= g
    return r / w
def wor(P, sd=3):  # khoảng cách tới tâm ô gần nhất, nhì, và mã ô
    i = np.floor(P); f1 = np.full(P.shape[:-1], 9.); f2 = f1.copy(); idd = f1 * 0
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                q = i + (a, b, c); o = np.stack([H3(q[..., 0], q[..., 1], q[..., 2], sd + t) for t in (0, 1, 2)], -1); d = np.linalg.norm(q + o - P, axis=-1); m = d < f1; f2 = np.where(m, f1, np.minimum(f2, d)); f1 = np.where(m, d, f1); idd = np.where(m, H3(q[..., 0], q[..., 1], q[..., 2], sd + 9), idd)
    return f1, f2, idd
def sphere(w=720, h=360): v, u = np.mgrid[0:h, 0:w]; a = (u + .5) / w * 2 * math.pi - math.pi; b = (v + .5) / h * math.pi; return np.stack([np.sin(b) * np.sin(a), np.cos(b), np.sin(b) * np.cos(a)], -1)
def flat(n=520): v, u = np.mgrid[0:n, 0:n]; return (u + .5) / n, (v + .5) / n
def bmp(a):
    a = np.asarray(a, np.float32); a = np.repeat(a[..., None], 3, -1) if a.ndim == 2 else a; f = f"{TMP}/fx{hashlib.md5(a.tobytes()).hexdigest()[:12]}.raw"; a.astype(np.float32).tofile(f); return f"bmp {a.shape[1]} {a.shape[0]} {f}"
def tball(a, use=0, under=None, spp=200, **k):
    s = ball(spp=spp, **{**dict(rough=.75, spec=.15), **k}); j = [i for i, l in enumerate(s.l) if l.startswith("mat")][1]; s.l.insert(j + 1, f"mx 8 0 {use} 0 0"); s.l.insert(0, bmp(a))
    if under: s.l.insert(j + 3, under)
    return s
def card(a, spp=130):
    s = Sc(spp); fl = s.m(base=(.42, .43, .45), rough=.9, spec=0); m = s.m(rough=.7, spec=0); s.l += ["mx 8 1 0 0 0", bmp(a)]; s.cyc(fl); s.tris([(-1.3, 0, 0), (1.3, 0, 0), (1.3, 2.6, 0), (-1.3, 2.6, 0)], [(0, 1, 2, 3)], m); s.cam((.9, 1.7, 7.4), (0, 1.25, 0), 24); s.env(0, .8); s.light((-3.5, 4.5, 4), (0, 1.2, 0), 2.5, 2.5, (11, 10.8, 10.5)); return s
def grad(t, stops, mode="smooth"):
    t = np.clip(t, 0, 1); x = np.array([p for p, _ in stops]); c = np.array([k for _, k in stops], float); i = np.clip(np.searchsorted(x, t, side="right") - 1, 0, len(x) - 2); f = (t - x[i]) / (x[i + 1] - x[i])
    f = np.where(t >= x[-1], 1, 0) if mode == "step" else np.clip(f, 0, 1); f = f * f * (3 - 2 * f) if mode == "smooth" else f; return c[i] * (1 - f[..., None]) + c[i + 1] * f[..., None]
RP = [(0, (.03, .07, .28)), (.5, (.1, .5, .55)), (1, (.95, .62, .16))]
# ---- lưới
def wire(s, P, E, r, m, off=0):
    for a, b in E: tube(s, np.asarray(P[a], float), np.asarray(P[b], float), r, m)
def edges(Fc): return {tuple(sorted((f[i], f[(i + 1) % len(f)]))) for f in Fc for i in range(len(f))}
def gridF(n, m, wrap=False): return [(i * (m + (0 if wrap else 1)) + j, i * (m + (0 if wrap else 1)) + (j + 1) % (m if wrap else m + 9999), (i + 1) * (m + (0 if wrap else 1)) + (j + 1) % (m if wrap else m + 9999), (i + 1) * (m + (0 if wrap else 1)) + j) for i in range(n) for j in range(m)]
def path(s, pts, r, m):
    for a, b in zip(pts, pts[1:]): tube8(s, np.asarray(a, float), np.asarray(b, float), r, m)
    for p in pts[1:-1]: s.sph(p, r, m) if len(pts) < 200 else None
def wbox(s, lo, hi, r, m):
    c = [np.array((x, y, z), float) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
    for i in range(8):
        for b in (1, 2, 4):
            if not i & b: tube(s, c[i], c[i | b], r, m)
def hfield(s, f, m, half=2.6, n=150, y0=0., side=True):
    g = np.linspace(-half, half, n + 1); X, Z = np.meshgrid(g, g); H = f(X, Z) + y0; P = np.stack([X, H, Z], -1).reshape(-1, 3); k = n + 1; s.tris(P, [(j * k + i, (j + 1) * k + i, (j + 1) * k + i + 1, j * k + i + 1) for j in range(n) for i in range(n)], m, smooth=True)
    if side:
        for e in (0, n): q = [(g[i], H[e, i], g[e]) for i in range(k)] + [(g[i], 0, g[e]) for i in range(k)]; s.tris(q, [(i, i + 1, k + i + 1, k + i) for i in range(n)], m); q = [(g[e], H[i, e], g[i]) for i in range(k)] + [(g[e], 0, g[i]) for i in range(k)]; s.tris(q, [(i, i + 1, k + i + 1, k + i) for i in range(n)], m)
# ---- Bend
def bend(deg=0., org=0., y0=0., y1=2.4, mode="lim", keep=True, cage=False, sform=False, cam=None):
    s = mo(cam or ((1.6, 2.2, 8.2), (.45, 1.2, 0), 21), 170); a, b = s.m(base=BLUE, rough=.35), s.m(base=(.62, .74, .9), rough=.35); L = y1 - y0; o = y0 + org * L; A = D(deg); n = 48
    def mp(x, y):
        t = y - o; lo, hi = y0 - o, y1 - o; c = min(max(t, lo), hi)
        if abs(A) < 1e-6 or (mode == "box" and not lo <= t <= hi): return x, y
        if mode == "unl": c = t
        sg = -1 if sform and c < 0 else 1; k = A / L * sg; R = 1 / k * (1 if keep else 1.45); th = c * k; e = t - c; return R - (R - x) * math.cos(th) + e * math.sin(th), o + (R - x) * math.sin(th) + e * math.cos(th)
    hx, hz = .24, .24; R4 = [(-hx, hz), (hx, hz), (hx, -hz), (-hx, -hz)]; P = []
    for i in range(n + 1):
        y = 2.4 * i / n
        for x, z in R4: X, Y = mp(x, y); P.append((X, Y + .03, z))
    for q in range(8): s.tris(P, [(i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j) for i in range(q * 6, q * 6 + 6) for j in range(4)], b if q % 2 else a)
    s.tris(P, [(3, 2, 1, 0), tuple(n * 4 + j for j in range(4))], a)
    if cage: c = s.m(base=(.95, .5, .08), rough=.5); wbox(s, (-.36, y0 + .03, -.36), (.36, y1 + .03, .36), .018, c)
    return s
bc = ((1.6, 2.2, 8.2), (.1, 1.2, 0), 23)
fig("bdstr")(lambda: [bend(k) for k in (0, 50, 120)])
fig("bdmode")(lambda: [bend(75, y0=.6, y1=1.6, mode=k, cage=True) for k in ("lim", "box", "unl")])
fig("bdorg")(lambda: [bend(100, cam=bc), bend(130, org=.5, cam=bc), bend(130, org=.5, sform=True, cam=bc), bend(100, org=1, cam=bc)])
fig("bdkeep")(lambda: [bend(95, keep=k, cam=((1.6, 2.4, 9.2), (.6, 1.4, 0), 22)) for k in (True, False)])
# ---- Lathe
VASE = [(0, .02), (.55, .02), (.6, .1), (.5, .25), (.72, .6), (.95, 1.05), (.9, 1.45), (.55, 1.85), (.42, 2.1), (.5, 2.35), (.58, 2.45), (.5, 2.42), (.36, 2.12), (.48, 1.85), (.82, 1.45), (.87, 1.05), (.65, .62), (.4, .3), (0, .22)]
def dense(p, k=6):
    p = np.array(p); q = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for t in np.linspace(0, 1, k, endpoint=False): q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(q + [p[-1]])
def lathe(ang=360, sub=80, spline=False):
    s = mo(((2.2, 3.4, 7.6), (0, 1.2, 0), 25), 180); m = s.m(base=BLUE, rough=.25); p = dense(VASE); p[:, 0] = np.maximum(p[:, 0], 0); k = len(p); P = [(r * math.sin(a), y, r * math.cos(a)) for a in np.linspace(0, D(ang), sub + 1) for r, y in p]; s.tris(P, [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(sub) for j in range(k - 1)], m, smooth=sub > 24)
    g = s.m(base=(.95, .5, .08), rough=.5); q = [(x + 0 * y, y, 0) for x, y in p]
    if ang < 360 or spline: path(s, [(0, y, r) for r, y in p][::3], .022, g)
    return s
fig("ltang")(lambda: [lathe(a) for a in (15, 200, 360)])
fig("ltsub")(lambda: [lathe(360, n) for n in (6, 16, 90)])
def coil(turn, mov, end=1., x0=.95):
    s = mo(((2.2, 3.2, 8), (0, 1.15, 0), 26), 180); m = s.m(base=GOLD, rough=.25, metal=.6); n = int(60 * turn); r = .17; k = 18; P = []
    for i in range(n + 1):
        t = i / n; a = t * turn * 2 * math.pi; q = 1 + (end - 1) * t; c = np.array((math.sin(a), 0, math.cos(a))); P += [c * (x0 * q + r * q * math.cos(b)) + Y1 * (.2 + mov * t + r * q * math.sin(b)) for b in np.linspace(0, 2 * math.pi, k, endpoint=False)]
    s.tris(P, [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n) for j in range(k)], m, smooth=True)
    for e in (0, n): s.tris(P[e * k:(e + 1) * k], [tuple(range(k))], m)
    return s
fig("ltmov")(lambda: [coil(1, 0), coil(1, .9), coil(5, 2.1)])
fig("ltscl")(lambda: [coil(4, 1.9), coil(4, 1.9, .15)])
# ---- Boolean
def boole(k):
    import manifold3d as mf
    s = mo(((3.4, 3.3, 6.4), (.1, .95, .1), 25), 200); a, b = s.m(base=BLUE, rough=.35), s.m(base=GOLD, rough=.35); C, r = np.array((.8, 1.65, .8)), .85; A = mf.Manifold.cube((1.8, 1.8, 1.8), True).translate((0, .92, 0)); B = mf.Manifold.sphere(r, 96).translate(tuple(C)); M = {0: A + B, 1: A - B, 2: A ^ B, 3: A - B}[k].to_mesh(); P = np.array(M.vert_properties)[:, :3]; T = np.array(M.tri_verts); d = np.abs(np.linalg.norm(P[T] - C, axis=2) - r).max(1) < 2e-3; N = (P - C) / r * (1 if k in (0, 2) else -1)
    s.tris(P, T[~d], a)
    if k < 3: s.tris(P, T[d], b, N=N)
    if k == 2: s.l = [l for l in s.l if not l.startswith("cam")]; s.cam((3.4, 3.3, 6.4), (.45, 1.35, .45), 15)
    return s
fig("bgop")(lambda: [boole(k) for k in range(4)])
# ---- Remesh, Polygon Reduction
def shape(N): N = N / np.linalg.norm(N, axis=1, keepdims=True); return N * (.92 + 1.25 * (fb(N * 1.05 + 4, 2, .35)[:, None] - .5)) + (0, 1.05, 0)
def qsph(n, pull=0.):
    P, Fc, ix = [], [], {}
    def g(q):
        k = tuple(q)
        if k not in ix: ix[k] = len(P); P.append(np.tan(np.array(q) / n * math.pi / 4))
        return ix[k]
    for d in range(3):
        for sg in (-1, 1):
            for i in range(-n, n, 2):
                for j in range(-n, n, 2):
                    f = []
                    for u, v in ((i, j), (i + 2, j), (i + 2, j + 2), (i, j + 2)): q = [0, 0, 0]; q[d] = sg * n; q[(d + 1) % 3] = u; q[(d + 2) % 3] = v; f.append(g(q))
                    Fc.append(tuple(f if sg > 0 else f[::-1]))
    P = np.array(P); P /= np.linalg.norm(P, axis=1, keepdims=True); P = P + pull * nz((.55, .45, .7)); return shape(P), Fc
def hull(n):
    from scipy.spatial import ConvexHull
    r = np.random.default_rng(4); P = r.normal(size=(n, 3)); P /= np.linalg.norm(P, axis=1, keepdims=True); T = ConvexHull(P).simplices; c = P[T]; fl = (np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]) * c.mean(1)).sum(1) < 0; T[fl] = T[fl][:, ::-1]; return shape(P), T
def show(P, Fc, r=.006, smooth=True, base=BLUE):
    s = mo(((1.4, 2.2, 7), (0, 1.02, 0), 21), 170); m = s.m(base=base, rough=.4); L = s.m(**LINE); s.tris(P, [tuple(f) for f in Fc], m, smooth=smooth); wire(s, P, edges([tuple(map(int, f)) for f in Fc]), r, L); return s
fig("rmden")(lambda: [show(*hull(2600)), show(*qsph(22)), show(*qsph(10), r=.009)])
fig("rmmap")(lambda: [show(*qsph(14), r=.008), show(*qsph(14, .72), r=.006)])
def redu(k):
    import fast_simplification as fs
    P, T = hull(4500)
    if k: P, T = fs.simplify(P.astype(np.float32), T.astype(np.int32), target_reduction=k)
    return show(np.array(P, float), T, .005 if not k else .009, False)
fig("prstr")(lambda: [redu(k) for k in (0, .85, .97)])
# ---- Thicken
def thick(lo, hi, vary=None):
    s = mo(((1.9, 2.6, 7.4), (0, .95, 0), 25), 180); m = s.m(base=BLUE, rough=.35); g = s.m(base=(.95, .5, .08), rough=.5); n = 60; A = np.linspace(D(200), D(-20), n + 1); C = np.array((0, .5, 0)); R = 1.15; f = vary or (lambda t: 1); P = []
    for i, a in enumerate(A):
        d = np.array((math.cos(a), math.sin(a), 0)); w = f(i / n)
        for rr, z in ((R + lo * w, .8), (R + hi * w, .8), (R + hi * w, -.8), (R + lo * w, -.8)): P.append(C + d * rr + (0, .08, z))
    s.tris(P, [(i * 4 + j, (i + 1) * 4 + j, (i + 1) * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4) for i in range(n) for j in range(4)], m); s.tris(P, [(0, 1, 2, 3), (n * 4 + 3, n * 4 + 2, n * 4 + 1, n * 4)], m)
    path(s, [C + R * np.array((math.cos(a), math.sin(a), 0)) + (0, .08, .83) for a in A[::2]], .02, g); return s
fig("tkpos")(lambda: [thick(-.3, 0), thick(-.15, .15), thick(0, .3)])
fig("tkth")(lambda: [thick(-t, 0) for t in (.02, .12, .4)])
fig("tkmap")(lambda: [thick(-.24, 0), thick(-.34, 0, lambda t: math.sin(math.pi * t) ** 1.2 + .04)])
# ---- Shrinkwrap
def shrink(k=1., mode="z", md=9.):
    s = mo(((3.0, 2.4, 7.0), (0, 1.1, .35), 25), 190); g = s.m(base=(.66, .66, .67), rough=.6); a, b = s.m(base=BLUE, rough=.4), s.m(base=(.8, .87, .95), rough=.4); C = np.array((0, 1.1, 0)); r = 1.1; s.sph(C, r, g); n = 40; X = np.linspace(-.75, .75, n + 1); P = []
    for y in X:
        for x in X:
            p = np.array((x, 1.1 + y, 1.45)); q = p
            if mode == "z" and x * x + y * y < (r * .985) ** 2: q = np.array((x, 1.1 + y, math.sqrt((r * 1.012) ** 2 - x * x - y * y)))
            if mode == "c": q = C + nz(p - C) * r * 1.012
            P.append(p + (q - p) * k if np.linalg.norm(q - p) <= md else p)
    Fc = [(i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j) for i in range(n) for j in range(n)]; N = np.zeros((len(P), 3)); PA = np.array(P)
    for f in Fc: v = np.cross(PA[f[1]] - PA[f[0]], PA[f[3]] - PA[f[0]]); N[list(f)] += v
    N /= np.linalg.norm(N, axis=1, keepdims=True); ck = lambda q: (q // n // 5 + q % n // 5) % 2
    s.tris(P, [f for q, f in enumerate(Fc) if ck(q)], a, N=N); s.tris(P, [f for q, f in enumerate(Fc) if not ck(q)], b, N=N); return s
fig("skstr")(lambda: [shrink(k, "c") for k in (0, .5, 1)])
fig("skmode")(lambda: [shrink(1, k) for k in ("z", "c")])
fig("skmd")(lambda: [shrink(1, "c", md) for md in (.36, .44, 9)])
# ---- Collision Deformer
def dent(rest=0., rim=0., wd=.35):
    s = Sc(220); fl = s.m(base=(.5, .5, .51), rough=.9, spec=0); s.cyc(fl, z=-7, r=4); s.cam((.9, 6.2, 6.6), (0, .25, .1), 31); s.env(0, .35); s.light((-6.5, 2.6, -.6), (0, .4, 0), 1.6, 1.6, (62, 60, 57)); m = s.m(base=(.6, .66, .75), rough=.8, spec=.1); b = s.m(base=GOLD, rough=.3); C = np.array((1.3, 1.05, .1)); r = .62; px = lambda t: (-2.2 + 3.5 * t, .1 + .55 * np.sin((1 - t) * 5.2)); T = np.linspace(0, 1, 60)
    def f(X, Z):
        h = np.zeros_like(X); rm = np.zeros_like(X)
        for t in T:
            x, z = px(t); z = z; k = 1. if t > .995 else (1 - rest) ** ((1 - t) * 40) if rest < 1 else 0; d = np.hypot(X - x, Z - z); dep = np.sqrt(np.maximum(r * r - d * d, 0)) - .16; h = np.minimum(h, np.where(d < math.sqrt(r * r - .0256), -np.maximum(dep, 0) * k, 0)); e = math.sqrt(r * r - .0256); rm = np.maximum(rm, np.where(d > e, k * rim * np.exp(-((d - e - wd * .3) / wd) ** 2 * 3), 0) if rim > 0 else 0)
            if rim < 0: h = np.minimum(h, np.where(d > e, k * rim * np.exp(-((d - e) / wd) ** 2 * 2), 0))
        return h + np.where(h < -1e-4, 0, rm) + .7
    hfield(s, f, m, 2.5, 170); s.sph((px(1)[0], .7 + .16 + .012, px(1)[1]), r, b); return s
fig("cdrest")(lambda: [dent(k, .1) for k in (0, .07, 1)])
fig("cdrim")(lambda: [dent(0, 0), dent(0, .13), dent(0, -.16, .55)])
# ---- Jiggle
def jelly(a=.0, base=True, sq=0.):
    s = mo(((.8, 2.0, 7.6), (0, .85, 0), 24), 240); pl = s.m(base=(.8, .8, .8), rough=.3); m = s.m(base=(.85, .2, .16), rough=.12, sss=.55, rad=(.25, .06, .04)); n, k = 40, 72; P = []
    for r, y0, y1 in ((1.45, .02, .1),): Q = [(r * math.cos(t), y, r * math.sin(t)) for y in (y0, y1) for t in np.linspace(0, 2 * math.pi, 60, endpoint=False)]; s.tris(Q, [(i, 60 + i, 60 + (i + 1) % 60, (i + 1) % 60) for i in range(60)] + [tuple(range(119, 59, -1))], pl)
    H = 1.45
    for i in range(n + 1):
        t = i / n; y = H * math.sin(t * math.pi / 2) ** .8 if t < 1 else H; r = (1.0 - .18 * y / H) * (1 - max(0, (t - .62) / .38) ** 3.2); r = max(r, 0) + .05 * math.cos(0); w = (y / H) ** 1.5 if base else .75 + .25 * y / H
        for th in np.linspace(0, 2 * math.pi, k, endpoint=False): q = r * (1 + .06 * math.cos(8 * th) * (1 - t)); P.append((q * math.cos(th) - a * w, .11 + y * (1 - sq * a) + .16 * a * w * math.cos(th), q * math.sin(th)))
    s.tris(P, [(i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)] + [tuple(n * k + j for j in range(k - 1, -1, -1))], m, smooth=True); return s
fig("jgst")(lambda: [jelly(a, sq=.12) for a in (.72, .34, .08)])
fig("jgmap")(lambda: [jelly(.62, False), jelly(.62, True, .1)])
# ---- đường dẫn
def plane_(s, p, f, u, ma, mb, k=.42):
    f = nz(f); u = nz(np.asarray(u) - f * (np.asarray(u) @ f)); r = np.cross(f, u); T = lambda a, b, c: p + k * (a * f + b * u + c * r)
    s.tris([T(1.1, 0, 0), T(-.9, 0, .32), T(-.9, 0, -.32), T(-.9, .3, 0), T(-.9, -.12, 0)], [(0, 3, 1), (0, 2, 3), (0, 1, 4), (0, 4, 2), (1, 3, 2), (1, 2, 4)], ma); s.tris([T(.3, .02, 0), T(-.65, .02, 1.15), T(-.85, .02, 1.15), T(-.6, .02, 0), T(-.65, .02, -1.15), T(-.85, .02, -1.15), T(.3, -.05, 0), T(-.65, -.05, 1.15), T(-.85, -.05, 1.15), T(-.6, -.05, 0), T(-.65, -.05, -1.15), T(-.85, -.05, -1.15)], [(0, 1, 2, 3), (0, 3, 5, 4), (6, 9, 8, 7), (6, 10, 11, 9), (0, 6, 7, 1), (0, 4, 10, 6), (1, 7, 8, 2), (4, 5, 11, 10), (2, 8, 9, 3), (3, 9, 11, 5)], ma); s.tris([T(-.45, .1, .03), T(-.95, .75, .03), T(-.98, .1, .03), T(-.45, .1, -.03), T(-.95, .75, -.03), T(-.98, .1, -.03)], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2)], mb)
def alg(tan):
    s = mo(((.8, 5.2, 7.2), (0, .6, .1), 30), 170); L = s.m(**LINE); a, b = s.m(base=BLUE, rough=.35), s.m(base=GOLD, rough=.35); g = lambda t: np.array((2.3 * math.cos(t), .75 + .35 * math.sin(2 * t), 1.5 * math.sin(t))); path(s, [g(t) for t in np.linspace(0, 2 * math.pi, 120)], .022, L)
    for i in range(5): t = 2 * math.pi * i / 5 + .5; plane_(s, g(t), g(t - .01) - g(t + .01) if tan else np.array((1., 0, 0)), Y1, a, b, .6)
    return s
fig("alt")(lambda: [alg(k) for k in (0, 1)])
def loop(rail):
    s = mo(((1.4, 2.2, 9.4), (0, 1.55, 0), 24), 170); L = s.m(**LINE); a, b = s.m(base=BLUE, rough=.35), s.m(base=GOLD, rough=.35); R = 1.15
    def g(t):  # t 0..1: vào thẳng, một vòng, ra thẳng
        if t < .28: return np.array((-2.9 + t / .28 * 2.9, .4, -.25)), np.array((0, .4 + R, 0))
        if t > .72: return np.array(((t - .72) / .28 * 2.9, .4, .25)), np.array((0, .4 + R, 0))
        q = (t - .28) / .44; th = q * 2 * math.pi; return np.array((R * math.sin(th), .4 + R - R * math.cos(th), -.25 + .5 * q)), None
    path(s, [g(t)[0] for t in np.linspace(0, 1, 140)], .022, L)
    for t in (.1, .36, .5, .64, .9):
        p = g(t)[0]; f = g(t + .004)[0] - g(t - .004)[0]; c = np.array((0, .4 + R, 0)); u = (c - p if .28 < t < .72 else Y1) if rail else (Y1 if abs(nz(f)[1]) < .97 else (0, 0, 1)); plane_(s, p, f, u, a, b, .55)
    if rail: q = s.m(base=(.8, .16, .1), rough=.5); path(s, [g(t)[0] + (nz(np.array((0, .4 + R, 0)) - g(t)[0]) if .28 < t < .72 else Y1) * .38 for t in np.linspace(0, 1, 140)], .016, q)
    return s
fig("alrail")(lambda: [loop(k) for k in (0, 1)])
def over(k):
    s = mo(((.6, 3.2, 8.2), (.15, .8, 0), 31), 170); L = s.m(**LINE); a, b = s.m(base=BLUE, rough=.35), s.m(base=GOLD, rough=.35); e = s.m(base=(.8, .16, .1), rough=.5); g = lambda t: np.array((-2.5 + 3.9 * t, .8 + .55 * math.sin(t * 4.6), 0)); path(s, [g(t) for t in np.linspace(0, 1, 80)], .022, L); [s.sph(g(t), .065, e) for t in (0, 1)]
    if k == 0: p, f = g(.22), g(.23) - g(.21)
    if k == 1: f = g(1) - g(.99); p = g(1) + nz(f) * .95
    if k == 2: p, f = g(1), g(1) - g(.99)
    plane_(s, p, f, Y1, a, b, .72); return s
fig("alover")(lambda: [over(k) for k in range(3)])
def vib(f, tint=BLUE):
    s = mo(((.5, 1.9, 8.8), (0, 1.15, 0), 26), 150); L = s.m(base=(.45, .46, .48), rough=.9, spec=0); m = s.m(base=tint, rough=.35); X = np.linspace(-2.05, 2.05, 240); path(s, [(-2.2, 1.15, 0), (2.2, 1.15, 0)], .012, L); Q = [(x, 1.15 + f((x + 2.05) / 4.1), 0) for x in X]; path(s, Q, .05, m); g = s.m(base=GOLD, rough=.3); s.sph(Q[-1], .16, g); return s
n1 = lambda t, sd=0: (vn(np.array([[t * 1., 3.3, sd * 5.1]]), 5)[0] - .5) * 2
fig("vbreg")(lambda: [vib(lambda t: .6 * math.sin(t * 6 * 2 * math.pi)), vib(lambda t: .95 * n1(t * 13))])
fig("vbamp")(lambda: [vib(lambda t, a=a: a * n1(t * 9)) for a in (.15, .55, 1.2)])
fig("vbfreq")(lambda: [vib(lambda t, k=k: .8 * n1(t * k + 2)) for k in (4, 11, 30)])
# ---- Push Apart
def push(k="none", rad=.3, n=70, spp=170):
    s = mo(((1.8, 6.0, 7.6), (0, .0, .15), 37), spp); rn = np.random.default_rng(6); P = rn.normal(size=(n, 2)) * (1.15, .85); r = np.full(n, .3); on = np.ones(n, bool)
    if k == "push":
        for _ in range(160):
            for i in range(n): d = P[i] - P; L = np.hypot(*d.T) + 1e-6; w = np.maximum(2 * rad - L, 0); w[i] = 0; P[i] += (d / L[:, None] * w[:, None]).sum(0) * .3
    if k == "hide":
        for i in range(n): on[i] = not any(on[j] and np.hypot(*(P[i] - P[j])) < 2 * rad for j in range(i))
    if k == "scale":
        for i in range(n): L = np.hypot(*(P[i] - P).T); L[i] = 9; r[i] = min(.3, max(.03, L.min() / 2))
    for i in range(n):
        if on[i]: s.sph((P[i][0], r[i], P[i][1]), r[i], col(s, i / n))
    return s
fig("pamode")(lambda: [push(k) for k in ("none", "push", "hide", "scale")])
fig("parad")(lambda: [push("push", r) for r in (.16, .3, .37)])
# ---- Freeze: vùng lan
def grow(t, ns):
    s = mo(((3.4, 5.4, 7.4), (0, .1, .1), 28), 150); n = 34; g = 4.2 / n
    for i in range(n):
        for j in range(n):
            x, z = (i - n / 2 + .5) * g, (j - n / 2 + .5) * g; d = math.hypot(x + .5, z - .3); a = d * (1 + ns * 2.2 * (fb(np.array([[x * 1.4 + 5, 2, z * 1.4 + 5]]), 3)[0] - .5)); w = cl((t - a) / .28 + .5); s.box((x, .06 + .09 * w, z), (g * .44, .06 + .09 * w, g * .44), col(s, w), None, .1)
    return s
fig("frtime")(lambda: [grow(t, 1) for t in (.18, .95, 1.8)])
fig("frnoise")(lambda: [grow(1.25, k) for k in (0, 1.35)])
# ---- Turbulence
def curl(P, sc, sd=2):
    e = .02; n = lambda q, k: vn(q * sc + 13 * k, sd + k); d = lambda k, a: (n(P + np.eye(3)[a] * e, k) - n(P - np.eye(3)[a] * e, k)) / (2 * e) / sc; return np.stack([d(2, 1) - d(1, 2), d(0, 2) - d(2, 0), d(1, 0) - d(0, 1)], -1)
def smoke_(st, sc, n=90):
    s = mo(((.8, 2.3, 8.6), (0, 1.5, 0), 31), 150); rn = np.random.default_rng(3); a = rn.uniform(0, 6.28, n); r = np.sqrt(rn.uniform(0, 1, n)) * .32; P = np.stack([r * np.cos(a), np.full(n, .05), r * np.sin(a)], -1); Q = [P]
    for t in range(56): v = rn.normal(size=(n, 3)) * 1.5 if sc == 0 else curl(P, sc) * 1.5; w = min(1, t / 26); P = P + (np.array((0, 1., 0)) + v * st * w) * .045; P[:, 1] = np.maximum(P[:, 1], .03); Q.append(P)
    Q = np.array(Q)
    for i in range(n): m = col(s, i / n); [tube(s, Q[t, i], Q[t + 1, i], .012, m) for t in range(56)]; s.sph(Q[-1, i], .045, m)
    return s
fig("tbstr")(lambda: [smoke_(k, 1.3) for k in (0, .8, 1.9)])
fig("tbscale")(lambda: [smoke_(1., k) for k in (0, 3.6, .8)])
# ---- Connector
def hinge(a):
    s = mo(((2.6, 2.6, 7.6), (.1, 1.2, .3), 26), 180); w = s.m(base=(.7, .7, .71), rough=.7); d = s.m(base=BLUE, rough=.35); g = s.m(base=GOLD, rough=.3, metal=.7); [s.box((x, 1.25, 0), (.12, 1.25, .16), w) for x in (-.95, .95)]; s.box((0, 2.6, 0), (1.07, .12, .16), w); R = rot("y", D(-a)); s.box(np.array((-.8, 1.22, 0)) + R @ (.8, 0, 0), (.79, 1.2, .05), d, R); [tube8(s, np.array((-.81, y - .12, .06)), np.array((-.81, y + .12, .06)), .055, g) for y in (.5, 1.95)]; s.sph(np.array((-.8, 1.22, 0)) + R @ (1.42, 0, .12), .08, g); return s
fig("cthinge")(lambda: [hinge(a) for a in (0, 50, 110)])
def balls(a, b):
    s = mo(((1.4, 2.5, 7.4), (0, 1.25, 0), 26), 180); w = s.m(base=(.7, .7, .71), rough=.7); d = s.m(base=BLUE, rough=.35); g = s.m(base=GOLD, rough=.25, metal=.7); C = np.array((0, 2.0, 0)); s.box((0, 2.5, 0), (.9, .1, .4), w); tube8(s, np.array((0, 2.42, 0)), C, .1, w); s.sph(C, .23, g); v = rot("y", b) @ np.array((math.sin(a), -math.cos(a), 0)); tube8(s, C, C + v * 1.15, .07, d); R = np.array((nz(np.cross(-v, (0, 0, 1.))), -v, np.cross(nz(np.cross(-v, (0, 0, 1.))), -v))).T; s.box(C + v * 1.4, .28, d, R)
    n = 40; L = s.m(base=(.45, .46, .48), rough=.9, spec=0); q = [C + np.array((math.sin(D(40)) * math.cos(t), -math.cos(D(40)), math.sin(D(40)) * math.sin(t))) * 1.4 for t in np.linspace(0, 2 * math.pi, n + 1)]; path(s, q, .012, L); return s
fig("ctball")(lambda: [balls(a, b) for a, b in ((0, 0), (D(38), .5), (D(38), 2.8))])
def slide(t, a=0.):
    s = mo(((1.6, 2.8, 7.8), (0, .85, 0), 26), 180); w = s.m(base=(.7, .7, .71), rough=.5); d = s.m(base=BLUE, rough=.35); g = s.m(base=GOLD, rough=.3, metal=.7); tube8(s, np.array((-2., .95, 0)), np.array((2., .95, 0)), .09, g); [s.box((x, .55, 0), (.09, .55, .3), w) for x in (-2, 2)]; s.box((t, .95, 0), (.42, .42, .42), d, rot("x", a)); return s
fig("ctslide")(lambda: [slide(-1.3), slide(0), slide(1.3, D(38))])
def wheel(h):
    s = mo(((3.6, 1.9, 6.6), (.1, .95, 0), 25), 180); w = s.m(base=(.62, .63, .66), rough=.5); d = s.m(base=(.06, .06, .07), rough=.6); g = s.m(base=GOLD, rough=.3, metal=.7); b = s.m(base=BLUE, rough=.35); s.box((-.45, 2.0, 0), (.75, .16, .7), b); n, k = 48, 16; C = np.array((.45, .62 + h, 0)); P = [C + np.array((.17 * math.sin(q), (.45 + .17 * math.cos(q)) * math.sin(t), (.45 + .17 * math.cos(q)) * math.cos(t))) for t in np.linspace(0, 2 * math.pi, n, endpoint=False) for q in np.linspace(0, 2 * math.pi, k, endpoint=False)]; s.tris(P, [(i * k + j, i * k + (j + 1) % k, (i + 1) % n * k + (j + 1) % k, (i + 1) % n * k + j) for i in range(n) for j in range(k)], d, smooth=True); tube8(s, C - (.1, 0, 0), C + (.12, 0, 0), .33, w); [s.tris([C + np.array((x, .33 * math.sin(t), .33 * math.cos(t))) for t in np.linspace(0, 2 * math.pi, 40, endpoint=False)], [tuple(range(40))], w) for x in (.12, -.1)]; tube8(s, C, C * (0, 1, 0) + (-.35, 0, 0), .06, w); y0, y1 = C[1], 1.85; path(s, [(-.35 + .17 * math.cos(t * 6.283 * 6), y0 + (y1 - y0) * t, .17 * math.sin(t * 6.283 * 6)) for t in np.linspace(0, 1, 150)], .035, g)
    if h > .05: s.box((.45, h / 2, 0), (.4, h / 2, .5), w)
    return s
fig("ctwheel")(lambda: [wheel(0), wheel(.42)])
def fixed(k):
    s = mo(((2.0, 3.0, 7.8), (.15, .75, .1), 29), 180); a, b = s.m(base=BLUE, rough=.35), s.m(base=(.32, .56, .82), rough=.35); g = s.m(base=(.85, .16, .1), rough=.4)
    P = [(-1.3, .3), (-.65, .3), (0, .3), (.65, .3), (1.3, .3)]
    for i in range(5):
        for j in range(3):
            c = np.array((-1.3 + .65 * i, .32 + .62 * j, 0)); R = np.eye(3)
            if k and i >= 2 and j >= 1: c = np.array(((0, .35, .2, .95, 1.65)[i], .32, .85 * j + (.0 if i % 2 else .22))); R = rot("y", .7 * i + j) @ rot("x", .0)
            s.box(c, (.3, .29, .3), a if (i + j) % 2 else b, R)
            if not k or (i < 2 or j == 0):
                if i < 4 and (not k or i < 1 or j == 0): s.sph(c + (.325, 0, .3), .06, g)
    return s
fig("ctfix")(lambda: [fixed(k) for k in (0, 1)])
# ---- Pyro Output
fig("pych")(lambda: [smk(sim(144), dens=1.1, sky=.05, ex=.5), smk(sim(144), dens=1.1, te=1.1, em=2.6, sky=.02, ex=.7, li=.05)])
# ---- Extrude (công cụ)
def shell(grp, off=.42):
    s = mo(((1.4, 3.0, 7.8), (0, .95, 0), 25), 180); m = s.m(base=(.66, .67, .69), rough=.5); b = s.m(base=BLUE, rough=.35); n = 9; R, z = 1.15, .75; A = [D(180 - 20 * i) for i in range(n + 1)]; u = lambda a: np.array((math.cos(a), math.sin(a), 0)); P = lambda r, a, q: u(a) * r + (0, .05, q)
    for i in range(n): a, c = A[i], A[i + 1]; s.tris([P(R, a, z), P(R, c, z), P(R, c, -z), P(R, a, -z)], [(0, 1, 2, 3)], m); s.tris([P(0, a, z), P(R, a, z), P(R, c, z)], [(0, 2, 1)], m)
    for i in range(2, 7):
        a, c = A[i], A[i + 1]; nn = u((a + c) / 2) * off
        if grp: t = [P(R + off, a, z), P(R + off, c, z), P(R + off, c, -z), P(R + off, a, -z)]
        else: t = [P(R, a, z) + nn, P(R, c, z) + nn, P(R, c, -z) + nn, P(R, a, -z) + nn]
        o = [P(R, a, z), P(R, c, z), P(R, c, -z), P(R, a, -z)]; s.tris(o + t, [(4, 5, 6, 7)] + [(j, (j + 1) % 4, 4 + (j + 1) % 4, 4 + j) for j in range(4) if not (grp and ((j == 1 and i < 6) or (j == 3 and i > 2)))], b)
    return s
fig("etgrp")(lambda: [shell(k) for k in (1, 0)])
def city(v):
    s = mo(((4.4, 4.8, 7.2), (0, .55, 0), 26), 160); rn = random.Random(5); n = 9; g = .42
    for i in range(n):
        for j in range(n): h = 1.3 * (1 - v * rn.random()); s.box(((i - 4) * g, h / 2, (j - 4) * g), (g * .47, h / 2 + .01, g * .47), col(s, h / 1.3), None, .04)
    return s
fig("etvar")(lambda: [city(v) for v in (0, .6, 1)])
# ---- Ramp
def rmap(k):
    u, v = flat(); v = 1 - v; t = [u, v, (u + v) / 2, np.arctan2(v - .5, u - .5) / (2 * math.pi) % 1, np.hypot(u - .5, v - .5) * 2][k]; return card(grad(t, RP))
fig("rpmap")(lambda: [rmap(k) for k in range(5)])
R4 = [(0, (.03, .07, .28)), (.25, (.1, .5, .55)), (.5, (.95, .62, .16)), (.75, (.75, .12, .08)), (1, (.75, .12, .08))]
fig("rpint")(lambda: [card(grad(flat()[0], R4, k)) for k in ("smooth", "lin", "step")])
def rns(a): u, v = flat(); return card(grad(u + a * (fb(np.stack([u * 7, v * 7, u * 0 + 2], -1), 4) - .5), R4, "step"))
fig("rpnoise")(lambda: [rns(a) for a in (0, .18, .7)])
# ---- Noise
S3 = lambda: sphere()
ct = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
g2 = lambda t: .03 + .75 * np.clip(t, 0, 1) ** 1.6
def ntype(k):
    P = S3() * 2.6 + 11
    if k == 0: return g2(ct(fb(P, 5), .3, .72))
    if k == 1: return g2(ct(fb(P, 5, ab=True), .08, .62))
    a, b, i = wor(P * .8)
    if k == 2: return g2(1 - ct(a, .05, .85))
    if k == 3: return g2(ct(b - a, .02, .1))
fig("mntype")(lambda: [tball(ntype(k)) for k in range(4)])
fig("mnoct")(lambda: [tball(g2(ct(fb(S3() * 2.3 + 11, o, .62), .28, .72))) for o in (1, 3, 7)])
fig("mncol")(lambda: [tball(grad(ct(fb(S3() * 2.3 + 11, 5), .36, .64), [(0, a), (1, b)])) for a, b in (((.03, .03, .03), (.8, .8, .8)), ((.3, .1, .04), (.12, .32, .36)))])
def nbump(k):
    s = ball(spp=420, base=(.45, .05, .05), rough=.12); s.l = [l for l in s.l if not l.startswith("sph")]; n, m = 260, 520; b = np.linspace(0, math.pi, n + 1)[:, None]; a = np.linspace(0, 2 * math.pi, m, endpoint=False)[None]; N = np.stack([np.sin(b) * np.sin(a), np.cos(b) * np.ones_like(a), np.sin(b) * np.cos(a)], -1).reshape(-1, 3); r = np.random.default_rng(2); M = N + (r.normal(size=N.shape) * k); M /= np.linalg.norm(M, axis=1, keepdims=True); s.tris(N + (0, 1, 0), [(i * m + j, (i + 1) * m + j, (i + 1) * m + (j + 1) % m, i * m + (j + 1) % m) for i in range(n) for j in range(m)], 1, N=M); return s
fig("mnbump")(lambda: [nbump(k) for k in (0, .16)])
# ---- AO, Curvature
W8 = (.8, .8, .79); G4 = (.3, .3, .31)
fig("aodist")(lambda: [grime(r, 1.25, 0, W8) for r in (.12, .5, 3.)])
fig("aofall")(lambda: [grime(.6, k, 0, W8) for k in (.55, 1.1, 2.6)])
fig("cvmode")(lambda: [grime(.16, 1.7, k, G4 if k else W8) for k in (1, 0)])
fig("cvrad")(lambda: [grime(r, 1.7, 1, G4) for r in (.05, .16, .5)])
# ---- Phơi sáng, chỉnh màu
fig("pxf")(lambda: [lit(1.4, 28, ex=x, amb=.16) for x in (.35, 1, 2.8)])
def tile():
    P = sphere(); u = (np.arctan2(P[..., 0], P[..., 2]) / math.pi + 1) * 6; v = np.arccos(np.clip(P[..., 1], -1, 1)) / math.pi * 6; i, j = np.floor(u), np.floor(v); f = np.stack([u - i, v - j], -1); d = np.hypot(f[..., 0] - .5, f[..., 1] - .5); C = np.array([(.72, .2, .1), (.86, .6, .18), (.12, .42, .38), (.1, .2, .5)]); c = C[(i + 2 * j).astype(int) % 4]; e = C[(i + 2 * j + 2).astype(int) % 4]; return np.where((d < .3)[..., None], e, c)
def ccr(f): c = tile() ** (1 / 2.2); return tball(np.clip(f(c), 0, 1) ** 2.2, spp=150)
def hsv(c, h=0, s=1): x = cv2.cvtColor(c.astype(np.float32), cv2.COLOR_RGB2HSV); x[..., 0] = (x[..., 0] + h * 360) % 360; x[..., 1] = np.clip(x[..., 1] * s, 0, 1); return cv2.cvtColor(x, cv2.COLOR_HSV2RGB)
fig("ccgam")(lambda: [ccr(lambda c, g=g: c ** (1 / g)) for g in (.5, 1, 1.8)])
fig("cccon")(lambda: [ccr(lambda c, k=k: .5 + (c - .5) * k) for k in (.4, 1, 2.1)])
fig("cchue")(lambda: [ccr(lambda c, h=h: hsv(c, h)) for h in (0, .25, .6)])
fig("ccsat")(lambda: [ccr(lambda c, k=k: hsv(c, 0, k)) for k in (0, .5, 1)])
fig("cclev")(lambda: [ccr(lambda c, k=k: c * k) for k in (.45, 1, 1.35)])
# ---- Metallic
fig("omspec")(lambda: [ball(spp=300, base=c, metal=1, rough=.18) for c in ((1, .71, .29), (.95, .5, .34), (.94, .93, .9))])
def ommap(k):
    s = ball(spp=300, base=(.95, .72, .4), metal=1, rough=.2); j = [i for i, l in enumerate(s.l) if l.startswith("mat")][1]; from figs import mat; s.l[j + 1:j + 1] = [f"mx 5 {k} 0 0 0", mat(base=(.3, .1, .035), rough=.75, spec=.3)]; return s
fig("ommap")(lambda: [ommap(k) for k in (1, .5, 0)])
fig("omrgh")(lambda: [ball(spp=400, base=(.94, .93, .9), metal=1, rough=r) for r in (.03, .28, .6)])
def rust():
    from figs import mat
    m = ct(fb(S3() * 1.7 + 4, 6, .58), .47, .53); return tball(m, 2, mat(base=(.3, .1, .035), rough=.85, spec=.2), 300, base=(.8, .8, .82), metal=1, rough=.22)
fig("omrust")(lambda: [ball(spp=300, base=(.8, .8, .82), metal=1, rough=.22), rust()])
# ---- Octane Noise
def oc4(k):
    P = S3() * 2.2 + 9
    if k == 0: return g2(ct(vn(P * 1.6), .15, .85))
    if k == 1: return g2(ct(fb(P * 1.2, 5, ab=True), .1, .6))
    a, b, i = wor(P)
    if k == 2: return g2(1 - ct(a, .1, .75))
    return g2(i)
fig("ontype")(lambda: [tball(oc4(k)) for k in range(4)])
fig("onoct")(lambda: [tball(g2(ct(fb(S3() * 2.6 + 3, o, .6), .28, .72))) for o in (1, 3, 8)])
fig("onome")(lambda: [tball(g2(ct(fb(S3() * 2.6 + 3, 6, g), .26, .74))) for g in (.2, .5, .85)])
fig("oncon")(lambda: [tball(g2(np.clip(.5 + (fb(S3() * 2.6 + 3, 5) - .5) * k, 0, 1))) for k in (.8, 2.6, 14)])
# ---- Falloff
VW = nz(np.array((0, 1.75, 6.2)) - np.array((0, 1, 0)))
def fall(k=0, sk=3.):
    P = S3()
    if k == 0: t = 1 - np.clip(P @ VW, 0, 1); t = t ** (sk / 2)
    if k == 1: t = np.clip(P[..., 1], 0, 1)
    if k == 2: t = P[..., 1] * .5 + .5
    return tball(grad(t, [(0, (.03, .07, .25)), (1, (.95, .93, .88))], "lin"), rough=.8, spec=.1)
fig("ofmode")(lambda: [fall(k) for k in range(3)])
fig("ofskew")(lambda: [fall(0, k) for k in (.7, 2.6, 9)])
# ---- Chaos Texture
def src(n=512, plank=False):
    u, v = flat(n); tc = lambda a, b, f, r: np.stack([np.cos(a * 6.2832) * r, np.sin(a * 6.2832) * r, b * 0 + f], -1)
    P = np.stack([u * 7, v * 7, u * 0], -1)
    if plank: w = v * 6; j = np.floor(w); g = fb(np.stack([u * 2.5 + j * 9, w * 9, j], -1), 4); c = grad(ct(g, .25, .75), [(0, (.2, .09, .035)), (1, (.55, .32, .15))]) * (.75 + .5 * H3(j, j * 0, j * 0, 4))[..., None]; return c * np.where(np.abs(w - j - .5) > .47, .25, 1)[..., None]
    g = fb(P, 5); c = grad(ct(g, .25, .75), [(0, (.07, .12, .03)), (.5, (.16, .22, .07)), (1, (.27, .27, .1))]); d = np.hypot(u - .3, v - .35); c = c * (1 - .9 * np.exp(-(d / .13) ** 4))[..., None]; d = np.hypot(u - .72, v - .7); return c + np.exp(-(d / .085) ** 4)[..., None] * (.75, .3, .04)
def chaos(on=1, gs=1., rotate=1, ex=5., show_=0, plank=False, rep=4.):
    N = 1500; T = src(plank=plank); n = len(T); u, v = flat(N); X, Y = u * rep, v * rep; smp = lambda a, b: T[(b % 1 * n).astype(int) % n, (a % 1 * n).astype(int) % n]
    if not on: O = smp(X, Y)
    else:
        q = 2.2 / gs; a, b = X * q - Y * q / math.sqrt(3), Y * q * 2 / math.sqrt(3); i, j = np.floor(a), np.floor(b); f, g = a - i, b - j; up = f + g > 1; V_ = [(i + up, j + up, np.where(up, f + g - 1, 1 - f - g)), (i + 1, j, np.where(up, 1 - g, f)), (i, j + 1, np.where(up, 1 - f, g))]; O = 0; W = 0
        for a, b, w in V_:
            w = np.maximum(w, 1e-4) ** ex; h1, h2, h3 = (H3(a, b, a * 0, t) for t in (1, 2, 3)); th = (h3 * 2 - 1) * math.pi * rotate; cx, cy = X, Y; c = smp(cx * np.cos(th) - cy * np.sin(th) + h1, cx * np.sin(th) + cy * np.cos(th) + h2)
            if show_: c = c * .35 + grad(H3(a, b, a * 0, 7), RP) * .65
            O = O + c * w[..., None]; W = W + w
        O = O / W[..., None]
    s = Sc(120); m = s.m(rough=.9, spec=0); s.l += ["mx 8 2 0 0 0", bmp(O)]; s.tris([(-4, 0, 4), (4, 0, 4), (4, 0, -4), (-4, 0, -4)], [(0, 1, 2, 3)], m); s.cam((0, 5.4, 5.2), (0, 0, .15), 36); s.env(3, .7); s.light((-4, 6, 2), (0, 0, 0), 3, 3, (8, 7.9, 7.5)); return s
fig("chvs")(lambda: [chaos(0), chaos(1)])
fig("chgrid")(lambda: [chaos(1, k) for k in (.35, 1, 2.4)])
fig("chhex")(lambda: [chaos(1, 1.3, show_=1, ex=14), chaos(1, 1.3)])
fig("chrot")(lambda: [chaos(1, 1.2, 1, plank=True, rep=3), chaos(1, 1.2, 0, plank=True, rep=3)])
fig("chexp")(lambda: [chaos(1, 1.3, ex=k) for k in (1, 5, 40)])
# ---- Hiệu ứng sau render
NEON = {}
def neon(f):  # render một lần, lọc nhiễu, rồi mới thêm hiệu ứng
    def go():
        if 0 not in NEON: import figs; NEON[0] = cv2.fastNlMeansDenoisingColored(figs.draw(neon0()).clip(0, 255).astype(np.uint8), None, 6, 8, 5, 15).astype(np.float32)
        return cv2.imencode(".png", np.clip(f(NEON[0]) + .5, 0, 255).astype(np.uint8)[..., ::-1])[1].tobytes()
    return Img(go)
def neon0(spp=2400):
    s = Sc(spp); fl = s.m(base=(.3, .3, .32), rough=.35, spec=.6); w = s.m(base=(.35, .34, .36), rough=.9, spec=0); e = s.m(emis=(16, 5, 1.6)); c = s.m(emis=(1.6, 7, 14)); a = s.m(base=(.8, .8, .8), rough=.3, metal=1); s.tris([(-8, 0, 8), (8, 0, 8), (8, 0, -1.6), (-8, 0, -1.6)], [(0, 1, 2, 3)], fl); s.tris([(-8, 0, -1.6), (8, 0, -1.6), (8, 6, -1.6), (-8, 6, -1.6)], [(0, 1, 2, 3)], w)
    q = [np.array((-.9 + .85 * math.cos(t), 1.5 + .85 * math.sin(t), -1.3)) for t in np.linspace(0, 2 * math.pi, 60)]; path(s, q, .05, e); path(s, [(.5, .75, -1.3), (1.05, 2.25, -1.3), (1.6, .75, -1.3)], .05, c); s.sph((.35, .42, .2), .42, a); s.box((-1.5, .32, .3), .32, w, rot("y", .4), .06); s.cam((0, 1.55, 6.6), (0, 1.15, 0), 26); s.env(3, .05); s.light((-3, 4, 4), (0, 1, 0), 1.5, 1.5, (2.2, 2.2, 2.4)); return s
def hot(a, c): L = a.max(-1, keepdims=True) / 255; return a * np.clip((L - c) / max(1 - c, .02), 0, 1)
def bloom(a, p, c=.8, K=(6, 18, 44)): k = a.shape[1] / 400; h = hot(a, c); b = sum(cv2.GaussianBlur(h, (0, 0), s * k) * w for s, w in zip(K, (.8, 1., 1.3))); return np.clip(a + b * p * .3, 0, 255)
def glare(a, p, rays=3, ang=0, bl=1.):
    k = a.shape[1] / 400; yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; h = hot(a, .9) * sum(np.exp(-((xx - u * a.shape[1]) ** 2 + (yy - v * a.shape[0]) ** 2) / (7 * k) ** 2) for u, v in ((.715, .17), (.31, .16), (.54, .67)))[..., None].astype(np.float32); n = int(230 * k) | 1; o = a.copy()
    for r in range(rays):
        t = D(ang) + math.pi * r / rays; K = np.zeros((n, n), np.float32); x = np.arange(n) - n // 2; xs, ys = np.round(n // 2 + x * math.cos(t)).astype(int), np.round(n // 2 + x * math.sin(t)).astype(int); K[ys, xs] = np.exp(-np.abs(x) / (46 * k)); K = cv2.GaussianBlur(K, (0, 0), bl * k); K /= K.sum(); o += cv2.filter2D(h, -1, K) * p
    return np.clip(o, 0, 255)
fig("ppbloom")(lambda: [neon(lambda a, p=p: bloom(a, p)) for p in (0, .55, 1.9)])
fig("ppcut")(lambda: [neon(lambda a, c=c: bloom(a, 1.1, c)) for c in (0, .9)])
fig("ppglare")(lambda: [neon(lambda a, r=r, g=g: glare(bloom(a, .15), 9, r, g)) for r, g in ((1, 0), (2, 45), (4, 0))])
def ca(a, k):
    h, w = a.shape[:2]; o = a.copy()
    for c, s in ((0, 1 + k), (2, 1 - k)): M = np.float32([[s, 0, (1 - s) * w / 2], [0, s, (1 - s) * h / 2]]); o[..., c] = cv2.warpAffine(a[..., c], M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return o
fig("ppca")(lambda: [neon(lambda a, k=k: ca(bloom(a, .3), k)) for k in (0, .022)])
# ---- Image Texture
gl_ = lambda: ct(fb(S3() * 1.5 + 6, 5), .4, .6)
fig("ocinv")(lambda: [tball(.05 + .7 * (1 - gl_() if k else gl_()), 1, spp=500, base=(.1, .22, .5), rough=.3, spec=1) for k in (0, 1)])
# ---- Bevel Deformer: Use Angle
def bang(on):
    s = mo(((2.4, 3.6, 6.6), (0, .85, 0), 19), 190); m = s.m(base=BLUE, rough=.28); n = 14; b = .13; R = 1.05; H = 1.6; v = [np.array((R * math.cos(t), R * math.sin(t))) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    def poly(r):
        w = [q * r / R for q in v]
        if on: return w
        o = []
        for i in range(n): p, q, z = w[i - 1], w[i], w[(i + 1) % n]; L = np.linalg.norm(p - q); f = min(.3, b / L); o += [q + (p - q) * f, q + (z - q) * f]
        return o
    C = [(R - b, H), (R, H - b), (R, b), (R - b, 0)]; rg = [[(x, y + .02, z) for x, z in poly(r)] for r, y in C]; k = len(rg[0]); P = [p for r in rg for p in r]; s.tris(P, [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(3) for j in range(k)] + [tuple(range(k - 1, -1, -1))], m)
    L = s.m(base=(.95, .5, .08), rough=.5); [wire(s, P, [(i * k + j, i * k + (j + 1) % k) for j in range(k)], .009, L) for i in (0, 1)]
    if not on: wire(s, P, [(k + j, 2 * k + j) for j in range(k)], .009, L)
    return s
fig("bvang")(lambda: [bang(k) for k in (0, 1)])
