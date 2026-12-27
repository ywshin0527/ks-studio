/* 별하 3D: KS STUDIO 대표 양 */
import * as T from 'three';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), ease = (t) => t * t * (3 - 2 * t);
/* 몽실몽실한 털: 공 표면에 작은 봉우리들을 올려요 */
function fluff(rx, ry, rz, n, amp, detail, top, bot, seed = 0) {
  let g = new T.IcosahedronGeometry(1, detail); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4);
  const D = []; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996 + seed, w = 5.5 / Math.sqrt(n) * .16, q = (k) => (Math.abs(Math.sin(i * k + seed) * 4375.5) % 1 - .5) * w * 2; const d = V(Math.cos(a) * r + q(12.9), y + q(78.2), Math.sin(a) * r + q(37.7)).normalize(); d.k = .86 + (Math.abs(Math.sin(i * 5.3 + seed) * 999) % 1) * .34; D.push(d); }
  const p = g.attributes.position, C = [], v = V(), c = new T.Color(), A = new T.Color(top), B = new T.Color(bot), R = 2.35 / Math.sqrt(n);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let h = 0, sw = 0; for (const d of D) { const q = v.distanceToSquared(d) / (R * R * d.k * d.k); if (q < 1) { const e = Math.sqrt(1 - q) * (.72 + .28 * d.k), w = Math.exp(e * 30); h += e * w; sw += w; } } h = sw ? h / sw : 0; const k = 1 - amp + amp * h; c.copy(B).lerp(A, ease(T.MathUtils.clamp(v.y * .55 + .55, 0, 1))).multiplyScalar(.62 + .38 * ease(T.MathUtils.clamp((h - .3) * 2.2, 0, 1))); C.push(c.r, c.g, c.b); p.setXYZ(i, v.x * rx * k, v.y * ry * k, v.z * rz * k); }
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const starShape = (n, R, r, rot = PI / 2) => { const s = new T.Shape(); for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, k = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } s.closePath(); return s; };
const slab = (s, d, b) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 24 }); g.center(); return g; };
/* 뿔: 굵기가 점점 가늘어지며 말리는 관 */
function hornGeo() {
  const N = 110, M = 22, P = [], C = [], I = [], a = new T.Color('#fff0a6'), b = new T.Color('#f09a22'), c = new T.Color(), pt = (t) => { const th = PI * 1.02 - t * PI * 2.55, r = .68 * (1 - t * .72); return V(.6 + Math.cos(th) * r + t * .1, -.04 + Math.sin(th) * r, t * .5); };
  for (let i = 0; i <= N; i++) { const t = i / N, o = pt(t), d = pt(t + .001).sub(pt(t - .001)).normalize(), nz = V(0, 0, 1), s = V().crossVectors(d, nz).normalize(), u = V().crossVectors(s, d), end = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - .9) / .1), 2))), rib = 1 - Math.pow(.5 + .5 * Math.cos(t * PI * 2 * 11), 5), R = (.37 * (1 - t * .68)) * (.91 + .09 * rib) * end + .001;
    for (let j = 0; j <= M; j++) { const q = j / M * PI * 2; P.push(o.x + (s.x * Math.cos(q) + u.x * Math.sin(q)) * R, o.y + (s.y * Math.cos(q) + u.y * Math.sin(q)) * R, o.z + (s.z * Math.cos(q) + u.z * Math.sin(q)) * R); c.copy(a).lerp(b, t * .8 + (1 - rib) * .5); C.push(c.r, c.g, c.b); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j; I.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/* 눈, 입, 볼 그림 (얼굴 위에 둥글게 붙여요) */
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const INK = '#24183f', el = (c, x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
const eyeOpen = (k = 1) => paint(320, 384, (c) => { c.translate(160, 192); c.scale(k, k); el(c, 0, 0, 118, 148, INK); const g = c.createRadialGradient(0, 80, 8, 0, 40, 150); g.addColorStop(0, '#ffdc7a'); g.addColorStop(.5, '#f08a24'); g.addColorStop(1, '#6b2a5a'); el(c, 0, 26, 92, 108, g); el(c, 0, 8, 47, 62, INK); el(c, 38, -58, 46, 46, '#fff'); el(c, -46, 54, 23, 23, '#fff'); c.fillStyle = '#fff'; c.beginPath(); const x = 48, y = 68, r = 24; c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); });
const stroke = (c, w) => { c.strokeStyle = INK; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; };
const eyeArc = (d) => paint(320, 384, (c) => { stroke(c, 38); c.beginPath(); c.moveTo(48, 192 + 44 * d); c.quadraticCurveTo(160, 192 - 122 * d, 272, 192 + 44 * d); c.stroke(); });
const TX = () => ({ open: eyeOpen(), big: eyeOpen(1.07), happy: eyeArc(1), sleep: eyeArc(-.75),
  cat: paint(320, 320, (c) => { stroke(c, 24); c.beginPath(); c.moveTo(82, 132); c.quadraticCurveTo(121, 200, 160, 142); c.quadraticCurveTo(199, 200, 238, 132); c.stroke(); }),
  smile: paint(320, 320, (c) => { const p = new Path2D('M64 104Q160 146 256 104Q254 248 160 252Q66 248 64 104Z'); c.fillStyle = '#8e2443'; c.fill(p); c.save(); c.clip(p); el(c, 160, 252, 74, 56, '#ff8fa0'); c.restore(); stroke(c, 22); c.stroke(p); }),
  oh: paint(320, 320, (c) => { el(c, 160, 166, 48, 58, INK); el(c, 160, 170, 29, 39, '#a82f52'); }),
  zz: paint(320, 320, (c) => { stroke(c, 22); c.beginPath(); c.moveTo(118, 146); c.quadraticCurveTo(160, 178, 202, 146); c.stroke(); }) });
export const FACES = { 방긋: ['open', 'open', 'cat'], 신남: ['happy', 'happy', 'smile'], 윙크: ['open', 'happy', 'smile'], 깜짝: ['big', 'big', 'oh'], 졸림: ['sleep', 'sleep', 'zz'] };
export function makeByeolha({ low = false } = {}) {
  const root = new T.Group(), body = new T.Group(), head = new T.Group(), dt = low ? 18 : 44; root.name = '별하'; root.add(body); body.add(head); head.position.set(0, 3.3, .1);
  const M = (o) => new T.MeshPhysicalMaterial(o), wool = M({ vertexColors: true, roughness: .82, sheen: .55, sheenRoughness: .5, sheenColor: new T.Color('#8f7cff') }), skin = M({ color: '#fff1dd', roughness: .55, clearcoat: .12, clearcoatRoughness: .6 }), pink = M({ color: '#ff9fae', roughness: .6 }), gold = M({ vertexColors: true, roughness: .3, metalness: .28, clearcoat: .7, clearcoatRoughness: .25 }), au = M({ color: '#ffc531', roughness: .5, metalness: .1, clearcoat: .25, clearcoatRoughness: .4, envMapIntensity: .6 }), hoof = M({ color: '#f5a01e', roughness: .35, metalness: .15, clearcoat: .6 }), red = M({ color: '#e8283f', roughness: .62, sheen: .6, sheenColor: new T.Color('#ff9a9a'), side: T.DoubleSide }), navy = M({ color: '#1b1046', roughness: .7, envMapIntensity: .3, specularIntensity: .2 });
  const add = (g, m, par, x = 0, y = 0, z = 0) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; par.add(k); return k; };
  const TOP = '#7f5ff5', BOT = '#2b1a86';
  /* 몸통, 꼬리, 네 발 */
  add(fluff(1.16, .92, 1.34, 30, .3, dt, TOP, BOT, .4), wool, body, 0, 1.26, -.42); const tail = add(fluff(.34, .32, .34, 9, .36, 18, TOP, BOT), wool, body, 0, 1.32, -1.86);
  const legs = []; for (const z of [.42, -1.1]) for (const x of [-.52, .52]) { const g = new T.Group(); g.position.set(x, .72, z); body.add(g); add(new T.CapsuleGeometry(.25, .3, 8, 24), skin, g, 0, -.24, 0); const h = new T.SphereGeometry(.31, 32, 20); h.scale(1, .72, 1.12); add(h, hoof, g, 0, -.5, .03); legs.push(g); }
  /* 머리 털, 얼굴, 앞머리 */
  add(fluff(1.74, 1.52, 1.5, 42, .27, dt + 6, TOP, BOT, 1.1), wool, head, 0, .2, -.2);
  const FC = V(0, -.3, .42), FR = V(1.42, 1.06, 1.16), fg = new T.SphereGeometry(1, 72, 52); fg.scale(FR.x, FR.y, FR.z); add(fg, skin, head, FC.x, FC.y, FC.z);
  /* 앞머리: 작은 털 뭉치를 이마에 송송 */
  { const G = [], put = (a, y, k, q) => { const g = new T.IcosahedronGeometry(1, low ? 10 : 18); g.deleteAttribute('uv'); const c0 = new T.Color(BOT).lerp(new T.Color(TOP), .1), c1 = new T.Color(TOP), c = new T.Color(), p = g.attributes.position, C = []; for (let i = 0; i < p.count; i++) { c.copy(c0).lerp(c1, ease(T.MathUtils.clamp(p.getY(i) * .5 + .62, 0, 1))); C.push(c.r, c.g, c.b); } g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.scale(k * 1.08, k, k * .9); g.translate(Math.sin(a) * 1.3 * q, y, .22 + Math.cos(a) * 1.14 * q); G.push(g); };
    for (const [a, y, k] of [[-1.05, .36, .36], [-.7, .55, .39], [-.24, .6, .41], [.24, .6, .41], [.7, .55, .39], [1.05, .36, .36]]) put(a, y, k, .98); for (const [a, y, k] of [[-.92, .78, .45], [-.44, .92, .5], [0, .93, .5], [.44, .92, .5], [.92, .78, .45]]) put(a, y, k, .93); for (const [a, y, k] of [[-.75, 1.2, .5], [0, 1.27, .56], [.75, 1.2, .5]]) put(a, y, k, .66); add(mergeGeometries(G), wool, head); }
  /* 얼굴에 둥글게 붙는 그림 */
  const onFace = (x, y) => { const a = (x - FC.x) / FR.x, b = (y - FC.y) / FR.y; return FC.z + FR.z * Math.sqrt(Math.max(0, 1 - a * a - b * b)); };
  const patch = (x, y, w, h, tex, up, rough = .12) => { const g = new T.PlaneGeometry(w, h, 24, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i) + x, Y = p.getY(i) + y; p.setXYZ(i, X, Y, onFace(X, Y) + up); } g.computeVertexNormals(); const m = new T.Mesh(g, M({ map: tex, transparent: true, roughness: rough, clearcoat: rough < .2 ? 1 : 0, clearcoatRoughness: .08, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; m.renderOrder = 2; head.add(m); return m; };
  const tx = TX(), eL = patch(-.67, -.2, .84, 1.0, tx.open, .012), eR = patch(.67, -.2, .84, 1.0, tx.open, .012), mo = patch(0, -.82, .6, .6, tx.cat, .012, .5), blush = paint(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, '#ff7f9ccc'); g.addColorStop(.6, '#ff7f9c88'); g.addColorStop(1, '#ff7f9c00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  patch(-.93, -.74, .52, .34, blush, .008, .8); patch(.93, -.74, .52, .34, blush, .008, .8);
  { const g = new T.SphereGeometry(.13, 28, 20); g.scale(1.15, .72, .7); add(g, M({ color: '#ff7f96', roughness: .25, clearcoat: .8 }), head, 0, -.52, onFace(0, -.52) + .04); }
  /* 뿔과 귀 */
  const HG = hornGeo(), ears = []; for (const s of [-1, 1]) { const h = add(HG, gold, head, s * 1.13, .56, .22); h.scale.set(s, 1, 1); h.rotation.set(.05, s * -.3, s * -.06);
    const e = new T.Group(); e.position.set(s * 1.3, -.4, .12); e.scale.x = s; head.add(e); const a = new T.SphereGeometry(1, 40, 28); a.scale(.62, .33, .15); a.translate(.52, 0, 0); add(a, skin, e); const b = new T.SphereGeometry(1, 32, 22); b.scale(.43, .2, .1); b.translate(.55, -.01, .085); add(b, pink, e); e.rotation.z = -.42; ears.push(e); }
  /* 이마의 별, 털에 박힌 반짝이 */
  const st = add(slab(starShape(5, .3, .155), .07, .045), au, head, 0, 1.0, 1.75); st.rotation.x = -.12;
  const tw = [], spk = (par, x, y, z, r, c, n) => { const k = add(slab(starShape(4, r, r * .28), .012, .012), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .55, roughness: .4 }), par, x, y, z); k.lookAt(par.localToWorld(V(x + n[0], y + n[1], z + n[2]))); k.castShadow = false; tw.push(k); };
  root.updateMatrixWorld(true); spk(head, -.66, .98, 1.63, .15, '#ffffff', [-.4, .1, 1]); spk(head, .66, .98, 1.63, .15, '#7de8ff', [.4, .1, 1]);
  for (const [a, b, r, c] of [[-.5, .42, .15, '#ffffff'], [.55, .3, .17, '#ffe27a'], [.0, -.1, .1, '#7de8ff']]) { const d = V(Math.sin(a), b - .3, Math.cos(a)).normalize(); spk(body, d.x * 1.17, 1.26 + d.y * .93, -.42 + d.z * 1.35, r, c, [d.x, d.y, d.z]); }
  for (const [a, y, r, c] of [[2.2, .5, .16, '#ffe27a'], [3.3, .2, .13, '#7de8ff'], [4.0, .75, .17, '#ffffff'], [2.75, .82, .13, '#ff9fd0'], [3.7, -.3, .12, '#ffe27a']]) { const q = Math.sqrt(Math.max(0, 1 - y * y * .8)), d = V(Math.sin(a) * q, y * .9, Math.cos(a) * q).normalize(); spk(head, d.x * 1.7, .2 + d.y * 1.48, -.2 + d.z * 1.46, r, c, [d.x / 1.74, d.y / 1.52, d.z / 1.5]); }
  /* 망토: 등을 덮고 옆으로 흘러내려요 */
  const NU = 48, NW = 34, cg = new T.PlaneGeometry(1, 1, NU, NW), cape = add(cg, red, body), wave = (t) => { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const u = (i % (NU + 1)) / NU * 2 - 1, w = Math.floor(i / (NU + 1)) / NW, a = u * (1.1 + w * .5), z = .2 - w * 1.95, k = Math.max(.8, Math.sqrt(Math.max(0, 1 - ((z + .42) / 1.62) ** 2))) + w * w * .1, hang = Math.abs(u) ** 3 * w, f = Math.sin(u * 10 + t * 1.7) * .06 * w + Math.sin(t * 2.3 + w * 4 + u * 2) * .04 * w; p.setXYZ(i, Math.sin(a) * (1.3 * k + f + hang * .22), 1.26 + Math.cos(a) * (1.03 * k + f) - hang * .3 - w ** 3 * .12, z - w * w * (1 - Math.abs(u)) * .12 + hang * -.1); } p.needsUpdate = true; cg.computeVertexNormals(); }; wave(0); cape.castShadow = true;
  { const g = new T.TorusGeometry(.84, .15, 18, 72); g.rotateX(PI / 2); g.scale(1, .85, .92); add(g, red, body, 0, 2.1, .02).rotation.x = .16; }
  /* KS 메달 */
  { const g = new T.Group(); g.position.set(0, 1.72, 1.08); g.rotation.x = -.16; body.add(g); const hx = (r) => starShape(3, r, r); add(slab(hx(.36), .06, .035), au, g); add(slab(hx(.285), .07, .02), navy, g, 0, 0, .03); const t = paint(256, 256, (c) => { c.fillStyle = '#fff'; c.font = 'italic 900 132px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KS', 124, 136); }), k = new T.Mesh(new T.PlaneGeometry(.52, .52), new T.MeshBasicMaterial({ map: t, transparent: true })); k.position.z = .1; g.add(k); }
  let cur = '방긋', blink = 2, hop = 0; const set = (n) => { cur = n; const f = FACES[n]; eL.material.map = tx[f[0]]; eR.material.map = tx[f[1]]; mo.material.map = tx[f[2]]; }; set(cur);
  return { root, set, hop() { if (!hop) hop = 1; }, tick(dt, t) {
    const sl = cur === '졸림', b = Math.sin(t * (sl ? 1.3 : 2.4)); body.scale.set(1 - b * .008, 1 + b * .012, 1 - b * .008); head.rotation.z = Math.sin(t * .9) * .035; head.rotation.x = sl ? .1 + b * .03 : b * .012; ears.forEach((e, i) => { e.rotation.z = -.42 + Math.sin(t * 2 + i * .6) * .07 - Math.sin(hop * PI) * .5; }); tail.rotation.y = Math.sin(t * 7) * .3; wave(t); tw.forEach((k, i) => { k.material.emissiveIntensity = .45 + .4 * Math.sin(t * 2 + i * 1.7); });
    blink -= dt; const on = blink < 0 && blink > -.13; if (blink < -.13) blink = 2 + Math.random() * 3; const f = FACES[cur]; eL.material.map = tx[on && f[0] === 'open' ? 'sleep' : f[0]]; eR.material.map = tx[on && f[1] === 'open' ? 'sleep' : f[1]];
    if (hop) { hop = Math.max(0, hop - dt * 1.7); const q = 1 - hop, y = Math.sin(q * PI); root.position.y = y * 1.3; legs.forEach((l, i) => { l.rotation.x = (i < 2 ? -1 : 1) * y * .7; }); body.scale.y *= 1 + (y - .4) * .08; } else root.position.y = 0; } };
}
