"use client";
import { useState } from "react";
import { Check, Minus, X } from "lucide-react";
import { Seg } from "./sandbox-ui";
import { Mini, Pad, useWon } from "./mini";
/** Chọn định dạng theo thứ cần chuyển, và lỗi sai đơn vị khi nhập. */
type M = "y" | "p" | "n"; const F = ["FBX", "Alembic", "USD"] as const;
const ROWS: [string, string, [M, M, M], string][] = [
  ["geo", "Khối tĩnh", ["y", "y", "y"], ""], ["mat", "Vật liệu cơ bản", ["p", "n", "p"], "Màu và texture chính đi được, node phức tạp thì phải dựng lại."], ["rig", "Xương và skin", ["y", "n", "y"], "Alembic chỉ giữ kết quả chuyển động của từng điểm, không giữ xương."],
  ["sim", "Vải, chất lỏng đã mô phỏng", ["n", "y", "p"], "Lưới đổi hình từng khung cần định dạng ghi lại mọi điểm."], ["par", "Hạt", ["n", "y", "p"], "Xuất ra dạng điểm, bên kia tự gắn hình vào."], ["cam", "Máy ảnh có key", ["y", "y", "y"], ""]];
const U: Record<string, number> = { cm: 1, m: 100, inch: 2.54 };
export default function ExportSandbox() {
  const [pick, setPick] = useState<string[]>(["geo"]), [out, setOut] = useState("cm"), [inn, setIn] = useState("m");
  const score = F.map((_, i) => ROWS.filter((r) => pick.includes(r[0])).reduce((s, r) => s + { y: 2, p: 1, n: -4 }[r[2][i]], 0)), max = Math.max(...score), best = pick.length ? F.filter((_, i) => score[i] === max && max > 0) : [], k = U[inn] / U[out], cm = 100 * k;
  const [won, clear] = useWon([pick.includes("sim") && best.length === 1 && best[0] === "Alembic", Math.abs(k - 1) < 0.01]);
  const draw = (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#1a2030"; g.fillRect(0, 250, 480, 70); const s = Math.min(1, 205 / Math.max(170, cm)), px = 95, H = 170 * s;
    g.fillStyle = "#8d97ad"; g.beginPath(); g.arc(px, 250 - H + 11 * s, 11 * s, 0, 7); g.fill(); g.beginPath(); g.roundRect(px - 16 * s, 250 - H + 25 * s, 32 * s, 68 * s, 10 * s); g.fill(); g.fillRect(px - 13 * s, 250 - H + 90 * s, 11 * s, 80 * s); g.fillRect(px + 2 * s, 250 - H + 90 * s, 11 * s, 80 * s);
    const w = Math.max(1.5, cm * s); g.fillStyle = "#ffc861"; g.fillRect(200, 250 - w, Math.min(w, 260), w); g.fillStyle = "#c5cbd8"; g.font = "14px system-ui, sans-serif"; g.fillText("Người 1,7 m", 55, 275); g.fillText(`Khối nhập vào: ${cm >= 100 ? `${+(cm / 100).toFixed(2)} m` : `${+cm.toFixed(1)} cm`}`.replace(".", ","), 200, 275); g.fillText("Khối gốc trong Cinema 4D: 1 m", 14, 24);
  };
  const Ico = { y: <Check size={18} className="text-success" aria-label="Được" />, p: <Minus size={18} className="text-warning" aria-label="Một phần" />, n: <X size={18} className="text-danger" aria-label="Không" /> };
  return <>
    <Mini view={<Pad w={480} h={320} label="Khối nhập vào so với một người" draw={draw} deps={[out, inn]} />} side={<><Seg label="Đơn vị ghi trong tệp khi xuất" opts={[["cm", "cm"], ["m", "m"], ["inch", "inch"]]} value={out} onChange={setOut} /><Seg label="Phần mềm kia đọc là" opts={[["cm", "cm"], ["m", "m"], ["inch", "inch"]]} value={inn} onChange={setIn} />
      <div><p className="!m-0 text-sm font-semibold">Cần chuyển những gì?</p><div className="mt-1 grid gap-1">{ROWS.map((r) => <label key={r[0]} className="flex min-h-8 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={pick.includes(r[0])} onChange={(e) => setPick((p) => (e.target.checked ? [...p, r[0]] : p.filter((x) => x !== r[0])))} className="h-4 w-4 accent-[var(--accent)]" />{r[1]}</label>)}</div></div></>}
      status={<>{Math.abs(k - 1) < 0.01 ? "Đúng cỡ." : `Sai đơn vị: vật ${k > 1 ? "to" : "nhỏ"} hơn ${+(k > 1 ? k : 1 / k).toFixed(1)} lần.`.replace(".", ",").replace(/,$/, ".")} {best.length ? <>Nên dùng <b>{best.join(" hoặc ")}</b>.</> : "Không định dạng nào giữ đủ. Hãy tách ra nhiều tệp."}</>}
      tasks={[{ t: "Chọn đúng thứ cần chuyển cho một tấm vải đã mô phỏng", done: won[0] }, { t: "Cho khối nhập vào đúng 1 m", done: won[1] }]} onReset={() => { setPick(["geo"]); setOut("cm"); setIn("m"); clear(); }} foot="Bảng dưới là tóm tắt chung. Khả năng thật còn tùy phần mềm nhận." />
    {pick.length > 0 && <div className="overflow-x-auto"><table><thead><tr><th>Cần chuyển</th>{F.map((f) => <th key={f}>{f}</th>)}<th>Ghi chú</th></tr></thead><tbody>{ROWS.filter((r) => pick.includes(r[0])).map((r) => <tr key={r[0]}><td>{r[1]}</td>{r[2].map((m, i) => <td key={i}>{Ico[m]}</td>)}<td>{r[3]}</td></tr>)}</tbody></table></div>}
  </>;
}
