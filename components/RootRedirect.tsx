"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RootRedirect() {
  const router = useRouter();
  useEffect(() => {
    let lang = "vi";
    try {
      const saved = JSON.parse(localStorage.getItem("c4dhub-progress") || "{}")?.state?.lang;
      if (saved === "vi") lang = saved;
    } catch {}
    router.replace(`/${lang}/`);
  }, [router]);
  return (
    <main className="grid min-h-dvh place-items-center">
      <p className="text-muted">
        <Link className="text-link underline" href="/vi/">Tiếng Việt</Link>
      </p>
    </main>
  );
}
