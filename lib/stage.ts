import type * as THREE from "three";
/** Sân khấu Three.js dùng chung cho các sandbox: khung nhìn, đèn, lưới sàn, tự đổi cỡ. */
export async function makeStage(el: HTMLElement, o: { pos: [number, number, number]; target?: [number, number, number]; fov?: number; orbit?: boolean; floor?: number }) {
  const T = await import("three");
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true });
  ren.setPixelRatio(Math.min(devicePixelRatio, 2)); el.appendChild(ren.domElement); ren.domElement.style.touchAction = "pan-y"; ren.domElement.style.display = "block";
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(o.fov ?? 32, 1, 1, 9000), target = new T.Vector3(...(o.target ?? [0, 0, 0]));
  cam.position.set(...o.pos); cam.lookAt(target);
  scene.add(new T.HemisphereLight(0xdfe8ff, 0x20242e, 1.6)); const sun = new T.DirectionalLight(0xffffff, 2.4); sun.position.set(300, 700, 500); scene.add(sun);
  const grid = new T.GridHelper(1200, 24, 0x4a5468, 0x2b3140); grid.position.y = o.floor ?? 0; scene.add(grid);
  const render = () => ren.render(scene, cam);
  let off = () => {};
  if (o.orbit !== false) { const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js"); const c = new OrbitControls(cam, ren.domElement); c.enableZoom = false; c.enablePan = false; c.maxPolarAngle = 1.6; c.target.copy(target); c.update(); c.addEventListener("change", render); off = () => c.dispose(); }
  const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; ren.setSize(w, h); cam.aspect = w / h; cam.fov = (2 * Math.atan(Math.tan(((o.fov ?? 32) * Math.PI) / 360) * Math.max(1, 1.3 / cam.aspect)) * 180) / Math.PI; cam.updateProjectionMatrix(); render(); });
  ro.observe(el);
  return { T, scene, cam, ren, target, render, dispose() { ro.disconnect(); off(); scene.traverse((x) => { const m = x as THREE.Mesh; m.geometry?.dispose?.(); }); ren.dispose(); ren.domElement.remove(); } };
}
export type Stage = Awaited<ReturnType<typeof makeStage>>;
