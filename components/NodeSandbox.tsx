"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useShade } from "@/lib/shade";
import { useHydrated, useStore } from "@/lib/store";
import { PBR_LIB } from "./MaterialSandbox";
import { Foot, NoGL, Range, Tasks } from "./sandbox-ui";
/** Nối ba ảnh texture vào một vật liệu gạch. */
type Out = "col" | "rgh" | "hgt" | "bmp";
type In = "color" | "rough" | "bump" | "bin";
const FS = `uniform float cs,rs,bs,k1,k2,k3,ti;` + PBR_LIB + `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
vec4 br(vec2 u){u*=vec2(2.,4.)*ti;float row=floor(u.y);u.x+=mod(row,2.)*.5;vec2 c=floor(u),f=fract(u),e=min(f,1.-f)*vec2(.5,.25);float m=smoothstep(.012,.034,min(e.x,e.y)+.008*(ns(u*9.)-.5));return vec4(m,hash(c),ns(u*7.),ns(u*22.));}
vec3 tex(float i,vec2 u){vec4 b=br(u);
 vec3 a=mix(vec3(.72,.69,.64),mix(vec3(.62,.27,.18),vec3(.78,.42,.28),b.y)*(.8+.35*b.z),b.x);float r=mix(.92,.34+.22*b.z,b.x),h=b.x*(.8+.12*b.z+.08*b.w);
 vec3 c=i<1.5?a:i<2.5?vec3(r):vec3(h);float k=i<1.5?k1:i<2.5?k2:k3;return k>.5?pow(c,vec3(2.2)):c;}
void main(){vec2 q=(gl_FragCoord.xy-.5*R)/min(R.x,R.y)*2.25;float rn=fract(h1(vec3(gl_FragCoord.xy,7.13))+fr*.61803399),r2=dot(q,q);vec3 col=mix(vec3(.05,.056,.072),vec3(.115,.125,.15),smoothstep(-1.6,1.6,q.y));
 if(r2<1.){vec3 n=vec3(q,sqrt(1.-r2)),v=vec3(0.,0.,1.);vec2 u=vec2(atan(n.x,n.z)/PI+.5,asin(n.y)/PI+.5);
  if(bs>.5){float e=.0016;float h0=tex(bs,u).r,hx=tex(bs,u+vec2(e,0.)).r,hy=tex(bs,u+vec2(0.,e)).r;vec3 t=normalize(vec3(n.z,0.,-n.x)),b=cross(n,t);n=normalize(n-(t*(hx-h0)+b*(hy-h0))/e*.045*smoothstep(.05,.45,n.z));n=normalize(vec3(n.xy,max(n.z,.06)));}
  vec3 C=cs>.5?tex(cs,u):vec3(.5);float ro=rs>.5?clamp(tex(rs,u).r,.03,1.):.2;mat3 B=basis(n);vec3 d=vec3(0.);for(int i=0;i<16;i++){vec2 w=seq(float(i)+.5,rn);float s=sqrt(w.y);d+=env(B*vec3(s*cos(6.2831853*w.x),s*sin(6.2831853*w.x),sqrt(1.-w.y)));}d/=16.;vec3 F;vec3 s=spec(n,v,ro,vec3(.04),rn,F);col=s+d*C*(1.-F);}
 col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);}`;
const TEX: Record<"col" | "rgh" | "hgt", [string, string]> = { col: ["gach_color.jpg", "ảnh màu"], rgh: ["gach_roughness.png", "độ ráp"], hgt: ["gach_height.png", "độ cao"] };
const ID = { col: 1, rgh: 2, hgt: 3, bmp: 0 };
const W: Record<string, { mat: string; ports: [string, string, string]; node: string; raw: string; uv: string }> = {
  redshift: { mat: "Standard Material", ports: ["Base Color", "Reflection Roughness", "Bump Input"], node: "Texture Sampler", raw: "Raw", uv: "UV Context Projection" },
  octane: { mat: "Universal Material", ports: ["Albedo", "Roughness", "Bump"], node: "Image Texture", raw: "Non-Color Data", uv: "Transform" },
};
export default function NodeSandbox() {
  const h = useHydrated(), engine = useStore((s) => s.engine), oc = h && engine === "octane", X = W[oc ? "octane" : "redshift"];
  const [link, setLink] = useState<Partial<Record<In, Out>>>({}), [sel, setSel] = useState<Out | null>(null), [srgb, setSrgb] = useState({ col: true, rgh: true, hgt: true }), [ti, setTi] = useState(2), [msg, setMsg] = useState(""), [won, setWon] = useState([false, false]);
  const root = useRef<HTMLDivElement>(null), [wires, setWires] = useState<string[]>([]), [mouse, setMouse] = useState<string | null>(null);
  useEffect(() => { setLink({}); setSel(null); setMsg(""); }, [oc]);
  const src = (i: In): Out | undefined => (link[i] === "bmp" ? link.bin : link[i]), n = (i: In) => ID[src(i) ?? "bmp"];
  const { cv, fail } = useShade(FS, { cs: n("color"), rs: n("rough"), bs: n("bump"), k1: +srgb.col, k2: +srgb.rgh, k3: +srgb.hgt, ti }, 20);
  const has = (id: string) => !!root.current?.querySelector(`[data-port="${id}"]`);
  // Tỉ lệ phóng chữ trong Cài đặt: tọa độ chuột đã phóng, tọa độ vẽ dây thì chưa.
  const zoom = () => root.current!.getBoundingClientRect().width / root.current!.offsetWidth || 1;
  const port = (id: string) => { const a = root.current!.getBoundingClientRect(), b = root.current!.querySelector(`[data-port="${id}"]`)!.getBoundingClientRect(); const z = zoom(); return [(b.left + b.width / 2 - a.left) / z, (b.top + b.height / 2 - a.top) / z]; };
  const path = (a: number[], b: number[], up: boolean) => (up ? `M${a}C${a[0]},${a[1] - 26} ${b[0]},${b[1] + 26} ${b}` : `M${a}C${a[0] + 34},${a[1]} ${b[0] - 34},${b[1]} ${b}`);
  const redraw = useCallback(() => { if (root.current) setWires((Object.entries(link) as [In, Out][]).filter(([i, o]) => has("o-" + o) && has("i-" + i)).map(([i, o]) => path(port("o-" + o), port("i-" + i), o === "bmp"))); }, [link]);
  useLayoutEffect(redraw, [redraw, oc]);
  useEffect(() => { const ro = new ResizeObserver(redraw); ro.observe(root.current!); return () => ro.disconnect(); }, [redraw]);
  const join = (o: Out, i: In) => {
    setSel(null); setMouse(null);
    if (i === "bin" && o === "bmp") return setMsg("Một node không thể nối vào chính nó.");
    if (!oc && i === "bump" && o !== "bmp") return setMsg("Trong Redshift, ảnh độ cao phải đi qua node Bump Map trước. Node này đổi độ cao thành hướng nghiêng của bề mặt.");
    if (o === "bmp" && i !== "bump") return setMsg("Bump Map xuất ra hướng bề mặt, không phải màu hay độ ráp. Nối nó vào cổng Bump.");
    setMsg(""); setLink((l) => ({ ...l, [i]: o }));
  };
  const hitIn = (i: In) => { if (sel) join(sel, i); else if (link[i]) { setMsg(""); setLink((l) => { const c = { ...l }; delete c[i]; return c; }); } else setMsg("Chọn một cổng ra ở bên trái trước, rồi bấm cổng vào này."); };
  const right = src("color") === "col" && src("rough") === "rgh" && src("bump") === "hgt", space = srgb.col && !srgb.rgh && !srgb.hgt;
  useEffect(() => { setWon((o) => { const w = [o[0] || right, o[1] || (right && space)]; return w[0] === o[0] && w[1] === o[1] ? o : w; }); }, [right, space]);
  const c = src("color"), r = src("rough");
  const note = msg || (sel ? "Giờ bấm vào một cổng vào để nối dây." : !c && !r && !src("bump") ? "Bấm chấm tròn ở mép phải của một ảnh, rồi bấm cổng muốn nối. Kéo dây cũng được." : c && c !== "col" ? "Ảnh đen trắng đang làm màu nên viên gạch mất màu." : r === "col" ? "Ảnh màu đang điều khiển độ ráp. Vẫn chạy, nhưng chỗ bóng chỗ mờ sẽ sai." : r === "hgt" ? "Ảnh độ cao đang điều khiển độ ráp: mạch vữa thành bóng loáng." : r === "rgh" && srgb.rgh ? `Gạch bóng như tráng men. Ảnh độ ráp là số liệu, hãy đổi sang ${X.raw}.` : c === "col" && !srgb.col ? "Màu gạch nhạt và bạc. Ảnh màu phải để sRGB." : src("bump") && srgb.hgt ? `Độ cao bị bẻ cong nên chi tiết trên viên gạch yếu đi. Đổi sang ${X.raw}.` : right ? "Đủ ba ảnh, đúng cổng, đúng không gian màu. Đây là khung của gần như mọi vật liệu có texture." : "Tốt. Nối tiếp các ảnh còn lại.");
  const start = (o: Out) => (e: React.PointerEvent) => { e.preventDefault(); const y0 = [e.clientX, e.clientY], was = sel === o; setSel(o); setMsg(""); let moved = false;
    const mv = (v: PointerEvent) => { if (Math.hypot(v.clientX - y0[0], v.clientY - y0[1]) > 6) moved = true; if (moved && root.current) { const a = root.current.getBoundingClientRect(); setMouse(path(port("o-" + o), [(v.clientX - a.left) / zoom(), (v.clientY - a.top) / zoom()], o === "bmp")); } };
    const up = (v: PointerEvent) => { off(); setMouse(null); if (moved) { const p = document.elementFromPoint(v.clientX, v.clientY)?.closest("[data-in]"); if (p) join(o, p.getAttribute("data-in") as In); else setSel(null); } else if (was) setSel(null); };
    const off = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); }; addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up); };
  const dot = (o: Out, name: string, cls: string) => <button type="button" data-port={"o-" + o} aria-pressed={sel === o} aria-label={`Cổng ra của ${name}`} onPointerDown={start(o)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(sel === o ? null : o); } }} className={`absolute z-20 grid h-9 w-9 touch-none place-items-center ${cls}`}><span className={`h-4 w-4 rounded-full border-2 ${sel === o ? "border-white bg-[#6ea0ff]" : "border-[#0d1118] bg-[#ffc861]"}`} /></button>;
  const inp = (i: In, name: string) => <button key={i} type="button" data-in={i} aria-label={`Cổng ${name}${link[i] ? ", đã nối, bấm để gỡ" : ""}`} onClick={() => hitIn(i)} className="relative flex min-h-10 w-full items-center pl-4 text-left text-[13px] leading-4 hover:bg-white/5"><span data-port={"i-" + i} className={`absolute -left-2 h-4 w-4 rounded-full border-2 border-[#0d1118] ${link[i] ? "bg-[#ffc861]" : "bg-[#7f8aa3]"}`} />{name}</button>;
  const card = "relative rounded-md border border-[#3a4356] bg-[#1c222d] text-white", head = "rounded-t-[5px] px-3 py-1.5 text-[12px] font-semibold";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid bg-[#12151c] md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div ref={root} className="relative grid select-none grid-cols-2 content-start gap-x-10 p-3 [background:radial-gradient(#262d3a_1px,transparent_1px)_0_0/18px_18px] sm:gap-x-16 sm:p-5">
          <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full" aria-hidden>{wires.map((d, i) => <path key={i} d={d} fill="none" stroke="#ffc861" strokeWidth="2.5" />)}{mouse && <path d={mouse} fill="none" stroke="#6ea0ff" strokeWidth="2.5" strokeDasharray="5 4" />}</svg>
          <div className="space-y-3">{(Object.keys(TEX) as (keyof typeof TEX)[]).map((k) => <div key={k} className={card}><p className={`!m-0 bg-[#2f4a37] ${head}`}>{X.node}</p><div className="px-3 pb-2 pt-1.5"><p className="!m-0 break-all text-[13px] leading-4">{TEX[k][0]}</p><p className="!m-0 text-[12px] leading-5 text-white/60">{TEX[k][1]}</p>
            <button type="button" aria-label={`Color Space của ${TEX[k][0]}`} onClick={() => { setMsg(""); setSrgb((o) => ({ ...o, [k]: !o[k] })); }} className="mt-1 min-h-8 w-full rounded border border-white/20 px-2 text-left text-[12px] leading-4 hover:border-white/50">{srgb[k] ? "sRGB" : X.raw}</button></div>{dot(k, TEX[k][0], "-right-[18px] top-2")}</div>)}</div>
          <div className="flex flex-col gap-9"><div className={card}><p className={`!m-0 bg-[#5a3630] ${head}`}>{X.mat}</p><div className="py-1">{inp("color", X.ports[0])}{inp("rough", X.ports[1])}{inp("bump", X.ports[2])}</div></div>
            {!oc && <div className={card}><p className={`!m-0 bg-[#33425f] ${head}`}>Bump Map</p><div className="py-1">{inp("bin", "Input")}</div>{dot("bmp", "Bump Map", "-top-[18px] right-5")}</div>}</div>
        </div>
        <div className="relative min-h-[260px] border-t border-[#2b3140] md:border-l md:border-t-0"><canvas ref={cv} role="img" aria-label="Quả cầu gạch xem trước" className="absolute inset-0 h-full w-full" /><NoGL show={fail} /></div>
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <div className="p-4 pb-2"><Range id="nd-t" label={X.uv} hint="chỉnh chung cho cả ba ảnh" value={ti} min={1} max={4} step={0.5} unit=" lần" onChange={setTi} /></div>
      <Tasks title="Thử làm hai việc này" items={[{ t: "Nối ba ảnh vào đúng cổng", done: won[0] }, { t: "Đặt đúng không gian màu cho cả ba ảnh", done: won[1] }]} />
      <Foot onReset={() => { setLink({}); setSel(null); setMsg(""); setSrgb({ col: true, rgh: true, hgt: true }); setTi(2); }}>Bấm một cổng vào đã nối để gỡ dây. Mô phỏng khái niệm, không phải Node Editor thật.</Foot>
    </figure>
  );
}
