/* 진화한 모습. 아기 몸을 다 자란 몸으로 바꾸고(다리·목·어깨), 새 색을 입히고, 친구마다 다른 큰 특징을 달아요.
   눈·입은 그대로라서 누구인지 알아볼 수 있어요. 무서운 눈이나 사람 몸은 만들지 않아요.
   한 단계: '몸색 무늬색 빛색 체형 부품 부품…'
   체형: q 네 발 · b 두 발 · t 길쭉 · w 넓적 · n 고루 · f 물고기처럼 길게 · m 원래 늠름한 친구
   부품: W날개 M얼굴 갈기 K목·허리 둘레 S등줄기 T꼬리 F머리 깃 E귀깃  +  재료 f깃털 l잎 p꽃잎 i불꽃 c수정 b번개 r털 n지느러미 s별빛 d용막
         Hr 숫양뿔 Hb 황소뿔 Ha 사슴뿔 Hu 외뿔 Hd 용뿔 · C 망토 · P 어깨 갑옷 · B 발찌 · G 가슴 보석 · O 고리 · o 도는 구슬 · L 빛 고리 · X 왕관 · J 분사기 · N 목도리 */
import { T, tint, ball, horn, wing, mir } from './clay.js';
import { DECO } from './myth.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mixn = (a, b, t) => a + (b - a) * t;
const D = {
  /* 전설은 처음부터 다 자란 모습이에요 (체형 k: 임금님 몸) */
  bulsaerong: ['#c2183c #ffd23f #ffb02e k Fi* Ti*'],
  bulmoe: ['#3f2a33 #ff7a1a #ffd23f k Hb* Si* Mi*'],
  taeyanggal: ['#d9731a #ffe08a #ffd23f k Ti* B'],
  yongoreum: ['#0f5f9c #7df0e0 #d6ffff k Mn Tn* Wn*'],
  binghaon: ['#1f4f9e #bfefff #e0fbff f Wc* Fc* Tn* Sc'],
  simhaewang: ['#4b1fa3 #ffd23f #7df9ff w C* Kn* o'],
  namubyeol: ['#5a4332 #4fae5c #d9ff6a k Kl* Sl* Tl*'],
  supdeung: ['#5f7f4a #d9b04a #d9ff6a w Sc* Hb* Kl B'],
  ipsaeyong: ['#1f7a48 #d9f99d #f0ffb0 k Kl* Sl Tl*'],
  cheondungi: ['#3b2a9e #ffe14d #7df9ff k Mb* Tb* Hu'],
  beongaegirin: ['#26348f #ffe14d #8ff3ff k Wb* Sb* B'],
  gigyeryong: ['#59647f #22d3ee #7df9ff k Sb Hd Tb'],
  kkamanghol: ['#1a1040 #c084fc #7df9ff k O* Ms Ts* o'],
  cheonmaru: ['#f4f1ff #ffd23f #c9e4ff k Kf* Hu B L'],
  eunharyong: ['#2f2180 #ff9df0 #fff2a8 k Ms* Ts* L'],
  seongyarok: ['#eef4ff #ffd23f #bfe6ff k Kf* Ha* L Ts* B'],
  /* 새 전설 15마리 */
  samyeomgyeon: ['#7a1f24 #ff7a1f #ffd23f k Si* Ti* B'],
  hongryeonjak: ['#a8123f #ffd23f #ff8a3d k Fp* Kp'],
  yongamsang: ['#7a3f34 #ff7a1f #ffd23f k Si* Sc'],
  cheongparyong: ['#1467b8 #7df0ff #e0ffff k Mn o'],
  seolpungho: ['#dcecfb #6fa8e8 #c9f0ff k Mc* Sc Ec'],
  haesinma: ['#0e4f7a #2fe0d0 #e8ffff k Mn* Tn* o'],
  gumihwa: ['#f4f7e4 #ff8fc4 #ffe08a k Mp Ep Sp'],
  samrimryong: ['#1f5c3a #8be04a #ffe08a k Sl* Tl*'],
  bichwisaja: ['#1f9e7a #ffd84d #c9ff9a k Wl* Tl* B X'],
  noerangwang: ['#2f3560 #ffe14d #8ff3ff k Wb* Tb* Mb'],
  cheolgapsang: ['#6f7c98 #22d3ee #ffe14d k P* Sb* Hu'],
  cheonroejo: ['#ffcf1f #3b2fa0 #fff27a k Fb* Tb* G'],
  heukseongryong: ['#3a2a78 #ff5fc8 #ffb8f0 k Ts* Sc'],
  eunhasaja: ['#3a3f9f #ffd6f5 #ffe98a k Ms Ts* L B'],
  seongharyong: ['#fff3d6 #ffc93d #b9a5ff k Ws* B o'],
  /* 크리스마스 */
  rudolkong: ['#a35f35 #e02b3c #ffd23f q N Mr G', '#7a3f2a #ffd23f #ff5a6e q C Mr* Ha* G B L'],
  santaguri: ['#8a5f4c #e02b3c #ffd23f b C G B'],
  nunmungi: ['#f4faff #5fa8f0 #e0fbff n G o', '#e6f3ff #2f6fd6 #e0fbff n C* X G L o'],
  trikong: ['#1c8049 #e02b3c #ffd23f n o', '#14693d #ffd23f #fff2a8 n Wl* L o'],
  jinjeokung: ['#c47a3c #8a4a22 #ff9fb8 n C Wp'],
  banjjakseum: ['#4a3a8f #5fe08a #ffd84d n Ss* o'],
  seonmulkong: ['#e02b3c #ffd23f #fff2a8 n Ws C o'],
  ttallangi: ['#ffc83d #e02b3c #fff2a8 n Wf* L o'],
  yangmalnyang: ['#ffa94d #e02b3c #ffd23f n C Es G'],
  nunsongyeou: ['#dcebff #5f9cf0 #bff4ff q Mc Ts* Ec G'],
  poinryong: ['#1f8f52 #ef3347 #ffe08a b Wl* Mp* Kp* Ha'],
  /* 새해 */
  haedodi: ['#ff8f2a #ffe27a #ffd23f t Wi Fi* X'],
  tteokgukong: ['#dfeaff #3f74d9 #e0fbff n L o'],
  kkachiseol: ['#2b3560 #ef3347 #7ae7ff b Wf* Kl G'],
  yeonnari: ['#fff1d6 #ef3347 #ffe14d n Wb o'],
  bokjumi: ['#d9264f #ffd23f #fff2a8 n Wp L o'],
  samjogo: ['#241a3a #ffb02e #ffd23f k Wi* Ti* Fi* X'],
  hwaryang: ['#e8472f #ffe08a #ffb02e q Mi Ti Fi', '#a3182f #ffcf4a #ff7a1a q Mi* Wi Ti* Hd B'],
  chotto: ['#f7a8d0 #ffd76a #ffb02e t Kp Wi L Fi'],
  maekomi: ['#c81e3a #3fae5f #ff8a2e t Wd Hd Si Ti'],
  hotpang: ['#f04a3a #fff1b8 #ffd23f w X Wi Fp P'],
  lavagom: ['#5a2b45 #ff8a3d #ffb02e b Si P B Fi', '#33182f #ff5a1f #ffd23f b Si* P* Hb Mi B'],
  noeulyeo: ['#ffb15a #8b3fd1 #ff7ad1 q Ti* Ei Mr G'],
  pokjuki: ['#3b3f9e #ffd23f #ff7a1a t Wn J Fi Kb'],
  hwasani: ['#5b2f3a #ff6a1a #ffd23f w Fi* Sc Hb P'],
  haenimi: ['#ffcb2e #ff6a1a #fff2a8 n Mi* Ms O G'],
  bangulbi: ['#3b82e0 #a5f3fc #e0fbff t Wn C o', '#2546b0 #7dd3fc #e0fbff t Wn* C* Mn X o'],
  mulbeomi: ['#8fc4ee #2f6fc4 #dff8ff f Sn Tn* Hu'],
  deungkkeobi: ['#4a9e86 #8a6a4a #a7f3d0 w Sc* Hb Fl B'],
  ppogeulge: ['#e8505f #ffd6e0 #bff4ff w Hb Sc P* X'],
  penggeuri: ['#2f4bb8 #e2e8f5 #ffd23f b P Fn G', '#1f2a6b #ffd23f #7ae7ff b C* P* Wf X G'],
  gaegulbang: ['#22b07a #ffd23f #ff7ad1 b Fr* C G'],
  nunkkoti: ['#b8dcff #5b8fe8 #e8fbff t Wc Kp Mc L'],
  goraeun: ['#3a63d8 #e8f4ff #a5e8ff f Wf* Tn* L'],
  soragong: ['#c084f0 #ffe08a #ffd6f5 t Kn* X En* Wn'],
  ssokssak: ['#7ed957 #2f9e4f #ff9fca b Wl Fl Kl', '#3fae5a #ffd6e8 #ff7ab8 b Wl* Mp Fl* Kl* X'],
  beoseotong: ['#d9534f #ffe9c4 #a7f3a0 t Kl* Wl o Fl'],
  dotoli: ['#b06f35 #4fae5c #c5f08a t Fl* Kl Ha B'],
  seoninkong: ['#2f9e74 #ff6fae #ffd23f b P* Fp* Sr Hb'],
  hobaki: ['#e8751a #5b3f9e #ffd23f w Wd* Mi Hd Fl'],
  kkulbong: ['#ffc21a #5b3a7a #fff2a8 f Wf* X Mr G'],
  ipto: ['#f2a65a #d9482b #ffe08a b El* Kl Tl', '#e06a2b #2f8f4a #ffd23f b El* Ha Ml C* G'],
  kkotppul: ['#f3d9c0 #ff8fc0 #ffd6ea q Mp Ha* Tp G'],
  geonjeoni: ['#ffb01a #2f3a6b #7df9ff b Wb P Fb', '#2f3a6b #ffd23f #7df9ff b Wb* P* Mb B G'],
  peulleogi: ['#7a8cf0 #ffd23f #7df9ff b Tb* Eb P B G'],
  gureumjjing: ['#5b5f94 #ffd23f #fff6a0 w Kb* Hb Mb L'],
  robokong: ['#3fb0e0 #ff8a3d #7df9ff b J P B', '#e8f0ff #3b5be0 #7df9ff b J Wd P* Hu B'],
  tibizzi: ['#b8324a #ffd23f #7df9ff t Wb* P Eb J'],
  radibung: ['#5b34d0 #ff6fd1 #7df9ff w P* Wb Fb B'],
  ppiyongdo: ['#3f4fc4 #ffe14d #7df9ff q Mb* Sb* Tb'],
  neonyang: ['#2a1f5e #ff4fc4 #3df5ff q Sb Ts* Es G B'],
  wiseongi: ['#dfe6ff #3b5be0 #7df9ff n O J Wc o'],
  dalto: ['#e8dcff #8b6be8 #ffe98a b Er* N C', '#b9a5ff #3f2f8f #ffe98a b Er* C* L Ws G'],
  kkubeok: ['#a9b4f5 #ffe98a #ffffff w Wf Kr* L o'],
  jelligom: ['#e8489a #ffd23f #ffb8e0 b X C P G'],
  yuryeong: ['#d6ccff #4b2f8f #c9a5ff t C* Hd L o'],
  choseungi: ['#ffd76a #6a4fd0 #ffffff n Ms Ws L'],
  haengseongi: ['#6f5fe0 #ff9fd6 #ffe98a n O* o Ms L'],
  oegyekong: ['#3fc98a #8b3fe0 #e0a5ff b C* Es P G'],
  hwagalgi: ['#4a1020 #ffd23f #ff6a1a m Wi Mi Hu B'],
  bihwaryong: ['#e8622a #ffe08a #ffd23f m Sc Mi', '#fff0d0 #d92f2f #ffb02e m Wf* Mi* Ha Ti L'],
  seorineuk: ['#dcefff #3f6fd0 #a5f3ff m Mc Hu Tc* Wc'],
  padoryong: ['#123f8f #7df0ff #d6ffff m Wn* Mn Tn* Hd'],
  bawigom: ['#4f5a52 #7ed67a #d9f99d m P* Sl* Hb Kl'],
  gaonppul: ['#f0e4c8 #4fae5c #ffe98a m Wl* Ml L Tl'],
  gangcheol: ['#39436b #ffd23f #7df9ff m P* Sb', '#e4eaff #3b5be0 #ffe14d m Wb* Mb P* Hu Tb'],
  pokpungmae: ['#1f2560 #ffe14d #7df9ff m Fb* Mf Tf* G'],
  noeho: ['#f4f7ff #4fc3ff #ffe14d m Mb* Wb Tb* B'],
  modakmeong: ['#b8683a #ffb84a #ff7a1a q Mr Ti Si', '#7a2f2a #ffd23f #ff7a1a q Mi* Si* Ti* Wi G'],
  hururu: ['#2f3a6b #ffd23f #ff7a1a w Hb Fi P Wi'],
  seongnyang: ['#c98a5a #e8362f #ffb02e b Fi* Wi C B'],
  hongrang: ['#d92f2f #ffe08a #ffb02e q Mi Ti* P Si'],
  kkureung: ['#8f2f3f #ff8a2e #ffd23f q Hb* Si* P B'],
  sudallae: ['#8a5a3f #5bc4e0 #ffd6ea b C N Tn', '#5f3f3a #3fa0e0 #ffd6ea b C* P* X Tn* G'],
  meokmul: ['#7a3fc0 #ffd23f #e0a5ff t Wn Kn Hd o'],
  haemarin: ['#ff6fa0 #ffe08a #bff4ff t Wn* Sn Mn L'],
  ppangbok: ['#f59a1f #e8482f #fff2a8 w Sc* Tn* X Mr'],
  sangeomung: ['#2f4a7a #dbeaff #7df9ff f Wn Tn* P Sc'],
  dolgorae: ['#2f6fe0 #c9f7ff #a5f3ff f Wn* Tn* Sc Hu'],
  binggom: ['#cfe6fb #6fb0ee #e0fbff q Sc P', '#8fb8e8 #ffffff #c9f7ff q Sc* P* Mc X B'],
  daerong: ['#f4f1e4 #2f8f4a #c5f08a b N C Kl P'],
  ttalgi: ['#e0264f #ffd6e0 #fff2a8 b Kp* Fp Wl'],
  bamtol: ['#7a4a2b #a3c94a #ffe08a q Mr* Sr* P Hb'],
  dalpaeng: ['#8fc46a #ffd23f #ffe98a f Wl Sc L El'],
  haebara: ['#ffb01a #2f9e4f #ffe98a t Mp* Kl* X Wl'],
  deuroni: ['#2f3f7a #ff8a3d #7df9ff n Wd J* Hu P'],
  robomeong: ['#c9d4ea #3b82f0 #7df9ff q J P Es', '#2f3a5e #ffd23f #7df9ff q Wb* P* Mb Ts B'],
  jjiritjang: ['#2233a0 #ffe14d #7df9ff f Sb* Mb Wn Tb'],
  chalkak: ['#3a2f5e #ff8fc0 #ffe98a b X Wb* Mb'],
  beongaeyang: ['#6f7fe0 #ffe14d #fff6a0 q Hr* Mr* Tb Sb'],
  ujuham: ['#e8a05a #5b4fe0 #ffe98a b C* J O Es'],
  orora: ['#1f3f8f #7df5d0 #ff9df0 q Ts* Ms Es* Hu'],
  kkummeok: ['#7a6ff0 #ffc9f0 #ffe98a q Ws Mr', '#3a2f8f #ff9df0 #ffe98a q Ws* C L Ms* X'],
  /* 대표 마스코트 */
  bulbul: ['#4f9cf0 #c9f0ff #a5f3ff t Wn Tn Ep', '#2f4fd0 #ff9df0 #c9f7ff t Wn* Mc* Hu Ep*'],
  coini: ['#ffcf4a #8b5cf6 #fff2a8 n Wf P B', '#ff9d2e #5b2fd0 #fff2a8 n Wf* Ms* P* L B'],
  doldol: ['#8f7cf0 #5be0c8 #a5fff0 b Wc P Hb', '#4b2fa0 #3df5d0 #a5fff0 b Wc* P* Mc Hb B'],
  gamdol: ['#6f5cf0 #ff6fd1 #7df9ff w Wb P Eb', '#3a1f8f #ff4fc4 #7df9ff w Wd* J P* Mb L'],
  jjirit: ['#5b7cf0 #ffe14d #fff6a0 b Wb Tb Eb', '#3a3fc0 #ffe14d #7df9ff b Wb* Mb* P Hu B'],
  banjjak: ['#ff9fd0 #ffd23f #fff2a8 b Wf C o', '#ff6fb8 #5b6ff0 #fff2a8 b Wf* C* Ms L G'],
  malang: ['#6fb0f5 #c084fc #ffd6f5 t Wf Tp Ep', '#8b5cf6 #ffd23f #ffd6f5 t Wf* Mp* L o'],
  hexa: ['#9f7cf0 #5be0ff #ffd6f5 b Wc P B', '#5b3fd0 #ff9df0 #7df9ff b Wc* Mc P* L B'],
};
const GLOW = { i: 1, c: 1, b: 1, s: 1 };
/* 납작한 한 조각: 아래가 원점, 위로 자라요 */
const PROF = { f: (t) => Math.pow(sin(PI * Math.pow(t, .62)), .7), l: (t) => sin(PI * Math.pow(t, .75)) * (1 - t * .15), p: (t) => Math.pow(sin(PI * Math.pow(t, 1.35)), .75), i: (t) => Math.pow(sin(PI * Math.pow(t, .45)), 1.1), c: (t) => (t < .3 ? .35 + t * 2.1 : (1 - t) / .7), b: (t) => .75 * (1 - t) + .12, r: (t) => Math.pow(1 - t, .7) * (.6 + .4 * Math.min(1, t * 6)), n: (t) => (.35 + .65 * t) * (t > .8 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - .8) / .2, 2))) : 1), s: (t) => Math.pow(1 - t, 1.3) };
function plate(k, L, W, c1, c2, th) {
  const g = new T.SphereGeometry(1, k === 'c' ? 6 : 10, 9), p = g.attributes.position, a = new T.Color(c1), b = new T.Color(c2), C = new Float32Array(p.count * 3), o = PROF[k]; th = th || Math.min(.055, W * .5) * (k === 'r' || k === 'c' || k === 's' ? 1.6 : 1);
  for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + 1) / 2, r = Math.hypot(p.getX(i), p.getZ(i)) || 1e-6, q = Math.max(0, Math.min(1, t < .001 || t > .999 ? 0 : o(t))), z = k === 'b' ? (Math.abs((t * 1.6 % 1) - .5) - .25) * W * 2.2 : k === 'i' ? sin(t * 4.2) * W * .28 : 0; p.setXYZ(i, p.getX(i) / r * W * q + z, t * L, p.getZ(i) / r * th * q); const m = t * t * .9; C[i * 3] = mixn(a.r, b.r, m); C[i * 3 + 1] = mixn(a.g, b.g, m); C[i * 3 + 2] = mixn(a.b, b.b, m); }
  g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const put = (g, x, y, z, rx, ry, rz) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
/* 색 바꾸기: 원래 몸색과 가까운 자리는 새 몸색으로, 무늬와 배는 조금만 */
function recolor(k, main, acc, beast) {
  const cnt = new Map(); for (const g of k.H ? k.base : [k.sol[0]]) { const c = g.attributes.color; for (let i = 0; i < c.count; i += 2) { const q = [c.getX(i), c.getY(i), c.getZ(i)], l = (q[0] + q[1] + q[2]) / 3; if (l < .03) continue; const y = q.map((v) => Math.round(v * 5)).join(), o = cnt.get(y) || [0, 0, 0, 0]; o[0]++; o[1] += q[0]; o[2] += q[1]; o[3] += q[2]; cnt.set(y, o); } }
  const best = [...cnt.values()].sort((a, b) => b[0] - a[0])[0] || [1, 1, 1, 1], A = [best[1] / best[0], best[2] / best[0], best[3] / best[0]], M = new T.Color(main), X = new T.Color(acc), lA = (A[0] + A[1] + A[2]) / 3 + .02;
  const go = (g, f) => { const c = g.attributes.color, p = g.attributes.position, n = g.attributes.normal; g.computeBoundingBox(); const b = g.boundingBox; for (let i = 0; i < c.count; i++) { let q = [c.getX(i), c.getY(i), c.getZ(i)]; const l = (q[0] + q[1] + q[2]) / 3; if (l < .035) continue; const d = Math.hypot(q[0] - A[0], q[1] - A[1], q[2] - A[2]), w = 1 - sm(.22, .62, d), s = Math.max(.6, Math.min(1.25, (l + .02) / lA)); if (w > 0) { const m = [M.r * s, M.g * s, M.b * s]; q = q.map((v, j) => mixn(v, Math.min(1, m[j]), w * .94)); } const e = f ? f(p.getX(i), p.getY(i), p.getZ(i), n.getY(i), b, w) : 0; if (e > 0) q = [mixn(q[0], X.r, e), mixn(q[1], X.g, e), mixn(q[2], X.b, e)]; c.setXYZ(i, q[0], q[1], q[2]); } };
  const base = new Set(k.H ? k.base : [k.sol[0]]), H = k.H; k.sol.forEach((g) => go(g, base.has(g) ? (H ? (x, y, z, ny, b, w) => w * .8 * (H[2] > .1 ? sm(.6, .95, ny) * sm(H[2] - H[3] * .3, H[2] - H[3] * 1.3, z) : 0) : (x, y, z, ny, b, w) => w * .9 * sm(.42, .1, (y - b.min.y) / (b.max.y - b.min.y + .001))) : (x, y, z, ny, b, w) => w * sm(.55, 1, (y - b.min.y) / (b.max.y - b.min.y + .001)) * .9));
  new Set([...k.legs, ...k.swing].map((l) => l.g)).forEach((g) => go(g, (x, y, z, ny, b) => sm(.5, .2, (y - b.min.y) / (b.max.y - b.min.y + .001)) * .92));
  new Set(k.wings.map((l) => l.g)).forEach((g) => go(g, (x, y, z, ny, b) => sm(.4, 1, Math.abs(x) / (Math.max(-b.min.x, b.max.x) + .001)) * .8));
}
/* 몸 늘리기: 점을 옮기고, 면의 방향도 정확히 다시 맞춰요 */
function bend(g, f) {
  const p = g.attributes.position, n = g.attributes.normal, e = .002; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), o = f(x, y, z), a = f(x + e, y, z), b = f(x, y + e, z), c = f(x, y, z + e), u = [0, 1, 2].map((j) => a[j] - o[j]), v = [0, 1, 2].map((j) => b[j] - o[j]), w = [0, 1, 2].map((j) => c[j] - o[j]), N = [n.getX(i), n.getY(i), n.getZ(i)], cr = (A, B) => [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], q1 = cr(v, w), q2 = cr(w, u), q3 = cr(u, v), R = [0, 1, 2].map((j) => q1[j] * N[0] + q2[j] * N[1] + q3[j] * N[2]), l = Math.hypot(...R) || 1; p.setXYZ(i, ...o); n.setXYZ(i, R[0] / l, R[1] / l, R[2] / l); }
}
const SHAPE = { q: [{ ls: 1.45, len: 1.12, nk: .1, hs: .84, bw: .98 }, { ls: 1.8, len: 1.25, nk: .2, hs: .76, bw: 1.12 }], b: [{ ls: 1.6, ty: 1.2, bw: 1.04, hs: .88 }, { ls: 2.1, ty: 1.5, bw: 1.22, hs: .78 }], t: [{ ls: 1.7, sx: .96, sy: 1.18 }, { ls: 2.2, sx: 1, sy: 1.34 }], w: [{ ls: 1.6, sx: 1.16, sy: 1.02 }, { ls: 1.9, sx: 1.26, sy: 1.12 }], n: [{ ls: 1.6, sx: 1.05, sy: 1.05 }, { ls: 2, sx: 1.1, sy: 1.1 }], f: [{ ls: 1.4, sx: .98, sy: 1.02, sz: 1.3 }, { ls: 1.6, sx: 1.02, sy: 1.05, sz: 1.45 }], m: [{ ls: 1.06, len: 1, nk: .04, hs: .95, bw: 1.03 }, { ls: 1.12, len: 1.05, nk: .1, hs: .92, bw: 1.1 }], k: [{ ls: 1.2, len: 1.08, nk: .14, hs: .8, bw: 1.14 }, { ls: 1.26, len: 1.12, nk: .18, hs: .78, bw: 1.18 }] };
function grow(k, sh, v) {
  const s = SHAPE[sh][v], L = k.legs.length ? Math.max(...k.legs.map((l) => l.p[1])) : 0, dy = L * (s.ls - 1), H = k.H, th = (sh === 'm' || sh === 'k') ? 1.03 : v ? 1.3 : 1.14; let f, b0 = 1e9, b1 = -1e9; [...new Set([k.sol[0], ...k.base])].forEach((g) => { g.computeBoundingBox(); b0 = Math.min(b0, g.boundingBox.min.y); b1 = Math.max(b1, g.boundingBox.max.y); });
  if (H && s.hs) { const r = H[3], quad = H[2] > .1, ty = s.ty || 1, neck = H[1] - r * .9, H2 = [0, quad ? H[1] + dy + s.nk : neck * ty + dy + r * .9 * s.hs, H[2] * (s.len || 1) + (quad ? s.nk * .3 : 0)]; f = (x, y, z) => { const w = quad ? sm(H[1] - r * 1.25, H[1] - r * .55, y) * sm(H[2] - r * 1.9, H[2] - r * .9, z) : sm(neck - r * .22, neck + r * .25, y), bw = s.bw * (1 + (quad ? .06 : .1 * v) * sm(neck - r * 1.4, neck - r * .4, y)), B = [x * bw, y * ty + dy, z * (s.len || 1)], A = [H2[0] + x * s.hs, H2[1] + (y - H[1]) * s.hs, H2[2] + (z - H[2]) * s.hs]; return [mixn(B[0], A[0], w), mixn(B[1], A[1], w), mixn(B[2], A[2], w)]; }; k.H = [0, H2[1], H2[2], r * s.hs]; }
  else { const sx = s.sx || s.bw || 1, sy = s.sy || s.ty || 1.05, sz = s.sz || sx; f = (x, y, z) => [x * sx, b0 + (y - b0) * sy + dy, z * sz]; if (H) k.H = [0, b0 + (H[1] - b0) * sy + dy, H[2] * sz, H[3] * sx]; }
  new Set([...k.sol, ...k.face, ...k.gl]).forEach((g) => bend(g, f)); const seat = f(...k.seat); k.seat = [0, seat[1], seat[2]];
  new Set(k.legs.map((l) => l.g)).forEach((g) => { g.scale(th, s.ls, th); if ((sh === 'm' || sh === 'k')) return; g.computeBoundingBox(); const b = g.boundingBox, q = b.max.y - b.min.y; bend(g, (x, y, z) => { const t = (y - b.min.y) / q, m = t < .3 ? mixn(1.16, .84, sm(.1, .3, t)) : mixn(.84, 1.06, sm(.4, .95, t)); return [x * m, y, z * m]; }); }); k.legs.forEach((l) => { const q = f(l.p[0], b0 + .001, l.p[2]); l.p = [q[0], l.p[1] * s.ls, q[2]]; });
  const sc = (a, m) => { new Set(a.map((l) => l.g)).forEach((g) => g.scale(m, m, m)); a.forEach((l) => { l.p = f(...l.p); }); }; sc(k.wings, sh === 'k' ? 1.4 : sh === 'm' ? 1.1 : 1.3); k.swing.forEach((l) => { const m = (sh === 'm' || sh === 'k') ? 1 : l.arm ? 1.12 + v * .12 : 1.25 + v * .15; if (l.arm) l.g.scale(s.bw || s.sx || 1, m, m); else l.g.scale(m, m, m); l.p = f(...l.p); });
}
export function evolve(id, st, k, beast, own) {
  const d = own || (D[id] && D[id][st - 1]); if (!d) return; const [main, acc, glow, sh, ...parts] = d.split(' '), last = own || !D[id][st], v = last ? 1 : 0; recolor(k, main, acc, beast); grow(k, sh, v);
  /* 달 자리 재기 */
  const V = []; [...new Set(k.H ? k.base : [k.sol[0], ...k.base])].forEach((g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i += 2) V.push([p.getX(i), p.getY(i), p.getZ(i)]); }); const top = Math.max(...V.map((p) => p[1])), bot = Math.min(...V.map((p) => p[1])), hh = top - bot, half = Math.max(...V.map((p) => Math.abs(p[0]))), ext = (ok, fn, z) => { let m = -1e9; for (const p of V) if (ok(p)) m = Math.max(m, fn(p)); return m < -1e8 ? z : m; };
  let solTop = 0; k.sol.forEach((g) => { g.computeBoundingBox(); solTop = Math.max(solTop, g.boundingBox.max.y); }); k.hh = Math.min(solTop, top + hh * .3);
  const H = k.H || [0, bot + hh * .55, 0, Math.min(half, hh * .5)], quad = !!k.H && H[2] > .1, obj = !k.H, r = H[3], u = beast ? .95 : obj ? Math.min(.95, Math.max(.6, hh * .8)) : .85, neck = obj ? bot + hh * .3 : H[1] - r * 1.05, sy = quad ? H[1] - r * 1.5 : obj ? bot + hh * .5 : neck - .06;
  const back = (y) => -ext((p) => Math.abs(p[0]) < half * .35 && Math.abs(p[1] - y) < .08, (p) => -p[2], half * .8), side = (y, z) => ext((p) => Math.abs(p[1] - y) < .07 && (z === undefined || Math.abs(p[2] - z) < .12), (p) => p[0], half * .8), front = (y) => ext((p) => Math.abs(p[0]) < .1 && Math.abs(p[1] - y) < .07, (p) => p[2], half * .8), crest = (z) => ext((p) => Math.abs(p[0]) < .08 && Math.abs(p[2] - z) < .08, (p) => p[1], top), rear = -ext(() => true, (p) => -p[2], half);
  const lite = '#' + new T.Color(acc).lerp(new T.Color('#ffffff'), .45).getHexString(), col = (t) => (GLOW[t] ? [acc === '#ffffff' ? main : t === 'i' ? '#ff5a1f' : acc, glow] : t === 'l' ? ['#2f9e4f', acc] : [acc, lite]), add = (t, ...g) => (GLOW[t] ? k.gl : k.sol).push(...g), both = (t, g) => add(t, g, mir(g)), headZ = quad ? H[2] - r * .1 : H[2] || 0;
  for (const P of parts) {
    const big = P.endsWith('*') ? 1.3 : 1, a = P[0], t = P[1] && P[1] !== '*' ? P[1] : '', c = col(t), S = u * big;
    if (a === 'W') { let g; const fish = sh === 'f' && !quad, z = fish ? .05 : back(sy) * .7, x = quad ? Math.min(side(sy, 0) * .45, .3) : Math.min(side(sy, fish ? 0 : undefined) * .78, .5), Z = quad ? Math.min(.1, H[2] - r) : z; if (t === 'd') { g = wing([[0, .05], [.3, .42], [.75, .66], [1.2, .6], [1, .34], [1.05, .08], [.74, .1], [.66, -.16], [.4, -.04], [.28, -.24], [0, -.12]].map((p) => [p[0] * S * .95, p[1] * S * .95]), .035, main, acc); } else { const n = t === 'i' || t === 'c' || t === 'b' ? 4 : 5, L = []; for (let i = 0; i < n; i++) { const q = i / (n - 1), l = S * (t === 'n' ? .85 : 1.02) * (1 - q * .5); L.push(put(plate(t, l, l * ({ l: .2, f: .17, n: .2, p: .24 }[t] || .15), i % 2 ? c[0] : c[1], i % 2 ? c[1] : c[0]), .02, 0, -i * .012, 0, 0, -(.45 + q * 1.5))); } g = T.mergeGeometries(L); } g.rotateY(quad ? .35 : .12); k.wing ? k.wing(g, x, quad ? crest(Z) - .06 : sy, Z, { rest: .12 }) : k.wings.push({ g, p: [x, crest(Z) - .08, Z], s: 1, rest: .1 }, { g: mir(g), p: [-x, crest(Z) - .08, Z], s: -1, rest: .1 }); }
    else if (a === 'M') { const n = t === 'b' || t === 'c' ? 11 : 14, w = ext((p) => Math.abs(p[1] - H[1]) < r * .7 && p[2] > headZ - r, (p) => Math.abs(p[0]), r), R = Math.min(w, r * 1.25) * .72, l = Math.min(.62, r * 1.25) * big; for (let j = 0; j < (big > 1 ? 2 : 1); j++) for (let i = 0; i < n; i++) { const q = (i + j * .5) / n * PI * 2, m = l * (i % 2 ? .82 : 1) * (j ? .78 : 1), g = plate(t, m, m * ({ r: .3, p: .3, l: .26, n: .26, f: .24 }[t] || .22), (i + j) % 2 ? c[0] : c[1], (i + j) % 2 ? c[1] : c[0]); g.rotateX(-.28); g.rotateZ(-q); add(t, put(g, sin(q) * R, H[1] + cos(q) * R * .96, headZ - r * (.34 + j * -.22))); } }
    else if (a === 'K') { const n = 10, y = quad ? neck + .04 : neck, R = Math.min(side(y) || r, half) * .82, Z = (front(y) + back(y)) / 2, l = S * .42; for (let i = 0; i < n; i++) { const q = i / n * PI * 2, g = plate(t, l, l * ({ p: .42, l: .34, n: .4, r: .36 }[t] || .26), i % 2 ? c[0] : c[1], i % 2 ? c[1] : c[0]); g.rotateX(obj ? 1.75 : 2.05); g.rotateY(q); add(t, put(g, sin(q) * R, y + .03, Z + cos(q) * R)); } }
    else if (a === 'S') { const n = big > 1 ? 7 : 5, z0 = quad ? H[2] - r * 1.2 : 0, z1 = rear + .08; for (let i = 0; i < n; i++) { const q = i / (n - 1), l = S * .42 * (.65 + sin(q * PI) * .5); let g; if (quad || sh === 'f' || beast) { const z = mixn(z0, z1, q); g = put(plate(t, l, l * ({ n: .55, l: .34, f: .3, r: .34 }[t] || .3), c[0], c[1], .05), 0, crest(z) - .06, z, -.55); } else { const y = mixn(top - hh * .08, bot + hh * .25, q); g = put(plate(t, l, l * .32, c[0], c[1], .05), 0, y, back(y) + .06, -1.05 - q * .35); } if (t !== 'n' && t !== 'c') g.rotateZ(0); if (t === 'n' || t === 'l') { /* 세로로 서요 */ const m = g; m.computeBoundingBox(); } add(t, g); if (big > 1 && i && i < n - 1) for (const s of [-1, 1]) { const h = g.clone(); h.scale(.72, .72, .72); h.computeBoundingBox(); const cc = new T.Vector3(); g.computeBoundingBox(); g.boundingBox.getCenter(cc); h.translate(s * Math.min(.17, half * .4), cc.y * .28 - .05, cc.z * .28); add(t, h); } } }
    else if (a === 'T') { const n = big > 1 ? 7 : 4, y = quad || sh === 'f' ? mixn(bot, crest(rear + .2), .72) : bot + hh * .18, L = []; for (let i = 0; i < n; i++) { const q = n > 1 ? i / (n - 1) - .5 : 0, l = S * (.95 - Math.abs(q) * .35), g = plate(t, l, l * ({ n: .24, l: .24, r: .24, p: .26, f: .2, s: .17 }[t] || .18), i % 2 ? c[0] : c[1], i % 2 ? c[1] : c[0], .06); g.rotateZ(-q * (big > 1 ? 2.3 : 1.5)); L.push(g); } const g = T.mergeGeometries(L); g.rotateX(t === 'n' && sh === 'f' ? -1.45 : -.85); k.swing.push({ g, p: [0, y, quad || sh === 'f' || beast ? rear + .1 : back(y) + .06] }); }
    else if (a === 'F') { const n = big > 1 ? 5 : 3, l = S * .55; for (let i = 0; i < n; i++) { const q = i - (n - 1) / 2, m = l * (1 - Math.abs(q) * .16); add(t, put(plate(t, m, m * ({ l: .3, p: .36, r: .26, n: .26 }[t] || .24), i % 2 ? c[1] : c[0], i % 2 ? c[0] : c[1], .06), q * .06, (obj ? k.hh : H[1] + r * .78) - .03, headZ - r * .12, -.22, 0, -q * .42)); } }
    else if (a === 'E') { const l = S * .55, g = plate(t, l, l * ({ l: .3, r: .26, n: .34 }[t] || .24), c[0], c[1], .06); both(t, put(g, r * .72, H[1] + r * .5, headZ - r * .15, -.35, 0, -.75)); }
    else if (a === 'H') { const x = r * .55, y = H[1] + r * .72, z = headZ + r * .05, q = S * .5, cH = '#f3e3c0', L = []; if (t === 'r') { const p = []; for (let i = 0; i < 9; i++) { const w = i / 8 * 5.2; p.push([x + .04 + i * .022, y - .02 + sin(w + 1.2) * q * .34 * (1 - i * .06) - q * .1, z - q * .18 - cos(w + 1.2) * q * .34 * (1 - i * .06)]); } for (let i = 0; i < 8; i++) L.push(ball(...p[i], .095 - i * .007, .095 - i * .007, .095 - i * .007, i % 2 ? cH : acc)); for (let i = 0; i < 7; i++) L.push(ball(...p[i].map((e, j) => (e + p[i + 1][j]) / 2), .085 - i * .007, .085 - i * .007, .085 - i * .007, i % 2 ? acc : cH)); } else if (t === 'b') L.push(horn([[x, y - .06, z], [x + q * .5, y + q * .05, z], [x + q * .55, y + q * .75, z + .04]], .09 * S / .85, cH, 9)); else if (t === 'd') L.push(horn([[x * .8, y - .05, z], [x + q * .2, y + q * .5, z - q * .3], [x + q * .16, y + q * .85, z - q * .95]], .075, acc, 9)); else if (t === 'a') { const h = S * .8, b = [[x * .8, y - .05, z], [x + h * .32, y + h * .4, z - .08], [x + h * .26, y + h, z - .02]]; L.push(horn(b, .045, cH, 8), horn([[x + h * .2, y + h * .28, z - .05], [x + h * .55, y + h * .42, z + .06], [x + h * .6, y + h * .68, z + .08]], .032, cH, 7), horn([[x + h * .29, y + h * .52, z - .06], [x + h * .62, y + h * .72, z - .1], [x + h * .64, y + h * 1, z - .1]], .03, cH, 7), ball(x + h * .26, y + h, z - .02, .05, .05, .05, glow), ball(x + h * .6, y + h * .7, z + .08, .045, .045, .045, glow), ball(x + h * .64, y + h * 1.02, z - .1, .045, .045, .045, glow)); } if (t === 'u') { const zz = obj || quad ? headZ + r * .55 : r * .45, yy = ext((p) => Math.abs(p[0]) < .08 && Math.abs(p[2] - zz) < .08, (p) => p[1], H[1] + r * .8); k.gl.push(horn([[0, yy - .05, zz], [0, yy + S * .28, zz + .06], [0, yy + S * .62, zz + .03]], .07, glow, 9)); } else L.forEach((g) => k.sol.push(g, mir(g))); }
    else if (a === 'C') { const y1 = obj ? bot + hh * .62 : quad ? H[1] - r * .95 : neck + .08, y0 = Math.max(.05, big > 1 ? .06 : bot * .7), R = (side(y1) || half) * 1.02, g = new T.CylinderGeometry(R * .84, R * (big > 1 ? 1.3 : 1.12) + .05, y1 - y0, 26, 8, true, PI * .58, PI * .84), p = g.attributes.position, C2 = new Float32Array(p.count * 3), A = new T.Color(acc), B = new T.Color(lite), zc = quad ? H[2] - r * 1.1 : 0, bz = Math.max(.12, -(back(y1)) + zc); for (let i = 0; i < p.count; i++) { const w = Math.atan2(p.getX(i), p.getZ(i)), e = (p.getY(i) + (y1 - y0) / 2) / (y1 - y0), f = 1 + cos(w * 9) * .05 * (1 - e); p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f * Math.max(1, bz / (R * .86)) + .02); const q = e < .1 ? B : A; C2.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(C2, 3)); g.computeVertexNormals(); const h = g.clone(); { const I = h.index.array; for (let i = 0; i < I.length; i += 3) { const e = I[i]; I[i] = I[i + 1]; I[i + 1] = e; } h.scale(.97, 1, .97); h.computeVertexNormals(); } const m = T.mergeGeometries([g, h]); m.translate(0, -(y1 - y0) / 2, 0); k.swing.push({ g: m, p: [0, y1, zc], arm: 0, cape: 1 }); k.gl.push(ball(R * .62, y1 - .02, zc + front(y1) * .55, .05, .05, .05, glow), ball(-R * .62, y1 - .02, zc + front(y1) * .55, .05, .05, .05, glow)); }
    else if (a === 'P') { const y = quad ? sy + .1 : obj ? bot + hh * .5 : neck - .02, Z = quad ? H[2] - r * 1.1 : 0, x = side(y, Z), q = S * .19; both('', put(new T.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI * .55), 0, 0, 0).constructor && (() => { const g = new T.SphereGeometry(1, 16, 9); g.scale(q * .95, q * .8, q * 1.1); g.rotateZ(-.45); g.translate(x + q * .12, y + q * .25, Z); return tint(g, acc); })()); both('', (() => { const g = new T.SphereGeometry(1, 14, 8); g.scale(q * .7, q * .5, q * .8); g.rotateZ(-.45); g.translate(x + q * .35, y + q * .75, Z); return tint(g, lite); })()); if (big > 1) both('', horn([[x + q * .4, y + q * .8, Z], [x + q * 1.2, y + q * 1.5, Z - .02], [x + q * 1.4, y + q * 2.5, Z - .04]], q * .42, lite, 8)); }
    else if (a === 'B') new Set(k.legs.map((l) => l.g)).forEach((g) => { g.computeBoundingBox(); const b = g.boundingBox, w = (b.max.x - b.min.x) / 2, n = tint(new T.TorusGeometry(w * .95, w * .26, 7, 18), glow); n.rotateX(PI / 2); n.translate(0, b.min.y + (b.max.y - b.min.y) * .42, 0); const f = g.clone(); ['uv'].forEach((e) => { f.deleteAttribute(e); n.deleteAttribute(e); }); const m = T.mergeGeometries([f, n]); k.legs.forEach((l) => { if (l.g === g) l.g = m; }); });
    else if (a === 'G') { const y = obj ? bot + hh * .26 : quad ? neck : neck - r * .32, z = front(y), g = new T.OctahedronGeometry(.1, 0); g.scale(.85, 1.2, .5); k.gl.push(put(tint(g, glow), 0, y, z + .02)); const o = tint(new T.TorusGeometry(.105, .025, 6, 18), acc); k.sol.push(put(o, 0, y, z + .005)); }
    else if (a === 'O') { const R = half * 1.55 * Math.sqrt(big), g = tint(new T.TorusGeometry(R, .06, 8, 54), acc), h = tint(new T.TorusGeometry(R * 1.2, .035, 8, 54), glow); [g, h].forEach((e) => { e.scale(1, 1, .5); e.rotateX(PI / 2 - .25); e.rotateZ(.18); e.translate(0, bot + hh * .5, 0); }); k.sol.push(g); k.gl.push(h); }
    else if (a === 'o') for (let i = 0; i < 4; i++) { const q = i * PI / 2 + .6, R = half * 1.4 + .12; k.gl.push(ball(sin(q) * R, bot + hh * (.35 + i % 2 * .4), cos(q) * R * .8, .075, .075, .075, i % 2 ? glow : lite)); }
    else if (a === 'L') { const g = tint(new T.TorusGeometry(Math.max(.2, r * .72), .035, 8, 40), glow); g.rotateX(PI / 2 - .3); k.gl.push(put(g, 0, Math.max(k.hh, H[1] + r) + .2, headZ - .08)); }
    else if (a === 'X') { const R = Math.max(.15, Math.min(.26, r * .5)), y = (obj ? k.hh : H[1] + r * .84) - .04; k.sol.push(put(tint(new T.CylinderGeometry(R * 1.08, R, .11, 22), '#ffcf3a'), 0, y + .05, headZ)); for (let i = 0; i < 6; i++) { const q = i * PI / 3; k.sol.push(horn([[sin(q) * R, y + .08, headZ + cos(q) * R], [sin(q) * R * 1.12, y + .17, headZ + cos(q) * R * 1.12], [sin(q) * R * 1.2, y + .27, headZ + cos(q) * R * 1.2]], .055, '#ffcf3a', 7)); k.gl.push(ball(sin(q) * R * 1.2, y + .29, headZ + cos(q) * R * 1.2, .032, .032, .032, glow)); } }
    else if (a === 'J') { const y = quad ? sy + .16 : bot + hh * .5, z = quad ? -.05 : back(y) - .06, x = quad ? half * .95 : Math.min(.2, half * .5), q = S * .13; const c1 = tint(new T.CapsuleGeometry(q, q * 2.6, 5, 14), acc), c2 = tint(new T.CylinderGeometry(q * .7, q, q * .7, 14), '#5b6484'); c2.translate(0, -q * 2, 0); for (const g of [c1, c2]) { g.rotateX(quad ? 1.35 : .22); g.translate(x, y, z); both('', g); } const fl = plate('i', q * 5, q * .9, '#ff7a1a', glow, q * .7); fl.rotateX(PI); fl.translate(0, -q * 2.2, 0); fl.rotateX(quad ? 1.35 : .22); fl.translate(x, y, z); both('i', fl); }
    else if (a === 'N') { const y = neck + (obj ? hh * .02 : .03), R = Math.min(side(y), half) * 1.02, Z = (front(y) + back(y)) / 2, g = tint(new T.TorusGeometry(R, .075, 9, 30), acc); g.scale(1, Math.max(.8, (front(y) - back(y)) / 2 / R), 1.05); g.rotateX(PI / 2); k.sol.push(put(g, 0, y, Z)); const L = [-1, 1].map((s) => put(plate('n', S * .75, S * .13, acc, lite, .035), 0, 0, 0, -2.2, 0, s * .28)); k.swing.push({ g: T.mergeGeometries(L), p: [.06, y, back(y)] }); }
  }
}
Object.assign(D, DECO);
export const EVOLVED = D;
