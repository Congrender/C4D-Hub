import { ChevronRight } from "lucide-react";
import where from "@/content/where.json";
import CopyName from "./CopyName";
import { Keys } from "./Kbd";

/** m: [cửa sổ, rỗng là menu chính, rồi từng bước], q: tên gõ trong Commander, k: phím tắt, n: ghi chú. Sinh bởi scripts/build-where.py. */
type Where = { m?: string[]; q?: string; k?: string; n?: string };
const row = "grid gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[132px_minmax(0,1fr)] sm:items-center";
const chip = "rounded-sm bg-sunken px-2 py-0.5 font-medium";
export default function WhereBox({ id }: { id: string }) {
  const w = (where as Record<string, Where>)[id];
  if (!w) return null;
  const [win, ...steps] = w.m ?? [];
  return (
    <section aria-label="Tìm trong Cinema 4D" className="mt-5 max-w-[65ch] rounded-lg border border-line bg-raised">
      <h2 className="border-b border-line px-4 py-2.5 text-sm font-semibold">Tìm trong Cinema 4D</h2>
      <dl className="divide-y divide-line text-[15px]">
        {w.m && <div className={row}><dt className="text-sm text-muted">{win || "Menu"}</dt><dd className="m-0 flex flex-wrap items-center gap-1.5">{steps.map((s, i) => <span key={i} className="inline-flex items-center gap-1.5">{i > 0 && <ChevronRight size={14} className="text-muted" aria-hidden />}<span className={chip}>{s}</span></span>)}</dd></div>}
        {w.q && <div className={row}><dt className="text-sm text-muted">Tìm nhanh</dt><dd className="m-0 flex flex-wrap items-center gap-1.5"><Keys combo="Shift+C" /><span className="text-muted">rồi gõ</span><CopyName text={w.q} /></dd></div>}
        {w.k && <div className={row}><dt className="text-sm text-muted">Phím tắt</dt><dd className="m-0 flex flex-wrap items-center gap-2"><Keys combo={w.k} />{w.k.includes(" ") && <span className="text-sm text-muted">bấm lần lượt</span>}</dd></div>}
      </dl>
      {w.n && <p className={`px-4 py-3 text-[15px] ${w.m ? "border-t border-line" : ""}`}>{w.n}</p>}
    </section>
  );
}
