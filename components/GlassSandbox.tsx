"use client";
import { useEffect, useState } from "react";
import { useShade } from "@/lib/shade";
import { useHydrated, useStore } from "@/lib/store";
import { lin } from "./MaterialSandbox";
import { Foot, NoGL, Range, Seg, Tasks } from "./sandbox-ui";
/** Ba quả cầu cùng vật liệu, khác kích thước (cm). Chế độ kính: khúc xạ và hấp thụ. Chế độ sáp: ánh sáng đi lang thang bên trong. */
const FS = `uniform vec3 C,Ra;uniform float mo,io,dep,ro,sc;
const float PI=3.14159265;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float sd=0.,ch=0.;float rnd(){sd+=1.;return h1(vec3(gl_FragCoord.x+sd*37.13,gl_FragCoord.y+sd*17.31+fr*53.7,fr*31.7+sd*7.93));}
vec3 ball(){float z=2.*rnd()-1.,a=6.2831853*rnd(),r=sqrt(1.-z*z);return vec3(r*cos(a),r*sin(a),z);}
vec3 ctr(int i){return i==0?vec3(-4.9,.95,1.6):i==1?vec3(-1.95,1.8,0.):vec3(3.1,3.,-.6);}
float rad(int i){return i==0?.95:i==1?1.8:3.;}
const vec3 LA=vec3(3.2,3.,2.7),LB=vec3(1.1,1.25,1.5);
vec3 dA(){return normalize(vec3(-.45,.62,-.75));}vec3 dB(){return normalize(vec3(.75,.6,.7));}
const float CA=.93,CB=.95;
vec3 sky(vec3 d){return mix(vec3(.10,.105,.12),vec3(.20,.22,.27),smoothstep(-.1,.9,d.y));}
vec3 env(vec3 d){vec3 c=sky(d);c+=LA/(2.*PI*(1.-CA))*smoothstep(CA-.006,CA+.006,dot(d,dA()));c+=LB/(2.*PI*(1.-CB))*smoothstep(CB-.006,CB+.006,dot(d,dB()));return c;}
vec3 cone(vec3 a,float c){float z=mix(1.,c,rnd()),s=sqrt(1.-z*z),f=6.2831853*rnd();vec3 u=normalize(cross(vec3(0.,1.,.01),a)),v=cross(a,u);return u*s*cos(f)+v*s*sin(f)+a*z;}
vec3 tint(float l){return dep<.01?C:pow(max(C,1e-3),vec3(l/dep));}
vec3 thru(vec3 p,vec3 d){vec3 T=vec3(1.);for(int i=0;i<3;i++){vec3 q=p-ctr(i);float r=rad(i),b=dot(q,d),h=b*b-dot(q,q)+r*r;if(h>0.&&b<0.){if(mo>.5)return vec3(0.);float k=sqrt(h)/r;T*=tint(2.*sqrt(h))*(.25+.75*smoothstep(0.,.75,k));}}return T;}
vec3 ground(vec3 p){vec2 q=p.xz/1.6;float k=mod(floor(q.x)+floor(q.y),2.);vec3 al=mix(vec3(.16,.17,.19),vec3(.62,.6,.56),k);vec3 a=cone(dA(),CA),b=cone(dB(),CB);
 float ao=1.;for(int i=0;i<3;i++){vec3 c=ctr(i);float r=rad(i);vec2 e=p.xz-c.xz;ao*=1.-.6*r*r/(r*r+dot(e,e)*1.6);}
 return al*(LA/PI*a.y*thru(p,a)+LB/PI*b.y*thru(p,b)+vec3(.19,.205,.24)*ao);}
int id;float near(vec3 o,vec3 d){float t=1e9;id=-1;for(int i=0;i<3;i++){vec3 q=o-ctr(i);float r=rad(i),b=dot(q,d),h=b*b-dot(q,q)+r*r;if(h>0.){float s=-b-sqrt(h);if(s>1e-3&&s<t){t=s;id=i;}}}return t;}
float fre(float c){float r=(io-1.)/(io+1.);r*=r;return r+(1.-r)*pow(1.-clamp(c,0.,1.),5.);}
vec3 back(vec3 o,vec3 d){if(d.y<-1e-3){float t=-o.y/d.y;vec3 p=o+d*t;return mix(ground(p),env(normalize(vec3(d.x,.002,d.z))),smoothstep(14.,46.,length(p.xz)));}return env(d);}
vec3 trace(vec3 o,vec3 d){vec3 T=vec3(1.);
 for(int g=0;g<6;g++){float t=near(o,d);if(id<0||(d.y<0.&&-o.y/d.y<t))return T*back(o,d);
  int k=id;vec3 c=ctr(k);float r=rad(k);vec3 p=o+d*t,n=(p-c)/r,m=normalize(n+ball()*ro*ro*.95);if(dot(m,d)>-.02)m=n;
  if(rnd()<fre(-dot(m,d))){d=reflect(d,m);o=p+n*2e-3;continue;}
  if(mo<.5){d=refract(d,m,1./io);vec3 q=p;if(dep<.01)T*=C;bool ok=false;
   for(int j=0;j<7;j++){float l=max(-2.*dot(q-c,d),0.);if(dep>=.01)T*=tint(l);q+=d*l;vec3 N=(q-c)/r,M=normalize(N+ball()*ro*ro*.95);vec3 e=refract(d,-M,io);if(dot(e,e)>.1&&rnd()>fre(dot(e,M))){d=e;o=q+N*2e-3;ok=true;break;}d=reflect(d,-N);q=c+N*r*.9995;}
   if(!ok)return T*sky(d);continue;}
  vec3 mk=ch<.5?vec3(3.,0.,0.):ch<1.5?vec3(0.,3.,0.):vec3(0.,0.,3.);float mf=max(dot(Ra,mk)/3.*sc,.004);vec3 al=1.-exp(-5.09406*C+2.61188*C*C-4.31805*C*C*C);
  vec3 q=p-n*1e-3,w=normalize(ball()-n*1.001);bool out_=false;T*=mk;
  for(int j=0;j<110;j++){float s=-log(max(rnd(),1e-5))*mf;vec3 u=q-c;float b=dot(u,w),e=-b+sqrt(max(b*b-dot(u,u)+r*r,0.));if(s>=e){q+=w*e;out_=true;break;}q+=w*s;T*=al;w=ball();}
  if(!out_)return vec3(0.);vec3 N=normalize(q-c);vec3 E=LA*1.15*max(dot(N,dA())+.05,0.)+LB*.75*max(dot(N,dB())+.08,0.)+mix(vec3(.16,.16,.16),vec3(.30,.32,.37),.5+.5*N.y);return T*E*mix(.5,1.,smoothstep(-1.,-.2,N.y));}
 return T*sky(d);}
void main(){vec2 q=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5*R)/R.y;q*=max(1.,1.72*R.y/R.x);vec3 o=vec3(0.,5.4,20.),f=normalize(vec3(.15,2.35,0.)-o),x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f),d=normalize(f*2.45+q.x*x+q.y*y);
 vec3 c=trace(o,d);if(mo>.5){ch=1.;c+=trace(o,d);ch=2.;c+=trace(o,d);c/=3.;}c=min(c,vec3(9.));c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const G0 = { color: "#ffffff", ior: 1.5, dep: 0, rough: 0 }, S0 = { color: "#e8b79a", rad: "skin", sc: 0.6 };
const GP: [string, typeof G0][] = [["Thủy tinh", G0], ["Nước", { color: "#dff3ff", ior: 1.33, dep: 6, rough: 0 }], ["Mật ong", { color: "#e89a1c", ior: 1.5, dep: 3, rough: 0 }], ["Kính mờ", { color: "#ffffff", ior: 1.5, dep: 0, rough: 0.45 }], ["Kim cương", { color: "#ffffff", ior: 2.4, dep: 0, rough: 0 }]];
const RAD: Record<string, [string, number[], string]> = { skin: ["Da", [1, 0.35, 0.2], "#e8b79a"], wax: ["Sáp", [1, 0.75, 0.45], "#f0dcb4"], jade: ["Ngọc bích", [0.35, 1, 0.6], "#7fc49a"], milk: ["Sữa", [1, 0.95, 0.85], "#f6f2ea"] };
const NM = { redshift: ["Transmission Color", "Transmission Depth", "Subsurface Color", "Subsurface Radius", "Subsurface Scale"], octane: ["Absorption", "độ sâu hấp thụ (nghịch với Density)", "Albedo", "Radius", "độ sâu tán xạ (nghịch với Density)"], both: ["Màu bên trong", "Độ sâu đạt màu", "Màu", "Radius", "Độ sâu tán xạ"] };
export default function GlassSandbox() {
  const h = useHydrated(), engine = useStore((s) => s.engine), L = NM[h ? engine : "both"], [mode, setMode] = useState("glass"), [g, setG] = useState(G0), [s, setS] = useState(S0), [won, setWon] = useState([false, false]);
  const gl = mode === "glass", { cv, fail } = useShade(FS, { C: lin(gl ? g.color : s.color), Ra: RAD[s.rad][1], mo: gl ? 0 : 1, io: gl ? g.ior : 1.4, dep: g.dep, ro: gl ? g.rough : 0.35, sc: s.sc }, gl ? 72 : 48);
  const c = lin(g.color), hue = Math.max(...c) - Math.min(...c) > 0.15;
  useEffect(() => { const a = gl && hue && g.dep >= 1.5 && g.dep <= 12, b = !gl && s.sc >= 0.25 && s.sc <= 1.2; setWon((o) => (o[0] || a) === o[0] && (o[1] || b) === o[1] ? o : [o[0] || a, o[1] || (b && s !== S0)]); }, [gl, hue, g, s]);
  const note = gl ? (g.rough > 0.25 ? "Bề mặt ráp làm hình phía sau nhòe đi. Vật vẫn trong suốt, chỉ là không nhìn xuyên rõ được." : g.ior <= 1.05 ? "IOR gần 1: ánh sáng đi thẳng qua, quả cầu gần như biến mất. Không khí có IOR bằng 1." : g.ior >= 2 ? "IOR cao: ánh sáng bẻ gập mạnh và phản chiếu nhiều. Đây là lý do kim cương lấp lánh." : hue && g.dep < 0.1 ? "Độ sâu bằng 0: cả ba quả cùng một màu, dù quả lớn dày gấp ba. Ngoài đời không như vậy." : hue ? "Quả nhỏ nhạt, quả lớn đậm. Ánh sáng đi quãng dài hơn nên mất nhiều màu hơn, đúng như ly nước trà đầy và vơi." : "Kính trong. Đổi màu và tăng độ sâu để thấy kích thước vật quyết định độ đậm.") : s.sc < 0.12 ? "Ánh sáng thoát ra gần như ngay chỗ đi vào, nên trông như nhựa đặc." : s.sc > 2 ? "Độ sâu lớn hơn cả vật: ánh sáng lan khắp nơi, vật mất khối và trông như thạch." : "Quả nhỏ nhạt và trong hơn, quả lớn đậm hơn, dù cùng một vật liệu. Phần tối ngả theo màu đi xa nhất: với da là đỏ.";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative h-[230px] bg-[#0f1218] sm:h-[360px]"><canvas ref={cv} role="img" aria-label="Ba quả cầu lớn nhỏ khác nhau, cùng một vật liệu" className="absolute inset-0 h-full w-full" /><NoGL show={fail} /><p className="pointer-events-none absolute left-3 top-3 !m-0 rounded-md bg-black/55 px-3 py-1.5 text-[12px] text-white/90">Đường kính 1,9 · 3,6 · 6 cm</p></div>
      <div className="border-b border-line p-4 pb-3"><Seg label="Loại vật liệu" opts={[["glass", "Kính và chất lỏng"], ["sss", "Tán xạ dưới bề mặt"]]} value={mode} onChange={setMode} /></div>
      {gl ? <div className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Seg label="Mẫu có sẵn" opts={GP.map(([n]) => [n, n] as const)} value={GP.find(([, x]) => x === g)?.[0] ?? ""} onChange={(n) => setG(GP.find((x) => x[0] === n)![1])} /></div>
        <label htmlFor="gs-c" className="flex min-h-10 items-center justify-between gap-3 text-sm"><b className="font-semibold">{L[0]}</b><input id="gs-c" type="color" value={g.color} onChange={(e) => setG({ ...g, color: e.target.value })} className="h-9 w-16 rounded-md border border-line bg-transparent" /></label>
        <Range id="gs-d" label={L[1]} hint="" value={g.dep} min={0} max={15} step={0.5} unit=" cm" onChange={(dep) => setG({ ...g, dep })} /><Range id="gs-i" label="IOR" hint="độ bẻ sáng" value={g.ior} min={1} max={2.6} step={0.05} onChange={(ior) => setG({ ...g, ior })} /><Range id="gs-r" label="Roughness" hint="độ ráp" value={g.rough} min={0} max={1} step={0.05} onChange={(rough) => setG({ ...g, rough })} />
      </div> : <div className="grid gap-x-8 gap-y-3 p-4 sm:grid-cols-2">
        <Seg label={L[3]} opts={Object.entries(RAD).map(([k, x]) => [k, x[0]] as const)} value={s.rad} onChange={(rad) => setS({ ...s, rad, color: RAD[rad][2] })} />
        <label htmlFor="gs-s" className="flex min-h-10 items-center justify-between gap-3 text-sm"><b className="font-semibold">{L[2]}</b><input id="gs-s" type="color" value={s.color} onChange={(e) => setS({ ...s, color: e.target.value })} className="h-9 w-16 rounded-md border border-line bg-transparent" /></label>
        <div className="sm:col-span-2"><Range id="gs-k" label={L[4]} hint="" value={s.sc} min={0} max={4} step={0.05} unit=" cm" onChange={(sc) => setS({ ...s, sc })} /></div>
      </div>}
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <Tasks title="Thử làm hai việc này" items={[{ t: "Làm chất lỏng có màu: quả nhỏ nhạt, quả lớn đậm", done: won[0] }, { t: "Chuyển sang tán xạ, chỉnh cho vùng tối ngả màu mà quả lớn vẫn có khối", done: won[1] }]} />
      <Foot onReset={() => { setG(G0); setS(S0); }}>Dò tia thật trong trình duyệt, nhưng bóng của kính được tính gọn. Không phải ảnh render của Redshift hay Octane.</Foot>
    </figure>
  );
}
