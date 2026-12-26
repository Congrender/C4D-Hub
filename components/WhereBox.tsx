import { Check, ChevronRight } from "lucide-react";
import where from "@/content/where.json";
import tried from "@/content/where-tested.json";
import CopyName from "./CopyName";
import { Keys } from "./Kbd";

/** m: [cửa sổ, rỗng là menu chính, rồi từng bước], q: tên gõ trong Commander, k: phím tắt, n: ghi chú, e: nơi gõ tên (rỗng là Commander), o: cách mở cửa sổ. Sinh bởi scripts/build-where.py. */
type Where = { m?: string[]; q?: string; k?: string; n?: string; e?: "node" | "x" | "oc"; o?: string };
const FIND = { cmd: ["Shift+C", "rồi gõ"], node: ["C", "trong Node Editor, rồi gõ"], x: ["", "Bấm kính lúp trong X-Pool, rồi gõ"], oc: ["Shift+C", "trong Octane Node Editor, rồi gõ"] } as const;
const row = "grid gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[132px_minmax(0,1fr)] sm:items-center";
const chip = "rounded-sm bg-sunken px-2 py-0.5 font-medium";
export default function WhereBox({ id }: { id: string }) {
  const w = (where as Record<string, Where>)[id];
  if (!w) return null;
  const [win, ...steps] = w.m ?? [], [key, say] = FIND[w.e ?? "cmd"];
  return (
    <section aria-label="Tìm trong Cinema 4D" className="mt-5 max-w-[65ch] rounded-lg border border-line bg-raised">
      <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-line px-4 py-2.5"><h2 className="text-sm font-semibold">Tìm trong Cinema 4D</h2>{tried.ids.includes(id) && <span className="inline-flex items-center gap-1 text-[13px] text-muted"><Check size={14} className="text-success" aria-hidden />Đã thử đường này</span>}</div>
      {(w.m || w.q || w.k) && <dl className="divide-y divide-line text-[15px]">
        {w.o && <div className={row}><dt className="text-sm text-muted">Mở cửa sổ</dt><dd className="m-0">{w.o}</dd></div>}
        {w.m && <div className={row}><dt className="text-sm text-muted">{win || "Menu"}</dt><dd className="m-0 flex flex-wrap items-center gap-1.5">{steps.map((s, i) => <span key={i} className="inline-flex items-center gap-1.5">{i > 0 && <ChevronRight size={14} className="text-muted" aria-hidden />}<span className={chip}>{s}</span></span>)}</dd></div>}
        {w.q && <div className={row}><dt className="text-sm text-muted">Tìm nhanh</dt><dd className="m-0 flex flex-wrap items-center gap-1.5">{key && <Keys combo={key} />}<span className="text-muted">{say}</span><CopyName text={w.q} /></dd></div>}
        {w.k && <div className={row}><dt className="text-sm text-muted">Phím tắt</dt><dd className="m-0 flex flex-wrap items-center gap-2"><Keys combo={w.k} />{w.k.includes(" ") && <span className="text-sm text-muted">bấm lần lượt</span>}</dd></div>}
      </dl>}
      {w.n && <p className={`px-4 py-3 text-[15px] ${w.m || w.q ? "border-t border-line" : ""}`}>{w.n}</p>}
    </section>
  );
}
