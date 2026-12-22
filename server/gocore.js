/* STARLIGHT GO 규칙집. 서버(Render)·게임 화면·미리보기가 모두 이 파일 하나를 써요.
   잡기, 배틀, 교환, 레이드, 보주, 암즈, 레벨은 전부 여기서 정해요. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.KSGO = make(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
/* ───── 마스코트 표. id:희귀도:진화 횟수(0~2):키(m):타기(g 땅, f 하늘) ───── */
const SP = {}, REPS = { bulbul: 'fire', coini: 'star', doldol: 'grass', gamdol: 'elec', jjirit: 'elec', banjjak: 'star', malang: 'water', hexa: 'grass' };
const add = (type, row, cool) => row.trim().split(/\s+/).forEach((x) => { const [id, rar, evo, h, ride] = x.split(':'); SP[id] = { id, type, rar: +rar, evo: +evo, h: +h, ride: ride || '', cool: !!cool }; });
add('fire', 'hwaryang:0:2:.8 sutkong:0:0:.5 chotto:0:1:.7 maekomi:0:1:.7 toasti:0:0:.7 hotpang:1:1:.8 lavagom:1:2:1.5 noeulyeo:2:1:1.2 pokjuki:2:1:.9 hwasani:2:1:1.8 haenimi:3:1:1.6 bulsaerong:4:0:2.8:f');
add('water', 'bangulbi:0:2:.6 mulbeomi:0:1:1.1 deungkkeobi:0:1:1 ppogeulge:1:1:.8 penggeuri:0:2:.9 gaegulbang:0:1:.7 haerong:1:0:1 nunkkoti:1:1:.7 bingsuri:1:0:.9 goraeun:2:1:3.2:f soragong:3:1:1.3 yongoreum:4:0:3.4:f');
add('grass', 'ssokssak:0:2:.5 beoseotong:0:1:.8 dotoli:0:1:.5 keurobaa:0:0:.5 seoninkong:1:1:1.4 hobaki:1:1:1 kkulbong:0:1:.6 ipto:1:2:.8 subakdol:1:0:1 kkotppul:2:1:2:g nabirang:3:0:1.7 namubyeol:4:0:3.2');
add('elec', 'geonjeoni:0:2:.6 jeonguri:1:0:.6 peulleogi:0:1:.6 gureumjjing:1:1:1.1 robokong:0:2:1 tibizzi:1:1:.9 radibung:0:1:.8 bandijjing:1:0:.5 ppiyongdo:0:1:.6 neonyang:2:1:1.1 wiseongi:3:1:1.6 cheondungi:4:0:3.4:f');
add('star', 'dalto:0:2:.8 kkubeok:0:1:.9 somsatang:0:0:.6 jelligom:0:1:.9 doneoring:1:0:.7 yuryeong:1:1:.9 choseungi:1:1:1 makarongi:1:0:.7 haengseongi:2:1:1.6 oegyekong:2:1:.8 yunibyeol:3:0:2.1:g kkamanghol:4:0:2');
/* 멋진 친구 12종: go/cool.js 의 3D 조각 */
add('fire', 'hwagalgi:2:1:2.2:g bihwaryong:3:2:2.2:f', 1); add('water', 'seorineuk:2:1:1.7:g padoryong:3:1:2.8:g', 1);
add('grass', 'bawigom:1:1:2.3:g gaonppul:2:1:2.3:g', 1); add('elec', 'gangcheol:1:2:1.4:g pokpungmae:2:1:2.2:f noeho:3:1:2:g', 1);
add('star', 'bamgeurim:3:0:1.9:g cheonmaru:4:0:2.6:f eunharyong:4:0:4.2:f', 1);
/* 두 번째로 온 36종 */
add('fire', 'taeyanggal:4:0:3:g bulmoe:4:0:3.6:g modakmeong:0:2:.7 hururu:0:1:.7 seongnyang:0:1:.6 hongrang:3:1:1.9:g gungo:1:0:.7 kkureung:1:1:.9');
add('water', 'binghaon:4:0:5:f simhaewang:4:0:3.2:g sudallae:0:2:.7 meokmul:0:1:.6 haemarin:3:1:1.6 ppangbok:1:1:.7 sangeomung:2:1:1.9:g binggom:1:2:1.3:g');
add('grass', 'supdeung:4:0:3.4:g ipsaeyong:4:0:3.6:f daerong:3:1:1.4 ttalgi:0:1:.5 bamtol:0:1:.5 dalpaeng:1:1:.7 wandu:1:0:.7 haebara:0:1:.9');
add('elec', 'beongaegirin:4:0:3.2:g gigyeryong:4:0:3.6:f deuroni:1:1:.7 robomeong:0:2:.7 jjiritjang:1:1:1 sinhodeung:0:0:.9 chalkak:0:1:.6 beongaeyang:3:1:1.8:g');
add('star', 'ujuham:1:1:.6 orora:3:1:1.9:g morae:2:0:.9 kkummeok:0:2:.7');
Object.keys(REPS).forEach((id) => { SP[id] = { id, type: REPS[id], rar: 2, evo: 2, h: .95, ride: '', rep: true }; });
const SECRET = ['bamgeurim', 'cheonmaru'], WILD_IDS = Object.keys(SP).filter((id) => !SP[id].rep);
const RAR = ['일반', '고급', '희귀', '영웅', '전설'], RCOL = ['#94a3b8', '#4ade80', '#38bdf8', '#c084fc', '#fbbf24'];
const TYPES = ['fire', 'water', 'grass', 'elec', 'star'];
const ADV = { fire: ['grass'], grass: ['water', 'elec'], water: ['fire'], elec: ['water'], star: ['star'] };
const eff = (a, d) => (ADV[a].includes(d) ? 1.6 : a !== d && ADV[d].includes(a) ? 0.62 : 1);
const LV = 60;
const stageOf = (s, lv) => { const e = SP[s].evo; return e === 2 ? (lv >= 32 ? 2 : lv >= 15 ? 1 : 0) : e === 1 ? (lv >= 20 ? 1 : 0) : 0; };
const hOf = (p) => SP[p.s].h * (p.sz || 1) * [1, 1.28, 1.6][stageOf(p.s, p.lv)];
const szName = (z) => (z < .8 ? '꼬마' : z < .93 ? '작은' : z < 1.1 ? '보통' : z < 1.25 ? '큰' : '왕큰');
/* 키가 충분히 커야 탈 수 있어요 */
const rideOf = (p) => { const r = SP[p.s].ride; return r && hOf(p) >= (r === 'f' ? 2.2 : 1.5) ? r : ''; };
const petNeed = (lv) => 14 + 7 * lv, tlNeed = (l) => 60 + 45 * (l - 1);
/* ───── 암즈: 손목에 차고 마스코트를 소환·링크해요 ───── */
const ARMS = {
  dawn: { n: '새벽 암즈', r: 0, link: 1, en: 20, slot: 3, col: ['#cbd5e1', '#8b5cf6'] },
  sprout: { n: '새싹 암즈', r: 1, link: 1.2, en: 26, slot: 3, type: 'grass', col: ['#86efac', '#15803d'], cost: 150, tl: 3 },
  wave: { n: '물결 암즈', r: 1, link: 1.2, en: 26, slot: 3, type: 'water', col: ['#7dd3fc', '#0369a1'], cost: 150, tl: 3 },
  magma: { n: '마그마 암즈', r: 2, link: 1.45, en: 32, slot: 4, type: 'fire', col: ['#fdba74', '#b91c1c'], cost: 450, tl: 8 },
  neon: { n: '네온 암즈', r: 2, link: 1.45, en: 32, slot: 4, type: 'elec', col: ['#fef08a', '#7c3aed'], cost: 450, tl: 8 },
  comet: { n: '혜성 암즈', r: 3, link: 1.8, en: 40, slot: 5, type: 'star', col: ['#f0abfc', '#4338ca'] },
  scale: { n: '용비늘 암즈', r: 3, link: 1.8, en: 40, slot: 5, type: 'fire', col: ['#fca5a5', '#1f2937'] },
  bigstar: { n: '큰별 암즈', r: 4, link: 2.3, en: 50, slot: 6, type: 'star', col: ['#fde047', '#db2777'] },
};
/* ───── 보주: 마스코트에게 하나씩 달아 줘요 ───── */
const ORBS = { atk: '힘의 보주', def: '수호 보주', hp: '생명 보주', spd: '바람 보주', fire: '불꽃 보주', water: '물결 보주', grass: '새싹 보주', elec: '번개 보주', star: '별빛 보주', xp: '배움 보주' };
const ORBV = [6, 10, 15, 21, 30], OKEYS = Object.keys(ORBS);
const orbText = (o) => (o.k === 'xp' ? '경험치 +' + ORBV[o.r] * 2 : { atk: '공격', def: '방어', hp: '체력', spd: '속도' }[o.k] ? { atk: '공격', def: '방어', hp: '체력', spd: '속도' }[o.k] + ' +' + ORBV[o.r] : '이 속성 기술 +' + ORBV[o.r]) + '%';
/* ───── 지도 (m). 가운데 광장, 둘레에 다섯 지역, 그리고 비밀 ───── */
const R0 = 52, R1 = 430, SX = 3000;
function zoneAt(x, z) {
  if (x > 1500) return 'secret'; const r = Math.hypot(x, z); if (r < R0) return 'plaza';
  let a = Math.atan2(z, x) + .13 * Math.sin(r * .021) + .06 * Math.sin(r * .057 + 1); a = (a / (Math.PI * 2) + 2.1) % 1; return TYPES[Math.floor(a * 5)];
}
const pol = (k, r, da) => { const a = (k + .5) * Math.PI * 2 / 5 - .2 * Math.PI + (da || 0); return { x: Math.round(Math.cos(a) * r), z: Math.round(Math.sin(a) * r) }; };
const STOPS = [{ x: 0, z: -34 }], GATES = [], NPCS = [];
TYPES.forEach((t, k) => { [[105, .3], [165, -.32], [235, .34], [300, -.2], [365, .22]].forEach(([r, d]) => STOPS.push(pol(k, r, d))); GATES.push(Object.assign(pol(k, 262, 0), { t })); });
GATES.push({ x: SX, z: -60, t: 'secret' }); STOPS.push({ x: SX + 40, z: 30 });
[['불꽃 소년 태오', 'fire', 6, ['hwaryang', 'lavagom']], ['물결 소녀 미루', 'water', 9, ['penggeuri', 'ppogeulge', 'bangulbi']], ['숲지기 아린', 'grass', 13, ['ipto', 'bawigom', 'kkotppul']], ['번개 기사 지오', 'elec', 18, ['gangcheol', 'neonyang', 'pokpungmae']], ['별지기 하람', 'star', 24, ['haengseongi', 'dalto', 'bamgeurim']]].forEach((n, k) => NPCS.push(Object.assign(pol(k, 130, 0), { n: n[0], t: n[1], lv: n[2], team: n[3], coins: 10 + k * 5 })));
NPCS.push({ x: 26, z: 10, n: '챔피언 세라', t: 'star', lv: 36, team: ['noeho', 'bihwaryong', 'eunharyong'], coins: 60, champ: true });
NPCS.push({ x: -30, z: -8, n: '라이벌 하루', t: 'star', lv: 4, team: ['dalto'], coins: 5, rival: true });
const LAB = { x: -44, z: 0 }, ROOM = { x: 6000, z: 0, y: 500 }, PED = (i) => ({ x: ROOM.x + (i < 4 ? -1 : 1) * (2.2 + (i % 4 % 2) * 1.9), z: -2.6 + (i % 4 > 1 ? 2.9 : 0) }); // 부엉 박사 연구소: 건물과 안쪽 방
const HOLE = pol(4, 398, .1), TRADER = { x: -26, z: 12 };
/* ───── 기술 ───── */
const MV = {
  fire: ['불꽃 던지기', '화산 폭발'], water: ['물대포', '큰 파도'], grass: ['잎날 바람', '숲의 분노'], elec: ['찌릿 볼트', '천둥 낙하'], star: ['별빛 광선', '유성우'],
};
const SUP = [{ n: '단단 방어', k: 'guard' }, { n: '기운 모으기', k: 'heal' }, { n: '용기 외치기', k: 'boost' }];
const moves = (s) => { const t = SP[s].type; let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return [{ n: '재빠른 박치기', p: 32, c: 0, t: '' }, { n: MV[t][0], p: 46, c: 1, t }, { n: MV[t][1], p: 88, c: 3, t }, Object.assign({ c: 1 }, SUP[h % 3])]; };
const ARCH = [[100, 13, 11, 11], [88, 15, 9, 14], [116, 11, 13, 8], [95, 14, 10, 13]];
/* 레이드 자리: 문 앞쪽 바닥 (x 옆, z 앞), 보스는 z=b */
const AR = { x: 10, z0: 6.6, z1: 15, b: 3.4 };
function inAtk(o, x, z) { return o.k === 'wave' || o.sh.some((s) => { if (s.r) return Math.hypot(x - s.x, z - s.z) < s.r + .25; const a = x - s.x, b = z - s.z, d = a * s.dx + b * s.dz; return d > 0 && d < s.l && Math.abs(a * s.dz - b * s.dx) < s.w + .25; }); }
function stats(p, orb) {
  const d = SP[p.s]; let h = 0; for (const c of p.s) h += c.charCodeAt(0);
  const b = ARCH[h % 4], k = [.94, .99, 1.05, 1.12, 1.2][d.rar] * (1 + .045 * (p.lv - 1)) * [1, 1.12, 1.26][stageOf(p.s, p.lv)] * (d.evo ? 1 : 1.08), z = Math.sqrt(p.sz || 1), o = (t) => (orb && orb.k === t ? 1 + ORBV[orb.r] / 100 : 1);
  return { hp: Math.round(b[0] * k * z * o('hp')), atk: b[1] * k * o('atk'), def: b[2] * k * z * o('def'), spd: b[3] * k / z * o('spd') };
}
/* ───── 이야기 임무 (대사는 go/story.js) ───── */
const STORY = [
  { m: [['rival', 1], ['catch', 2], ['stop', 1]], by: 6, coins: 20, orb: 0 },
  { m: [['meet', 1], ['fire', 2], ['stop', 2]], by: 0, g: 'haenimi', zone: 'fire', coins: 30, orb: 0 },
  { m: [['meet', 1], ['water', 3], ['win', 2]], by: 1, g: 'soragong', zone: 'water', coins: 40, orb: 1 },
  { m: [['meet', 1], ['grass', 3], ['nice', 3]], by: 2, g: 'nabirang', zone: 'grass', coins: 50, orb: 1 },
  { m: [['meet', 1], ['elec', 4], ['stop', 3]], by: 3, g: 'wiseongi', zone: 'elec', coins: 60, orb: 2 },
  { m: [['meet', 1], ['star', 4], ['raid', 1]], by: 4, g: 'yunibyeol', zone: 'star', coins: 70, orb: 2 },
  { m: [['meet', 1], ['catch', 8], ['nice', 5]], by: 5, g: 'kkamanghol', zone: 'star', coins: 200, orb: 3, arms: 'comet' },
];
const WEIGHT = [100, 42, 14, 3.6, .8], RATE = [.5, .38, .25, .14, .07];
const SLOT = 10 * 60000;

/* ═════ 진행 (서버와 미리보기에서만 켜요) ═════
   env: wallet(u), save(u,w), now(), rid(), bad(msg,code), main(w,id), luck, spawnMs, daily */
function create(env) {
  const now = env.now || Date.now, rnd = env.rnd || Math.random, bad = env.bad, pick = (a) => a[Math.floor(rnd() * a.length)], int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const live = new Map(), battles = new Map(), rooms = new Map(), codes = new Map(); let queue = null;
  const day = () => Math.floor((now() + 9 * 36e5) / 864e5);
  const rid = () => env.rid();
  function sweep() { const t = now(); for (const [k, v] of live) if (t - v.t > 30 * 60000) live.delete(k); for (const m of [battles, rooms]) for (const [k, v] of m) if (t - v.t > 10 * 60000) m.delete(k); for (const [k, v] of codes) if (t - v.t > 10 * 60000) codes.delete(k); }
  if (typeof setInterval === 'function') { const h = setInterval(sweep, 60000); if (h && h.unref) h.unref(); }
  const L = (u) => { let l = live.get(u); if (!l) { l = { list: [], last: 0, x: 0, z: 0, ry: 0, m: '', inbox: [], t: 0 }; live.set(u, l); } l.t = now(); return l; };
  const mk = (s, lv, x) => Object.assign({ i: rid(), s, lv, xp: 0, sz: Math.round((.72 + .3 * rnd() + .33 * rnd()) * 100) / 100, sh: 0 }, x || {});
  function G(u) { // 지갑 안의 게임 기록
    const w = env.wallet(u); let g = w.go;
    if (!g || g.v !== 3) {
      const o = g || {}; g = w.go = { v: 3, pets: [], team: [], main: '', dex: o.dex || {}, arms: ['dawn'], arm: 'dawn', orbs: [], en: 20, enT: now(), txp: 0, stops: {}, st: o.st || { ch: 0, on: false, c: {}, g: false }, n: o.n || 0, secret: 0, npc: {}, raid: {}, win: 0, look: { hair: 0, fit: 0 } };
      Object.keys(g.dex).forEach((s) => { if (SP[s]) g.pets.push(mk(s, Math.max(3, Math.min(20, g.dex[s][1] || 3)), { sh: g.dex[s][2] ? 1 : 0 })); });
    }
    const has = g.pets.some((p) => p.s === w.mascot);
    if (w.mascot && SP[w.mascot] && !has && (SP[w.mascot].rep ? !g.pets.some((p) => SP[p.s].rep) : !g.pets.length)) { const p = mk(w.mascot, 5, { sz: 1, own: 1 }); g.pets.unshift(p); g.team = [p.i].concat(g.team).slice(0, 3); g.main = p.i; }
    g.team = g.team.filter((i) => g.pets.some((p) => p.i === i)); if (!g.team.length && g.pets.length) g.team = g.pets.slice(0, 3).map((p) => p.i);
    if (!g.pets.some((p) => p.i === g.main)) g.main = g.team[0] || '';
    const cap = ARMS[g.arm].en; if (g.en < cap) { const n = Math.floor((now() - g.enT) / 60000); if (n > 0) { g.en = Math.min(cap, g.en + n); g.enT += n * 60000; } } else g.enT = now();
    return g;
  }
  const lvOf = (g) => { let l = 1, x = g.txp || 0; while (l < 50 && x >= tlNeed(l)) { x -= tlNeed(l); l++; } return [l, x, tlNeed(l)]; };
  const orbOn = (g, p) => g.orbs.find((o) => o.on === p.i);
  function storyPub(g) {
    const st = g.st, d = STORY[st.ch]; if (!d) return { ch: st.ch, total: STORY.length, end: true };
    const done = st.on && d.m.every(([k, n]) => (st.c[k] || 0) >= n);
    return { ch: st.ch, total: STORY.length, on: st.on, m: d.m.map(([k, n]) => [k, n, st.on ? st.c[k] || 0 : 0]), zone: d.zone || '', by: d.by, guard: done && !!d.g && !st.g, claim: done && (!d.g || st.g), coins: d.coins };
  }
  const count = (g, ...keys) => { const st = g.st, d = STORY[st.ch]; if (d && st.on) for (const [k, n] of d.m) if (keys.includes(k)) st.c[k] = Math.min(n, (st.c[k] || 0) + 1); };
  function me(u) {
    const w = env.wallet(u), g = G(u), l = lvOf(g), t = now(), stops = {}; for (const k of Object.keys(g.stops)) if (g.stops[k] > t) stops[k] = g.stops[k] - t; else delete g.stops[k];
    return { uid: u, name: w.name || u, coins: w.coins || 0, mascot: w.mascot || '', bond: w.bond || 0, tl: l[0], txp: l[1], tneed: l[2], pets: g.pets, team: g.team, main: g.main, dex: g.dex, arms: g.arms, arm: g.arm, orbs: g.orbs, en: g.en, stops, story: storyPub(g), secret: g.secret, npc: Object.keys(g.npc).filter((k) => g.npc[k] === day()), win: g.win, look: g.look };
  }
  const dex = (g, p) => { const d = g.dex[p.s] || [0, 1, 0]; g.dex[p.s] = [d[0] + 1, Math.max(d[1], p.lv), d[2] || p.sh ? 1 : 0]; return !d[0]; };
  function own(u, i) { const p = G(u).pets.find((q) => q.i === i); if (!p) throw bad('그 친구를 찾지 못했어요', 404); return p; }
  function giveOrb(g, r, k) { const o = { i: rid(), k: k || pick(OKEYS), r: Math.max(0, Math.min(4, r)), on: '' }; if (g.orbs.length >= 120) { const j = g.orbs.findIndex((x) => !x.on && x.r <= o.r); if (j >= 0) g.orbs.splice(j, 1); } g.orbs.push(o); return o; }
  function gainPet(g, p, x, ev) { const o = orbOn(g, p); if (o && o.k === 'xp') x *= 1 + ORBV[o.r] / 50; p.xp += Math.round(x); const a = p.lv, s0 = stageOf(p.s, p.lv); while (p.lv < LV && p.xp >= petNeed(p.lv)) { p.xp -= petNeed(p.lv); p.lv++; } if (p.lv > a) ev.push({ up: p.i, s: p.s, lv: p.lv }); const s1 = stageOf(p.s, p.lv); if (s1 > s0) ev.push({ evo: p.i, s: p.s, from: s0, to: s1, sh: p.sh }); }
  function gainTr(g, x, ev) { const a = lvOf(g)[0]; g.txp += Math.round(x); const b = lvOf(g)[0]; if (b > a) ev.push({ tl: b }); }
  const freeze = (u) => { const b = L(u).b && battles.get(L(u).b); if (b && !b.over) throw bad('배틀 중에는 할 수 없어요', 409); };

  /* ── 배틀 ── */
  function fighter(p, orb) { const s = stats(p, orb); return { i: p.i, s: p.s, lv: p.lv, st: stageOf(p.s, p.lv), sz: p.sz, sh: p.sh, hp: s.hp, max: s.hp, atk: s.atk, def: s.def, spd: s.spd, en: 1, up: 1, gd: false, orb: orb ? { k: orb.k, r: orb.r } : null }; }
  function sideOf(u, n) { const g = G(u), w = env.wallet(u), t = g.team.slice(0, n || ARMS[g.arm].slot); const i = t.indexOf(g.main); if (i > 0) { t.splice(i, 1); t.unshift(g.main); } return { u, name: w.name || u, arm: g.arm, team: t.map((id) => { const p = g.pets.find((q) => q.i === id); return fighter(p, orbOn(g, p)); }), cur: 0, pick: null }; }
  function start(kind, a, b, x) { const bt = Object.assign({ id: rid(), kind, s: [a, b], turn: 1, log: [], n: 0, over: false, win: -1, t: now(), tt: now(), ev: {} }, x || {}); battles.set(bt.id, bt); bt.s.forEach((s) => { if (s.u) L(s.u).b = bt.id; }); return bt; }
  const say = (b, o) => { o.n = ++b.n; b.log.push(o); if (b.log.length > 60) b.log.shift(); };
  const cur = (s) => s.team[s.cur];
  function view(b, u, since) {
    const i = b.s[0].u === u ? 0 : 1, m = b.s[i], f = b.s[1 - i], pub = (x, mine) => ({ i: x.i, s: x.s, lv: x.lv, st: x.st, sz: x.sz, sh: x.sh, hp: x.hp, max: x.max, en: mine ? x.en : undefined, orb: x.orb });
    let need = 'move'; if (b.over) need = ''; else if (m.pick) need = 'wait'; else if (cur(m).hp <= 0) need = 'swap'; else if (cur(f).hp <= 0) need = 'wait';
    return { id: b.id, kind: b.kind, side: i, turn: b.turn, need, me: { cur: m.cur, arm: m.arm, team: m.team.map((x) => pub(x, true)), moves: moves(cur(m).s) }, foe: { name: f.name, arm: f.arm, cur: f.cur, team: f.team.map((x, j) => (j === f.cur || x.hp <= 0 || x.seen ? pub(x) : { hidden: 1, hp: 1 })) }, log: b.log.filter((l) => l.n > (since || 0)), over: b.over, win: b.over ? (b.win === i ? 1 : b.win === 2 ? 2 : 0) : null, res: b.ev[u] || null, left: b.kind === 'pvp' && !b.over ? Math.max(0, 45000 - (now() - b.tt)) : 0, link: b.kind === 'wild' || b.kind === 'guard' };
  }
  function ai(b, i) { const f = cur(b.s[i]), e = cur(b.s[1 - i]), mv = moves(f.s); let best = 0, bs = -1; mv.forEach((m, k) => { if (m.c > f.en) return; let v = m.p ? m.p * (m.t ? eff(m.t, e.s && SP[e.s].type) : 1) : m.k === 'heal' ? (f.hp < f.max * .4 && !f.hl ? 90 : 0) : m.k === 'guard' ? 18 : f.up < 1.3 ? 38 : 0; v *= .6 + rnd() * .8; if (v > bs) { bs = v; best = k; } }); return { k: 'move', i: best }; }
  function hit(b, i, k) {
    const a = cur(b.s[i]), d = cur(b.s[1 - i]), m = moves(a.s)[k]; a.en = Math.max(0, a.en - m.c);
    if (!m.p) { if (m.k === 'heal') { const h = Math.round(a.max * .32 * .6 ** (a.hl = (a.hl || 0) + 1) / .6); a.hp = Math.min(a.max, a.hp + h); say(b, { a: 'heal', s: i, m: m.n, v: h, hp: a.hp }); } else if (m.k === 'guard') { a.gd = true; say(b, { a: 'guard', s: i, m: m.n }); } else { a.up = Math.min(1.6, a.up + .25); say(b, { a: 'boost', s: i, m: m.n }); } return; }
    if (k === 2 && rnd() < .12) return say(b, { a: 'miss', s: i, m: m.n, t: m.t, k });
    const e = m.t ? eff(m.t, SP[d.s].type) : 1, cr = rnd() < .08 ? 1.5 : 1, ob = a.orb && a.orb.k === m.t ? 1 + ORBV[a.orb.r] / 100 : 1;
    const v = Math.max(1, Math.round(m.p * a.atk * a.up / d.def * .52 * e * cr * ob * (d.gd ? .35 : 1) * (.88 + rnd() * .12))); d.hp = Math.max(0, d.hp - v);
    say(b, { a: 'hit', s: i, m: m.n, t: m.t, k, v, e, cr: cr > 1, hp: d.hp, ko: d.hp <= 0 });
  }
  function done(b, w) { if (b.over) return; b.over = true; b.win = w; b.t = now(); b.s.forEach((s, i) => { if (s.u) reward(b, s.u, i, w === i); }); }
  function reward(b, u, i, won) {
    const g = G(u), w = env.wallet(u), ev = [], f = b.s[1 - i], r = { ev, coins: 0 }; if (b.kind === 'npc' && NPCS[b.npc].rival) count(g, 'rival'); // 져도 이야기는 이어져요
    if (won) {
      const lv = Math.max(...f.team.map((x) => x.lv)), base = 10 + lv * 4 * (b.kind === 'wild' ? 1 : 1.6);
      b.s[i].team.forEach((x, j) => { const p = g.pets.find((q) => q.i === x.i); if (p) gainPet(g, p, base * (j === b.s[i].cur ? 1 : .6), ev); });
      gainTr(g, 10 + lv, ev); g.win++; count(g, 'win'); w.bond = (w.bond || 0) + 1;
      if (b.kind === 'npc' && g.npc[b.npc] !== day()) { g.npc[b.npc] = day(); r.coins = NPCS[b.npc].coins; r.orb = giveOrb(g, NPCS[b.npc].champ ? 2 : rnd() < .3 ? 1 : 0); }
      if (b.kind === 'pvp') { if (g.pd !== day()) { g.pd = day(); g.pn = 0; } if (g.pn < 5) { g.pn++; r.coins = 15; } }
      if (b.kind === 'wild' && rnd() < .12) r.orb = giveOrb(g, rnd() < .15 ? 1 : 0);
      w.coins += r.coins;
    } else if (b.kind !== 'wild') { gainTr(g, 6, ev); }
    b.ev[u] = r; env.save(u, w);
  }
  function resolve(b) {
    const p = b.s.map((s) => s.pick); b.s.forEach((s) => { s.pick = null; cur(s).gd = false; }); b.tt = now(); b.turn++;
    for (const i of [0, 1]) if (p[i].k === 'swap') { b.s[i].cur = p[i].i; cur(b.s[i]).seen = true; say(b, { a: 'swap', s: i, i: p[i].i }); }
    const sp = (i) => cur(b.s[i]).spd * (p[i].k === 'move' && p[i].i === 0 ? 1.5 : p[i].k === 'move' && p[i].i === 3 ? 9 : 1) * (.95 + rnd() * .1);
    const ord = sp(0) >= sp(1) ? [0, 1] : [1, 0];
    for (const i of ord) if (p[i].k === 'move' && cur(b.s[i]).hp > 0 && cur(b.s[1 - i]).hp > 0) hit(b, i, p[i].i);
    b.s.forEach((s) => { const f = cur(s); f.en = Math.min(5, f.en + 1); });
    after(b);
  }
  function after(b) {
    for (const i of [0, 1]) if (b.s[i].team.every((x) => x.hp <= 0)) return done(b, 1 - i);
    for (const i of [0, 1]) { const s = b.s[i]; if (!s.u && cur(s).hp <= 0) { s.cur = s.team.findIndex((x) => x.hp > 0); cur(s).seen = true; say(b, { a: 'swap', s: i, i: s.cur }); } }
  }
  function tickB(b) { // 친구 배틀: 45초 동안 고르지 않으면 대신 골라요
    if (b.over || b.kind !== 'pvp' || now() - b.tt < 45000) return;
    b.s.forEach((s, i) => { if (s.pick) return; const dead = cur(s).hp <= 0; s.idle = (s.idle || 0) + 1; if (dead) { s.cur = s.team.findIndex((x) => x.hp > 0); say(b, { a: 'swap', s: i, i: s.cur }); } else if (cur(b.s[1 - i]).hp > 0) s.pick = ai(b, i); }); b.tt = now();
    const q = b.s.findIndex((s) => s.idle >= 3); if (q >= 0) return done(b, 1 - q); if (b.s.every((s) => s.pick)) resolve(b);
  }
  function wildFoe(s) { return { u: '', name: '야생', arm: '', team: [fighter(s)], cur: 0, pick: null }; }

  /* ── 레이드 ── */
  const bossAt = (gate) => { const slot = Math.floor(now() / SLOT); let h = Math.imul(slot * 31 + gate * 7 + 5, 2654435761) >>> 0; const t = GATES[gate].t, tier = t === 'secret' ? 4 : [1, 1, 2, 2, 3][h % 5], pool = Object.keys(SP).filter((id) => !SP[id].rep && (t === 'secret' ? SP[id].rar === 4 : SP[id].type === t && SP[id].rar === tier + (tier === 1 && SP[id].cool ? 1 : 0) || (tier === 1 && SP[id].type === t && SP[id].rar === 2))); const s = pool[(h >>> 8) % pool.length]; return { gate, s, tier, lv: [0, 10, 18, 28, 40][tier], left: (slot + 1) * SLOT - now(), slot }; };
  function raidNew(u, gate, priv) { const b = bossAt(gate), r = { id: rid(), t: now(), gate, boss: b, st: 'lobby', at: now() + 25000, host: u, pl: {}, log: [], n: 0, code: priv ? newCode('raid', u) : '' }; if (r.code) codes.get(r.code).ref = r.id; rooms.set(r.id, r); return r; }
  function raidJoin(r, u) { if (r.st !== 'lobby') throw bad('이미 시작한 레이드예요', 409); if (!r.pl[u] && Object.keys(r.pl).length >= 6) throw bad('자리가 꽉 찼어요 (6명)', 409); raidLeave(u); const s = sideOf(u); r.pl[u] = { name: s.name, team: s.team, cur: 0, dmg: 0, cd: 0, sp: 0, gd: 0, down: 0 }; L(u).r = r.id; }
  function raidLeave(u) { const l = L(u), r = l.r && rooms.get(l.r); if (r && r.pl[u] && r.st === 'lobby') { delete r.pl[u]; if (r.host === u) r.host = Object.keys(r.pl).find((k) => !r.pl[k].bot) || ''; if (!r.host) rooms.delete(r.id); } l.r = ''; }
  function raidStart(r) {
    const b = r.boss, real = Object.keys(r.pl), lv = Math.round(real.reduce((a, k) => a + r.pl[k].team[0].lv, 0) / real.length), NM = ['도우미 콩이', '도우미 별이', '도우미 바람', '도우미 솔이'];
    for (let i = 0; Object.keys(r.pl).length < 4; i++) { const s = pick(WILD_IDS.filter((id) => SP[id].rar < 3)); r.pl['~' + i] = { bot: true, name: NM[i], team: [fighter(mk(s, Math.max(5, lv)))], cur: 0, dmg: 0, cd: now() + 1500 + i * 400, sp: 0, gd: 0, down: 0 }; }
    const ks = Object.keys(r.pl), n = ks.length, f = fighter({ i: 'boss', s: b.s, lv: b.lv, sz: 1 }), eq = Math.max(.8, Math.min(1.6, lv / b.lv + .45)); f.max = f.hp = Math.round(f.max * (2.9 + b.tier * .38) * (real.length + (n - real.length) * .4) * eq); r.f = f; r.st = 'fight'; r.at = now(); r.end = now() + 180000; r.next = now() + 2600; r.k = 0; r.an = 0; r.atk = []; r.life = r.lmax = 2 + real.length; r.mad = 0; r.diz = 0;
    ks.forEach((k, i) => { const p = r.pl[k]; p.x = (i - (n - 1) / 2) * 3; p.z = 11.5; p.pt = now(); p.da = 0; });
  }
  const rsay = (r, o) => { o.n = ++r.n; r.log.push(o); if (r.log.length > 50) r.log.shift(); };
  function raidHit(r, k, m) { const p = r.pl[k], a = p.team[p.cur], big = m === 2, ty = SP[a.s].type, e = m === 0 ? 1 : eff(ty, SP[r.f.s].type), v = Math.max(1, Math.round([34, 48, 130][m] * a.atk / r.f.def * .3 * e * (rnd() < .08 ? 1.5 : 1) * (.9 + rnd() * .2) * (a.orb && a.orb.k === ty && m ? 1 + ORBV[a.orb.r] / 100 : 1) * (p.bot ? .4 : 1) * (r.diz > now() ? 1.6 : 1))); r.f.hp = Math.max(0, r.f.hp - v); p.dmg += v; p.sp = big ? 0 : Math.min(100, p.sp + 12); rsay(r, { a: 'hit', u: k, v, m, t: m ? ty : '', e }); if (r.f.hp <= 0) raidEnd(r, true); }
  /* 보스 공격: 바닥에 빨간 자리가 먼저 보이고(warn), at에 터져요. 자리에서 벗어나거나, 터지는 순간 대시하면 피해요 */
  function raidPos(p, q, t) { if (q.rx === undefined) return; let x = +q.rx, z = +q.rz; if (!isFinite(x) || !isFinite(z)) return; x = Math.max(-AR.x, Math.min(AR.x, x)); z = Math.max(AR.z0, Math.min(AR.z1, z)); const dt = Math.min(3, (t - p.pt) / 1000), d = Math.hypot(x - p.x, z - p.z), lim = dt * 8.5 + 6.5; if (d > lim) { x = p.x + (x - p.x) * lim / d; z = p.z + (z - p.z) * lim / d; } p.x = x; p.z = z; p.pt = t; }
  function raidWarn(r, t) {
    const tier = r.boss.tier, f = r.f, ks = Object.keys(r.pl).filter((k) => !(r.pl[k].down > t)), real = ks.filter((k) => !r.pl[k].bot), mad = f.hp < f.max * .5; if (mad && !r.mad) { r.mad = 1; rsay(r, { a: 'mad' }); }
    r.k++; const sp = (mad ? .84 : 1) * [1, 1, .95, .9, .84][tier], C = (x, z, q) => ({ x: Math.max(-AR.x, Math.min(AR.x, x)), z: Math.max(AR.z0, Math.min(AR.z1, z)), r: q }), aim = () => r.pl[pick(real.length && rnd() < .75 ? real : ks.length ? ks : Object.keys(r.pl))], ray = (x, z, w) => { const d = Math.hypot(x, z - AR.b) || 1; return { x: 0, z: AR.b, dx: x / d, dz: (z - AR.b) / d, w, l: 20 }; };
    let k = r.k % 4 === 0 ? 'wave' : pick(tier > 1 || mad ? ['slam', 'beam', 'rain', 'rush', 'fan'] : ['slam', 'beam', 'rain', 'slam']), sh = [], w = 1500, m = 1;
    if (k === 'wave') { w = 1900; m = 1.35; } else if (k === 'slam') { sh = (ks.length ? ks : Object.keys(r.pl)).map((u) => C(r.pl[u].x, r.pl[u].z, 2.5)); } else if (k === 'beam') { const a = aim(); sh = [ray(a.x, a.z, 1.5)]; w = 1300; m = 1.15; } else if (k === 'rush') { const a = aim(); sh = [ray(a.x, a.z, 2.3)]; w = 1450; m = 1.25; } else if (k === 'fan') { const a = aim(), g = Math.atan2(a.x, a.z - AR.b); sh = [-.62, 0, .62].map((o) => ray(Math.sin(g + o) * 9, AR.b + Math.cos(g + o) * 9, 1.15)); } else { const a = aim(); sh = [C(a.x, a.z, 2.2)]; for (let i = 0; i < 5 + tier; i++) sh.push(C(rnd() * 2 * AR.x - AR.x, AR.z0 + rnd() * (AR.z1 - AR.z0), 2)); }
    const o = { id: ++r.an, k, sh, m, on: t + 600, at: t + 600 + w * sp, done: {} }; r.atk.push(o); if (r.atk.length > 6) r.atk.shift(); rsay(r, { a: 'warn', id: o.id, k, sh, on: o.on, at: o.at });
    ks.forEach((u) => { const p = r.pl[u]; if (!p.bot) return; p.sv = rnd() < .62; if (p.sv && k !== 'wave') for (let i = 0; i < 24; i++) { const x = rnd() * 2 * AR.x - AR.x, z = AR.z0 + rnd() * (AR.z1 - AR.z0); if (Math.hypot(x - p.x, z - p.z) < 6 && !inAtk(o, x, z)) { p.x = x; p.z = z; break; } } });
    const combo = (mad || tier > 2) && k !== 'wave' && r.k % 4 !== 3 && rnd() < .4; r.next = combo ? t + 750 : o.at + (k === 'wave' ? 2900 : mad ? 700 : 1150); if (k === 'wave') r.dz = o.at;
  }
  function raidDmg(r, o, u, dash) {
    if (o.done[u] || r.st !== 'fight') return; o.done[u] = 1; const p = r.pl[u], f = p.team[p.cur], t = now(); if (!f || f.hp <= 0 || p.down > t) return; if (!inAtk(o, p.x, p.z)) return; if (p.bot ? p.sv : dash) { p.sp = Math.min(100, p.sp + 18); if (!p.bot) rsay(r, { a: 'dodge', u }); return; }
    const gd = p.gd >= o.at, v = Math.max(1, Math.round(f.max * (.31 + .035 * r.boss.tier) * o.m * Math.max(.6, Math.min(1.8, r.f.atk / f.def * .95)) * (eff(SP[r.f.s].type, SP[f.s].type) > 1 ? 1.25 : 1) * (gd ? .35 : 1))); f.hp = Math.max(0, f.hp - v); let ko = 0; if (f.hp <= 0) { ko = 1; if (!p.bot) { const j = p.team.findIndex((x) => x.hp > 0); if (j >= 0) p.cur = j; else { p.down = t + 6000; r.life--; } } else p.cd = t + 7000; } rsay(r, { a: 'hurt', u, v, gd: gd ? 1 : 0, ko }); if (r.life <= 0) raidEnd(r, false);
  }
  function raidEnd(r, win) { if (r.st === 'won' || r.st === 'lost') return; r.st = win ? 'won' : 'lost'; r.t = now(); r.res = {}; const tot = Object.values(r.pl).reduce((a, p) => a + p.dmg, 0) || 1; Object.keys(r.pl).forEach((u) => { const p = r.pl[u]; if (p.bot) return; const g = G(u), w = env.wallet(u), ev = [], tier = r.boss.tier, key = r.gate + ':' + r.boss.slot, x = { ev, coins: 0, orbs: [], share: Math.round(p.dmg / tot * 100), tries: 0 };
    if (win) { const first = !g.raid[key]; Object.keys(g.raid).forEach((k) => { if (+k.split(':')[1] < r.boss.slot - 2) delete g.raid[k]; }); g.raid[key] = 1; count(g, 'raid'); p.team.forEach((f) => { const q = g.pets.find((z) => z.i === f.i); if (q) gainPet(g, q, 30 + r.boss.lv * 6 * (first ? 1 : .3), ev); }); gainTr(g, first ? 40 * tier : 10, ev);
      if (first) { x.coins = 15 + tier * 15; x.orbs.push(giveOrb(g, tier - 1 + (rnd() < .3 ? 1 : 0))); if (rnd() < .5) x.orbs.push(giveOrb(g, tier - 1)); const pool = Object.keys(ARMS).filter((a) => !g.arms.includes(a) && ARMS[a].r <= tier && ARMS[a].r >= tier - 1); if (pool.length && rnd() < [0, .15, .12, .12, .18][tier]) { x.arms = pick(pool); g.arms.push(x.arms); } x.tries = 3; }
    } else gainTr(g, 10, ev); w.coins += x.coins; r.res[u] = x; env.save(u, w); }); }
  function raidTick(r) {
    if (r.st === 'lobby' && now() >= r.at && Object.keys(r.pl).length) { if (r.code) r.at = now() + 1e9; else raidStart(r); }
    let guard = 0; while (r.st === 'fight' && guard++ < 80) {
      for (const o of r.atk) if (!o.end && now() >= o.at) { for (const u in r.pl) if (r.pl[u].bot) raidDmg(r, o, u); if (now() >= o.at + 800) { o.end = 1; for (const u in r.pl) raidDmg(r, o, u); } } if (r.st !== 'fight') return; // 0.8초 안에 답이 없으면 마지막 자리로 봐요
      if (r.dz && now() >= r.dz) { r.diz = r.dz + 2900; r.dz = 0; rsay(r, { a: 'dizzy' }); }
      let t = r.next, who = ''; for (const k in r.pl) if (r.pl[k].bot && r.pl[k].cd < t) { t = r.pl[k].cd; who = k; }
      if (r.end < t && now() >= r.end) return raidEnd(r, false); if (t > now()) return;
      if (who) { const p = r.pl[who]; p.cd = t + 2300 + rnd() * 900; if (p.team[0].hp > 0) raidHit(r, who, p.sp >= 100 ? 2 : 1); else p.team[0].hp = p.team[0].max; continue; }
      raidWarn(r, Math.max(t, now() - 300));
    }
  }
  function raidView(r, u, since) { raidTick(r); const p = r.pl[u]; if (p && p.down && now() > p.down) { p.down = 0; p.team.forEach((f) => { f.hp = Math.round(f.max * .5); }); p.cur = 0; }
    return { id: r.id, st: r.st, gate: r.gate, code: r.code, host: r.host === u, boss: Object.assign({}, r.boss, r.f ? { hp: r.f.hp, max: r.f.max } : {}), at: r.st === 'lobby' ? Math.max(0, r.at - now()) : r.end - now(), life: r.life, lmax: r.lmax, mad: r.mad, diz: r.diz > now() ? r.diz - now() : 0, pl: Object.keys(r.pl).map((k) => { const q = r.pl[k], f = q.team[q.cur]; return { u: k, name: q.name, me: k === u, bot: !!q.bot, x: q.x, z: q.z, s: f.s, st: f.st, sh: f.sh, sz: f.sz, hp: f.hp, max: f.max, dmg: q.dmg, sp: q.sp, down: q.down ? q.down - now() : 0, left: q.team.filter((x) => x.hp > 0).length }; }), log: r.log.filter((l) => l.n > (since || 0)).map((l) => (l.a === 'warn' ? Object.assign({}, l, { on: l.on - now(), at: l.at - now() }) : l)), res: r.res ? r.res[u] : null }; }

  /* ── 교환 · 초대 · 방 코드 ── */
  function newCode(kind, u) { let c; do c = String(int(1000, 9999)); while (codes.has(c)); codes.set(c, { kind, u, t: now() }); return c; }
  function tradeNew(a, b) { const r = { id: rid(), t: now(), kind: 'trade', p: [a, b], of: ['', ''], ok: [false, false], st: 'open' }; rooms.set(r.id, r); L(a).tr = L(b).tr = r.id; return r; }
  function tradeView(r, u) { const i = r.p.indexOf(u), pet = (k) => { if (!r.of[k]) return null; const p = r.st === 'done' ? r.got[1 - k] : G(r.p[k]).pets.find((q) => q.i === r.of[k]); return p || null; }; return { id: r.id, st: r.st, foe: env.wallet(r.p[1 - i]).name || r.p[1 - i], mine: pet(i), theirs: pet(1 - i), ok: r.ok[i], fok: r.ok[1 - i] }; }
  const canTrade = (g, p) => { if (SP[p.s].rep) throw bad('대표 마스코트는 평생 친구라서 교환할 수 없어요', 409); if (g.pets.length < 2) throw bad('마지막 친구는 교환할 수 없어요', 409); };
  function take(g, i) { const k = g.pets.findIndex((p) => p.i === i), p = g.pets.splice(k, 1)[0]; g.orbs.forEach((o) => { if (o.on === i) o.on = ''; }); g.team = g.team.filter((x) => x !== i); if (!g.team.length) g.team = [g.pets[0].i]; if (g.main === i) g.main = g.team[0]; return p; }
  const pvp = (a, b) => { [a, b].forEach((u) => freeze(u)); return start('pvp', sideOf(a, 3), sideOf(b, 3)); };
  const syncMain = (u) => { const w = env.wallet(u), g = G(u), p = g.pets.find((q) => q.i === g.main); if (p && p.s !== w.mascot) env.main(w, p.s); };
  const near = (u, x, z) => { const l = L(u); return Math.hypot(l.x - x, l.z - z); };

  const A = {
    me: (u) => ({}),
    /* 1초마다: 내 위치를 알리고, 둘레 사람들과 배틀·교환·레이드 소식을 받아요 */
    sync(u, q) {
      const l = L(u), g = G(u), t = now(), n = (v) => (isFinite(+v) ? Math.max(-5000, Math.min(5000, +v)) : 0); l.x = n(q.x); l.z = n(q.z); l.y = n(q.y); l.ry = n(q.ry); l.m = String(q.m || '').slice(0, 24); l.sy = t;
      const p = g.pets.find((x) => x.i === g.main); l.pet = p ? { s: p.s, st: stageOf(p.s, p.lv), sh: p.sh, h: hOf(p) } : null; l.name = env.wallet(u).name || u; l.look = g.look; l.arm = g.arm; l.tl = lvOf(g)[0];
      const near = []; for (const [k, v] of live) if (k !== u && v.sy > t - 12000 && Math.hypot(v.x - l.x, v.z - l.z) < 220) near.push({ u: k, n: v.name, x: v.x, y: v.y, z: v.z, ry: v.ry, m: v.m, pet: v.pet, look: v.look, arm: v.arm, tl: v.tl }); near.sort((a, b) => Math.hypot(a.x - l.x, a.z - l.z) - Math.hypot(b.x - l.x, b.z - l.z));
      l.inbox = l.inbox.filter((i) => i.till > t); const o = { near: near.slice(0, 24), inbox: l.inbox.map((i) => ({ id: i.id, kind: i.kind, n: i.n })) };
      if (queue && queue.u === u) { if (t - queue.t > 9000) { queue = null; const lv = Math.max(...g.team.map((i) => g.pets.find((p) => p.i === i).lv)); start('bot', sideOf(u, 3), { u: '', name: 'AI 훈련사 ' + pick(['별이', '구름', '노을', '파도']), arm: 'wave', cur: 0, pick: null, team: [0, 1, 2].map(() => fighter(mk(pick(WILD_IDS.filter((x) => SP[x].rar < 4)), Math.max(3, lv + int(-2, 1))))) }); } else { queue.s = t; o.queue = t - queue.t; } }
      const b = l.b && battles.get(l.b); if (b) { b.t = t; tickB(b); o.battle = view(b, u, q.bn); }
      const r = l.r && rooms.get(l.r); if (r && r.pl[u]) { r.t = t; if (r.st === 'fight') raidPos(r.pl[u], q, t); o.raid = raidView(r, u, q.rn); }
      const tr = l.tr && rooms.get(l.tr); if (tr) { tr.t = t; try { o.trade = tradeView(tr, u); } catch (e) { l.tr = ''; } }
      return o;
    },
    /* 둘레의 야생 친구. 희귀할수록 드물어요 */
    look(u, q) {
      const l = L(u), g = G(u), t = now(), z = zoneAt(+q.x || 0, +q.z || 0), ms = env.spawnMs == null ? 7000 : env.spawnMs; if (!l.sy) { l.x = +q.x || 0; l.z = +q.z || 0; }
      if (z === 'secret' && !g.secret) throw bad('아직 갈 수 없는 곳이에요', 403);
      l.list = l.list.filter((s) => s.exp > t && Math.hypot(s.x - q.x, s.z - q.z) < 130);
      let add = l.list.length < 9 && t - l.last >= ms ? (l.list.length < 4 ? 4 - l.list.length : 1) : 0; if (add) l.last = t;
      const tl = lvOf(g)[0]; while (add-- > 0) {
        const ids = WILD_IDS.filter((id) => (z === 'secret' ? SP[id].rar >= 2 : !SECRET.includes(id))), wt = ids.map((id) => WEIGHT[SP[id].rar] * (z === 'secret' ? (SECRET.includes(id) ? 6 : 1) : SP[id].type === z ? 6 : .5)); let r = rnd() * wt.reduce((a, b) => a + b, 0), id = ids[0]; for (let i = 0; i < ids.length; i++) { r -= wt[i]; if (r <= 0) { id = ids[i]; break; } }
        const far = Math.min(1, Math.hypot(q.x, q.z) / R1), lv = Math.max(2, Math.min(50, Math.round(int(2, 6) + SP[id].rar * 3 + far * 9 + Math.min(tl, 25) * .7 + (z === 'secret' ? 10 : 0)))), a = rnd() * 6.283, d = 16 + rnd() * 45, x = +q.x + Math.cos(a) * d, y = +q.z + Math.sin(a) * d;
        if (z !== 'secret' && Math.hypot(x, y) > R1 - 15) continue; const p = mk(id, lv, { sh: rnd() < 1 / 60 ? 1 : 0 }); l.list.push(Object.assign(p, { x: Math.round(x * 10) / 10, z: Math.round(y * 10) / 10, exp: t + 4 * 60000 }));
      }
      return { list: l.list.map((s) => ({ i: s.i, s: s.s, lv: s.lv, sz: s.sz, sh: s.sh, x: s.x, z: s.z })), gates: GATES.map((_, i) => (i === 5 && !g.secret ? null : bossAt(i))) };
    },
    stop(u, q) {
      const n = Math.floor(+q.n), s = STOPS[n], g = G(u), w = env.wallet(u), ev = []; if (!s) throw bad('없는 정거장이에요', 404); if (g.stops[n] > now()) throw bad('아직 별빛을 모으는 중이에요', 409); if (n === STOPS.length - 1 && !g.secret) throw bad('없는 정거장이에요', 404);
      g.stops[n] = now() + 5 * 60000; const cap = ARMS[g.arm].en, a = g.en; g.en = Math.max(a, Math.min(cap, a + 10)); let orb = null; if (rnd() < .35) orb = giveOrb(g, rnd() < .06 ? 2 : rnd() < .25 ? 1 : 0); w.coins += 2; gainTr(g, 8, ev); count(g, 'stop'); env.save(u, w); return { got: { en: g.en - a, coins: 2, orb }, ev };
    },
    /* 배틀 시작 */
    wild(u, q) { freeze(u); const l = L(u), k = l.list.findIndex((s) => s.i === q.i); if (k < 0) throw bad('친구가 이미 떠났어요', 404); const s = l.list.splice(k, 1)[0], b = start('wild', sideOf(u), wildFoe(s), { wild: s }); return { battle: view(b, u) }; },
    npc(u, q) { freeze(u); const n = NPCS[+q.n]; if (!n) throw bad('없는 훈련사예요', 404); const b = start('npc', sideOf(u, n.team.length), { u: '', name: n.n, arm: n.champ ? 'bigstar' : 'neon', cur: 0, pick: null, team: n.team.map((s, i) => fighter({ i: 'n' + i, s, lv: n.lv - (n.team.length - 1 - i), sz: 1, sh: 0 }, { k: 'atk', r: n.champ ? 2 : 0 })) }, { npc: +q.n }); return { battle: view(b, u) }; },
    act(u, q) {
      const l = L(u), b = l.b && battles.get(l.b); if (!b || b.over) throw bad('진행 중인 배틀이 없어요', 404); b.t = now(); const i = b.s[0].u === u ? 0 : 1, s = b.s[i], f = b.s[1 - i], c = cur(s); if (s.pick) throw bad('상대가 고르는 중이에요', 409); s.idle = 0;
      if (q.k === 'run') { if (b.kind === 'wild' || b.kind === 'guard') { b.over = true; b.win = 2; b.ev[u] = { ev: [], coins: 0 }; say(b, { a: 'run', s: i }); } else done(b, 1 - i); return { battle: view(b, u, q.bn) }; }
      if (q.k === 'swap') { const j = +q.i; if (!s.team[j] || s.team[j].hp <= 0 || j === s.cur) throw bad('그 친구는 나올 수 없어요'); if (c.hp <= 0) { s.cur = j; b.tt = now(); say(b, { a: 'swap', s: i, i: j }); return { battle: view(b, u, q.bn) }; } s.pick = { k: 'swap', i: j }; }
      else if (c.hp <= 0) throw bad('다음 친구를 먼저 불러 주세요', 409);
      else if (q.k === 'link') { if (b.kind !== 'wild' && b.kind !== 'guard') throw bad('훈련사의 마스코트와는 링크할 수 없어요', 409); return link(b, u, i, Math.max(0, Math.min(3, Math.floor(+q.q || 0))), q.bn); }
      else { const k = Math.floor(+q.i), m = moves(c.s)[k]; if (!m) throw bad('없는 기술이에요'); if (m.c > c.en) throw bad('기운이 모자라요'); s.pick = { k: 'move', i: k }; }
      if (cur(f).hp <= 0) { s.pick = null; throw bad('상대가 다음 친구를 부르는 중이에요', 409); }
      if (!f.u) f.pick = ai(b, 1 - i); if (f.pick) resolve(b); return { battle: view(b, u, q.bn) };
    },
    /* 내 친구들 */
    team(u, q) { freeze(u); const g = G(u), n = ARMS[g.arm].slot, t = Array.isArray(q.team) ? q.team.map(String).filter((x, i, a) => a.indexOf(x) === i && g.pets.some((p) => p.i === x)).slice(0, n) : []; if (!t.length) throw bad('팀에는 한 명 이상 있어야 해요'); g.team = t; if (!t.includes(g.main)) g.main = t[0]; syncMain(u); env.save(u, env.wallet(u)); return {}; },
    main(u, q) { freeze(u); const g = G(u), p = own(u, q.i); g.main = p.i; if (!g.team.includes(p.i)) g.team = [p.i].concat(g.team).slice(0, ARMS[g.arm].slot); syncMain(u); env.save(u, env.wallet(u)); return {}; },
    free(u, q) { freeze(u); const g = G(u), p = own(u, q.i), w = env.wallet(u); if (SP[p.s].rep) throw bad('대표 마스코트는 놓아줄 수 없어요', 409); if (g.pets.length < 2) throw bad('마지막 친구예요', 409); take(g, p.i); w.coins += 1 + SP[p.s].rar; syncMain(u); env.save(u, w); return { coins: 1 + SP[p.s].rar }; },
    orb(u, q) { freeze(u); const g = G(u), o = g.orbs.find((x) => x.i === q.o); if (!o) throw bad('없는 보주예요', 404); if (q.i) { own(u, q.i); g.orbs.forEach((x) => { if (x.on === q.i) x.on = ''; }); o.on = q.i; } else o.on = ''; env.save(u, env.wallet(u)); return {}; },
    merge(u, q) { const g = G(u), r = Math.floor(+q.r), a = g.orbs.filter((o) => !o.on && o.k === q.k && o.r === r).slice(0, 3); if (r >= 4 || a.length < 3) throw bad('같은 보주가 3개 있어야 합칠 수 있어요', 409); g.orbs = g.orbs.filter((o) => !a.includes(o)); const orb = giveOrb(g, r + 1, q.k); env.save(u, env.wallet(u)); return { orb }; },
    arms(u, q) { freeze(u); const g = G(u), w = env.wallet(u), a = ARMS[q.id]; if (!a) throw bad('없는 암즈예요', 404); if (!g.arms.includes(q.id)) { if (!a.cost) throw bad('레이드나 이야기에서만 얻을 수 있어요', 409); if (lvOf(g)[0] < a.tl) throw bad('트레이너 레벨 ' + a.tl + '부터 살 수 있어요', 409); if (w.coins < a.cost) throw bad('스타더스트가 모자라요', 409); w.coins -= a.cost; g.arms.push(q.id); } g.arm = q.id; g.team = g.team.slice(0, a.slot); if (!g.team.includes(g.main)) g.main = g.team[0]; env.save(u, w); return {}; },
    skin(u, q) { const g = G(u); g.look = { hair: Math.max(0, Math.min(5, Math.floor(+q.hair || 0))), fit: Math.max(0, Math.min(5, Math.floor(+q.fit || 0))) }; env.save(u, env.wallet(u)); return {}; },
    /* 다른 사람 */
    match(u, q) { if (q.off) { if (queue && queue.u === u) queue = null; return {}; } freeze(u); if (queue && queue.u !== u && now() - (queue.s || queue.t) < 5000) { const o = queue.u; queue = null; return { battle: view(pvp(u, o), u) }; } queue = { u, t: now(), s: now() }; return { queue: 0 }; },
    invite(u, q) { const l = live.get(String(q.to)); if (!l || now() - (l.sy || 0) > 12000 || q.to === u) throw bad('지금은 만날 수 없는 친구예요', 404); const kind = q.kind === 'trade' ? 'trade' : 'battle'; l.inbox = l.inbox.filter((i) => i.u !== u); l.inbox.push({ id: rid(), kind, u, n: env.wallet(u).name || u, till: now() + 30000 }); return {}; },
    answer(u, q) { const l = L(u), k = l.inbox.findIndex((i) => i.id === q.id); if (k < 0) throw bad('초대가 끝났어요', 404); const i = l.inbox.splice(k, 1)[0]; if (!q.yes) return {}; if (i.kind === 'trade') return { trade: tradeView(tradeNew(i.u, u), u) }; return { battle: view(pvp(i.u, u), u) }; },
    room(u, q) { const kind = q.kind === 'trade' ? 'trade' : 'battle'; for (const [k, v] of codes) if (v.u === u && v.kind !== 'raid') codes.delete(k); return { code: newCode(kind, u) }; },
    enter(u, q) { const k = String(q.code || ''), c = codes.get(k); if (!c || c.u === u) throw bad('그 번호의 방이 없어요', 404); if (c.kind === 'raid') { const r = rooms.get(c.ref); if (!r) throw bad('그 번호의 방이 없어요', 404); raidJoin(r, u); return { raid: raidView(r, u) }; } codes.delete(k); if (c.kind === 'trade') return { trade: tradeView(tradeNew(c.u, u), u) }; return { battle: view(pvp(c.u, u), u) }; },
    trade(u, q) {
      const l = L(u), r = l.tr && rooms.get(l.tr); if (!r) throw bad('교환이 끝났어요', 404); const i = r.p.indexOf(u), o = r.p[1 - i];
      if (q.k === 'close') { if (r.st === 'open') r.st = 'closed'; l.tr = ''; return {}; } if (r.st !== 'open') throw bad('교환이 끝났어요', 409);
      if (q.k === 'offer') { canTrade(G(u), own(u, q.i)); r.of[i] = q.i; r.ok = [false, false]; }
      else if (q.k === 'ok') { if (!r.of[0] || !r.of[1]) throw bad('둘 다 친구를 골라야 해요', 409); r.ok[i] = true;
        if (r.ok[0] && r.ok[1]) { r.p.forEach((x) => freeze(x)); const gs = r.p.map((x) => G(x)); r.p.forEach((x, k) => canTrade(gs[k], own(x, r.of[k]))); const ps = r.of.map((x, k) => take(gs[k], x)); r.got = [ps[1], ps[0]]; r.got.forEach((p, k) => { p.i = rid(); p.ot = env.wallet(r.p[1 - k]).name || ''; gs[k].pets.push(p); dex(gs[k], p); if (gs[k].team.length < 3) gs[k].team.push(p.i); }); r.st = 'done'; r.p.forEach((x) => { syncMain(x); env.save(x, env.wallet(x)); }); } }
      return { trade: tradeView(r, u) };
    },
    /* 광장의 교환 상인: 하루에 한 번 */
    swapnpc(u, q) { const g = G(u), d = day(), want = WILD_IDS.filter((id) => SP[id].rar === 1 + (d % 2))[d * 7 % WILD_IDS.filter((id) => SP[id].rar === 1 + (d % 2)).length]; if (!q.i) return { offer: want, done: g.sw === d }; if (g.sw === d) throw bad('오늘은 벌써 교환했어요. 내일 또 와요!', 409); freeze(u); const p = own(u, q.i); canTrade(g, p); take(g, p.i); const n = mk(want, Math.max(5, p.lv), { ot: '교환 상인' }); g.pets.push(n); if (g.team.length < 3) g.team.push(n.i); dex(g, n); g.sw = d; syncMain(u); env.save(u, env.wallet(u)); return { got: n }; },
    raid(u, q) {
      const l = L(u); if (q.k === 'join') { freeze(u); const gate = +q.gate; if (!GATES[gate] || (gate === 5 && !G(u).secret)) throw bad('없는 레이드예요', 404); let r = null; if (!q.priv) for (const x of rooms.values()) if (x.boss && x.gate === gate && x.st === 'lobby' && !x.code && Object.keys(x.pl).length < 6) { r = x; break; } if (!r) r = raidNew(u, gate, !!q.priv); raidJoin(r, u); return { raid: raidView(r, u) }; }
      const r = l.r && rooms.get(l.r); if (!r || !r.pl[u]) throw bad('레이드가 끝났어요', 404); const p = r.pl[u], t = now(); r.t = t; if (r.st === 'fight') { raidPos(p, q, t); if (q.da && t - p.da > 1000) p.da = t - Math.max(0, Math.min(400, +q.da || 0)); }
      if (q.k === 'leave') { raidLeave(u); return {}; } if (q.k === 'start') { if (r.host !== u) throw bad('방장만 시작할 수 있어요', 403); if (r.st === 'lobby') raidStart(r); }
      else if (q.k === 'link') { const x = r.res && r.res[u]; if (!x || !(x.tries > 0)) throw bad('더 이상 링크할 수 없어요', 409); x.tries--; const g = G(u), a = ARMS[g.arm], qq = Math.max(0, Math.min(3, +q.q || 0)), s = r.boss.s, ok = qq > 0 && rnd() < Math.max(env.luck || 0, Math.min(.9, [0, .34, .24, .15, .08][r.boss.tier] * a.link * [0, 1, 1.35, 1.8][qq])); if (ok) { x.tries = 0; x.pet = mk(s, r.boss.lv, { sh: rnd() < 1 / 20 ? 1 : 0, sz: Math.round((1 + rnd() * .35) * 100) / 100 }); g.pets.push(x.pet); if (g.team.length < 3) g.team.push(x.pet.i); dex(g, x.pet); count(g, 'catch', SP[s].type); env.save(u, env.wallet(u)); } return { ok, raid: raidView(r, u, q.rn) }; }
      else if (q.k === 'pos') { const o = r.st === 'fight' && r.atk.find((x) => x.id === +q.id); if (o && t >= o.at - 200) raidDmg(r, o, u, p.da && o.at - p.da > -400 && o.at - p.da < 650); }
      else if (q.k === 'hit' || q.k === 'guard') { raidTick(r); if (r.st !== 'fight') return { raid: raidView(r, u, q.rn) }; if (p.down > t) throw bad('다시 일어나는 중이에요', 409); if (p.cd > t + 80) throw bad('아직이에요', 429); if (q.k === 'guard') { p.gd = t + 2200; p.cd = t + 1500; rsay(r, { a: 'guard', u }); } else { const m = q.m === 2 ? 2 : q.m === 1 ? 1 : 0; if (m === 2 && p.sp < 100) throw bad('필살기가 아직 안 모였어요', 409); p.cd = t + [650, 1100, 1300][m]; raidHit(r, u, m); } }
      return { raid: raidView(r, u, q.rn) };
    },
    /* 숨겨진 곳 */
    secret(u, q) { const g = G(u), w = env.wallet(u), ev = []; if (Math.hypot(+q.x - HOLE.x, +q.z - HOLE.z) > 9) throw bad('아무 일도 일어나지 않았어요', 409); const first = !g.secret; let orb = null; if (first) { g.secret = 1; orb = giveOrb(g, 3); gainTr(g, 80, ev); w.coins += 50; env.save(u, w); } return { first, orb, ev, x: SX, z: 40 }; },
    story(u, q) {
      const w = env.wallet(u), g = G(u), st = g.st, d = STORY[st.ch]; if (!d) throw bad('이야기를 모두 끝냈어요', 409); if (+q.ch !== st.ch) throw bad('이미 지나간 이야기예요', 409); const p = storyPub(g);
      if (q.act === 'start') { if (!st.on) { g.st = { ch: st.ch, on: true, c: {}, g: false }; env.save(u, w); } return {}; }
      if (q.act === 'meet') { if (!st.on || +q.n !== d.by || !d.m.some((x) => x[0] === 'meet')) throw bad('지금 찾는 사람이 아니에요', 409); count(g, 'meet'); env.save(u, w); return {}; }
      if (q.act === 'guard') { if (!p.guard) throw bad('아직 수호자를 만날 수 없어요', 409); if (q.zone !== d.zone) throw bad('수호자가 있는 지역으로 가야 해요', 409); freeze(u); if (g.en < 5) g.en = 5; const top = Math.max(...g.team.map((i) => g.pets.find((x) => x.i === i).lv)), s = mk(d.g, Math.max(6, Math.min(6 + st.ch * 3, top + 1)), { sz: 1.15 }); return { battle: view(start('guard', sideOf(u), wildFoe(s), { wild: s, tries: 0 }), u) }; }
      if (q.act === 'claim') { if (!p.claim) throw bad('아직 임무가 남았어요', 409); w.coins += d.coins; const orb = giveOrb(g, d.orb), ev = []; let arms = ''; if (d.arms && !g.arms.includes(d.arms)) { g.arms.push(d.arms); arms = d.arms; } gainTr(g, 50 + 20 * st.ch, ev); g.en = Math.max(g.en, ARMS[g.arm].en); g.st = { ch: st.ch + 1, on: false, c: {}, g: false }; env.save(u, w); return { coins: d.coins, orb, arms, ev }; }
      throw bad('모르는 요청이에요');
    },
  };
  function link(b, u, i, qq, bn) { // 암즈의 빛으로 마음을 이어요. 약해질수록, 정확할수록 잘 돼요
    const g = G(u), w = env.wallet(u), f = cur(b.s[1 - i]), s = b.wild, a = ARMS[g.arm], d = SP[s.s]; if (g.pets.length >= 300) throw bad('친구가 너무 많아요. 몇 명을 놓아줘요', 409); if (g.en < 1) throw bad('암즈의 빛이 없어요. 별똥 정거장에 들러요!', 409); if (g.en >= a.en) g.enT = now(); g.en--;
    if (qq >= 2) count(g, 'nice'); const guard = b.kind === 'guard'; if (guard) b.tries++;
    const rate = (guard ? .25 + .1 * b.tries : RATE[d.rar]) * (1 + 1.3 * (1 - f.hp / f.max)) * a.link * (a.type === d.type ? 1.15 : 1) * [0, 1, 1.3, 1.65][qq] * (g.dex[s.s] ? 1 : 1.1), ok = qq > 0 && rnd() < Math.max(env.luck || 0, Math.min(.96, rate));
    say(b, { a: 'link', s: i, q: qq, ok, sh: ok ? 3 : qq ? int(0, 2) : 0 });
    if (ok) { const p = { i: rid(), s: s.s, lv: s.lv, xp: 0, sz: s.sz, sh: s.sh }, ev = []; g.pets.push(p); if (g.team.length < 3) g.team.push(p.i); const first = dex(g, p); g.n++; count(g, 'catch', d.type); const coins = first ? [5, 8, 15, 30, 60][d.rar] : 1; w.coins += coins; gainTr(g, 14 + d.rar * 12 + (first ? 10 : 0), ev); b.s[i].team.forEach((x) => { const q = g.pets.find((z) => z.i === x.i); if (q) gainPet(g, q, 6 + s.lv * 2, ev); }); if (guard) g.st.g = true; b.over = true; b.win = i; b.ev[u] = { ev, coins, pet: p, first, guard }; env.save(u, w); return { battle: view(b, u, bn) }; }
    if (!guard && qq && f.hp > f.max * .3 && rnd() < .05 + d.rar * .02) { b.over = true; b.win = 2; b.ev[u] = { ev: [], coins: 0, fled: 1 }; say(b, { a: 'flee', s: 1 - i }); env.save(u, w); return { battle: view(b, u, bn) }; }
    const m = ai(b, 1 - i); b.s.forEach((x) => { cur(x).gd = false; }); hit(b, 1 - i, m.i); b.s.forEach((x) => { cur(x).en = Math.min(5, cur(x).en + 1); }); b.turn++; after(b); env.save(u, w); return { battle: view(b, u, bn) };
  }
  function call(u, act, q) {
    if (!Object.prototype.hasOwnProperty.call(A, act)) throw bad('없는 주소예요', 404); const w = env.wallet(u); q = q || {};
    if (act !== 'me' && !SP[w.mascot]) throw bad('마스코트를 먼저 골라 주세요'); const r = A[act](u, q);
    if (act === 'sync') { const l = L(u); if (r.battle && r.battle.over && l.bo !== r.battle.id) { l.bo = r.battle.id; r.me = me(u); } else if (r.raid && r.raid.res && l.ro !== r.raid.id) { l.ro = r.raid.id; r.me = me(u); } else if (r.trade && r.trade.st === 'done' && l.to !== r.trade.id) { l.to = r.trade.id; r.me = me(u); } } else r.me = me(u);
    return r;
  }
  return { call, G, me, live, battles, rooms, codes, L };
}
return { SP, REPS, WILD_IDS, SECRET, RAR, RCOL, TYPES, ADV, eff, stageOf, hOf, szName, rideOf, petNeed, tlNeed, ARMS, ORBS, ORBV, orbText, OKEYS, R0, R1, SX, zoneAt, STOPS, GATES, NPCS, HOLE, TRADER, LAB, ROOM, PED, STORY, AR, inAtk, moves, stats, create };
});
