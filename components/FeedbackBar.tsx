"use client";
import { MessageSquarePlus } from "lucide-react";
import { askFeedback } from "@/lib/feedback";
export default function FeedbackBar({ compact }: { compact?: boolean }) {
  if (compact) return <button type="button" onClick={() => askFeedback()} aria-label="Góp ý trang này" title="Góp ý trang này" className="hidden h-11 w-11 place-items-center rounded-md border border-line bg-raised text-accent-ink hover:border-accent sm:grid"><MessageSquarePlus size={18} aria-hidden /></button>;
  return <div className="mx-auto w-full max-w-[1180px] px-4 pb-8 sm:px-6"><button type="button" onClick={() => askFeedback()} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line px-4 text-sm hover:border-accent"><MessageSquarePlus size={17} className="text-accent-ink" aria-hidden />Thấy chỗ sai hoặc khó hiểu? Góp ý trang này</button></div>;
}
