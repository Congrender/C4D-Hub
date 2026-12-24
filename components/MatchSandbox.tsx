"use client";
import { useEffect, useState } from "react";
import { CircleCheck } from "lucide-react";
import { useShade } from "@/lib/shade";
import { useHydrated, useStore } from "@/lib/store";
import { MAT_FS, NAMES, lin } from "./MaterialSandbox";
import { Foot, NoGL, Range } from "./sandbox-ui";
/** Nhìn mẫu, chỉnh cho giống. Luyện mắt đọc vật liệu. */
type M = { color: string; metal: number; rough: number; ior: number; coat: number };
const Q: { n: string; m: M; why: string }[] = [
  { n: "Mẫu 1", m: { color: "#d8d2c4", metal: 0, rough: 0.08, ior: 1.6, coat: 0 }, why: "Sứ tráng men: thân sáng màu, vệt đèn trắng và rất sắc." },
  { n: "Mẫu 2", m: { color: "#d98a5f", metal: 1, rough: 0.28, ior: 1.5, coat: 0 }, why: "Đồng mờ: vệt sáng mang màu của kim loại và hơi loang." },
  { n: "Mẫu 3", m: { color: "#3f7d4e", metal: 0, rough: 0.7, ior: 1.45, coat: 0 }, why: "Cao su xanh: gần như không thấy hình đèn, chỉ còn mảng sáng mềm." },
  { n: "Mẫu 4", m: { color: "#8d1622", metal: 0.6, rough: 0.55, ior: 1.5, coat: 1 }, why: "Sơn xe đỏ: vệt đèn sắc của lớp phủ nằm trên một lớp ánh kim loang rộng." },
  { n: "Mẫu 5", m: { color: "#aeb4bd", metal: 1, rough: 0.5, ior: 1.5, coat: 0 }, why: "Nhôm phun cát: kim loại nhưng ráp, phản chiếu thành mảng rộng." },
];
const uni = (m: M) => ({ C: lin(m.color), me: m.metal, ro: m.rough, io: m.ior, co: m.coat });
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export default function MatchSandbox() {
  const h = useHydrated(), engine = useStore((s) => s.engine), e = h ? engine : "both", L = NAMES[e], base = (oc: boolean): M => ({ color: "#808080", metal: oc ? 1 : 0, rough: 0.2, ior: 1.5, coat: 0 });
  const [i, setI] = useState(0), [m, setM] = useState<M>(base(false)), [won, setWon] = useState(Q.map(() => false)), [tip, setTip] = useState(false), t = Q[i].m, A = useShade(MAT_FS, uni(t), 24), B = useShade(MAT_FS, uni(m), 24);
  useEffect(() => { setM(base(e === "octane")); setTip(false); }, [e, i]);
  const set = (x: Partial<M>) => setM((o) => ({ ...o, ...x })), a = rgb(t.color), b = rgb(m.color), sum = (c: number[]) => c[0] + c[1] + c[2], dc = Math.hypot(...a.map((v, k) => v - b[k])) / 255;
  const err: [number, string][] = [
    [Math.abs(m.metal - t.metal) / 0.12, m.metal < t.metal ? `Vệt sáng ở mẫu có màu của vật, còn của bạn thì trắng. Tăng ${L.metal}.` : `Mẫu có thân màu rõ và vệt đèn trắng. Hạ ${L.metal}.`],
    [Math.abs(m.coat - t.coat) / 0.25, m.coat < t.coat ? `Mẫu có một vệt đèn sắc nằm chồng lên mảng sáng loang. Đó là lớp phủ: tăng ${L.coat}.` : `Mẫu chỉ có một lớp phản chiếu. Hạ ${L.coat}.`],
    [Math.abs(m.rough - t.rough) / 0.09, m.rough < t.rough ? `Vệt đèn ở mẫu rộng và mờ hơn. Tăng ${L.rough}.` : `Vệt đèn ở mẫu gọn và rõ mép hơn. Hạ ${L.rough}.`],
    [dc / 0.17, sum(b) < sum(a) - 60 ? "Màu của bạn còn tối hơn mẫu." : sum(b) > sum(a) + 60 ? "Màu của bạn còn sáng hơn mẫu." : "Độ sáng đã gần đúng, còn sắc màu thì chưa."],
    [t.metal > 0.5 ? 0 : Math.abs(m.ior - t.ior) / 0.2, m.ior < t.ior ? "Vệt đèn ở mẫu đậm hơn một chút. Tăng IOR." : "Vệt đèn ở mẫu nhạt hơn một chút. Hạ IOR."],
  ];
  const ok = err.every((x) => x[0] <= 1), score = Math.round(100 - (err.reduce((s, x) => s + Math.min(1, Math.max(0, x[0] - 1) / 2.2), 0) / err.length) * 100);
  useEffect(() => { if (ok) setWon((o) => (o[i] ? o : o.map((x, k) => x || k === i))); }, [ok, i]);
  const ball = (r: typeof A, n: string) => <div className="relative min-w-0 bg-[#0f1218]"><canvas ref={r.cv} role="img" aria-label={n} className="block aspect-square w-full sm:aspect-[1.1]" /><NoGL show={r.fail} /><span className="absolute left-2 top-2 rounded bg-black/60 px-2 py-1 text-[12px] text-white">{n}</span></div>;
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div role="radiogroup" aria-label="Chọn mẫu" className="flex flex-wrap gap-1.5 border-b border-line p-3">{Q.map((q, k) => <button key={k} type="button" role="radio" aria-checked={k === i} onClick={() => setI(k)} className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-[13px] ${k === i ? "border-accent bg-accent-soft font-semibold" : "border-line hover:border-line-strong"}`}>{q.n}{won[k] && <CircleCheck size={15} aria-label="đã khớp" className="text-success" />}</button>)}</div>
      <div className="grid grid-cols-2 gap-px bg-line">{ball(A, "Mẫu")}{ball(B, "Của bạn")}</div>
      <div className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2">
        <label htmlFor="mc-c" className="flex min-h-10 items-center justify-between gap-3 text-sm"><b className="font-semibold">{L.color}</b><input id="mc-c" type="color" value={m.color} onChange={(x) => set({ color: x.target.value })} className="h-9 w-16 rounded-md border border-line bg-transparent" /></label>
        <Range id="mc-m" label={L.metal} hint="" value={m.metal} min={0} max={1} step={0.05} onChange={(metal) => set({ metal })} /><Range id="mc-r" label={L.rough} hint="" value={m.rough} min={0} max={1} step={0.01} onChange={(rough) => set({ rough })} /><Range id="mc-i" label={L.ior} hint="" value={m.ior} min={1} max={2.5} step={0.05} onChange={(ior) => set({ ior })} /><Range id="mc-k" label={L.coat} hint="lớp phủ bóng" value={m.coat} min={0} max={1} step={0.05} onChange={(coat) => set({ coat })} />
      </div>
      <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-accent-soft px-4 py-3 text-sm"><b className={`font-mono ${ok ? "text-success" : ""}`}>{ok ? "Khớp" : `${score}%`}</b><span className="min-w-0 flex-1">{ok ? Q[i].why : tip ? err.reduce((x, y) => (y[0] > x[0] ? y : x))[1] : "So hình đèn trên hai quả cầu trước, rồi mới chỉnh màu."}</span>{!ok && <button type="button" onClick={() => setTip(!tip)} className="h-9 rounded-md border border-line bg-raised px-3 text-[13px]">{tip ? "Ẩn gợi ý" : "Gợi ý"}</button>}{ok && i < Q.length - 1 && <button type="button" onClick={() => setI(i + 1)} className="h-9 rounded-md bg-[#6ea0ff] px-3 text-[13px] font-semibold text-[#0d1220]">Mẫu tiếp theo</button>}</div>
      <Foot onReset={() => setM(base(e === "octane"))}>{e === "octane" ? "Bắt đầu với Metallic bằng 1, giống mặc định của Universal Material. " : ""}Mô phỏng khái niệm, không phải ảnh render của Redshift hay Octane.</Foot>
    </figure>
  );
}
