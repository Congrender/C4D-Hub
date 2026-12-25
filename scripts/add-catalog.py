"""Nạp mục Danh mục từ các tệp content/catalog-src/*.txt. Chạy: python3 scripts/add-catalog.py [tệp…] (không ghi tệp thì nạp hết).
Mỗi mục:
  @id | Tên tiếng Việt | từ khóa để tìm (tùy chọn)
  Một câu nói nó làm gì                 (bỏ trống nếu mục đã có giải thích, khi đó chỉ thêm tên)
  ? Dùng khi nào                        (mỗi dòng một ý)
  - Thông số = nghĩa
  ! Hiện tượng = cách xử lý
  ~ mã liên quan, cách nhau bằng dấu cách | mã bài học
Có dòng ? hoặc - thì vào content/explained.json, chỉ có câu tóm tắt thì vào content/summary.json. Tên luôn vào content/names.json."""
import glob, json, sys
rd = lambda p, d: json.load(open(p)) if __import__("os").path.exists(p) else d
CAT = {r[0]: r for r in rd("public/data/catalog.json", [])}; L = {l["id"] for l in rd("content/lessons.json", [])}
E = rd("content/explained.json", []); S = rd("content/summary.json", {}); N = rd("content/names.json", {}); pos = {x["id"]: i for i, x in enumerate(E)}; errs = []; fresh = 0
def flush(b):
    global fresh
    if not b: return
    h = [x.strip() for x in b[0][1:].split("|")]; id = h[0]; body = b[1:]
    if id not in CAT: errs.append(f"mã không có: {id}"); return
    if len(h) > 1: N[id] = [h[1], h[2] if len(h) > 2 else ""]
    what = " ".join(x for x in body if x[0] not in "?-!~"); g = lambda c: [x[1:].strip() for x in body if x[0] == c]
    if not what: return
    kv = lambda x: [y.strip() for y in x.split(" = ", 1)]
    for x in g("-") + g("!"):
        if " = " not in x: errs.append(f"{id}: thiếu dấu = ở “{x[:40]}”"); return
    if not g("?") and not g("-"): S[id] = what; return
    rel, les = [], []
    for x in g("~"):
        p = x.split("|"); rel += [y if y[:3] in ("c4d", "rs-", "oc-") else "c4d-" + y for y in p[0].split()]; les += p[1].split() if len(p) > 1 else []
    for y in les:
        if y not in L: errs.append(f"{id}: bài không có {y}")
    for y in rel:
        if y not in CAT: errs.append(f"{id}: liên quan không có {y}")
    old = E[pos[id]] if id in pos else {}
    x = {**old, "id": id, "name": CAT[id][3], "what": what, "when": g("?"), "params": [kv(y) for y in g("-")], "pitfalls": [kv(y) for y in g("!")], "related": rel, "lessons": les}
    if id in pos: E[pos[id]] = x
    else: pos[id] = len(E); E.append(x); fresh += 1
    S.pop(id, None)
for f in sys.argv[1:] or sorted(glob.glob("content/catalog-src/*.txt")):
    b = []
    for s in open(f):
        s = s.strip()
        if not s or s[0] == "#": continue
        if s[0] == "@": flush(b); b = []
        b.append(s)
    flush(b)
for x in E:
    gone = [r for r in x["related"] if r not in pos and r not in S]
    if gone: errs.append(f"{x['id']}: liên quan tới mục chưa viết {gone}")
if errs: print(*errs, sep="\n"); sys.exit(1)
dump = lambda o, p: json.dump(o, open(p, "w"), ensure_ascii=False, indent=1)
dump(E, "content/explained.json"); dump(S, "content/summary.json"); dump(N, "content/names.json")
print("giải thích", len(E), "(mới", str(fresh) + ")", "| tóm tắt", len(S), "| tên", len(N), "| tổng", len(CAT))
