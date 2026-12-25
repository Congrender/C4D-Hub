import Compare from "./Compare";
import data from "@/content/deep.json";
/** Phần Đào sâu của một mục Danh mục: từng thông số, ảnh so sánh, giá trị nên thử. Component phía máy chủ, nên deep.json không vào gói tải về. */
type Item = { n: string; d: string; v?: string; f?: string; c?: string[] };
type Deep = { start: string; groups: { t: string; items: Item[] }[]; recipes: { n: string; s: string[][]; note: string }[] };
const D = data as unknown as Record<string, Deep>;
export const deepOf = (id: string): Deep | undefined => D[id];
export const deepSlug = (i: number) => `nhom-${i + 1}`;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Đường đi của một clone theo thời gian, ba kiểu của Delay. */
function DelayCurve({ k }: { k: number }) {
  const y = (t: number) => { const u = Math.max(0, t - 0.15) / 0.85; return k === 0 ? Math.min(1, u * 1.7) : k === 1 ? 1 - Math.exp(-5 * u) : 1 - Math.exp(-4 * u) * Math.cos(15 * u); };
  const pts = Array.from({ length: 81 }, (_, i) => `${8 + i * 1.8},${82 - y(i / 80) * 52}`).join(" ");
  return <svg viewBox="0 0 160 120" className="block w-full bg-sunken" aria-hidden><path d="M8 82H31.6V30H152" fill="none" stroke="var(--ink-muted)" strokeWidth="1.5" strokeDasharray="4 4" opacity=".7" /><polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
/** Hai ảnh cùng góc máy, chỉ khác bề mặt hoặc ánh sáng: chồng lên nhau để kéo so. Ảnh khác hình dáng thì đặt cạnh nhau. */
const SLIDE = new Set("metal coatdark dcam blade denoise mblur tcs twrap ssev imhl imwp spthin spdisp spfake bumpvs bmflip tledge tptex rcvs tdbit finv mnbump omrust pych chvs chhex chrot ppcut ppca ocinv".split(" "));
function Fig({ x }: { x: Item }) {
  const n = x.c!.length;
  if (n === 2 && SLIDE.has(x.f!)) return <Compare src={[`${BASE}/fig/${x.f}-0.webp`, `${BASE}/fig/${x.f}-1.webp`]} alt={x.n} labels={[x.c![0], x.c![1]]} />;
  return (
    <div className={`mt-3 grid gap-2 ${n === 2 ? "max-w-md grid-cols-2" : n === 4 ? "grid-cols-2 sm:grid-cols-4" : n === 5 ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-3"}`}>
      {x.c!.map((c, i) => <figure key={c} className="m-0 min-w-0">{x.f === "svg:delay" ? <div className="overflow-hidden rounded-md"><DelayCurve k={i} /></div>
        /* eslint-disable-next-line @next/next/no-img-element */
        : <img src={`${BASE}/fig/${x.f}-${i}.webp`} width={400} height={300} loading="lazy" decoding="async" alt={`${x.n}: ${c}`} className="block h-auto w-full rounded-md" />}<figcaption className="mt-1 text-[13px] leading-[18px] text-muted">{c}</figcaption></figure>)}
    </div>
  );
}
export default function DeepView({ id }: { id: string }) {
  const d = D[id];
  return (
    <>
      <section><h2 className="text-[20px] font-bold leading-7">Bắt đầu từ đâu</h2><p className="mt-2 max-w-[65ch]">{d.start}</p></section>
      {d.groups.map((g, i) => <section key={g.t} id={deepSlug(i)} className="scroll-mt-20"><h2 className="text-[20px] font-bold leading-7">{g.t}</h2>
        <div className="mt-3 divide-y divide-line rounded-lg border border-line bg-raised">{g.items.map((x) => <div key={x.n} className="p-4 sm:p-5"><h3 className="font-semibold">{x.n}</h3><p className="mt-1 max-w-[65ch]">{x.d}</p>{x.v && <p className="mt-1.5 max-w-[65ch] text-[15px]"><span className="font-semibold text-accent-ink">Nên thử: </span>{x.v}</p>}{x.f && <Fig x={x} />}</div>)}</div></section>)}
      <section id="cong-thuc" className="scroll-mt-20"><h2 className="text-[20px] font-bold leading-7">Công thức nhanh</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{d.recipes.map((r) => <div key={r.n} className="rounded-lg border border-line bg-raised p-4"><h3 className="font-semibold">{r.n}</h3><dl className="mt-2 space-y-1.5 text-[15px]">{r.s.map(([k, v]) => <div key={k}><dt className="inline text-muted">{k}: </dt><dd className="m-0 inline">{v}</dd></div>)}</dl>{r.note && <p className="mt-2 text-[15px]">{r.note}</p>}</div>)}</div></section>
      <p className="max-w-[65ch] text-sm text-muted">Ảnh do dự án tự render bằng chương trình riêng để minh họa nguyên lý, không phải ảnh từ Redshift hay Octane. Giá trị nên thử là điểm bắt đầu, hãy chỉnh theo cảnh của bạn.</p>
    </>
  );
}
