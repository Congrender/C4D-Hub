"use client";
import { useEffect, useState } from "react";

/** Cỡ chữ và chuyển động. Lưu riêng như theme để áp dụng trước khi trang vẽ (xem `boot` trong app/layout.tsx). */
export type TextSize = "" | "lg" | "xl";
export type Motion = "" | "off";
const KEY = { text: "c4dhub-text", motion: "c4dhub-motion" } as const;

function read(k: keyof typeof KEY) { try { return localStorage.getItem(KEY[k]) ?? ""; } catch { return ""; } }
function write(k: keyof typeof KEY, v: string) {
  try { if (v) localStorage.setItem(KEY[k], v); else localStorage.removeItem(KEY[k]); } catch {}
  if (v) document.documentElement.dataset[k] = v; else delete document.documentElement.dataset[k];
}
export function useComfort() {
  const [text, setText] = useState<TextSize>(""), [motion, setMotion] = useState<Motion>("");
  useEffect(() => { setText(read("text") as TextSize); setMotion(read("motion") as Motion); }, []);
  return { text, motion, setText: (v: TextSize) => { write("text", v); setText(v); }, setMotion: (v: Motion) => { write("motion", v); setMotion(v); } };
}
