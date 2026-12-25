import type { Metadata, Viewport } from "next";
import "./globals.css";
import { APP } from "@/lib/app";
import OfflineBoot from "@/components/OfflineBoot";
export const metadata: Metadata = {
  title: { default: `${APP.name}: ${APP.tagline}`, template: `%s · ${APP.name}` },
  description: "Học và tra cứu Cinema 4D, Redshift và Octane bằng tiếng Việt: lộ trình, bài tương tác, danh mục công cụ và mục lục tài liệu gốc.",
  other: { "claude:search": "Ứng dụng web tiếng Việt để tự học và tra cứu Cinema 4D, Redshift và Octane. Có lộ trình nhiều bài, bài tương tác 3D về Cloner, danh mục công cụ và mục lục tài liệu gốc. Giao diện tối hoặc sáng với thanh bên và ô tìm kiếm." },
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#151517" }, { media: "(prefers-color-scheme: light)", color: "#f5f3ee" }] };
const boot = `(function(){try{var t=localStorage.getItem('c4dhub-theme');var dk=t?t==='dark':!(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches);document.documentElement.classList.toggle('dark',dk);['text','motion'].forEach(function(k){var v=localStorage.getItem('c4dhub-'+k);if(v)document.documentElement.dataset[k]=v})}catch(e){}})();`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500&display=swap" />
      </head>
      <body className="min-h-dvh bg-surface text-ink">{children}<OfflineBoot /></body>
    </html>
  );
}
