"""Vẽ ảnh minh họa cho phần Đào sâu. Chạy: python3 scripts/figs/figs.py [tên hình...] (cần render đã biên dịch ở /home/claude/render hoặc $RENDER)."""
import math, os, subprocess, sys, pathlib, random, time
import numpy as np, cv2
from PIL import Image
import io
EXE = os.environ.get("RENDER", "/home/claude/render"); OUT = pathlib.Path(os.environ.get('PREV') or pathlib.Path(__file__).resolve().parents[2] / 'public' / 'fig'); OUT.mkdir(exist_ok=True)
F = {}  # tên hình -> [hàm dựng cảnh]
def mat(base=(.8, .8, .8), metal=0, rough=.5, ior=1.5, spec=1, coat=0, coatr=.02, dark=0, trans=0, tcol=(1, 1, 1), depth=0, thin=0, sss=0, rad=(1, 1, 1), fuzz=0, aniso=0, emis=(0, 0, 0)):
    f = lambda *a: " ".join(f"{x:.5g}" for x in a); return "mat " + f(*base, metal, rough, ior, spec, coat, coatr, dark, trans, *tcol, depth, thin, sss, *rad, fuzz, aniso, *emis)
class Sc:
    def __init__(s, spp=196): s.l = []; s.nm = 0; s.o = dict(spp=spp, d=6, s=14, cl=1e9, ex=1)
    def m(s, **k): s.l.append(mat(**k)); s.nm += 1; return s.nm - 1
    def cam(s, e, t, fov=28, apt=0, foc=1, bl=0): s.l.append("cam " + " ".join(f"{x:.5g}" for x in (*e, *t, fov, apt, foc, bl)))
    def env(s, mode=0, i=1, rot=0, bg=1): s.l.append(f"env {mode} {i} {rot} {bg}")
    def sun(s, d, ang, c): s.l.append("sun " + " ".join(map(str, (*d, ang, *c))))
    def light(s, c, to, w, h, e, spread=1, vis=0):
        c, to = np.array(c, float), np.array(to, float); n = to - c; n /= np.linalg.norm(n); u = np.cross((0, 1, 0), n) if abs(n[1]) < .99 else np.array((1., 0, 0)); u /= np.linalg.norm(u); v = np.cross(n, u); s.l.append("light " + " ".join(f"{x:.5g}" for x in (*c, *(u * w), *(v * h), *e, spread, vis)))
    def sph(s, c, r, m): s.l.append("sph " + " ".join(f"{x:.5g}" for x in (*c, r, m)))
    def tris(s, P, faces, m, smooth=False, N=None):
        P = np.asarray(P, float); T = [];
        for f in faces:
            for i in range(1, len(f) - 1): T.append((f[0], f[i], f[i + 1]))
        T = np.array(T); a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; fn = np.cross(b - a, c - a)
        if smooth and N is None: N = np.zeros_like(P); [np.add.at(N, T[:, k], fn) for k in range(3)]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
        for i, t in enumerate(T):
            ns = [N[j] for j in t] if N is not None else [fn[i] / (np.linalg.norm(fn[i]) + 1e-12)] * 3
            s.l.append("tri " + " ".join(f"{x:.5g}" for q in (a[i], b[i], c[i], *ns) for x in q) + f" {m}")
    def box(s, c, h, m, R=None, bev=.12):
        h = np.array(h if hasattr(h, "__len__") else (h, h, h), float); b = bev * h.min(); P = []; idx = {}
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    for ax in range(3): q = np.array((sx, sy, sz)) * (h - b); q[ax] += (sx, sy, sz)[ax] * b; idx[(sx, sy, sz, ax)] = len(P); P.append(q)
        F_ = []; c4 = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        for ax in range(3):
            o = [i for i in range(3) if i != ax]
            for sg in (-1, 1):
                f = []
                for x, y in c4: k = [0, 0, 0]; k[ax] = sg; k[o[0]] = x; k[o[1]] = y; f.append(idx[(*k, ax)])
                F_.append(f)
        for a1, a2 in ((0, 1), (0, 2), (1, 2)):
            o = 3 - a1 - a2
            for x in (-1, 1):
                for y in (-1, 1):
                    f = []
                    for z, a in ((-1, a1), (1, a1), (1, a2), (-1, a2)): k = [0, 0, 0]; k[a1] = x; k[a2] = y; k[o] = z; f.append(idx[(*k, a)])
                    F_.append(f)
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1): F_.append([idx[(sx, sy, sz, a)] for a in range(3)])
        P = np.array(P); 
        for f in F_:  # quay mặt ra ngoài
            n = np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]])
            if n @ P[f].mean(0) < 0: f.reverse()
        if R is not None: P = P @ np.asarray(R).T
        s.tris(P + np.array(c, float), F_, m)
    def cyc(s, m, z=-4.5, r=3, w=40, front=30):
        a = [(front, 0, 0, 1)] + [(z + 0 - r * math.sin(t), r - r * math.cos(t), math.sin(t), math.cos(t)) for t in np.linspace(0, math.pi / 2, 24)] + [(z - r, 40, 1, 0)]
        P, N, Fc = [], [], []
        for zz, y, nz, ny in a:
            for x in (-w, w): P.append((x, y, zz)); N.append((0, ny, nz))
        for i in range(len(a) - 1): Fc.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
        s.tris(P, Fc, m, N=np.array(N, float))
    def text(s, w=400, h=300):
        o = dict(s.o)
        if os.environ.get('PREV'): w, h = 200, 150; o['spp'] = max(4, o['spp'] // 6)
        return "\n".join(s.l + [f"opt {w} {h} {o['spp']} {o['d']} {o['s']} {o['cl']} {o['ex']}"]) + "\n"
def fig(name): return lambda f: F.__setitem__(name, f)
rot = lambda ax, a: (lambda c, s: np.array({"x": ((1, 0, 0), (0, c, -s), (0, s, c)), "y": ((c, 0, s), (0, 1, 0), (-s, 0, c)), "z": ((c, -s, 0), (s, c, 0), (0, 0, 1))}[ax]))(math.cos(a), math.sin(a))
D = math.radians
# ---- quả cầu vật liệu
def ball(spp=256, floor=(.42, .43, .45), back=False, **k):
    s = Sc(spp); fl = s.m(base=floor, rough=.9, spec=0); m = s.m(**k); s.cyc(fl); s.sph((0, 1, 0), 1, m); s.cam((0, 1.75, 6.2), (0, .98, 0), 25); s.env(0, .55)
    s.light((-3.2, 4.2, 2.6), (0, 1, 0), 2.6, 2.6, (9, 8.8, 8.5)); s.light((4, 2.2, 1.2), (0, 1, 0), .7, 3, (7, 7.4, 8))
    if back: s.light((.4, 2.2, -3.4), (0, 1, 0), 2, 2, (26, 25, 23))
    return s
RED = (.62, .06, .05)
fig("rough")(lambda: [ball(spp=900, base=RED, rough=x) for x in (.05, .3, .6)])
fig("metal")(lambda: [ball(base=(.95, .62, .25), rough=.2, metal=x) for x in (0, 1)])
fig("ior")(lambda: [ball(spp=500, base=(.03, .05, .12), rough=.08, ior=x) for x in (1.2, 1.5, 2.2)])
fig("coat")(lambda: [ball(spp=600, base=(.5, .03, .04), rough=.55, metal=.6, coat=a, coatr=b) for a, b in ((0, 0), (1, .02), (1, .35))])
fig("coatdark")(lambda: [ball(spp=450, base=(.42, .2, .08), rough=.6, coat=1, dark=x) for x in (0, 1)])
fig("tdepth")(lambda: [ball(spp=500, floor=(.6, .6, .6), rough=0, trans=1, tcol=(.95, .45, .08), depth=x, back=True) for x in (0, .6, 4)])
fig("sssr")(lambda: [ball(spp=420, base=(.93, .66, .5), rough=.4, sss=1, rad=(1. * x, .42 * x, .22 * x), back=True) for x in (.01, .12, .5)])
fig("fuzz")(lambda: [ball(base=(.05, .08, .28), rough=.9, spec=.2, fuzz=x) for x in (0, .5, 1)])
fig("aniso")(lambda: [ball(base=(.72, .73, .76), rough=.42, metal=1, aniso=x) for x in (0, .5, .9)])
# ---- ánh sáng
def still(s, rough=.35):
    a = s.m(base=(.75, .75, .74), rough=.6, spec=0); b = s.m(base=(.14, .32, .62), rough=rough); c = s.m(base=(.85, .5, .16), rough=rough); fl = s.m(base=(.5, .5, .5), rough=.9, spec=0); s.cyc(fl, z=-3.5)
    s.sph((-1.15, .8, 0), .8, b); s.box((.75, .75, -.3), .75, a, rot("y", D(28)), .06); s.sph((.35, .36, 1.35), .36, c); s.cam((0, 2.7, 7.4), (0, .72, 0), 27)
def lit(w, e, spp=220, spread=1, amb=.12, tint=(1, 1, 1), pos=(-3.2, 4, 2.2), ex=1):
    s = Sc(spp); still(s); s.env(3, amb); s.light(pos, (0, .4, 0), w, w, tuple(e * t for t in tint), spread); s.o["ex"] = ex; return s
fig("lsize")(lambda: [lit(w, 60 / w ** 2) for w in (.15, 1.2, 4)])
fig("lnorm")(lambda: [lit(w, e) for w, e in ((1, 26), (2.2, 26 / 4.84), (2.2, 26))])
fig("lspread")(lambda: [lit(1.2, e, spread=x, amb=.06, pos=(-1.6, 5, 2)) for x, e in ((1, 30), (.5, 26), (.25, 30))])
fig("lev")(lambda: [lit(1.4, 28, ex=x, amb=.16) for x in (.5, 1, 2)])
fig("ltemp")(lambda: [lit(1.4, 30, tint=t) for t in ((1.25, .78, .38), (1.05, .98, .88), (.78, .95, 1.35))])
def dome(mode=2, i=1, r=0, bg=1, sun=None, spp=420):
    if mode == 2: a = D(r); x, z = .85, .5; sun = ((math.cos(a) * x - math.sin(a) * z, .3, math.sin(a) * x + math.cos(a) * z), 1.2, (3.4, 1.9, .9))
    s = Sc(spp); a = s.m(base=(.8, .8, .8), rough=.7, spec=.4); m = s.m(base=(.95, .95, .95), metal=1, rough=.03); fl = s.m(base=(.45, .44, .43), rough=.9, spec=0)
    n = 40; P = [(0, 0, 0)] + [(5.2 * math.cos(t), 0, 5.2 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]; s.tris(P, [(0, (k + 1) % n + 1, k + 1) for k in range(n)], fl)
    s.sph((-1.15, 1, 0), 1, m); s.sph((1.15, 1, 0), 1, a); s.cam((0, 1.9, 8.6), (0, 1, 0), 27); s.env(mode, i, r, bg); s.o["cl"] = 12
    if mode == 4: s.light((3.4, 4.2, 3.2), (0, .8, 0), 2.4, 2.4, (13, 12.6, 12), 1, 1); s.light((-4.4, 2.6, 1), (0, 1, 0), .8, 3.4, (6, 6.6, 7.6), 1, 1)
    if sun: s.sun(*sun)
    return s
fig("drot")(lambda: [dome(r=x) for x in (0, 90, 200)])
fig("dcam")(lambda: [dome(bg=x) for x in (1, 0)])
fig("dkind")(lambda: [dome(3), dome(1, sun=((.7, .55, .45), .6, (3.2, 3, 2.6))), dome(4)])
# ---- máy ảnh
def row(fov, dist, apt=0, foc=None, bl=0, spp=260, bok=False, y=2.1):
    s = Sc(spp); fl = s.m(base=(.45, .45, .46), rough=.9, spec=0); cs = [s.m(base=c, rough=.4) for c in ((.75, .22, .14), (.85, .62, .2), (.2, .5, .42), (.2, .34, .66), (.5, .3, .6))]; s.cyc(fl, z=-14, r=4)
    for i, (x, z) in enumerate(((-.7, 1.6), (.45, 0), (-.35, -2.6), (1.5, -5), (-1.9, -8.5))): s.box((x, .55, z), (.42, .55, .42), cs[i], rot("y", D(15 + 22 * i)), .08)
    if bok:
        g = s.m(emis=(16, 11, 6)); g2 = s.m(emis=(6, 9, 15)); rn = random.Random(4)
        for i in range(17): s.sph((rn.uniform(-4.6, 4.6), rn.uniform(.5, 4), rn.uniform(-12, -8)), (.085), g if i % 3 else g2)
    s.cam((0, y, 1.6 + dist), (0, .75, .0 if not bok else 0), fov, apt, foc or dist + 1.6, bl); s.env(0, .3 if bok else .6); s.light((-4, 6, 5), (0, 0, -1), 3, 3, (5, 5, 5) if bok else (16, 15.5, 15)); return s
hf = lambda mm: 2 * math.degrees(math.atan(24 / 2 / mm)) # chiều cao cảm biến 24 mm
fig("focal")(lambda: [row(hf(mm), 3.3 * mm / 50 * 1.55, y=1.6) for mm in (20, 50, 135)])
fig("fstop")(lambda: [row(20, 7, a) for a in (.3, .1, .015)])
fig("focus")(lambda: [row(20, 7, .22, f) for f in (7, 8.7, 13.5)])
fig("blade")(lambda: [row(20, 7, .42, 7, b, spp=700, bok=True) for b in (0, 6)])
# ---- MoGraph
PAL = [(.18, .4, .85), (.2, .62, .78), (.9, .62, .2), (.86, .34, .2)]
mix = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(a, b))
def mo(cam=((5.2, 5.4, 8.6), (0, .5, 0), 26), spp=150):
    s = Sc(spp); fl = s.m(base=(.5, .5, .51), rough=.9, spec=0); s.cyc(fl, z=-7, r=4); s.cam(*cam); s.env(0, .75); s.light((-4, 7, 4), (0, 0, 0), 3.5, 3.5, (13, 12.8, 12.4)); s.ramp = [s.m(base=mix(PAL[0], PAL[1], t / 5) if t < 5 else mix(PAL[1], PAL[2], (t - 5) / 7), rough=.45) for t in range(13)]; return s
def col(s, t): return s.ramp[int(max(0, min(1, t)) * 12 + .5)]
def grid(n=9, gap=.62): return [((i - (n - 1) / 2) * gap, (j - (n - 1) / 2) * gap) for j in range(n) for i in range(n)]
def clmode(k):
    s = mo(((2.8, 4.2, 9), (0, .75, 0), 33 if k == 0 else 30 if k == 3 else 27))
    if k == 0: [s.box((-3 + i, .4, 0), .32, col(s, i / 6)) for i in range(7)]
    if k == 1: [s.box((2.1 * math.cos(a), .4, 2.1 * math.sin(a)), .32, col(s, i / 11), rot("y", -a)) for i, a in enumerate(np.linspace(0, 2 * math.pi, 12, endpoint=False))]
    if k == 2: [s.box((x * .95, .33 + y * .9, z * .95), .3, col(s, y / 2)) for x in (-1, 0, 1) for y in range(3) for z in (-1, 0, 1)]
    if k == 3: [s.box(((i - 2.5 + (j % 2) * .5) * .82, .32 + j * .62, 0), (.36, .27, .27), col(s, j / 4)) for j in range(5) for i in range(6)]
    if k == 4:
        g = s.m(base=(.7, .7, .7), rough=.7); s.sph((0, 1.25, 0), 1.15, g); rn = random.Random(2)
        for i in range(90):
            y = 1 - 2 * (i + .5) / 90; a = i * 2.39996; r = math.sqrt(1 - y * y); n = np.array((r * math.cos(a), y, r * math.sin(a)))
            if y < -.75: continue
            u = np.cross(n, (0, 1, .01)); u /= np.linalg.norm(u); s.box(n * 1.27 + np.array((0, 1.25, 0)), (.09, .16, .09), col(s, (y + 1) / 2), np.array((u, n, np.cross(u, n))).T)
    return s
fig("clmode")(lambda: [clmode(k) for k in range(5)])
def clstep(k):
    s = mo(((1, 3.2, 9.4), (0, 1.25, 0), 31)); p = np.array((-1.2, .35, 0)); a = 0
    for i in range(12):
        if k == 0: s.box((-3 + i * .55, .35, 0), .22, col(s, i / 11))
        if k == 1: s.box((-3 + i * .55, .35 + i * .16, 0), .22, col(s, i / 11), rot("z", D(8 * i)))
        if k == 2: s.box(p, .22, col(s, i / 11), rot("z", a)); a += D(19); p = p + .5 * np.array((math.cos(a), math.sin(a), 0))
    return s
fig("clstep")(lambda: [clstep(k) for k in range(3)])
def fld(f, h=1.7, base=.2, scl=False, spp=130, rotd=0):
    s = mo(((4.8, 6, 8.6), (.1, .25, .15), 32), spp)
    for x, z in grid(): t = f(x, z); k = base * (1 + (1.4 * t if scl else 0)); s.box((x, .24 + t * h, z), k, col(s, t), rot("y", rotd * t) if rotd else None)
    return s
rad = lambda x, z: math.hypot(x, z)
soft = lambda t: max(0, min(1, t))
fig("fsize")(lambda: [fld(lambda x, z, R=R: soft(1 - rad(x, z) / R)) for R in (1.2, 2.4, 4)])
fig("finner")(lambda: [fld(lambda x, z, i=i: soft((1 - rad(x, z) / 2.7) / (1 - i))) for i in (0, .5, .9)])
fig("fcont")(lambda: [fld(g) for g in (lambda x, z: soft(1 - rad(x, z) / 2.7), lambda x, z: soft(1 - rad(x, z) / 2.7) ** 2.6, lambda x, z: math.ceil(soft(1 - rad(x, z) / 2.7) * 3) / 3)])
fig("finv")(lambda: [fld(lambda x, z: soft(1 - rad(x, z) / 2.7)), fld(lambda x, z: 1 - soft(1 - rad(x, z) / 2.7))])
fig("plpar")(lambda: [fld(lambda x, z: soft(1.25 - rad(x, z) / 2.4), h=a, scl=b, rotd=c) for a, b, c in ((1.5, 0, 0), (0, 1, 0), (0, 0, D(45)))])
def pltm(k):
    s = mo(((1.2, 3.2, 9.6), (0, .7, 0), 34))
    for i in range(9):
        t = i / 8; b = .2 + .0 * i; sz = {0: .17, 1: .17 * (1 + 1.1 * t), 2: .17 * 2.1 * t}[k]
        if sz > .01: s.box((-3 + i * .75, sz + .02, 0), sz, col(s, t))
    return s
fig("pltm")(lambda: [pltm(k) for k in range(3)])
def plsp(k):
    s = mo(((3, 6.8, 7.8), (.2, .1, .2), 32))
    for i, a in enumerate(np.linspace(0, 2 * math.pi, 12, endpoint=False)):
        p = np.array((1.7 * math.cos(a), .32, 1.7 * math.sin(a))); d = {0: np.zeros(3), 1: np.array((math.cos(a), 0, math.sin(a))) * 1.0, 2: np.array((.9, 0, 0))}[k]; s.box(p + d, .26, col(s, i / 11), rot("y", -a))
    return s
fig("plsp")(lambda: [plsp(k) for k in range(3)])
def noise(x, z, sd=1):
    def h(i, j): n = math.sin(i * 127.1 + j * 311.7 + sd * 74.7) * 43758.5453; return n - math.floor(n)
    i, j = math.floor(x), math.floor(z); f, g = x - i, z - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g); return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g
def rnm(k):
    rn = random.Random(7); return fld((lambda x, z: rn.random()) if k == 0 else (lambda x, z: noise(x / (.95 if k == 1 else 2.1) + 9, z / (.95 if k == 1 else 2.1) + 5)), h=1.5)
fig("rmode")(lambda: [rnm(k) for k in range(3)])
def rstr(k):
    s = mo(((4.8, 6, 8.6), (.1, .2, .15), 32)); rn = random.Random(3)
    for x, z in grid(8, .72):
        r = [rn.uniform(-1, 1) for _ in range(6)]; s.box((x + r[0] * .3 * k, .3 + abs(r[1]) * .5 * k, z + r[2] * .3 * k), .22 * (1 + .5 * r[3] * k), col(s, (r[4] + 1) / 2 if k else .1), rot("y", r[5] * 1.2 * k) @ rot("x", r[1] * .9 * k))
    return s
fig("rstr")(lambda: [rstr(k) for k in (0, .3, 1)])
# ---- Subdivision Surface (Catmull-Clark có trọng số cạnh)
def cc(P, Fc, crease, lv):
    P = [np.array(p, float) for p in P]
    for _ in range(lv):
        fp = [sum(P[i] for i in f) / len(f) for f in Fc]; E = {}
        for k, f in enumerate(Fc):
            for i in range(len(f)): E.setdefault(tuple(sorted((f[i], f[(i + 1) % len(f)]))), []).append(k)
        ep, nc = {}, {}
        base = len(P); newP = []
        vf = [[] for _ in P]; ve = [[] for _ in P]
        for k, f in enumerate(Fc): [vf[i].append(k) for i in f]
        for e in E: ve[e[0]].append(e); ve[e[1]].append(e)
        for i, p in enumerate(P):
            n = len(vf[i]); s_ = (sum(fp[k] for k in vf[i]) / n + 2 * sum((P[a] + P[b]) / 2 for a, b in ve[i]) / n + (n - 3) * p) / n
            cr = [(e, crease.get(e, 0)) for e in ve[i] if crease.get(e, 0) > 0]
            if len(cr) == 2: q = (6 * p + sum(P[e[0] if e[1] == i else e[1]] for e, _ in cr)) / 8; w = min(1, sum(c for _, c in cr) / 2); s_ = s_ * (1 - w) + q * w
            elif len(cr) > 2: w = min(1, sum(c for _, c in cr) / len(cr)); s_ = s_ * (1 - w) + p * w
            newP.append(s_)
        for k, q in enumerate(fp): newP.append(q)
        ei = {}
        for e, ks in E.items():
            m = (P[e[0]] + P[e[1]]) / 2; w = min(1, crease.get(e, 0)); s_ = (P[e[0]] + P[e[1]] + sum(fp[k] for k in ks)) / (2 + len(ks)); ei[e] = len(newP); newP.append(s_ * (1 - w) + m * w)
            if crease.get(e, 0) > 0: c = max(0, crease[e] - 1) if crease[e] < 90 else 99; nc[tuple(sorted((e[0], ei[e])))] = c; nc[tuple(sorted((e[1], ei[e])))] = c
        NF = []
        for k, f in enumerate(Fc):
            for i in range(len(f)): a = f[i]; e1 = tuple(sorted((a, f[(i + 1) % len(f)]))); e0 = tuple(sorted((f[i - 1], a))); NF.append((a, ei[e1], base + k, ei[e0]))
        P, Fc, crease = newP, NF, nc
    return np.array(P), Fc
def cage():
    cells = {(0, 0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1)}; P, Fc, id_ = [], [], {}
    def g(p):
        if p not in id_: id_[p] = len(P); P.append(((p[0] - .9) * 1.25, p[1] * 1.25, (p[2] - .9) * 1.25))
        return id_[p]
    q = {(1, 0, 0): ((1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1)), (-1, 0, 0): ((0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0)), (0, 1, 0): ((0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0)), (0, -1, 0): ((0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)), (0, 0, 1): ((0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)), (0, 0, -1): ((0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0))}
    for c in cells:
        for d, f in q.items():
            if tuple(a + b for a, b in zip(c, d)) not in cells: Fc.append(tuple(g(tuple(a + b for a, b in zip(c, v))) for v in f))
    return P, Fc
def sds(lv, w=0):
    P, Fc = cage(); cr = {}
    if w:
        for f in Fc:
            for i in range(4): cr[tuple(sorted((f[i], f[(i + 1) % 4])))] = w
    P, Fc = cc(P, Fc, cr, lv); s = mo(((5.2, 4.3, 7.2), (0, .95, 0), 24), 200); m = s.m(base=(.25, .45, .8), rough=.35); P = np.array(P); P[:, 1] -= P[:, 1].min()
    s.tris(P, Fc, m); L = s.m(base=(.05, .06, .09), rough=.8, spec=0)
    if lv <= 3 and not w:
        E = {tuple(sorted((f[i], f[(i + 1) % 4]))) for f in Fc for i in range(4)}
        for a, b in E:
            n = max(2, int(np.linalg.norm(P[a] - P[b]) / .012)); r = .011 if lv else .016
            if n * len(E) > 1900: tube(s, P[a], P[b], r, L)
            else: tube(s, P[a], P[b], r, L)
    return s
def tube(s, a, b, r, m):
    d = b - a; d = d / np.linalg.norm(d); u = np.cross(d, (.3, .9, .2)); u /= np.linalg.norm(u); v = np.cross(d, u); k = 5; P = [p + r * (math.cos(t) * u + math.sin(t) * v) for p in (a, b) for t in np.linspace(0, 2 * math.pi, k, endpoint=False)]; s.tris(P, [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], m)
fig("sdlv")(lambda: [sds(k) for k in (0, 1, 2, 3)])
fig("sdw")(lambda: [sds(4, w) for w in (0, 1.6, 99)])
# ---- Extrude và bevel
LS = [(0, 0), (2.2, 0), (2.2, .75), (.8, .75), (.8, 2.8), (0, 2.8)]
def off(poly, d):
    r = []; n = len(poly)
    for i in range(n):
        p0, p, p1 = (np.array(poly[j % n], float) for j in (i - 1, i, i + 1)); a = p - p0; b = p1 - p; a /= np.linalg.norm(a); b /= np.linalg.norm(b); na, nb = np.array((-a[1], a[0])), np.array((-b[1], b[0])); m = na + nb; r.append(p + m * d / (1 + na @ nb))
    return r
def ext(prof, depth=.8, spp=200):
    """prof: [(lùi vào, sâu)] từ mặt trước tới thành"""
    s = mo(((3.1, 2.4, 7.6), (0, 1.35, 0), 25), spp); m = s.m(base=(.88, .56, .18), rough=.28); rings = [(o, depth / 2 - z) for o, z in prof] + [(o, -depth / 2 + z) for o, z in reversed(prof)]; P = []; n = len(LS)
    for o, z in rings: P += [(x - 1.1, y + .02, z) for x, y in off(LS, o)]
    Fc = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(rings) - 1) for j in range(n)]; Fc = [tuple(reversed(f)) for f in Fc]; s.tris(P, Fc, m)
    cap = [(0, 1, 2, 3), (0, 3, 4, 5)]; k = (len(rings) - 1) * n; s.tris(P, cap, m); s.tris(P, [tuple(reversed([k + i for i in f])) for f in cap], m); return s
def rnd_(sz, sub, ten=1):
    r = []
    for i in range(sub + 1):
        t = i / sub * math.pi / 2; lx, lz = 1 - i / sub, i / sub; cx, cz = 1 - math.sin(t), 1 - math.cos(t); ix, iz = math.cos(t), math.sin(t)
        x, z = (lx + (cx - lx) * ten, lz + (cz - lz) * ten) if ten >= 0 else (lx + (ix - lx) * -ten, lz + (iz - lz) * -ten); r.append((sz * x, sz * z))
    return r
fig("exsize")(lambda: [ext(p) for p in ([(0, 0)], rnd_(.08, 6), rnd_(.24, 10))])
fig("exshape")(lambda: [ext(p) for p in (rnd_(.2, 1), rnd_(.2, 10), rnd_(.2, 10, -1), [(.2, 0), (.2, .067), (.133, .067), (.133, .133), (.067, .133), (.067, .2), (0, .2)])])
# ---- Path Tracing
def pt(spp):
    s = lit(1, 40, spp=spp, amb=.1); return s
fig("ptspp")(lambda: [pt(k) for k in (4, 32, 512)])
def glass(sd):
    s = Sc(420); fl = s.m(base=(.3, .36, .44), rough=.9, spec=0); g = s.m(trans=1, rough=0, ior=1.5, tcol=(.96, .985, .98)); s.cyc(fl); s.sph((-.95, .9, 0), .9, g); s.sph((.95, .9, 0), .9, g); s.sph((.95, .9, 0), .001, g); s.sph((0, .5, 1.5), .5, g); s.cam((0, 1.9, 7), (0, .8, 0), 26); s.env(3, .45); s.light((-3, 4.5, 2.5), (0, .8, 0), 2, 2, (9, 9, 9)); s.o["s"] = sd; return s
fig("ptspec")(lambda: [glass(k) for k in (1, 3, 12)])
def room(dd):
    s = Sc(700); w = s.m(base=(.7, .69, .67), rough=.9, spec=0); r = s.m(base=(.7, .22, .14), rough=.9, spec=0); b = s.m(base=(.2, .36, .62), rough=.6); X, Y, Z = 2.6, 3, 5
    q = lambda P, m: s.tris(P, [(0, 1, 2, 3)], m)
    q([(-X, 0, Z), (X, 0, Z), (X, 0, -3), (-X, 0, -3)], w); q([(-X, Y, -3), (X, Y, -3), (X, Y, Z), (-X, Y, Z)], w); q([(-X, 0, -3), (X, 0, -3), (X, Y, -3), (-X, Y, -3)], w); q([(X, 0, -3), (X, 0, Z), (X, Y, Z), (X, Y, -3)], r); q([(-X, 0, Z), (-X, Y, Z), (X, Y, Z), (X, 0, Z)], w)
    for z0, z1, y0, y1 in ((-3, -1.8, 0, Y), (.8, Z, 0, Y), (-1.8, .8, 0, .9), (-1.8, .8, 2.5, Y)): q([(-X, y0, z1), (-X, y0, z0), (-X, y1, z0), (-X, y1, z1)], w)
    s.box((.7, .55, -1.4), (.55, .55, .55), b, rot("y", D(25)), .06); s.sph((1.4, .35, .1), .35, w); s.cam((-.3, 1.55, 4.7), (.1, 1.2, -1), 44); s.env(3, .5); s.light((-X - .1, 1.7, -.5), (0, 1.2, -.7), 2.6, 1.6, (6, 6.2, 6.5)); s.o["d"] = dd; return s
fig("ptdiff")(lambda: [room(k) for k in (0, 2, 8)])
def firef(cl):
    s = Sc(90); fl = s.m(base=(.5, .5, .5), rough=.9, spec=0); m = s.m(base=(.9, .9, .92), metal=1, rough=.12); a = s.m(base=(.8, .5, .3), rough=.7); s.cyc(fl); s.sph((-.9, .9, 0), .9, m); s.box((.95, .7, .1), .7, a, rot("y", D(20)), .06); s.cam((0, 2.2, 7), (0, .8, 0), 26); s.env(3, .1); s.light((-1.6, 2.6, 2.2), (-.5, .5, 0), .12, .12, (900, 880, 840)); s.o["cl"] = cl; return s
def draw(s):
    """Trả ảnh thực 0..255 của một cảnh; danh sách cảnh thì lấy trung bình (motion blur)."""
    if isinstance(s, list): return np.mean([draw(x) for x in s], 0)
    if hasattr(s, "f"): raw = s.f()
    else:
        p = subprocess.run([EXE], input=s.text().encode(), capture_output=True); assert p.returncode == 0, p.stderr[-300:]; raw = p.stdout
    a = np.array(Image.open(io.BytesIO(raw))).astype(np.float32); return s.post(a) if hasattr(s, "post") else a
if __name__ == "__main__":
    sys.modules["figs"] = sys.modules["__main__"]; import figs2, figs3, figs4, figs5
    names = sys.argv[1:] or list(F)
    for n in names:
        t = time.time()
        for i, s in enumerate(F[n]()):
            im = np.clip(draw(s) + .5, 0, 255).astype(np.uint8)
            if n == 'denoise': im = cv2.fastNlMeansDenoisingColored(im, None, 14, 14, 5, 17) if s.den else im
            elif n != 'ptspp' and not hasattr(s, 'f'): im = cv2.fastNlMeansDenoisingColored(im, None, 4.5, 6, 5, 15)
            Image.fromarray(im).save(OUT / f"{n}-{i}.webp", quality=82, method=6)
        print(n, i + 1, round(time.time() - t, 1), "s", flush=True)
