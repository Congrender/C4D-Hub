"use client";
import { useState } from "react";
import { box, type Side } from "@/lib/iso";
import { Range, Seg } from "./sandbox-ui";
import { Mini, Pad, rnd, useWon } from "./mini";
/** Chọn mặt theo luật rồi Inset và Extrude: làm cửa sổ cho một tòa nhà. */
const W = 480, H = 400;
export default function FaceNodeSandbox() {
  const [sel, setSel] = useState("all"), [step, setStep] = useState(2), [ch, setCh] = useState(40), [side, setSide] = useState("no"), [ins, setIns] = useState(0), [ex, setEx] = useState(0), [fl, setFl] = useState(6);
  const picked = (s: Side, i: number, j: number) => { if (side === "yes" && s === "top") return false; const id = (s === "top" ? 0 : s === "left" ? 100 : 200) + j * 5 + i; if (sel === "all") return true; if (sel === "mod") return id % step === 0; const r = rnd(id * 31 + 7); r(); r(); return r() * 100 < ch; };
  const [won, clear] = useWon([side === "yes" && sel === "all" && ins >= 20 && ex < 0, side === "yes" && sel === "rand" && ins >= 10 && ex > 10 && ch >= 20 && ch <= 60]);
  let count = 0; for (const s of ["top", "left", "right"] as Side[]) for (let j = 0; j < (s === "top" ? 5 : fl); j++) for (let i = 0; i < 5; i++) if (picked(s, i, j)) count++;
  const draw = (g: CanvasRenderingContext2D) => box(g, [5, fl, 5], Math.min(30, 360 / (fl + 5.6)), 240, 22 + (fl + 0.3) * Math.min(30, 360 / (fl + 5.6)), (s, i, j) => { const p = picked(s, i, j); return p ? { h: ex / 100, inset: ins / 100, sel: !ex && !ins } : { h: 0, inset: 0 }; });
  return <Mini view={<Pad w={W} h={H} label="Tòa nhà hình hộp, các mặt được chọn có màu cam hoặc thụt vào" draw={draw} deps={[sel, step, ch, side, ins, ex, fl]} />}
    side={<><Seg label="Node chọn" opts={[["all", "Tất cả"], ["mod", "Modulo"], ["rand", "Random Selection"]]} value={sel} onChange={setSel} />{sel === "mod" && <Range id="fn-m" label="Cứ mấy mặt lấy một" value={step} min={2} max={6} onChange={setStep} />}{sel === "rand" && <Range id="fn-c" label="Chance" value={ch} min={0} max={100} step={5} unit="%" onChange={setCh} />}<Seg label="Select Facing, bỏ mặt trên" opts={[["no", "Chưa dùng"], ["yes", "Dùng"]]} value={side} onChange={setSide} /><Range id="fn-i" label="Inset" value={ins} min={0} max={60} step={5} unit="%" onChange={setIns} /><Range id="fn-e" label="Extrude" hint="âm là thụt vào" value={ex} min={-40} max={80} step={5} onChange={setEx} /><Range id="fn-f" label="Số tầng của khối gốc" value={fl} min={3} max={9} onChange={setFl} /></>}
    status={`Đang chọn ${count} mặt. ${side === "no" ? "Mái nhà cũng đang bị chọn." : "Đổi số tầng, luật chọn vẫn tự áp dụng cho tầng mới."}`}
    tasks={[{ t: "Mọi mặt đứng đều có cửa sổ thụt vào, mái phẳng", done: won[0] }, { t: "Ban công nhô ra ngẫu nhiên ở khoảng một phần ba số mặt", done: won[1] }]}
    onReset={() => { setSel("all"); setStep(2); setCh(40); setSide("no"); setIns(0); setEx(0); setFl(6); clear(); }} foot="Màu cam là mặt đang được chọn khi chưa sửa gì." />;
}
