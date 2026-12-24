"use client";
import { useId, useState } from "react";

/** Hai ảnh chồng nhau, kéo vạch để so. Dùng ô trượt gốc của trình duyệt nên kéo tay, chạm và phím mũi tên đều được. */
export default function Compare({ src, alt, labels }: { src: [string, string]; alt: string; labels: [string, string] }) {
  const [v, setV] = useState(50), id = useId();
  return (
    <figure className="m-0 mt-3 max-w-md">
      <div className="relative overflow-hidden rounded-md has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src[1]} width={400} height={300} loading="lazy" decoding="async" alt={`${alt}: ${labels[1]}`} className="block h-auto w-full" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src[0]} width={400} height={300} loading="lazy" decoding="async" alt={`${alt}: ${labels[0]}`} className="absolute inset-0 block h-full w-full" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }} />
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,.45)]" style={{ left: `${v}%` }}>
          <span className="absolute left-1/2 top-1/2 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#151517] shadow-[0_0_0_1px_rgba(0,0,0,.45)]"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5" /></svg></span>
        </span>
        <input id={id} type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} aria-label={`So sánh ${labels[0]} với ${labels[1]}`} aria-valuetext={`Đang hiện ${v}% ảnh ${labels[0]}`} className="compare-range absolute inset-0 m-0 h-full w-full cursor-ew-resize opacity-0" />
      </div>
      <figcaption className="mt-1 flex justify-between gap-4 text-[13px] leading-[18px] text-muted"><span>{labels[0]}</span><span className="text-right">{labels[1]}</span></figcaption>
    </figure>
  );
}
