"""Sinh public/data/manual-*.json và public/data/catalog.json từ mục lục ba bộ tài liệu.
Đầu vào: scripts/raw/{maxon,octane}.json, mỗi dòng [nguồn, cấp, tiêu đề, đường dẫn]. Chỉ lấy tiêu đề và đường dẫn, không lấy nội dung."""
import json, re, pathlib, collections
R = pathlib.Path(__file__).resolve().parent; OUT = R.parent / "public" / "data"
rows = json.load(open(R / "raw/maxon.json")) + json.load(open(R / "raw/octane.json"))
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
# Tab lặp lại của mỗi đối tượng: vẫn có trong mục lục, không thành mục Danh mục.
TABS = {"Basic", "Basic Properties", "Coordinates", "Coord", "Object Properties", "Object", "Inputs", "Outputs", "Preview", "Parameters",
        "Options", "Base", "Node Properties", "Tag Properties", "Shader Properties", "Context", "Tool", "Fields", "Fields General", "Presets", "Settings"}
FIX = {"Loft Objec": "Loft Object", "The UV Editor: Pain Tools Menu": "The UV Editor: Paint Tools Menu", "Intro to Proxies": "Redshift Proxy"}  # lỗi gõ trong mục lục gốc
C, S, O = "c4d", "rs", "oc"
SB = ["Simulate Menu", "The Simulation System"]
# (nguồn, loại, đường dẫn cha trong mục lục, số cấp bên dưới)
RULES = [
  (C, "primitive", ["Create Menu", "Mesh"], 1), (C, "spline", ["Create Menu", "Spline"], 1),
  (C, "generator", ["Create Menu", "Generators"], 1), (C, "generator", ["MoGraph", "Generators"], 1),
  (C, "deformer", ["Create Menu", "Deformer"], 1), (C, "effector", ["MoGraph", "Effectors"], 1),
  (C, "field", ["Create Menu", "Field", "Field Objects"], 1), (C, "field", ["Create Menu", "Field", "Field Layers"], 1),
  (C, "field", ["Create Menu", "Field", "Modifier layers"], 1), (C, "tag", ["Object Manager", "Tags Menu"], 2),
  (C, "tool", ["Mesh Menu"], 1), (C, "tool", ["Spline Menu"], 1), (C, "sim", ["Simulate Menu", "Forces"], 1), (C, "sim", SB, 1),
  (C, "sim", SB + ["Particle Conditions"], 1), (C, "sim", SB + ["Particle Modifiers"], 1),
  (C, "node", ["The Node Editor", "The individual Assets"], 2),
  *[(S, "material", ["Shaders", x], 1) for x in ("Material Shaders",)],
  *[(S, "texture", ["Shaders", x], 1) for x in ("Texture Shaders", "Utility Shaders", "Attributes Shaders", "Color Shaders", "Math Shaders", "Environment Shaders")],
  (S, "light", ["Lights"], 1), (S, "camera", ["Cameras"], 1), (S, "camera", ["Cameras", "Extra Camera Types"], 1),
  (S, "volume", ["Volume Topics"], 1), (S, "render", ["Redshift Render Options"], 1), (S, "render", ["Global Illumination"], 1), (S, "aov", ["AOV Topics"], 1),
  (O, "material", ["Using Materials", "Material Types"], 1), (O, "material", ["Using Materials", "Material Types", "Octane Material"], 1),
  *[(O, "texture", ["Using Textures", "Texture Types", x], 1) for x in ("Textures", "Generators", "Mappings", "Utilities", "Displacement", "Cinema 4D Textures")],
  (O, "light", ["Using Octane Lights", "Octane Light Tag/Regular Lights"], 1), (O, "light", ["Using Octane Lights", "Octane Light Tag/Environment Lights"], 1),
  (O, "light", ["Using Octane Lights", "Analytic Lights"], 1), (O, "camera", ["Using Octane Camera", "Camera Types"], 1), (O, "camera", ["Using Octane Camera", "Octane Camera Tag"], 1),
  (O, "volume", ["Using Mediums"], 1), (O, "volume", ["Volumetrics", "Volume Objects"], 1), (O, "render", ["Rendering", "Render Kernels"], 1), (O, "aov", ["AOVs and Compositing"], 1),
  (C, "sim", SB + ["The various Simulation Tags"], 1), (C, "sim", SB + ["Particle Emitter"], 1), (C, "generator", ["Volumes"], 1), (C, "tool", ["The UV Editor and Its Tools"], 1), (S, "render", ["Redshift Proxies"], 1),
]
ONLY = {"html/ONULL.html": "generator", "html/Intro+to+Proxies.html": "render"}  # mục lẻ không theo nhóm nào
man = collections.defaultdict(list); cat = {}; st = []; cur = None
for src, d, title, path in rows:
    d = int(d)
    if src != cur: st, cur = [], src
    st = st[:d] + [title]; path = path.lstrip("/")
    man[src].append([title, d, path])
    if title in TABS or title.startswith("Introduction") or not path: continue
    for s, typ, pre, depth in RULES + ([(src, ONLY[path], st[:-1], 1)] if path in ONLY else []):
        if s == src and len(st) == len(pre) + depth and st[:len(pre)] == pre:
            title = FIX.get(title, title); k = f"{src}-{'node-' if typ == 'node' else ''}{slug(title)}"
            if k in cat and cat[k][5] != path: k += "-" + slug(st[-2])
            if k not in cat and not any(v[5] == path and v[2] == typ for v in cat.values()):
                cat[k] = [k, src, typ, title, " › ".join(st[max(0, len(pre) - 1):-1]), path]
OUT.mkdir(parents=True, exist_ok=True)
for s, r in man.items(): (OUT / f"manual-{s}.json").write_text(json.dumps(r, ensure_ascii=False, separators=(",", ":")))
(OUT / "catalog.json").write_text(json.dumps(list(cat.values()), ensure_ascii=False, separators=(",", ":")))
stats = {"manual": {s: len(r) for s, r in man.items()}, "catalog": len(cat), "types": collections.Counter(v[2] for v in cat.values()), "src": collections.Counter(v[1] for v in cat.values())}
(R.parent / "content/stats.json").write_text(json.dumps(stats, indent=1)); print(json.dumps(stats)); 
