"""Đường tới lệnh: ghép mục Danh mục với cây menu thật của Cinema 4D 2027.
Nguồn: menus.json do scripts/c4d/read_menus.py ghi ra. Chạy: python3 scripts/build-where.py <menus.json> <nodes.json>
Ghi content/where.json: {mã: {m: [cửa sổ hoặc "", bước, bước…], q: tên để gõ trong Commander, k: phím, n: ghi chú, e: nơi gõ tên, o: cách mở cửa sổ}}"""
import collections, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import where_nodes
ARGS = [os.path.abspath(x) for x in sys.argv[1:3]]
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SRC = json.load(open(ARGS[0], encoding="utf-8")); CAT = json.load(open("public/data/catalog.json"))
# Tên hiển thị của các nhánh menu, đọc trên màn hình Cinema 4D 2027.1.1 ngày 26/12/2026.
L = dict(x.split("=") for x in """EDITOR_FILE=File;EDITOR_EDIT=Edit;MENU_CREATE=Create;SUBMENU_SPLINE=Spline;MENU_OBJECT=Mesh;EDITOR_NURBS=Generator;EDITOR_DEFORMATION=Deformer;MENU_FIELD=Field;EDITOR_SCENE=Environment;MENU_CAMERA=Camera;MENU_LIGHT=Light;MENU_MATERIAL=Material;MENU_XREF=XRef;MENU_TAG=Tag;ANIMATIONTAGS=Animation Tags;SIMULATIONTAGS=Bullet Tags;CAMERATAGS=Camera Tags;HAIRTAGS=Hair Tags;TEXTURINGTAGS=Material Tags;MODELINGTAGS=Modeling Tags;MOGRAPHTAGS=MoGraph Tags;GENERALTAGS=Other Tags;SCRIPTTAG=Programming Tags;RENDERTAGS=Render Tags;RIGGINGTAGS=Rigging Tags;XPBDSIMULATIONTAGS=Simulation Tags;PHOENIXTAGS=Tracker Tags;MENU_MODES=Modes;MENU_EXECUTION=Execution;MENU_COORDINATES=Coordinates;EDITOR_SNAPPING=Snap;MENU_WORKPLANE=Workplane;EDITOR_SELECTION_TOOLS=Select;SELECTIONFILTER=Selection Filter;EDITOR_TOOLS=Tools;CENTERAXIS=Axis;SUBMENU_GUIDE=Guide;MENU_DOODLE=Doodle;MENU_CONVERSION=Convert;MENU_SPLINE=Spline;MENU_MESH=Mesh;SUBMENU_ADD=Add;SUBMENU_REMOVE=Remove;SUBMENU_CLONE=Clone;SUBMENU_CUT=Cut;SUBMENU_MOVE=Move;SUBMENU_TANGENTS=Tangents;SUBMENU_SEGMENTS=Segments;SUBMENU_POINT_ORDER=Point Order;SUBMENU_BOOLE_COMMANDS=Boole Commands;MENU_NGON=N-Gons;MENU_NORMALS=Normals;MENU_SCULPTING=Sculpt;MENU_BRUSHES=Brushes;SUBMENU_UV=UV;MENU_VOLUME=Volume;MENU_VOLUME_FILTER_SDF=Signed Distance Field Filters;MENU_VOLUME_FILTER_FOG=Fog Filters;MENU_VOLUME_FILTER_VECTOR=Vector Filters;MENU_MOGRAPH=MoGraph;MENU_EFFECTOR=Effector;EDITOR_CA=Character;EDITOR_CA_MANAGER=Manager;CONSTRAINTS=Constraints;CA_BUILDER=Character Builder;EDITOR_CA_COMMANDS=Commands;MOCCACONVERSION=Convert;TIMELINE_NAVIGATION=Animate;TIMELINE_PLAY_MODE=Play Mode;SUBMENU_PLAYBACK=Playback;TIMELINE_RECORD=Record;TIMELINE_KEYFRAME=Keyframe;TIMELINE_FRAME_RATE=Frame Rate;SUBMENU_PREVIEWRANGE=Preview Range;SUBMENU_SHOWTRACKS=Show Tracks;EDITOR_SIMULATION=Simulate;SUBMENU_FORCES=Forces;EDITOR_SIMULATION_CONNECTOR=Connectors;FP_EMITTER_SUBMENU=Emitters;FP_GROUP_SUBMENU=Groups;FP_CONDITION_SUBMENU=Conditions;FP_MODIFIER_SUBMENU=Modifiers;SUBMENU_HAIROBJECTS=Hair Objects;EDITOR_PHOENIX=Tracker;SUBMENU_PHOENIX_CONSTRAINTS=Constraints;EDITOR_RENDER=Render;MENU_NODE_SPACES=Node Spaces;EDITOR_PIPELINE=Extensions;SUBSTANCE_ENGINE=Substance Engine;GOZ_BRIDGE=Go ZBrush;EDITOR_WINDOW=Window;LAYOUT=Customization;SB_TAGS=Tags;SB_FILE=File;SB_OBJECTS=Object;EDITOR_EXPORT_CMD=Export""".split(";"))
# Lệnh gốc chỉ có mã, không trả về tên qua Python.
IDM = dict(x.split("=") for x in """SPLINE_CROSSSECTION=Cross Section;MODELING_SUBDIVIDE=Subdivide;MODELING_OPTIMIZE=Optimize;SPLINE_CREATEOUTLINE=Create Outline;MODELING_DISCONNECT=Disconnect;MODELING_SPLIT=Split;SPLINE_LINEUP=Straighten;SPLINE_HARDINTER=Hard Interpolation;SPLINE_SOFTINTER=Soft Interpolation;SPLINE_EQUALLENGTH=Equal Tangent Length;SPLINE_EQUALDIRECTION=Equal Tangent Direction;SPLINE_JOINSEGMENT=Join Segment;SPLINE_BREAKSEGMENT=Break Segment;MODELING_EXPLODESEGMENTS_SPLINE=Explode Segments;SPLINE_REORDER=Set First Point;SPLINE_REVERSE=Reverse Sequence;SPLINE_MOVEDOWN=Move Down Sequence;SPLINE_MOVEUP=Move Up Sequence;MODELING_TRIANGULATE=Triangulate;CHANGEPOLYGON_ORDER=Change Point Order;MODELING_ALIGNNORMALS=Align Normals;MODELING_REVERSENORMALS=Reverse Normals;BREAKPHONG=Break Phong Shading;UNBREAKPHONG=Unbreak Phong Shading;PHONGTOSELECTION=Select Broken Phong Edges;ACHSEN=Enable Axis;SEL_ALL=Select All;SEL_NONE=Deselect All;SEL_INVERT=Invert;SEL_CONNECTED=Select Connected;SEL_GROW=Grow Selection;SEL_SHRINK=Shrink Selection;HIDESEL=Hide Selected;HIDEUNSEL=Hide Unselected;UNHIDE=Show All;HIDEINVERT=Invert Visibility;GENERATESELECTION=Store Selection;SETVERTEX_FROM_SELECTION=Set Vertex Weight...;MAKEFLAECHEN=Make Editable;TAKEANIM=Current State to Object;VERBINDEN=Connect Objects;CONNECTANDDELETE=Connect Objects + Delete;MODELING_EXPLODESEGMENTS_POLY=Polygon Islands to Objects;BAKEASALEMBIC=Bake as Alembic;STATISTICS=Scene Info;MATERIAL_MANAGER=Material Manager;SPREADSHEET=Structure Manager;AUTOKEYS=Autokeying;RECORD=Record Active Objects;RENDERALL=Render Viewport;RENDERAUSSCHNITT=Render Region;RAYTRACING=Render to Picture Viewer;GOTOFRAME=Go to Frame...;SOUNDONOFF=Play Sound;HINZULADEN=Merge...;POLYACHSE=Empty Spline;POLYACHSE2=Empty Polygon""".split(";"))
clean = lambda s: re.sub(r"^#\$\w ", "", s).strip()
ROWS, ALLP = [], []
def walk(items, path, root):
    t = next((x["raw"] for x in items if "title" in x), ""); path = path + [re.sub("^(IDS|NEWTL_M)_", "", t)] if t else path
    if t: ALLP.append(path)
    for x in items:
        if "cmd" in x:
            name = clean(x["name"]) or IDM.get(x["cmd"][4:], "")
            if name: ROWS.append((root, path, name, x["id"]))
        elif x.get("kind") == 1: walk(x["items"], path, root)
for m, v in SRC["menus"].items():
    for x in v:
        if "items" in x: walk(x["items"], [], m)
# Có trong cây menu nội bộ nhưng không hiện trên menu khi cảnh dùng Redshift (đã đối chiếu trên màn hình).
HIDDEN = {("EDITOR_SCENE", x) for x in "Sky Floor Environment Background Foreground".split()} | {("MENU_LIGHT", "Light"), ("MENU_LIGHT", "Physical Sky"), ("MENU_CAMERA", "Camera"), ("CAMERATAGS", "RS Camera"), ("RENDERTAGS", "Compositing"), ("RENDERTAGS", "Architectural Grass"), ("EDITOR_TOOLS", "Lighting Tool")}
WIN = {"M_EDITOR": "", "M_OBJECT_MANAGER": "Object Manager"}
norm = lambda s: re.sub(r"[^a-z0-9]+", " ", re.sub(r"\b(object|tool|tag|deformer|generator|expression|effector)\b", "", s.lower())).strip()
OK = {"primitive": ["MENU_OBJECT"], "spline": ["SUBMENU_SPLINE"], "generator": ["EDITOR_NURBS", "MENU_MOGRAPH", "MENU_VOLUME", "MENU_CREATE"], "deformer": ["EDITOR_DEFORMATION", "MENU_MOGRAPH"], "effector": ["MENU_EFFECTOR"], "field": ["MENU_FIELD"],
      "tag": ["SB_TAGS"], "tool": ["MENU_MESH", "MENU_SPLINE"], "sculpt": ["MENU_SCULPTING", "MENU_BRUSHES"], "common": ["MENU_MODES", "EDITOR_SELECTION_TOOLS", "EDITOR_TOOLS", "SB_TAGS"], "sim": ["EDITOR_SIMULATION", "SB_TAGS"],
      "anim": ["TIMELINE_NAVIGATION"], "character": ["EDITOR_CA", "SB_TAGS"], "tracker": ["EDITOR_PHOENIX", "SB_TAGS"], "env": ["MENU_CREATE"], "manage": ["EDITOR_WINDOW", "EDITOR_FILE", "EDITOR_EDIT", "EDITOR_RENDER", "EDITOR_PIPELINE", "MENU_MODES"], "mograph": ["MENU_MOGRAPH"]}
LEGACY = {"LEGACY_PARTICLES_SUBMENU", "EDITOR_MVP"}
# Ghép tay: mã → tên thật trong menu. Có dấu › thì là nhánh rồi tên. Mọi tên đều được tìm lại trong cây menu, không có là báo lỗi.
HAND = {k.strip(): v.strip() for k, v in (x.split("=", 1) for x in """
motions=Motion System;dynamics-body-tag=SIMULATIONTAGS›Rigid Body;collider=HAIRTAGS›Hair Collider;selection=HAIRTAGS›Hair Selection;hair-vertex-tag=HAIRTAGS›Hair Vertex;light=HAIRTAGS›Light;render=HAIRTAGS›Render;hair-material=HAIRTAGS›Hair Material
uvw-from-projection=TEXTURINGTAGS›UV Projection;sds-weighting=SDS Weight;redshift-object-tag=RS Object;4-sided-object=4-Side;spline=Empty Spline;polygon-object-mesh=Empty Polygon;squash-and-stretch=Squash & Stretch;shrinkwrap-deformer=Shrink Wrap
scene-nodes-field=Nodes Field;scene-nodes-effector=Nodes;randomize=MENU_EFFECTOR›Random;stich-and-sew=Stitch and Sew;path-loop-cut=Loop/Path Cut;set-edge-flow=Set Flow;normal-editing-manager=MENU_NORMALS›Normal Editing;spline-sketch=Sketch
slide-tool=Slide;weld-uv-points-edges=Weld UVs;redshift-matrix-scatter=Matrix Scatter;redshift-volume=RS Volume;architectural-grass=Grow Grass;connector=EDITOR_SIMULATION_CONNECTOR›;rigid-body=XPBDSIMULATIONTAGS›Rigid Body;cloth-tag=XPBDSIMULATIONTAGS›Cloth
belt-tag=XPBDSIMULATIONTAGS›Cloth Belt;rope=XPBDSIMULATIONTAGS›Rope;rope-belt-tag=XPBDSIMULATIONTAGS›Rope Belt;connector-tag=XPBDSIMULATIONTAGS›Connector;collider-tag=XPBDSIMULATIONTAGS›Collider;pyro-emitter-tag=XPBDSIMULATIONTAGS›Pyro Emitter;pyro-fuel-tag=XPBDSIMULATIONTAGS›Pyro Fuel
cloth-cache-tool=Cache Tool;particle-emitter=FP_EMITTER_SUBMENU›;particle-groups=Particle Group;blending=Blend;redshift-environment=EDITOR_SCENE›RS Environment;reference-manager=XRef Manager;redshift-bakeset=MENU_CREATE›RS BakeSet
points-mode=MENU_MODES›Points;edges-mode=MENU_MODES›Edges;polygons-mode=MENU_MODES›Polygons;model-mode=MENU_MODES›Model;object-mode=MENU_MODES›Object;animation-mode=MENU_MODES›Animation;texture-mode=MENU_MODES›Texture;tweak-mode=Tweak;snapping=Enable Snap;symmetry-mode=Enable Symmetry;workplane-modes=MENU_WORKPLANE›;workplanes=MENU_MODES›Workplane;viewport-solo-mode=Viewport Solo;coordinate-system=MENU_COORDINATES›;axis-lock-x-y-z=MENU_COORDINATES›;drawing-pipeline=MENU_EXECUTION›
selection-filter=SELECTIONFILTER›;invert-selection=EDITOR_SELECTION_TOOLS›Invert;save-selection=Store Selection;set-vertex-weight=Set Vertex Weight...;the-commander=Commander...;scatter-placement=Scatter Pen;freeze-transformation=Freeze Transform;unfreeze-transformation=Unfreeze Transform;name=Naming Tool;measure-tool=Measure & Construction;guide-draw=Guide Tool;guide-object=SUBMENU_GUIDE›Guide;doodle=Doodle Paint;doodle-object=Add Doodle Frame;connect-and-delete-objects=Connect Objects + Delete;polygon-groups-to-objects=Polygon Islands to Objects;randomize-tools-menu=EDITOR_TOOLS›Randomize;paint=Paint Tool;place=Place Tool
pose-libraries=Pose Library Browser;build-character=CA_BUILDER›;mirror-tool-rigging=Mirror Tool;rigging-conversion-commands=MOCCACONVERSION›;constraint=RIGGINGTAGS›Constraint;point-cache=RIGGINGTAGS›Point Cache;point-cache-deformer=EDITOR_DEFORMATION›Point Cache
play-mode=TIMELINE_PLAY_MODE›;play-forwards-play-backwards-stop=SUBMENU_PLAYBACK›;goto-start-goto-end=SUBMENU_PLAYBACK›;goto-frame=Go to Frame...;goto-next-frame-goto-previous-frame=SUBMENU_PLAYBACK›;goto-next-key-goto-previous-key=SUBMENU_PLAYBACK›;keyframe-selection=TIMELINE_KEYFRAME›;record-position-scale-rotation=TIMELINE_RECORD›;playback-frame-rate=TIMELINE_FRAME_RATE›;show-tracks=SUBMENU_SHOWTRACKS›;cappuccino-tool=Cappucino;add-animation-layer=Add Relative Animation Layer;timeline=Timeline (Dope Sheet)
viewport-settings=;export=EDITOR_EXPORT_CMD›;scene-info=Scene Info;render-view-viewport=Render Viewport;render-region=Render Region;render-to-picture-viewer=Render to Picture Viewer;redshift-aov-manager=EDITOR_RENDER›RS AOV Manager;node-space=MENU_NODE_SPACES›;substance=SUBSTANCE_ENGINE›Load Substance...;go-zbrush=GOZ_BRIDGE›;customize=LAYOUT›;lens-distortion-tool=Lens Distortion;ae-live-link=AE Live Link;combine-scene=Combine Scene...
the-motion-tracker-graph=Motion Tracker Graph View;sculpting-layer-manager=Sculpt Layers;baking-sculpt-objects=Bake Sculpt Objects;sculpt-tools-menu=MENU_SCULPTING›;spline-boole-commands=SUBMENU_BOOLE_COMMANDS›;uv-tools-and-commands=SUBMENU_UV›;disconnect-uvs=Disconnect UVs;volume-filter=MENU_VOLUME_FILTER_SDF›
text=MENU_OBJECT›Text;boolean-tag=MODELINGTAGS›Boolean;metaball-tag=MODELINGTAGS›Metaball;normal-tag=MODELINGTAGS›Normal;weight=RIGGINGTAGS›Weight;mograph-selection=MOGRAPHTAGS›MoGraph Selection;mograph-selection-tool=MENU_MOGRAPH›MoGraph Selection;material-tag=TEXTURINGTAGS›Material;object-manager=EDITOR_WINDOW›Object Manager;layer-manager=EDITOR_WINDOW›Layer Manager""".replace("\n", ";").split(";") if "=" in x)}
HAND.update({"sculpt-brush-" + x: "MENU_BRUSHES›" + x.capitalize() for x in "draw grab smooth wax knife pinch flatten inflate amplify fill repeat scrape erase select".split()})
HAND.update({"merge-objects": "EDITOR_FILE›Merge...", "resample-textures": "MENU_CREATE›Resample Textures", "hair": "SUBMENU_HAIROBJECTS›"})
HAND.update({"polygon-selection-tag": "GENERALTAGS›Polygon Selection", "joint-object": "EDITOR_CA›Joint", "scatter-object": "MENU_MOGRAPH›Scatter"})
HAND["sculpt-brush-mask"] = "MENU_SCULPTING›Mask"
# Phần của một cửa sổ: chỉ nói nó nằm ở đâu, không có lệnh riêng để gõ.
NOTE = {}
for k, v in {"timeline-navigation timeline-objects-area timeline-ruler timeline-keys-area timeline-layers-palette": "",
             "timeline-create-menu": "Create", "timeline-edit-menu": "Edit", "timeline-filter-menu": "Filter", "timeline-view-menu": "View", "timeline-frames-menu": "Frames", "timeline-functions-menu": "Functions", "timeline-keys-menu": "Keys", "timeline-f-curves-menu": "F-Curves", "timeline-marker-menu": "Marker", "timeline-bookmark-menu": "Bookmarks", "motion-system": "Motion System"}.items():
    for i in k.split(): NOTE[i] = (["", "Window", "Timeline (Dope Sheet)"], f"Trong cửa sổ Timeline, mở menu {v}." if v else "Là một phần của cửa sổ Timeline.")
for i in "file view display filter textures paint-tools".split(): NOTE[f"the-uv-editor-{i}-menu"] = (None, f"Chuyển sang bố cục UVEdit ở góc trên bên phải, rồi mở menu {i.replace('-', ' ').title()} của cửa sổ UV Editor.")
NOTE["animation-palette"] = (None, "Thanh nằm ngay dưới khung nhìn trong bố cục mặc định.")
OLD = "Không hiện trong menu của Cinema 4D 2027 khi cảnh dùng Redshift."
NOTE["camera-object-classic"] = NOTE["light-object-classic"] = (None, OLD)
NOTE["user-data"] = (["Attribute Manager", "User Data"], "Chọn một vật hoặc tag trước.")
FIELDLAYER = "Thêm trong danh sách Fields của Effector, deformer hoặc tag, không có ở menu chính."
short = collections.defaultdict(list)
for i, k in SRC["shortcuts"]:
    if k and k not in short[i]: short[i].append(k)
kn = lambda s: re.sub(r"\s|\+", "", s.lower()).replace("~", "")
DOCKEY = {norm(x["en"]): re.split(r" / | hoặc ", x["k"])[0] for x in json.load(open("content/shortcuts.json"))}
def row(r, whole=False):
    root, path, name, cid = r; o = {"m": [WIN[root]] + [L[p] if p in L else p for p in path] + ([] if whole else [re.sub(r"\.\.\.$", "", name)])}
    if not whole:
        o["q"] = re.sub(r"\.\.\.$", "", name)
        # Phím chỉ hiện khi bảng Phím tắt (lấy từ tài liệu) có, và Cinema 4D không báo phím khác.
        k = DOCKEY.get(norm(name)); live = [kn(x) for x in short.get(cid, [])]
        if k and (not live or kn(k) in live): o["k"] = k
    return o
out, errs, none = {}, [], []
for r in CAT:
    full, src, ty, name = r[0], r[1], r[2], r[3]; i = full[4:]
    if src != "c4d" or ty in ("node", "xpresso", "read"): continue
    if i in NOTE: out[full] = {"n": NOTE[i][1], **({"m": NOTE[i][0]} if NOTE[i][0] else {})}; continue
    if ty == "field" and r[4].split(" › ")[-1] != "Field Objects": out[full] = {"n": FIELDLAYER}; continue
    pool = [x for x in ROWS if x[0] in WIN and not LEGACY & set(x[1])]
    # Tag lấy đường ở Object Manager. Công cụ có ở cả Mesh lẫn Spline thì theo menu mà tài liệu xếp nó.
    pool.sort(key=lambda x: ("MENU_TAG" in x[1], r[4].startswith("Mesh Menu") and x[1][0] != "MENU_MESH", r[4].startswith("Spline Menu") and x[1][0] != "MENU_SPLINE"))
    if i in HAND:
        h = HAND[i]
        if not h: none.append(full); continue
        br, _, nm = h.rpartition("›")
        hit = [x for x in pool if (not br or x[1][-1] == br) and (not nm or x[2] == nm)] or [x for x in pool if br and br in x[1] and (not nm or x[2] == nm)]
        if not hit:
            if br and not nm and br in L:  # nhánh chỉ có lệnh không tên
                par = next((p for p in ALLP if p[-1] == br), None)
                if par: out[full] = row(("M_EDITOR", par, "", None), True); continue
            errs.append(f"{i}: không thấy {h} trong cây menu"); continue
        x = hit[0]; out[full] = row((x[0], x[1][:x[1].index(br) + 1] if not nm else x[1], x[2], x[3]), not nm)
    else:
        hit = [x for x in pool if norm(x[2]) == norm(name) and "MENU_TAG" not in x[1] and set(x[1]) & set(OK.get(ty, []))]
        if not hit: none.append(full); continue
        x = hit[0]
        if (x[1][-1], x[2]) in HIDDEN: out[full] = {"n": OLD}; continue
        out[full] = row(x)
    if ty not in ("tool", "common", "manage", "anim") or i == "show-all": out[full].pop("k", None)
    bad = [p for p in out[full].get("m", []) if re.match(r"^[A-Z_]{4,}$", p) and p not in ("LOD", "RS", "FFD")]
    if bad: errs.append(f"{i}: chưa có tên hiển thị cho {bad}")
where_nodes.build(CAT, ARGS[1], ROWS, out, none, errs)
if __name__ == "__main__":
    print("có đường:", sum("m" in v for v in out.values()), "| chỉ ghi chú:", sum("m" not in v for v in out.values()), "| có phím:", sum("k" in v for v in out.values()), "| chưa ghép:", len(none))
    print("chưa ghép:", " ".join(none))
    if errs: print("\n".join(errs)); sys.exit(1)
    json.dump(out, open("content/where.json", "w"), ensure_ascii=False, separators=(",", ":"))
