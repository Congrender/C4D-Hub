"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
/** Tên lệnh, bấm để chép rồi dán vào Commander. */
export default function CopyName({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); }).catch(() => {});
  return <button type="button" onClick={copy} className="inline-flex min-h-8 items-center gap-2 rounded-sm bg-sunken px-2 font-medium hover:bg-hover"><span>{text}</span>{ok ? <Check size={14} className="text-success" aria-hidden /> : <Copy size={14} className="text-muted" aria-hidden />}<span className="sr-only" aria-live="polite">{ok ? "Đã chép" : "Chép tên"}</span></button>;
}
