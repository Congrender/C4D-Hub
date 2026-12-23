"use client";
import type { ReactNode } from "react";
import { useHydrated, useStore } from "@/lib/store";

/** Đoạn bài chỉ dành cho một renderer. Hiện theo nút Renderer trên thanh trên. */
export default function Engine({ name, children }: { name: "redshift" | "octane"; children?: ReactNode }) {
  const h = useHydrated();
  const engine = useStore((s) => s.engine);
  if ((h ? engine : "both") !== name && (h ? engine : "both") !== "both") return null;
  return (
    <div className="my-4 rounded-md border border-line bg-raised p-4 [&>p]:my-1">
      <p className="flex items-center gap-2 text-sm font-semibold"><span className={`h-2.5 w-2.5 rounded-full ${name === "redshift" ? "bg-rs" : "bg-oc"}`} aria-hidden />{name === "redshift" ? "Redshift" : "Octane"}</p>
      {children}
    </div>
  );
}
