"use client";
import { useState } from "react";
import { Foot, Tasks } from "./sandbox-ui";
import { useWon } from "./mini";
/** Take: Main giữ cảnh gốc, take con chỉ ghi phần khác đi. */
type K = "col" | "cam" | "bg"; type O = Partial<Record<K, string>>;
const TK = [{ id: "main", n: "Main", p: "", d: 0 }, { id: "red", n: "Chai đỏ", p: "main", d: 1 }, { id: "close", n: "Chai đỏ, cận", p: "red", d: 2 }, { id: "blue", n: "Chai xanh", p: "main", d: 1 }];
const FIELD: { k: K; n: string; o: [string, string][] }[] = [{ k: "col", n: "Màu chai", o: [["#d9a441", "Vàng"], ["#cf4a3f", "Đỏ"], ["#3f74cf", "Xanh"]] }, { k: "cam", n: "Máy ảnh", o: [["wide", "Toàn cảnh"], ["close", "Cận cảnh"]] }, { k: "bg", n: "Nền", o: [["#e9e4da", "Sáng"], ["#232733", "Tối"]] }];
const INIT: Record<string, O> = { main: { col: "#d9a441", cam: "wide", bg: "#e9e4da" }, red: { col: "#cf4a3f" }, close: {}, blue: {} };
const Bottle = ({ v, label }: { v: Record<K, string>; label: string }) => <svg viewBox={v.cam === "close" ? "42 14 76 57" : "0 0 160 120"} role="img" aria-label={label} className="block h-auto w-full rounded-md" style={{ background: v.bg }}><ellipse cx="80" cy="106" rx="34" ry="5" fill="rgba(0,0,0,.25)" /><path d="M70 12h20v18c0 8 14 12 14 26v42c0 5-4 8-9 8H65c-5 0-9-3-9-8V56c0-14 14-18 14-26z" fill={v.col} /><path d="M62 58c0-10 9-14 12-22v-20h4v20c0 10-10 14-10 24v38h-6z" fill="rgba(255,255,255,.35)" /><rect x="68" y="8" width="24" height="9" rx="2" fill="#2b2f3a" /><rect x="56" y="64" width="48" height="24" fill="#fff" /><path d="M64 72h32M64 79h20" stroke="#8d97ad" strokeWidth="3" /></svg>;
export default function TakeSandbox() {
  const [cur, setCur] = useState("main"), [ov, setOv] = useState(INIT), [seen, setSeen] = useState({ all: false, own: false });
  const from = (id: string, k: K): [string, string] => { let t = TK.find((x) => x.id === id)!; while (ov[t.id][k] === undefined) t = TK.find((x) => x.id === t.p)!; return [ov[t.id][k]!, t.id]; };
  const val = (id: string) => Object.fromEntries(FIELD.map((f) => [f.k, from(id, f.k)[0]])) as Record<K, string>;
  const set = (k: K, v: string) => { setOv((o) => ({ ...o, [cur]: { ...o[cur], [k]: v } })); setSeen((s) => ({ all: s.all || (cur === "main" && k === "bg" && v === "#232733"), own: s.own || (cur === "blue" && k === "col" && v === "#3f74cf") })); };
  const [won, clear] = useWon([seen.all, seen.own, cur === "close" && ov.close.cam === "close" && ov.close.col === undefined]);
  const take = TK.find((t) => t.id === cur)!;
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid md:grid-cols-[220px_minmax(0,1fr)]">
        <div className="border-b border-line p-4 md:border-b-0 md:border-r"><p className="!m-0 text-sm font-semibold">Take Manager</p><div role="radiogroup" aria-label="Take đang mở" className="mt-2 space-y-1">{TK.map((t) => <button key={t.id} type="button" role="radio" aria-checked={cur === t.id} onClick={() => setCur(t.id)} style={{ marginLeft: t.d * 16, width: `calc(100% - ${t.d * 16}px)` }} className={`flex min-h-10 items-center justify-between gap-2 rounded-md border px-3 text-left text-sm ${cur === t.id ? "border-accent bg-accent-soft font-semibold" : "border-line hover:border-line-strong"}`}>{t.n}{t.id !== "main" && <span className="text-[12px] font-normal text-muted">{Object.keys(ov[t.id]).length} ghi đè</span>}</button>)}</div></div>
        <div className="p-4"><p className="!m-0 text-sm font-semibold">Thuộc tính trong {take.n}</p>
          <div className="mt-2 space-y-3">{FIELD.map((f) => { const [v, src] = from(cur, f.k), own = src === cur; return <div key={f.k}><div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1"><span className="w-20 text-sm">{f.n}</span>{f.o.map(([x, n]) => <button key={x} type="button" disabled={!own} aria-pressed={v === x} onClick={() => set(f.k, x)} className={`h-9 rounded-md border px-3 text-[13px] ${v === x ? "border-accent bg-accent-soft font-semibold" : "border-line"} ${own ? "hover:border-line-strong" : "opacity-55"}`}>{n}</button>)}{cur !== "main" && <button type="button" onClick={() => setOv((o) => { const c = { ...o[cur] }; if (own) delete c[f.k]; else c[f.k] = v; return { ...o, [cur]: c }; })} className="h-9 px-1 text-[13px] text-link underline">{own ? "Bỏ Override" : "Override"}</button>}</div>{!own && <p className="!m-0 text-[13px] leading-5 text-muted">Lấy theo {TK.find((t) => t.id === src)!.n}</p>}</div>; })}</div></div>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-line p-4 sm:grid-cols-4">{TK.map((t) => <div key={t.id}><Bottle v={val(t.id)} label={`Ảnh render của take ${t.n}`} /><p className={`!mb-0 !mt-1 text-center text-[13px] ${cur === t.id ? "font-semibold" : "text-muted"}`}>{t.n}</p></div>)}</div>
      <Tasks title="Thử làm ba việc này" items={[{ t: "Đổi nền sang Tối ở Main, cả bốn ảnh đổi theo", done: won[0] }, { t: "Trong Chai xanh, Override màu rồi chọn Xanh", done: won[1] }, { t: "Trong Chai đỏ cận, chỉ Override máy ảnh sang Cận cảnh", done: won[2] }]} />
      <Foot onReset={() => { setCur("main"); setOv(INIT); setSeen({ all: false, own: false }); clear(); }}>Mô phỏng cách kế thừa, không phải giao diện thật của Take Manager.</Foot>
    </figure>
  );
}
