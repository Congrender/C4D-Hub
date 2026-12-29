"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, X } from "lucide-react";
import { makeStage, type Stage } from "@/lib/stage";
import { Foot, NoGL, Range, Tasks } from "./sandbox-ui";
/** Thứ tự Effector: chạy từ trên xuống, có truyền trọng số. Mô hình khái niệm theo tài liệu Cinema 4D. */
type Id = "rand" | "spline" | "step";
type Row = { id: Id; on: boolean };
const START: Row[] = [{ id: "spline", on: true }, { id: "rand", on: true }, { id: "step", on: true }];
const INFO: Record<Id, [string, string]> = { spline: ["Spline", "đặt khối lên đường cong"], rand: ["Random", "xê dịch vị trí"], step: ["Step", "Weight Transform 100%"] };
const COUNT = 28;
const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
const curve = (t: number): [number, number, number] => [(t - 0.5) * 640, 90 + Math.sin(t * Math.PI * 2) * 70, Math.cos(t * Math.PI * 2) * 60];
function run(rows: Row[], amt: number) {
  return Array.from({ length: COUNT }, (_, i) => {
    const t = i / (COUNT - 1); let p = [(t - 0.5) * 640, 0, 190], w = 1;
    for (const r of rows) { if (!r.on) continue;
      if (r.id === "spline") { const c = curve(t); p = p.map((x, k) => x + (c[k] - x) * w); }
      if (r.id === "rand") p = p.map((x, k) => x + rnd(i + 1, k) * amt * w);
      if (r.id === "step") w = t; }
    return { p, w };
  });
}
export default function EffectorSandbox() {
  const box = useRef<HTMLDivElement>(null), st = useRef<Stage | null>(null), [ready, setReady] = useState(false), [fail, setFail] = useState(false);
  const [rows, setRows] = useState(START), [amt, setAmt] = useState(70), [won, setWon] = useState([false, false]);
  const out = useMemo(() => run(rows, amt), [rows, amt]);
  const seq = rows.filter((r) => r.on).map((r) => r.id).join(">");
  useEffect(() => { let dead = false; makeStage(box.current!, { pos: [230, 330, 960], target: [25, 55, 40] }).then((s) => { if (dead) s.dispose(); else { st.current = s; setReady(true); } }).catch(() => setFail(true)); return () => { dead = true; st.current?.dispose(); st.current = null; }; }, []);
  useEffect(() => {
    const s = st.current; if (!s) return; const { T } = s, g = new T.Group(), geo = new T.BoxGeometry(17, 17, 17), a = new T.Color(0xe0453a), b = new T.Color(0xffd257);
    g.add(new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: 90 }, (_, i) => new T.Vector3(...curve(i / 89)))), new T.LineBasicMaterial({ color: 0x8bc34a })));
    out.forEach(({ p, w }) => { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: a.clone().lerp(b, w), roughness: 0.5 })); m.position.set(p[0], p[1] + 9, p[2]); g.add(m); });
    s.scene.add(g); s.render(); return () => { s.scene.remove(g); geo.dispose(); };
  }, [out, ready]);
  const ok = [seq === "rand>spline" || seq === "rand>spline>step", seq === "spline>step>rand"];
  useEffect(() => { setWon((o) => (ok.some((x, i) => x && !o[i]) ? o.map((x, i) => x || ok[i]) : o)); }, [seq]); // eslint-disable-line react-hooks/exhaustive-deps
  const move = (i: number, d: number) => setRows((o) => { const n = [...o]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });
  const has = (x: Id) => rows.some((r) => r.on && r.id === x), pos = (x: Id) => rows.findIndex((r) => r.id === x);
  const note = !has("spline") ? "Spline đang tắt, nên các khối ở lại hàng thẳng ban đầu." : !has("rand") ? "Random đang tắt. Bật lên để thấy thứ tự có ý nghĩa."
    : pos("rand") < pos("spline") ? (has("step") && pos("step") < pos("spline") ? "Step làm các khối đầu hàng có trọng số gần 0, nên Spline không kéo nổi chúng về đường cong." : "Random chạy trước, rồi Spline đặt lại vị trí từng khối. Phần xê dịch bị ghi đè hết.")
    : has("step") && pos("step") < pos("spline") ? "Step nằm trên Spline, nên trọng số thấp ở đầu hàng làm yếu cả Spline."
    : has("step") && pos("step") < pos("rand") ? "Spline xếp thẳng hàng trước. Step đặt trọng số tăng dần. Random đọc trọng số đó nên càng về cuối càng loạn."
    : "Spline xếp hàng, rồi Random xê dịch mọi khối." + (has("step") ? " Step nằm dưới cùng nên trọng số của nó chưa ai dùng tới." : "");
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="space-y-3 p-4">
          <p className="!m-0 text-sm font-semibold">Cloner › Effectors <span className="font-normal text-muted">chạy từ trên xuống</span></p>
          <ol className="!m-0 !list-none divide-y divide-line rounded-md border border-line !p-0">
            {rows.map((r, i) => <li key={r.id} data-eff={r.id} className="!m-0 flex items-center gap-1 !p-0 px-1">
              <button type="button" aria-pressed={r.on} aria-label={`${r.on ? "Tắt" : "Bật"} ${INFO[r.id][0]}`} onClick={() => setRows((o) => o.map((x) => (x.id === r.id ? { ...x, on: !x.on } : x)))} className={`grid h-11 w-9 shrink-0 place-items-center ${r.on ? "text-success" : "text-muted"}`}>{r.on ? <Check size={18} aria-hidden /> : <X size={18} aria-hidden />}</button>
              <span className={`min-w-0 flex-1 py-2 text-sm leading-5 ${r.on ? "" : "opacity-50"}`}><b className="font-semibold">{INFO[r.id][0]}</b><br /><span className="text-[13px] text-muted">{INFO[r.id][1]}</span></span>
              <button type="button" disabled={!i} aria-label={`Đưa ${INFO[r.id][0]} lên`} onClick={() => move(i, -1)} className="grid h-11 w-9 place-items-center rounded-md hover:bg-hover disabled:opacity-25"><ArrowUp size={17} aria-hidden /></button>
              <button type="button" disabled={i === rows.length - 1} aria-label={`Đưa ${INFO[r.id][0]} xuống`} onClick={() => move(i, 1)} className="grid h-11 w-9 place-items-center rounded-md hover:bg-hover disabled:opacity-25"><ArrowDown size={17} aria-hidden /></button>
            </li>)}
          </ol>
          <div className="pt-3"><Range id="ef-a" label="Random" hint="độ xê dịch" value={amt} min={0} max={120} step={5} unit=" cm" onChange={setAmt} /></div>
        </div>
        <div className="relative -order-1 min-h-[280px] bg-[#12151c] md:order-none md:min-h-[330px]"><div ref={box} role="img" aria-label="Hàng khối nhân bản và đường cong" className="absolute inset-0 cursor-grab overflow-hidden" /><NoGL show={fail} /><p className="pointer-events-none absolute left-3 top-3 !m-0 rounded-md bg-black/55 px-3 py-1.5 text-[12px] text-white/90">Trọng số: <span className="text-[#ff7468]">đỏ 0%</span> đến <span className="text-[#ffd257]">vàng 100%</span>. Giả định Spline và Random đã có Cloner trong tab Fields.</p></div>
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <Tasks title="Thử làm hai việc này" items={[{ t: "Đưa mọi khối về đúng đường cong mà không tắt Random", done: won[0] }, { t: "Làm hàng khối gọn ở đầu và loạn dần về cuối", done: won[1] }]} />
      <Foot onReset={() => { setRows(START); setAmt(70); }}>Đây là mô phỏng khái niệm, không phải Cinema 4D.</Foot>
    </figure>
  );
}
