import icons from "@/content/icons.json";

const GROUP = icons.group as Record<string, string>, REP = icons.type as Record<string, string>, COLOR = icons.color as Record<string, string>, TONE = icons.tone as Record<string, string>;
/** Mục dùng icon chung của nhóm con, ví dụ mọi node toán học. Các mục khác có hình riêng, mang đúng mã của mục. */
const SHARE = new Map(Object.entries(icons.share).flatMap(([sym, ids]) => ids.split(" ").map((id) => [id, sym] as const)));
const FILE = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/fig/icons-${icons.v}.svg`;
const symOf = (type: string, id?: string) => (id ? SHARE.get(id) ?? id : REP[type]);
/** Màu theo nhóm, trừ mục hoặc hình có màu riêng, ví dụ nguồn phát hạt nằm trong nhóm Mô phỏng nhưng màu xanh lá. */
const tone = (type: string, id?: string) => `ic-${(id && COLOR[id]) || TONE[symOf(type, id)] || GROUP[type]}`;
export const hasOwnIcon = (id: string) => !SHARE.has(id);

/** Icon của một mục Danh mục, vẽ bằng scripts/build-icons.py. Bỏ trống id thì lấy hình đại diện của loại. */
export default function ItemIcon({ id, type, size, className = "" }: { id?: string; type: string; size: number; className?: string }) {
  return <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" className={`ic ${tone(type, id)} ${className}`}><use href={`${FILE}#${symOf(type, id)}`} /></svg>;
}
/** Ô nền nhạt cùng màu nhóm, đặt icon ở giữa. */
export function ItemTile({ id, type, size, className }: { id?: string; type: string; size: number; className: string }) {
  return <span className={`ic-tile grid shrink-0 place-items-center ${tone(type, id)} ${className}`}><ItemIcon id={id} type={type} size={size} /></span>;
}
