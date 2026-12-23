"use client";
import { useEffect, useState } from "react";
import type { Src } from "./app";
/** [id, nguồn, loại, tên, nhóm, đường dẫn] */
export type CatRow = [string, Src, string, string, string, string];
/** [tiêu đề, cấp, đường dẫn] */
export type ManRow = [string, number, string];
const cache: Record<string, Promise<unknown>> = {};
const load = <T,>(f: string) => (cache[f] ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/data/${f}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })) as Promise<T>;
function useJson<T>(f: string | null) {
  const [d, setD] = useState<{ f: string; v: T } | null>(null);
  useEffect(() => { let live = true; if (f) load<T>(f).then((v) => live && setD({ f, v })).catch(() => { delete cache[f]; }); return () => { live = false; }; }, [f]);
  return d && d.f === f ? d.v : null;
}
export const useCatalog = () => useJson<CatRow[]>("catalog");
export const useManual = (s: Src | null) => useJson<ManRow[]>(s ? `manual-${s}` : null);
