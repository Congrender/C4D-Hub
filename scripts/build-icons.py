"""Bộ icon riêng của Hub. Sửa hình trong scripts/icons/dot*.py rồi chạy: python3 scripts/build-icons.py
Ghi public/fig/icons-<mã>.svg (mỗi mục một symbol) và content/icons.json (tệp nào, loại mục nào có icon, màu nhóm, hình đại diện của loại)."""
import glob, hashlib, json, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); sys.path.insert(0, "scripts/icons")
from flat import PAL
import dot1
SETS = [dot1]
cat = json.load(open("public/data/catalog.json")); G, GROUP, TYPE = {}, {}, {}
for m in SETS: G.update({"c4d-" + k: v for k, v in m.G.items()}); GROUP.update(m.GROUP); TYPE.update({k: "c4d-" + v for k, v in m.TYPE.items()})
need = {r[0] for r in cat if r[2] in GROUP}
if need != set(G): sys.exit(f"thiếu hình: {sorted(need - set(G))}\nthừa hình: {sorted(set(G) - need)}")
svg = '<svg xmlns="http://www.w3.org/2000/svg">' + "".join(f'<symbol id="{k}" viewBox="0 0 24 24">{v}</symbol>' for k, v in sorted(G.items())) + "</svg>\n"
v = hashlib.sha256(svg.encode()).hexdigest()[:8]
for f in glob.glob("public/fig/icons-*.svg"): os.remove(f)
open(f"public/fig/icons-{v}.svg", "w").write(svg)
json.dump({"v": v, "group": GROUP, "type": TYPE}, open("content/icons.json", "w"), ensure_ascii=False, indent=1)
print(len(G), "icon,", len(svg) // 1024, "KB")
print("\n".join(f".ic-{k} {{ --c: {a}; }} .dark .ic-{k} {{ --c: {b}; }}" for k, (a, b) in PAL.items() if k in set(GROUP.values())))
