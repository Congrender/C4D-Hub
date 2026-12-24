"use client";
import { useEffect, useState } from "react";
import { Foot, Seg, Tasks } from "./sandbox-ui";
/** Ước lượng bộ nhớ card đồ họa của một cảnh. Ảnh: cạnh × cạnh × số byte × 4/3 (kèm bản thu nhỏ). Lưới: 100 byte mỗi tam giác. */
const START = { near: "4", far: "4", gray: "rgb", tree: "copy", app: "open", card: "8" };
const tex = (k: number, bytes: number) => ((k * 1024) ** 2 * bytes * 4) / 3 / 2 ** 30, NEAR = 8, FAR = 16, TREES = 120, TREE = (250000 * 100) / 2 ** 30;
const COL = ["#7f8aa3", "#ff8a5c", "#6ea0ff", "#43c6ac", "#ffc861"];
const gb = (x: number) => x.toFixed(x < 0.1 ? 2 : 1).replace(".", ",") + " GB";
export default function VramSandbox() {
  const [p, setP] = useState(START), [won, setWon] = useState([false, false]), set = (x: Partial<typeof START>) => setP((o) => ({ ...o, ...x }));
  const b = p.gray === "rgb" ? 4 : 1, set3 = (k: number) => tex(k, 4) + 2 * tex(k, b);
  const parts: [string, number][] = [["Hệ thống và bộ đệm render", 2], ["Chương trình khác", p.app === "open" ? 1.2 : 0.2], ["Texture vật gần", NEAR * set3(+p.near)], ["Texture vật xa", FAR * set3(+p.far)], ["Lưới của cây", p.tree === "copy" ? TREES * TREE : TREE]];
  const sum = parts.reduce((s, x) => s + x[1], 0), card = +p.card, max = Math.max(card, sum), over = sum > card;
  const fit = card === 8 && !over, roomy = card === 8 && sum <= 6 && +p.near >= 4;
  useEffect(() => { setWon((o) => (o[0] || fit) === o[0] && (o[1] || roomy) === o[1] ? o : [o[0] || fit, o[1] || roomy]); }, [fit, roomy]);
  const top = parts.slice(1).reduce((x, y) => (y[1] > x[1] ? y : x));
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="p-4 pb-3">
        <div className="flex flex-wrap items-end justify-between gap-3"><p className="!m-0"><span className="text-sm text-muted">Cảnh này cần khoảng</span><br /><b className={`font-mono text-2xl ${over ? "text-[#d64545] dark:text-[#ff8a80]" : ""}`}>{gb(sum)}</b> <span className="text-sm">trên card {p.card} GB</span></p><Seg label="Card đồ họa" opts={[["8", "8 GB"], ["12", "12 GB"], ["24", "24 GB"]]} value={p.card} onChange={(v) => set({ card: v })} /></div>
        <div className="relative mt-4 h-10" role="img" aria-label={parts.map(([n, v]) => `${n} ${gb(v)}`).join(", ")}><div className="flex h-full gap-px overflow-hidden rounded-md bg-hover">{parts.map(([n, v], i) => <span key={n} title={`${n}: ${gb(v)}`} style={{ width: `${(v / max) * 100}%`, background: COL[i] }} className="h-full transition-[width] duration-300" />)}</div><span className="absolute -inset-y-1.5 w-0.5 bg-ink" style={{ left: `calc(${(card / max) * 100}% - 2px)` }} aria-hidden /></div>
        <ul className="!m-0 !mt-3 grid !list-none gap-x-6 !p-0 sm:grid-cols-2">{parts.map(([n, v], i) => <li key={n} className="!m-0 flex items-center gap-2 !p-0 py-0.5 text-sm"><span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: COL[i] }} /><span className="flex-1">{n}</span><span className="font-mono text-[13px]">{gb(v)}</span></li>)}</ul>
      </div>
      <div className="grid gap-x-8 gap-y-4 border-t border-line p-4 sm:grid-cols-2">
        <Seg label="120 cây, mỗi cây 250.000 tam giác" opts={[["copy", "Bản sao đầy đủ"], ["inst", "Render Instance"]]} value={p.tree} onChange={(tree) => set({ tree })} />
        <Seg label="48 ảnh đen trắng (roughness, bump)" opts={[["rgb", "Nạp như ảnh màu"], ["gray", "Nạp một kênh"]]} value={p.gray} onChange={(gray) => set({ gray })} />
        <Seg label="Ảnh của 8 vật ở gần máy" opts={[["8", "8K"], ["4", "4K"], ["2", "2K"]]} value={p.near} onChange={(near) => set({ near })} />
        <Seg label="Ảnh của 16 vật ở xa" opts={[["8", "8K"], ["4", "4K"], ["1", "1K"]]} value={p.far} onChange={(far) => set({ far })} />
        <Seg label="Trình duyệt và phần mềm 3D khác" opts={[["open", "Đang mở"], ["shut", "Đã tắt"]]} value={p.app} onChange={(app) => set({ app })} />
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{over ? `Vượt ${gb(sum - card)}. Renderer sẽ phải mượn RAM của máy nên chậm hẳn, hoặc dừng render. Phần lớn nhất bạn có thể cắt là ${top[0].toLowerCase()}.` : sum > card * 0.85 ? "Vừa đủ. Hơi sát, vì render ảnh to hơn hoặc thêm displacement là tràn." : `Còn trống ${gb(card - sum)}. Cảnh này render thoải mái.`}</p>
      <Tasks title="Thử làm hai việc này" items={[{ t: "Đưa cảnh vừa card 8 GB", done: won[0] }, { t: "Để dư từ 2 GB mà ảnh vật gần vẫn từ 4K trở lên", done: won[1] }]} />
      <Foot onReset={() => setP(START)}>Con số ước lượng để so sánh. Renderer có nén ảnh và chỉ nạp phần cần dùng, nên thực tế thường thấp hơn.</Foot>
    </figure>
  );
}
