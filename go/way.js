/* STARLIGHT GO 막힌 길: 처음 가는 마을은 둘레가 막혀 있어요.
   근처에 숨은 별돌을 모두 찾으면 길이 열려요. 규칙은 server/gocore.js 의 WALL, stonesOf, wallOpen 에 있어요 */
import { T } from './model.js';
const PI = Math.PI, V3 = (x, y, z) => new T.Vector3(x, y, z);
/* 마을마다 [무엇이 막고 있는지, 안개 색, 열릴 때] */
const KIND = { fire: ['뜨거운 용암 바위', '#ff8a4a', '바위가 와르르 무너졌어요!'], water: ['커다란 물보라 벽', '#6fd0ff', '물보라가 스르르 가라앉았어요!'], grass: ['빽빽한 가시덤불', '#6fcf7a', '가시덤불이 길을 비켜 줬어요!'], elec: ['찌릿찌릿 번개 울타리', '#ffe45e', '번개 울타리가 꺼졌어요!'], star: ['앞이 안 보이는 별안개', '#c79bff', '별안개가 걷혔어요!'] };
/* 단서는 셋. 헤매고 있으면 하나씩 더 알려 줘요 */
export const CLUE = [
  ['따뜻한 바람이 불어오는 쪽이래요', '붉은 땅 끝에서 모닥불 연기가 난대요', '지도의 오른쪽(동쪽)으로 쭉 가 봐요'],
  ['짠 바다 냄새가 나는 쪽이래요', '모래밭이 나오면 거의 다 온 거래요', '지도의 아래쪽(남쪽)으로 쭉 가 봐요'],
  ['도토리가 데굴데굴 굴러간 쪽이래요', '나무가 점점 빽빽해지는 숲 속이래요', '지도의 왼쪽 아래(남서쪽)로 가 봐요'],
  ['밤에도 반짝이는 불빛이 보이는 쪽이래요', '보랏빛 땅의 높은 빌딩을 지나간대요', '지도의 왼쪽 위(북서쪽)로 가 봐요'],
  ['별이 제일 많이 뜨는 쪽이래요', '분홍 보라 언덕을 넘어야 한대요', '지도의 위쪽(북쪽)으로 쭉 가 봐요'],
  ['땅! 땅! 망치 소리가 들리는 쪽이래요', '모닥불 마을을 지나 훨씬 더 멀리 있대요', '모닥불 마을에서 오른쪽(동쪽)으로 더 가 봐요'],
  ['배들이 길을 찾는 곳이래요', '조개 항구를 지나 더 멀리 가야 한대요', '지도 맨 아래에서 살짝 오른쪽(남남동)이에요'],
  ['천 년 된 나무가 서 있는 곳이래요', '도토리 마을을 지나 숲이 끝나는 곳이래요', '도토리 마을에서 왼쪽 아래(남서쪽)로 더 가 봐요'],
  ['째깍째깍 시계 소리가 나는 쪽이래요', '반짝 마을 너머 아주 먼 곳이래요', '반짝 마을에서 왼쪽 위(북서쪽)로 더 가 봐요'],
  ['초승달 모양 돌이 놓인 길이래요', '별지기 마을을 지나 달이 뜨는 쪽이래요', '지도 맨 위에서 살짝 오른쪽(북북동)이에요'],
  ['지도에서 지워진 마을이래요', '별이 하나도 없는 까만 하늘 아래래요', '별지기 마을에서 위쪽(북쪽) 끝까지 가 봐요'],
];
/* 안개 벽: 구름 무늬가 천천히 흐르고 위로 갈수록 스르르 사라져요 */
function veil(w3, c, o) { const { uv, vec2, texture, smoothstep, materialOpacity, materialColor, float, mix, vec3 } = T.TSL, m = new T.MeshBasicNodeMaterial({ color: c, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false }), t = w3.uT, a = texture(w3.detail, vec2(uv().x.mul(5).add(t.mul(.006)), uv().y.mul(.7).sub(t.mul(.012)))).b, b = texture(w3.detail, vec2(uv().x.mul(11).sub(t.mul(.009)), uv().y.mul(1.6).sub(t.mul(.02)))).b, n = a.mul(.65).add(b.mul(.35)); m.colorNode = mix(materialColor.mul(.62), mix(materialColor, vec3(1), .28), smoothstep(.2, .85, n)); m.opacityNode = materialOpacity.mul(smoothstep(1, .72, uv().y.add(n.sub(.5).mul(.3)))); return m; }
export function createWay(Q) {
  const { G, X, api, SD, label } = Q, w3 = Q.w3(), K = window.KSGO, ME = () => Q.ME(), { kit } = w3, KG = kit.G, F = {}, W = K.TOWNS.map(() => null); let hint = 0, last = 0, busy = 0;
  const open = F.open = (v) => !ME().wl || !!ME().wl[v], known = F.known = (v) => (ME().tv || []).includes(v) || (ME().bg || []).includes(v), has = (v, i) => ((ME().sk || {})[v] || []).includes(i), dist = (v) => Math.hypot(K.TOWNS[v].x - G.x, K.TOWNS[v].z - G.z);
  const gem = (() => { const a = new T.ConeGeometry(.42, .95, 6), b = new T.ConeGeometry(.42, .5, 6); a.translate(0, .97, 0); b.rotateX(PI); b.translate(0, .25, 0); return kit.nuv([kit.tint(a, '#fff2a8'), kit.tint(b, '#ffd84d')]); })();
  function make(v) {
    const t = K.TOWNS[v], root = new T.Group(), kd = KIND[t.t], n = 84, geo = { fire: KG.rock, water: null, grass: KG.bush, elec: KG.crystal, star: KG.astral }[t.t] || (() => { const g = new T.SphereGeometry(1, 14, 10); g.scale(1, 1.5, .7); return kit.nuv([kit.tint(g, '#9fe2ff')]); })(), S0 = { fire: 2.7, water: 1.7, grass: 3, elec: 1.6, star: 1 }[t.t];
    const im = new T.InstancedMesh(geo, t.t === 'star' ? kit.leafM : kit.matV, n * 2), M = new T.Matrix4(), q = new T.Quaternion(), UP = V3(0, 1, 0);
    for (let i = 0; i < n * 2; i++) { const a = (i + (i % 2) * .4) / (n * 2) * PI * 2, r = K.WALL + 1.2 + (i % 2) * 2.6, x = t.x + Math.sin(a) * r, z = t.z + Math.cos(a) * r, s = S0 * (.8 + (i * 7 % 10) * .05); q.setFromAxisAngle(UP, i * 2.4); M.compose(V3(x, Math.max(-.3, w3.height(x, z)) - .15, z), q, V3(s, s * (1 + (i % 3) * .14), s)); im.setMatrixAt(i, M); }
    im.castShadow = true; im.frustumCulled = false; const y = Math.max(0, w3.height(t.x, t.z)), fog = new T.Mesh(new T.CylinderGeometry(K.WALL + 2, K.WALL + 2, 30, 64, 1, true).translate(0, 9, 0), veil(w3, kd[1], v === 10 ? .92 : .86)); fog.position.set(t.x, y, t.z); if (v === 10) fog.material.color.set('#1a1238');
    root.add(im, fog); w3.S.add(root); const o = { v, root, fog, im, l: label('❓ 이름 모를 마을', 'np'), st: [], down: 0 }; o.l.far = 130; o.l.p.set(t.x, y + 17, t.z);
    K.stonesOf(v).forEach((p, i) => { if (has(v, i)) return; const h = Math.max(.1, w3.floor(p.x, p.z)), m = new T.Mesh(gem, kit.matV), g = new T.Group(); m.scale.setScalar(.9); g.add(m); for (const [x, z, s] of [[1, .5, 1.25], [-.9, .7, 1.1], [.1, -1.1, 1.35]]) { const b = new T.Mesh(i % 2 || w3.floor(p.x, p.z) < 0 ? KG.rock : KG.bush, kit.matV); b.position.set(x, -.1, z); b.scale.setScalar(s * (i % 2 ? .75 : 1)); b.castShadow = true; g.add(b); } g.position.set(p.x, h, p.z); root.add(g); o.st.push({ i, p, g, m, h }); }); return o;
  }
  const kill = (o) => { w3.S.remove(o.root); o.im.dispose(); o.fog.geometry.dispose(); o.fog.material.dispose(); o.l.kill(); W[o.v] = null; };
  /* 막힌 둘레를 넘어가지 못해요. 하늘길도 똑같아요 */
  F.block = (n) => { if (G.room || G.x > 1500) return; for (let v = 0; v < 11; v++) { if (open(v)) continue; const t = K.TOWNS[v], dx = n.x - t.x, dz = n.z - t.z, d = Math.hypot(dx, dz), R = K.WALL + 5; if (d >= R || dist(v) < K.WALL - 1) continue; const k = R / (d || 1); n.x = t.x + dx * k; n.z = t.z + dz * k; if (performance.now() - hint > 7000 && !G.talk) { hint = performance.now(); SD.shake(); X.toast(v === 10 ? '🌑 까만 안개가 길을 막았어요. 빛씨 열 개가 있어야 걷힌대요' : '🧱 ' + KIND[t.t][0] + '! 근처에 숨은 별돌 ' + K.needS(v) + '개를 찾으면 열려요', 4200); } } };
  const near = (v) => { let b = null; K.stonesOf(v).forEach((p, i) => { if (has(v, i)) return; const d = Math.hypot(p.x - G.x, p.z - G.z); if (!b || d < b.d) b = { d, i, p }; }); return b; };
  /* 지금 가까이에 있는 막힌 마을 */
  F.at = () => { if (G.room || G.x > 1500) return -1; for (let v = 0; v < 10; v++) if (!open(v) && dist(v) < 165) return v; return -1; };
  F.n = (v) => ((ME().sk || {})[v] || []).length;
  F.tip = (v) => { const b = near(v); if (!b) return ''; return b.d < 13 ? '🔥🔥 바로 근처예요! 수풀을 살펴봐요' : b.d < 32 ? '🔥 뜨거워요!' : b.d < 62 ? '🌤️ 따뜻해요' : b.d < 105 ? '🍃 미지근해요' : '❄️ 차가워요'; };
  async function take(v, s) { if (busy) return; busy = 1; try { const r = await api('town', { k: 'stone', v, i: s.i }); const sk = ME().sk = ME().sk || {}; sk[v] = sk[v] || []; if (!sk[v].includes(s.i)) sk[v].push(s.i); const o = W[v]; if (o) { o.root.remove(s.g); o.st = o.st.filter((x) => x !== s); } SD.meet(); w3.fx.burst(V3(s.p.x, s.h + 1, s.p.z), ['#fff2a8', '#ffd84d', '#ffffff'], 46, 5, 5); X.toast('✨ 별돌을 찾았어요! ' + r.n + ' / ' + r.need, 2600); if (r.open) { if (ME().wl) ME().wl[v] = 1; lift(v); } Q.quest(); } catch (e) { X.toast('❌ ' + e.message); } busy = 0; }
  function lift(v) { const o = W[v], t = K.TOWNS[v]; if (o) o.down = performance.now(); SD.win(); G.shake = 1; setTimeout(() => { G.shake = 0; }, 700); X.toast(v === 10 ? '🏮 빛씨 열 개가 반짝! 까만 안개가 걷혔어요!' : '🎉 ' + KIND[t.t][2] + ' 이제 들어갈 수 있어요', 4600); }
  F.find = (c, D) => { if (G.mode === 'fly' || G.room) return; for (const o of W) if (o && !o.down) for (const s of o.st) c(D(s.p.x, s.p.z), 3.4, { pr: 6, t: '✨ 숨은 별돌 줍기', f: () => take(o.v, s) }); };
  F.tick = (dt, t) => {
    const n = performance.now(); if (n - last > 500) { last = n; for (let v = 0; v < 11; v++) { const o = W[v], far = dist(v) > 300 || G.x > 1500; if (!o && !open(v) && !far) { W[v] = make(v); break; } if (o && !o.down && far) kill(o); else if (o && !o.down && open(v)) lift(v); } }
    for (const o of W) if (o) { o.root.visible = !G.room; if (o.down) { const k = (n - o.down) / 2200; o.im.position.y = -k * k * 9; o.fog.material.opacity = Math.max(0, .78 * (1 - k)); if (k >= 1) kill(o); continue; } o.fog.rotation.y = t * .03; for (const s of o.st) { const d = Math.hypot(s.p.x - G.x, s.p.z - G.z), a = d < 24; s.m.material = a ? kit.matG : kit.matV; s.m.position.y = a ? .25 + Math.sin(t * 3) * .12 : -.25; s.m.rotation.y = t * (a ? 2 : 0); } }
  };
  return F;
}
