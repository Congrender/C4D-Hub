"use client";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, ExternalLink, Search } from "lucide-react";
import Icon from "./Icon";
import ItemIcon from "./ItemIcon";
import diagnose from "@/content/diagnose.json";
import news from "@/content/news.json";
import topics from "@/content/topics.json";
import keys from "@/content/shortcuts.json";
import glossary from "@/content/glossary.json";
import { ALIASES, SOURCES, docUrl, engineSrcs, fold, type Src } from "@/lib/app";
import { rankItem, useCatalog, useManual, type CatRow, type ManRow } from "@/lib/data";
import type { Lang, SearchDoc } from "@/lib/types";
import { t } from "@/lib/i18n";
import { useStore } from "@/lib/store";

export const openSearch = "c4dhub:search";
type Hit = { group: string; id: string; title: string; sub: string; href: string; score: number; type?: string; at?: string };
const GROUP: Record<string, { icon: string; label: string; limit: number }> = {
  lesson: { icon: "BookOpen", label: "Bài học", limit: 5 },
  topic: { icon: "GraduationCap", label: "Kiến thức", limit: 3 },
  key: { icon: "Keyboard", label: "Phím tắt", limit: 4 },
  help: { icon: "LifeBuoy", label: "Gỡ rối", limit: 4 },
  catalog: { icon: "Boxes", label: "Danh mục", limit: 10 },
  news: { icon: "Sparkles", label: "Mới trong 2027", limit: 3 },
  term: { icon: "Languages", label: "Thuật ngữ", limit: 4 },
  manual: { icon: "Library", label: "Tài liệu gốc, mở ở tab mới", limit: 8 },
};
/** Điểm khớp: trùng tên > bắt đầu bằng > chứa đủ từ. 0 = không khớp. */
function score(name: string, extra: string, words: string[], q: string) {
  const n = fold(name).replace(/ object$/, ""), x = fold(extra);
  if (!words.every((w) => n.includes(w) || x.includes(w))) return 0;
  return n === q ? 100 : n.startsWith(q) ? 80 : words.every((w) => n.includes(w)) ? 60 - Math.min(n.length, 40) / 2 : 15;
}

export default function SearchDialog({ lang, docs, onClose }: { lang: Lang; docs: SearchDoc[]; onClose: () => void }) {
  const router = useRouter();
  const engine = useStore((s) => s.engine);
  const cat = useCatalog();
  const mc = useManual("c4d"), mr = useManual("rs"), mo = useManual("oc");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const results = useMemo<Hit[]>(() => {
    const k = fold(q.trim());
    if (k.length < 2) return docs.map((d) => ({ group: "lesson", ...d, score: 1 }));
    const srcs = engineSrcs(engine);
    const alias = ALIASES.filter(([vi]) => k === vi || (k.length > 3 && (vi.startsWith(k) || k.includes(vi)))).flatMap(([, en]) => en.split(" "));
    const words = k.split(/\s+/);
    const pts = (name: string, extra: string) => Math.max(score(name, extra, words, k), ...(alias.length ? [Math.max(...alias.map((a) => (fold(name).split(/[^a-z0-9]+/).some((w) => w.startsWith(a)) ? 50 : 0)))] : [0]));
    const out: Hit[] = [];
    for (const d of docs) { const s = pts(d.title, d.sub); if (s) out.push({ group: "lesson", id: d.id, title: d.title, sub: d.sub, href: d.href, score: s }); }
    for (const r of (cat ?? []) as CatRow[]) {
      const [id, src, type, name, crumb, path, vi, what, , level, at] = r;
      if (!srcs.includes(src)) continue;
      const s = Math.max(pts(name, ""), rankItem(r, q.trim()));
      if (s) out.push({ group: "catalog", id, type, at, title: name, sub: [SOURCES[src].name, vi, what || crumb].filter(Boolean).join(" · "), href: level ? `/${lang}/catalog/${id}/` : docUrl(src, path), score: s + (level > 1 ? 12 : level * 6) });
    }
    for (const d of diagnose) { const s = Math.max(score(d.name, `${d.kw} ${d.sub}`, words, k), d.kw.includes(k) ? 45 : 0); if (s) out.push({ group: "help", id: d.id, title: d.name, sub: d.sub, href: `/${lang}/help/#${d.id}`, score: s }); }
    for (const x of topics.topics) { const s = score(x.name, `${x.sub} ${x.pick.map((p) => `${p.when} ${p.use}`).join(" ")}`, words, k); if (s) out.push({ group: "topic", id: x.id, title: x.name, sub: x.sub, href: `/${lang}/topics/${x.id}/`, score: s }); }
    for (const g of glossary.terms) { const s = score(g.term, g.vi, words, k); if (s) out.push({ group: "term", id: g.id, title: g.term, sub: g.def, href: `/${lang}/glossary/#${g.id}`, score: s }); }
    for (const s of keys) { const p = score(s.vi, s.en, words, k); if (p) out.push({ group: "key", id: s.id, title: `${s.k.replaceAll(" / ", " hoặc ").replaceAll("Drag", "kéo chuột").replaceAll("Create", "tạo đối tượng")}: ${s.vi}`, sub: `${s.en} · ${s.g}`, href: `/${lang}/shortcuts/`, score: p }); }
    for (const n of [...news.new, ...news.old]) { const p = score(n.t, "d" in n ? n.d : `${n.was} ${n.now}`, words, k); if (p) out.push({ group: "news", id: n.t, title: n.t, sub: "d" in n ? n.d : n.now, href: `/${lang}/whats-new/`, score: p }); }
    const seen = new Set(out.map((o) => o.href));
    for (const [src, rows] of [["c4d", mc], ["rs", mr], ["oc", mo]] as [Src, ManRow[] | null][]) {
      if (!srcs.includes(src)) continue;
      rows?.forEach(([title, , path], i) => { const s = score(title, "", words, k); const href = docUrl(src, path); if (s && !seen.has(href)) { seen.add(href); out.push({ group: "manual", id: src + i, title, sub: SOURCES[src].name, href, score: s }); } });
    }
    const best = (g: string) => Math.max(0, ...out.filter((o) => o.group === g).map((o) => o.score));
    // Gõ đúng tên một công cụ thì công cụ đó lên trước bài học chỉ khớp chữ rời.
    const order = Object.keys(GROUP); if (best("catalog") >= 70 && best("catalog") > Math.max(best("lesson"), best("topic"), best("key"))) order.unshift(...order.splice(order.indexOf("catalog"), 1));
    return order.flatMap((g) => out.filter((o) => o.group === g).sort((a, b) => b.score - a.score).slice(0, GROUP[g].limit));
  }, [q, docs, cat, mc, mr, mo, engine, lang]);

  useEffect(() => { input.current?.focus(); const p = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = p; }; }, []);
  useEffect(() => setSel(0), [q]);
  useEffect(() => { list.current?.querySelector(`#sr-${sel}`)?.scrollIntoView({ block: "nearest" }); }, [sel]);
  const ext = (h: Hit) => h.href.startsWith("http");
  let last = "";
  return (
    <div className="fade-in fixed inset-0 z-[60] flex items-start justify-center bg-black/60 px-4 pt-[9vh]" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={t(lang, "search")} className="w-full max-w-2xl overflow-hidden rounded-lg border border-line bg-raised shadow-overlay" onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          else if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
          else if (e.key === "Enter") list.current?.querySelector<HTMLAnchorElement>(`#sr-${sel}`)?.click();
        }}>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={20} className="shrink-0 text-muted" aria-hidden />
          <input id="hub-search" ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(lang, "search_ph")} role="combobox" aria-expanded="true" aria-controls="search-results" aria-activedescendant={results[sel] ? `sr-${sel}` : undefined} className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted" />
          <button type="button" onClick={onClose} className="kbd shrink-0 !text-[12px]" aria-label="Đóng">Esc</button>
        </div>
        <div ref={list} id="search-results" role="listbox" className="thin max-h-[62vh] overflow-y-auto p-2">
          {fold(q.trim()).length >= 2 && !results.length && <p className="p-8 text-center text-sm text-muted">{cat ? "Không thấy kết quả. Thử tên tiếng Anh như trong phần mềm." : "Đang tải danh mục…"}</p>}
          {results.map((h, i) => {
            const head = h.group !== last; last = h.group;
            return (
              <Fragment key={h.group + h.id}>
                {head && <div role="presentation" className="flex items-center gap-1.5 px-3 pb-1 pt-3 text-[12px] font-semibold text-accent-ink"><Icon name={GROUP[h.group].icon} size={14} />{GROUP[h.group].label}</div>}
                <a id={`sr-${i}`} role="option" aria-selected={i === sel} href={ext(h) ? h.href : (process.env.NEXT_PUBLIC_BASE_PATH || "") + h.href} {...(ext(h) ? { target: "_blank", rel: "noopener" } : {})} onMouseEnter={() => setSel(i)}
                  onClick={(e) => { if (!ext(h)) { e.preventDefault(); router.push(h.href); } onClose(); }}
                  className={`flex items-center justify-between gap-3 rounded-md px-3 py-2.5 ${i === sel ? "bg-accent-soft text-ink" : "text-ink/85"}`}>
                  {h.type && <ItemIcon id={h.id} type={h.type} size={22} className="shrink-0" />}<span className="min-w-0 flex-1"><span className="block truncate text-sm">{h.title}</span>{h.at && <span className="block truncate text-[12px]">{h.at}</span>}<span className="block truncate text-[12px] text-muted">{h.sub}</span></span>
                  {ext(h) ? <ExternalLink size={14} className="shrink-0 text-muted" aria-hidden /> : i === sel && <CornerDownLeft size={16} className="shrink-0 text-accent-ink" aria-hidden />}
                </a>
              </Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
