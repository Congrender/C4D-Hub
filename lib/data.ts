"use client";
import { useEffect, useState } from "react";
import { fold, type Src } from "./app";
/** [id, nguồn, loại, tên, nhóm, đường dẫn, tên Việt, câu tóm tắt, từ khóa, mức, đường menu trong Cinema 4D nếu có]. Mức: 0 chưa có tiếng Việt, 1 tóm tắt, 2 giải thích, 3 đào sâu. Sinh bởi scripts/build-view.mjs. */
export type CatRow = [string, Src, string, string, string, string, string, string, string, number, string?];
/** [tiêu đề, cấp, đường dẫn] */
export type ManRow = [string, number, string];
const cache: Record<string, Promise<unknown>> = {};
const load = <T,>(f: string) => (cache[f] ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/data/${f}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })) as Promise<T>;
function useJson<T>(f: string | null) {
  const [d, setD] = useState<{ f: string; v: T } | null>(null);
  useEffect(() => { let live = true; if (f) load<T>(f).then((v) => live && setD({ f, v })).catch(() => { delete cache[f]; }); return () => { live = false; }; }, [f]);
  return d && d.f === f ? d.v : null;
}
export const useCatalog = () => useJson<CatRow[]>("view")
/** [id, tên, hiện tượng, cách xử lý] */
export const usePitfalls = () => useJson<[string, string, string, string][]>("pitfalls");
export const useManual = (s: Src | null) => useJson<ManRow[]>(s ? `manual-${s}` : null);
const low = (s: string) => s.normalize("NFC").toLowerCase();
const starts = (s: string, w: string) => ` ${s.replace(/[^a-z0-9]+/g, " ")}`.includes(` ${w}`);
/** Điểm khớp một mục Danh mục với câu gõ. Đúng dấu và đúng cụm được ưu tiên, 0 là không khớp. */
export function rankItem(r: CatRow, q: string) {
  const s = rankText(r, q);
  // Node trùng tên với vật thường dùng thì đứng ngay sau vật đó.
  return s > 12 && r[2] === "node" ? s - 3 : s;
}
function rankText([, , , name, crumb, , vi, what, kw]: CatRow, q: string) {
  const f = fold(q), ws = f.split(/\s+/), head = fold(`${name} ${vi} ${kw}`), all = `${head} ${fold(`${crumb} ${what}`)}`;
  if (!ws.every((w) => all.includes(w))) return 0;
  const bare = fold(name).replace(/ object$/, ""), l = low(q);
  if (bare === f || low(vi) === l) return 100;
  if (bare.startsWith(f)) return 84;
  if (low(vi).startsWith(l)) return 82;
  if (starts(fold(`${vi} ${kw}`), f) && low(`${vi} ${kw}`).includes(l)) return 72;
  if (starts(head, f)) return 64;
  if (ws.every((w) => starts(head, w))) return 52;
  if (low(what).includes(l)) return 40;
  return ws.every((w) => head.includes(w)) ? 30 : 12;
}
