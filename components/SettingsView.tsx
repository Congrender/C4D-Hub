"use client";
import { useRef, useState } from "react";
import { ENGINES } from "@/lib/app";
import { useHydrated, useStore } from "@/lib/store";
import { useTheme, type ThemePref } from "@/lib/theme";
import type { Lang, Track } from "@/lib/types";
import { PageHead } from "./bits";

const Row = ({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) => <section className="rounded-lg border border-line bg-raised p-5"><h2 className="font-semibold">{title}</h2>{note && <p className="text-sm text-muted">{note}</p>}<div className="mt-3 flex flex-wrap gap-2">{children}</div></section>;
const Opt = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => <button type="button" aria-pressed={on} onClick={onClick} className={`min-h-11 rounded-md border px-4 text-sm ${on ? "border-accent bg-accent-soft font-semibold" : "border-line hover:border-line-strong"}`}>{children}</button>;
export default function SettingsView({ lang, tracks }: { lang: Lang; tracks: Track[] }) {
  const h = useHydrated(); const s = useStore(); const th = useTheme();
  const [ask, setAsk] = useState(false); const [msg, setMsg] = useState(""); const box = useRef<HTMLTextAreaElement>(null);
  if (!h) return <div className="h-96" aria-busy="true" />;
  return (
    <div className="space-y-4">
      <PageHead eyebrow="Cài đặt" title="Lộ trình, renderer và tiến độ" />
      <Row title="Lộ trình">{tracks.map((x) => <Opt key={x.id} on={s.profile?.track === x.id} onClick={() => s.updateProfile({ track: x.id })}>{x.title[lang]}</Opt>)}</Row>
      <Row title="Renderer" note="Quyết định bài học, danh mục và mục lục nào hiện ra.">{ENGINES.map((e) => <Opt key={e.id} on={s.engine === e.id} onClick={() => s.setEngine(e.id)}>{e.label}</Opt>)}</Row>
      <Row title="Giao diện">{([["system", "Theo hệ thống"], ["dark", "Tối"], ["light", "Sáng"]] as [ThemePref, string][]).map(([v, n]) => <Opt key={v} on={th.pref === v} onClick={() => th.set(v)}>{n}</Opt>)}</Row>
      <Row title="Chuyển tiến độ sang máy khác" note="Chép đoạn mã ở máy này, dán vào ô dưới ở máy kia rồi bấm Nhập.">
        <textarea id="progress-code" ref={box} rows={3} aria-label="Mã tiến độ" className="w-full rounded-md border border-line bg-surface p-3 font-mono text-[13px]" placeholder="Dán mã tiến độ vào đây" />
        <Opt on={false} onClick={() => { const c = JSON.stringify({ completed: s.completed, quiz: s.quiz }); box.current!.value = c; navigator.clipboard?.writeText(c).then(() => setMsg("Đã chép mã tiến độ.")).catch(() => setMsg("Mã đã hiện trong ô, hãy chép thủ công.")); }}>Lấy mã</Opt>
        <Opt on={false} onClick={() => { try { s.importProgress(JSON.parse(box.current!.value)); setMsg("Đã nhập tiến độ."); } catch { setMsg("Mã không đúng. Kiểm tra lại đoạn đã dán."); } }}>Nhập</Opt>
        <span role="status" className="self-center text-sm text-muted">{msg}</span>
      </Row>
      <Row title="Xóa tiến độ" note="Xóa các bài đã học và điểm kiểm tra trên trình duyệt này. Không khôi phục được.">
        {ask ? <><Opt on={false} onClick={() => { s.clearProgress(); setAsk(false); setMsg("Đã xóa tiến độ."); }}>Xóa hẳn</Opt><Opt on={false} onClick={() => setAsk(false)}>Giữ lại</Opt></> : <Opt on={false} onClick={() => setAsk(true)}>Xóa tiến độ</Opt>}
      </Row>
    </div>
  );
}
