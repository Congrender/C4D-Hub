"""Sinh public/data/manual-*.json và public/data/catalog.json từ mục lục ba bộ tài liệu.
Đầu vào: scripts/raw/{maxon,octane}.json, mỗi dòng [nguồn, cấp, tiêu đề, đường dẫn]. Chỉ lấy tiêu đề và đường dẫn, không lấy nội dung."""
import json, re, pathlib, collections
R = pathlib.Path(__file__).resolve().parent; OUT = R.parent / "public" / "data"
rows = json.load(open(R / "raw/maxon.json")) + json.load(open(R / "raw/octane.json"))
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
# Tab lặp lại của mỗi đối tượng: vẫn có trong mục lục, không thành mục Danh mục.
TABS = {"Basic", "Basic Properties", "Coordinates", "Coord", "Object Properties", "Object", "Inputs", "Outputs", "Preview", "Parameters",
        "Options", "Base", "Node Properties", "Tag Properties", "Shader Properties", "Context", "Tool", "Fields", "Fields General", "Presets", "Settings", "Selection Tag Functions"}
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
# Nhóm thêm sau. Chạy ở lượt hai để không đổi mã của các mục đã có: mã đã đăng là mã vĩnh viễn.
MORE = [
  (C, "common", ["Modes Menu"], 1), (C, "common", ["Modes Menu"], 2), (C, "common", ["Select Menu"], 1), (C, "common", ["Select Menu"], 2),
  (C, "common", ["Tools Menu"], 1), (C, "common", ["Tools Menu", "Doodle (sketching)"], 1),
  (C, "character", ["Character Menu"], 1), (C, "character", ["Character Menu", "Commands"], 1), (C, "character", ["Character Menu", "Motion Retargeting"], 1),
  (C, "tracker", ["Motion Tracker"], 1), (C, "tracker", ["Motion Tracker", "Motion Tracker Tags"], 1), (C, "tracker", ["Motion Tracker", "Tracker Menu"], 1),
  (C, "anim", ["Animate"], 1), (C, "anim", ["Animate", "Timeline"], 1), (C, "anim", ["Animate", "Timeline", "Menu"], 1), (C, "anim", ["Animate", "Animate Menu"], 1),
  (C, "xpresso", ["XPresso"], 1), (C, "xpresso", ["XPresso", "XPresso Editor"], 1), (C, "xpresso", ["XPresso", "XPresso Nodes"], 2), (C, "xpresso", ["XPresso", "XPresso Nodes"], 1),
]
# Mục lẻ của Redshift và Octane: đường dẫn -> (loại, tên, nhóm)
RSO, OCO = "Redshift Objects", "Octane Objects"
ONE = {
  "html/Per-Object+Redshift+Options.html": ("scene", "Redshift Object Settings", RSO), "html/Visibility.html": ("scene", "Visibility", RSO), "html/Tessellation+And+Displacement.html": ("scene", "Subdivision and Displacement", RSO),
  "html/Boolean+Clipper.html": ("scene", "Boolean Clipper", RSO), "html/Matte+Options.html": ("scene", "Matte Options", RSO), "html/Overriding+Proxies.html": ("scene", "Overriding Proxies", RSO), "html/Instances.html": ("scene", "Instances", RSO),
  "html/Cinema+4D+Particles.html": ("scene", "Cinema 4D Particles", RSO), "html/Cinema+4D+Curves+And+Splines.html": ("scene", "Cinema 4D Curves & Splines", RSO), "html/Cinema+4D+Hair.html": ("scene", "Cinema 4D Hair", RSO), "html/Cinema+4D+MoGraph.html": ("scene", "Cinema 4D MoGraph", RSO),
  "html/Texture+Options.html": ("texture", "Texture Options", "Texture Topics"), "html/Texture+Processor+Tool.html": ("texture", "Texture Processor Tool", "Texture Topics"), "html/Render+View.html": ("render", "Render View", "Render View"), "html/PostFX.html": ("camera", "PostFX", "Render View"), "html/Output_Node.html": ("material", "Output Node", "Material Shaders"),
  "InterfaceSettings.html": ("scene", "Octane Object Tag", OCO), "DistributionSettings.html": ("scene", "Octane Scatter", OCO), "ORBXLoader.html": ("scene", "ORBXLoader", OCO), "Vectron.html": ("scene", "Vectron", OCO), "UsingHair.html": ("scene", "Using Hair", OCO),
  "BlackbodyEmission.html": ("light", "Blackbody Emission", "Understanding Emission"), "TextureEmission.html": ("light", "Texture Emission", "Understanding Emission"), "WorkingwithLightLinking.html": ("light", "Light Linking", "Understanding Emission"),
  "AILight.html": ("render", "AI Light", "Octane Render"), "OctaneNetworkRender.html": ("render", "Octane Network Render", "Octane Render"), "AnatomyoftheLiveViewer.html": ("render", "Live Viewer", "Octane Render"), "OctaneSceneOptimization.html": ("render", "Octane Scene Optimization", "Octane Render"),
  "NestedDielectrics.html": ("material", "Nested Dielectrics", "Material Types"), "TextureCompression.html": ("texture", "Texture Compression", "Utilities"), "UsingPyrowithOctane.html": ("volume", "Using Pyro with Octane", "Volume Objects"), "RenderLayer.html": ("aov", "Render Layer", "AOVs and Compositing"),
}
# Tên đặt lại cho rõ, khi tên gốc quá chung hoặc trùng với công cụ khác.
TITLE = {"html/5490.html": "Points Mode", "html/5492.html": "Edges Mode", "html/5491.html": "Polygons Mode", "html/5494.html": "Model Mode", "html/5489.html": "Object Mode", "html/5498.html": "Animation Mode", "html/5495.html": "Texture Mode",
  "html/54037.html": "Tweak Mode", "html/5488.html": "Camera Mode", "html/Symmetry.html": "Symmetry Mode", "html/5499.html": "Axis Lock (X, Y, Z)", "html/5647.html": "Invert Selection", "html/68788.html": "Replace With",
  "html/TOOLCAJOINT.html": "Joint Tool", "html/OCAJOINT.html": "Joint Object", "html/TOOLCAWEIGHT.html": "Weight Tool", "html/OCHARACTERBASE.html": "Character Object", "html/TOOLCAMIRROR.html": "Mirror Tool (Rigging)", "html/11486.html": "Rigging Conversion Commands", "html/OFALLOFFOBJECT.html": "Falloff Object", "html/45428.html": "Bind",
  "html/10605.html": "Timeline: Navigation", "html/10606.html": "Timeline: Objects Area", "html/10607.html": "Timeline: Ruler", "html/10608.html": "Timeline: Keys Area", "html/10609.html": "Timeline: Layers Palette", "html/10610.html": "Timeline: Create Menu", "html/10612.html": "Timeline: Edit Menu", "html/79460.html": "Timeline: Filter Menu", "html/10613.html": "Timeline: View Menu", "html/10614.html": "Timeline: Frames Menu", "html/10615.html": "Timeline: Functions Menu", "html/10616.html": "Timeline: Keys Menu", "html/10617.html": "Timeline: F-Curves Menu", "html/33015.html": "Motion System", "html/73201.html": "Timeline: Marker Menu", "html/10618.html": "Timeline: Bookmark Menu", "html/10649.html": "Goto Next Frame / Goto Previous Frame", "html/10641.html": "Keyframe Selection", "html/10638.html": "Record (Position, Scale, Rotation)", "html/6321.html": "XPresso Editor: Menu", "html/GVTRIGGER.html": "FlipFlop Operator", "html/GVNEG.html": "Negate Operator (Number)", "html/GVNOT.html": "Negate Operator (Boole)", "html/GVEQU.html": "Equal Operator", "html/10643.html": "Playback Frame Rate"}
DROP = {"html/45149.html", "html/68782.html", "html/51894.html", "html/5636.html", "html/32186.html",
  "html/11493.html", "html/78468.html", "html/53374.html", "html/53440.html", "html/OCAMUSCLE.html", "html/OCAMUSCLEDEFORMER.html",
  "html/10593.html", "html/10619.html", "html/5830.html", "html/5845.html", "html/5841.html", "html/5842.html", "html/44936.html", "html/5843.html", "html/5844.html", "html/5840.html"}  # trang chỉ để gom nhóm
ONLY = {"html/ONULL.html": "generator", "html/Intro+to+Proxies.html": "render"}  # mục lẻ không theo nhóm nào
man = collections.defaultdict(list); cat = {}; st = []; cur = None
for turn, (src, d, title, path) in [(0, x) for x in rows] + [(1, x) for x in rows]:
    d = int(d)
    if src != cur or (turn and path == rows[0][3] and d == 0): st, cur = [], src
    st = st[:d] + [title]; path = path.lstrip("/")
    if turn: title = TITLE.get(path, title)
    else: man[src].append([title, d, path])
    if path in DROP: continue
    if turn and src != C:
        if path in ONE:
            typ, title, grp = ONE[path]; k = f"{src}-{slug(title)}"
            if k in cat and cat[k][5] != path: k += "-" + typ
            cat.setdefault(k, [k, src, typ, title, grp, path])
        continue
    if title in TABS or title.startswith("Introduction") or not path: continue
    for s, typ, pre, depth in (MORE if turn else RULES + ([(src, ONLY[path], st[:-1], 1)] if path in ONLY else [])):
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
