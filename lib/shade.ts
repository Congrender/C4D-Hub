"use client";
import { useEffect, useRef, useState } from "react";
/** Vẽ một fragment shader phủ kín canvas, trộn dần nhiều khung cho hết hạt. Shader có sẵn: uniform vec2 R (cỡ), float fr (số thứ tự khung). */
const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
export type Uni = Record<string, number | number[]>;
export function useShade(fs: string, uni: Uni, frames = 20) {
  const cv = useRef<HTMLCanvasElement>(null), draw = useRef<((u: Uni) => void) | null>(null), cur = useRef(uni), [fail, setFail] = useState(false); cur.current = uni;
  useEffect(() => {
    const c = cv.current!, gl = c.getContext("webgl", { antialias: false, preserveDrawingBuffer: true }); if (!gl) { setFail(true); return; }
    const pr = gl.createProgram()!;
    for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, "precision highp float;uniform vec2 R;uniform float fr;\n" + fs]] as const) { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { setFail(true); return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const at: Record<string, WebGLUniformLocation | null> = {}, U = (n: string) => (at[n] ??= gl.getUniformLocation(pr, n)); let id = 0;
    draw.current = (u) => {
      cancelAnimationFrame(id); let k = 0; gl.uniform2f(U("R"), c.width, c.height);
      for (const n in u) { const v = u[n]; if (typeof v === "number") gl.uniform1f(U(n), v); else gl.uniform3f(U(n), v[0], v[1], v[2]); }
      const f = () => { k++; gl.uniform1f(U("fr"), k); if (k === 1) gl.disable(gl.BLEND); else { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / k); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } gl.drawArrays(gl.TRIANGLES, 0, 3); if (k < frames) id = requestAnimationFrame(f); }; f();
    };
    const ro = new ResizeObserver(() => { const w = c.clientWidth, h = c.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio, 1.5); c.width = w * d; c.height = h * d; gl.viewport(0, 0, c.width, c.height); draw.current?.(cur.current); }); ro.observe(c);
    return () => { ro.disconnect(); cancelAnimationFrame(id); draw.current = null; };
  }, [fs, frames]);
  const key = JSON.stringify(uni); useEffect(() => { draw.current?.(cur.current); }, [key]);
  return { cv, fail };
}
