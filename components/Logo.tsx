/** Dấu riêng của ứng dụng: ba khối nhân bản to dần. Không dùng logo của Maxon hay OTOY. */
export default function Logo({ size = 40, className = "" }: { size?: number; className?: string }) {
  const cube = (x: number, y: number, r: number, o: number) => (
    <g opacity={o}>
      <path d={`M${x} ${y - r}l${r * 0.87} ${r / 2}l${-r * 0.87} ${r / 2}l${-r * 0.87} ${-r / 2}z`} fill="#fff" />
      <path d={`M${x - r * 0.87} ${y - r / 2}v${r}l${r * 0.87} ${r / 2}v${-r}z`} fill="#fff" opacity=".72" />
      <path d={`M${x + r * 0.87} ${y - r / 2}v${r}l${-r * 0.87} ${r / 2}v${-r}z`} fill="#fff" opacity=".45" />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className={`shrink-0 ${className}`}>
      <rect x="1" y="1" width="38" height="38" rx="11" fill="#2b62d9" />
      {cube(9.5, 27, 4, 0.7)}{cube(18, 23, 5.5, 0.85)}{cube(29, 17.5, 7.5, 1)}
    </svg>
  );
}
