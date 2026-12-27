/* KS STUDIO 첫 화면에 서 있는 3D 별하. 고친 뒤에는 이 폴더에서:
   npx esbuild main.js --bundle --minify --format=esm --outfile=byeolha.min.js  (three 필요) */
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeByeolha } from './model.js';
export function mount(box, opt = {}) {
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }), S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60), pm = new T.PMREMGenerator(R);
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.05; S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .55; pm.dispose();
  const L = (c, i, x, y, z) => { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); S.add(l); }; L('#fff1dc', 2.1, 4, 8, 7); L('#b79bff', 2.2, -6, 5, -6); L('#ffb0d0', .9, 6, 3, -5);
  const sh = new T.Mesh(new T.CircleGeometry(1.9, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(.04,.01,.12,.5*pow(max(0.,1.-length(u)),1.3));}' })); sh.position.y = .01; S.add(sh);
  const B = makeByeolha({ low: true, hat: opt.hat }), el = R.domElement; S.add(B.root); el.setAttribute('aria-hidden', 'true'); box.appendChild(el);
  const fit = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, opt.hat ? 3.3 : 3.1, opt.hat ? 14.8 : 13.6); cam.lookAt(0, opt.hat ? 3.0 : 2.75, 0); cam.updateProjectionMatrix(); }; fit(); new ResizeObserver(fit).observe(box);
  let on = false, last = 0, t = 0, ry = .3, to = .3, drag = null, back = 0, face = 0;
  const step = (now) => { if (!on) return; requestAnimationFrame(step); if (now - last < 24) return; const d = Math.min(.06, (now - last) / 1000); last = now; t += d; if (!drag && now > back) to = Math.sin(t * .6) * .42; ry += (to - ry) * Math.min(1, d * (drag ? 14 : 3)); B.root.rotation.y = ry; if (face && now > face) { face = 0; B.set('방긋'); } B.tick(d, t); R.render(S, cam); };
  const run = (v) => { if (v === on) return; on = v; if (on) { last = performance.now(); requestAnimationFrame(step); } };
  let seen = false; new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; run(seen && !document.hidden); }).observe(box); document.addEventListener('visibilitychange', () => run(seen && !document.hidden));
  /* 옆으로 밀면 돌고, 위아래로 밀면 화면이 그대로 움직여요 */
  box.addEventListener('pointerdown', (e) => { drag = [e.clientX, to]; }); addEventListener('pointermove', (e) => { if (drag) to = drag[1] + (e.clientX - drag[0]) * .014; }); const up = () => { if (drag) { drag = null; to = ry = Math.atan2(Math.sin(ry), Math.cos(ry)); back = performance.now() + 1500; } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  return { hop(f) { B.set(f || '신남'); face = performance.now() + 2600; B.hop(); }, bow() { B.set('신남'); face = performance.now() + 2600; to = ry = .3; back = face; B.bow(); }, lost(f) { el.addEventListener('webglcontextlost', f); } };
}
