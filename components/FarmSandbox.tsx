"use client";
import { useState } from "react";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, useWon } from "./mini";
/** Kế hoạch render: phút mỗi khung, số khung, số máy, hạn chót, lỗi giữa chừng. */
const W = 480, H = 300;
export default function FarmSandbox() {
  const [min, setMin] = useState(12), [sec, setSec] = useState(30), [mach, setMach] = useState(1), [test, setTest] = useState("no"), [fmt, setFmt] = useState("mp4"), fr = sec * 25, hrs = (fr * min) / 60 / mach, total = hrs * (test === "no" ? 1.6 : 1.1) + (test === "no" ? 0 : 0.5), dl = 40, cost = mach > 1 ? Math.round(((fr * min) / 60) * 45) : 0, [won, clear] = useWon([total <= dl, total <= dl && fmt === "exr" && test === "yes", total <= dl && mach === 1 && fmt === "exr" && test === "yes" && sec >= 30]);
  const f = (h: number) => (h >= 48 ? `${(h / 24).toFixed(1)} ngày` : `${h.toFixed(1)} giờ`);
  const draw = (g: CanvasRenderingContext2D) => {
    const x0 = 24, k = 430 / Math.max(dl * 1.3, Math.min(total, 220) * 1.04), X = (h: number) => x0 + Math.min(430, h * k); g.font = "13px system-ui, sans-serif"; const rows = Math.min(mach, 8), rh = Math.min(20, 110 / rows); for (let i = 0; i < rows; i++) { const y = 46 + i * (rh + 4); g.fillStyle = "#1c2230"; g.fillRect(x0, y, 430, rh); g.fillStyle = "#6ea0ff"; g.fillRect(x0, y, X(hrs) - x0, rh); g.fillStyle = test === "no" ? "#ff8f87" : "#5fd394"; g.fillRect(X(hrs), y, Math.max(2, X(total) - X(hrs)), rh); if (fmt === "mp4" && i === 0) { g.fillStyle = "#fff"; g.fillRect(X(hrs * 0.7), y - 3, 3, rh + 6); } }
    const yb = 52 + rows * (rh + 4); g.strokeStyle = "#ffc861"; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X(dl), 34); g.lineTo(X(dl), yb); g.stroke(); g.setLineDash([]); g.fillStyle = "#ffc861"; g.textAlign = "center"; g.fillText("Hạn 40 giờ", X(dl), 26); g.textAlign = "left"; g.fillStyle = "#c5cbd8"; const leg = [["#6ea0ff", "Render"], test === "no" ? ["#ff8f87", "Làm lại vì phát hiện lỗi muộn"] : ["#5fd394", "Render thử và dự phòng"]]; let lx = x0; for (const [c, t] of leg) { g.fillStyle = c; g.fillRect(lx, yb + 10, 12, 12); g.fillStyle = "#c5cbd8"; g.fillText(t, lx + 18, yb + 21); lx += 40 + g.measureText(t).width; } if (mach > 8) { g.textAlign = "right"; g.fillText(`và ${mach - 8} máy nữa`, 454, yb + 21); g.textAlign = "left"; }
    g.fillStyle = "#fff"; g.font = "600 20px system-ui, sans-serif"; g.fillText(`${fr} khung, xong sau ${f(total)}`, x0, 262); g.font = "13px system-ui, sans-serif"; g.fillStyle = "#c5cbd8"; g.fillText(cost ? `Thuê máy khoảng ${cost.toLocaleString("vi-VN")} nghìn đồng, giá giả định` : "Dùng máy của bạn", x0, 284);
  };
  return <Mini view={<Pad w={W} h={H} label="Biểu đồ thời gian render so với hạn" draw={draw} deps={[min, sec, mach, test, fmt]} />}
    side={<><Range id="fa-m" label="Thời gian một khung" value={min} min={1} max={30} unit=" phút" onChange={setMin} /><Range id="fa-s" label="Phim dài" value={sec} min={5} max={60} step={5} unit=" giây" onChange={setSec} /><Range id="fa-n" label="Số máy" value={mach} min={1} max={20} onChange={setMach} /><Seg label="Render thử trước" opts={[["no", "Không"], ["yes", "Có"]]} value={test} onChange={setTest} /><Seg label="Xuất ra" opts={[["mp4", "Một tệp phim"], ["exr", "Chuỗi ảnh"]]} value={fmt} onChange={setFmt} /></>}
    status={fmt === "mp4" ? "Vạch trắng là lúc máy treo. Tệp phim hỏng, phải làm lại từ khung 0. Chuỗi ảnh thì chỉ chạy tiếp." : test === "no" ? "Không thử trước nên thường phải render lại hơn nửa phim." : total > dl ? "Trễ hạn. Giảm phút mỗi khung trước, rồi mới nghĩ tới thêm máy." : mach === 1 ? "Kịp hạn mà không tốn tiền thuê máy." : "Kịp hạn."}
    tasks={[{ t: "Xong trước hạn 40 giờ", done: won[0] }, { t: "Kịp hạn với chuỗi ảnh và có render thử", done: won[1] }, { t: "Kịp hạn chỉ với một máy, phim từ 30 giây", done: won[2] }]}
    onReset={() => { setMin(12); setSec(30); setMach(1); setTest("no"); setFmt("mp4"); clear(); }} foot="25 khung mỗi giây. Giá thuê chỉ để so sánh." />;
}
