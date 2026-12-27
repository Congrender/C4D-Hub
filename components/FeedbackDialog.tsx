"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import Icon from "./Icon";
import { useStore } from "@/lib/store";
import { BUILD, KINDS, kindOf, issueUrl, newId, openFeedback, useFeedback, type Kind, type Note, type Prefill } from "@/lib/feedback";
/** Hộp ghi góp ý. Mở từ bất kỳ trang nào bằng askFeedback(). */
export default function FeedbackDialog() {
  const dlg = useRef<HTMLDialogElement>(null), pathname = usePathname(), engine = useStore((s) => s.engine), save = useFeedback((s) => s.save), mark = useFeedback((s) => s.mark);
  const [n, setN] = useState<Note | null>(null), [parts, setParts] = useState<string[]>([]), [err, setErr] = useState(""), [done, setDone] = useState<{ sent: boolean; pasted: boolean | null } | null>(null);
  const here = useRef(pathname); here.current = pathname; const eng = useRef(engine); eng.current = engine;
  useEffect(() => { const f = (e: Event) => { const p = (e as CustomEvent<Prefill>).detail ?? {}, own = !p.path || p.path === here.current, main = document.getElementById("main");
      setParts(own && !p.note ? [...new Set([...(main?.querySelectorAll("h2") ?? [])].map((h) => h.textContent?.trim() ?? "").filter(Boolean))] : []); setErr(""); setDone(null);
      setN(p.note ?? { id: newId(), at: new Date().toISOString(), kind: p.kind ?? "wrong", text: "", path: p.path ?? here.current, title: p.title ?? main?.querySelector("h1")?.textContent?.trim() ?? document.title, engine: p.engine ?? eng.current, build: BUILD }); dlg.current?.showModal(); };
    addEventListener(openFeedback, f); return () => removeEventListener(openFeedback, f); }, []);
  const set = (x: Partial<Note>) => { setErr(""); setN((o) => o && { ...o, ...x }); };
  const store = () => { if (!n) return null; if (!n.text.trim() && n.kind !== "ok") { setErr("Hãy ghi vài chữ để biết cần sửa gì."); return null; } const x = { ...n, text: n.text.trim(), soft: n.soft?.trim() || undefined }; save(x); return x; };
  const send = async () => { const x = store(); if (!x) return; const { url, paste } = issueUrl(x); const copy = paste ? navigator.clipboard.writeText(paste).then(() => true, () => false) : null; window.open(url, "_blank", "noopener"); mark([x.id], "github"); const ok = copy && (await copy); setDone({ sent: true, pasted: ok }); };
  const field = "w-full rounded-md border border-line bg-surface px-3 text-[15px]";
  return (
    <dialog ref={dlg} aria-labelledby="fb-t" onClick={(e) => { if (e.target === dlg.current && !n?.text) dlg.current?.close(); }} className="m-auto w-[min(560px,calc(100vw-24px))] rounded-lg border border-line bg-raised p-0 text-ink shadow-[var(--shadow-overlay)] backdrop:bg-black/60">
      {n && <div className="p-5">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 id="fb-t" className="text-lg font-bold">Góp ý</h2><p className="truncate text-sm text-muted">{n.title}</p></div><button type="button" onClick={() => dlg.current?.close()} aria-label="Đóng" className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-md hover:bg-hover"><X size={20} aria-hidden /></button></div>
        {done ? <div className="mt-4"><p role="status" className="rounded-md bg-success-soft p-3 text-[15px]">{done.sent ? "Đã lưu và mở phiếu GitHub ở tab mới. Bấm nút tạo phiếu ở đó thì góp ý mới được gửi." : "Đã lưu trên trình duyệt này."}{done.pasted === true && " Nội dung khá dài nên đã được chép sẵn, bạn chỉ cần dán vào ô trên GitHub."}{done.pasted === false && " Nội dung quá dài để điền sẵn. Mở trang Góp ý và bấm Chép, rồi dán vào ô trên GitHub."}</p><button type="button" onClick={() => dlg.current?.close()} className="mt-4 h-11 rounded-md bg-accent px-5 font-semibold text-on-accent">Xong</button></div> : <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); if (store()) setDone({ sent: false, pasted: null }); }}>
          <fieldset><legend className="text-sm font-semibold">Loại</legend><div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">{KINDS.map((k) => <label key={k.id} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-2.5 text-[13px] leading-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${n.kind === k.id ? "border-accent bg-accent-soft font-semibold" : "border-line hover:border-line-strong"}`}><input type="radio" name="fb-kind" value={k.id} checked={n.kind === k.id} onChange={() => set({ kind: k.id as Kind })} className="sr-only" /><Icon name={k.icon} size={16} className="shrink-0" />{k.label}</label>)}</div></fieldset>
          {parts.length > 1 && <div><label htmlFor="fb-p" className="text-sm font-semibold">Ở phần nào <span className="font-normal text-muted">(không bắt buộc)</span></label><select id="fb-p" value={n.part ?? ""} onChange={(e) => set({ part: e.target.value || undefined })} className={`${field} mt-1.5 h-11`}><option value="">Cả trang</option>{parts.map((p) => <option key={p}>{p}</option>)}</select></div>}
          <div><label htmlFor="fb-x" className="text-sm font-semibold">Nội dung</label><textarea id="fb-x" rows={5} maxLength={4000} value={n.text} aria-invalid={!!err} aria-describedby={err ? "fb-e" : undefined} onChange={(e) => set({ text: e.target.value })} placeholder={kindOf(n.kind).hint} className={`${field} mt-1.5 py-2.5 leading-6`} />{err && <p id="fb-e" role="alert" className="mt-1 text-sm text-[var(--danger)]">{err}</p>}</div>
          {(n.kind === "ok" || n.kind === "mismatch") && <div><label htmlFor="fb-s" className="text-sm font-semibold">Bản phần mềm bạn dùng</label><input id="fb-s" value={n.soft ?? ""} maxLength={100} onChange={(e) => set({ soft: e.target.value })} placeholder="Ví dụ: Cinema 4D 2027.1, Redshift 2027.1" className={`${field} mt-1.5 h-11`} /></div>}
          <div className="flex flex-wrap gap-2"><button type="button" onClick={send} className="h-11 rounded-md bg-accent px-4 font-semibold text-on-accent">Lưu và gửi lên GitHub</button><button type="submit" className="h-11 rounded-md border border-line px-4 font-semibold hover:border-accent">Chỉ lưu ở máy này</button></div>
          <p className="text-[13px] leading-5 text-muted">Phiếu trên GitHub là công khai và cần tài khoản. Đừng ghi thông tin riêng tư. Góp ý chỉ lưu ở máy này thì xuất thành tệp được ở trang Góp ý.</p>
        </form>}
      </div>}
    </dialog>
  );
}
