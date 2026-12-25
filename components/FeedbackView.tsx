"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { Copy, Download, ExternalLink, Pencil, Plus, Send, Trash2, Upload } from "lucide-react";
import { APP } from "@/lib/app";
import { useHydrated } from "@/lib/store";
import { localDay, BUILD, KINDS, REPO, asText, askFeedback, issueUrl, kindOf, parseFile, useFeedback, useTickets, type Note, type Ticket } from "@/lib/feedback";
import Icon from "./Icon";
import { PageHead } from "./bits";
const day = (s: string) => localDay(s).split("-").reverse().join("/");
const ST = { open: ["Đang chờ xử lý", "bg-info-soft"], done: ["Đã xử lý", "bg-success-soft"], wont: ["Không làm", "bg-sunken"] } as const;
const btn = "inline-flex min-h-10 items-center gap-1.5 rounded-md border border-line px-3 text-sm hover:border-accent disabled:opacity-40";
export default function FeedbackView() {
  const h = useHydrated(), { notes, remove, mark, merge } = useFeedback(), tk = useTickets(), [f, setF] = useState("all"), [msg, setMsg] = useState(""), [del, setDel] = useState(""), file = useRef<HTMLInputElement>(null);
  if (!h) return <div className="h-96" aria-busy="true" />;
  const by = new Map<string, Ticket>(); tk?.list.forEach((t) => t.note && by.set(t.note, t));
  const wait = notes.filter((n) => !n.sent && !by.has(n.id)), shown = notes.filter((n) => f === "all" || (f === "wait" ? wait.includes(n) : n.kind === f)), others = tk?.list.filter((t) => t.ack && !(t.note && notes.some((n) => n.id === t.note))) ?? [];
  const status = (n: Note) => { const t = by.get(n.id); return t ? { label: t.state === "open" && t.ack ? "Đang xử lý" : ST[t.state][0], cls: ST[t.state][1], t } : n.sent === "github" ? { label: "Đã mở phiếu, chờ GitHub xác nhận", cls: "bg-warning-soft" } : n.sent === "file" ? { label: "Đã xuất tệp", cls: "bg-info-soft" } : { label: "Chưa gửi", cls: "bg-warning-soft" }; };
  const out = () => { const a = document.createElement("a"), d = new Date(); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: APP.store, build: BUILD, exported: d.toISOString(), notes }, null, 1)], { type: "application/json" })); a.download = `${APP.store}-gop-y-${d.toLocaleDateString("sv")}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); mark(wait.map((n) => n.id), "file"); setMsg(`Đã xuất ${notes.length} góp ý ra tệp.`); };
  const copy = (x: Note[]) => navigator.clipboard.writeText(x.map(asText).join("\n\n---\n\n")).then(() => setMsg(`Đã chép ${x.length} góp ý.`), () => setMsg("Trình duyệt không cho chép. Hãy dùng nút Xuất tệp."));
  const send = async (n: Note) => { const { url, paste } = issueUrl(n); const c = paste ? copy([n]) : null; window.open(url, "_blank", "noopener"); mark([n.id], "github"); await c; };
  return (
    <div className="space-y-6">
      <PageHead eyebrow="Dự án" title="Góp ý">Ghi lỗi, chỗ khó hiểu và đề xuất để app tốt hơn. Trang nào cũng có nút Góp ý trên thanh trên cùng và ở cuối trang.</PageHead>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => askFeedback({ kind: "idea", path: "/", title: "Toàn bộ app" })} className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-4 font-semibold text-on-accent"><Plus size={18} aria-hidden />Góp ý chung</button>
        <button type="button" onClick={out} disabled={!notes.length} className={btn}><Download size={16} aria-hidden />Xuất tệp</button>
        <button type="button" onClick={() => copy(notes)} disabled={!notes.length} className={btn}><Copy size={16} aria-hidden />Chép dạng chữ</button>
        <button type="button" onClick={() => file.current?.click()} className={btn}><Upload size={16} aria-hidden />Khôi phục từ tệp</button>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => { const x = e.target.files?.[0]; e.target.value = ""; if (!x) return; try { setMsg(`Đã thêm ${merge(parseFile(await x.text()))} góp ý từ tệp.`); } catch { setMsg("Tệp không đúng. Hãy chọn tệp đã xuất từ trang này."); } }} />
        <span role="status" className="text-sm text-muted">{msg}</span>
      </div>
      {wait.length > 0 && <p className="rounded-lg bg-warning-soft p-4 text-[15px]"><b>{wait.length} góp ý chưa gửi.</b> Chúng chỉ nằm trên trình duyệt này và sẽ mất nếu bạn xóa dữ liệu trình duyệt.</p>}
      <section>
        <h2 className="text-xl font-bold">Góp ý của bạn</h2>
        {notes.length > 0 && <div role="group" aria-label="Lọc góp ý" className="mt-3 flex flex-wrap gap-1.5">{[["all", "Tất cả", notes.length], ["wait", "Chưa gửi", wait.length], ...KINDS.map((k) => [k.id, k.label, notes.filter((n) => n.kind === k.id).length] as const)].filter((x) => x[0] === "all" || x[2] || f === x[0]).map(([id, l, c]) => <button key={id} type="button" aria-pressed={f === id} onClick={() => setF(String(id))} className={`h-9 rounded-md border px-3 text-[13px] ${f === id ? "border-accent bg-accent-soft font-semibold" : "border-line hover:border-line-strong"}`}>{l} <span className="font-mono text-muted">{c}</span></button>)}</div>}
        {!notes.length ? <div className="mt-3 rounded-lg border border-dashed border-line-strong p-6 text-center text-muted">Chưa có góp ý nào. Khi gặp chỗ sai hoặc thử một bài thấy đúng, bấm nút Góp ý ở ngay trang đó.</div> : <ul className="mt-3 space-y-3">{shown.map((n) => { const s = status(n), k = kindOf(n.kind); return <li key={n.id} data-note className="rounded-lg border border-line bg-raised p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"><span className="inline-flex items-center gap-1.5 font-semibold"><Icon name={k.icon} size={16} className="text-accent-ink" />{k.label}</span><span className={`rounded-sm px-2 text-[12px] font-semibold leading-5 ${s.cls}`}>{s.label}</span><span className="text-muted">{day(n.at)}</span></div>
          <p className="mt-1.5 text-[13px] text-muted"><Link href={n.path} className="text-link underline">{n.title}</Link>{n.part && ` › ${n.part}`}{n.soft && ` · ${n.soft}`}</p>
          {n.text && <p className="mt-2 whitespace-pre-wrap break-words">{n.text}</p>}
          <div className="mt-3 flex flex-wrap gap-1.5">{s.t ? <a href={s.t.url} target="_blank" rel="noopener" className={btn}>Phiếu #{s.t.number}<ExternalLink size={14} aria-hidden /></a> : <button type="button" onClick={() => send(n)} className={btn}><Send size={15} aria-hidden />{n.sent === "github" ? "Mở lại phiếu" : "Gửi lên GitHub"}</button>}
            {!s.t && <button type="button" onClick={() => askFeedback({ note: n })} className={btn}><Pencil size={15} aria-hidden />Sửa</button>}{n.sent === "github" && !s.t && <button type="button" onClick={() => mark([n.id], undefined)} className={btn}>Tôi chưa gửi</button>}
            {del === n.id ? <><button type="button" onClick={() => { remove(n.id); setDel(""); }} className={`${btn} border-[var(--danger)] font-semibold`}>Xóa hẳn</button><button type="button" onClick={() => setDel("")} className={btn}>Giữ lại</button></> : <button type="button" onClick={() => setDel(n.id)} className={btn}><Trash2 size={15} aria-hidden />Xóa</button>}</div>
        </li>; })}</ul>}
      </section>
      <section>
        <h2 className="text-xl font-bold">Dự án đã tiếp nhận</h2>
        {!tk ? <p className="mt-2 text-muted">Đang đọc từ GitHub…</p> : tk.fail ? <p className="mt-2 text-muted">Chưa đọc được GitHub lúc này. Bạn có thể <a className="text-link underline" href={`https://github.com/${REPO}/issues`} target="_blank" rel="noopener">xem trực tiếp trên GitHub</a>.</p> : !others.length ? <p className="mt-2 text-muted">Chưa có phiếu nào từ người khác. Phiếu sẽ hiện ở đây sau khi được duyệt.</p> : <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-raised">{others.map((t) => <li key={t.number}><a href={t.url} target="_blank" rel="noopener" className="flex flex-wrap items-center gap-x-3 gap-y-1 p-3 hover:bg-hover"><span className="font-mono text-sm text-muted">#{t.number}</span><span className="min-w-0 flex-1">{t.title}</span><span className={`rounded-sm px-2 text-[12px] font-semibold leading-5 ${ST[t.state][1]}`}>{t.state === "open" ? "Đang xử lý" : ST[t.state][0]}</span></a></li>)}</ul>}
      </section>
    </div>
  );
}
