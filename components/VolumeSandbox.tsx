"use client";
import { useEffect, useState } from "react";
import { useShade } from "@/lib/shade";
import { useHydrated, useStore } from "@/lib/store";
import { Foot, NoGL, Range, Seg, Tasks } from "./sandbox-ui";
/** Đi từng bước qua một khối khói và cộng ánh sáng dọc đường. */
const FS = `uniform float de,al,an,ms,em,st,sh,la;
const float PI=3.14159265;
float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float den(vec3 p,float hi){float b,n=ns(p*2.1+vec3(3.,0.,7.))*.6+ns(p*4.7)*.28;if(hi>.5)n+=ns(p*10.3)*.13+ns(p*21.)*.06;else n+=.09;
 if(sh<.5){float r=length(p*vec3(.72,1.15,.95));b=1.25-r+(n-.5)*1.7;}
 else if(sh<1.5){float w=.22+.33*(p.y+1.3);vec2 q=p.xz+vec2(ns(vec3(0.,p.y*1.5,2.))-.5,ns(vec3(5.,p.y*1.5,0.))-.5)*.7*(p.y+1.3)*.6;b=(w-length(q))*2.2+(n-.5)*1.9-smoothstep(.15,1.25,p.y)*1.5;}
 else b=(.2+.45*smoothstep(.4,-1.1,p.y)+(n-.5)*1.1)*smoothstep(1.75,1.,abs(p.x))*smoothstep(1.3,.5,abs(p.y));
 return clamp(b*2.2,0.,1.);}
vec2 bx(vec3 o,vec3 d){vec3 m=1./d,k=abs(m)*vec3(1.75,1.3,1.3),a=-m*o-k,b=-m*o+k;return vec2(max(max(a.x,a.y),a.z),min(min(b.x,b.y),b.z));}
float hg(float c,float g){return (1.-g*g)/(4.*PI*pow(max(1.+g*g-2.*g*c,1e-3),1.5));}
vec3 bg(vec3 d){vec3 c=mix(vec3(.05,.06,.085),vec3(.14,.17,.24),smoothstep(-.5,.5,d.y));float s=smoothstep(.46,.5,abs(fract(d.x*6.)-.5));return c+s*vec3(.05,.06,.08);}
void main(){vec2 j=vec2(fract(fr*.7548777),fract(fr*.5698403));vec2 q=(gl_FragCoord.xy+j-.5*R)/R.y;q*=max(1.,1.3*R.y/R.x);vec3 o=vec3(0.,.1,5.6),d=normalize(vec3(q*vec2(1.,1.),-1.75));
 vec3 l=normalize(la<.5?vec3(-.35,.75,.9):la<1.5?vec3(-1.,.45,.05):vec3(-.35,.42,-1.));vec3 S=vec3(1.,.93,.82)*8.;vec2 t=bx(o,d);vec3 L=vec3(0.);float T=1.,dt=.06*st;t.x=max(t.x,0.);float c=dot(d,l);
 if(t.x<t.y){float x=t.x+dt*.5;for(int i=0;i<110;i++){if(x>t.y||T<.01)break;vec3 p=o+d*x;float r=den(p,1.);if(r>.004){float sg=r*de,ta=0.;float ls=.13;for(int k=0;k<5;k++){ls*=1.35;ta+=den(p+l*(float(k)+.5)*ls,0.)*ls;}ta*=de;
   vec3 e=vec3(0.);float a=1.,b=1.,g=an;for(int k=0;k<5;k++){if(float(k)>=ms)break;e+=S*a*exp(-ta*b)*hg(c,g);a*=.5*al;b*=.4;g*=.5;}
   e+=vec3(.30,.36,.48)*(.35+.4*p.y*.5+.25)*exp(-r*de*.12)*(sh>1.5?.12:.3);vec3 sc=e*al*sg;
   if(em>.001){float h=clamp(r*1.25-smoothstep(-.9,.9,p.y)*.75,0.,1.);h=pow(h,1.6);sc+=em*vec3(1.9,.62*h+.12,.28*h*h)*h*sg*3.2;}
   float A=exp(-sg*dt);L+=T*sc*(1.-A)/max(sg,1e-4);T*=A;}x+=dt;}}
 vec3 w=L+T*bg(d);w=(w*(2.51*w+.03))/(w*(2.43*w+.59)+.14);gl_FragColor=vec4(pow(clamp(w,0.,1.),vec3(1./2.2)),1.);}`;
type P = { den: number; alb: number; g: number; ms: number; em: number; sh: number; la: string; step: number };
const PRE: Record<string, [string, P]> = {
  cloud: ["Mây", { den: 9, alb: 1, g: 0.5, ms: 5, em: 0, sh: 0, la: "1", step: 100 }], smoke: ["Khói đen", { den: 10, alb: 0.25, g: 0, ms: 2, em: 0, sh: 1, la: "1", step: 100 }],
  fire: ["Lửa", { den: 6, alb: 0.25, g: 0, ms: 2, em: 1, sh: 1, la: "2", step: 100 }], fog: ["Sương", { den: 1.2, alb: 0.95, g: 0.3, ms: 3, em: 0, sh: 2, la: "2", step: 100 }],
};
const NM = { redshift: ["Density", "Scatter Color", "Anisotropy", "Volume Trace Depth", "Emission", "Cỡ bước"], octane: ["Density", "Scattering", "Phase", "Scatter Depth", "Emission", "Volume Step Percent"], both: ["Density", "Tán xạ", "Hướng tán xạ", "Số lần nảy", "Phát sáng", "Cỡ bước"] };
export default function VolumeSandbox() {
  const [k, setK] = useState("cloud"), [p, setP] = useState(PRE.cloud[1]), [won, setWon] = useState([false, false]), set = (x: Partial<P>) => setP((o) => ({ ...o, ...x })), h = useHydrated(), engine = useStore((s) => s.engine), L = NM[h ? engine : "both"];
  const { cv, fail } = useShade(FS, { de: p.den, al: p.alb, an: p.g, ms: p.ms, em: p.em, st: p.step / 100, sh: p.sh, la: +p.la }, 8);
  const rim = p.la === "2" && p.g >= 0.35 && p.alb > 0.6 && p.den > 3, coarse = p.step >= 400;
  useEffect(() => { setWon((o) => (o[0] || rim) === o[0] && (o[1] || coarse) === o[1] ? o : [o[0] || rim, o[1] || coarse]); }, [rim, coarse]);
  const note = coarse ? "Bước quá dài: khói vỡ thành từng mảng và mất chi tiết. Render nhanh, nhưng không dùng được cho ảnh cuối." : p.em > 0.05 ? "Lửa tự phát sáng. Trong mô phỏng thật, phần này do kênh temperature điều khiển, còn khói do kênh density." : rim ? "Ánh sáng từ phía sau đi tiếp về phía máy ảnh, nên viền mỏng của mây rực lên." : p.alb < 0.4 ? "Hạt bụi hút gần hết ánh sáng, nên khói đen và đặc. Muốn khói trắng thì tăng tán xạ." : p.ms <= 1 ? "Ánh sáng chỉ được nảy một lần, nên phần khuất tối sầm. Mây thật sáng nhờ ánh sáng nảy rất nhiều lần bên trong." : p.den < 3 ? "Density thấp: nhìn xuyên qua được, và tia sáng hiện ra trong không khí." : "Mỗi tia nhìn đi từng bước qua khối khói và cộng dần ánh sáng gặp trên đường.";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative h-[270px] bg-[#0f1218] sm:h-[360px]"><canvas ref={cv} role="img" aria-label={`Khối ${PRE[k][0]} trong không khí`} className="absolute inset-0 h-full w-full" /><NoGL show={fail} /><p className="pointer-events-none absolute bottom-3 left-3 !m-0 rounded-md bg-black/60 px-2 py-1 font-mono text-[12px] text-white">khoảng {Math.round(2.6 / (0.0006 * p.step))} bước mỗi tia</p></div>
      <div className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2">
        <Seg label="Loại" opts={Object.entries(PRE).map(([i, x]) => [i, x[0]] as const)} value={k} onChange={(v) => { setK(v); setP(PRE[v][1]); }} /><Seg label="Đèn chiếu từ" opts={[["0", "Phía máy ảnh"], ["1", "Bên cạnh"], ["2", "Phía sau"]]} value={p.la} onChange={(la) => set({ la })} />
        <Range id="vo-d" label={L[0]} hint="độ đặc" value={p.den} min={0} max={20} step={0.2} onChange={(den) => set({ den })} /><Range id="vo-a" label={L[1]} hint="đen tới trắng" value={p.alb} min={0} max={1} step={0.05} onChange={(alb) => set({ alb })} />
        <Range id="vo-g" label={L[2]} hint="+ là đi tiếp tới trước" value={p.g} min={-0.7} max={0.7} step={0.05} onChange={(g) => set({ g })} /><Range id="vo-m" label={L[3]} hint="số lần nảy" value={p.ms} min={1} max={5} onChange={(ms) => set({ ms })} />
        <Range id="vo-e" label={L[4]} hint="tự phát sáng" value={p.em} min={0} max={2} step={0.1} onChange={(em) => set({ em })} /><Range id="vo-s" label={L[5]} hint="dài thì nhanh mà thô" value={p.step} min={60} max={800} step={20} unit="%" onChange={(step) => set({ step })} />
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <Tasks title="Thử làm hai việc này" items={[{ t: "Làm viền mây rực sáng khi đèn ở phía sau", done: won[0] }, { t: "Kéo dài bước cho tới khi khói vỡ thành mảng", done: won[1] }]} />
      <Foot onReset={() => setP(PRE[k][1])}>Khối khói tạo bằng công thức, không phải mô phỏng Pyro. Số lần nảy được tính gần đúng.</Foot>
    </figure>
  );
}
