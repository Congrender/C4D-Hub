import { execSync } from "node:child_process";
import type { NextConfig } from "next";

// BASE_PATH lets the same build run under a sub-path (e.g. a preview host).
const basePath = process.env.BASE_PATH || "";

/** Bản đang chạy, để góp ý ghi đúng phiên bản: ngày và mã commit. */
const git = (a: string) => { try { return execSync(`git ${a}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return ""; } };
const build = [git("log -1 --format=%cs"), git("rev-parse --short=7 HEAD")].filter(Boolean).join(" · ") || "dev";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // Optional: serve /_next assets from another prefix (preview host reserves top-level "_" names).
  ...(process.env.ASSET_PREFIX ? { assetPrefix: process.env.ASSET_PREFIX } : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_BUILD: build },
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
