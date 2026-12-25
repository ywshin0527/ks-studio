/* 신전 꾸미기: 돌바닥과 벽돌 벽(빛나는 옛 글자), 깎은 결정, 빛 번짐, 빛기둥, 떠다니는 불씨. 그림은 모두 코드로 그려요 */
import { T } from './model.js';
const { texture, positionWorld, normalWorld, normalView, positionViewDirection, uv, vec2, vec3, mix, smoothstep, sin, abs, float, uniform, materialOpacity, mx_noise_float } = T.TSL;
const N = 512, rng = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
let TX = null;
/* tone = 밝기 무늬(가운데 회색이 원래 색), glow = 빛나는 글자 */
function art() {
  if (TX) return TX; const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')]; }, tex = (c) => { const k = new T.CanvasTexture(c); k.wrapS = k.wrapT = T.RepeatWrapping; k.anisotropy = 8; return k; };
  const g = (v) => 'rgb(' + [v, v, v].map((x) => Math.round(Math.max(0, Math.min(255, x)))).join() + ')', rn = rng(77);
  const block = (x, X, Y, W, H, base) => { const b = 5; x.fillStyle = g(base); x.fillRect(X, Y, W, H); x.fillStyle = 'rgba(255,255,255,.34)'; x.fillRect(X, Y, W, b * .7); x.fillRect(X, Y, b * .7, H); x.fillStyle = 'rgba(0,0,0,.34)'; x.fillRect(X, Y + H - b, W, b); x.fillRect(X + W - b, Y, b, H);
    for (let i = 0; i < W * H / 500; i++) { const s = 1 + rn() * 5; x.fillStyle = rn() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; x.beginPath(); x.ellipse(X + b + rn() * (W - 2 * b), Y + b + rn() * (H - 2 * b), s, s * .6, rn() * 3, 0, 7); x.fill(); }
    if (rn() < .38) { let px = X + W * rn(), py = Y + 3, w = 2.2; for (let i = 0; i < 7; i++) { const qx = Math.max(X + 4, Math.min(X + W - 4, px + (rn() - .5) * 26)), qy = Math.min(Y + H - 4, py + H / 8); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 1; x.beginPath(); x.moveTo(px + 2, py); x.lineTo(qx + 2, qy); x.stroke(); px = qx; py = qy; w *= .85; if (rn() < .2) break; } } };
  /* 옛 글자: 별, 달, 물결, 나무, 번개 같은 간단한 그림 */
  const glyph = (x, X, Y, s, k) => { x.save(); x.translate(X, Y); x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = s * .13; x.lineCap = x.lineJoin = 'round'; x.shadowColor = '#fff'; x.shadowBlur = s * .3; x.beginPath(); const L = (...p) => { for (let i = 0; i < p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](p[i] * s, p[i + 1] * s); };
    if (k === 0) { x.arc(0, 0, s * .42, 0, 7); L(0, -.42, 0, .42); L(-.42, 0, .42, 0); } else if (k === 1) { x.arc(0, 0, s * .42, .6, 5.6); L(-.1, 0, .1, 0); } else if (k === 2) { L(-.45, -.2, -.15, .1, .15, -.2, .45, .1); L(-.45, .15, -.15, .45, .15, .15, .45, .45); } else if (k === 3) { L(0, .45, 0, -.45); L(-.35, -.1, 0, .15, .35, -.1); L(-.25, -.4, 0, -.2, .25, -.4); } else if (k === 4) L(.15, -.45, -.2, .05, .2, .05, -.12, .45); else { L(0, -.45, .4, .3, -.4, .3, 0, -.45); x.moveTo(s * .1, s * .08); x.arc(0, s * .08, s * .1, 0, 7); } x.stroke(); x.restore(); };
  const [fc, f] = mk(), [fg, G1] = mk(), [wc, w] = mk(), [wg, G2] = mk(); for (const c of [G1, G2]) { c.fillStyle = '#000'; c.fillRect(0, 0, N, N); } f.fillStyle = w.fillStyle = g(52); f.fillRect(0, 0, N, N); w.fillRect(0, 0, N, N);
  /* 바닥: 크고 작은 돌판 */
  const U = N / 4; let k = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X = i * U + 3, Y = j * U + 3, s = U - 6, b = 108 + rn() * 44; if ((i * 3 + j * 5) % 7 === 2) { for (const q of [0, 1]) for (const r of [0, 1]) block(f, X + q * (s / 2 + 1), Y + r * (s / 2 + 1), s / 2 - 2, s / 2 - 2, 100 + rn() * 55); } else { block(f, X, Y, s, s, b); if ((i + j * 2) % 5 === 1) { G1.strokeStyle = '#999'; G1.lineWidth = 3; G1.strokeRect(X + 14, Y + 14, s - 28, s - 28); glyph(G1, X + s / 2, Y + s / 2, s * .5, k++ % 6); } } }
  /* 벽: 여섯 줄 벽돌과 글자를 새긴 띠 */
  for (let j = 0; j < 8; j++) { const H = N / 8, Y = j * H; if (j === 4) { block(w, 0, Y + 2, N, H - 4, 96); for (let i = 0; i < 8; i++) glyph(G2, i * U / 2 + U / 4, Y + H / 2, H * .62, (i * 5 + 1) % 6); G2.fillStyle = '#777'; G2.fillRect(0, Y + 5, N, 2); G2.fillRect(0, Y + H - 7, N, 2); continue; } const W = N / 4, o = j % 2 ? W / 2 : 0; for (let i = -1; i < 4; i++) { const v = 104 + ((i + 4) % 4 * 37 + j * 53) % 50; block(w, i * W + o + 2, Y + 2, W - 4, H - 4, v); } if (o) w.drawImage(wc, 0, Y, W / 2, H, N - W / 2 + 1e-3, Y, W / 2, H); }
  /* 동그란 빛 */
  const [hc, h] = mk(); { const r = h.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.5)'); r.addColorStop(.5, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); h.fillStyle = r; h.fillRect(0, 0, N, N); }
  return TX = { floor: tex(fc), floorG: tex(fg), wall: tex(wc), wallG: tex(wg), halo: tex(hc) };
}
/* 돌 재질: 정점 색에 무늬를 곱하고, 새긴 글자는 천천히 숨 쉬듯 빛나요 */
export function stoneMat(glow, uT, k) {
  const A = art(), m = new T.MeshStandardNodeMaterial({ vertexColors: true, roughness: .86 }), p = positionWorld, n = normalWorld, S = 1 / 8, fl = smoothstep(.72, .93, n.y), wx = smoothstep(.35, .65, abs(n.x).div(abs(n.x).add(abs(n.z)).add(.001))), uf = p.xz.mul(S), y = p.y.mul(S), ua = vec2(p.x.mul(S), y), ub = vec2(p.z.mul(S), y);
  const tw = mix(texture(A.wall, ua).r, texture(A.wall, ub).r, wx), tone = mix(tw, texture(A.floor, uf).r, fl), big = mx_noise_float(p.mul(.17)).mul(.16).add(1), gw = mix(texture(A.wallG, ua).r, texture(A.wallG, ub).r, wx), gl = mix(gw, texture(A.floorG, uf).r.mul(.55), fl), breath = sin(uT.mul(1.3).add(p.x.mul(.21)).add(p.z.mul(.17))).mul(.3).add(.7), patch = smoothstep(-.15, .35, mx_noise_float(p.mul(.06)));
  m.colorNode = vec3(tone.mul(1.95).mul(big)); m.emissiveNode = vec3(...new T.Color(glow).toArray()).mul(gl.mul(breath).mul(patch).mul(k || 1)); return m;
}
/* 깎은 보석: 면마다 밝기가 달라요 */
export function gem(r, h, x, y, z, tilt, c) {
  let g = new T.CylinderGeometry(r * .82, r, h, 6, 1); const top = new T.ConeGeometry(r * .82, r * 1.5, 6, 1); top.translate(0, h / 2 + r * .75, 0); g = T.mergeGeometries([g.toNonIndexed(), top.toNonIndexed()]); g.deleteAttribute('uv'); g.translate(0, h / 2, 0); g.rotateZ(tilt || 0); g.translate(x, y, z); g.computeVertexNormals();
  const P = g.attributes.normal, Q = g.attributes.position, C = [], a = new T.Color(c), w = new T.Color('#ffffff'), t = new T.Color(); for (let i = 0; i < P.count; i++) { const l = P.getX(i) * .5 + P.getY(i) * .55 + P.getZ(i) * .35, v = Math.max(0, Math.min(1, (Q.getY(i) - y) / (h + r))); t.copy(a).multiplyScalar(.5 + Math.max(0, l + .35) * .55 + v * .12).lerp(w, Math.max(0, l - .3) * .55 + v * .14); C.push(t.r, t.g, t.b); } g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
export const cluster = (c, s) => T.mergeGeometries([gem(.3 * s, 1.35 * s, 0, 0, 0, .05, c), gem(.2 * s, .85 * s, .4 * s, 0, .1 * s, -.42, c), gem(.17 * s, .7 * s, -.36 * s, 0, .16 * s, .5, c), gem(.13 * s, .45 * s, .1 * s, 0, .42 * s, -.12, '#ffffff'), gem(.14 * s, .5 * s, -.12 * s, 0, -.36 * s, .2, c)]);
/* 부드러운 빛기둥: 위로 갈수록, 가장자리로 갈수록 옅어져요 */
export function shaft(r1, r2, h, c, o) { const m = new T.MeshBasicNodeMaterial({ color: c, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, fog: false, blending: T.AdditiveBlending }); m.opacityNode = materialOpacity.mul(smoothstep(1, .15, uv().y)).mul(smoothstep(0, .06, uv().y)).mul(abs(normalView.dot(positionViewDirection)).pow(1.6)).mul(1.8); const k = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 40, 1, true), m); k.renderOrder = 4; return k; }
/* 빛 번짐과 떠다니는 불씨: 가까운 것만 카메라를 보고 그려요 */
export function glows(spots, c, low) {
  const A = art(), mat = (o) => new T.MeshBasicMaterial({ map: A.halo, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false }), pg = new T.PlaneGeometry(1, 1), nh = low ? 10 : 20, nd = low ? 26 : 70, H = new T.InstancedMesh(pg, mat(.5), nh), D = new T.InstancedMesh(pg, mat(.95), nd), g = new T.Group(), M = new T.Matrix4(), v = new T.Vector3(), s = new T.Vector3(), rn = rng(5), S = Array.from({ length: nd }, () => [rn() * 26, rn() * 6, rn() * 26, .4 + rn() * .9, rn() * 6.3, .07 + rn() * .12]); H.frustumCulled = D.frustumCulled = false; H.renderOrder = D.renderOrder = 5; g.add(H, D);
  let near = [], last = -9; return { g, tick(t, cam, x, y, z) {
    if (Math.abs(t - last) > .5) { last = t; near = spots.map((p) => [Math.hypot(p[0] - x, p[2] - z), p]).sort((a, b) => a[0] - b[0]).slice(0, nh); }
    for (let i = 0; i < nh; i++) { const p = near[i], q = p ? p[1][3] * (1 + Math.sin(t * 2.1 + p[1][0]) * .07) * Math.max(0, Math.min(1, (62 - p[0]) / 20)) : 0; M.compose(v.set(p ? p[1][0] : 0, p ? p[1][1] : 0, p ? p[1][2] : 0), cam.quaternion, s.setScalar(q || 1e-4)); H.setMatrixAt(i, M); } H.instanceMatrix.needsUpdate = true;
    const w = (a, b) => ((a - b + 13) % 26 + 26) % 26 + b - 13; for (let i = 0; i < nd; i++) { const d = S[i], py = (d[1] + t * d[3] * .5) % 6; M.compose(v.set(w(d[0], x) + Math.sin(t * d[3] + d[4]) * .6, y + py, w(d[2], z) + Math.cos(t * d[3] * .8 + d[4]) * .6), cam.quaternion, s.setScalar(d[5] * 2.2 * Math.sin(py / 6 * Math.PI) + 1e-4)); D.setMatrixAt(i, M); } D.instanceMatrix.needsUpdate = true;
  }, kill() { pg.dispose(); H.material.dispose(); D.material.dispose(); H.dispose(); D.dispose(); } };
}
