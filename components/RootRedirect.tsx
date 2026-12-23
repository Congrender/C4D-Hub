"use client";
import { useEffect } from "react";
import Link from "next/link";

export default function RootRedirect() {
  useEffect(() => {
    let lang = "vi";
    try {
      const saved = JSON.parse(localStorage.getItem("c4dhub-progress") || "{}")?.state?.lang;
      if (saved === "vi") lang = saved;
    } catch {}
    location.replace(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/${lang}/`);
  }, []);
  return (
    <main className="grid min-h-dvh place-items-center">
      <p className="text-muted">
        <Link className="text-link underline" href="/vi/">Mở C4D Hub</Link>
      </p>
    </main>
  );
}
