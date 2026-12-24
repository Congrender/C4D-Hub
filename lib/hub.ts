import type { L10n } from "./types";

/**
 * Shared "Hub" frame used by every learning app (TabTab for Blender, Buddini for Houdini, …).
 * Six fixed sections in a fixed order, plus a Support group and a Project group (coverage and feedback). Only the catalog label changes per app.
 * `ready: false` items stay visible in the sidebar with a "coming soon" badge.
 */
export interface HubItem {
  id: string;
  /** path after /{lang}, with trailing slash */
  path: string;
  icon: string;
  label: L10n;
  ready: boolean;
  /** extra path prefixes that highlight this item */
  match?: string[];
}

export const HUB_MAIN: HubItem[] = [
  { id: "overview", path: "/", icon: "LayoutDashboard", label: { vi: "Tổng quan", en: "Overview" }, ready: true },
  { id: "path", path: "/path/", icon: "Route", label: { vi: "Lộ trình", en: "Learning path" }, ready: true, match: ["/lessons/"] },
  { id: "topics", path: "/topics/", icon: "GraduationCap", label: { vi: "Kiến thức", en: "Topics" }, ready: false },
  // Catalog: object, generator, deformer, effector, field, tag of Cinema 4D plus materials, lights, AOVs of Redshift and Octane.
  { id: "catalog", path: "/catalog/", icon: "Boxes", label: { vi: "Danh mục", en: "Catalog" }, ready: true },
  { id: "shortcuts", path: "/shortcuts/", icon: "Keyboard", label: { vi: "Phím tắt", en: "Shortcuts" }, ready: false },
  { id: "manual", path: "/manual/", icon: "Library", label: { vi: "Tài liệu gốc", en: "Manual" }, ready: true },
];

export const HUB_SUPPORT: HubItem[] = [
  { id: "whats-new", path: "/whats-new/", icon: "Sparkles", label: { vi: "Mới trong 2027", en: "New in 2027" }, ready: false },
  { id: "glossary", path: "/glossary/", icon: "Languages", label: { vi: "Thuật ngữ", en: "Glossary" }, ready: false },
  { id: "help", path: "/help/", icon: "LifeBuoy", label: { vi: "Gỡ rối", en: "Fix it" }, ready: false },
];

/** Nhóm "Dự án": độ phủ và góp ý. Đang chạy thử ở C4D Hub trước khi đưa vào Hub spec. */
export const HUB_PROJECT: HubItem[] = [
  { id: "coverage", path: "/coverage/", icon: "ChartNoAxesColumn", label: { vi: "Độ phủ", en: "Coverage" }, ready: true },
  { id: "feedback", path: "/feedback/", icon: "MessageSquareText", label: { vi: "Góp ý", en: "Feedback" }, ready: true },
];
