"""Đường tới lệnh, phần 2: node, XPresso, Redshift, Octane. build-where.py gọi vào.
Tên và nhóm node: nodes.json do scripts/c4d/read_nodes.py ghi ra. Cây XPresso Pool và menu Redshift: đọc trên màn hình Cinema 4D 2027.1.1 ngày 26/12/2026.
Octane chưa có trong máy nên chỉ ghi tên theo tài liệu, không ghi đường menu."""
import collections, json, re
nm = lambda s: re.sub(r"[^a-z0-9]+", " ", s.replace("\xa0", " ").lower()).strip()
kv = lambda s: {a.strip(): b.strip() for a, b in (x.split("=") for x in s.replace("\n", ";").split(";") if x.strip())}
# Tài liệu và phần mềm gọi tên khác nhau. Ghép theo mã nội bộ của node và phần giải thích.
NODE = kv("""nodes-distribution=Distribution;flight-path=Flightpath;fourside=4-Side;break-spline-modifier=Break Spline Modifer;set-edge-flow=Set Flow;set-point-value=Set Points Value;weave-spline=Weave Spline Generator;save-selection=Store Selection
shrinkselection=Shrink Selection;build-selection=Assemble Selection;selection-to-indices=Selection to Indexes;split-spline=Divide Spline;spline-assembler=Assemble Spline;tessellate-spline=Tesselate Spline;surface-scale-blue-noise=Surface Scaled Blue-Noise
dms-to-angles=DMS to Geoposition;float-fornula=Float Formula;sum=Aggregate;ocio-transformation=OCIO Transform;geoposition-to-rectangular=Geoposition on Equirectangular;hex-to-colors=Hex to Color;swap-and-erase-elements=Swap Erase Elements;sort-container=Sort Collection
output=Print;upper-lower-case=Letter Case;split-string=Split String;connect-string=Concatenate;random-character-generator=Random String Generator;random-text-from-default=Random String From Source;database-parser=Import Data;rerout=Wire Rerouter
metal-surface=Metal Finish Surface;multiray-generator=Trace Multi-Ray;generator-ray=Trace Ray;remap=Field Remap;spline-tessellation-op=Spline Tesselation Op;command-line-text=Commandline Text""")
POOL = {k: v.split(",") for k, v in kv("""General=Bitmap,Bounding Box,Collision,Color Temperature,Constant,FlipFlop,Freeze,Get Nearest Point,Get Nearest Point on Spline,Link List,Memory,MonoFlop,Noise,Object,Object Index,Point,Polygon,Random,Ray Collision,Reference,Remark,Result,Sound,Spline,Spy,Time,Track,Vertex Color,Vertex Map
Adapter=Matrix2Vectors,Reals2Vector,Universal,Vector2Reals,Vectors2Matrix;Bool=Boole,NOT,Switch
Calculate=Absolute,Clamp,Colorspace,Cross Product,Degree,Distance,Dot Product,FloatFunc:Exp,FloatMath:Add,Formula,Invert,Math:Add,Matrix2HPB,MatrixMulVector,Mix,Negate,Range Mapper,Trigonometric,Vector2Matrix
Script=Command Line Argument,Python;Logic=Compare,Condition,Equal,Is Null,Order,Override;Iterator=Hierarchy,Iteration,Material,ObjectList,Selection,Tag;Motion Graphics=Data,Falloff,MoGraph Selection,MoGraph Weight,Sample""").items()}
XP = kv("""linklist=Link List;index=Object Index;ray=Ray Collision;bool=Boole;negate-boole=NOT;abs=Absolute;rangemapper=Range Mapper;floatfunc=FloatFunc:Exp;floatmath=FloatMath:Add;inv=Invert;cross=Cross Product;math=Math:Add;negate-number=Negate;dot=Dot Product
null=Is Null;iterate=Iteration;adapter=Universal;matrix2vector=Matrix2Vectors;real2vector=Reals2Vector;vector2real=Vector2Reals""")
MG = {"motion-graphics-data": "Data", "sample-effector": "Sample", "mograph-selection-node": "MoGraph Selection", "mograph-weight-node": "MoGraph Weight", "mograph-falloff-node": "Falloff"}
ATT = "Chọn {} rồi chỉnh trong bảng Attributes."
RS_NODE = kv("""ambient-occlusion=AO;texture-sampler=Texture;tri-planar=TriPlanar;normal-map-legacy=Normal Map;noise-texture=Noise;sprite-node=Sprite;material-legacy=Material;output-node=Output""")
RS_ANY = {"substance-3d-material": "Substance 3D Material", "color": "Color", "value": "Value"}  # node dùng chung của Maxon
RS_GROUP = {"math-float-shaders": ("Math", "Float", "Nhóm nhiều node tính với số. Gõ tên phép tính, ví dụ Add hoặc Mul."), "math-vector-shaders": ("Math", "Vector", "Nhóm nhiều node. Gõ Vector để thấy cả nhóm."),
            "general-color-math-shaders": ("Math", "Color", "Nhóm nhiều node. Gõ tên phép tính, ví dụ Color Mix."), "store-to-aov": ("Utility", "AOV", "Có ba node: Store Color, Store Integer và Store Scalar To AOV.")}
# Menu Redshift trên menu chính. Bước cuối để trống là cả nhóm.
RS_MENU = {k: v.split("›") for k, v in kv("""redshift-proxy=Objects›RS Proxy;volume-object=Objects›RS Volume;clouds=Objects›RS Clouds;volumetric-scattering-and-fog=Objects›RS Environment;redshift-camera=Cameras›Standard;fisheye-camera=Cameras›Fisheye;cylindrical-camera=Cameras›Cylindrical
spherical-camera=Cameras›Spherical;stereo-spherical-camera=Cameras›Stereo-Spherical;redshift-light=Lights›;physical-light=Lights›;dome-light=Lights›Dome Light;sun-sky=Lights›RS Sun & Sky;physical-sun=Lights›Physical Sun;portal-light=Lights›Portal Light;ies-light=Lights›IES Light
mesh-lights=Lights›Area Light;render-view=RS RenderView;render-aov=RS AOV Manager;integrated-aovs=RS AOV Manager;light-group-aovs=RS AOV Manager;custom-aovs=RS AOV Manager;cryptomatte=RS AOV Manager""").items()}
RS_MAT = {"openpbr-material": "OpenPBR", "toon-material": "Toon", "standard-volume": "Standard Volume", "standard-volume-shader": "Standard Volume", "principled-hair": "Principled Hair", "incandescent": "Incandescent"}  # đọc trên màn hình
RSET = lambda *s: ["Render Settings", *s]
RS_SET = {"basic-render-settings": RSET("Basic", "Redshift"), "advanced-render-settings": RSET("Advanced", "Redshift"), "redshift-live": RSET("Basic", "Redshift", "Rendering Mode", "Live"), "gi-engines": RSET("Advanced", "Redshift", "Global Illumination"),
          "the-brute-force-gi-engine": RSET("Advanced", "Redshift", "Global Illumination", "Primary GI Engine"), "the-irradiance-point-cloud-gi-engine": RSET("Advanced", "Redshift", "Global Illumination", "Secondary Engine"),
          "the-irradiance-cache-gi-engine": RSET("Advanced", "Redshift", "Global Illumination", "Primary GI Engine"), "photon-mapping-for-caustics": RSET("Advanced", "Redshift", "Caustics")}
TAG = ["Object Manager", "Tags", "Render Tags", "RS Object"]
RS_NOTE = {"physical-light": "Gồm Area, Point, Spot và Infinite Light.", "redshift-light": "Chọn một kiểu đèn trong nhóm này.", "mesh-lights": "Tạo Area Light, rồi đổi Area Shape sang Mesh.", "common-redshift-light-parameters": ATT.format("đèn Redshift"), "light-shadow-linking": ATT.format("đèn Redshift") + " Danh sách vật nằm ở tab Project.",
           "camera-basics": ATT.format("camera Redshift"), "bokeh": ATT.format("camera Redshift"), "photographic-exposure": ATT.format("camera Redshift"), "lens-distortion": ATT.format("camera Redshift"), "postfx": "Nằm trong cửa sổ RS RenderView.",
           "redshift-camera-tag": "Không hiện trong menu của Cinema 4D 2027. Dùng camera Redshift thay cho tag này.", "color-management-ocio-aces": "Redshift lấy cài đặt màu ở Project Settings.", "visibility": "", "subdivision-and-displacement": "", "matte-options": "", "boolean-clipper": "Gắn tag lên vật dùng để cắt, rồi bật Clipper."}
OPEN = {"scene": "Window › Node Editor", "mat": "Bấm đúp vật liệu node trong Material Manager", "rs": "Bấm đúp vật liệu Redshift trong Material Manager", "x": "Bấm đúp tag XPresso của vật", "o": "Live Viewer: Materials › Octane Node Editor"}
MATCAT = {"Material Generator", "Context", "2D", "Surface", "Material"}
# Các node của MATCAT cũng có trong Node Editor của cảnh. Danh sách đọc trên màn hình ngày 26/12/2026.
INSCENE = set("""Basic Gradient,Basic Noise,Blackbody,Checkerboard,Circle,Complex Noise,Gradient,Grid,Hash,Image,Line,N-Gon,Noise,Patterns Generator,Spiral,Star,Veins,Voronoi Noise,Wood
Get Shading Context,Override Shading Context,Projection,Scatter,Set Shading Context,UV Distorter,UV Reprojection,UV Transform,UVW Transform,Area Average,Blur,Cache,Kernel""".replace("\n", ",").split(","))
STD = "Dùng cho vật liệu node chuẩn, tức renderer Standard hoặc Physical. Không có trong Node Editor của cảnh hay của vật liệu Redshift."
DOC = "Tên theo tài liệu Octane, chưa đối chiếu trong phần mềm. Không thấy thì gõ một phần tên."
OC_NAME = {"image-tiles-udims": "Image Tiles", "compare-node": "Compare", "osl-vertex-displacement": "Vertex Displacement"}
OC_SKIP = set("custom-texture channel-utility-nodes texture-compression cinema-4d-surfaces octane-material redshift-standard-material-support nested-dielectrics using-mediums-with-materials volume-mediums".split())
OC_ALSO = set("absorption-medium scattering-medium random-walk-medium standard-volume-medium blackbody-emission texture-emission".split())
OC_NOTE = {"camera": "Nằm trong Octane Camera Tag gắn vào camera.", "Render Kernels": "Chọn trong mục Kernels của Octane Settings."}


def build(cat_rows, nodes_file, menu_rows, out, none, errs):
    d = json.load(open(nodes_file, encoding="utf-8")); C = d["categories"]; ix = collections.defaultdict(list)
    def path(p):
        o = []
        while p in C and len(o) < 8: o.insert(0, C[p][0]); p = C[p][1]
        return o
    for i, n, p in d["nodes"]: ix["rs" if "redshift" in i else "c4d", nm(n)].append((n, path(p)))
    real = {(tuple(x[1][1:]), x[2]) for x in menu_rows if x[1][:1] == ["Redshift"]}
    def node(kind, name, group=None):
        hit = ix[kind, nm(name)]
        g = [x for x in hit if group and x[1] and nm(x[1][-1]) == nm(group)] or hit
        return g[0] if g else None
    def put(full, x, o): out[full] = {**({"m": ["Node Editor", *x[1], x[0]]} if x[1] else {}), "q": x[0], "e": "node", "o": o}
    for full, src, ty, name, crumb, *_ in cat_rows:
        i = full.split("-", 1)[1]; g = crumb.split(" › ")[-1]
        if ty == "read": continue
        if src == "c4d" and ty == "node":
            i = i[5:]; g = {"Geometry Utility": "Geo Utility"}.get(g, g)
            if i in NODE and not node("c4d", NODE[i], g): errs.append(f"{i}: không có node {NODE[i]}")
            x = node("c4d", NODE.get(i, name), {"nodes-distribution": "Asset Construction"}.get(i, g))
            # Trùng tên nhưng khác hẳn nhóm thì không nhận bừa.
            if not x: none.append(full); continue
            std = (x[1][-1] if x[1] else g) in MATCAT and x[0] not in INSCENE
            put(full, x, OPEN["mat" if std else "scene"])
            if std: out[full]["n"] = STD
        elif src == "c4d" and (ty == "xpresso" or i in MG):
            base = re.sub(r"-operator\b|^node-", "", i); want = MG.get(i) or XP.get(base) or re.sub(r" [Oo]perator.*", "", name)
            grp = next((k for k, v in POOL.items() if want in v and (k == "Motion Graphics") == (i in MG)), None)
            if i == "xpresso-pool": out[full] = {"q": "XPresso Pool", "n": "Cũng là tab X-Pool trong XPresso Editor."}
            elif i == "xpresso-manager": out[full] = {"n": "Là tab X-Manager trong XPresso Editor. Bấm đúp tag XPresso của vật để mở cửa sổ này."}
            elif i in ("xpresso-editor", "xpresso-editor-menu", "xpresso-context-menus"): out[full] = {"n": "Bấm đúp tag XPresso của vật để mở XPresso Editor." + (" Bấm chuột phải trong cửa sổ đó." if "context" in i else "")}
            elif i == "set-driven-keys": out[full] = {"n": "Bấm chuột phải lên tên thông số trong Attribute Manager."}
            elif grp: out[full] = {"m": ["X-Pool", "System Operators", *([] if i in MG else ["XPresso"]), grp, want], "q": want.split(":")[0], "e": "x", "o": OPEN["x"]}
            elif full not in out and full not in none: none.append(full)
            if full in out and full in none: none.remove(full)
        elif src == "rs":
            o = {}
            if i in RS_MENU:
                *a, b = RS_MENU[i]; o["m"] = ["", "Redshift", *a, *([b] if b else [])]
                if b and (tuple(a), b) not in real: errs.append(f"{full}: không thấy {a} {b} trong menu Redshift")
                if b and a[:1] != ["Cameras"]: o["q"] = b
            elif i in RS_SET: o["m"] = RS_SET[i]
            elif i in RS_GROUP: a, b, n = RS_GROUP[i]; o = {"m": ["Node Editor", "Nodes", a, b], "n": n, "o": OPEN["rs"]}
            elif i in ("visibility", "subdivision-and-displacement", "matte-options", "boolean-clipper"): o["m"] = TAG
            elif ty in ("texture", "material", "volume"):
                x = node("c4d", RS_ANY[i], {"value": "Math"}.get(i)) if i in RS_ANY else node("rs", RS_NODE.get(i) or RS_MAT.get(i, "") and name.replace(" Shader", "") or name)
                if i in RS_NODE and not x: errs.append(f"{full}: không có node {RS_NODE[i]}")
                if x: put(full, x, OPEN["rs"]); o = out[full]
                if i in RS_MAT: o["m"] = ["", "Redshift", "Materials", "Materials", RS_MAT[i]]; o.pop("o", None)
            if RS_NOTE.get(i): o["n"] = RS_NOTE[i]
            if o: out[full] = o
            else: none.append(full)
        elif src == "oc":
            if (ty in ("texture", "material") or i in OC_ALSO) and i not in OC_SKIP: out[full] = {"q": OC_NAME.get(i, name), "e": "oc", "o": OPEN["o"], "n": DOC}
            elif ty == "camera": out[full] = {"n": OC_NOTE["camera"] + " Theo tài liệu Octane."}
            elif g == "Render Kernels": out[full] = {"n": OC_NOTE[g] + " Theo tài liệu Octane."}
            else: none.append(full)
