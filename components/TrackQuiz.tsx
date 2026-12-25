"use client";
import { useState } from "react";
import type { Track } from "@/lib/types";
/** Ba câu hỏi gợi ý lộ trình. Mỗi câu trả lời cộng điểm cho vài lộ trình. */
type W = Record<string, number>;
const Q: { q: string; o: [string, W][] }[] = [
  { q: "Bạn muốn làm ra thứ gì nhất?", o: [["Chữ, logo, hình khối chạy theo nhạc", { motion: 3 }], ["Ảnh sản phẩm đẹp như chụp thật", { product: 3, lookdev: 1 }], ["Căn phòng, ngôi nhà", { interior: 3 }], ["Chất liệu và ánh sáng thật tinh", { lookdev: 3, product: 1 }], ["Nhân vật biết cử động", { character: 3 }], ["Khói lửa, đổ vỡ, nước", { vfx: 3 }], ["Công cụ tự sinh hình theo luật", { procedural: 3 }]] },
  { q: "Lúc nào làm việc bạn thấy vui nhất?", o: [["Chỉnh nhịp tới khi chuyển động thật khớp", { motion: 2, character: 2 }], ["Chỉnh đèn và màu tới khi ưng", { lookdev: 2, product: 1, interior: 1 }], ["Dựng đúng từng kích thước", { interior: 2, product: 1 }], ["Tìm hiểu vì sao nó chạy được", { procedural: 2, vfx: 1 }]] },
  { q: "Hiện bạn đang có gì trong tay?", o: [["Chưa có gì, bắt đầu từ đầu", {}], ["Model có sẵn, chỉ thiếu render đẹp", { lookdev: 3, product: 1 }], ["Bản vẽ hoặc mặt bằng", { interior: 3 }], ["Cảnh quay thật cần ghép 3D", { vfx: 3 }], ["Nhân vật đã dựng hoặc đã vẽ", { character: 3 }], ["Bộ nhận diện, logo của khách", { motion: 2, product: 1 }]] },
];
export default function TrackQuiz({ tracks, onPick }: { tracks: Track[]; onPick: (id: string) => void }) {
  const [a, setA] = useState<number[]>([]), n = a.length;
  const score = (id: string) => a.reduce((s, x, i) => s + (Q[i].o[x][1][id] ?? 0), 0), rank = [...tracks].sort((x, y) => score(y.id) - score(x.id));
  return (
    <div className="rounded-lg border border-line bg-raised p-5">
      {n < Q.length ? <fieldset key={n}><legend className="font-semibold"><span className="mr-2 font-mono text-sm text-muted">{n + 1}/{Q.length}</span>{Q[n].q}</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">{Q[n].o.map(([o], i) => <button key={o} type="button" onClick={() => setA([...a, i])} className="min-h-11 rounded-md border border-line px-4 py-2 text-left text-sm hover:border-accent hover:bg-hover">{o}</button>)}</div>
        {n > 0 && <button type="button" onClick={() => setA(a.slice(0, -1))} className="mt-3 min-h-10 text-sm text-link underline">Quay lại câu trước</button>}</fieldset>
        : <div role="status"><p className="text-sm text-muted">Hợp với bạn nhất</p><p className="text-xl font-bold">{rank[0].title.vi}</p><p className="mt-1">{rank[0].goal}</p>
          <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => onPick(rank[0].id)} className="min-h-11 rounded-md bg-accent px-5 font-semibold text-on-accent">Chọn lộ trình này</button>{score(rank[1].id) > 0 && <button type="button" onClick={() => onPick(rank[1].id)} className="min-h-11 rounded-md border border-line px-4 text-sm hover:border-accent">Hoặc {rank[1].title.vi}</button>}<button type="button" onClick={() => setA([])} className="min-h-11 px-2 text-sm text-link underline">Trả lời lại</button></div></div>}
    </div>
  );
}
