"use client";
import { useHydrated, useStore } from "@/lib/store";
import Icon from "./Icon";
export interface RubricData { c: { t: string; d: string; must: boolean }[]; m: string[][] }
/** Bảng tự chấm của dự án: mục bắt buộc quyết định đạt hay chưa, mục còn lại là điểm cộng. */
export default function Rubric({ id, data }: { id: string; data: RubricData }) {
  const h = useHydrated(), saved = useStore((s) => s.rubric[id]), toggle = useStore((s) => s.toggleRubric), on = h ? saved ?? [] : [];
  const must = data.c.map((x, i) => (x.must ? i : -1)).filter((i) => i >= 0), left = must.filter((i) => !on.includes(i)).length, plus = on.filter((i) => !data.c[i]?.must).length, all = data.c.length - must.length;
  const row = (x: RubricData["c"][number], i: number) => <li key={i}><label className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-2.5 hover:bg-hover"><input type="checkbox" checked={on.includes(i)} onChange={() => toggle(id, i)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]" /><span><span className="block font-semibold leading-6">{x.t}</span><span className="block text-sm leading-[22px] text-muted">{x.d}</span></span></label></li>;
  return (
    <section aria-labelledby="tu-cham" className="mb-8 mt-10">
      <h2 id="tu-cham" className="flex items-center gap-3 text-[22px] font-bold leading-[30px]"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-success-soft text-success"><Icon name="Trophy" size={20} /></span>Tự chấm</h2>
      <p className="mt-2 text-muted">Chấm khi đã có ảnh hoặc clip cuối. Nên để qua một đêm rồi mới chấm, mắt sẽ tỉnh hơn.</p>
      <div className="mt-4 rounded-lg border border-line bg-raised p-3 sm:p-4">
        <p className="px-2 text-sm font-semibold">Phải đạt</p><ul>{data.c.map((x, i) => (x.must ? row(x, i) : null))}</ul>
        <p className="mt-3 px-2 text-sm font-semibold">Điểm cộng</p><ul>{data.c.map((x, i) => (x.must ? null : row(x, i)))}</ul>
        <p role="status" className={`mt-3 rounded-md px-3 py-2.5 text-sm ${left ? "bg-sunken" : "bg-success-soft"}`}>{left ? `Còn ${left} mục phải đạt.` : plus === all ? "Đạt, đủ cả điểm cộng. Dự án này đưa vào portfolio được." : `Đạt. Còn ${all - plus} điểm cộng nếu muốn làm kỹ hơn.`}</p>
      </div>
      <h3 className="mt-6 font-semibold">Lỗi thường gặp</h3>
      <dl className="mt-2 divide-y divide-line rounded-lg border border-line bg-raised">{data.m.map(([q, a]) => <div key={q} className="grid gap-x-6 gap-y-1 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"><dt className="font-medium">{q}</dt><dd className="text-muted">{a}</dd></div>)}</dl>
    </section>
  );
}
