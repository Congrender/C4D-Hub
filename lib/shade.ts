"use client";
import { useEffect, useRef, useState } from "react";
/** tone: thân hàm GLSL nhận vec3 c, trả vec3. Khi có, shader phải kết thúc bằng POST(c); màu được cộng dồn tuyến tính rồi mới đổi sang màu màn hình, để ảnh nhiều hạt không bị tối đi. */
/** Vẽ một fragment shader phủ kín canvas, trộn dần nhiều khung cho hết hạt. Shader có sẵn: uniform vec2 R (cỡ), float fr (số thứ tự khung). */
const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
export type Uni = Record<string, number | number[]>;
export function useShade(fs: string, uni: Uni, frames = 20, tone = "") {
  const cv = useRef<HTMLCanvasElement>(null), draw = useRef<((u: Uni) => void) | null>(null), cur = useRef(uni), [fail, setFail] = useState(false); cur.current = uni;
  useEffect(() => {
    const c = cv.current!, o = { antialias: false, preserveDrawingBuffer: true }, g2 = c.getContext("webgl2", o) as WebGL2RenderingContext | null, gl = (g2 ?? c.getContext("webgl", o)) as WebGLRenderingContext | null; if (!gl) { setFail(true); return; }
    const flt = !!(g2 && g2.getExtension("EXT_color_buffer_float")), TN = tone ? `vec3 tone(vec3 c){${tone}}\n` : "";
    const make = (fs: string) => { const pr = gl.createProgram()!; for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, "precision highp float;uniform vec2 R;uniform float fr;\n" + fs]] as const) { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); } gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); return pr; };
    const pr = make(TN + `#define POST(c) ${tone && !flt ? "tone(c)" : "(c)"}\n` + fs); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { setFail(true); return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const at: Record<string, WebGLUniformLocation | null> = {}, U = (n: string) => (at[n] ??= gl.getUniformLocation(pr, n)); let id = 0;
    // Cộng dồn trong texture 16 bit rồi mới chia, để không mất chi tiết do làm tròn 8 bit. Máy không hỗ trợ thì trộn thẳng trên canvas.
    const sum = g2 && flt ? { tx: g2.createTexture(), fb: g2.createFramebuffer(), pr: make(`uniform sampler2D T;${TN}void main(){vec3 c=texture2D(T,gl_FragCoord.xy/R).rgb/fr;gl_FragColor=vec4(${tone ? "tone(c)" : "c"},1.);}`) } : null;
    draw.current = (u) => {
      cancelAnimationFrame(id); let k = 0; gl.uniform2f(U("R"), c.width, c.height);
      for (const n in u) { const v = u[n]; if (typeof v === "number") gl.uniform1f(U(n), v); else gl.uniform3f(U(n), v[0], v[1], v[2]); }
      if (sum) { gl.bindFramebuffer(gl.FRAMEBUFFER, sum.fb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      const f = () => { k++; gl.uniform1f(U("fr"), k);
        if (sum) { gl.bindFramebuffer(gl.FRAMEBUFFER, sum.fb); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.useProgram(sum.pr); gl.uniform2f(gl.getUniformLocation(sum.pr, "R"), c.width, c.height); gl.uniform1f(gl.getUniformLocation(sum.pr, "fr"), k); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.useProgram(pr); if (k < frames) id = requestAnimationFrame(f); return; }
        if (k === 1) gl.disable(gl.BLEND); else { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / k); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } gl.drawArrays(gl.TRIANGLES, 0, 3); if (k < frames) id = requestAnimationFrame(f); }; f();
    };
    const ro = new ResizeObserver(() => { const w = c.clientWidth, h = c.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio, 1.5); c.width = w * d; c.height = h * d; gl.viewport(0, 0, c.width, c.height); if (sum && g2) { g2.bindTexture(g2.TEXTURE_2D, sum.tx); g2.texImage2D(g2.TEXTURE_2D, 0, g2.RGBA16F, c.width, c.height, 0, g2.RGBA, g2.HALF_FLOAT, null); g2.texParameteri(g2.TEXTURE_2D, g2.TEXTURE_MIN_FILTER, g2.NEAREST); g2.texParameteri(g2.TEXTURE_2D, g2.TEXTURE_MAG_FILTER, g2.NEAREST); g2.bindFramebuffer(g2.FRAMEBUFFER, sum.fb); g2.framebufferTexture2D(g2.FRAMEBUFFER, g2.COLOR_ATTACHMENT0, g2.TEXTURE_2D, sum.tx, 0); g2.bindFramebuffer(g2.FRAMEBUFFER, null); } draw.current?.(cur.current); }); ro.observe(c);
    return () => { ro.disconnect(); cancelAnimationFrame(id); draw.current = null; };
  }, [fs, frames, tone]);
  const key = JSON.stringify(uni); useEffect(() => { draw.current?.(cur.current); }, [key]);
  return { cv, fail };
}
