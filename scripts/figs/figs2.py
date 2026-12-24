"""Hình đợt hai: sweep, bevel, chữ, field thẳng, step, vật cứng, vải, bóng bay, hạt, khói, texture, trời, camera imager, kính."""
import math, os, random, subprocess, io, tempfile
import numpy as np
from PIL import Image
from figs import Sc, fig, F, mo, col, rot, D, still, lit, ball, fld, grid, soft, cc, tube, hf
SMOKE = os.environ.get("SMOKE", "/home/claude/smoke"); TMP = tempfile.gettempdir()
class Img:  # ảnh có sẵn, không qua bộ render polygon
    def __init__(s, f): s.f = f
cl = lambda x, a=0., b=1.: max(a, min(b, x))
# ---- Sweep
def path(t): return np.array((3.0 * (t - .5) * 1.7, 1.25 + 1.0 * math.sin(t * 2 * math.pi * 1.25 + .4) * (1 - .15 * t), .9 * math.cos(t * 2 * math.pi)))
def sweep(cs, scale=lambda t: 1, twist=lambda t: 0, t0=0, t1=1, n=150, spp=160, ghost=False):
    s = mo(((1.6, 2.7, 9.4), (.05, 1.1, 0), 32), spp); m = s.m(base=(.2, .42, .8), rough=.3); flat = len(cs) < 20; P, R = [], []; T = np.linspace(t0, t1, n); up = np.array((0, 0, 1.))
    for t in T:
        p = path(t); d = path(t + 1e-3) - path(t - 1e-3); d /= np.linalg.norm(d); up = up - d * (up @ d); up /= np.linalg.norm(up); b = np.cross(d, up); a = twist(t); u, w = math.cos(a) * up + math.sin(a) * b, -math.sin(a) * up + math.cos(a) * b; k = scale(t); P.append([p + k * (x * u + y * w) for x, y in cs])
    k = len(cs); P = np.array(P).reshape(-1, 3)
    if flat:
        for j in range(k): idx = [(i * k + j) for i in range(n)] + [(i * k + (j + 1) % k) for i in range(n)]; s.tris(P[idx], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], m, smooth=True)
    else: s.tris(P, [(i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n - 1) for j in range(k)], m, smooth=True)
    for r, q in ((0, P[:k]), (n - 1, P[-k:])): c = q.mean(0); s.tris(np.vstack([q, c]), [(j, (j + 1) % k, k) for j in range(k)], m)
    if ghost:
        g = s.m(base=(.08, .09, .12), rough=.8, spec=0); Q = [path(t) for t in np.linspace(0, 1, 60)]; [tube(s, a, b, .022, g) for a, b in zip(Q, Q[1:])]
    return s
circ = [(.3 * math.cos(a), .3 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 28, endpoint=False)]; sq = [(.27, .27), (-.27, .27), (-.27, -.27), (.27, -.27)]; star = [((.42 if i % 2 == 0 else .19) * math.cos(i * math.pi / 5), (.42 if i % 2 == 0 else .19) * math.sin(i * math.pi / 5)) for i in range(10)]
fig("swprof")(lambda: [sweep(circ), sweep(sq), sweep(star)])
fig("swscale")(lambda: [sweep(circ), sweep(circ, scale=lambda t: 1.02 - t), sweep(circ, scale=lambda t: .35 + .75 * abs(math.sin(t * math.pi * 3)))])
fig("swgrow")(lambda: [sweep(circ, t1=x, ghost=True) for x in (.3, .65, 1)])
fig("swrot")(lambda: [sweep(sq, twist=lambda t, k=k: t * k) for k in (0, 2 * math.pi, 8 * math.pi)])
# ---- Bevel: khối hộp có cạnh bo n đoạn
def rbox(s, c, h, b, n, m, ten=1., R=None, smooth=True):
    b = max(b, 1e-4); ax = [-h] + [-(h - b) - b * math.tan(a) for a in np.linspace(math.pi / 4, 0, n + 1)][1:] + [h - b + b * math.tan(a) for a in np.linspace(0, math.pi / 4, n + 1)]; ax = sorted(set(round(x, 9) for x in ax)); k = len(ax)
    for d in range(3):
        for sg in (-1, 1):
            P = []
            for v in ax:
                for u in ax:
                    q = [0, 0, 0]; q[d] = sg * h; q[(d + 1) % 3] = u; q[(d + 2) % 3] = v; q = np.array(q, float); i = np.clip(q, -(h - b), h - b); e = q - i; L = np.linalg.norm(e); e = e / L if L > 1e-9 else e
                    l1 = np.abs(e).sum() if L > 1e-9 else 1; f = (1 / l1 + (1 - 1 / l1) * ten) if ten >= 0 else (1 / l1 + (1 - 1 / l1) * ten); P.append(i + e * b * f)
            P = np.array(P); P = P @ np.asarray(R).T if R is not None else P; F_ = [(y * k + x, y * k + x + 1, (y + 1) * k + x + 1, (y + 1) * k + x) for y in range(k - 1) for x in range(k - 1)]; F_ = F_ if sg > 0 else [f[::-1] for f in F_]; s.tris(P + np.array(c), F_, m, smooth=smooth and n >= 6)
def bv(b, n, ten=1., spp=200):
    s = mo(((3.6, 3.3, 6.2), (0, .95, 0), 25), spp); m = s.m(base=(.2, .42, .8), rough=.25); rbox(s, (0, 1.0, 0), 1, b, n, m, ten); return s
fig("bvoff")(lambda: [bv(b, 8) for b in (.001, .12, .42)])
fig("bvsub")(lambda: [bv(.36, n) for n in (1, 2, 8)])
fig("bvten")(lambda: [bv(.36, 10, t) for t in (-1, 0, 1)])
def bvsol(k):
    xs = [-1, 1] if k == 0 else [-1, -.72, .72, 1]; P, Fc, idx = [], [], {}
    def g(p):
        if p not in idx: idx[p] = len(P); P.append(p)
        return idx[p]
    n = len(xs)
    for d in range(3):
        for sg in (-1, 1):
            for a in range(n - 1):
                for b in range(n - 1):
                    f = []
                    for u, v in ((xs[a], xs[b]), (xs[a + 1], xs[b]), (xs[a + 1], xs[b + 1]), (xs[a], xs[b + 1])): q = [0, 0, 0]; q[d] = sg; q[(d + 1) % 3] = u; q[(d + 2) % 3] = v; f.append(g(tuple(map(float, q))))
                    Fc.append(tuple(f if sg > 0 else f[::-1]))
    s = mo(((3.6, 3.3, 6.2), (0, .95, 0), 25), 200); m = s.m(base=(.2, .42, .8), rough=.25); Q, G = cc(P, Fc, {}, 4); s.tris(np.array(Q) + (0, 1 if k else .85, 0), G, m, smooth=True)
    e = s.m(base=(.95, .55, .12), rough=.5); seen = {tuple(sorted((f[i], f[(i + 1) % 4]))) for f in Fc for i in range(4)}; [tube(s, np.array(P[a]) + (0, 1, 0), np.array(P[b]) + (0, 1, 0), .014, e) for a, b in seen]; return s
fig("bvsol")(lambda: [bvsol(k) for k in (0, 1)])
# ---- Chữ 3D
def glyphs(txt, size=1.):
    from matplotlib.textpath import TextPath
    from matplotlib.font_manager import FontProperties
    fp = FontProperties(family="DejaVu Sans", weight="bold"); x = 0; r = []
    ex = lambda t: TextPath((0, 0), t, size=100, prop=fp).get_extents().x1
    for ch in txt:
        adv = (ex("|" + ch + "|") - ex("||")) * size / 100 + (.03 * size)
        r.append((x, adv, [] if ch == " " else [np.asarray(p)[:-1] * size / 100 for p in TextPath((0, 0), ch, size=100, prop=fp).to_polygons()])); x += adv
    return r, x
def glyph(s, polys, m, X, depth=.24):
    import mapbox_earcut as ec
    ar = lambda p: .5 * np.sum(p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1]); ps = [np.asarray(p, float) for p in polys if len(p) > 2 and abs(ar(np.asarray(p))) > 1e-5]
    if not ps: return
    big = np.sign(ar(max(ps, key=lambda p: abs(ar(p))))); outer = [p for p in ps if np.sign(ar(p)) == big]; holes = [p for p in ps if np.sign(ar(p)) != big]
    for o in outer:
        hs = [h for h in holes if (o.min(0) <= h.min(0) + 1e-6).all() and (o.max(0) >= h.max(0) - 1e-6).all()]; rings = [o] + hs; V = np.vstack(rings); T = np.array(ec.triangulate_float64(V, np.cumsum([len(q) for q in rings]).astype(np.uint32))).reshape(-1, 3); n = len(V)
        fr, bk = np.c_[V, np.full(n, depth / 2)], np.c_[V, np.full(n, -depth / 2)]; fcs = []
        for t in T: a, b, c = V[t[0]], V[t[1]], V[t[2]]; t = t if (b - a)[0] * (c - a)[1] - (b - a)[1] * (c - a)[0] > 0 else t[::-1]; fcs += [tuple(t), tuple(int(i) + n for i in t[::-1])]
        s.tris(X(np.vstack([fr, bk])), fcs, m); i0 = 0
        for q in rings: k = len(q); Q = np.vstack([np.c_[q, np.full(k, depth / 2)], np.c_[q, np.full(k, -depth / 2)]]); s.tris(X(Q), [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], m)
def text(lines, f, size=1.05, spp=170, cam=((1.0, 1.9, 8.4), (0, 1.3, 0), 33)):
    """f(chỉ số chữ, tổng, dòng, từ, tâm dòng, tâm từ, tâm chữ) -> (tâm xoay, ma trận, dời, phóng, màu 0..1)"""
    s = mo(cam, spp); tot = sum(len(l.replace(" ", "")) for l in lines); n = 0
    for li, l in enumerate(lines):
        G, w = glyphs(l, size); y0 = (len(lines) - 1 - li) * size * 1.18 + .3; wi = 0; words = []; cur = []
        for g, ch in zip(G, l):
            if ch == " ": words.append(cur); cur = []
            else: cur.append(g)
        words.append(cur)
        for wd in words:
            wc = np.array(((wd[0][0] + wd[-1][0] + wd[-1][1]) / 2 - w / 2, y0 + size * .37, 0))
            for x, a, polys in wd:
                lc = np.array((x + a / 2 - w / 2, y0 + size * .37, 0)); piv, R, tr, sc, c = f(n, tot, li, wi, np.array((0, y0 + size * .37, 0)), wc, lc); off = np.array((x - w / 2, y0, 0))
                if sc > .02: glyph(s, polys, col(s, c), lambda V, R=R, piv=piv, tr=tr, sc=sc, off=off: ((V + off - piv) * sc) @ np.asarray(R).T + piv + np.array(tr))
                n += 1
            wi += 1
    return s
I3 = np.eye(3); L2 = ["MOVE IT", "NOW"]
fig("txlv")(lambda: [text(L2, f) for f in (lambda n, t, l, w, a, b, c: (np.array((0, 1.3, 0)), rot("y", D(38)), (0, 0, 0), 1, .1), lambda n, t, l, w, a, b, c: (b, rot("y", D(38)), (0, 0, 0), 1, (w + 2 * l) / 2), lambda n, t, l, w, a, b, c: (c, rot("y", D(38)), (0, 0, 0), 1, n / (t - 1)))])
fig("txax")(lambda: [text(["GROW"], lambda n, t, l, w, a, b, c, k=k: (c + np.array((0, -.39 * k, 0)), I3, (0, 0, 0), .35 + .65 * n / (t - 1), n / (t - 1)), size=1.5, cam=((.8, 1.7, 8.4), (0, .9, 0), 32)) for k in (0, 1)])
fig("lftxt")(lambda: [text(["REVEAL"], lambda n, t, l, w, a, b, c, k=k: ((lambda q: (c, rot("x", D(90) * (1 - q)), (0, .9 * (1 - q), 0), q, q))(soft((k * (t + 2.5) - n) / 2.5))), size=1.25, cam=((.6, 1.7, 8.4), (0, 1, 0), 34)) for k in (.3, .62, 1)])
# ---- Linear Field, Step
fig("lflen")(lambda: [fld(lambda x, z, L=L: soft(.5 - x / L), h=1.5) for L in (.3, 2.2, 5.5)])
fig("lfdir")(lambda: [fld(g, h=1.5) for g in (lambda x, z: soft(.5 - x / 3.4), lambda x, z: soft(.5 + z / 3.4), lambda x, z: soft(.5 - (x - z) / 4.8))])
def stp(f, k=0, n=13):
    s = mo(((1.0, 3.3, 9.6), (0, 1.0, 0), 31 if k < 2 else 27))
    for i in range(n):
        t = f(i / (n - 1))
        if k == 0: s.box((-3.1 + i * 6.2 / (n - 1), .24 + 2 * t, 0), .2, col(s, t))
        elif k == 1: s.box((-3.1 + i * 6.2 / (n - 1), .02 + .19 * (1 + 1.6 * t) * .62, 0), .19 * (.45 + .72 * t), col(s, t))
        else: a = t * 2 * math.pi * 1.1; s.box((.95 * math.cos(a), .12 + i * .185, .95 * math.sin(a)), (.62, .07, .26), col(s, t), rot("y", -a))
    return s
fig("stspl")(lambda: [stp(f) for f in (lambda t: t, lambda t: t * t * (3 - 2 * t), lambda t: math.sin(math.pi * t))])
fig("stpar")(lambda: [stp(lambda t: t, 0), stp(lambda t: t, 1), stp(lambda t: t, 2, 15)])
fig("stgap")(lambda: [stp(lambda t: t), stp(lambda t: min(1, math.floor(t * 12 / 3 + 1e-6) / 4))])
# ---- Rigid Body: tính quỹ đạo rồi vẽ nhiều thời điểm
def bounce(e):
    s = mo(((0, 2.2, 9.6), (0, 1.3, 0), 32), 200); y, v, x, dt, g = 2.75, 0, -2.9, 1 / 240, 9.8; k = 0; T = []
    while x < 3.1 and k < 900:
        v -= g * dt; y += v * dt; x += 2.15 * dt
        if y < .24: y = .24; v = -v * e; v = 0 if abs(v) < .25 else v
        if k % 32 == 0: T.append((x, y))
        k += 1
    for i, (x, y) in enumerate(T): s.sph((x, y, 0), .24, col(s, i / (len(T) - 1)))
    return s
fig("rbbounce")(lambda: [bounce(e) for e in (0, .55, .9)])
def slope(mu):
    s = mo(((1.4, 2.8, 9), (-.1, 1.0, 0), 31), 200); w = s.m(base=(.72, .72, .72), rough=.7); a = D(24); R = rot("z", -a); s.box((-.6, 1.15, 0), (2.3, .09, 1), w, R); s.box((-2.5, .95, 0), (.09, .95, .9), w)
    acc = 9.8 * (math.sin(a) - mu * math.cos(a)); n = 6
    for i in range(n):
        t = i * .23; d = .5 * max(0, acc) * t * t * 1.35; L = -1.75 + d
        if L < 2.05: p = np.array((-.6, 1.15, 0)) + R @ np.array((L, .09 + .27, 0)); s.box(p, .27, col(s, i / (n - 1)), R)
        elif L < 3.1: s.box((1.75 + (L - 2.05) * 1.2, .27, 0), .27, col(s, i / (n - 1)))
        if acc <= 0: break
    return s
fig("rbfric")(lambda: [slope(m) for m in (0, .3, .8)])
# ---- Vải: lò xo khoảng cách (PBD)
def drape(bend, stretch, steps=170, n=72, spp=200):
    S = 3.7; g = np.stack(np.meshgrid(np.linspace(-S / 2, S / 2, n), np.linspace(-S / 2, S / 2, n), indexing="ij"), -1).reshape(-1, 2); a = D(17); g = g @ np.array(((math.cos(a), -math.sin(a)), (math.sin(a), math.cos(a)))); p = np.c_[g[:, 0], np.full(n * n, 2.28), g[:, 1]]; rn = np.random.default_rng(1); p[:, 1] += rn.normal(0, .002, n * n); v = np.zeros_like(p); id_ = np.arange(n * n).reshape(n, n); h = S / (n - 1); sets = []
    def add(A, B, L, k): sets.append((A.ravel(), B.ravel(), L, k))
    for o in (0, 1): add(id_[o:-1:2, :], id_[o + 1::2, :], h, stretch); add(id_[:, o:-1:2], id_[:, o + 1::2], h, stretch)
    for o in (0, 1): add(id_[o:-1:2, :-1], id_[o + 1::2, 1:], h * 2 ** .5, stretch * .6); add(id_[o:-1:2, 1:], id_[o + 1::2, :-1], h * 2 ** .5, stretch * .6)
    for q, bk in ((2, bend), (4, bend * .8), (8, bend * .6)):
        for o in range(2 * q):
            A, B = np.arange(o, n - q, 2 * q), None
            for j in range(1): 
                if len(A): add(id_[A, :], id_[A + q, :], h * q, bk); add(id_[:, A], id_[:, A + q], h * q, bk)
    C, r = np.array((0, 1.12, 0)), 1.0; dt = 1 / 24 / 8
    for f in range(steps * 8):
        v[:, 1] -= 9.8 * dt; v *= .9985; q = p + v * dt
        for it in range(3):
            for A, B, L, k in sets:
                if k <= 0: continue
                d = q[B] - q[A]; l = np.linalg.norm(d, axis=1, keepdims=True) + 1e-9; c = d * (.5 * k * (l - L) / l); q[A] += c; q[B] -= c
            d = q - C; l = np.linalg.norm(d, axis=1); m = l < r + .035; q[m] = C + d[m] / l[m, None] * (r + .035); q[m] = q[m] * .7 + p[m] * .3 if it == 2 else q[m]; w = q[:, 1] < .03; q[w, 1] = .03; q[w, 0] = p[w, 0]; q[w, 2] = p[w, 2]
        v = (q - p) / dt; sp = np.linalg.norm(v, axis=1, keepdims=True); v *= np.minimum(1, 7 / (sp + 1e-9)); p = q
    s = mo(((1.6, 3.5, 8.6), (0, .95, 0), 25), spp); m = s.m(base=(.72, .2, .16), rough=.75, spec=.3); s.sph(C, .985, s.m(base=(.7, .7, .7), rough=.6)); Fc = [(id_[i, j], id_[i + 1, j], id_[i + 1, j + 1], id_[i, j + 1]) for i in range(n - 1) for j in range(n - 1)]; s.tris(p, Fc, m, smooth=True); return s
fig("clbend")(lambda: [drape(b, 1) for b in (.9, .06, 0)])
fig("clstr")(lambda: [drape(.004, k) for k in (1, .012)])
def pillow(op, n=30, spp=200):
    P, idx, Fc = [], {}, []
    def g(i, j, t):
        k = (i, j, 0 if i in (0, n) or j in (0, n) else t)
        if k not in idx: idx[k] = len(P); P.append(((i / n - .5) * 3, .95 + .012 * (1 if t else -1) * (0 if i in (0, n) or j in (0, n) else 1), (j / n - .5) * 3))
        return idx[k]
    for t in (0, 1):
        for i in range(n):
            for j in range(n): f = (g(i, j, t), g(i, j + 1, t), g(i + 1, j + 1, t), g(i + 1, j, t)); Fc.append(f if t else f[::-1])
    p = np.array(P); p0 = p.copy(); T = np.array([(f[0], f[i], f[i + 1]) for f in Fc for i in (1, 2)]); E = np.array(sorted({tuple(sorted((f[i], f[(i + 1) % 4]))) for f in Fc for i in range(4)} | {tuple(sorted((f[0], f[2]))) for f in Fc} | {tuple(sorted((f[1], f[3]))) for f in Fc})); L = np.linalg.norm(p[E[:, 0]] - p[E[:, 1]], axis=1); cnt = np.bincount(E.ravel(), minlength=len(p))[:, None]
    for k in range(900 if op else 0):
        a, b, c = p[T[:, 0]], p[T[:, 1]], p[T[:, 2]]; fn = np.cross(b - a, c - a); N = np.zeros_like(p); [np.add.at(N, T[:, i], fn) for i in range(3)]; p = p + N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9) * op * min(1, k / 300)
        for _ in range(6): d = p[E[:, 1]] - p[E[:, 0]]; l = np.linalg.norm(d, axis=1); q = d * ((l - L) / (l + 1e-9) * .5)[:, None]; q[l < L] *= .15; dl = np.zeros_like(p); np.add.at(dl, E[:, 0], q); np.add.at(dl, E[:, 1], -q); p = p + dl / cnt * 1.6
    p[:, 1] += .02 - p[:, 1].min(); s = mo(((2.6, 3.0, 7.0), (0, .6, 0), 32), spp); m = s.m(base=(.86, .55, .18), rough=.35); s.tris(p, Fc, m, smooth=True); return s
fig("clball")(lambda: [pillow(x) for x in (0, .0025, .011)])
# ---- Hạt
def dots(P, C, r=.055, cam=((2.6, 3.0, 8.4), (0, 1.4, 0), 30), extra=None, spp=130):
    s = mo(cam, spp); V, Fc = [], []; t = (1 + 5 ** .5) / 2; ico = np.array([(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]) / math.sqrt(1 + t * t); fc = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    for k in range(13):
        sel = [i for i, c in enumerate(C) if int(cl(c) * 12 + .5) == k]
        if sel: V = np.vstack([ico * (r if np.isscalar(r) else r[i]) + P[i] for i in sel]); N = np.vstack([ico] * len(sel)); s.tris(V, [tuple(a + 12 * j for a in f) for j in range(len(sel)) for f in fc], s.ramp[k], N=N)
    if extra: extra(s)
    return s
def emit(shape="Rectangle", direct="axis", var=0., life=None, mode="cont", T=1.5, rate=300, sp=1.7, sd=3):
    rn = random.Random(sd); P, C = [], []; n = int(rate * T)
    for i in range(n):
        age = {"cont": rn.random() * T, "shot": T * .62, "pulse": min(T, (i % 4) * T / 3.6 + rn.random() * .06)}[mode]
        if life and age > life: continue
        o = {"Rectangle": lambda: np.array((rn.uniform(-.9, .9), .3, rn.uniform(-.9, .9))), "Sphere": lambda: (lambda d: d / np.linalg.norm(d) * .75 * rn.random() ** (1 / 3))(np.array([rn.gauss(0, 1) for _ in range(3)])) + (0, .85, 0), "Point": lambda: np.array((0, .3, 0.))}[shape]()
        if direct == "axis": d = np.array((0, 1., 0))
        elif direct == "cone": th = rn.random() * 2 * math.pi; q = math.sqrt(rn.random()) * math.tan(D(22)); d = np.array((q * math.cos(th), 1, q * math.sin(th))); d /= np.linalg.norm(d)
        else: d = np.array([rn.gauss(0, 1) for _ in range(3)]); d /= np.linalg.norm(d)
        p = o + d * sp * (1 + var * rn.uniform(-1, 1)) * age
        if p[1] > .03: P.append(p); C.append(age / T)
    return P, C
fig("ptshape")(lambda: [dots(*emit(k, "axis" if k != "Point" else "cone", T=1.25)) for k in ("Rectangle", "Sphere", "Point")])
fig("ptdir")(lambda: [dots(*emit("Point" if d != "axis" else "Rectangle", d, T=1.3), cam=((2.6, 2.6, 8.4), (0, 1.2 if d != "rand" else .4, 0), 27)) for d in ("axis", "cone", "rand")])
fig("ptvar")(lambda: [dots(*emit("Rectangle", "axis", v, None, "shot", rate=190, T=1.8, sp=1.35)) for v in (0, .15, .6)])
fig("ptmode")(lambda: [dots(*emit("Rectangle", "axis", .04, None, m, rate=220)) for m in ("shot", "cont", "pulse")])
fig("ptlife")(lambda: [dots(*emit("Point", "cone", .15, l, T=1.7, rate=260)) for l in (None, .7)])
# ---- Khói
def sim(n=112, buoy=1., vort=.12, steps=84, turb=.05):
    f = f"{TMP}/smk_{n}_{buoy}_{vort}_{steps}_{turb}.bin"
    if not os.path.exists(f): open(f, "wb").write(subprocess.run([SMOKE, "sim", str(n), str(buoy), str(vort), str(steps), str(turb)], capture_output=True, check=True).stdout)
    return f
def smk(f, dens=4, g=0., sh=1., te=1., em=0., l=(-1, .55, .25), sky=.09, ex=.36, li=1.): return Img(lambda: subprocess.run([SMOKE, "draw", f, *map(str, (dens, g, sh, te, em, *l, sky, ex, li))], capture_output=True, check=True).stdout)
fig("pyvox")(lambda: [smk(sim(n=n)) for n in (28, 64, 144)])
fig("pybuoy")(lambda: [smk(sim(buoy=b)) for b in (.35, 1., 2.2)])
fig("pyvort")(lambda: [smk(sim(vort=v, turb=0.02)) for v in (0, .15, .5)])
fig("pyturb")(lambda: [smk(sim(turb=v)) for v in (0, .1, .35)])
fig("vdens")(lambda: [smk(sim(144), dens=d) for d in (.12, .7, 6)])
fig("vaniso")(lambda: [smk(sim(144), dens=1.6, g=g, l=(.3, .3, -1), sky=.04, ex=.3) for g in (0, .45, .8)])
fig("vshad")(lambda: [smk(sim(144), dens=5, sh=x) for x in (1, .3, .06)])
fig("vtemp")(lambda: [smk(sim(144), dens=1.1, te=t, em=2.6, sky=.02, ex=.7, li=.05) for t in (.45, .8, 1.35)])
# ---- Texture
def tex(sc=1., r=0., wrap=1):
    s = Sc(150); fl = s.m(base=(.42, .43, .45), rough=.9, spec=0); m = s.m(rough=.75, spec=0); s.l.append(f"mx 1 {sc} {r} {wrap} 0"); s.cyc(fl); s.tris([(-1.3, 0, 0), (1.3, 0, 0), (1.3, 2.6, 0), (-1.3, 2.6, 0)], [(0, 1, 2, 3)], m); s.cam((.9, 1.7, 7.4), (0, 1.25, 0), 24); s.env(0, .8); s.light((-3.5, 4.5, 4), (0, 1.2, 0), 2.5, 2.5, (11, 10.8, 10.5)); return s
fig("tscale")(lambda: [tex(x) for x in (1, 2, 4)])
fig("trot")(lambda: [tex(1.5, x) for x in (0, 45, 90)])
fig("twrap")(lambda: [tex(1.6, 0, x) for x in (1, 0)])
def tcs(a, b): s = ball(spp=700, base=(.2, .24, .3), rough=a, floor=(.42, .43, .45)); i = next(k for k, l in enumerate(s.l) if l.startswith("mat") and k > 0); s.l.insert(i + 1, f"mx 2 {b} 0 1 0"); return s
fig("tcs")(lambda: [tcs(.62, .4), tcs(.34, .13)])
# ---- Sun & Sky
def sky(alt, disk=.27, turb=2.5, ev=1., spp=260, az=112):
    s = Sc(spp); fl = s.m(base=(.45, .42, .38), rough=.9, spec=0); w = s.m(base=(.78, .77, .74), rough=.7, spec=0); b = s.m(base=(.7, .28, .16), rough=.6, spec=0); gl = s.m(base=(.9, .9, .9), metal=1, rough=.04); n = 40; P = [(0, 0, 0)] + [(60 * math.cos(t), 0, 60 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]; s.tris(P, [(0, (k + 1) % n + 1, k + 1) for k in range(n)], fl)
    s.box((-.7, 1.1, 0), (.75, 1.1, .7), w, rot("y", D(24)), .02); s.box((.75, .55, .5), (.55, .55, .55), b, rot("y", D(-14)), .02); s.sph((1.95, .5, -.1), .5, gl); s.cam((-.4, 1.35, 8), (.35, 1.05, 0), 27)
    a, z = D(alt), D(az); d = (math.cos(a) * math.sin(z) * -1, math.sin(a), math.cos(a) * math.cos(z)); k = cl(alt / 40) ** .6; warm = np.array((1, .42 + .5 * k, .16 + .72 * k)); hz = (turb - 2) / 8; I = 1.1 + 2.6 * k
    zen = np.array((.10, .22, .55)) * (.35 + .75 * k) * (1 - .55 * hz) + np.array((.42, .36, .26)) * hz * .55; hor = np.array((.55, .66, .82)) * (.25 + .75 * k) * (1 - .4 * hz) + np.array((.95, .5, .22)) * (1 - k) * .75 + np.array((.6, .44, .24)) * hz * .7
    s.l.append("sky " + " ".join(f"{x:.4g}" for x in (*hor, *zen, *(warm * (1.2 + hz))))); s.sun(d, max(disk, .05), tuple(warm * I * (1 - .45 * hz))); s.env(5, 1.0); s.o["ex"] = ev * .5; s.o["cl"] = 10; return s
fig("ssalt")(lambda: [sky(a) for a in (4, 20, 60)])
fig("ssdisk")(lambda: [sky(35, x) for x in (.1, 1.4, 5)])
fig("ssturb")(lambda: [sky(28, turb=x) for x in (2, 5, 10)])
fig("ssev")(lambda: [sky(50, ev=x) for x in (8, 1)])
# ---- Hậu xử lý trong máy ảnh
def tone(k, ex=2.4): s = lit(1.4, 30, ex=ex, amb=.16); s.l.append(f"tone {k}"); return s
fig("imhl")(lambda: [tone(1), tone(2, 3.0)])
def post(f, ex=1.1): s = lit(1.4, 30, ex=ex, amb=.16, tint=(1.12, .93, .66)); s.post = f; return s
def vig(a, k): h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; r = ((x / w - .5) ** 2 * 1.4 + (y / h - .5) ** 2) / .6; return a * (1 - k * r)[..., None] ** 1.5
fig("imwp")(lambda: [post(lambda a: a), post(lambda a: a * np.array((.97, 1, 1.15)))])
fig("imvig")(lambda: [post(lambda a, k=k: vig(a * np.array((.98, 1, 1.1)), k)) for k in (0, .45, .95)])
fig("imsat")(lambda: [post(lambda a, k=k: (lambda b: b.mean(-1, keepdims=True) + (b - b.mean(-1, keepdims=True)) * k)(a * np.array((.98, 1, 1.1)))) for k in (.3, 1, 1.6)])
def den(k): s = lit(1.4, 34, spp=10, amb=.14); s.den = k; return s
fig("denoise")(lambda: [den(0), den(1)])
# ---- Motion blur: cộng nhiều thời điểm
def blur(on, N=40):
    r = []
    for i in range(N if on else 1):
        u = (i + .5) / N - .5 if on else 0; s = mo(((1.6, 2.5, 8.6), (0, 1, 0), 25), 6 if on else 170); b = s.m(base=(.75, .22, .14), rough=.4); s.sph((-1.2 + u * 1.5, .7, .3), .7, b); s.box((1.35, 1.15, 0), (.95, .16, .3), s.m(base=(.2, .42, .8), rough=.4), rot("z", D(30) + u * D(75)), .2); r.append(s)
    return r if on else r[0]
fig("mblur")(lambda: [blur(0), blur(1)])
# ---- Kính
def gl(spp=460, back=False, fake=1, **k): s = ball(spp=spp, floor=(.6, .6, .6), trans=1, tcol=k.pop("tcol", (1, 1, 1)), back=back, **k); stripes(s); s.l.append(f"fake {fake}"); return s
def stripes(s):
    m = s.m(base=(.07, .2, .45), rough=.9, spec=0); [s.box((-3 + i * 1.2, 1.4, -2.6), (.2, 1.4, .05), m, None, .05) for i in range(6)]
fig("sprough")(lambda: [gl(spp=900, rough=r) for r in (0, .16, .4)])
fig("spior")(lambda: [gl(rough=0, ior=i) for i in (1.05, 1.33, 2.4)])
fig("spthin")(lambda: [gl(rough=0, thin=t, tcol=(.86, .95, .92)) for t in (0, 1)])
fig("spfake")(lambda: [ball(spp=n, floor=(.6, .6, .6), trans=1, rough=0, tcol=(.95, .97, .97)) if f else (lambda s: (s.l.append("fake 0"), s)[1])(ball(spp=n, floor=(.6, .6, .6), trans=1, rough=0, tcol=(.95, .97, .97))) for f, n in ((1, 400), (0, 1600))])
def disp(d): s = gl(spp=1100, rough=0, ior=1.6); i = max(k for k, l in enumerate(s.l) if l.startswith("mat") and " 1 " in l and k < 40); j = [k for k, l in enumerate(s.l) if l.startswith("mat")][1]; s.l.insert(j + 1, f"mx 0 1 0 1 {d}"); return s
fig("spdisp")(lambda: [disp(d) for d in (0, .07)])
