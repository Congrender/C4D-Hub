"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useState } from "react";
import { APP } from "./app";
/** Góp ý: lưu trên trình duyệt trước, rồi gửi lên GitHub Issues hoặc xuất tệp. Phần dùng chung của Hub, chỉ REPO đổi theo ứng dụng. */
export const REPO = "congrender/C4D-Hub";
export const BUILD = process.env.NEXT_PUBLIC_BUILD || "dev";
export type Kind = "wrong" | "mismatch" | "ui" | "unclear" | "idea" | "ok";
export const KINDS: { id: Kind; label: string; hint: string; icon: string }[] = [
  { id: "wrong", label: "Sai nội dung", hint: "Sai ở đâu, và đúng ra là gì?", icon: "CircleX" },
  { id: "mismatch", label: "Không khớp phần mềm", hint: "Bước nào không giống? Trong phần mềm bạn thấy gì?", icon: "MonitorX" },
  { id: "ui", label: "Lỗi hiển thị", hint: "Bạn bấm gì và thấy gì? Đang dùng máy tính hay điện thoại?", icon: "Bug" },
  { id: "unclear", label: "Khó hiểu", hint: "Câu nào hoặc phần nào khó hiểu?", icon: "CircleQuestionMark" },
  { id: "idea", label: "Đề xuất", hint: "Bạn muốn thêm hoặc đổi gì?", icon: "Lightbulb" },
  { id: "ok", label: "Đã thử, đúng", hint: "Có gì cần ghi thêm không? Để trống cũng được.", icon: "ShieldCheck" },
];
export const kindOf = (k: Kind) => KINDS.find((x) => x.id === k)!;
export interface Note { id: string; at: string; kind: Kind; text: string; path: string; title: string; part?: string; soft?: string; engine: string; build: string; sent?: "github" | "file" }
interface FB { notes: Note[]; save: (n: Note) => void; remove: (id: string) => void; mark: (ids: string[], sent: Note["sent"]) => void; merge: (n: Note[]) => number }
export const useFeedback = create<FB>()(persist((set, get) => ({
  notes: [],
  save: (n) => set((s) => ({ notes: s.notes.some((x) => x.id === n.id) ? s.notes.map((x) => (x.id === n.id ? n : x)) : [n, ...s.notes] })),
  remove: (id) => set((s) => ({ notes: s.notes.filter((x) => x.id !== id) })),
  mark: (ids, sent) => set((s) => ({ notes: s.notes.map((x) => (ids.includes(x.id) ? { ...x, sent } : x)) })),
  merge: (n) => { const have = new Set(get().notes.map((x) => x.id)), add = n.filter((x) => !have.has(x.id)); set((s) => ({ notes: [...add, ...s.notes].sort((a, b) => b.at.localeCompare(a.at)) })); return add.length; },
}), { name: `${APP.store}-feedback`, version: 1 }));
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
/** Kiểm tra tệp khôi phục: chỉ nhận đúng các trường đã biết. */
export function parseFile(raw: string): Note[] {
  const d = JSON.parse(raw), str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
  if (d?.app !== APP.store || !Array.isArray(d.notes)) throw new Error("format");
  return d.notes.flatMap((n: Record<string, unknown>) => (KINDS.some((k) => k.id === n?.kind) && str(n.id, 40) && str(n.at, 40) ? [{ id: str(n.id, 40), at: str(n.at, 40), kind: n.kind as Kind, text: str(n.text, 5000), path: str(n.path, 300), title: str(n.title, 300), part: str(n.part, 200) || undefined, soft: str(n.soft, 200) || undefined, engine: str(n.engine, 20), build: str(n.build, 40), sent: n.sent === "github" || n.sent === "file" ? n.sent : undefined }] : []));
}
/** Ngày theo giờ máy người gửi, không theo giờ quốc tế. */
export const localDay = (iso: string) => { const d = new Date(iso); return Number.isNaN(+d) ? iso.slice(0, 10) : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const asText = (n: Note) => [`Loại: ${kindOf(n.kind).label}`, `Trang: ${n.title} (${n.path})`, n.part && `Phần: ${n.part}`, n.soft && `Phần mềm: ${n.soft}`, `Renderer: ${n.engine} · Bản app: ${n.build} · Ngày: ${localDay(n.at)}`, "", n.text || "(không ghi thêm)"].filter((x) => x !== undefined).join("\n");
const mark = (id: string) => `<!-- ${APP.store}-note:${id} -->`;
/** Link mở phiếu GitHub điền sẵn. Quá dài thì trả body để chép vào bộ nhớ tạm. */
export function issueUrl(n: Note): { url: string; paste?: string } {
  const body = `${asText(n)}\n\n${mark(n.id)}`, title = `[${kindOf(n.kind).label}] ${n.title}${n.part ? ` › ${n.part}` : ""}`.slice(0, 160);
  const make = (b: string) => `https://github.com/${REPO}/issues/new?${new URLSearchParams({ labels: "gop-y", title, body: b })}`;
  const url = make(body); return url.length < 7500 ? { url } : { url: make(`(Dán nội dung đã chép vào đây)\n\n${mark(n.id)}`), paste: asText(n) };
}
export interface Ticket { number: number; title: string; url: string; state: "open" | "done" | "wont"; ack: boolean; note?: string }
/** Đọc phiếu công khai trên GitHub. Phiếu của người khác chỉ hiện khi chủ dự án gắn nhãn "da-nhan". */
export function useTickets() {
  const [d, setD] = useState<{ list: Ticket[]; fail: boolean } | null>(null);
  useEffect(() => { let live = true;
    fetch(`https://api.github.com/repos/${REPO}/issues?state=all&per_page=100`).then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((x: { number: number; title: string; html_url: string; state: string; state_reason: string | null; body: string | null; labels: { name: string }[]; pull_request?: unknown }[]) => live && setD({ fail: false, list: x.filter((i) => !i.pull_request).map((i) => ({ number: i.number, title: i.title, url: i.html_url, state: i.state === "open" ? "open" : i.state_reason === "not_planned" ? "wont" : "done", ack: i.labels.some((l) => l.name === "da-nhan"), note: i.body?.match(new RegExp(`${APP.store}-note:([a-z0-9]+)`))?.[1] })) }))
      .catch(() => live && setD({ list: [], fail: true }));
    return () => { live = false; }; }, []);
  return d;
}
export const openFeedback = "hub:feedback";
export interface Prefill { note?: Note; kind?: Kind; path?: string; title?: string; engine?: string }
export const askFeedback = (p: Prefill = {}) => window.dispatchEvent(new CustomEvent(openFeedback, { detail: p }));
