"""Thêm mục giải thích vào content/explained.json. Chạy: python3 scripts/add-explained.py <tệp .py>
Tệp gọi e(id, giải thích, [dùng khi nào], [(tham số, nghĩa)], [(hiện tượng, cách xử lý)], [liên quan], [bài], pair=...). Id lấy từ public/data/catalog.json; chạy lại thì mục cũ được thay."""
import json, sys
P = "content/explained.json"; E = json.load(open(P)); CAT = {r[0]: r for r in json.load(open("public/data/catalog.json"))}; L = {l["id"] for l in json.load(open("content/lessons.json"))}
def e(id, what, when, params, pitfalls=(), related=(), lessons=(), pair=None):
    assert id in CAT, id; x = dict(id=id, name=CAT[id][3], what=what, when=list(when), params=[list(p) for p in params], pitfalls=[list(p) for p in pitfalls], related=list(related), **({"pair": pair} if pair else {}), lessons=list(lessons))
    i = next((i for i, y in enumerate(E) if y["id"] == id), None); E.append(x) if i is None else E.__setitem__(i, x)
had = len(E); exec(open(sys.argv[1]).read()); ids = {x["id"] for x in E}; ok = ids | set(json.load(open("content/summary.json")))  # mục mới có tóm tắt cũng đã có trang riêng
for x in E:
    gone = [r for r in x["related"] if r not in ok]  # trang chưa có thì link sẽ hỏng
    if gone: print("bỏ link", x["id"], gone); x["related"] = [r for r in x["related"] if r in ok]
    for r in x["related"] + ([x["pair"]] if x.get("pair") else []): assert r in CAT and (r in ok or r == x.get("pair")), (x["id"], r)
    assert set(x["lessons"]) <= L, x["id"]
S = json.load(open("content/summary.json")); S = {k: v for k, v in S.items() if k not in ids}; json.dump(S, open("content/summary.json", "w"), ensure_ascii=False, indent=1)  # đã có giải thích thì bỏ tóm tắt
json.dump(E, open(P, "w"), ensure_ascii=False, indent=1); print(had, "->", len(E))
