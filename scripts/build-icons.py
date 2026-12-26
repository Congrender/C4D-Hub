"""Bộ icon riêng của Hub. Sửa hình trong scripts/icons/dot*.py rồi chạy: python3 scripts/build-icons.py
Ghi public/fig/icons-<mã>.svg (mỗi mục một symbol) và content/icons.json (tệp nào, loại mục nào có icon, màu nhóm, hình đại diện của loại)."""
import glob, hashlib, json, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); sys.path.insert(0, "scripts/icons")
from flat import PAL
import dot1, dot2, dot3
cat = json.load(open("public/data/catalog.json")); c4d = lambda d: {"c4d-" + k: v for k, v in d.items()}
G, GROUP, TYPE = {**c4d(dot1.G), **dot2.G, **c4d(dot3.G)}, {**dot1.GROUP, **dot2.GROUP, **dot3.GROUP}, {**{k: "c4d-" + v for m in (dot1, dot3) for k, v in m.TYPE.items()}, **dot2.TYPE}
COLOR = dict(sorted({**dot2.COLOR, **c4d(dot3.COLOR)}.items()))  # mục khác màu với nhóm, ví dụ nguồn phát hạt
need = {r[0] for r in cat if r[2] in GROUP}
if need != set(G): sys.exit(f"thiếu hình: {sorted(need - set(G))}\nthừa hình: {sorted(set(G) - need)}")
svg = '<svg xmlns="http://www.w3.org/2000/svg">' + "".join(f'<symbol id="{k}" viewBox="0 0 24 24">{v}</symbol>' for k, v in sorted(G.items())) + "</svg>\n"
v = hashlib.sha256(svg.encode()).hexdigest()[:8]
for f in glob.glob("public/fig/icons-*.svg"): os.remove(f)
open(f"public/fig/icons-{v}.svg", "w").write(svg)
json.dump({"v": v, "group": GROUP, "type": TYPE, "color": COLOR}, open("content/icons.json", "w"), ensure_ascii=False, indent=1)
print(len(G), "icon,", len(svg) // 1024, "KB")
print("\n".join(f".ic-{k} {{ --c: {a}; }} .dark .ic-{k} {{ --c: {b}; }}" for k, (a, b) in PAL.items() if k in {*GROUP.values(), *COLOR.values()}))
