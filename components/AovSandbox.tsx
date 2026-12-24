"use client";
import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { useShade } from "@/lib/shade";
import { useHydrated, useStore } from "@/lib/store";
import { Foot, NoGL, Seg, Tasks } from "./sandbox-ui";
/** Một cảnh, năm lớp cộng lại đúng bằng ảnh gốc. Thanh trượt nhân từng lớp trước khi cộng. */
const FS = `uniform vec3 g1,g2;uniform float key,fil,vw,mk;
const float PI=3.14159265;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float sd=0.;float rnd(){sd+=1.;return h1(vec3(gl_FragCoord.xy,fr*7.31+sd*3.17));}
const vec3 KC=vec3(1.55,1.36,1.12),FC=vec3(.26,.42,.76);
vec3 kd(){return normalize(vec3(-.75,.75,.55));}vec3 fd(){return normalize(vec3(.9,.35,.35));}
const vec3 S1=vec3(-.75,.62,0.),S2=vec3(.28,.4,.75),S3=vec3(1.35,.2,.75),BC=vec3(.85,.6,-.55),BS=vec3(.42,.6,.34);
#define RY mat3(.9,0.,.436,0.,1.,0.,-.436,0.,.9)
float sph(vec3 o,vec3 d,vec3 c,float r){vec3 q=o-c;float b=dot(q,d),h=b*b-dot(q,q)+r*r;if(h<0.)return 1e9;float t=-b-sqrt(h);return t>1e-3?t:1e9;}
float box(vec3 o,vec3 d,out vec3 n){vec3 e=RY*(o-BC),f=RY*d,m=1./f,k=m*e,s=abs(m)*BS,a=-k-s,b=-k+s;float t=max(max(a.x,a.y),a.z),u=min(min(b.x,b.y),b.z);n=(-sign(f)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz))*RY;return t<u&&t>1e-3?t:1e9;}
float hit(vec3 o,vec3 d,out vec3 n,out float id){vec3 b;float t=1e9,s=sph(o,d,S1,.62);id=0.;n=vec3(0.);if(s<t){t=s;id=1.;n=normalize(o+d*s-S1);}s=sph(o,d,S2,.4);if(s<t){t=s;id=2.;n=normalize(o+d*s-S2);}s=sph(o,d,S3,.2);if(s<t){t=s;id=5.;n=normalize(o+d*s-S3);}s=box(o,d,b);if(s<t){t=s;id=3.;n=b;}if(d.y<0.){s=-o.y/d.y;if(s<t){t=s;id=4.;n=vec3(0.,1.,0.);}}return t;}
float occ(vec3 o,vec3 d){vec3 n;float i;return hit(o,d,n,i)>1e8?1.:0.;}
vec3 alb(float i){return i<1.5?vec3(.68,.09,.07):i<2.5?vec3(0.):i<3.5?vec3(.12,.34,.42):i<4.5?vec3(.46,.45,.43):vec3(.1);}
vec3 sky(vec3 d){return mix(vec3(.05,.055,.07),vec3(.15,.17,.22),smoothstep(-.1,.9,d.y));}
vec3 cone(vec3 a,float c){float z=mix(1.,c,rnd()),s=sqrt(1.-z*z),f=6.2831853*rnd();vec3 u=normalize(cross(vec3(0.,1.,.01),a)),v=cross(a,u);return u*s*cos(f)+v*s*sin(f)+a*z;}
vec3 dir(vec3 p,vec3 n){vec3 a=cone(kd(),.985),b=cone(fd(),.97);return KC*key*max(dot(n,a),0.)*occ(p,a)+FC*fil*max(dot(n,b),0.)*occ(p,b);}
const vec3 EM=vec3(2.6,.95,.16);
vec3 simple(vec3 o,vec3 d){vec3 n;float i;float t=hit(o,d,n,i);if(t>1e8)return sky(d);if(i>4.5)return EM;vec3 p=o+d*t+n*2e-3;vec3 a=i<2.5&&i>1.5?vec3(.35):alb(i);vec3 c=a*(dir(p,n)+vec3(.13,.145,.18));return i>3.5&&i<4.5?mix(c,sky(vec3(d.x,0.,d.z)),smoothstep(4.,10.,length(p.xz))):c;}
vec3 hemi(vec3 n){float a=6.2831853*rnd(),y=rnd(),s=sqrt(y);vec3 u=normalize(cross(abs(n.y)<.99?vec3(0.,1.,0.):vec3(1.,0.,0.),n)),v=cross(n,u);return u*s*cos(a)+v*s*sin(a)+n*sqrt(1.-y);}
float lobe(vec3 r,vec3 l,float c,float w){return smoothstep(c-w,c+w*.4,dot(r,l));}
void main(){vec2 q=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5*R)/R.y;q*=max(1.,1.5*R.y/R.x);vec3 o=vec3(.05,1.55,5.2),f=normalize(vec3(.14,.55,0.)-o),x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f),d=normalize(f*2.35+q.x*x+q.y*y);
 vec3 n;float id;float t=hit(o,d,n,id);vec3 D=vec3(0.),G=vec3(0.),S=vec3(0.),F=vec3(0.),E=vec3(0.),Bk=vec3(0.);float fade=0.;
 if(id<.5)Bk=sky(vec3(d.x,max(d.y,0.),d.z));else if(id>4.5)E=EM;else{vec3 p=o+d*t+n*2e-3,a=alb(id),r=reflect(d,n);float c=max(-dot(d,n),0.),fz=id<1.5?.05:id<2.5?.9:id<3.5?.0:.03;float fe=fz<=0.?0.:fz+(1.-fz)*pow(1.-c,5.)*(id>3.5?.55:1.);
  D=a*dir(p,n);G=a*simple(p,hemi(n));if(fe>0.){float gl=id>3.5?.10:id<1.5?.05:0.;vec3 rr=normalize(r+(vec3(rnd(),rnd(),rnd())-.5)*gl*2.);F=fe*simple(p,rr);float w=id>3.5?.035:id<1.5?.006:.002;S=fe*(KC*key*30.*lobe(r,kd(),.985,w)*occ(p,kd())+FC*fil*20.*lobe(r,fd(),.97,w)*occ(p,fd()));}
  if(id>3.5){fade=smoothstep(4.,10.,length(p.xz));D*=1.-fade;G*=1.-fade;S*=1.-fade;F*=1.-fade;Bk=sky(vec3(d.x,0.,d.z))*fade;}}
 vec3 A=g1,Bb=g2;if(mk>.5&&abs(id-mk)>.5){A=vec3(1.);Bb=vec3(1.);}vec3 c;
 if(vw<.5)c=D*A.x+G*A.y+S*A.z+F*Bb.x+E*Bb.y+Bk;else if(vw<1.5)c=D*A.x;else if(vw<2.5)c=G*A.y;else if(vw<3.5)c=S*A.z;else if(vw<4.5)c=F*Bb.x;else if(vw<5.5)c=E*Bb.y;
 else if(vw<6.5){float z=clamp((min(t,20.)-3.6)/5.,0.,1.);gl_FragColor=vec4(vec3(1.-z),1.);return;}
 else{vec3 m=id<.5?vec3(0.):id<1.5?vec3(.86,.25,.6):id<2.5?vec3(.25,.75,.45):id<3.5?vec3(.95,.7,.2):id<4.5?vec3(.3,.42,.85):vec3(.4,.85,.9);gl_FragColor=vec4(m,1.);return;}
 c=min(c,vec3(12.));c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const NM = { redshift: ["Diffuse Lighting", "Global Illumination", "Specular Lighting", "Reflections", "Emission"], octane: ["Diffuse Direct", "Diffuse Indirect", "Reflection Direct", "Reflection Indirect", "Emitters"] };
const WHAT = ["đèn chiếu thẳng vào vật", "sáng nảy từ vật khác", "hình đèn trên mặt bóng", "hình vật khác trên mặt bóng", "vật tự sáng"];
const gain = (v: number) => (v <= -4 ? 0 : 2 ** v), Z = [0, 0, 0, 0, 0];
export default function AovSandbox() {
  const h = useHydrated(), engine = useStore((s) => s.engine), L = NM[h && engine === "octane" ? "octane" : "redshift"], [e, setE] = useState(Z), [lt, setLt] = useState([0, 0]), [vw, setVw] = useState(0), [mk, setMk] = useState("0"), [won, setWon] = useState([false, false, false]);
  const { cv, fail } = useShade(FS, { g1: e.slice(0, 3).map(gain), g2: [gain(e[3]), gain(e[4]), 1], key: gain(lt[0]), fil: gain(lt[1]), vw, mk: +mk }, 40);
  useEffect(() => { const w = [e[0] === 0 && e[1] === 0 && (e[2] >= 1 || e[3] >= 1), lt[1] <= -4, mk === "3" && e.some((x) => x !== 0)]; setWon((o) => (o.some((x, i) => !x && w[i]) ? o.map((x, i) => x || w[i]) : o)); }, [e, lt, mk]);
  const row = (id: string, name: string, hint: string, v: number, f: (n: number) => void, eye?: number) => <div key={id} className="flex items-center gap-2 py-1">
    {eye !== undefined ? <button type="button" aria-pressed={vw === eye} aria-label={`Xem riêng ${name}`} onClick={() => setVw(vw === eye ? 0 : eye)} className={`grid h-10 w-10 shrink-0 place-items-center rounded-md border ${vw === eye ? "border-accent bg-accent-soft" : "border-line text-muted hover:border-accent"}`}><Eye size={17} aria-hidden /></button> : null}
    <div className="min-w-0 flex-1"><label htmlFor={id} className="flex items-baseline justify-between gap-2 text-sm"><span className="min-w-0"><b className="font-semibold">{name}</b> <span className="text-[13px] text-muted">{hint}</span></span><span className="whitespace-nowrap font-mono text-[13px]">{v <= -4 ? "tắt" : (v > 0 ? "+" : "") + v + " EV"}</span></label><input id={id} type="range" min={-4} max={2} step={0.5} value={v} onChange={(x) => f(+x.target.value)} className="h-7 w-full accent-[var(--accent)]" /></div></div>;
  const note = vw === 6 ? "Lớp Depth ghi khoảng cách tới máy ảnh: gần thì sáng, xa thì tối. Dùng để thêm sương hoặc làm mờ phông ở hậu kỳ." : vw === 7 ? "Mỗi vật một màu để phần mềm ghép ảnh nhận ra. Màu này không để ngắm, chỉ để tách mặt nạ." : vw ? `Đang xem riêng ${L[vw - 1]}: ${WHAT[vw - 1]}. Bấm lại con mắt để về ảnh đầy đủ.` : mk !== "0" ? "Các thanh trượt giờ chỉ tác động lên vật đã chọn. Đây là việc Cryptomatte làm giúp bạn." : e.some((x) => x) || lt.some((x) => x) ? "Bạn đang chỉnh ảnh mà không render lại. Các lớp được nhân lên hoặc giảm đi, rồi cộng vào nhau." : "Ảnh này là tổng của năm lớp. Bấm con mắt để xem từng lớp.";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative h-[260px] bg-[#0f1218] sm:h-[370px]"><canvas ref={cv} role="img" aria-label="Cảnh có quả cầu đỏ, quả cầu gương, khối hộp và bóng đèn nhỏ" className="absolute inset-0 h-full w-full" /><NoGL show={fail} /><span className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-[12px] text-white">{vw === 0 ? "Beauty: tổng các lớp" : vw === 6 ? "Depth" : vw === 7 ? "Cryptomatte" : L[vw - 1]}</span></div>
      <div className="grid gap-x-8 gap-y-4 p-4 md:grid-cols-2">
        <div><p className="!m-0 text-sm font-semibold text-muted">Lớp ánh sáng</p>{L.map((n, i) => row("ao-" + i, n, WHAT[i], e[i], (v) => setE((o) => o.map((x, k) => (k === i ? v : x))), i + 1))}</div>
        <div className="space-y-4"><div><p className="!m-0 text-sm font-semibold text-muted">Theo từng đèn</p>{row("ao-k", "Đèn chính", "màu ấm, bên trái", lt[0], (v) => setLt((o) => [v, o[1]]))}{row("ao-f", "Đèn phụ", "màu lạnh, bên phải", lt[1], (v) => setLt((o) => [o[0], v]))}</div>
          <Seg label="Lớp tiện ích" opts={[["0", "Ảnh đầy đủ"], ["6", "Depth"], ["7", "Cryptomatte"]]} value={vw === 0 || vw > 5 ? String(vw) : ""} onChange={(v) => setVw(+v)} />
          <Seg label="Chỉ chỉnh lớp ánh sáng trên" opts={[["0", "Cả ảnh"], ["1", "Cầu đỏ"], ["3", "Khối hộp"], ["4", "Sàn"]]} value={mk} onChange={setMk} /></div>
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <Tasks title="Thử làm ba việc này" items={[{ t: "Làm phản chiếu mạnh lên mà màu thân không đổi", done: won[0] }, { t: "Tắt đèn phụ mà không render lại", done: won[1] }, { t: "Đổi độ sáng của riêng khối hộp", done: won[2] }]} />
      <Foot onReset={() => { setE(Z); setLt([0, 0]); setVw(0); setMk("0"); }}>Tên lớp đổi theo nút Renderer. Không phải ảnh render của Redshift hay Octane.</Foot>
    </figure>
  );
}
