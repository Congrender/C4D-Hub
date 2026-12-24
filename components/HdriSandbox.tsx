"use client";
import { useEffect, useRef, useState } from "react";
import { useShade } from "@/lib/shade";
import { useHydrated, useStore } from "@/lib/store";
import { Foot, NoGL, Range, Seg, Tasks } from "./sandbox-ui";
/** Chiếu sáng bằng ảnh môi trường. Mỗi mẫu là một bầu trời dựng bằng công thức, có tối đa hai nguồn sáng. */
type V = [number, number, number];
type Sky = { n: string; z: V; h: V; g: V; a: [V, number, number, number]; b: [V, number, number, number]; note: string };
const PRE: Record<string, Sky> = {
  sun: { n: "Nắng gắt", z: [0.1, 0.19, 0.42], h: [0.42, 0.52, 0.66], g: [0.16, 0.14, 0.12], a: [[3.1, 2.8, 2.3], -50, 42, 1.5], b: [[0, 0, 0], 0, 0, 5], note: "Một chấm rất nhỏ và rất sáng cho bóng sắc nét. Phần bóng ngả xanh vì chỉ còn bầu trời chiếu vào." },
  cloud: { n: "Trời mây", z: [0.85, 0.88, 0.94], h: [0.62, 0.65, 0.7], g: [0.18, 0.18, 0.17], a: [[0.25, 0.25, 0.25], -40, 60, 40], b: [[0, 0, 0], 0, 0, 5], note: "Cả bầu trời là đèn, nên gần như không có bóng. Đẹp cho ảnh kiểm tra vật liệu, nhưng dễ bệt." },
  studio: { n: "Studio", z: [0.035, 0.037, 0.045], h: [0.06, 0.062, 0.07], g: [0.03, 0.03, 0.03], a: [[2, 1.95, 1.85], -55, 40, 17], b: [[0.55, 0.72, 1], 115, 20, 12], note: "Hai hộp đèn: một chính, một viền màu lạnh. Nhìn hai vệt sáng trên quả cầu gương." },
  dusk: { n: "Hoàng hôn", z: [0.05, 0.07, 0.17], h: [0.55, 0.26, 0.14], g: [0.05, 0.045, 0.05], a: [[2.6, 1.15, 0.38], -70, 9, 4], b: [[0, 0, 0], 0, 0, 5], note: "Nguồn sáng thấp nên bóng rất dài, màu cam đối với nền xanh tím." },
};
const FS = `uniform vec3 Z,H,Gd,La,Lb,Pa,Pb;uniform float ev,rt,bg;
const float PI=3.14159265;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 dirOf(vec3 P){float a=radians(P.x+rt),e=radians(P.y);return vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e));}
float sol(float r){return 2.*PI*(1.-cos(radians(r)));}
vec3 lamp(vec3 d,vec3 L,vec3 P){float c=dot(d,dirOf(P)),r=cos(radians(P.z)),s=(1.-r)*.12;return L/sol(P.z)*smoothstep(r-s,r+s,c);}
vec3 sky(vec3 d){vec3 c=d.y>0.?mix(H,Z,pow(d.y,.55)):mix(H,Gd,smoothstep(0.,-.12,d.y));return c;}
vec3 env(vec3 d){return sky(d)+lamp(d,La,Pa)+(Lb.r>0.?lamp(d,Lb,Pb):vec3(0.));}
const vec3 S1=vec3(-.62,.5,0.),S2=vec3(.55,.42,.35),BC=vec3(.75,.55,-.75);
float sph(vec3 o,vec3 d,vec3 c,float r){vec3 q=o-c;float b=dot(q,d),h=b*b-dot(q,q)+r*r;if(h<0.)return 1e9;float t=-b-sqrt(h);return t>1e-3?t:1e9;}
float box(vec3 o,vec3 d,out vec3 n){vec3 m=1./d,k=m*(o-BC),s=abs(m)*vec3(.3,.55,.3),a=-k-s,b=-k+s;float t=max(max(a.x,a.y),a.z),u=min(min(b.x,b.y),b.z);n=-sign(d)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);return t<u&&t>1e-3?t:1e9;}
float occ(vec3 o,vec3 d){vec3 n;return min(min(sph(o,d,S1,.5),sph(o,d,S2,.42)),box(o,d,n))>1e8?1.:0.;}
mat3 B(vec3 n){vec3 a=abs(n.y)<.99?vec3(0.,1.,0.):vec3(1.,0.,0.);vec3 t=normalize(cross(a,n));return mat3(t,cross(n,t),n);}
vec3 lit(vec3 p,vec3 n,float sd){vec3 e=vec3(0.);
 for(int i=0;i<4;i++){float f=float(i);vec2 u=vec2(h1(vec3(gl_FragCoord.xy,fr*2.3+f+sd)),(f+h1(vec3(gl_FragCoord.yx,fr*4.1+f+sd)))/4.);float s=sqrt(u.y);vec3 d=B(n)*vec3(s*cos(6.2832*u.x),s*sin(6.2832*u.x),sqrt(1.-u.y));e+=sky(d)*(d.y<0.?1.:occ(p,d))*.25;}
 for(int k=0;k<2;k++){vec3 L=k==0?La:Lb,P=k==0?Pa:Pb;if(L.r<=0.)continue;mat3 b=B(dirOf(P));float cr=cos(radians(P.z));
  for(int i=0;i<4;i++){float f=float(i)+float(k)*7.;vec2 u=vec2(h1(vec3(gl_FragCoord.xy,fr*3.1+f+sd+50.)),h1(vec3(gl_FragCoord.yx,fr*5.7+f+sd+90.)));float c=mix(1.,cr,u.y),s=sqrt(1.-c*c);vec3 d=b*vec3(s*cos(6.2832*u.x),s*sin(6.2832*u.x),c);float nl=dot(n,d);if(nl>0.&&d.y>0.)e+=L*nl*occ(p,d)/PI*.25;}}
 return e;}
vec3 shade(vec3 o,vec3 d,float dep){vec3 n=vec3(0.),al=vec3(.5),bn;float t=1e9,mir=0.,s=sph(o,d,S1,.5);if(s<t){t=s;n=normalize(o+d*s-S1);mir=1.;}s=sph(o,d,S2,.42);if(s<t){t=s;n=normalize(o+d*s-S2);al=vec3(.62,.6,.57);mir=0.;}s=box(o,d,bn);if(s<t){t=s;n=bn;al=vec3(.62,.2,.13);mir=0.;}
 float fl=0.;if(d.y<0.){s=-o.y/d.y;if(s<t){t=s;n=vec3(0.,1.,0.);al=vec3(.42);mir=0.;fl=1.;}}
 if(t>1e8)return dep<.5&&bg<.5?vec3(.02):env(d);vec3 p=o+d*t+n*2e-3;if(mir>.5)return vec3(-1.);vec3 c=al*lit(p,n,dep*13.);
 if(fl>.5){float k=smoothstep(3.,9.,length(p.xz));c=mix(c,dep<.5&&bg<.5?vec3(.02):env(normalize(vec3(d.x,.001,d.z))),k);}return c;}
void main(){float r1=h1(vec3(gl_FragCoord.xy,fr*3.7)),r2=h1(vec3(gl_FragCoord.yx+9.,fr*5.3));vec2 q=(gl_FragCoord.xy+vec2(r1,r2)-.5*R)/R.y;q*=max(1.,1.4*R.y/R.x);
 vec3 o=vec3(0.,1.25,5.2),f=normalize(vec3(.05,.62,0.)-o),x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f),d=normalize(f*2.3+q.x*x+q.y*y);
 vec3 c=shade(o,d,0.);if(c.x<0.){float t=sph(o,d,S1,.5);vec3 p=o+d*t,n=normalize(p-S1),r=reflect(d,n);c=shade(p+n*2e-3,r,1.)*.92;}
 c*=ev;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
export default function HdriSandbox() {
  const [k, setK] = useState("sun"), [rt, setRt] = useState(0), [ev, setEv] = useState(0), [bg, setBg] = useState("1"), [won, setWon] = useState([false, false]), map = useRef<HTMLCanvasElement>(null), grab = useRef<[number, number] | null>(null), s = PRE[k];
  const { cv, fail } = useShade(FS, { Z: s.z, H: s.h, Gd: s.g, La: s.a[0], Lb: s.b[0], Pa: s.a.slice(1) as number[], Pb: s.b.slice(1) as number[], ev: 2 ** ev, rt, bg: +bg }, 28);
  const h = useHydrated(), engine = useStore((x) => x.engine), oc = h && engine === "octane";
  useEffect(() => { // Ảnh môi trường trải phẳng: ngang là hướng, dọc là độ cao
    const c = map.current!, g = c.getContext("2d")!, w = c.width, H = c.height, im = g.createImageData(w, H), rad = Math.PI / 180;
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const e = (0.5 - (y + 0.5) / H) * Math.PI, sy = Math.sin(e), i = (y * w + x) * 4, az = ((x + 0.5) / w - 0.5) * 360; const base = sy > 0 ? s.h.map((v, j) => v + (s.z[j] - v) * sy ** 0.55) : s.h.map((v, j) => v + (s.g[j] - v) * Math.min(1, -sy / 0.12));
      for (const [L, a, el, r] of [s.a, s.b]) if (L[0]) { const cs = Math.sin(el * rad) * sy + Math.cos(el * rad) * Math.cos(e) * Math.cos((az - a) * rad); if (cs > Math.cos(Math.max(r, 2.5) * rad)) L.forEach((v, j) => (base[j] += v / (2 * Math.PI * (1 - Math.cos(r * rad))))); }
      base.forEach((v, j) => { const t = (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14); im.data[i + j] = 255 * Math.min(1, t) ** (1 / 2.2); }); im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0);
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  const az = wrap(s.a[1] + rt), back = Math.abs(az) > 145;
  useEffect(() => { setWon((o) => { const n = [o[0] || (back && k !== "cloud"), o[1] || bg === "0"]; return n[0] === o[0] && n[1] === o[1] ? o : n; }); }, [back, bg, k]);
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative h-[270px] bg-[#0f1218] sm:h-[370px]"><canvas ref={cv} role="img" aria-label={`Quả cầu gương, quả cầu mờ và khối hộp dưới ${s.n}`} className="absolute inset-0 h-full w-full" /><NoGL show={fail} /></div>
      <div className="relative cursor-ew-resize touch-pan-y select-none border-y border-line" onPointerDown={(e) => { grab.current = [e.clientX, rt]; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (grab.current) setRt(Math.round(wrap(grab.current[1] + ((e.clientX - grab.current[0]) / e.currentTarget.getBoundingClientRect().width) * 360))); }} onPointerUp={() => (grab.current = null)} onPointerCancel={() => (grab.current = null)}>
        <div className="relative h-[84px] overflow-hidden sm:h-[104px]">{[-1, 0, 1].map((i) => <CopyOf key={i} src={map} dep={k} left={(rt / 360 + i) * 100} />)}</div><canvas ref={map} width={360} height={150} className="hidden" />
        <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/60" /><span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 rounded bg-black/60 px-1.5 text-[11px] text-white">phía sau máy ảnh</span>
      </div>
      <p className="!m-0 px-4 pt-3 text-[13px] text-muted">Dải ảnh trên là HDRI trải phẳng. Kéo ngang để xoay.</p>
      <div className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2">
        <Seg label="Ảnh HDRI" opts={Object.entries(PRE).map(([i, x]) => [i, x.n] as const)} value={k} onChange={setK} /><Seg label={oc ? "Hiện nền (Visible Environment)" : "Hiện nền (Contribution › Camera)"} opts={[["1", "Có"], ["0", "Không"]]} value={bg} onChange={setBg} />
        <Range id="hd-r" label={oc ? "Rot.X" : "Xoay quanh trục đứng"} hint={oc ? "xoay ngang" : ""} value={rt} min={-180} max={180} unit="°" onChange={setRt} /><Range id="hd-e" label={oc ? "Power" : "Exposure"} hint="độ mạnh, tính theo nấc" value={ev} min={-3} max={3} step={0.5} unit=" EV" onChange={setEv} />
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{back && k !== "cloud" ? "Nguồn sáng ở sau lưng vật: bóng đổ về phía bạn và viền vật sáng lên. Kiểu ngược sáng này tạo chiều sâu tốt." : s.note}</p>
      <Tasks title="Thử làm hai việc này" items={[{ t: "Xoay để nguồn sáng nằm sau lưng vật", done: won[0] }, { t: "Ẩn nền mà vẫn giữ ánh sáng và phản chiếu", done: won[1] }]} />
      <Foot onReset={() => { setK("sun"); setRt(0); setEv(0); setBg("1"); }}>Bầu trời dựng bằng công thức, không phải ảnh HDRI thật và không phải ảnh render của Redshift hay Octane.</Foot>
    </figure>
  );
}
function CopyOf({ src, dep, left }: { src: React.RefObject<HTMLCanvasElement | null>; dep: string; left: number }) {
  const c = useRef<HTMLCanvasElement>(null); useEffect(() => { const id = requestAnimationFrame(() => src.current && c.current?.getContext("2d")!.drawImage(src.current, 0, 0)); return () => cancelAnimationFrame(id); }, [dep, src]);
  return <canvas ref={c} width={360} height={150} aria-hidden className="absolute top-0 h-full w-[100.4%]" style={{ left: `${left}%` }} />;
}
