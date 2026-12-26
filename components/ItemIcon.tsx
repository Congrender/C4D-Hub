import icons from "@/content/icons.json";
import types from "@/content/catalog-types.json";
import Icon from "./Icon";

const GROUP = icons.group as Record<string, string>, REP = icons.type as Record<string, string>;
const FILE = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/fig/icons-${icons.v}.svg`;
const lucide = (type: string) => types.find((x) => x.id === type)?.icon ?? "Boxes";
/** Loại mục này đã có bộ icon riêng chưa. Chưa có thì dùng icon chung của loại. */
export const hasOwnIcon = (type: string) => type in GROUP;

/** Icon của một mục Danh mục, vẽ bằng scripts/build-icons.py. Bỏ trống id thì lấy hình đại diện của loại. */
export default function ItemIcon({ id, type, size, className = "" }: { id?: string; type: string; size: number; className?: string }) {
  if (!hasOwnIcon(type)) return <Icon name={lucide(type)} size={size} className={`text-accent-ink ${className}`} />;
  return <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" className={`ic ic-${GROUP[type]} ${className}`}><use href={`${FILE}#${id ?? REP[type]}`} /></svg>;
}
/** Ô nền nhạt cùng màu nhóm, đặt icon ở giữa. */
export function ItemTile({ id, type, size, className }: { id?: string; type: string; size: number; className: string }) {
  return <span className={`grid shrink-0 place-items-center ${hasOwnIcon(type) ? `ic-tile ic-${GROUP[type]}` : "bg-accent-soft"} ${className}`}><ItemIcon id={id} type={type} size={size} /></span>;
}
