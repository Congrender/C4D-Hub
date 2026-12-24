"use client";
import { useEffect, useRef, useState } from "react";
import { useShade } from "@/lib/shade";
import { useHydrated, useStore } from "@/lib/store";
import { Foot, NoGL, Range, Seg, Tasks } from "./sandbox-ui";
/** Path tracer trên GPU: một phòng có hai cửa sổ, chỉ có trời chiếu vào. Nửa trái không có portal, nửa phải có. */
const TONE = "c*=1.25;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));";
const FS = `uniform float cut,np,face;
float sd;float rnd(){sd+=1.;vec3 p=fract(vec3(gl_FragCoord.xy,fr*17.13+sd*7.77)*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
const vec2 Y=vec2(.75,2.15);vec2 win(float i){return i<.5?vec2(-1.95,-.75):vec2(.05,1.25);}
float inWin(vec3 p){if(p.y<Y.x||p.y>Y.y)return -1.;for(int i=0;i<2;i++){vec2 w=win(float(i));if(p.z>w.x&&p.z<w.y)return float(i);}return -1.;}
vec3 sky(vec3 d){return mix(vec3(3.6,3.9,4.2),vec3(2.1,2.9,4.6),clamp(d.y*1.4,0.,1.))*(d.y<0.?.32:1.);}
float bx(vec3 o,vec3 d,vec3 c,vec3 b,out vec3 n){vec3 m=1./d,k=m*(o-c),s=abs(m)*b,a=-k-s,e=-k+s;float t=max(max(a.x,a.y),a.z),u=min(min(e.x,e.y),e.z);n=-sign(d)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);return t<u&&t>1e-3?t:1e9;}
float sp(vec3 o,vec3 d,vec3 c,float r){vec3 q=o-c;float b=dot(q,d),h=b*b-dot(q,q)+r*r;if(h<0.)return 1e9;float t=-b-sqrt(h);return t>1e-3?t:1e9;}
float things(vec3 o,vec3 d,out vec3 n,out vec3 al){float t=1e9,s;vec3 m;
 s=bx(o,d,vec3(.75,.32,-1.75),vec3(.95,.32,.42),m);if(s<t){t=s;n=m;al=vec3(.23,.36,.42);}
 s=bx(o,d,vec3(.75,.78,-2.08),vec3(.95,.3,.12),m);if(s<t){t=s;n=m;al=vec3(.23,.36,.42);}
 s=bx(o,d,vec3(.35,.4,-.35),vec3(.55,.035,.34),m);if(s<t){t=s;n=m;al=vec3(.5,.31,.17);}
 s=bx(o,d,vec3(.35,.2,-.35),vec3(.32,.17,.2),m);if(s<t){t=s;n=m;al=vec3(.4,.24,.13);}
 s=sp(o,d,vec3(.5,.6,-.35),.165);if(s<t){t=s;n=normalize(o+d*s-vec3(.5,.6,-.35));al=vec3(.72,.7,.66);}
 return t;}
float room(vec3 o,vec3 d,out vec3 n,out vec3 al,out float w){w=-1.;float t=things(o,d,n,al),s;
 if(d.y<0.){s=-o.y/d.y;if(s<t){t=s;n=vec3(0.,1.,0.);al=vec3(.46,.35,.25);}}else{s=(2.6-o.y)/d.y;if(s<t){t=s;n=vec3(0.,-1.,0.);al=vec3(.8);}}
 if(d.z<0.){s=(-2.4-o.z)/d.z;if(s<t){t=s;n=vec3(0.,0.,1.);al=vec3(.76,.72,.65);}}else{s=(3.2-o.z)/d.z;if(s<t){t=s;n=vec3(0.,0.,-1.);al=vec3(.76);}}
 if(d.x>0.){s=(2.1-o.x)/d.x;if(s<t){t=s;n=vec3(-1.,0.,0.);al=vec3(.76,.72,.65);}}else{s=(-2.1-o.x)/d.x;if(s<t){t=s;n=vec3(1.,0.,0.);al=vec3(.76,.72,.65);w=inWin(o+d*s);}}
 return t;}
mat3 B(vec3 n){vec3 a=abs(n.y)<.99?vec3(0.,1.,0.):vec3(1.,0.,0.),t=normalize(cross(a,n));return mat3(t,cross(n,t),n);}
void main(){sd=0.;vec2 q=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5*R)/R.y;q*=max(1.,1.35*R.y/R.x);
 vec3 o=vec3(1.75,1.45,2.95),f=normalize(vec3(-.42,1.02,-1.)-o),x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f),d=normalize(f*1.02+q.x*x+q.y*y);
 float P=gl_FragCoord.x/R.x<cut?0.:np;vec3 c=vec3(0.),T=vec3(1.),n,al,m,z;float w;
 for(int b=0;b<5;b++){float t=room(o,d,n,al,w);
  if(w>-.5){bool has=w<P-.5;if(b==0)c+=T*min(sky(d),vec3(3.));else if(!has)c+=T*sky(d);break;}
  o+=d*t+n*2e-3;T*=al;
  if(P>.5&&face>.5){float i=floor(rnd()*P);vec2 v=win(i);vec3 L=vec3(-2.1,mix(Y.x,Y.y,rnd()),mix(v.x,v.y,rnd()))-o;float r2=dot(L,L),l=sqrt(r2);L/=l;float cs=dot(n,L),cl=-L.x;if(cs>0.&&cl>0.&&things(o,L,m,z)>l)c+=T*sky(L)*cs*cl/r2*(v.y-v.x)*(Y.y-Y.x)*P/3.14159;}
  float u=rnd(),s=sqrt(u),h=6.28318*rnd();d=normalize(B(n)*vec3(s*cos(h),s*sin(h),sqrt(1.-u)));
 }
 gl_FragColor=vec4(POST(c),1.);}`;
export default function PortalSandbox() {
  const [cut, setCut] = useState(50), [np, setNp] = useState("1"), [face, setFace] = useState("0"), [spp, setSpp] = useState("16"), [won, setWon] = useState([false, false]), drag = useRef(false);
  const { cv, fail } = useShade(FS, { cut: cut / 100, np: +np, face: +face }, +spp, TONE), h = useHydrated(), engine = useStore((s) => s.engine), oc = h && engine === "octane";
  const good = np === "2" && face === "1";
  useEffect(() => setWon((o) => { const n = [o[0] || good, o[1] || (good && spp === "4")]; return n[0] === o[0] && n[1] === o[1] ? o : n; }), [good, spp]);
  const move = (e: React.PointerEvent<HTMLElement>) => { const b = e.currentTarget.getBoundingClientRect(); setCut(Math.round(Math.max(0, Math.min(100, ((e.clientX - b.left) / b.width) * 100)))); };
  const msg = face === "0" ? `Portal quay mặt ra ngoài, nên cửa sổ có portal không chiếu vào phòng nữa. ${oc ? "Ở Octane, xoay normal của tấm portal vào trong." : "Ở Redshift, trục Z của đèn phải chỉ vào trong phòng."}` : np === "1" ? "Mới che một cửa sổ. Ánh sáng từ cửa còn lại vẫn phải tìm đường ngẫu nhiên, nên vẫn nhiều hạt." : "Đúng cách: cùng số mẫu, nửa phải mịn hơn hẳn. Máy nhắm thẳng vào cửa sổ thay vì bắn tia cầu may.";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative h-[280px] cursor-ew-resize touch-pan-y select-none bg-[#101216] sm:h-[400px]" onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => drag.current && move(e)} onPointerUp={() => (drag.current = false)} onPointerCancel={() => (drag.current = false)}>
        <canvas ref={cv} role="img" aria-label="Căn phòng hai cửa sổ, nửa trái không có portal, nửa phải có portal" className="absolute inset-0 h-full w-full" /><NoGL show={fail} />
        <span className="pointer-events-none absolute inset-y-0 w-0.5 bg-white" style={{ left: `${cut}%` }} />
        {cut > 18 && <span className="pointer-events-none absolute left-2 top-2 rounded bg-black/65 px-2 py-0.5 text-[12px] text-white">Không portal</span>}{cut < 82 && <span className="pointer-events-none absolute right-2 top-2 rounded bg-black/65 px-2 py-0.5 text-[12px] text-white">Có portal</span>}
      </div>
      <div className="grid gap-x-8 gap-y-4 border-t border-line p-4 sm:grid-cols-2">
        <Range id="po-c" label="Vạch so sánh" hint="kéo ngay trên ảnh cũng được" value={cut} min={0} max={100} unit="%" onChange={setCut} /><Seg label="Số mẫu mỗi pixel, cho cả hai nửa" opts={[["4", "4"], ["16", "16"], ["64", "64"], ["200", "200"]]} value={spp} onChange={setSpp} />
        <Seg label="Số cửa sổ có portal" opts={[["1", "1 trên 2"], ["2", "Cả 2"]]} value={np} onChange={setNp} /><Seg label={oc ? "Hướng normal của portal" : "Trục Z của portal"} opts={[["0", "Ra ngoài"], ["1", "Vào phòng"]]} value={face} onChange={setFace} />
      </div>
      <p role="status" className={`!m-0 border-t border-line px-4 py-3 text-sm ${good ? "bg-success-soft" : "bg-warning-soft"}`}>{msg}</p>
      <Tasks title="Thử làm hai việc này" items={[{ t: "Đặt portal đúng cho cả phòng", done: won[0] }, { t: "Giữ portal đúng, hạ xuống 4 mẫu và so hai nửa", done: won[1] }]} />
      <Foot onReset={() => { setCut(50); setNp("1"); setFace("0"); setSpp("16"); }}>Bộ dò tia nhỏ chạy trong trình duyệt. Nguyên lý giống nhau, mức nhiễu không phải của Redshift hay Octane.</Foot>
    </figure>
  );
}
