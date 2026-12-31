/* 본부 방 꾸미기: 대리석 타일, 벽 타일, 창밖 풍경, 등, 그림자. hq.js가 불러서 써요 */
import * as T from 'three';
const PI = Math.PI, X = T.TSL;
/* 늘 같은 그림이 나오는 난수 */
const rnd = (s) => () => { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
const paint = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

/* 물건에 비치는 빛: 하얀 천장과 큰 창 */
export function light(S) {
  const t = paint(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); [[0, '#ffffff'], [.32, '#f3efff'], [.5, '#d9d1ee'], [.56, '#b8aed2'], [1, '#d8d0ea']].forEach((k) => g.addColorStop(...k)); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) x.fillRect(i * 128 + 20, 120, 84, 104); x.fillStyle = '#8f83b5'; for (let i = 0; i < 8; i++) x.fillRect(i * 128 + 60, 120, 5, 104); });
  t.mapping = T.EquirectangularReflectionMapping; S.environment = t; S.environmentIntensity = .5;
}

/* 대리석 무늬 타일 16장. 바닥 전체에 반복해요 */
function marble() {
  return paint(2048, 2048, (x, w) => {
    const r = rnd(77), n = 4, q = w / n; x.fillStyle = '#b9b1cc'; x.fillRect(0, 0, w, w);
    for (let i = 0; i < n * n; i++) {
      const a = i % n * q, b = (i / n | 0) * q, p = 5; x.save(); x.beginPath(); x.roundRect(a + p, b + p, q - p * 2, q - p * 2, 9); x.clip(); x.fillStyle = '#f6f4fa'; x.fillRect(a, b, q, q); x.translate(a + q / 2, b + q / 2); x.rotate((r() * 4 | 0) * PI / 2);
      for (let k = 0; k < 5; k++) { const cx = (r() - .5) * q, cy = (r() - .5) * q, R = q * (.25 + r() * .4), g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, 'rgba(205,198,224,' + (.1 + r() * .16) + ')'); g.addColorStop(1, 'rgba(205,198,224,0)'); x.fillStyle = g; x.fillRect(-q, -q, q * 2, q * 2); }
      for (let k = 0; k < 4; k++) { let px = -q * .75, py = (r() - .5) * q * 1.5, d = (r() - .35) * .9; x.lineCap = 'round'; const al = .16 + r() * .26; while (px < q * .75) { const nx = px + 10 + r() * 16; d += (r() - .5) * .42; d *= .97; const ny = py + d * (nx - px); x.strokeStyle = 'rgba(140,130,172,' + al * (.4 + r() * .8) + ')'; x.lineWidth = .8 + r() * 3.4; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); if (r() < .05) { x.lineWidth = 1; x.beginPath(); x.moveTo(nx, ny); x.lineTo(nx + 30 + r() * 50, ny + (r() - .5) * 90); x.stroke(); } px = nx; py = ny; } }
      x.restore();
      /* 살짝 깎인 모서리: 위와 왼쪽은 밝고, 아래와 오른쪽은 어두워요 */
      x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.moveTo(a + p + 2, b + q - p - 6); x.lineTo(a + p + 2, b + p + 2); x.lineTo(a + q - p - 6, b + p + 2); x.stroke(); x.strokeStyle = 'rgba(120,108,155,.42)'; x.beginPath(); x.moveTo(a + q - p - 2, b + p + 6); x.lineTo(a + q - p - 2, b + q - p - 2); x.lineTo(a + p + 6, b + q - p - 2); x.stroke();
    }
  });
}
let MAR = null;
/* 타일 바닥. NX x NZ 장, 칸마다 색을 정해요. shine 이면 물건이 바닥에 비쳐요 */
export function tiles(G, w, d, f, shine) {
  const NX = 20, NZ = 14, r = rnd(f * 991 + 5), A = f === 1 ? { edge: '#a58ff0', path: '#e0d5fc', dot: '#f7dfae', ring: '#d3c5fb' } : { edge: '#86a8ee', path: '#dbe8ff', dot: '#c7b6fb', ring: '#b9d3fb' };
  const c = document.createElement('canvas'); c.width = NX; c.height = NZ; const x = c.getContext('2d');
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const e = Math.min(i, j, NX - 1 - i, NZ - 1 - j), u = i - 9.5, v = j - 3.6, q = Math.hypot(u, v); let k = '#ffffff';
    if (e === 1) k = A.edge; else if (e === 0) k = '#f1ecfb';
    else if (f === 1 && Math.abs(u) < 1 && j > 5) k = A.path; else if (f === 1 && Math.abs(u) > 1 && Math.abs(u) < 2 && j > 5) k = j % 2 ? '#ffffff' : A.dot;
    else if (f === 1 && q < 4.6) k = (i + j) % 2 ? A.ring : '#ffffff';
    else if (f === 2 && (i + j) % 2) k = A.path; if (e === 1 && (i === 1 || i === NX - 2) && (j === 1 || j === NZ - 2)) k = A.dot;
    const s = .94 + r() * .06, n = new T.Color(k); x.fillStyle = 'rgb(' + [n.r, n.g, n.b].map((z) => Math.round(Math.pow(z, 1 / 2.2) * 255 * s)).join() + ')'; x.fillRect(i, j, 1, 1);
  }
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false;
  MAR = MAR || marble(); MAR.wrapS = MAR.wrapT = T.RepeatWrapping; const m = new T.MeshStandardNodeMaterial({ roughness: .2, metalness: 0 }), uv = X.uv(), base = X.texture(MAR, uv.mul(X.vec2(NX / 4, NZ / 4))).rgb.mul(X.texture(map, uv).rgb);
  const k = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-PI / 2), m); k.position.y = .004; k.receiveShadow = true;
  if (shine) { const R = X.reflector({ resolutionScale: .5 }); R.target.rotateX(-PI / 2); R.target.position.y = .004; G.add(R.target); const g = X.smoothstep(.55, .85, X.texture(MAR, uv.mul(X.vec2(NX / 4, NZ / 4))).g).mul(.3); m.colorNode = base.mul(X.float(1).sub(g)); m.emissiveNode = R.rgb.mul(base).mul(g); } else m.colorNode = base;
  G.add(k); k.dull = () => { if (!m.emissiveNode) return; m.colorNode = base; m.emissiveNode = null; m.needsUpdate = true; }; return k;
}

/* 벽 아래쪽 반짝이는 벽 타일과 몰딩, 위쪽 액자 몰딩, 은은한 줄 조명 */
export function walls(G, H, W, DZ, f) {
  const { add, rb, M, LAV } = H, z = -DZ - .64, c = f === 1 ? ['#d8ccfb', '#e6defd', '#cdbef8'] : ['#cfdffc', '#e0eafe', '#c0d4fa'], r = rnd(31 * f);
  const t = paint(1024, 512, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = -1; i < 5; i++) { const a = i * 256 + (j % 2) * 128 + 4, b = j * 128 + 4, g = x.createLinearGradient(0, b, 0, b + 120); g.addColorStop(0, '#ffffff'); g.addColorStop(.12, c[r() * 3 | 0]); g.addColorStop(1, c[r() * 3 | 0]); x.fillStyle = g; x.beginPath(); x.roundRect(a, b, 248, 120, 10); x.fill(); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(13, 1); const w = add(G, new T.PlaneGeometry(W * 2 + 1.3, 1.28), new T.MeshStandardMaterial({ map: t, roughness: .16 }), 0, .78, z + .02); w.castShadow = false;
  add(G, rb(W * 2 + 1.5, .16, .16, .05), M('#ffffff', .3), 0, 1.48, z); add(G, rb(W * 2 + 1.5, .2, .14, .05), M(LAV, .3), 0, .1, z);
  const glow = new T.MeshBasicMaterial({ color: f === 1 ? '#ffe7b0' : '#cfe4ff', toneMapped: false }); add(G, rb(W * 2 + 1.3, .07, .06, .03), glow, 0, 5.34, z + .06).castShadow = false; add(G, rb(W * 2 + 1.6, .3, .3, .06), M('#ffffff', .4), 0, 5.56, z);
  const frame = (x, w2) => { for (const [a, b, p, q] of [[w2, .06, 0, 5.02], [w2, .06, 0, 1.86], [.06, 3.22, -w2 / 2, 3.44], [.06, 3.22, w2 / 2, 3.44]]) add(G, rb(a, b, .07, .02), M('#e9e3f7', .45), x + p, q, z + .01); }; (f === 1 ? [[-9.2, 3.2], [-5.7, 2.8]] : [[-9.4, 3]]).forEach((k) => frame(...k));
}

/* 창밖 풍경: 하늘과 멀리 보이는 파스텔 도시 */
export function view(G, W, D) {
  const t = paint(1024, 512, (x, w, h) => { const r = rnd(9), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a9d4ff'); g.addColorStop(.55, '#dcecff'); g.addColorStop(.8, '#ffeef3'); g.addColorStop(1, '#ffffff'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffffd8'; for (let i = 0; i < 6; i++) { const a = r() * w, b = 60 + r() * 140; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(a + k * 24 - 60, b + (k % 2) * 8, 34, 18 + r() * 12, 0, 0, 7); x.fill(); } } [['#d3dcf6', 150], ['#bccaf0', 95]].forEach(([c, m]) => { let a = -20; while (a < w) { const b = 34 + r() * 50, k = m * (.5 + r() * .8); x.fillStyle = c; x.fillRect(a, h - k - 40, b, k + 40); x.fillStyle = '#ffffff88'; for (let y = h - k - 28; y < h - 50; y += 15) for (let q = a + 7; q < a + b - 8; q += 12) if (r() < .6) x.fillRect(q, y, 6, 8); a += b + 3; } }); });
  for (const s of [-1, 1]) { const k = new T.Mesh(new T.PlaneGeometry(D + 14, 9), new T.MeshBasicMaterial({ map: t, fog: false, toneMapped: false })); k.position.set(s * (W + 4.5), 2.4, 0); k.rotation.y = -s * PI / 2; G.add(k); }
}

/* 물건 밑의 부드러운 그림자 */
export function ground(G, list) {
  const t = paint(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 14, 64, 64, 64); g.addColorStop(0, 'rgba(58,40,110,.62)'); g.addColorStop(.6, 'rgba(58,40,110,.26)'); g.addColorStop(1, 'rgba(58,40,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }), m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: .62 });
  list.forEach(([x, z, r], i) => { const k = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), m); k.scale.set(r * 2.75, 1, r * 2.75); k.position.set(x, .012 + i * .0004, z); k.renderOrder = 1; G.add(k); });
}

/* 줄에 매단 등: 새해에는 청사초롱, 그 뒤에는 알록달록 종이등 */
export function lanterns(G, H, W, z, ny) {
  const { add, cyl, sph, M, GOLD } = H, P = []; for (let i = 0; i <= 44; i++) { const u = i / 44, s = u * 4 % 1; P.push(new T.Vector3((u - .5) * (W * 2 - .4), 5.32 - Math.sin((u === 1 ? 1 : s) * PI) * .42, z)); }
  add(G, new T.TubeGeometry(new T.CatmullRomCurve3(P), 90, .022, 6), M('#6a5a9a', .6)); const L = [], lit = (c, k) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: .55 }), red = lit('#e8374b', .3), blue = lit('#2f62d8', .3), cs = ['#ff6b7f', '#ffc531', '#7c5cf0', '#4cc3f5', '#5fd08a'].map((c) => lit(c, .22));
  for (let i = 0; i < 12; i++) { const p = P[Math.round((i + .5) / 12 * 44)], g = new T.Group(); g.position.copy(p); G.add(g); if (Math.abs(p.x) < 3.9) { g.visible = false; continue; } add(g, cyl(.012, .012, .2, 6), M('#6a5a9a'), 0, -.1, 0); if (ny) { add(g, cyl(.2, .22, .05, 24), M(GOLD, .3, .5), 0, -.22, 0); add(g, new T.CylinderGeometry(.22, .25, .25, 28), red, 0, -.37, 0); add(g, new T.CylinderGeometry(.25, .22, .25, 28), blue, 0, -.62, 0); add(g, cyl(.22, .19, .05, 24), M(GOLD, .3, .5), 0, -.77, 0); } else { const b = add(g, sph(.27, 24, 18), cs[i % 5], 0, -.46, 0); b.scale.y = .9; add(g, cyl(.1, .1, .05, 16), M(GOLD, .3, .5), 0, -.22, 0); add(g, cyl(.1, .1, .05, 16), M(GOLD, .3, .5), 0, -.7, 0); } add(g, cyl(.018, .05, .3, 10), M(GOLD, .5), 0, -.94, 0); L.push(g); }
  return (t) => L.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.1 + i * .9) * .06; });
}

/* 휘어진 잎이 풍성한 화분 */
const leaf = (() => { const g = new T.PlaneGeometry(1, 1, 4, 9); g.translate(0, .5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), s = p.getX(i) * 2, w = Math.sin(Math.pow(y, .72) * PI) * .15 + .012 * (1 - y); p.setXYZ(i, s * w, y - y * y * .3, y * y * .52 + Math.abs(s) * w * .5); } g.computeVertexNormals(); return g; })();
export function plant(P, H, x, z, s = 1) {
  const { add, M } = H, g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); P.add(g);
  add(g, new T.LatheGeometry([[0, 0], [.27, 0], [.31, .04], [.43, .58], [.47, .62], [.47, .7], [.41, .7], [.39, .6], [0, .6]].map((p) => new T.Vector2(...p)), 40), M('#ffffff', .18)); add(g, new T.CylinderGeometry(.335, .322, .05, 40), M('#ffc531', .25, .7), 0, .16, 0); add(g, new T.CylinderGeometry(.385, .385, .03, 32), M('#5d4638', 1), 0, .61, 0);
  for (let i = 0; i < 24; i++) { const u = i / 24, a = i * 2.4, k = add(g, leaf, M(['#3f9a62', '#58b47a', '#2f8453', '#79c98f'][i % 4], .5, 0, { side: T.DoubleSide }), Math.cos(a) * .08, .58, Math.sin(a) * .08); k.scale.set(1 + (i % 3) * .2, .72 + (1 - u) * .62, .8 + u); k.rotation.order = 'YXZ'; k.rotation.set(.04 + u * .62, a, 0); }
  return g;
}

/* 1층 무대: 둥근 뒷벽, 전구, 계단 */
export function stage(G, H, DZ) {
  const { add, rb, cyl, sph, M, GOLD, WHITE, PUR } = H, z = -4.2; add(G, cyl(3.62, 3.72, .16, 90), M('#e9e2fb', .25), 0, .08, z); add(G, cyl(3.2, 3.24, .2, 90), M(WHITE, .16), 0, .26, z); add(G, new T.TorusGeometry(3.21, .05, 12, 110), M(GOLD, .2, .8), 0, .35, z, PI / 2);
  const top = paint(1024, 1024, (x, w) => { const c = w / 2; x.translate(c, c); x.fillStyle = '#f6f2ff'; x.beginPath(); x.arc(0, 0, c, 0, 7); x.fill(); for (let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? '#e2d7fd' : '#f8f5ff'; x.beginPath(); x.arc(0, 0, c * .96, i / 32 * PI * 2, (i + 1) / 32 * PI * 2); x.arc(0, 0, c * .66, (i + 1) / 32 * PI * 2, i / 32 * PI * 2, true); x.fill(); } x.strokeStyle = '#e8b84a'; x.lineWidth = 9; for (const r of [.96, .66, .2]) { x.beginPath(); x.arc(0, 0, c * r, 0, 7); x.stroke(); } x.fillStyle = '#c9b7fb'; for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * PI / 4); x.beginPath(); x.moveTo(0, -c * .6); x.lineTo(c * .1, -c * .3); x.lineTo(0, -c * .22); x.lineTo(-c * .1, -c * .3); x.fill(); x.restore(); } });
  const t = new T.Mesh(new T.CircleGeometry(3.14, 90).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: top, roughness: .22 })); t.position.set(0, .364, z); t.receiveShadow = true; G.add(t);
  const n = 40, b = new T.InstancedMesh(sph(.062, 14, 10), new T.MeshBasicMaterial({ color: '#ffe08a', toneMapped: false }), n), m = new T.Matrix4(); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; b.setMatrixAt(i, m.makeTranslation(Math.cos(a) * 3.44, .19, z + Math.sin(a) * 3.44)); } G.add(b);
  const wall = -DZ - .58, s = new T.Shape(); s.moveTo(-2.3, 0); s.lineTo(2.3, 0); s.lineTo(2.3, 1.2); s.absarc(0, 1.2, 2.3, 0, PI); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .05, bevelThickness: .04, bevelSegments: 3, curveSegments: 48 }); add(G, e, M('#b7a2f6', .4), 0, 0, wall); 
  for (const k of [-1, 1]) for (let i = 0; i < 5; i++) add(G, new T.CylinderGeometry(.17 - i * .006, .2, 2.72, 18), M(i % 2 ? PUR : '#6a49e0', .75), k * (3.42 - i * .24), 1.36, wall + .16 + (i % 2) * .05); for (const k of [-1, 1]) { add(G, new T.TorusGeometry(.42, .05, 10, 30, PI), M(GOLD, .3, .7), k * 2.94, 1.25, wall + .42, 0, 0, PI); }
}

/* 벽등 */
export function sconce(G, H, x, y, z) { const { add, sph, cyl, M, GOLD } = H; add(G, cyl(.09, .09, .16, 20), M(GOLD, .25, .8), x, y - .3, z + .1, PI / 2); add(G, cyl(.12, .06, .12, 20), M(GOLD, .25, .8), x, y - .2, z + .22); add(G, sph(.19, 26, 18), new T.MeshBasicMaterial({ color: '#fff3cf', toneMapped: false }), x, y, z + .22).castShadow = false; }
