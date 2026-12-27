import { ExternalLink, FlaskConical, ShieldCheck } from "lucide-react";
import { SOURCES, docUrl, type Src } from "@/lib/app";

const DOT: Record<Src, string> = { c4d: "bg-accent", rs: "bg-rs", oc: "bg-oc" };
export function SrcTag({ src }: { src: Src }) {
  return <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold leading-[18px] text-muted"><span className={`h-2 w-2 rounded-full ${DOT[src]}`} aria-hidden />{SOURCES[src].name}</span>;
}
/** Trạng thái kiểm chứng: "docs" = mới đối chiếu tài liệu, "app" = đã làm lại trong phần mềm. */
export function Verified({ status, checked, part }: { status: "docs" | "app"; checked?: string; part?: string }) {
  const app = status === "app";
  const I = app ? ShieldCheck : FlaskConical;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-[12px] font-semibold leading-[18px] text-ink ${app ? "bg-success-soft" : "bg-warning-soft"}`} title={checked ? `Kiểm tra ngày ${checked}` : undefined}>
      <I size={13} aria-hidden className={app ? "text-success" : "text-warning"} />{part ? `${part}: ${app ? "đã thử" : "chưa thử"}` : app ? "Đã thử trong phần mềm" : "Theo tài liệu, chưa thử trong phần mềm"}
    </span>
  );
}
export function DocLink({ src, path, children, className = "" }: { src: Src; path: string; children: React.ReactNode; className?: string }) {
  return <a href={docUrl(src, path)} target="_blank" rel="noopener" className={className}>{children}<ExternalLink size={13} aria-hidden className="ml-1 inline shrink-0 align-[-1px] text-muted" /><span className="sr-only"> (mở trang gốc ở tab mới)</span></a>;
}
export function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold text-accent-ink">{eyebrow}</p>
      <h1 className="mt-1 text-[28px] font-extrabold leading-9 tracking-tight">{title}</h1>
      {children && <p className="mt-2 max-w-3xl text-muted">{children}</p>}
    </div>
  );
}
