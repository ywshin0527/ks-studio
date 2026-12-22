/* 3D 조각 도구: 덩어리(blob), 뿔(horn), 공(ball), 깎기(lathe)… 마스코트와 훈련사가 같이 써요 */
import * as T from './lib/three.js';
const INK = '#3b2478';
const matV = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), matG = new T.MeshBasicMaterial({ vertexColors: true });
/* 테두리 선: 살짝 부풀린 뒤집힌 껍질 */
const inkMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
function hull(g, w) { const o = new T.BufferGeometry(), p = g.attributes.position.array.slice(), n = g.attributes.normal.array; for (let i = 0; i < p.length; i++) p[i] += n[i] * w; o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (g.index) o.setIndex(g.index); return o; }

const V = (x, y, z) => [x, y, z], hex = (c) => { const k = new T.Color(c); return [k.r, k.g, k.b]; };
/* prim: [시작점, 끝점, 반지름1, 반지름2, 색] */
function blob(prims, res, k, paint) {
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; prims.forEach((p) => { for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p[0][a] - p[2], p[1][a] - p[3]); hi[a] = Math.max(hi[a], p[0][a] + p[2], p[1][a] + p[3]); } }); lo = lo.map((v) => v - res * 2.5); const n = lo.map((v, a) => Math.ceil((hi[a] - v) / res) + 3);
  const pr = prims.map((p) => { const d = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]]; return { a: p[0], d, l: d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1e-9, r: p[2], q: p[3], c: hex(p[4]) }; });
  const one = (p, x, y, z) => { const X = x - p.a[0], Y = y - p.a[1], Z = z - p.a[2], t = Math.max(0, Math.min(1, (X * p.d[0] + Y * p.d[1] + Z * p.d[2]) / p.l)); return Math.hypot(X - p.d[0] * t, Y - p.d[1] * t, Z - p.d[2] * t) - p.r - (p.q - p.r) * t; };
  const sdf = (x, y, z) => { let r = 1e9; for (const p of pr) { const d = one(p, x, y, z), h = Math.max(k - Math.abs(r - d), 0) / k; r = Math.min(r, d) - h * h * k * .25; } return r; };
  const D = new Float32Array(n[0] * n[1] * n[2]), I = (x, y, z) => x + n[0] * (y + n[1] * z); for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) D[I(x, y, z)] = sdf(lo[0] + x * res, lo[1] + y * res, lo[2] + z * res);
  const P = [], Q = [], C = [], X = [], vid = new Int32Array(D.length).fill(-1), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) { const v = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => D[I(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2))]); let c = 0, s = [0, 0, 0]; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); c++; for (let q = 0; q < 3; q++) s[q] += (a >> q & 1) + ((b >> q & 1) - (a >> q & 1)) * t; } if (!c) continue;
    const p = [lo[0] + (x + s[0] / c) * res, lo[1] + (y + s[1] / c) * res, lo[2] + (z + s[2] / c) * res], e = res * .5, g = [sdf(p[0] + e, p[1], p[2]) - sdf(p[0] - e, p[1], p[2]), sdf(p[0], p[1] + e, p[2]) - sdf(p[0], p[1] - e, p[2]), sdf(p[0], p[1], p[2] + e) - sdf(p[0], p[1], p[2] - e)], l = Math.hypot(...g) || 1; vid[I(x, y, z)] = P.length / 3; P.push(...p); Q.push(g[0] / l, g[1] / l, g[2] / l);
    let w = 0, col = [0, 0, 0]; pr.forEach((q) => { const d = Math.exp(-Math.max(-.02, one(q, ...p)) * 60); w += d; for (let a = 0; a < 3; a++) col[a] += q.c[a] * d; }); col = col.map((a) => a / w); if (paint) col = paint(p, col, [g[0] / l, g[1] / l, g[2] / l]) || col; C.push(...col); }
  const quad = (a, b, c, d, f) => (f ? X.push(a, b, c, a, c, d) : X.push(a, c, b, a, d, c));
  for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) { const a = D[I(x, y, z)] < 0; if (a !== D[I(x + 1, y, z)] < 0) quad(vid[I(x, y - 1, z - 1)], vid[I(x, y, z - 1)], vid[I(x, y, z)], vid[I(x, y - 1, z)], a); if (a !== D[I(x, y + 1, z)] < 0) quad(vid[I(x - 1, y, z - 1)], vid[I(x - 1, y, z)], vid[I(x, y, z)], vid[I(x, y, z - 1)], a); if (a !== D[I(x, y, z + 1)] < 0) quad(vid[I(x - 1, y - 1, z)], vid[I(x, y - 1, z)], vid[I(x, y, z)], vid[I(x - 1, y, z)], a); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(X); return g;
}
function tint(g, c) { const k = hex(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(k, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); if (!g.index) g.setIndex([...Array(n).keys()]); return g; }
const Yax = new T.Vector3(0, 1, 0), M4 = new T.Matrix4();
/* 휘어진 뿔·갈기: 점들을 따라 가늘어져요 */
function horn(pts, r, c, seg) { const cv = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), n = seg || 10, g = new T.TubeGeometry(cv, n, r, 7, false), p = g.attributes.position, ce = new T.Vector3(); for (let i = 0; i <= n; i++) { cv.getPointAt(i / n, ce); const s = Math.pow(1 - i / n, .75) + .02; for (let j = 0; j <= 7; j++) { const q = i * 8 + j; p.setXYZ(q, ce.x + (p.getX(q) - ce.x) * s, ce.y + (p.getY(q) - ce.y) * s, ce.z + (p.getZ(q) - ce.z) * s); } } g.computeVertexNormals(); return tint(g, c); }
function ball(x, y, z, a, b, c, col, rot) { const m = Math.max(a, b, c), g = m < .04 ? new T.SphereGeometry(1, 8, 6) : m < .14 ? new T.SphereGeometry(1, 12, 8) : new T.SphereGeometry(1, 18, 12); g.scale(a, b, c); if (rot) g.rotateZ(rot); g.translate(x, y, z); return tint(g, col); }
function wing(pts, th, c, tip) { const s = new T.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelSize: .03, bevelThickness: .025, bevelSegments: 2, steps: 1 }); g.translate(0, 0, -th / 2); tint(g, c); if (tip) { const p = g.attributes.position, k = g.attributes.color, a = new T.Color(c), b = new T.Color(tip); let m = 0; for (let i = 0; i < p.count; i++) m = Math.max(m, p.getX(i)); for (let i = 0; i < p.count; i++) { const q = a.clone().lerp(b, Math.min(1, Math.pow(Math.max(0, p.getX(i) / m), 1.5))); k.setXYZ(i, q.r, q.g, q.b); } } return g; }
const mir = (g) => { const o = g.clone(); o.scale(-1, 1, 1); const i = o.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } return o; };
export { T, V, hex, blob, tint, horn, ball, wing, mir, hull, inkMat, matV, matG };
