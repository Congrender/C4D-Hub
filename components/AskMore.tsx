"use client";
import { askFeedback } from "@/lib/feedback";
export default function AskMore({ id, name }: { id: string; name: string }) {
  return <button type="button" onClick={() => askFeedback({ kind: "idea", path: `/catalog/${id}/`, title: `Cần giải thích kỹ hơn: ${name}` })} className="mt-3 inline-flex min-h-11 items-center rounded-md border border-line px-4 font-semibold hover:border-accent">Cần giải thích kỹ hơn</button>;
}
