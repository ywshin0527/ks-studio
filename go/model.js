/* 마스코트를 3D로 만들어요.
   1) 그림 친구: SVG를 부위별로 나눠 풍선처럼 부풀려요. 색·얼굴은 원래 그림 그대로예요.
   2) 멋진 친구 12종과 훈련사: 부드러운 덩어리(SDF)로 직접 조각해요. */
import * as T from './lib/three.js';
const INK = '#3b2478';

/* ═════ 1. 그림 → 3D ═════ */
const HID = '.evoAu,.tw,.dbeam,.aura,.zap,.bbEh,.bbEs,.bbMh,.bbMo,defs';
let holder;
function shapePath(el) {
  const n = (a) => +el.getAttribute(a) || 0, p = new Path2D(), t = el.tagName.toLowerCase();
  if (t === 'path') return new Path2D(el.getAttribute('d'));
  if (t === 'ellipse') p.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, 7); else if (t === 'circle') p.arc(n('cx'), n('cy'), n('r'), 0, 7);
  else if (t === 'rect') { const r = Math.min(n('rx') || n('ry'), n('width') / 2, n('height') / 2); p.roundRect(n('x'), n('y'), n('width'), n('height'), r); }
  else if (t === 'polygon' || t === 'polyline') return new Path2D('M' + el.getAttribute('points') + (t === 'polygon' ? 'Z' : '')); else if (t === 'text') { const b = el.getBBox(); p.rect(b.x, b.y, b.width, b.height); } else if (t === 'line') { p.moveTo(n('x1'), n('y1')); p.lineTo(n('x2'), n('y2')); } else return null;
  return p;
}
const inh = (el, a) => { for (let e = el; e && e.getAttribute; e = e.parentNode) { const v = (e.style && e.style.getPropertyValue(a)) || e.getAttribute(a); if (v) return v; } return ''; };
const GX = 128, U0 = -54, US = 228 / GX; // 그림 좌표 → 128칸 격자
const cvM = document.createElement('canvas'); cvM.width = cvM.height = GX; const cxM = cvM.getContext('2d', { willReadFrequently: true });
function mask(path, m, line) { cxM.setTransform(1, 0, 0, 1, 0, 0); cxM.clearRect(0, 0, GX, GX); cxM.setTransform(m.a / US, m.b / US, m.c / US, m.d / US, (m.e - U0) / US, (m.f - U0) / US); cxM.fillStyle = cxM.strokeStyle = '#000'; if (line) { cxM.lineWidth = line; cxM.lineCap = cxM.lineJoin = 'round'; cxM.stroke(path); } else cxM.fill(path); const d = cxM.getImageData(0, 0, GX, GX).data, o = new Float32Array(GX * GX); let n = 0; for (let i = 0; i < o.length; i++) { o[i] = d[i * 4 + 3] / 255; n += o[i]; } o.area = n; return o; }
function inflate(m) { // ∇²φ=-4 를 풀면 동그라미는 정확히 공이 돼요
  let x0 = GX, x1 = 0, y0 = GX, y1 = 0; for (let y = 1; y < GX - 1; y++) for (let x = 1; x < GX - 1; x++) if (m[y * GX + x] >= .5) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const p = new Float32Array(GX * GX), n = Math.min(170, 24 + Math.max(x1 - x0, y1 - y0) * 1.6); for (let k = 0; k < n; k++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * GX + x; if (m[i] >= .5) p[i] += 1.84 * ((p[i - 1] + p[i + 1] + p[i - GX] + p[i + GX] + 4) / 4 - p[i]); }
  for (let i = 0; i < p.length; i++) p[i] = Math.sqrt(Math.max(0, p[i])) * US; return p;
}
function hue(cx, w, h) { const d = cx.getImageData(0, 0, w, h), a = d.data, c = Math.cos(2.5), s = Math.sin(2.5); for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], b = a[i + 2]; if (Math.max(r, g, b) - Math.min(r, g, b) < 26 || r + g + b < 260) continue; a[i] = r * (.213 + c * .787 - s * .213) + g * (.715 - c * .715 - s * .715) + b * (.072 - c * .072 + s * .928); a[i + 1] = r * (.213 - c * .213 + s * .143) + g * (.715 + c * .285 + s * .14) + b * (.072 - c * .072 - s * .283); a[i + 2] = r * (.213 - c * .213 - s * .787) + g * (.715 - c * .715 + s * .715) + b * (.072 + c * .928 + s * .072); } cx.putImageData(d, 0, 0); }
const ser = new XMLSerializer();
function wrapped(el, fix) { let s = el.cloneNode(false); s.removeAttribute('class'); if (el.tagName === 'text') s.textContent = el.textContent; if (fix) fix(s); for (let e = el.parentNode; e && e.tagName.toLowerCase() !== 'svg'; e = e.parentNode) { const g = e.cloneNode(false); g.removeAttribute('class'); g.appendChild(s); s = g; } return ser.serializeToString(s).replace(/ xmlns="[^"]*"/g, ''); }
async function fromSVG(txt, shiny) {
  if (!holder) { holder = document.createElement('div'); holder.style.cssText = 'position:fixed;left:-999px;top:0;width:10px;height:10px;overflow:hidden;visibility:hidden'; document.body.appendChild(holder); }
  holder.innerHTML = txt; const svg = holder.querySelector('svg'); svg.setAttribute('width', 100); svg.setAttribute('height', 100); const base = svg.getScreenCTM ? svg.getScreenCTM().inverse() : null;
  const defs = [...svg.querySelectorAll('defs')].map((d) => d.innerHTML).join(''), its = [];
  svg.querySelectorAll('path,ellipse,circle,rect,polygon,polyline,line,text').forEach((el) => {
    if (el.closest(HID)) return; const f = inh(el, 'fill') || '#000', s = inh(el, 'stroke'), sw = +inh(el, 'stroke-width') || 1, op = (+inh(el, 'opacity') || 1); if (el.tagName === 'ellipse' && +el.getAttribute('cy') >= 114 && f === '#000') return;
    const p = shapePath(el); if (!p) return; const m = base.multiply(el.getScreenCTM()), it = { el, p, m, f, s: s && s !== 'none' ? s : '', sw, op }; it.fill = f !== 'none'; it.mask = mask(p, m, it.fill ? 0 : sw); it.area = it.mask.area; if (it.area > 1.5) its.push(it);
  });
  holder.innerHTML = '';
  const N = GX * GX, U = new Uint8Array(N), solids = []; let body = null;
  its.forEach((it) => { it.solid = it.fill && it.s && it.el.tagName !== 'text' && it.op > .7 && it.area * US * US > 95; if (it.solid && (!body || it.area > body.area)) body = it; });
  its.forEach((it) => { if (it.solid) for (let i = 0; i < N; i++) if (it.mask[i] >= .5) U[i] = 1; });
  its.forEach((it) => { if (it.solid || it.op < .7 || it.el.tagName === 'text') return; let out = 0; for (let i = 0; i < N; i++) if (it.mask[i] >= .5 && !U[i]) out++; if (out > it.area * .55 && it.area > 5) it.solid = true; });
  if (!body) body = its[0];
  its.forEach((it) => { if (it.solid) { it.dec = []; solids.push(it); return; } let best = null; for (let k = solids.length - 1; k >= 0; k--) { let o = 0; const q = solids[k].mask; for (let i = 0; i < N; i++) if (it.mask[i] >= .5 && q[i] >= .5) o++; if (o > it.area * .45) { best = solids[k]; break; } if (o > it.area * .15 && !best) best = solids[k]; } if (best) best.dec.push(it); });
  /* 부위마다 앞뒤 위치와 두께 */
  const front = new Float32Array(N).fill(-1e3), bi = solids.indexOf(body);
  solids.forEach((it, k) => {
    const h = inflate(it.mask), z = it.zf = new Float32Array(N), b = it.zb = new Float32Array(N); let o = 0, sp = 0, top = 0; for (let i = 0; i < N; i++) { top = Math.max(top, h[i]); if (it.mask[i] >= .5 && front[i] > -500) { o++; sp += front[i]; } }
    const fr = o / it.area, mean = o ? sp / o : 0, big = it.area > body.area * .3, cap = it === body ? 1e3 : k < bi ? (big ? 13 : 11) : big ? 26 : 13, sq = (v) => (top > cap ? v * cap / top : v); let c = 0;
    if (k < bi) c = big ? -13 : -3; else if (it !== body) c = big ? mean * .3 : mean * .82;
    it.emb = k > bi && fr > .8; it.fine = it.area * US * US < 700;
    for (let i = 0; i < N; i++) { const v = sq(h[i]) * (it === body ? .84 : .9); if (it.emb) { const p = front[i] > -500 ? front[i] : mean; z[i] = p + .4 + Math.min(9, v * .55); b[i] = p - 3; } else { z[i] = c + v; b[i] = c - v * .92; } }
    it.c = c; for (let i = 0; i < N; i++) if (it.mask[i] >= .5) front[i] = Math.max(front[i], z[i]);
  });
  /* 그림 한 장(아틀라스)에 부위들을 펼쳐요 */
  const px = 3.6, W = 1024; let ax = 2, ay = 2, row = 0, inner = ''; const cell = (it, plain) => {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let y = 0; y < GX; y++) for (let x = 0; x < GX; x++) if (it.mask[y * GX + x] > .02) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const u = U0 + (x0 - 1.5) * US, v = U0 + (y0 - 1.5) * US, w = (x1 - x0 + 4) * US, h = (y1 - y0 + 4) * US, k = Math.min(px, (W - 4) / w), pw = Math.ceil(w * k), ph = Math.ceil(h * k); if (ax + pw + 2 > W) { ax = 2; ay += row + 3; row = 0; }
    inner += '<svg x="' + ax + '" y="' + ay + '" width="' + pw + '" height="' + ph + '" viewBox="' + [u, v, pw / k, ph / k].join(' ') + '">' + (it.fill ? wrapped(it.el, (e) => { e.setAttribute('stroke', it.f); e.setAttribute('stroke-width', Math.max(6, it.sw * 1.8)); }) : wrapped(it.el, (e) => e.setAttribute('stroke-width', it.sw + 5))) + (plain ? '' : it.dec.map((d) => wrapped(d.el)).join('')) + '</svg>';
    const c = { x: ax - u * k, y: ay - v * k, k }; ax += pw + 3; row = Math.max(row, ph); return c; };
  solids.forEach((it) => { it.cf = cell(it); it.cb = it.dec.length && !it.emb ? cell(it, true) : it.cf; }); const H = Math.ceil((ay + row + 4) / 4) * 4;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + W + '" height="' + H + '"><defs>' + defs + '</defs>' + inner + '</svg>'); await img.decode();
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: !!shiny }); cx.drawImage(img, 0, 0); if (shiny) hue(cx, W, H);
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4;
  const g = solids.map((it) => mesh(it, W, H)).filter(Boolean), geo = T.mergeGeometries(g); geo.computeBoundingBox(); const bb = geo.boundingBox, by = body.zf;
  /* 발바닥을 0에, 키를 1로 */
  const hh = bb.max.y - bb.min.y, k = 1 / hh; geo.translate(0, -bb.min.y, 0); geo.scale(k, k, k); const mat = new T.MeshStandardMaterial({ map: tex, roughness: .68, metalness: 0 });
  return { kind: 'puff', geo, mat, out: hull(geo, 1.15 * k), wide: (bb.max.x - bb.min.x) * k };
}
function soft(m) { let a = m; for (let k = 0; k < 2; k++) { const o = new Float32Array(a.length); for (let y = 1; y < GX - 1; y++) for (let x = 1; x < GX - 1; x++) { const i = y * GX + x; o[i] = (a[i] * 4 + (a[i - 1] + a[i + 1] + a[i - GX] + a[i + GX]) * 2 + a[i - GX - 1] + a[i - GX + 1] + a[i + GX - 1] + a[i + GX + 1]) / 16; } a = o; } return a; }
function mesh(it, W, H) {
  const step = it.fine ? 1 : 2, P = [], NRM = [], UV = [], IX = [], key = new Map(), m = it.fine ? it.mask : soft(it.mask), at = (x, y) => m[y * GX + x] || 0, pos = [], side = it.emb ? [0] : [0, 1];
  const vert = (s, x, y, rim) => { const k = s + ':' + x.toFixed(3) + ':' + y.toFixed(3); let i = key.get(k); if (i !== undefined) return i; const xi = Math.min(GX - 2, Math.floor(x)), yi = Math.min(GX - 2, Math.floor(y)), fx = x - xi, fy = y - yi, Z = s ? it.zb : it.zf, smp = () => (Z[yi * GX + xi] * (1 - fx) + Z[yi * GX + xi + 1] * fx) * (1 - fy) + (Z[(yi + 1) * GX + xi] * (1 - fx) + Z[(yi + 1) * GX + xi + 1] * fx) * fy, z = rim ? (it.emb ? smp() - 2.4 : it.c) : Z[yi * GX + xi]; i = P.length / 3; const u = U0 + (x + .5) * US, v = U0 + (y + .5) * US, c = s ? it.cb : it.cf; P.push(u - 60, 116 - v, z); UV.push((c.x + u * c.k) / W, (c.y + v * c.k) / H); pos.push((rim ? 'r' : s) + ':' + x.toFixed(3) + ':' + y.toFixed(3)); key.set(k, i); return i; };
  for (let y = 0; y < GX - step; y += step) for (let x = 0; x < GX - step; x += step) {
    const c = [[x, y], [x + step, y], [x + step, y + step], [x, y + step]], v = c.map((q) => at(q[0], q[1])); if (v.every((q) => q < .5)) continue; const poly = [];
    for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4], va = v[k], vb = v[(k + 1) % 4]; if (va >= .5) poly.push([a[0], a[1], false]); if ((va >= .5) !== (vb >= .5)) { const lo = va < vb, t0 = (.5 - (lo ? va : vb)) / Math.abs(vb - va), p = lo ? a : b, q = lo ? b : a; poly.push([p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0, true]); } }
    for (const s of side) { const id = poly.map((q) => vert(s, q[0], q[1], q[2])); for (let k = 1; k < id.length - 1; k++) s ? IX.push(id[0], id[k], id[k + 1]) : IX.push(id[0], id[k + 1], id[k]); }
  }
  if (!IX.length) return null; const acc = new Map(), n = [0, 0, 0]; const cross = (a, b, c) => { const ax = P[b * 3] - P[a * 3], ay = P[b * 3 + 1] - P[a * 3 + 1], az = P[b * 3 + 2] - P[a * 3 + 2], bx = P[c * 3] - P[a * 3], by = P[c * 3 + 1] - P[a * 3 + 1], bz = P[c * 3 + 2] - P[a * 3 + 2]; n[0] = ay * bz - az * by; n[1] = az * bx - ax * bz; n[2] = ax * by - ay * bx; };
  for (let i = 0; i < IX.length; i += 3) { cross(IX[i], IX[i + 1], IX[i + 2]); for (let k = 0; k < 3; k++) { const q = pos[IX[i + k]]; let a = acc.get(q); if (!a) acc.set(q, a = [0, 0, 0]); a[0] += n[0]; a[1] += n[1]; a[2] += n[2]; } }
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; a[0] /= l; a[1] /= l; a[2] /= l; }; acc.forEach(norm); /* 옆면 주름을 펴요 */
  for (let it2 = 0; it2 < (it.fine ? 2 : 4); it2++) { const nx = new Map(); for (let i = 0; i < IX.length; i += 3) { const a = acc.get(pos[IX[i]]), b = acc.get(pos[IX[i + 1]]), c = acc.get(pos[IX[i + 2]]), sx = a[0] + b[0] + c[0], sy = a[1] + b[1] + c[1], sz = a[2] + b[2] + c[2]; for (let k = 0; k < 3; k++) { const q = pos[IX[i + k]]; let v = nx.get(q); if (!v) nx.set(q, v = [0, 0, 0]); v[0] += sx; v[1] += sy; v[2] += sz; } } nx.forEach((v, q) => { norm(v); acc.set(q, v); }); }
  pos.forEach((q) => { const a = acc.get(q) || [0, 0, 1], l = Math.hypot(a[0], a[1], a[2]) || 1; NRM.push(a[0] / l, a[1] / l, a[2] / l); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NRM, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(IX); return g;
}
/* 테두리 선: 살짝 부풀린 뒤집힌 껍질 */
const inkMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
function hull(g, w) { const o = new T.BufferGeometry(), p = g.attributes.position.array.slice(), n = g.attributes.normal.array; for (let i = 0; i < p.length; i++) p[i] += n[i] * w; o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (g.index) o.setIndex(g.index); return o; }

/* ═════ 2. 덩어리로 조각하기 ═════ */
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
function ball(x, y, z, a, b, c, col, rot) { const g = new T.SphereGeometry(1, 14, 10); g.scale(a, b, c); if (rot) g.rotateZ(rot); g.translate(x, y, z); return tint(g, col); }
function wing(pts, th, c, tip) { const s = new T.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelSize: .03, bevelThickness: .025, bevelSegments: 2, steps: 1 }); g.translate(0, 0, -th / 2); tint(g, c); if (tip) { const p = g.attributes.position, k = g.attributes.color, a = new T.Color(c), b = new T.Color(tip); let m = 0; for (let i = 0; i < p.count; i++) m = Math.max(m, p.getX(i)); for (let i = 0; i < p.count; i++) { const q = a.clone().lerp(b, Math.min(1, Math.pow(Math.max(0, p.getX(i) / m), 1.5))); k.setXYZ(i, q.r, q.g, q.b); } } return g; }
const mir = (g) => { const o = g.clone(); o.scale(-1, 1, 1); const i = o.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } return o; };
const BEAST = {
  hwagalgi: { k: 'horse', a: '#7f1d1d', b: '#fca55a', m: '#ff7a1a', m2: '#ffd84d', eye: '#ffd84d', hoof: '#2b1230' },
  cheonmaru: { k: 'horse', a: '#f4f1ff', b: '#d9ccff', m: '#a5b4fc', m2: '#ffffff', eye: '#60a5fa', hoof: '#fbbf24', wing: ['#ffffff', '#b9a5ff'], horn: 0 },
  gaonppul: { k: 'horse', a: '#8a5a34', b: '#f0dcb4', m: '#4fae5c', m2: '#b6f09c', eye: '#86efac', hoof: '#3b2a1c', ant: '#d9b77e', short: 1 },
  seorineuk: { k: 'wolf', a: '#5b8fd6', b: '#eef8ff', m: '#c9efff', m2: '#ffffff', eye: '#7df9ff', hoof: '#dff4ff' },
  gangcheol: { k: 'wolf', a: '#59617d', b: '#c9d1e6', m: '#ffd84d', m2: '#fff6b0', eye: '#ffe95e', hoof: '#2a2f45', mech: 1 },
  noeho: { k: 'cat', a: '#f5b93b', b: '#fff6dc', m: '#fff27a', m2: '#ffffff', eye: '#7df9ff', hoof: '#fff6dc', stripe: '#3a2a6b' },
  bamgeurim: { k: 'cat', a: '#2b2358', b: '#4b3f8c', m: '#c084fc', m2: '#f5d0fe', eye: '#f0abfc', hoof: '#1c1640', stars: 1 },
  bawigom: { k: 'bear', a: '#7a6a5c', b: '#d8c5a6', m: '#8fa38b', m2: '#7ed67a', eye: '#fde68a', hoof: '#4c4038' },
  bihwaryong: { k: 'drake', a: '#c92f3a', b: '#ffd9a0', m: '#ffb02e', m2: '#fff0a0', eye: '#ffe14d', hoof: '#3a1420', wing: ['#8f1d33', '#ff9a3d'] },
  padoryong: { k: 'drake', a: '#1d6fb8', b: '#c8f5ff', m: '#4fe0e8', m2: '#d6ffff', eye: '#a5f3fc', hoof: '#0f3b66', fin: 1 },
  eunharyong: { k: 'drake', a: '#3b2a8f', b: '#ffc9f3', m: '#ff9df0', m2: '#fff2a8', eye: '#fff2a8', hoof: '#fff2a8', wing: ['#5a3fd0', '#ff9df0'], stars: 1, long: 1 },
  pokpungmae: { k: 'bird', a: '#3f4f9e', b: '#fff7de', m: '#ffd84d', m2: '#fff6b0', eye: '#ffd84d', hoof: '#f59e0b', wing: ['#33408a', '#ffe26a'] },
};
const matV = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), matG = new T.MeshBasicMaterial({ vertexColors: true });
function shinyC(b) { const o = Object.assign({}, b); for (const k in o) { const f = (c) => { const q = new T.Color(c), h = {}; q.getHSL(h); q.setHSL((h.h + .42) % 1, Math.min(1, h.s * 1.1), h.l); return '#' + q.getHexString(); }; if (typeof o[k] === 'string' && o[k][0] === '#') o[k] = f(o[k]); else if (Array.isArray(o[k])) o[k] = o[k].map(f); } return o; }
function beast(id, st, sh) {
  let b = BEAST[id]; if (sh) b = shinyC(b); const K = b.k, G = 1 + st * .28, body = [], solid = [], glow = [], legs = [], wings = [], A = b.a, B = b.b;
  const S = { horse: { leg: 1.02, w: .3, len: .56, neck: [0, .62, .4], sn: .3, sr: [.15, .1], hr: .2, lr: .1 }, wolf: { leg: .72, w: .27, len: .5, neck: [0, .34, .36], sn: .27, sr: [.14, .08], hr: .23, lr: .1 }, cat: { leg: .7, w: .3, len: .58, neck: [0, .27, .38], sn: .13, sr: [.15, .12], hr: .25, lr: .125 }, bear: { leg: .62, w: .44, len: .52, neck: [0, .22, .42], sn: .2, sr: [.16, .12], hr: .3, lr: .19 }, drake: { leg: .66, w: .34, len: b.long ? .8 : .52, neck: [0, b.long ? .8 : .62, b.long ? .62 : .42], sn: .27, sr: [.17, .11], hr: .24, lr: .14 }, bird: { leg: .5, w: .36, len: .3, neck: [0, .36, .2], sn: 0, sr: [.1, .1], hr: .27, lr: .08 } }[K];
  S.hr *= 1.22; S.sr = S.sr.map((v) => v * 1.16); S.sn *= 1.06; S.lr *= K === 'bear' ? 1 : .86; const y = S.leg + S.w * .55, L = S.len, w = S.w, ch = [0, y + (K === 'bird' ? .12 : .03), L], hp = [0, y, -L], n = [ch[0], ch[1] + S.neck[1], ch[2] + S.neck[2]], hd = n;
  body.push([ch, [0, y - .03, 0], w * 1.08, w * .92, A], [[0, y - .03, 0], hp, w * .92, w, A], [[0, y - w * .42, L * .8], [0, y - w * .36, -L * .6], w * .72, w * .6, B]);
  if (K === 'drake' && b.long) { const m = [0, (ch[1] + n[1]) / 2 + .02, ch[2] + S.neck[2] * .85]; body.push([ch, m, w * .72, w * .52, A], [m, n, w * .52, w * .46, A]); } else body.push([ch, n, w * (K === 'horse' ? .8 : .85), S.hr * .72, A], [[0, ch[1] - .02, ch[2] + w * .55], [0, n[1] - .14, n[2] + .05], w * .5, S.hr * .5, B]);
  body.push([hd, [0, hd[1] + .02, hd[2] + .06], S.hr, S.hr * .94, A]); const sy = hd[1] - (K === 'horse' ? .12 : .06), sz = hd[2] + S.hr * .75; if (S.sn) body.push([[0, sy, sz - .06], [0, sy - (K === 'horse' ? .12 : .04), sz + S.sn], S.sr[0], S.sr[1], K === 'horse' ? A : B], [[0, sy + .05, sz - .05], [0, sy + (K === 'horse' ? -.05 : .02), sz + S.sn - .02], S.sr[0] * .85, S.sr[1] * .75, A]);
  /* 꼬리 */
  const tl = K === 'cat' ? [[0, y + .05, -L - .1], [0, y - .05, -L - .5], [0, y + .25, -L - .85], [0, y + .55, -L - .8]] : K === 'drake' ? [[0, y, -L], [0, y - .22, -L - .55], [0, y - .3, -L - 1.05], [0, y - .05, -L - 1.5 - (b.long ? .5 : 0)]] : null;
  if (tl) for (let i = 0; i < 3; i++) body.push([tl[i], tl[i + 1], K === 'cat' ? .075 : [.26, .18, .11][i], K === 'cat' ? .07 : [.18, .11, .04][i], i === 2 && K === 'cat' ? b.m : A]);
  const sp = hex(b.stripe || '#000'), wh = hex('#ffffff'), pk = hex('#ff9df0'), paint = b.stripe ? (p, c) => { const s = Math.sin(p[2] * 15 + Math.sin(p[1] * 9) * 1.3 + Math.abs(p[0]) * 5), up = p[1] > y - w * .35 || p[2] < -L; const f = up && !(p[2] > hd[2] + .1 && p[1] < hd[1] + .05) ? Math.max(0, Math.min(1, (s - .42) / .3)) : 0; return c.map((v, i) => v + (sp[i] - v) * f); } : b.stars ? (p, c, q) => { const v = Math.sin(p[0] * 9 + 2) * Math.sin(p[1] * 8 + p[2] * 3) * .5 + .5; return q[1] > -.2 ? [0, 1, 2].map((i) => c[i] + (pk[i] - c[i]) * v * v * (b.long ? .42 : .3)) : c; } : null;
  const eye = (gx, gy, gz, s) => { const e = [ball(gx, gy, gz, .07 * s, .062 * s, .045 * s, '#1d1238', -.32), ball(gx - .004, gy - .004, gz + .03 * s, .044 * s, .044 * s, .022 * s, b.eye, -.3), ball(gx - .012, gy - .004, gz + .046 * s, .017 * s, .032 * s, .01 * s, '#1d1238')], h = ball(gx + .016 * s, gy + .022 * s, gz + .05 * s, .014 * s, .014 * s, .008 * s, '#ffffff'), br = ball(gx + .005, gy + .064 * s, gz + .012, .085 * s, .02 * s, .05 * s, A, .34); solid.push(e[0], mir(e[0]), br, mir(br)); glow.push(e[1], mir(e[1]), e[2], mir(e[2]), h, ball(-gx + .016 * s, gy + .022 * s, gz + .05 * s, .014 * s, .014 * s, .008 * s, '#ffffff')); };
  eye(S.hr * .6, hd[1] + .05, hd[2] + S.hr * .82, K === 'bear' ? .95 : 1.2);
  if (S.sn) solid.push(ball(0, sy + (K === 'horse' ? -.09 : .035), sz + S.sn + S.sr[1] * (K === 'cat' ? .93 : .76), .055, .036, .03, '#22143f'));
  const both = (g, t) => { (t || solid).push(g, mir(g)); }, ear = K === 'horse' ? .22 : K === 'wolf' ? .27 : .15, hx = S.hr * .55, hy = hd[1] + S.hr * .72;
  if (K === 'cat' || K === 'bear') { both(ball(hx * 1.25, hy + .06, hd[2] - .02, .1, .11, .05, A)); both(ball(hx * 1.25, hy + .06, hd[2] + .025, .06, .07, .03, b.b)); } else if (K !== 'drake' && K !== 'bird') { both(horn([[hx, hy - .05, hd[2] - .02], [hx * 1.2, hy + ear * .5, hd[2] - .03], [hx * 1.25, hy + ear, hd[2] - .05]], .085, A)); }
  /* 갈기·등 불꽃: 진화할수록 길어져요 */
  const mane = (from, to, n, len, r, back) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), p = [0, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t], s = (i % 2 ? .8 : 1) * len * G * (1 - .35 * Math.abs(t - .45)); for (const x of [-.09, .07]) (b.mech ? solid : glow).push(horn([[x, p[1] - .06, p[2] + .02], [x * 1.9, p[1] + s * .55, p[2] - back * .3 * s], [x * 1.2, p[1] + s, p[2] - back * s]], r * (x < 0 ? 1 : .85), (i + (x < 0 ? 0 : 1)) % 2 ? b.m2 : b.m, 7)); } };
  if (K === 'horse') { mane([0, hd[1] + .16, hd[2] - .02], [0, ch[1] + .22, ch[2] - .1], b.short ? 4 : 7, b.short ? .16 : .36, .085, .9); if (!b.short) for (let i = 0; i < 5; i++) glow.push(horn([[(i - 2) * .035, y + .1, -L - .22], [(i - 2) * .12, y + .02 + i % 2 * .1, -L - .6], [(i - 2) * .16, y - .45 - i % 2 * .14, -L - .8 * G]], .085, i % 2 ? b.m2 : b.m)); else solid.push(horn([[0, y + .1, -L - .2], [0, y + .2, -L - .36], [0, y + .1, -L - .46]], .1, B)); }
  if (K === 'wolf') { for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 3.6, m = [Math.sin(a) * w * .95, ch[1] + .14 + Math.cos(a) * w * .8, ch[2] + .1]; solid.push(horn([[m[0] * .7, m[1] - .03, m[2]], [m[0] * 1.3, m[1] + Math.cos(a) * .12, m[2] - .16], [m[0] * 1.5, m[1] + Math.cos(a) * .22 * G, m[2] - .36 * G]], .13, i % 2 ? b.m : B, 7)); } mane([0, y + w * .8, L * .5], [0, y + w * .8, -L * .8], 3 + st * 2, .16, .06, .8); for (let i = 0; i < 4 + st; i++) solid.push(horn([[0, y + .04, -L - .12], [(i - 1.5) * .1, y + .28, -L - .42], [(i - 1.5) * .15, y + .42 + i % 2 * .12, -L - .78 * G]], .15, i % 2 ? b.m2 : A)); }
  if (K === 'cat') { mane([0, hd[1] + .15, hd[2] - .1], [0, ch[1] + .24, ch[2] - .1], 3 + st * 3, .16, .06, 1); if (st) both(horn([[.1, y + w * .7, L * .5], [.36, y + .5, L * .2], [.3, y + .85, -.1]], .09, b.m2), glow); }
  if (K === 'bear') { const rock = (x, Y, z, s, c) => { const g = new T.DodecahedronGeometry(s, 0); g.rotateX(x * 9); g.rotateY(z * 7); g.translate(x, Y, z); g.computeVertexNormals(); solid.push(tint(g, c)); }; for (let i = 0; i < 9 + st * 5; i++) { const a = i * 2.4, r = .1 + (i % 5) * .06; rock(Math.cos(a) * r * 1.5, y + w * .82 + (i % 3) * .06 * G, Math.sin(a) * r * 2 - .05, (.13 + (i % 4) * .035) * (1 + st * .3), i % 3 ? b.m : '#a8b3a0'); } for (let i = 0; i < 4 + st * 3; i++) solid.push(horn([[(i - 2) * .13, y + w + .1, -.25 + i * .12], [(i - 2) * .16, y + w + .24, -.25 + i * .12], [(i - 2) * .2, y + w + .34 * G, -.22 + i * .12]], .06, b.m2, 6)); body.push([[0, y + .02, -L - .22], [0, y + .05, -L - .3], .13, .1, A]); }
  if (K === 'drake') { both(horn([[hx, hy, hd[2]], [hx * 1.7, hy + .2, hd[2] - .22], [hx * 1.5, hy + .32 * G, hd[2] - .52 * G]], .075, b.m2, 10)); if (st > 0 || b.long) both(horn([[hx * 1.5, hd[1] - .02, hd[2] - .06], [hx * 2.6, hd[1] + .02, hd[2] - .26], [hx * 3, hd[1] + .1, hd[2] - .48 * G]], .06, b.m, 8)); const pts = [[hd[1] + .18, hd[2] - .2], [ch[1] + .34, ch[2] + .06], [y + w * .95, .1], [y + w * .95, -L * .7], [y + .05, -L - .5], [y - .08, -L - 1]]; pts.forEach((p, i) => { const s = [.18, .24, .28, .26, .22, .16][i] * G; solid.push(horn([[0, p[0] - .06, p[1] + .06], [0, p[0] + s * .6, p[1] - .02], [0, p[0] + s, p[1] - s * .8]], .085, b.m, 7)); }); const e = tl[3]; glow.push(horn([[0, e[1] - .02, e[2] + .1], [0, e[1] + .12, e[2] - .12], [0, e[1] + .4 * G, e[2] - .2]], .12, b.m), horn([[0, e[1], e[2] + .08], [0, e[1] + .02, e[2] - .2], [0, e[1] + .1, e[2] - .46 * G]], .1, b.m2)); if (b.fin) { const f = wing([[0, 0], [.2, .3], [.62 * G, .42], [.5, .12], [.66 * G, -.06], [.38, -.12], [.4, -.34], [0, -.2]], .03, b.m, b.m2); f.rotateY(-.9); f.translate(.26, y + .1, L * .55); both(f); } }
  if (K === 'bird') { const bk = horn([[0, hd[1] - .02, hd[2] + .14], [0, hd[1] - .03, hd[2] + .36], [0, hd[1] - .18, hd[2] + .44]], .11, '#f59e0b', 8); solid.push(bk); body.push([[0, hd[1] - .08, hd[2] + .1], [0, ch[1] - .1, ch[2] + .18], .17, .24, B]); mane([0, hd[1] + .2, hd[2] - .02], [0, hd[1] + .02, hd[2] - .24], 3 + st, .3, .06, 1.1); for (let i = 0; i < 5; i++) solid.push(horn([[(i - 2) * .06, y, -L - .1], [(i - 2) * .16, y - .02, -L - .6], [(i - 2) * .26, y + .04, -L - (1 + st * .3)]], .11, i % 2 ? b.m : A)); }
  if (b.ant) for (const q of [0]) { const h = .5 + st * .25, l = [[hx * .7, hy, hd[2] - .04], [hx * 2.2, hy + h * .5, hd[2] - .16], [hx * 2, hy + h * 1.15, hd[2] - .1]]; both(horn(l, .05, b.ant, 10)); both(horn([[hx * 1.7, hy + h * .32, hd[2] - .12], [hx * 2.7, hy + h * .55, hd[2] + .06], [hx * 2.9, hy + h * .82, hd[2] + .1]], .035, b.ant, 7)); both(horn([[hx * 2.2, hy + h * .55, hd[2] - .16], [hx * 3.5, hy + h * .8, hd[2] - .22], [hx * 3.7, hy + h * 1.1, hd[2] - .22]], .035, b.ant, 7)); for (const p of [[2, 1.12, -.1], [2.9, .8, .1], [3.7, 1.08, -.22]].slice(0, 1 + st * 2)) both(ball(hx * p[0], hy + h * p[1], hd[2] + p[2], .08, .08, .08, b.m2)); }
  if (b.wing) { const s = K === 'drake' ? [[0, .06], [.35, .5], [.9, .78], [1.5, .74], [1.24, .42], [1.32, .1], [.92, .12], [.86, -.2], [.5, -.06], [.36, -.3], [0, -.16]] : [[0, .08], [.4, .42], [1, .66], [1.62, .72], [1.46, .5], [1.52, .36], [1.22, .26], [1.24, .08], [.9, .04], [.86, -.14], [.5, -.12], [0, -.18]], z = 1.05 + st * .22, g = wing(s.map((p) => [p[0] * z, p[1] * z]), .035, b.wing[0], b.wing[1]); g.rotateX(-1.05); wings.push({ g, p: [w * .5, y + w * .72, L * .28], s: 1 }, { g: mir(g), p: [-w * .5, y + w * .72, L * .28], s: -1 }); }
  if (b.mech || st > 1) both(ball(w * .82, y + .12, L * .62, .1, .17, .2, b.mech ? '#8c96b5' : b.m)); if (b.mech) { both(ball(w * .86, y + .1, -L * .8, .09, .17, .2, '#8c96b5')); both(ball(w * .97, y + .12, L * .62, .035, .07, .07, b.m), glow); }
  if (st) { const gem = new T.OctahedronGeometry(.075, 0); gem.scale(.8, 1.3, .5); gem.translate(0, hd[1] + S.hr * .72, hd[2] + S.hr * .72); glow.push(tint(gem, b.m2)); }
  /* 다리 (따로 움직여요) */
  const lr = S.lr, lh = S.leg + .05, leg = (fr) => { const o = K === 'horse' ? .05 : .1, kn = [0, -lh * .5, fr ? .02 : -o], an = [0, -lh + .11, fr ? 0 : -.02]; const pr = [[[0, 0, 0], kn, lr * 1.55, lr * .95, A], [kn, an, lr * .92, lr * .72, K === 'bird' ? b.hoof : A], [[0, -lh + .075, 0], [0, -lh + .07, K === 'horse' ? .03 : .11], lr * (K === 'horse' ? .95 : 1), lr * (K === 'horse' ? .95 : .85), b.hoof]]; return blob(pr, .05, .08); };
  const lf = leg(true), lb = leg(false), lx = w * .62; if (K !== 'bird') legs.push({ g: lf, p: [lx, lh, L * .85], f: 0 }, { g: lf, p: [-lx, lh, L * .85], f: 1 }); legs.push({ g: lb, p: [lx, lh, K === 'bird' ? 0 : -L * .85], f: 1 }, { g: lb, p: [-lx, lh, K === 'bird' ? 0 : -L * .85], f: 0 });
  const main = blob(body, b.stripe ? .045 : .056, .13, paint), sol = T.mergeGeometries([main, ...solid.map((g) => { g.deleteAttribute('uv'); return g; })]); const gl = T.mergeGeometries(glow.map((g) => { g.deleteAttribute('uv'); return g; })); sol.computeBoundingBox(); const h = sol.boundingBox.max.y, o = .014;
  if (b.stars) { const ds = []; for (let i = 0; i < 46; i++) { const j = Math.floor((i * .6180339 % 1) * main.attributes.position.count), p = main.attributes.position, q = main.attributes.normal; if (p.getY(j) < y - .1) continue; ds.push(ball(p.getX(j) + q.getX(j) * .008, p.getY(j) + q.getY(j) * .008, p.getZ(j) + q.getZ(j) * .008, .016 + i % 3 * .008, .016 + i % 3 * .008, .016 + i % 3 * .008, i % 4 ? '#ffffff' : '#fff2a8')); } const g2 = T.mergeGeometries([gl, ...ds]); return fin(g2); } return fin(gl);
  function fin(gl) { return { kind: 'beast', h, sol, gl, out: hull(sol, o), outG: hull(gl, .01), legs: legs.map((l) => Object.assign(l, { out: hull(l.g, o) })), wings: wings.map((v) => Object.assign(v, { out: hull(v.g, o) })), seat: [0, (y + w * .95) / h, -.05 / h] }; }
}

/* ═════ 훈련사 ═════ */
const HAIR = ['#4a2c6d', '#7a4a2b', '#1f2a44', '#e0a13a', '#d9577f', '#c9d4ea'], FIT = [['#7c4dff', '#ffd84d'], ['#ef5350', '#ffffff'], ['#1e88e5', '#ffe082'], ['#2e9e5b', '#fff3c4'], ['#37474f', '#ff8a65'], ['#ec6fb0', '#e0f7fa']];
function trainer(look, arm) {
  const H = HAIR[look.hair || 0], F = FIT[look.fit || 0], SK = '#ffd9b8', m = (g, c) => { const k = new T.Mesh(g, matV), o = new T.Mesh(hull(g, .012), inkMat); k.castShadow = true; k.add(o); return k; };
  const R = new T.Group(), B = new T.Group(); R.add(B); const hd = 1.28;
  const body = blob([[[0, .62, 0], [0, .9, 0], .2, .17, F[0]], [[0, .56, 0], [0, .6, 0], .2, .2, '#33305a'], [[0, .98, 0], [0, 1.02, 0], .1, .09, F[1]]], .04, .05), head = blob([[[0, hd, 0], [0, hd - .03, .02], .29, .27, SK], [[0, hd + .1, -.05], [0, hd + .04, -.1], .3, .29, H], [[-.16, hd + .2, .17], [.02, hd + .24, .2], .1, .09, H], [[.08, hd + .22, .19], [.21, hd + .14, .15], .09, .07, H], [[.25, hd, -.02], [.25, hd - .1, -.03], .08, .05, H], [[-.25, hd, -.02], [-.25, hd - .1, -.03], .08, .05, H]], .038, .035);
  const ex = []; for (const s of [-1, 1]) ex.push(ball(.105 * s, hd - .02, .285, .04, .06, .024, '#2b1d4f'), ball(.105 * s + .012, hd + .006, .308, .013, .016, .008, '#ffffff'), ball(.175 * s, hd - .09, .245, .04, .024, .015, '#ff9d9d'));
  ex.push(ball(0, hd - .115, .283, .032, .012, .01, '#a8455b')); const cap = new T.SphereGeometry(.34, 20, 10, 0, 6.3, 0, 1.35); cap.translate(0, hd + .1, -.03); const br = new T.SphereGeometry(1, 16, 8); br.scale(.23, .025, .2); br.translate(0, hd + .2, .3); ex.push(tint(cap, F[0]), tint(br, F[1])); const st = new T.OctahedronGeometry(.07); st.scale(1, 1, .4); st.translate(0, hd + .3, .235); ex.push(tint(st, '#fde047')); const pk = new T.SphereGeometry(1, 14, 10); pk.scale(.18, .2, .11); pk.translate(0, .84, -.22); B.add(m(body), m(head), m(T.mergeGeometries(ex)), m(tint(pk, F[1])));
  const limb = (g, x, y) => { const k = m(g); k.position.set(x, y, 0); B.add(k); return k; };
  const ar = blob([[[0, 0, 0], [0, -.2, .02], .068, .06, F[0]], [[0, -.24, .02], [0, -.34, .04], .055, .062, SK]], .032, .02), lg = blob([[[0, 0, 0], [0, -.32, 0], .09, .078, '#33305a'], [[0, -.42, 0], [0, -.43, .07], .085, .075, '#ffffff'], [[0, -.36, 0], [0, -.4, 0], .08, .08, F[1]]], .034, .03);
  for (const k of [B.children[1], B.children[2]]) { k.scale.setScalar(1.12); k.position.y = -.13; } const al = limb(ar, .24, .98), a2 = limb(ar, -.24, .98), ll = limb(lg, .1, .5), l2 = limb(lg, -.1, .5); al.rotation.z = .22; a2.rotation.z = -.22;
  /* 암즈: 오른 손목 */
  const band = tint(new T.CylinderGeometry(.095, .115, .17, 10), arm[0]); band.translate(0, -.22, .02); const rim = tint(new T.TorusGeometry(.115, .022, 6, 14), arm[1]); rim.rotateX(Math.PI / 2); rim.translate(0, -.3, .02); const gem = tint(new T.OctahedronGeometry(.075), arm[1]); gem.translate(-.1, -.2, .03); a2.add(m(T.mergeGeometries([band, rim]))); const gm = new T.Mesh(gem, matG); a2.add(gm);
  return { root: R, kind: 'trainer', move(t, v, ride) { const s = Math.min(1, v / 6), p = t * (7 + s * 5), q = Math.sin(p) * .85 * s; if (ride) { ll.rotation.set(-1.15, 0, .45); l2.rotation.set(-1.15, 0, -.45); al.rotation.x = a2.rotation.x = -.75; B.position.y = -.42; return; } ll.rotation.set(-q, 0, 0); l2.rotation.set(q, 0, 0); al.rotation.x = q * .9; a2.rotation.x = R.userData.cast ? -1.5 : -q * .9; B.position.y = Math.abs(Math.cos(p)) * .05 * s + Math.sin(t * 2) * .006; } };
}

/* ═════ 부르기 (한 번 만든 모양은 같이 써요) ═════ */
const cache = new Map();
function shape(s, st, sh) {
  const k = s + st + (sh ? '*' : ''); if (cache.has(k)) return cache.get(k); let p;
  if (BEAST[s]) p = Promise.resolve().then(() => beast(s, st, sh)); else { const w = window.KSWILD.by[s], m = !w && window.KSREP.MASC.find((x) => x.id === s); p = fromSVG(w ? window.KSWILD.svg(w, st) : window.KSREP.svg(m, st), sh); }
  cache.set(k, p); p.catch(() => cache.delete(k)); return p;
}
/* 키 h 미터짜리 친구 한 마리. move(시간, 속도)로 움직여요 */
async function pet(s, st, sh, h) {
  const c = await shape(s, st, sh), R = new T.Group(), I = new T.Group(); R.add(I); const mk = (g, m, o, par, cast) => { const a = new T.Mesh(g, m); a.castShadow = cast !== false; if (o) a.add(new T.Mesh(o, inkMat)); par.add(a); return a; }; const o = { root: R, inner: I, h, kind: c.kind, seat: null, ph: Math.random() * 9 };
  if (c.kind === 'puff') { mk(c.geo, c.mat, c.out, I); I.scale.setScalar(h); o.seat = [0, .8 * h, -.05 * h]; o.wide = c.wide * h; o.move = (t, v, fly) => { const w = Math.min(1, v / 5), p = t * 9 + o.ph, j = fly ? 0 : Math.abs(Math.sin(p)) * w, q = 1 + Math.sin(t * 2.4 + o.ph) * .018 * (1 - w) + (j - .5) * .13 * w; I.scale.set(h / Math.sqrt(q), h * q, h / Math.sqrt(q)); I.position.y = j * .22 * Math.min(1.3, h) + (fly ? Math.sin(t * 2.2) * .12 : 0); I.rotation.z = Math.sin(p) * .07 * w; I.rotation.x = fly ? .12 : w * .1; }; return o; }
  const k = h / c.h; I.scale.setScalar(k); const B = new T.Group(); I.add(B); mk(c.sol, matV, c.out, B); mk(c.gl, matG, c.outG, B, false);
  const L = c.legs.map((l) => { const g = mk(l.g, matV, l.out, I); g.position.set(...l.p); return [g, l.f]; }), WG = c.wings.map((w) => { const g = mk(w.g, matV, w.out, B); g.position.set(...w.p); return [g, w.s]; });
  o.seat = [0, c.seat[1] * h, c.seat[2] * h]; o.wide = h * .6; o.move = (t, v, fly) => { const w = Math.min(1, v / 5), run = Math.min(1, Math.max(0, (v - 6) / 6)), p = t * (6.5 + run * 4) + o.ph; L.forEach(([g, f], i) => { const q = p + f * Math.PI + (i > 1 ? run * 1.1 : 0); g.rotation.x = fly ? .9 : Math.sin(q) * (.55 + run * .35) * w; }); B.position.y = Math.abs(Math.sin(p)) * .06 * w + Math.sin(t * 2 + o.ph) * .008; B.rotation.x = Math.sin(p) * .04 * run; WG.forEach(([g, s]) => { g.rotation.z = s * (fly ? Math.sin(t * 5) * .55 + .1 : .55 + Math.sin(t * 1.8) * .05 - w * .1); }); I.position.y = fly ? Math.sin(t * 5) * -.1 : 0; }; return o;
}
export { T, pet, trainer, shape, inkMat, matV, matG, blob, ball, horn, tint, hull, HAIR, FIT, BEAST };
