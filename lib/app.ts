import stats from "@/content/stats.json";
/** Mọi thứ riêng của ứng dụng này nằm ở đây; phần còn lại là khung Hub dùng chung. */
export const APP = { name: "C4D Hub", tagline: "Tự học Cinema 4D, Redshift, Octane", store: "c4dhub" } as const;

export type Src = "c4d" | "rs" | "oc";
export const SOURCES: Record<Src, { name: string; version: string; docs: string; base: string; owner: string }> = {
  c4d: { name: "Cinema 4D", version: "2027.1", docs: "18/11/2026", base: "https://help.maxon.net/c4d/en-us/Content/", owner: "Maxon" },
  rs: { name: "Redshift", version: "2027.1", docs: "9/12/2026", base: "https://help.maxon.net/r3d/cinema/en-us/Content/", owner: "Maxon" },
  oc: { name: "Octane", version: "2027.1", docs: "5/8/2025", base: "https://docs.otoy.com/cinema4d/", owner: "OTOY" },
};
export const docUrl = (src: Src, path: string) => SOURCES[src].base + path;
/** Khóa nối chung của Hub, có thêm tiền tố nguồn: "rs:html/Dome+Light.html" */
export const splitKey = (key: string) => { const i = key.indexOf(":"); return { src: key.slice(0, i) as Src, path: key.slice(i + 1) }; };

export type Engine = "redshift" | "octane" | "both";
export const ENGINES: { id: Engine; label: string; short: string; srcs: Src[] }[] = [
  { id: "redshift", label: "Redshift", short: "RS", srcs: ["c4d", "rs"] },
  { id: "octane", label: "Octane", short: "OC", srcs: ["c4d", "oc"] },
  { id: "both", label: "So sánh", short: "RS + OC", srcs: ["c4d", "rs", "oc"] },
];
export const engineSrcs = (e: Engine) => ENGINES.find((x) => x.id === e)!.srcs;
export const STATS = stats as { manual: Record<Src, number>; catalog: number; types: Record<string, number>; src: Record<Src, number> };
export const nf = (n: number) => n.toLocaleString("vi-VN");
export const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
/** Từ thông dụng người Việt hay gõ -> tên gốc trong phần mềm */
export const ALIASES: [string, string][] = [
  ["nhan ban", "cloner"], ["den troi", "dome hdr"], ["den moi truong", "environment"], ["hdri", "dome hdr"], ["bo goc", "bevel"], ["vat canh", "bevel"], ["ngau nhien", "random"], ["uon", "bend"], ["xoan", "twist"],
  ["khoi lua", "pyro"], ["hat", "particle"], ["kinh", "specular glass"], ["kim loai", "metallic"], ["cua so", "portal"], ["mat troi", "sun"], ["toc", "hair"], ["vai", "cloth"], ["chu", "text"], ["nhieu", "noise"], ["mo hau canh", "bokeh depth"], ["phoi sang", "exposure"], ["dich chuyen be mat", "displacement"],
];
