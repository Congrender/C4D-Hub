"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, CircleCheck, ExternalLink, Search } from "lucide-react";
import data from "@/content/diagnose.json";
import explained from "@/content/explained.json";
import { ENGINES, fold } from "@/lib/app";
import { askFeedback } from "@/lib/feedback";
import { resolve } from "@/lib/links";
import { useHydrated, useStore } from "@/lib/store";
import EngineSwitch from "./EngineSwitch";
import Icon from "./Icon";
import { PageHead } from "./bits";
type Check = { q: string; why: string; fix: string; only?: string; link: string }; type Sym = Omit<(typeof data)[number], "checks"> & { checks: Check[] };
const SYM = data as Sym[], GROUPS = [...new Set(SYM.map((s) => s.group))], PIT = explained.flatMap((e) => e.pitfalls.map(([a, b]) => ({ id: e.id, name: e.name, a, b }))), ON: Record<string, string> = { redshift: "Redshift", octane: "Octane" };
export function To({ to, lang, className = "" }: { to: string; lang: string; className?: string }) { const l = resolve(to, lang); if (!l) return null; const c = `inline-flex items-center gap-1 text-link underline ${className}`; return l.ext ? <a href={l.href} target="_blank" rel="noopener" className={c}>{l.label}<ExternalLink size={13} aria-hidden /></a> : <Link href={l.href} className={c}>{l.label}</Link>; }
function Diagnose({ s, lang, engine, back }: { s: Sym; lang: string; engine: string; back: () => void }) {
  const list = s.checks.filter((c) => !c.only || engine === "both" || c.only === engine), [i, setI] = useState(0), [hit, setHit] = useState(false), [ok, setOk] = useState(false), [all, setAll] = useState(false), top = useRef<HTMLHeadingElement>(null);
  useEffect(() => { top.current?.focus({ preventScroll: true }); scrollTo({ top: 0 }); }, []); useEffect(() => { setI(0); setHit(false); setOk(false); }, [engine]);
  const c = list[i], next = () => { setHit(false); setI(i + 1); }, btn = "min-h-11 rounded-md px-5 font-semibold";
  const fix = (x: Check) => <><p className="text-[15px] text-muted">Nguyên nhân: {x.why}</p><p className="mt-1.5 text-lg leading-7">{x.fix}</p><p className="mt-2 text-sm">Đọc thêm: <To to={x.link} lang={lang} /></p></>;
  return (
    <div>
      <button type="button" onClick={back} className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm text-muted hover:text-ink"><ChevronLeft size={16} aria-hidden />Chọn triệu chứng khác</button>
      <div className="mt-1 flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-accent-soft"><Icon name={s.icon} size={24} className="text-accent-ink" /></span><div><h1 ref={top} tabIndex={-1} className="text-[28px] font-extrabold leading-9 tracking-tight outline-none">{s.name}</h1><p className="text-muted">{s.sub}</p></div></div>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm"><span className="text-muted">Đang xem cho</span><EngineSwitch /></div>
      <section aria-live="polite" className="mt-6 rounded-lg border border-line bg-raised p-5 sm:p-6">
        {ok ? <><p className="flex items-center gap-2 text-lg font-bold"><CircleCheck className="text-success" aria-hidden />Tốt rồi!</p><p className="mt-1">Muốn hiểu vì sao để lần sau tránh: <To to={c.link} lang={lang} /></p><div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={back} className={`${btn} bg-accent text-on-accent`}>Về danh sách</button></div></>
        : !c ? <><p className="text-lg font-bold">Đã hết các nguyên nhân thường gặp.</p><p className="mt-1 max-w-2xl">Thử cách cuối: tạo cảnh mới, chép dần từng vật sang. Lỗi quay lại ở vật nào thì vật đó là thủ phạm. Tìm ra rồi thì báo lại để bổ sung vào đây.</p><div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => askFeedback({ kind: "idea", title: `Gỡ rối: ${s.name}` })} className={`${btn} bg-accent text-on-accent`}>Gửi góp ý</button><button type="button" onClick={() => setI(0)} className={`${btn} border border-line hover:border-accent`}>Xem lại từ đầu</button></div></>
        : <><p className="flex flex-wrap items-center gap-2 text-sm text-muted">Câu {i + 1} trên {list.length}{engine === "both" && c.only && <span className="rounded-sm bg-sunken px-2 text-[12px] font-semibold leading-5">{ON[c.only]}</span>}</p><h2 className="mt-1 max-w-3xl text-xl font-bold leading-8">{c.q}</h2>
          {!hit ? <div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => setHit(true)} className={`${btn} bg-accent text-on-accent`}>Đúng vậy</button><button type="button" onClick={next} className={`${btn} border border-line hover:border-accent`}>Không phải</button></div>
          : <div className="mt-4 max-w-3xl rounded-lg bg-success-soft p-4">{fix(c)}<div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => setOk(true)} className={`${btn} bg-accent text-on-accent`}>Hết lỗi rồi</button><button type="button" onClick={next} className={`${btn} border border-line-strong hover:border-accent`}>Vẫn còn, thử tiếp</button></div></div>}</>}
      </section>
      <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-4 min-h-11 text-sm text-link underline">{all ? "Ẩn danh sách" : `Xem cả ${list.length} nguyên nhân cùng lúc`}</button>
      {all && <ol className="mt-1 divide-y divide-line rounded-lg border border-line bg-raised">{list.map((x, k) => <li key={k} className="p-4"><p className="font-semibold">{k + 1}. {x.q}{engine === "both" && x.only && <span className="ml-2 rounded-sm bg-sunken px-2 text-[12px] leading-5">{ON[x.only]}</span>}</p><p className="mt-1">{x.fix}</p><p className="mt-1 text-sm"><To to={x.link} lang={lang} /></p></li>)}</ol>}
    </div>
  );
}
export default function HelpView({ lang }: { lang: string }) {
  const h = useHydrated(), st = useStore((s) => s.engine), engine = h ? st : "redshift", [id, setId] = useState(""), [q, setQ] = useState(""), [more, setMore] = useState(false);
  useEffect(() => { const f = () => setId(location.hash.slice(1)); f(); addEventListener("hashchange", f); addEventListener("popstate", f); return () => { removeEventListener("hashchange", f); removeEventListener("popstate", f); }; }, []);
  const cur = SYM.find((s) => s.id === id), k = fold(q.trim()), w = k.split(/\s+/).filter(Boolean), has = (t: string) => w.every((x) => fold(t).includes(x));
  const pits = useMemo(() => { const src = ENGINES.find((e) => e.id === engine)!.srcs; return PIT.filter((p) => src.some((s) => p.id.startsWith(s + "-")) && (!k || has(`${p.a} ${p.name}`))); }, [k, engine]); // eslint-disable-line react-hooks/exhaustive-deps
  const syms = SYM.filter((s) => !k || has(`${s.name} ${s.sub} ${s.kw}`));
  if (cur) return <Diagnose key={cur.id} s={cur} lang={lang} engine={engine} back={() => { history.pushState(null, "", location.pathname); setId(""); }} />;
  return (
    <div className="space-y-8">
      <PageHead eyebrow="Hỗ trợ" title="Gỡ rối">Chọn điều bạn đang thấy. Trả lời vài câu, bạn sẽ biết cần sửa ở đâu.</PageHead>
      <label className="flex h-12 max-w-xl items-center gap-3 rounded-md border border-line bg-raised px-4 focus-within:border-accent"><Search size={18} className="text-muted" aria-hidden /><span className="sr-only">Tìm lỗi</span><input id="help-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: kính đen, nhiễu, không hiện" className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" /></label>
      {GROUPS.map((g) => { const l = syms.filter((s) => s.group === g); return l.length > 0 && <section key={g}><h2 className="text-xl font-bold">{g}</h2><ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{l.map((s) => <li key={s.id}><a href={`#${s.id}`} className="flex h-full items-start gap-3 rounded-lg border border-line bg-raised p-4 hover:border-accent"><Icon name={s.icon} size={22} className="mt-0.5 shrink-0 text-accent-ink" /><span className="min-w-0 flex-1"><b className="block font-semibold leading-6">{s.name}</b><span className="block text-sm leading-5 text-muted">{s.sub}</span></span><ArrowRight size={16} className="mt-1 shrink-0 text-muted" aria-hidden /></a></li>)}</ul></section>; })}
      {pits.length > 0 && <section><h2 className="text-xl font-bold">Lỗi theo từng công cụ</h2><p className="mt-1 text-muted">Lấy từ phần “Khi không như ý” của các mục trong danh mục.</p><ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-raised">{(k || more ? pits : pits.slice(0, 8)).map((p) => <li key={p.id + p.a} className="grid gap-1 p-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:gap-6"><p><b className="font-semibold">{p.a}</b><Link href={`/${lang}/catalog/${p.id}/`} className="block text-sm text-link underline">{p.name}</Link></p><p>{p.b}</p></li>)}</ul>{!k && !more && pits.length > 8 && <button type="button" onClick={() => setMore(true)} className="mt-3 h-11 rounded-md border border-line px-4 text-sm hover:border-accent">Hiện cả {pits.length} lỗi</button>}</section>}
      {!syms.length && !pits.length && <p className="rounded-lg border border-dashed border-line-strong p-6 text-center text-muted">Chưa có lỗi này. <button type="button" onClick={() => askFeedback({ kind: "idea" })} className="text-link underline">Gửi góp ý</button> để bổ sung.</p>}
    </div>
  );
}
