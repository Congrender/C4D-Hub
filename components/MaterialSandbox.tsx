"use client";
import { useEffect, useRef, useState } from "react";
import { useHydrated, useStore } from "@/lib/store";
import { Range, Seg } from "./sandbox-ui";

/** Quả cầu vật liệu PBR (GGX + Fresnel) trong studio dựng bằng công thức. Mô phỏng khái niệm, không phải Redshift hay Octane. */
type M = { color: string; metal: number; rough: number; ior: number; coat: number };
const PRE: [string, string, M][] = [
  ["plastic", "Nhựa bóng", { color: "#c8372d", metal: 0, rough: 0.12, ior: 1.5, coat: 0 }],
  ["rubber", "Cao su", { color: "#2c2f36", metal: 0, rough: 0.75, ior: 1.5, coat: 0 }],
  ["gold", "Vàng", { color: "#f2b84b", metal: 1, rough: 0.12, ior: 1.5, coat: 0 }],
  ["steel", "Thép xước", { color: "#b9bec6", metal: 1, rough: 0.45, ior: 1.5, coat: 0 }],
  ["car", "Sơn xe", { color: "#1b4fb8", metal: 0.6, rough: 0.5, ior: 1.5, coat: 1 }],
];
/** Tên tham số theo từng renderer */
const NAMES = {
  redshift: { color: "Base Color", metal: "Metalness", rough: "Reflection Roughness", ior: "IOR", coat: "Coat Weight" },
  octane: { color: "Albedo", metal: "Metallic", rough: "Roughness", ior: "IOR", coat: "Coating" },
  both: { color: "Base Color / Albedo", metal: "Metalness / Metallic", rough: "Roughness", ior: "IOR", coat: "Coat / Coating" },
};
const VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `precision highp float;uniform vec2 R;uniform vec3 C;uniform float me,ro,io,co,fr;
const float PI=3.14159265;
float box(vec3 d,vec3 c,vec2 s,float soft){vec3 n=normalize(c);float t=dot(d,n);if(t<=0.)return 0.;vec3 q=d*length(c)/t-c;vec3 u=normalize(cross(vec3(0.,1.,.01),n)),v=cross(n,u);vec2 a=abs(vec2(dot(q,u),dot(q,v)))-s;return (1.-smoothstep(-soft,soft,a.x))*(1.-smoothstep(-soft,soft,a.y));}
vec3 env(vec3 d){vec3 c=mix(vec3(.10,.11,.13),vec3(.26,.28,.32),smoothstep(-.2,.9,d.y));if(d.y<0.)c=mix(c,vec3(.17,.165,.16),smoothstep(0.,-.12,d.y));
 c+=vec3(1.,.97,.92)*7.*box(d,vec3(-2.6,2.6,1.8),vec2(1.1,.8),.06);c+=vec3(.75,.86,1.)*3.*box(d,vec3(3.4,.9,.8),vec2(.35,1.5),.05);c+=vec3(1.)*2.*box(d,vec3(.4,3.4,-1.8),vec2(1.6,.35),.08);return c;}
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec2 seq(float i,float r){return fract(vec2(i*.754877666+r,i*.569840291+fract(r*97.31)));}
mat3 basis(vec3 n){vec3 a=abs(n.y)<.99?vec3(0.,1.,0.):vec3(1.,0.,0.);vec3 t=normalize(cross(a,n));return mat3(t,cross(n,t),n);}
vec3 ggx(vec2 u,float a){float ph=2.*PI*u.x,c=sqrt((1.-u.y)/(1.+(a*a-1.)*u.y)),s=sqrt(max(0.,1.-c*c));return vec3(s*cos(ph),s*sin(ph),c);}
float gs(float x,float a){float k=a*.5;return x/(x*(1.-k)+k);}
vec3 spec(vec3 n,vec3 v,float r,vec3 f0,float rnd,out vec3 F){float a=max(.002,r*r);mat3 B=basis(n);vec3 s=vec3(0.);F=vec3(0.);const int N=40;
 for(int i=0;i<N;i++){vec3 h=B*ggx(seq(float(i)+.5,rnd),a);float vh=max(dot(v,h),1e-4);vec3 l=reflect(-v,h);float nl=dot(n,l),nh=max(dot(n,h),1e-4),nv=max(dot(n,v),1e-3);vec3 f=f0+(1.-f0)*pow(1.-vh,5.);F+=f;if(nl>0.)s+=env(l)*f*gs(nl,a)*gs(nv,a)*vh/(nh*nv);}F/=float(N);return s/float(N);}
void main(){vec2 q=(gl_FragCoord.xy-.5*R)/min(R.x,R.y)*2.3;float rn=h1(vec3(gl_FragCoord.xy,fr*7.13));vec3 col;float r2=dot(q,q);
 vec3 bg=mix(vec3(.050,.056,.072),vec3(.115,.125,.15),smoothstep(-1.6,1.6,q.y));float sh=exp(-pow(length((q-vec2(.05,-1.06))*vec2(.85,6.)),2.)*1.4);bg*=1.-.7*sh;
 if(r2<1.){vec3 n=vec3(q,sqrt(1.-r2)),v=vec3(0.,0.,1.);float nv=n.z;mat3 B=basis(n);vec3 dif=vec3(0.);for(int i=0;i<24;i++){vec2 u=seq(float(i)+.5,rn);float s=sqrt(u.y);dif+=env(B*vec3(s*cos(6.2831853*u.x),s*sin(6.2831853*u.x),sqrt(1.-u.y)));}dif/=24.;
  float d0=pow((io-1.)/(io+1.),2.);vec3 F;vec3 sp=spec(n,v,ro,mix(vec3(d0),C,me),rn,F);col=sp+dif*C*(1.-me)*(1.-F);
  if(co>.001){vec3 Fc;vec3 cs=spec(n,v,.04,vec3(.04),rn,Fc);col=col*(1.-co*Fc)+cs*co;}
  col=mix(bg,col,smoothstep(1.,.985,sqrt(r2)));}else col=bg;
 col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);}`;
const lin = (h: string) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)) as [number, number, number];

export default function MaterialSandbox() {
  const cv = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((m: M) => void) | null>(null);
  const [m, setM] = useState<M>(PRE[0][2]);
  const [fail, setFail] = useState(false);
  const cur = useRef(m); cur.current = m;
  const h = useHydrated();
  const engine = useStore((s) => s.engine);
  const L = NAMES[h ? engine : "both"];
  const set = (x: Partial<M>) => setM((o) => ({ ...o, ...x }));

  useEffect(() => {
    const c = cv.current!;
    const gl = c.getContext("webgl", { antialias: false, preserveDrawingBuffer: true });
    if (!gl) { setFail(true); return; }
    const pr = gl.createProgram()!;
    for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { setFail(true); return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(pr, n); const u = { R: U("R"), C: U("C"), me: U("me"), ro: U("ro"), io: U("io"), co: U("co"), fr: U("fr") };
    let id = 0;
    // Trộn dần nhiều khung để hết hạt: khung thứ k có trọng số 1/k.
    draw.current = (m) => {
      cancelAnimationFrame(id); let k = 0;
      gl.uniform3f(u.C, ...lin(m.color)); gl.uniform1f(u.me, m.metal); gl.uniform1f(u.ro, m.rough); gl.uniform1f(u.io, m.ior); gl.uniform1f(u.co, m.coat);
      const f = () => { k++; gl.uniform1f(u.fr, k); if (k === 1) gl.disable(gl.BLEND); else { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / k); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } gl.drawArrays(gl.TRIANGLES, 0, 3); if (k < 24) id = requestAnimationFrame(f); };
      f();
    };
    const ro = new ResizeObserver(() => { const w = c.clientWidth, hh = c.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio, 1.5); c.width = w * d; c.height = hh * d; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(u.R, c.width, c.height); draw.current?.(cur.current); });
    ro.observe(c);
    return () => { ro.disconnect(); cancelAnimationFrame(id); draw.current = null; };
  }, []);
  useEffect(() => { draw.current?.(m); }, [m]);
  const pre = PRE.find((x) => JSON.stringify(x[2]) === JSON.stringify(m))?.[0] ?? "";
  const note = pre === "car" ? "Hai lớp: lớp sơn ánh kim bên dưới tản rộng, lớp phủ bóng bên trên phản chiếu sắc nét." : m.metal > 0.05 && m.metal < 0.95 && !pre ? "Metalness ở giữa 0 và 1 hiếm gặp ngoài đời. Chỉ nên dùng ở chỗ chuyển tiếp, như kim loại bám bụi."
    : m.metal >= 0.95 ? "Kim loại: màu nằm trong phản chiếu, không còn phần khuếch tán. IOR gần như không còn vai trò ở đây."
    : m.rough > 0.6 ? "Phản chiếu tản rộng đến mức gần như mất hình. Ánh sáng vẫn còn, chỉ trải ra." : "Phi kim: phản chiếu có màu trắng của đèn, và mạnh hẳn lên ở viền.";
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-line bg-raised">
      <div className="grid sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="relative min-h-[300px] bg-[#0f1218]">
          <canvas ref={cv} role="img" aria-label={`Quả cầu vật liệu: metalness ${m.metal}, roughness ${m.rough}`} className="absolute inset-0 h-full w-full" />
          {fail && <p className="absolute inset-0 !m-0 grid place-items-center p-6 text-center text-sm text-white/80">Trình duyệt này không vẽ được quả cầu. Phần giải thích bên dưới vẫn đủ để học.</p>}
        </div>
        <div className="space-y-3 p-4">
          <Seg label="Mẫu có sẵn" opts={PRE.map(([a, b]) => [a, b] as const)} value={pre} onChange={(v) => setM(PRE.find((x) => x[0] === v)![2])} />
          <label htmlFor="mt-c" className="flex min-h-10 items-center justify-between gap-3 text-sm"><b className="font-semibold">{L.color}</b><input id="mt-c" type="color" value={m.color} onChange={(e) => set({ color: e.target.value })} className="h-9 w-16 rounded-md border border-line bg-transparent" /></label>
          <Range id="mt-m" label={L.metal} hint="" value={m.metal} min={0} max={1} step={0.05} onChange={(metal) => set({ metal })} />
          <Range id="mt-r" label={L.rough} hint="" value={m.rough} min={0} max={1} step={0.01} onChange={(rough) => set({ rough })} />
          <Range id="mt-i" label={L.ior} hint="" value={m.ior} min={1} max={2.5} step={0.05} onChange={(ior) => set({ ior })} />
          <Range id="mt-k" label={L.coat} hint="lớp phủ bóng" value={m.coat} min={0} max={1} step={0.05} onChange={(coat) => set({ coat })} />
        </div>
      </div>
      <p role="status" className="!m-0 border-t border-line bg-accent-soft px-4 py-3 text-sm">{note}</p>
      <figcaption className="border-t border-line px-4 py-2 text-[13px] leading-5 text-muted">Tên tham số đổi theo nút Renderer. Đây là mô phỏng khái niệm, không phải ảnh render của Redshift hay Octane.</figcaption>
    </figure>
  );
}
