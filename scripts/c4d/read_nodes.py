"""C4D Hub: doc ten va nhom cua cac node, ghi ra Documents/C4D-Hub-menu/nodes.json.
Chi doc kho Asset. Khong sua canh, khong sua cai dat, khong tai asset ve."""
import json
import os
import maxon


def main():
    log = []
    repo = maxon.AssetInterface.GetUserPrefsRepository()
    lang = maxon.LanguageRef()
    try:
        lang = maxon.Resource.GetDefaultLanguage()
    except Exception as e:
        log.append("lang: %r" % e)

    def find(kind):
        return repo.FindAssets(kind, maxon.Id(), maxon.Id(), maxon.ASSET_FIND_MODE.LATEST)

    def name(a):
        try:
            return str(a.GetMetaString(maxon.OBJECT.BASE.NAME, lang, ""))
        except Exception as e:
            if len(log) < 20:
                log.append("name: %r" % e)
            return ""

    def parent(a):
        try:
            return str(maxon.CategoryAssetInterface.GetParentCategory(a))
        except Exception as e:
            if len(log) < 20:
                log.append("parent: %r" % e)
            return ""

    cats = {str(a.GetId()): [name(a), parent(a)] for a in find(maxon.AssetTypes.Category())}
    nodes = [[str(a.GetId()), name(a), parent(a)] for a in find(maxon.AssetTypes.NodeTemplate())]
    folder = os.path.join(os.path.expanduser("~"), "Documents", "C4D-Hub-menu")
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, "nodes.json"), "w", encoding="utf-8") as f:
        json.dump({"categories": cats, "nodes": nodes, "log": log}, f, ensure_ascii=False, indent=0)
    print("C4D Hub: xong,", len(nodes), "node,", len(cats), "nhom,", len(log), "loi")


if __name__ == "__main__":
    main()
