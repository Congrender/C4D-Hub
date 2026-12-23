"use client";
import { useState } from "react";
import { useHydrated, useStore } from "@/lib/store";
import { useShade } from "@/lib/shade";
import { Foot, NoGL, Range, Seg } from "./sandbox-ui";
/** Một đèn vuông, một cầu và một hộp. Tính bóng bằng cách lấy mẫu trên mặt đèn. */
const FS = `uniform float sz,di,lp,ex,wa;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
const vec3 T=vec3(0.,.45,0.);vec3 LD(){return normalize(vec3(-.62,.62,.30));}
float sph(vec3 o,vec3 d,vec3 c,float r){vec3 q=o-c;float b=dot(q,d),h=b*b-dot(q,q)+r*r;if(h<0.)return 1e9;float t=-b-sqrt(h);return t>1e-3?t:1e9;}
vec2 bx(vec3 o,vec3 d,vec3 c,vec3 s){vec3 m=1./d,n=m*(o-c),k=abs(m)*s,a=-n-k,b=-n+k;return vec2(max(max(a.x,a.y),a.z),min(min(b.x,b.y),b.z));}
const vec3 SC=vec3(-.42,.5,.1),BC=vec3(.72,.38,-.35),BS=vec3(.34,.38,.34);
mat3 RY=mat3(.866,0.,.5,0.,1.,0.,-.5,0.,.866);
float hitb(vec3 o,vec3 d){vec2 h=bx(RY*(o-BC),RY*d,vec3(0.),BS);return h.x<h.y&&h.x>1e-3?h.x:1e9;}
float hit(vec3 o,vec3 d){return min(sph(o,d,SC,.5),hitb(o,d));}
void main(){float r1=h1(vec3(gl_FragCoord.xy,fr*3.7)),r2=h1(vec3(gl_FragCoord.yx+9.,fr*5.3));vec2 q=(gl_FragCoord.xy+vec2(r1,r2)-.5*R)/R.y;q*=max(1.,1.5*R.y/R.x);
 vec3 o=vec3(.1,1.75,5.4),f=normalize(vec3(.08,.62,0.)-o),rt=normalize(cross(f,vec3(0.,1.,0.))),up=cross(rt,f),d=normalize(f*2.5+q.x*rt+q.y*up);
 vec3 L=T+LD()*di,ln=-LD(),lu=normalize(cross(vec3(0.,1.,0.),ln)),lv=cross(ln,lu);float A=sz*sz,rad=lp*(wa>.5?1.:.36/A)*34.;
 float t=1e9;vec3 n=vec3(0.),al=vec3(.6);float g=0.;
 float s=sph(o,d,SC,.5);if(s<t){t=s;n=normalize(o+d*s-SC);al=vec3(.72,.26,.16);g=1.;}
 s=hitb(o,d);if(s<t){t=s;vec3 p=RY*(o+d*s-BC)/BS,a=abs(p);n=a.x>a.y&&a.x>a.z?vec3(sign(p.x),0.,0.):a.y>a.z?vec3(0.,sign(p.y),0.):vec3(0.,0.,sign(p.z));n=n*RY;al=vec3(.62,.64,.66);g=0.;}
 if(d.y<0.){s=-o.y/d.y;if(s<t){t=s;n=vec3(0.,1.,0.);al=vec3(.5,.5,.51);g=0.;}}
 s=(-3.2-o.z)/d.z;if(s>0.&&s<t){t=s;n=vec3(0.,0.,1.);al=vec3(.5,.5,.51);g=0.;}
 vec3 c;float lt=dot(L-o,ln)/dot(d,ln);vec3 lq=o+d*lt-L;
 if(lt>0.&&lt<t&&abs(dot(lq,lu))<sz*.5&&abs(dot(lq,lv))<sz*.5){c=vec3(1.,.96,.9)*max(rad,1.)*2.;}
 else{vec3 p=o+d*t+n*2e-3;c=al*vec3(.035,.042,.06)*(1.+.6*n.y+.5*n.x);float e=0.,sp=0.;const int N=9;vec3 rf=reflect(d,n);
  for(int i=0;i<N;i++){vec2 u=(vec2(mod(float(i),3.),floor(float(i)/3.))+vec2(h1(vec3(gl_FragCoord.xy,fr*2.1+float(i))),h1(vec3(gl_FragCoord.yx,fr*4.7+float(i)))))/3.-.5;vec3 q3=L+(lu*u.x+lv*u.y)*sz-p;float dd=dot(q3,q3),dl=sqrt(dd);q3/=dl;float nl=dot(n,q3),cs=dot(-q3,ln);if(nl>0.&&cs>0.&&hit(p,q3)>dl)e+=nl*cs/dd;}
  e*=A*rad/float(N);c+=al*vec3(1.,.95,.88)*e/3.14159;
  if(g>.5){float k=dot(L-p,ln)/dot(rf,ln);vec3 z=p+rf*k-L;float w=.05+.02*sz;float m=(1.-smoothstep(-w,w,abs(dot(z,lu))-sz*.5))*(1.-smoothstep(-w,w,abs(dot(z,lv))-sz*.5));if(k>0.)c+=vec3(1.,.96,.9)*min(rad,60.)*m*(.04+.96*pow(1.-max(0.,-dot(d,n)),5.));}}
 c*=ex;float cl=step(1.,max(c.r,max(c.g,c.b)));c=min(c,1.);c=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
 if(MK>.5&&cl>.5)c=mix(c,vec3(1.,.15,.35),step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)/14.)));gl_FragColor=vec4(c,1.);}`.replace("uniform float sz", "uniform float MK,sz").replace("mat3 RY=mat3(.866,0.,.5,0.,1.,0.,-.5,0.,.866);", "#define RY mat3(.866,0.,.5,0.,1.,0.,-.5,0.,.866)");
const START = { size: 60, dist: 250, lev: 0, cev: 0, area: false, mark: false };
const UNIT = { redshift: ["Tổng lượng: Lumens, Watts", "Theo diện tích: Nits, Image"], octane: ["Tắt Surface Brightness", "Bật Surface Brightness"], both: ["Theo tổng lượng", "Theo diện tích"] };
export default function LightSandbox() {
  const [p, setP] = useState(START), set = (x: Partial<typeof START>) => setP((o) => ({ ...o, ...x })), h = useHydrated(), engine = useStore((s) => s.engine), U = UNIT[h ? engine : "both"];
  const { cv, fail } = useShade(FS, { sz: p.size / 100, di: p.dist / 100, lp: 2 ** p.lev, ex: 2 ** p.cev, wa: p.area ? 1 : 0, MK: p.mark ? 1 : 0 }, 24);
  const r = (250 / p.dist) ** 2 * 2 ** p.lev * (p.area ? (p.size / 60) ** 2 : 1), ev = Math.log2(r), soft = p.size / p.dist, sg = (x: number) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(1).replace(".", ",") + " EV", nx = (x: number) => "×" + (x < 10 ? x.toFixed(2) : x.toFixed(0)).replace(".", ",");
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative h-[280px] bg-[#0f1218] sm:h-[380px]"><canvas ref={cv} role="img" aria-label="Quả cầu và khối hộp dưới một đèn vuông" className="absolute inset-0 h-full w-full" /><NoGL show={fail} /></div>
      <dl className="!m-0 grid grid-cols-3 gap-px border-y border-line bg-line text-sm">{[["Đèn chiếu tới vật", `${nx(r)} (${sg(ev)})`], ["Cả ảnh sau phơi sáng", sg(p.cev)], ["Mép bóng", soft < 0.12 ? "sắc" : soft < 0.4 ? "hơi mềm" : "rất mềm"]].map(([k, v]) => <div key={k} className="bg-raised px-3 py-2"><dt className="text-[12px] leading-4 text-muted">{k}</dt><dd className="!m-0 font-mono text-[13px]">{v}</dd></div>)}</dl>
      <div className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2">
        <div className="space-y-3"><Range id="lg-s" label="Cỡ đèn" hint="cạnh đèn vuông" value={p.size} min={10} max={200} step={5} unit=" cm" onChange={(size) => set({ size })} /><Range id="lg-d" label="Khoảng cách" hint="đèn tới vật" value={p.dist} min={150} max={500} step={10} unit=" cm" onChange={(dist) => set({ dist })} /><Seg label="Đổi cỡ đèn thì độ sáng" opts={[["0", U[0]], ["1", U[1]]]} value={p.area ? "1" : "0"} onChange={(v) => set({ area: v === "1" })} /></div>
        <div className="space-y-3"><Range id="lg-e" label="Đèn" hint="tăng giảm riêng đèn này" value={p.lev} min={-4} max={4} step={0.5} unit=" EV" onChange={(lev) => set({ lev })} /><Range id="lg-c" label="Phơi sáng máy ảnh" hint="cả ảnh" value={p.cev} min={-4} max={4} step={0.5} unit=" EV" onChange={(cev) => set({ cev })} /><Seg label="Đánh dấu vùng cháy trắng" opts={[["0", "Tắt"], ["1", "Bật"]]} value={p.mark ? "1" : "0"} onChange={(v) => set({ mark: v === "1" })} /></div>
      </div>
      <Foot onReset={() => setP(START)}>Độ sáng so với lúc mới mở. Không phải ảnh render của Redshift hay Octane.</Foot>
    </figure>
  );
}
