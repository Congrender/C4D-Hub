"""C4D Hub: doc cay menu cua Cinema 4D va ghi ra Documents/C4D-Hub-menu/menus.json.
Chi doc. Khong sua canh, khong sua menu, khong sua cai dat. Bo qua plugin cai them."""
import c4d, json, os
from c4d import gui, plugins

HOME = os.path.normcase(c4d.storage.GeGetStartupPath())
NAMES = {"M_EDITOR", "M_OBJECT_MANAGER", "M_OBJECTMANAGER", "M_MATERIAL_MANAGER", "M_MATERIALMANAGER", "M_ATTRIBUTE_MANAGER",
         "M_ATTRIBUTEMANAGER", "M_TIMELINE", "M_TIMELINE_MANAGER", "M_XPRESSO", "M_GV_MANAGER", "M_TEXTUREVIEW", "M_UVEDITOR",
         "M_VIEW", "M_BASEDRAW", "M_PICTUREVIEWER", "M_PICTURE_VIEWER", "M_LAYER_MANAGER", "M_TAKE_MANAGER", "M_NODE_EDITOR",
         "M_NODEEDITOR", "M_RENDERQUEUE", "M_STRUCTURE_MANAGER", "M_SCRIPT_MANAGER", "M_CONSOLE", "M_FCURVE"}


def scan():
    for root, _, files in os.walk(os.path.join(HOME, "resource")):
        for f in files:
            name = os.path.splitext(f)[0]
            if name.upper().startswith("M_"):
                NAMES.add(name.upper())


def text(s):
    s = str(s or "")
    if s.startswith("IDS_") and hasattr(c4d, s):
        try:
            return plugins.GeLoadString(getattr(c4d, s)) or s
        except Exception:
            return s
    return s


def command(s):
    s = str(s or "")
    cid = None
    if s.startswith("PLUGIN_CMD_") and s[11:].isdigit():
        cid = int(s[11:])
    elif isinstance(getattr(c4d, s, None), int):
        cid = getattr(c4d, s)
    name = ""
    if cid:
        try:
            name = c4d.GetCommandName(cid)
        except Exception:
            pass
    return {"cmd": s, "id": cid, "name": name}


def walk(bc, depth=0):
    out = []
    if depth > 8:
        return out
    for key, val in bc:
        if key == c4d.MENURESOURCE_SUBTITLE:
            out.append({"title": text(val), "raw": str(val)})
        elif key == c4d.MENURESOURCE_COMMAND:
            out.append(command(val))
        elif isinstance(val, c4d.BaseContainer):
            out.append({"kind": key, "items": walk(val, depth + 1)})
    return out


def builtin():
    kinds = {"command": c4d.PLUGINTYPE_COMMAND, "tool": c4d.PLUGINTYPE_TOOL, "object": c4d.PLUGINTYPE_OBJECT,
             "tag": c4d.PLUGINTYPE_TAG, "shader": c4d.PLUGINTYPE_SHADER, "node": c4d.PLUGINTYPE_NODE}
    out = []
    for kind, code in kinds.items():
        for p in plugins.FilterPluginList(code, True) or []:
            path = os.path.normcase(p.GetFilename() or "")
            if path and not path.startswith(HOME):
                continue
            out.append([kind, p.GetID(), p.GetName()])
    return out


def shortcuts():
    out = []
    for i in range(gui.GetShortcutCount()):
        bc = gui.GetShortcut(i)
        try:
            keys = [gui.Shortcut2String(bc[j], bc[j + 1]) for j in range(0, 20, 10) if bc[j + 1]]
            out.append([bc[c4d.SHORTCUT_PLUGINID], " ~ ".join(keys)])
        except Exception:
            pass
    return out


def safe(fn, log):
    try:
        return fn()
    except Exception as e:
        log.append("%s: %r" % (fn.__name__, e))
        return []


def main():
    log = []
    safe(scan, log)
    menus = {}
    for n in sorted(NAMES):
        try:
            bc = gui.GetMenuResource(n)
            if bc and len(bc):
                menus[n] = walk(bc)
        except Exception as e:
            log.append("%s: %r" % (n, e))
    data = {"version": c4d.GetC4DVersion(), "menus": menus, "plugins": safe(builtin, log), "shortcuts": safe(shortcuts, log), "log": log}
    folder = os.path.join(os.path.expanduser("~"), "Documents", "C4D-Hub-menu")
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, "menus.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=0)
    print("C4D Hub: xong,", len(menus), "menu,", len(data["plugins"]), "lenh,", len(data["shortcuts"]), "phim tat")


if __name__ == "__main__":
    main()
