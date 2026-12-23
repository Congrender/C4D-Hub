"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Box, Check, CircleCheck, Combine, RotateCcw, Spline, Square, Star, Tornado, X } from "lucide-react";
import { makeStage, type Stage } from "@/lib/stage";
import { DEF, clone, evaluate, find, move, step, type Kind, type Node, type Params } from "@/lib/object-tree";
import { Range } from "./sandbox-ui";

const N = (id: string, kind: Kind, name: string, kids: Node[] = []): Node => ({ id, kind, name, on: true, kids });
const ICON: Record<Kind, typeof Box> = { null: Square, cube: Box, spline: Star, extrude: Combine, bend: Spline, twist: Tornado };
const TONE: Record<Kind, string> = { null: "text-muted", cube: "text-link", spline: "text-link", extrude: "text-success", bend: "text-select", twist: "text-select" };
const START = { tree: () => [N("grp", "null", "Nhóm", [N("col", "cube", "Cột"), N("star", "spline", "Ngôi sao")]), N("ext", "extrude", "Extrude"), N("bend", "bend", "Bend"), N("twist", "twist", "Twist")], deform: () => [N("col", "cube", "Cột", [N("bend", "bend", "Bend"), N("twist", "twist", "Twist")])] };
const par = (t: Node[], id: string) => find(t, id)?.parent?.id ?? null;
const TASKS: { t: string; ok: (t: Node[]) => boolean }[] = [
  { t: "Làm ngôi sao thành khối", ok: (t) => par(t, "star") === "ext" },
  { t: "Chỉ uốn cây cột", ok: (t) => par(t, "bend") === "col" },
  { t: "Dùng một Bend uốn cả cột lẫn sao", ok: (t) => { const p = par(t, "bend"); const n = p ? find(t, p)!.node : null; return !!n && n.kind === "null" && !!find(n.kids, "col") && !!find(n.kids, "star"); } },
];
export default function TreeSandbox({ preset = "tree" }: { preset?: "tree" | "deform" }) {
  const box = useRef<HTMLDivElement>(null), stage = useRef<Stage | null>(null);
  const [tree, setTree] = useState<Node[]>(START[preset]);
  const [sel, setSel] = useState(preset === "tree" ? "star" : "bend");
  const [P, setP] = useState<Params>(preset === "tree" ? { seg: 24, bend: 80, twist: 120 } : { seg: 24, bend: 80, twist: 0 });
  const [msg, setMsg] = useState(""), [fail, setFail] = useState(false), [ready, setReady] = useState(false);
  const [drop, setDrop] = useState<{ id: string; at: "in" | "before" } | null>(null);
  const [won, setWon] = useState<boolean[]>([false, false, false]);
  const drag = useRef<string | null>(null);

  useEffect(() => {
    let dead = false; const el = box.current!;
    makeStage(el, { pos: preset === "tree" ? [180, 190, 860] : [20, 140, 640], target: [preset === "tree" ? 10 : -80, 0, 0], floor: -112 }).then((s) => { if (dead) s.dispose(); else { stage.current = s; setReady(true); } }).catch(() => setFail(true));
    return () => { dead = true; stage.current?.dispose(); stage.current = null; };
  }, [preset]);
  useEffect(() => {
    const s = stage.current; if (!s) return; const { T, scene } = s; const g = new T.Group();
    for (const sh of tree.flatMap((n) => evaluate(n, P))) {
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(sh.pts, 3)); const col = sh.src === "cube" ? 0x6f93d8 : 0xffc861;
      if (sh.line) g.add(new T.LineLoop(geo, new T.LineBasicMaterial({ color: col })));
      else { geo.setIndex(sh.idx); const flat = geo.toNonIndexed(); flat.computeVertexNormals(); g.add(new T.Mesh(flat, new T.MeshStandardMaterial({ color: col, roughness: 0.6, side: T.DoubleSide }))); g.add(new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x0b0e14, wireframe: true, transparent: true, opacity: 0.16 }))); }
    }
    scene.add(g); s.render();
    return () => { scene.remove(g); g.traverse((x) => { const m = x as import("three").Mesh; m.geometry?.dispose(); (m.material as import("three").Material)?.dispose?.(); }); };
  }, [tree, P, ready]);
  useEffect(() => { if (preset === "tree") setWon((w) => { const n = w.map((x, i) => x || TASKS[i].ok(tree)); return n.some((x, i) => x !== w[i]) ? n : w; }); }, [tree, preset]);

  const act = (r: Node[] | string) => { if (typeof r === "string") setMsg(r); else { setMsg(""); setTree(r); } };
  const explain = useMemo(() => {
    const f = find(tree, sel); if (!f) return ""; const { node, parent } = f;
    if (DEF(node.kind)) return !parent ? `${node.name} đang đứng một mình nên chưa uốn gì. Deformer cần một đối tượng cha.` : !node.on ? `${node.name} đang tắt.` : `${node.name} tác động lên cha của nó là ${parent.name}${parent.kids.some((k) => !DEF(k.kind)) ? ", cùng mọi con của cha" : ""}.`;
    if (node.kind === "extrude") return !node.kids.some((k) => k.kind === "spline") ? "Extrude chưa có spline bên trong nên chưa tạo ra gì. Generator cần con." : node.on ? "Extrude lấy spline bên trong nó và tạo thành khối." : "Extrude đang tắt, nên chỉ còn đường spline.";
    if (node.kind === "spline") return parent?.kind === "extrude" && parent.on ? "Spline là con của Extrude nên đã có khối." : "Spline chỉ là một đường, không hiện khi render. Hãy đặt nó vào trong Extrude.";
    if (node.kind === "null") return "Null không có hình dạng. Nó dùng để gom các đối tượng vào một nhóm.";
    return "Cột là một khối Cube kéo dài. Chọn Bend hoặc Twist rồi đưa vào trong Cột để thử.";
  }, [tree, sel]);
  const rows: { n: Node; d: number }[] = []; const walk = (t: Node[], d: number) => t.forEach((n) => { rows.push({ n, d }); walk(n.kids, d + 1); }); walk(tree, 0);
  const btn = (l: string, I: typeof Box, d: "up" | "down" | "in" | "out") => <button key={d} type="button" onClick={() => act(step(tree, sel, d))} className="inline-flex h-10 items-center gap-1.5 rounded-md border border-line px-2.5 text-[13px] hover:border-accent"><I size={15} aria-hidden />{l}</button>;
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col gap-3 p-4">
          <p className="!m-0 text-sm font-semibold">Object Manager</p>
          <ul role="tree" aria-label="Cây đối tượng" className="!m-0 !list-none overflow-hidden rounded-md border border-line !p-0">
            {rows.map(({ n, d }) => { const I = ICON[n.kind], on = sel === n.id; return (
              <li key={n.id} role="treeitem" aria-level={d + 1} aria-selected={on} draggable onDragStart={(e) => { drag.current = n.id; setSel(n.id); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", n.id); }} onDragEnd={() => { drag.current = null; setDrop(null); }}
                onDragOver={(e) => { if (!drag.current || drag.current === n.id) return; e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); const at = e.clientY - r.top < r.height * 0.3 ? "before" : "in"; if (drop?.id !== n.id || drop.at !== at) setDrop({ id: n.id, at }); }}
                onDrop={(e) => { e.preventDefault(); const id = drag.current; if (!id || !drop) return; const f = find(tree, n.id)!; act(drop.at === "in" ? move(tree, id, n.id, 1e9) : move(tree, id, f.parent?.id ?? null, f.i)); setDrop(null); }}
                className={`!m-0 flex items-center border-b border-line last:border-0 ${on ? "bg-accent-soft" : ""} ${drop?.id === n.id ? (drop.at === "in" ? "outline outline-2 -outline-offset-2 outline-accent" : "shadow-[inset_0_2px_0_var(--accent)]") : ""}`} style={{ paddingLeft: 8 + d * 20 }}>
                <button type="button" onClick={() => { setSel(n.id); setMsg(""); }} className="flex min-h-11 min-w-0 flex-1 cursor-grab items-center gap-2 text-left text-[15px]"><I size={17} aria-hidden className={`shrink-0 ${TONE[n.kind]}`} /><span className={`truncate ${on ? "font-semibold" : ""}`}>{n.name}</span></button>
                {(DEF(n.kind) || n.kind === "extrude") && <button type="button" aria-pressed={n.on} aria-label={`${n.on ? "Tắt" : "Bật"} ${n.name}`} onClick={() => { const t = clone(tree); const x = find(t, n.id)!.node; x.on = !x.on; setTree(t); }} className="grid h-11 w-11 place-items-center">{n.on ? <Check size={17} className="text-success" aria-hidden /> : <X size={17} className="text-danger" aria-hidden />}</button>}
              </li>); })}
          </ul>
          <div role="group" aria-label={`Di chuyển ${find(tree, sel)?.node.name}`} className="flex flex-wrap gap-1.5">{btn("Lên", ArrowUp, "up")}{btn("Xuống", ArrowDown, "down")}{btn("Vào trong", ArrowRight, "in")}{btn("Ra ngoài", ArrowLeft, "out")}</div>
          <p role="status" className={`!m-0 min-h-[4.5em] rounded-md p-3 text-sm ${msg ? "bg-warning-soft" : "bg-sunken"}`}>{msg || explain}</p>
        </div>
        <div className="relative -order-1 min-h-[300px] bg-[#12151c] md:order-none md:min-h-[340px]">
          <div ref={box} role="img" aria-label="Khung nhìn 3D của cây đối tượng" className="absolute inset-0 cursor-grab overflow-hidden active:cursor-grabbing" />
          {fail && <p className="absolute inset-0 !m-0 grid place-items-center p-6 text-center text-sm text-white/80">Trình duyệt này không mở được khung 3D. Lời giải thích dưới cây đối tượng vẫn hoạt động.</p>}
        </div>
      </div>
      <div className="grid gap-x-6 gap-y-2 border-t border-line p-4 sm:grid-cols-3">
        <Range id={`${preset}-seg`} label="Segments" hint="của Cột" value={P.seg} min={1} max={32} onChange={(seg) => setP({ ...P, seg })} />
        <Range id={`${preset}-b`} label="Bend" hint="góc uốn" value={P.bend} min={-180} max={180} step={5} unit="°" onChange={(bend) => setP({ ...P, bend })} />
        <Range id={`${preset}-t`} label="Twist" hint="góc xoắn" value={P.twist} min={-360} max={360} step={10} unit="°" onChange={(twist) => setP({ ...P, twist })} />
      </div>
      {preset === "tree" && <div className="border-t border-line p-4"><p className="!m-0 text-sm font-semibold">Thử làm ba việc này</p><ul className="!m-0 mt-2 !list-none space-y-1 !p-0">{TASKS.map((x, i) => <li key={x.t} className="!m-0 flex items-center gap-2 text-[15px]"><CircleCheck size={18} aria-hidden className={won[i] ? "text-success" : "text-line-strong opacity-40"} /><span>{x.t}</span>{won[i] && <span className="text-[13px] font-semibold text-success">Xong</span>}</li>)}</ul></div>}
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 text-[13px] leading-5 text-muted"><span>Kéo thả trong cây, hoặc chọn một dòng rồi bấm nút. Đây là mô phỏng khái niệm, không phải Cinema 4D.</span>
        <button type="button" onClick={() => { setTree(START[preset]()); setMsg(""); }} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 hover:bg-hover hover:text-ink"><RotateCcw size={14} aria-hidden />Đặt lại</button></figcaption>
    </figure>
  );
}
