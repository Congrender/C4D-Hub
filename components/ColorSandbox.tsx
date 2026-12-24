"use client";
import { useState } from "react";
import { useShade } from "@/lib/shade";
import { Foot, NoGL, Range, Seg } from "./sandbox-ui";
/** Một ảnh, hai cách hiển thị. Nửa phải dùng công thức xấp xỉ ACES 1.0 của Stephen Hill. */
const FS = `uniform float ev,cr,rs;
const float PI=3.14159265;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float bx(vec3 d,vec3 c,vec2 s){vec3 n=normalize(c);float t=dot(d,n);if(t<=0.)return 0.;vec3 q=d*length(c)/t-c;vec3 u=normalize(cross(vec3(0.,1.,.01),n)),v=cross(n,u);vec2 a=abs(vec2(dot(q,u),dot(q,v)))-s;return (1.-smoothstep(-.05,.05,a.x))*(1.-smoothstep(-.05,.05,a.y));}
vec3 env(vec3 d){vec3 c=mix(vec3(.05,.055,.07),vec3(.2,.22,.27),smoothstep(-.2,.9,d.y));return c+vec3(1.,.95,.88)*9.*bx(d,vec3(-2.4,2.6,2.),vec2(.9,.7))+vec3(.7,.85,1.)*2.5*bx(d,vec3(3.4,.9,.8),vec2(.3,1.5));}
mat3 B(vec3 n){vec3 a=abs(n.y)<.99?vec3(0.,1.,0.):vec3(1.,0.,0.);vec3 t=normalize(cross(a,n));return mat3(t,cross(n,t),n);}
vec3 ball(vec3 n,vec3 al,float ro,float rn){vec3 v=vec3(0.,0.,1.),df=vec3(0.),s=vec3(0.);mat3 b=B(n);float a=max(.002,ro*ro);
 for(int i=0;i<16;i++){vec2 u=fract(vec2(float(i)*.754877+rn,float(i)*.56984+fract(rn*97.3)));float k=sqrt(u.y);df+=env(b*vec3(k*cos(6.2831853*u.x),k*sin(6.2831853*u.x),sqrt(1.-u.y)));
  float c=sqrt((1.-u.y)/(1.+(a*a-1.)*u.y)),q=sqrt(max(0.,1.-c*c));vec3 h=b*vec3(q*cos(6.2831853*u.x),q*sin(6.2831853*u.x),c),l=reflect(-v,h);float f=.05+.95*pow(1.-max(dot(v,h),0.),5.);if(dot(n,l)>0.)s+=env(l)*f;}return (df*al+s)/16.;}
vec3 enc(vec3 c){c=clamp(c,0.,1.);return mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));}
vec3 aces(vec3 c){c/=.6;c=vec3(dot(c,vec3(.59719,.35458,.04823)),dot(c,vec3(.076,.90834,.01566)),dot(c,vec3(.0284,.13383,.83777)));c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return vec3(dot(c,vec3(1.60475,-.53108,-.07367)),dot(c,vec3(-.10208,1.10813,-.00605)),dot(c,vec3(-.00327,-.07276,1.07602)));}
void main(){float rn=fract(h1(vec3(gl_FragCoord.xy,7.1))+fr*.61803399);float wd=step(R.y,R.x);vec2 H=wd>.5?vec2(R.x*.5,R.y):vec2(R.x,R.y*.5),fc=gl_FragCoord.xy;float rt=wd>.5?step(H.x,fc.x):1.-step(H.y,fc.y);if(wd>.5)fc.x-=rt*H.x;else fc.y-=(1.-rt)*H.y;vec2 q=(fc+vec2(rn,fract(rn*51.))-.5*H)/min(H.y/2.5,H.x/4.5);q.x+=.02;
 vec3 c=mix(vec3(.05,.055,.07),vec3(.11,.12,.15),smoothstep(-1.4,1.4,q.y));
 vec2 a=q-vec2(-1.1,0.);float r=dot(a,a);if(r<1.){vec3 n=vec3(a,sqrt(1.-r));vec2 g=vec2(atan(n.x,n.z)*2.,asin(n.y)*2.);float k=mod(floor(g.x*1.5+20.)+floor(g.y*1.5+20.),2.);
  vec3 t=k>.5?vec3(.80,.22,.16):vec3(.86,.80,.66);float ro=k>.5?.25:.65;t=cr>.5?t:pow(t,vec3(2.2));ro=rs>.5?pow(ro,2.2):ro;c=ball(n,t,ro,rn);}
 a=q-vec2(.72,.42);r=length(a);vec3 e1=vec3(.03,.10,1.);c+=e1*.18*exp(-r*2.2);if(r<.52)c=e1*(.5+1.6*sqrt(1.-r*r/.2704));
 a=q-vec2(1.55,-.42);r=length(a);vec3 e2=vec3(1.,.30,.03);c+=e2*.18*exp(-r*2.2);if(r<.52)c=e2*(.5+1.6*sqrt(1.-r*r/.2704));
 c*=ev;vec3 o=rt<.5?enc(c):enc(aces(c));gl_FragColor=vec4(o,1.);}`;
const enc = (x: number) => { x = Math.max(0, Math.min(1, x)); return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)); };
const M = [[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]], O = [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]];
const mul = (m: number[][], v: number[]) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const aces = (c: number[]) => mul(O, mul(M, c.map((x) => x / 0.6)).map((v) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081)));
const css = (c: number[]) => `rgb(${c.map(enc).join(" ")})`;
const ROWS: [string, number[]][] = [["Xám", [0.18, 0.18, 0.18]], ["Đỏ", [0.45, 0.03, 0.02]], ["Lam", [0.02, 0.05, 0.5]]], STEPS = Array.from({ length: 11 }, (_, i) => i - 3);
const START = { ev: 0, col: "0", ro: "0" };
export default function ColorSandbox() {
  const [p, setP] = useState(START), set = (x: Partial<typeof START>) => setP((o) => ({ ...o, ...x }));
  const { cv, fail } = useShade(FS, { ev: 2 ** p.ev, cr: +p.col, rs: +p.ro }, 24);
  const note = p.ro === "1" ? "Ảnh roughness bị đọc như ảnh màu, nên 0,65 tụt còn khoảng 0,39 và 0,25 còn 0,05. Cả quả cầu bóng hơn hẳn dù bạn không hề chỉnh vật liệu." : p.col === "1" ? "Ảnh màu bị đọc thẳng như số liệu, nên quả cầu nhạt và sáng quá mức." : p.ev >= 2 ? "Không nén: đèn lam ngả sang xanh ngọc, đèn cam thành vàng chanh, vì từng kênh màu bị cắt ở mức tối đa. ACES: vùng sáng nhạt dần về trắng như phim chụp." : "Cùng một ảnh render, chỉ khác cách hiển thị. Tăng phơi sáng để thấy hai bên khác nhau.";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative h-[400px] bg-[#0f1218] sm:h-[250px] lg:h-[230px]"><canvas ref={cv} role="img" aria-label="Cùng một cảnh ba quả cầu, một bên không nén sáng, một bên theo ACES" className="absolute inset-0 h-full w-full" /><NoGL show={fail} /><span className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-[12px] text-white">Un-tone-mapped</span><span className="absolute left-3 top-[calc(50%+12px)] sm:left-[calc(50%+12px)] sm:top-3 rounded-md bg-black/60 px-2 py-1 text-[12px] text-white">ACES (xấp xỉ)</span></div>
      <div className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2">
        <div className="space-y-3"><Range id="cl-e" label="Phơi sáng" hint="" value={p.ev} min={-3} max={5} step={0.5} unit=" EV" onChange={(ev) => set({ ev })} /></div>
        <div className="space-y-3"><Seg label="Ảnh màu của quả cầu gạch" opts={[["0", "sRGB (đúng)"], ["1", "Raw (sai)"]]} value={p.col} onChange={(col) => set({ col })} /><Seg label="Ảnh roughness của quả cầu gạch" opts={[["0", "Raw (đúng)"], ["1", "sRGB (sai)"]]} value={p.ro} onChange={(ro) => set({ ro })} /></div>
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <div className="border-t border-line p-4"><p className="!m-0 text-sm font-semibold">Một màu, sáng dần thêm từng EV</p>
        {ROWS.map(([n, c]) => <div key={n} className="mt-2 flex items-center gap-3"><span className="w-9 text-[13px] text-muted">{n}</span><div className="min-w-0 flex-1 overflow-hidden rounded-md">{[(x: number[]) => x, aces].map((f, k) => <div key={k} className="flex h-6">{STEPS.map((s) => <span key={s} className="flex-1" style={{ background: css(f(c.map((x) => x * 2 ** s))) }} />)}</div>)}</div></div>)}
        <p className="!mb-0 !mt-2 text-[13px] text-muted">Hàng trên không nén sáng, hàng dưới theo ACES. Từ −3 EV bên trái đến +7 EV bên phải.</p></div>
      <Foot onReset={() => setP(START)}>Đây là công thức xấp xỉ ACES 1.0. ACES 2.0 mà Redshift dùng mặc định cho tương phản dịu hơn.</Foot>
    </figure>
  );
}
