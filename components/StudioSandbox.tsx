"use client";
import { useEffect, useState } from "react";
import { useShade } from "@/lib/shade";
import { Foot, NoGL, Range, Seg, Tasks } from "./sandbox-ui";
/** Studio chụp một chai mỹ phẩm. Khối dựng bằng hàm khoảng cách, đèn là các tấm chữ nhật. */
const TONE = "c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));";
const FS = `uniform float ks,grad,rim,card,cyc;
float sd;float rnd(){sd+=1.;vec3 p=fract(vec3(gl_FragCoord.xy,fr*17.13+sd*7.77)*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float cy(vec3 p,float r,float h,float b){vec2 d=vec2(length(p.xz)-r+b,abs(p.y)-h+b);return min(max(d.x,d.y),0.)+length(max(d,0.))-b;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec2 map(vec3 p){float body=smin(cy(p-vec3(0.,.62,0.),.4,.6,.09),cy(p-vec3(0.,1.28,0.),.15,.12,.02),.1),cap=cy(p-vec3(0.,1.52,0.),.2,.19,.025);
 float a=p.y,b=p.z+3.8,r=mix(.001,1.8,cyc),s=(a<r&&b<r)?r-length(vec2(r-a,r-b)):min(a,b);vec2 m=vec2(body,1.);if(cap<m.x)m=vec2(cap,2.);if(s<m.x)m=vec2(s,0.);return m;}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float march(vec3 o,vec3 d,float mx,out float id){float t=.004;id=-1.;for(int i=0;i<150;i++){vec2 m=map(o+d*t);if(m.x<.0012*(1.+t*.4)){id=m.y;return t;}t+=m.x*.95;if(t>mx)break;}return mx;}
float vis(vec3 o,vec3 d,float mx){float t=.015;for(int i=0;i<40;i++){float m=map(o+d*t).x;if(m<.0012)return 0.;t+=m;if(t>mx)break;}return 1.;}
struct Lt{vec3 c,u,v,e;float g;};
Lt lt(int i){Lt l;vec3 T=vec3(0.,.8,0.);vec2 s;l.g=0.;if(i==0){l.c=vec3(-2.2,1.05,1.3);s=vec2(ks*.6,ks);l.e=vec3(6.9,6.6,6.2)/(ks*ks*2.4);l.g=grad;}else if(i==1){l.c=vec3(1.75,1.05,-1.2);s=vec2(.2,1.05);l.e=vec3(7.,8.,10.)*rim;}else{l.c=vec3(1.9,.95,1.2);s=vec2(.6,.95);l.e=vec3(.5,.49,.47)*card;}
 vec3 n=normalize(T-l.c);l.u=normalize(cross(vec3(0.,1.,0.),n))*s.x;l.v=normalize(cross(n,l.u))*s.y;return l;}
float fall(Lt l,vec2 q){return l.g>.5?2.1*pow(clamp(1.-dot(q,q)*.62,0.,1.),1.5):1.;}
vec3 direct(vec3 p,vec3 n,float id){vec3 c=vec3(.035,.037,.042)*(id<.5?4.5:1.)*(.6+.4*n.y);for(int i=0;i<3;i++){Lt l=lt(i);if(l.e.x<=0.)continue;vec2 q=vec2(rnd(),rnd())*2.-1.;vec3 L=l.c+l.u*q.x+l.v*q.y-p,m=normalize(cross(l.u,l.v));float r2=dot(L,L),r=sqrt(r2);L/=r;float a=dot(n,L),b=-dot(m,L);if(a>0.&&b>0.)c+=l.e*fall(l,q)*(i==1&&id<.5?0.:1.)*a*b/r2*4.*length(l.u)*length(l.v)/3.14159*vis(p,L,r);}return c;}
vec3 emit(vec3 o,vec3 d,float mx,out bool hit){hit=false;for(int i=0;i<3;i++){Lt l=lt(i);if(l.e.x<=0.)continue;vec3 m=normalize(cross(l.u,l.v));if(dot(d,m)>0.)continue;float t=dot(l.c-o,m)/dot(d,m);if(t<.01||t>mx)continue;vec3 p=o+d*t-l.c;vec2 q=vec2(dot(p,l.u)/dot(l.u,l.u),dot(p,l.v)/dot(l.v,l.v));if(abs(q.x)<1.&&abs(q.y)<1.){hit=true;return l.e*fall(l,q);}}return vec3(0.);}
vec3 albedo(float id){return id<.5?vec3(.5,.47,.45):id<1.5?vec3(.018,.05,.045):vec3(.0);}
void main(){sd=0.;vec2 q=(gl_FragCoord.xy+vec2(rnd(),rnd())-.5*R)/R.y;q*=max(1.,.95*R.y/R.x);
 vec3 o=vec3(0.,.82,6.2),f=normalize(vec3(0.,.86,0.)-o),x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f),d=normalize(f*2.75+q.x*x+q.y*y);
 float id;float t=march(o,d,16.,id);vec3 c=vec3(.03);
 if(id>-.5){vec3 p=o+d*t,n=nor(p);p+=n*.004;c=albedo(id)*direct(p,n,id);if(id>.5){float cs=max(dot(-d,n),0.);vec3 F=id<1.5?vec3(.045+.955*pow(1.-cs,5.)):vec3(.9,.72,.46)+(1.-vec3(.9,.72,.46))*pow(1.-cs,5.);float ro=id<1.5?.035:.11;vec3 j=vec3(rnd(),rnd(),rnd())*2.-1.,r=normalize(reflect(d,n)+j*ro);if(dot(r,n)<0.)r=reflect(r,n);float k;float tt=march(p,r,14.,k);bool ht;vec3 e=emit(p,r,k>-.5?tt:1e3,ht);if(ht)c+=F*e;else if(k>-.5){vec3 w=p+r*tt,m=nor(w);c+=F*albedo(k)*direct(w+m*.004,m,k);}else c+=F*.03;}}
 gl_FragColor=vec4(POST(c),1.);}`;
export default function StudioSandbox() {
  const [ks, setKs] = useState(0.25), [grad, setGrad] = useState("0"), [rim, setRim] = useState("0"), [card, setCard] = useState("0"), [cyc, setCyc] = useState("0"), [won, setWon] = useState([false, false, false]);
  const { cv, fail } = useShade(FS, { ks, grad: +grad, rim: +rim, card: +card, cyc: +cyc }, 40, TONE);
  useEffect(() => setWon((o) => { const n = [o[0] || cyc === "1", o[1] || (ks >= 0.9 && grad === "1"), o[2] || rim === "1"]; return n.every((v, i) => v === o[i]) ? o : n; }), [cyc, ks, grad, rim]);
  const msg = ks < 0.5 ? "Hộp đèn nhỏ cho vệt sáng hẹp trên chai và bóng gắt. Phóng to để vệt sáng trải dọc thân chai." : grad === "0" ? "Vệt sáng đã dài, nhưng mép cắt gắt như dán giấy. Cho đèn mờ dần ra mép." : rim === "0" ? "Vệt sáng đẹp rồi. Bên phải chai vẫn chìm vào nền: thêm đèn viền." : cyc === "0" ? "Chai đã tách nền. Còn đường gấp sau lưng chai: đổi sang phông uốn cong." : card === "0" ? "Đủ bài cơ bản. Thử thêm tấm hắt trắng để đỡ phần tối bên phải." : "Đủ bộ: đèn chính lớn mờ dần, đèn viền, tấm hắt, phông liền.";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="relative h-[340px] bg-[#101216] sm:h-[440px]"><canvas ref={cv} role="img" aria-label="Chai mỹ phẩm xanh đậm nắp vàng trong studio" className="absolute inset-0 h-full w-full" /><NoGL show={fail} /></div>
      <div className="grid gap-x-8 gap-y-4 border-t border-line p-4 sm:grid-cols-2">
        <Range id="st-k" label="Cỡ hộp đèn chính" hint="tổng lượng sáng giữ nguyên" value={ks} min={0.15} max={1.4} step={0.05} unit=" m" onChange={setKs} /><Seg label="Mặt hộp đèn chính" opts={[["0", "Sáng đều"], ["1", "Mờ dần ra mép"]]} value={grad} onChange={setGrad} />
        <Seg label="Đèn viền phía sau, bên phải" opts={[["0", "Tắt"], ["1", "Bật"]]} value={rim} onChange={setRim} /><Seg label="Tấm hắt trắng bên phải" opts={[["0", "Không"], ["1", "Có"]]} value={card} onChange={setCard} />
        <Seg label="Phông" opts={[["0", "Sàn và tường vuông góc"], ["1", "Uốn cong liền"]]} value={cyc} onChange={setCyc} />
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{msg}</p>
      <Tasks title="Dựng một góc chụp sạch" items={[{ t: "Bỏ đường gấp giữa sàn và tường", done: won[0] }, { t: "Vệt sáng dài, mép mềm trên thân chai", done: won[1] }, { t: "Tách cạnh phải của chai khỏi nền", done: won[2] }]} />
      <Foot onReset={() => { setKs(0.25); setGrad("0"); setRim("0"); setCard("0"); setCyc("0"); }}>Dò tia trong trình duyệt để hiểu cách đặt đèn. Tấm hắt được tính gần đúng bằng một đèn yếu.</Foot>
    </figure>
  );
}
