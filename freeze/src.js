/* 프리즈 존: 수호자가 등을 돌렸을 때 달리고, 돌아보면 멈춰요 (3D, three.js)
   game.js는 이 파일을 묶은 거예요: npx esbuild src.js --bundle --minify --outfile=game.js */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const K = window.KSMini({ id: 'freeze', title: 'FREEZE ZONE', ko: '프리즈 존', start,
  rules: [['#4ade80', '<b>달리기</b> 화면을 누르고 있거나 ↑ 키. 떼면 조금 미끄러지다 멈춰요'], ['#7dd3fc', '<b>옆으로</b> 누른 채로 좌우로 끌기, 컴퓨터는 ← → 키'], ['#ff5d5d', '<b>멈춰!</b> 수호자가 돌아봤을 때 움직이면 얼어붙어요. 기둥 바로 뒤에서는 안 보여요'], ['#ffd15a', '<b>점수</b> 4미터마다 1점, 크리스털 2점, 수호자에게 닿으면 5점. 배터리가 끝나기 전에 가요']] });
const $ = K.$;
$('right').innerHTML = '<div class="score" id="rm" style="font-size:22px">1번 방</div><div class="sub" id="tm"></div>';
document.head.insertAdjacentHTML('beforeend', '<style>#sig{position:fixed;top:max(16px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2;padding:7px 22px;border-radius:99px;font-weight:700;font-size:18px;color:#04120a;background:#4ade80;pointer-events:none;white-space:nowrap}#sig.w{background:#ffc23d}#sig.r{background:#ff4b4b;color:#fff}#hid{position:fixed;left:50%;top:max(66px,calc(env(safe-area-inset-top) + 50px));transform:translateX(-50%);z-index:2;padding:5px 16px;border-radius:99px;background:#0b2a3acc;color:#9fe8ff;font-size:14px;pointer-events:none}#bat{position:fixed;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(300px,64vw);height:20px;border-radius:99px;background:#05070fcc;border:2px solid #ffffff55;overflow:hidden;z-index:2;pointer-events:none}#bat i{position:absolute;inset:0;transform-origin:0 0;background:linear-gradient(90deg,#38bdf8,#a5f3fc)}#bat.low i{background:#ff5d5d}#bat span{position:absolute;inset:0;text-align:center;font:700 12px/16px "Noto Sans KR",sans-serif;text-shadow:0 1px 3px #000}#fade{position:fixed;inset:0;background:#05060d;opacity:0;pointer-events:none;z-index:1}</style>');
document.body.insertAdjacentHTML('beforeend', '<div id="fade"></div><div id="sig" hidden></div><div id="hid" hidden>기둥 뒤에 숨었어요</div><div id="bat" hidden><i></i><span></span></div>');

let R; try { R = new T.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' }); } catch (e) { K.fail('이 기기에서는 3D 그림을 그릴 수 없어요.'); }
if (R) main();
function start() { window.__go && window.__go(); }

function main() {
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, 0.1, 160); scene.fog = new T.Fog(0x0c1a2b, 14, 95);
  const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.22;
  /* 방마다 색이 달라요: 안개, 돌, 하늘빛 */
  const THEME = [[0x10243c, 0x8ea6bd, 0x9cc8ff], [0x33220f, 0xc9a26e, 0xffd9a0], [0x1b1238, 0x9b8cc4, 0xc9b0ff], [0x0c2c26, 0x86b3a0, 0xa8ffe0], [0x331118, 0xb98a88, 0xffb3a8]];

  /* ── 돌 무늬를 직접 그려요 ── */
  function canvasTex(w, h, fn, rx, ry, color) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); if (color) t.colorSpace = T.SRGBColorSpace; return t; }
  const speck = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { const v = Math.random() > 0.5 ? 255 : 0; g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + Math.random() * a + ')'; const s = 1 + Math.random() * 5; g.fillRect(Math.random() * w, Math.random() * h, s, s * (0.4 + Math.random())); } };
  const crack = (g, w, h, n, c) => { g.strokeStyle = c; for (let i = 0; i < n; i++) { g.lineWidth = 0.8 + Math.random() * 1.4; let x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6.3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (Math.random() - 0.5) * 1.3; x += Math.cos(a) * 12; y += Math.sin(a) * 12; g.lineTo(x, y); } g.stroke(); } };
  const slab = (col) => (g, w, h) => { g.fillStyle = col ? '#8b8f98' : '#808080'; g.fillRect(0, 0, w, h); const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 128 + (Math.random() - 0.5) * 46 | 0; g.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 5) + ')'; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(i * s + 2, j * s + 2, s - 4, 3); g.fillRect(i * s + 2, j * s + 2, 3, s - 4); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(i * s, j * s + s - 3, s, 4); g.fillRect(i * s + s - 3, j * s, 4, s); } speck(g, w, h, 2600, 0.12); crack(g, w, h, 9, 'rgba(0,0,0,.4)'); };
  const brick = (g, w, h) => { g.fillStyle = '#3c3d44'; g.fillRect(0, 0, w, h); const bh = h / 6; for (let j = 0; j < 6; j++) for (let i = -1; i < 4; i++) { const v = 116 + Math.random() * 44 | 0; g.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 6) + ')'; const x = i * w / 3 + (j % 2) * w / 6; g.fillRect(x + 3, j * bh + 3, w / 3 - 6, bh - 6); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 3, j * bh + 3, w / 3 - 6, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 3, j * bh + bh - 8, w / 3 - 6, 5); } speck(g, w, h, 2600, 0.13); crack(g, w, h, 6, 'rgba(0,0,0,.45)'); };
  const plain = (g, w, h) => { g.fillStyle = '#9a9a9f'; g.fillRect(0, 0, w, h); speck(g, w, h, 3400, 0.13); crack(g, w, h, 12, 'rgba(0,0,0,.38)'); };
  const LEN = 132, fl = slab(1), floorT = canvasTex(512, 512, fl, 2, LEN / 7, true), wallT = canvasTex(512, 512, brick, LEN / 7, 1.6, true), stoneT = canvasTex(256, 256, plain, 1, 1, true);
  const bump = (t) => { const b = t.clone(); b.colorSpace = T.NoColorSpace; b.needsUpdate = true; return b; };
  const floorM = new T.MeshStandardMaterial({ map: floorT, bumpMap: bump(floorT), bumpScale: 2.2, roughness: 0.34, metalness: 0.22 });
  const wallM = new T.MeshStandardMaterial({ map: wallT, bumpMap: bump(wallT), bumpScale: 3, roughness: 0.85 });
  const stoneM = new T.MeshStandardMaterial({ map: stoneT, bumpMap: bump(stoneT), bumpScale: 2, roughness: 0.78 });
  const darkM = new T.MeshStandardMaterial({ color: 0x23283a, roughness: 0.35, metalness: 0.85 }), goldM = new T.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.3, metalness: 1 });
  const sigM = new T.MeshBasicMaterial({ color: 0x4ade80 }), sigC = new T.Color(0x35e07f), sigT = new T.Color(0x35e07f); sigM.toneMapped = false;
  const add = (p, g, m, x, y, z, sh) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (sh) { o.castShadow = sh & 1; o.receiveShadow = !!(sh & 2); } p.add(o); return o; };

  /* ── 신전 복도 ── */
  const hall = new T.Group(); scene.add(hall);
  add(hall, new T.PlaneGeometry(15, LEN), floorM, 0, 0, -LEN / 2 + 14, 2).rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const w = add(hall, new T.PlaneGeometry(LEN, 11), wallM, s * 7.5, 5.5, -LEN / 2 + 14, 2); w.rotation.y = -s * Math.PI / 2; add(hall, new T.BoxGeometry(0.5, 0.35, LEN), stoneM, s * 5.1, 0.17, -LEN / 2 + 14, 2); add(hall, new T.BoxGeometry(0.1, 0.05, LEN), sigM, s * 4.82, 0.1, -LEN / 2 + 14); }
  const nC = Math.floor(LEN / 8) * 2, M4 = new T.Matrix4(), inst = (g, m, n, f, sh) => { const o = new T.InstancedMesh(g, m, n); for (let i = 0; i < n; i++) o.setMatrixAt(i, f(i)); o.castShadow = o.receiveShadow = !!sh; o.frustumCulled = false; hall.add(o); return o; };
  const cz = (i) => 10 - (i >> 1) * 8, cx = (i) => (i % 2 ? 1 : -1) * 6.15, at = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
  const flute = (() => { const s = new T.Shape(), n = 40; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = 0.62 - 0.07 * Math.abs(Math.sin(a * 5)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s, { depth: 6.6, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.4, uv.getY(i) * 0.2); return g; })();
  inst(flute, stoneM, nC, (i) => at(cx(i), 0.7, cz(i)), 1); inst(new RoundedBoxGeometry(1.75, 0.7, 1.75, 2, 0.1), stoneM, nC, (i) => at(cx(i), 0.35, cz(i)), 1); inst(new RoundedBoxGeometry(1.8, 0.55, 1.8, 2, 0.1), stoneM, nC, (i) => at(cx(i), 7.5, cz(i)), 0);
  inst(new T.TorusGeometry(0.7, 0.06, 6, 24).rotateX(Math.PI / 2), goldM, nC, (i) => at(cx(i), 1.05, cz(i)), 0); inst(new T.TorusGeometry(0.68, 0.05, 6, 24).rotateX(Math.PI / 2), sigM, nC, (i) => at(cx(i), 6.9, cz(i)), 0);
  inst(new T.TorusGeometry(6.15, 0.42, 8, 28, Math.PI), stoneM, nC / 2, (i) => at(0, 7.7, 10 - i * 8), 0);
  const glowT = canvasTex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }, 1, 1, true);
  const motes = (() => { const n = 260, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (Math.random() - 0.5) * 13; a[i * 3 + 1] = Math.random() * 8; a[i * 3 + 2] = (Math.random() - 0.5) * 44; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const p = new T.Points(g, new T.PointsMaterial({ color: 0xcfe6ff, size: 0.09, map: glowT, transparent: true, opacity: 0.55, depthWrite: false })); p.frustumCulled = false; scene.add(p); return p; })();

  /* ── 빛 ── */
  const hemi = new T.HemisphereLight(0x9cc8ff, 0x1a1626, 1.1); scene.add(hemi);
  const moon = new T.DirectionalLight(0xbcd8ff, 1.5); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 16, bottom: -16, near: 1, far: 50 }); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.04; scene.add(moon, moon.target);
  const spot = new T.SpotLight(0xff3528, 0, 120, 0.3, 0.55, 0.6); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = 2; spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.05; scene.add(spot, spot.target);
  const coneM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { a: { value: 0 } }, vertexShader: 'varying float v;varying vec3 n,e;void main(){v=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float a;varying float v;varying vec3 n,e;void main(){float f=pow(abs(dot(n,e)),1.6);gl_FragColor=vec4(1.,.16,.1,1.)*a*f*pow(v,1.7);}' });
  const cone = new T.Mesh(new T.CylinderGeometry(0.25, 9, 40, 40, 1, true).translate(0, -20, 0).rotateX(-Math.PI / 2), coneM); scene.add(cone); cone.frustumCulled = false;

  /* ── 빛나는 점 그림 ── */
  const glow = (p, c, s, o) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.scale.setScalar(s); p.add(m); return m; };

  /* ── 수호자: 떠 있는 돌 갑옷과, 뒤로 돌아가는 머리 ── */
  const G = new T.Group(), head = new T.Group(); scene.add(G);
  add(G, new RoundedBoxGeometry(9, 1.2, 5, 3, 0.2), stoneM, 0, 0.6, 0, 3); add(G, new RoundedBoxGeometry(7, 0.9, 4, 3, 0.18), stoneM, 0, 1.6, 0, 3); add(G, new T.BoxGeometry(6.6, 0.1, 4.05), sigM, 0, 1.3, 0);
  const chest = add(G, new T.CylinderGeometry(2.5, 1.35, 3, 6, 1), stoneM, 0, 4, 0, 3); chest.rotation.y = Math.PI / 6; add(G, new T.CylinderGeometry(2.56, 2.3, 0.55, 6), darkM, 0, 5.2, 0, 1).rotation.y = Math.PI / 6;
  add(G, new T.OctahedronGeometry(0.62), sigM, 0, 4.2, 2.05).scale.set(0.8, 1.25, 0.35);
  const sho = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * 3.7, 5, 0); add(g, new RoundedBoxGeometry(1.9, 1.7, 2.3, 3, 0.3), stoneM, 0, 0, 0, 3).rotation.z = -s * 0.22; add(g, new RoundedBoxGeometry(2.05, 0.35, 2.4, 2, 0.1), goldM, s * 0.12, 0.62, 0, 1).rotation.z = -s * 0.22; add(g, new RoundedBoxGeometry(1.25, 2.5, 1.5, 3, 0.25), stoneM, s * 0.35, -2.3, 0.3, 3); add(g, new RoundedBoxGeometry(1.4, 0.3, 1.65, 2, 0.08), darkM, s * 0.35, -1.6, 0.3); G.add(g); return g; });
  head.position.set(0, 7.15, 0); G.add(head);
  add(head, new RoundedBoxGeometry(2.7, 2.5, 2.5, 4, 0.42), stoneM, 0, 0, 0, 3); add(head, new RoundedBoxGeometry(2.95, 0.5, 2.75, 3, 0.16), darkM, 0, 0.95, 0, 1); add(head, new RoundedBoxGeometry(2.2, 0.55, 0.5, 3, 0.16), stoneM, 0, -1, 1.15, 1);
  add(head, new RoundedBoxGeometry(2.25, 0.82, 0.4, 3, 0.18), new T.MeshStandardMaterial({ color: 0x07080f, roughness: 0.2, metalness: 0.6 }), 0, 0.12, 1.2);
  const eye = add(head, new RoundedBoxGeometry(1.5, 0.2, 0.2, 3, 0.09), sigM, 0, 0.12, 1.38), eyeG = glow(head, 0xffffff, 6, 0.7); eyeG.position.set(0, 0.12, 1.7);
  for (const s of [-1, 1]) { const f = add(head, new T.ConeGeometry(0.34, 2.3, 5), goldM, s * 1.55, 1.25, -0.25, 1); f.rotation.z = -s * 0.36; add(head, new T.CylinderGeometry(0.5, 0.5, 0.4, 12).rotateZ(Math.PI / 2), darkM, s * 1.4, -0.1, 0, 1); }
  add(head, new T.TorusGeometry(0.62, 0.07, 8, 32), sigM, 0, 0.05, -1.27); add(head, new T.OctahedronGeometry(0.3), sigM, 0, 0.05, -1.3).scale.z = 0.3; const backG = glow(head, 0x35e07f, 4, 0.5); backG.position.set(0, 0.05, -1.6);
  const halo = new T.Group(); halo.position.set(0, 7.1, -1.9); G.add(halo); add(halo, new T.TorusGeometry(3.5, 0.13, 8, 64), goldM, 0, 0, 0); add(halo, new T.TorusGeometry(3.1, 0.04, 6, 64), sigM, 0, 0, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = add(halo, new T.ConeGeometry(0.17, i % 3 ? 0.6 : 1.2, 4), goldM, Math.cos(a) * 3.85, Math.sin(a) * 3.85, 0); b.rotation.z = a - Math.PI / 2; }

  /* ── 정찰 로봇 (나) ── */
  const P = new T.Group(), body = new T.Group(); scene.add(P); P.add(body);
  const white = new T.MeshPhysicalMaterial({ color: 0xf3f6ff, roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.15 }), blue = new T.MeshPhysicalMaterial({ color: 0x2f7bff, roughness: 0.3, metalness: 0.3, clearcoat: 1 }), lamp = new T.MeshBasicMaterial({ color: 0x5cf2ff }); lamp.toneMapped = false;
  add(body, new T.SphereGeometry(0.46, 32, 24), white, 0, 0.78, 0, 1).scale.set(1, 0.92, 0.95); add(body, new T.TorusGeometry(0.44, 0.06, 10, 40).rotateX(Math.PI / 2), blue, 0, 0.72, 0, 1); add(body, new T.SphereGeometry(0.36, 32, 20), blue, 0, 1.24, 0, 1).scale.set(1.05, 0.85, 1);
  add(body, new T.SphereGeometry(0.35, 32, 20), white, 0, 1.28, 0.012, 1).scale.set(1.08, 0.86, 1); add(body, new T.SphereGeometry(0.3, 28, 18), new T.MeshPhysicalMaterial({ color: 0x080c18, roughness: 0.08, clearcoat: 1 }), 0, 1.27, -0.12).scale.set(1, 0.72, 0.9);
  for (const s of [-1, 1]) { add(body, new T.SphereGeometry(0.055, 14, 10), lamp, s * 0.11, 1.29, -0.375).scale.set(1, 1.35, 0.5); add(body, new T.CylinderGeometry(0.11, 0.11, 0.09, 20).rotateZ(Math.PI / 2), blue, s * 0.39, 1.28, 0, 1); add(body, new T.CapsuleGeometry(0.08, 0.2, 6, 12), white, s * 0.54, 0.74, 0, 1).rotation.z = s * 0.25; add(body, new T.TorusGeometry(0.085, 0.022, 6, 16).rotateX(Math.PI / 2), lamp, s * 0.565, 0.65, 0).rotation.z = s * 0.25; }
  add(body, new T.CylinderGeometry(0.014, 0.014, 0.28, 6), darkM, 0.16, 1.68, 0.06); add(body, new T.SphereGeometry(0.045, 12, 10), lamp, 0.16, 1.84, 0.06);
  add(body, new RoundedBoxGeometry(0.42, 0.4, 0.2, 3, 0.07), blue, 0, 0.82, 0.42, 1); add(body, new T.TorusGeometry(0.1, 0.028, 8, 24), lamp, 0, 0.84, 0.53); add(body, new T.CylinderGeometry(0.2, 0.3, 0.14, 24), darkM, 0, 0.32, 0, 1); add(body, new T.CylinderGeometry(0.17, 0.22, 0.04, 24), lamp, 0, 0.235, 0);
  const pl = new T.PointLight(0x5cf2ff, 5, 7, 1.6); pl.position.set(0, 0.35, 0); P.add(pl); const jet = glow(P, 0x5cf2ff, 1.5, 0.55); jet.position.y = 0.16;
  const ice = new T.Group(); P.add(ice); ice.visible = false; { const m = new T.MeshPhysicalMaterial({ color: 0x9fe0ff, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.5, clearcoat: 1, flatShading: true, emissive: 0x1a6fa8, emissiveIntensity: 0.45 }); const g = new T.IcosahedronGeometry(1, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const k = Math.sin(q.getX(i) * 7.1 + q.getY(i) * 13.7 + q.getZ(i) * 5.3) * 0.1 + 1; q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, q.getZ(i) * k); } g.computeVertexNormals(); add(ice, g, m, 0, 0.95, 0, 1).scale.set(0.85, 1.15, 0.85); for (let i = 0; i < 9; i++) { const a = i * 0.7, c = add(ice, new T.ConeGeometry(0.17 + (i % 3) * 0.05, 0.8 + (i % 4) * 0.25, 5), m, Math.cos(a) * 0.75, 0.32, Math.sin(a) * 0.75, 1); c.rotation.set(Math.sin(a) * 0.5, a, -Math.cos(a) * 0.5); } }
  const beam = add(scene, new T.CylinderGeometry(0.16, 0.3, 1, 12, 1, true).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, fog: false }), 0, 0, 0); beam.visible = false;

  /* ── 기둥과 크리스털 (방마다 새로) ── */
  const room = new T.Group(); scene.add(room); const pilG = new T.CylinderGeometry(0.82, 0.92, 3.1, 14, 4), pilP = pilG.attributes.position; for (let i = 0; i < pilP.count; i++) if (pilP.getY(i) > 1.4) pilP.setY(i, pilP.getY(i) - 0.35 * (0.5 + 0.5 * Math.sin(pilP.getX(i) * 4 + pilP.getZ(i) * 3))); pilG.computeVertexNormals();
  const cryM = new T.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xff9d1c, emissiveIntensity: 1.25, roughness: 0.15, metalness: 0.2, flatShading: true }), cryG = new T.OctahedronGeometry(0.34);
  let pil = [], cry = [], L = 60, st = 1, state = 'menu', phase = 'away', pt = 3, gt = 0, clock = 0, bat = 45, batM = 45, score = 0, base = 0, far = 0, vx = 0, vz = 0, yaw = 0, wantYaw = 0, fake = false, ticks = 0, end = 0, shake = 0, freeze = 0;
  const pos = P.position;
  function build(n) {
    st = n; L = Math.min(92, 54 + n * 6); room.clear(); pil = []; cry = []; const th = THEME[(n - 1) % THEME.length]; scene.fog.color.setHex(th[0]); scene.background = new T.Color(th[0]); stoneM.color.setHex(th[1]); floorM.color.setHex(th[1]); wallM.color.setHex(th[1]); hemi.color.setHex(th[2]); moon.color.setHex(th[2]);
    G.position.set(0, 0, -L - 4.5); const k = Math.round(L / 9.5);
    for (let i = 0; i < k; i++) { const x = (Math.random() - 0.5) * 6.6, z = -9 - i * (L - 15) / (k - 1) - Math.random() * 2; const pg = new T.Group(); room.add(pg); pil.push({ x, z, g: pg }); const m = add(pg, pilG, stoneM, x, 1.55, z, 3); m.rotation.y = Math.random() * 6; add(pg, new RoundedBoxGeometry(2.2, 0.3, 2.2, 2, 0.08), stoneM, x, 0.15, z, 3); add(pg, new T.TorusGeometry(0.9, 0.05, 6, 28).rotateX(Math.PI / 2), goldM, x, 0.62, z); }
    for (let i = 0; i < 6; i++) { let x, z, ok, c = 0; do { x = (Math.random() - 0.5) * 8; z = -7 - i * (L - 14) / 5.4 - Math.random() * 3; ok = pil.every((q) => Math.hypot(q.x - x, q.z - z) > 1.9); } while (!ok && ++c < 30); const g = new T.Group(); g.position.set(x, 1, z); const m = add(g, cryG, cryM, 0, 0, 0, 1); m.scale.y = 1.45; glow(g, 0xffb52e, 1.7, 0.5); room.add(g); cry.push(g); }
    pos.set(0, 0, 0); vx = vz = 0; far = 0; batM = bat = Math.max(30, 47 - n * 1.5 + (L - 60) * 0.35); ice.visible = beam.visible = false; body.visible = true; body.rotation.set(0, 0, 0); body.position.y = 0; set('away'); pt = 2.6; yaw = wantYaw = Math.PI; $('rm').textContent = n + '번 방';
  }
  const SIG = { away: [0x35e07f, '달려!', ''], warn: [0xffb01f, '멈출 준비', 'w'], watch: [0xff2a22, '멈춰!', 'r'] };
  function set(p) { phase = p; gt = 0; sigT.setHex(SIG[p][0]); const e = $('sig'); e.textContent = SIG[p][1]; e.className = SIG[p][2]; }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function hidden() { const ex = 0, ez = G.position.z; for (const q of pil) { const dx = pos.x - ex, dz = pos.z - ez, l = Math.hypot(dx, dz), t = ((q.x - ex) * dx + (q.z - ez) * dz) / (l * l); if (t > 0 && t < 1 && l * (1 - t) < 8) { if (Math.hypot(ex + dx * t - q.x, ez + dz * t - q.z) < 0.88) return true; } } return false; }

  /* ── 조종 ── */
  const keys = {}; let ptr = null, cv = $('c');
  addEventListener('keydown', (e) => { keys[e.code] = 1; if (/^Arrow|Space/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', (e) => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; ptr = null; });
  cv.addEventListener('pointerdown', (e) => { ptr = { id: e.pointerId, x0: e.clientX, x: e.clientX }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} }); cv.addEventListener('pointermove', (e) => { if (ptr && ptr.id === e.pointerId) { ptr.x = e.clientX; const d = ptr.x - ptr.x0; if (Math.abs(d) > 60) ptr.x0 = ptr.x - Math.sign(d) * 60; } });
  const off = (e) => { if (ptr && ptr.id === e.pointerId) ptr = null; }; cv.addEventListener('pointerup', off); cv.addEventListener('pointercancel', off);

  window.__go = () => { score = base = 0; K.score(0); build(1); state = 'play'; K.popup('등을 돌렸을 때 달려요'); hudOn(true); };
  function hudOn(v) { $('sig').hidden = $('bat').hidden = !v; if (!v) $('hid').hidden = true; }
  function finish(why, froze) { state = 'dead'; end = 0; freeze = froze ? 1 : 0; hudOn(false); why_ = why; if (froze) { ice.visible = true; ice.scale.setScalar(0.01); beam.visible = true; shake = 0.5; K.noise(0.5, 0.25, 5000); K.beep(1500, 0.7, 'sawtooth', 0.06, 200); } else K.beep(400, 1, 'triangle', 0.1, 60); }
  let why_ = '';
  function step(dt) {
    clock += dt; bat -= dt; gt += dt; pt -= dt;
    // 수호자
    const warnT = Math.max(0.46, 0.92 - st * 0.055);
    if (phase === 'away') { wantYaw = Math.PI; ticks -= dt; if (ticks < 0) { ticks = Math.max(0.16, Math.min(0.5, pt * 0.2)); K.beep(300, 0.06, 'triangle', 0.07, 200); } if (pt <= 0) { set('warn'); pt = warnT; fake = st > 2 && Math.random() < 0.28; K.beep(520, warnT, 'square', 0.035, 760); } }
    else if (phase === 'warn') { wantYaw = Math.PI * (fake ? 0.62 : 0.5); if (pt <= 0) { if (fake) { set('away'); pt = rnd(1, 2); } else { set('watch'); pt = rnd(1.3, 2.4 + Math.min(1, st * 0.12)); K.beep(140, 0.5, 'sawtooth', 0.09, 90); shake = 0.12; } } }
    else { wantYaw = 0; if (pt <= 0) { set('away'); const m = Math.max(1.5, 3.2 - st * 0.2); pt = rnd(m * 0.75, m * 1.35); K.beep(520, 0.25, 'sine', 0.07, 260); } }
    // 움직이기 (떼면 조금 미끄러져요)
    const run = ptr || keys.ArrowUp || keys.KeyW || keys.Space, sx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0) + (ptr ? Math.max(-1, Math.min(1, (ptr.x - ptr.x0) / 45)) : 0);
    const go = (v, w, a) => v + Math.max(-a * dt, Math.min(a * dt, w - v)); vz = go(vz, run ? 5.8 : 0, run ? 17 : 16); vx = go(vx, Math.abs(sx) > 0.12 ? sx * 4.4 : 0, 22);
    pos.z -= vz * dt; pos.x = Math.max(-4.3, Math.min(4.3, pos.x + vx * dt));
    for (const q of pil) { const dx = pos.x - q.x, dz = pos.z - q.z, d = Math.hypot(dx, dz); if (d < 1.42) { const k = 1.42 / (d || 1); pos.x = q.x + dx * k; pos.z = q.z + dz * k; } }
    const sp = Math.hypot(vx, vz), hid = hidden(); $('hid').hidden = !hid;
    if (phase === 'watch' && gt > 0.2 && sp > 0.55 && !hid) return finish('수호자에게 들켰어요', true);
    if (bat <= 0) return finish('배터리가 다 됐어요', false);
    for (const c of cry) if (c.visible && Math.hypot(c.position.x - pos.x, c.position.z - pos.z) < 1.05) { c.visible = false; base += 2; K.beep(780, 0.2, 'triangle', 0.09, 1560); }
    far = Math.max(far, -pos.z); score = base + Math.floor(Math.min(far, L) / 4); K.score(score);
    if (-pos.z >= L) { base += Math.floor(L / 4) + 5; score = base; K.score(score); K.popup(st + '번 방 통과! +5'); state = 'clear'; end = 0; sigT.setHex(0x5cf2ff); $('hid').hidden = true; [523, 659, 784, 1046].forEach((f, i) => K.beep(f, 0.3, 'triangle', 0.09, null, i * 0.1)); }
  }
  /* ── 화면 크기와 품질 ── */
  let comp = null, q = 2, sT = 0, sN = 0;
  function setup() {
    const w = innerWidth, h = innerHeight; cam.aspect = w / h; cam.fov = w < h ? 72 : 58; cam.updateProjectionMatrix(); R.setPixelRatio(Math.min(devicePixelRatio || 1, [0.6, 1, 1.5][q])); R.setSize(w, h, false);
    if (comp) { comp.renderTarget1.dispose(); comp.renderTarget2.dispose(); comp = null; }
    if (q > 0) { const s = R.getDrawingBufferSize(new T.Vector2()), rt = new T.WebGLRenderTarget(s.x, s.y, { type: T.HalfFloatType, samples: q > 1 ? 4 : 0 }); comp = new EffectComposer(R, rt); comp.addPass(new RenderPass(scene, cam)); comp.addPass(new UnrealBloomPass(new T.Vector2(s.x / 2, s.y / 2), 0.5, 0.55, 0.82)); comp.addPass(new OutputPass()); }
    const sh = q > 0; if (moon.castShadow !== sh) { moon.castShadow = spot.castShadow = sh; }
  }
  addEventListener('resize', setup); cv.addEventListener('webglcontextlost', () => K.fail('그림 연결이 끊겼어요. 새로고침해 주세요.'));
  const cp = new T.Vector3(3, 1.6, -4), look = new T.Vector3(), tv = new T.Vector3(), tl = new T.Vector3(), eyeW = new T.Vector3(); let last = performance.now(), t = 0, bank = 0;
  function frame(now) {
    const raw = (now - last) / 1000, dt = Math.min(raw, 0.05); last = now; t += dt; if (raw < 0.6) { sT += raw; if (++sN === 45) { if (sT / 45 > 0.03 && q > 0 && t > 1.5) { q--; setup(); } sT = sN = 0; } }
    if (state === 'play') step(dt); else if (state === 'menu') { gt += dt; pt -= dt; if (pt <= 0) { set(phase === 'away' ? 'warn' : phase === 'warn' ? 'watch' : 'away'); wantYaw = phase === 'away' ? Math.PI : phase === 'warn' ? Math.PI / 2 : 0; pt = phase === 'warn' ? 0.8 : 3; } }
    else if (state === 'clear') { end += dt; vz *= Math.exp(-dt * 4); pos.z -= Math.min(vz, 1) * dt; $('fade').style.opacity = end > 0.9 ? Math.min(1, (end - 0.9) * 2.4) : 0; if (end > 1.4) { build(st + 1); state = 'play'; cp.set(0, 4, 9); K.popup(st + '번 방'); } }
    else if (state === 'dead') { end += dt; if (freeze) { ice.scale.setScalar(Math.min(1, end * 5)); beam.material.opacity = Math.max(0, 0.9 - end * 1.6); beam.visible = end < 0.6; } else { body.rotation.z += (1.45 - body.rotation.z) * (1 - Math.exp(-dt * 6)); body.position.y += (-0.12 - body.position.y) * (1 - Math.exp(-dt * 6)); } if (end > 1.9) { state = 'over'; K.over(score, st + '번 방 · ' + why_); } }
    if (state !== 'clear' && +$('fade').style.opacity > 0) $('fade').style.opacity = Math.max(0, $('fade').style.opacity - dt * 2.5);
    // 수호자 움직임
    yaw += (wantYaw - yaw) * (1 - Math.exp(-dt * (phase === 'watch' ? 16 : 8))); head.rotation.y = yaw; const watching = phase === 'watch' && state !== 'clear'; head.position.y = 7.15 + Math.sin(t * 1.3) * 0.09; head.rotation.x = watching ? 0.1 : 0; sho.forEach((s, i) => { s.position.y = 5 + Math.sin(t * 1.1 + i * 2) * 0.13; }); halo.rotation.z += dt * (watching ? 1.6 : 0.25);
    sigC.lerp(sigT, 1 - Math.exp(-dt * 14)); sigM.color.copy(sigC).multiplyScalar(1.35); eyeG.material.color.copy(sigC); backG.material.color.copy(sigC); eyeG.material.opacity = Math.cos(yaw) > 0 ? 0.85 : 0; backG.material.opacity = Math.cos(yaw) < 0 ? 0.5 : 0; eyeG.scale.setScalar(watching ? 8 + Math.sin(t * 18) * 0.6 : 5); void eye;
    head.getWorldPosition(eyeW); eyeW.z += 1.7; spot.position.copy(eyeW); spot.target.position.set(pos.x, 0.5, pos.z); const on = watching && state !== 'over' ? 1 : 0; spot.intensity += (on * 75 - spot.intensity) * (1 - Math.exp(-dt * 14)); coneM.uniforms.a.value = spot.intensity / 75 * 0.13; cone.visible = spot.intensity > 4; cone.position.copy(eyeW); cone.lookAt(pos.x, 0.4, pos.z); cone.rotateY(Math.PI); { const d = eyeW.distanceTo(pos); cone.scale.set(d * 0.0085, d * 0.0085, d / 40); }
    // 로봇
    if (state !== 'dead' && state !== 'over') { body.rotation.x = -vz * 0.055; body.rotation.z += (-vx * 0.09 - body.rotation.z) * (1 - Math.exp(-dt * 10)); body.position.y = (state === 'play' && watching ? 0 : Math.sin(t * 4) * 0.045); } bank = 0.55 + Math.hypot(vx, vz) * 0.09; jet.material.opacity = state === 'dead' || state === 'over' ? 0 : bank; jet.scale.setScalar(1.3 + Math.hypot(vx, vz) * 0.12); pl.intensity = state === 'dead' && !freeze ? 0 : 5;
    for (const q of pil) if (q.z > pos.z + 1.6 && q.g.position.y > -3.4) q.g.position.y -= dt * 9; // 지나온 기둥은 바닥으로 내려가서 로봇을 가리지 않아요
    for (const c of cry) { c.children[0].rotation.y = t * 2 + c.position.x; c.position.y = 1 + Math.sin(t * 2.4 + c.position.z) * 0.13; } motes.position.set(Math.sin(t * 0.1) * 0.5, Math.sin(t * 0.17) * 0.4, pos.z - 16); if (beam.visible) { beam.position.copy(eyeW).lerp(tv.set(pos.x, 1, pos.z), 0.5); beam.lookAt(pos.x, 1, pos.z); beam.scale.z = eyeW.distanceTo(tv); }
    moon.position.set(5, 20, pos.z + 6); moon.target.position.set(0, 0, pos.z - 7);
    // 카메라: 처음에는 로봇 앞모습, 하는 동안에는 뒤에서
    if (state === 'menu') { const a = Math.sin(t * 0.25) * 0.5; tv.set(Math.sin(a) * 3.1, 1.5, 3.4 * Math.cos(a)); tl.set(0, 1.9, -6); body.rotation.y = Math.sin(t * 0.5) * 0.5 + Math.PI * 0.85; }
    else if (state === 'dead' || state === 'over') { const a = t * 0.25; tv.set(pos.x + Math.sin(a) * 2.2, 2, pos.z + 3.5); tl.set(pos.x, 1.3, pos.z - 1.5); }
    else { body.rotation.y *= Math.exp(-dt * 6); tv.set(pos.x * 0.62, 3.15, pos.z + 5.6); tl.set(pos.x * 0.5, 2.1, pos.z - 7.5); }
    const e = 1 - Math.exp(-dt * (state === 'play' ? 9 : 4)); cp.lerp(tv, e); if (state === 'play') cp.z = tv.z + (cp.z - tv.z) * 0.6; look.lerp(tl, e); if (state === 'play') look.z = tl.z; shake *= Math.exp(-dt * 7); cam.position.set(cp.x + (Math.random() - 0.5) * shake, cp.y + (Math.random() - 0.5) * shake, cp.z); cam.lookAt(look);
    if (state === 'play') { $('bat').children[0].style.transform = 'scaleX(' + Math.max(0, bat / batM) + ')'; $('bat').className = bat < 9 ? 'low' : ''; $('bat').children[1].textContent = '배터리 ' + Math.ceil(Math.max(0, bat)) + '초'; $('tm').textContent = '남은 거리 ' + Math.max(0, Math.ceil(L + pos.z)) + 'm'; }
    if (comp) comp.render(dt); else R.render(scene, cam); requestAnimationFrame(frame);
  }
  build(1); setup(); requestAnimationFrame(frame);
  window.__g = { get s() { return { state, phase, pt, score, st, z: pos.z, x: pos.x, bat, q, L, hid: hidden() }; }, set q(v) { q = v; setup(); }, build, warp(z) { pos.z = z; }, info: () => R.info.render };
}
