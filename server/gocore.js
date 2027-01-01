/* STARLIGHT GO 규칙집. 서버(Render)·게임 화면·미리보기가 모두 이 파일 하나를 써요.
   잡기, 배틀, 교환, 레이드, 보주, 암즈, 레벨은 전부 여기서 정해요. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.KSGO = make(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
/* ───── 케스몬 표. id:희귀도:진화 횟수(0~2):키(m):타기(g 땅, f 하늘, s 바다) ───── */
const SP = {}, REPS = { bulbul: 'fire', coini: 'star', doldol: 'grass', gamdol: 'elec', jjirit: 'elec', banjjak: 'star', malang: 'water', hexa: 'grass' };
const add = (type, row, cool) => row.trim().split(/\s+/).forEach((x) => { const [id, rar, evo, h, ride] = x.split(':'); SP[id] = { id, type, rar: +rar, evo: +evo, h: +h, ride: ride || '', cool: !!cool }; });
add('fire', 'hwaryang:0:2:.8 sutkong:0:0:.5 chotto:0:1:.7 maekomi:0:1:.7 toasti:0:0:.7 hotpang:1:1:.8 lavagom:1:2:1.5 noeulyeo:2:1:1.2 pokjuki:2:1:.9 hwasani:2:1:1.8 haenimi:3:1:1.6 bulsaerong:4:0:2.8:f');
add('water', 'bangulbi:0:2:.6 mulbeomi:0:1:1.1:s deungkkeobi:0:1:1:s ppogeulge:1:1:.8 penggeuri:0:2:.9 gaegulbang:0:1:.7 haerong:1:0:1 nunkkoti:1:1:.7 bingsuri:1:0:.9 goraeun:2:1:3.2:f soragong:3:1:1.3 yongoreum:4:0:3.4:f');
add('grass', 'ssokssak:0:2:.5 beoseotong:0:1:.8 dotoli:0:1:.5 keurobaa:0:0:.5 seoninkong:1:1:1.4 hobaki:1:1:1 kkulbong:0:1:.6 ipto:1:2:.8 subakdol:1:0:1 kkotppul:2:1:2:g nabirang:3:0:1.7 namubyeol:4:0:3.2');
add('elec', 'geonjeoni:0:2:.6 jeonguri:1:0:.6 peulleogi:0:1:.6 gureumjjing:1:1:1.1 robokong:0:2:1 tibizzi:1:1:.9 radibung:0:1:.8 bandijjing:1:0:.5 ppiyongdo:0:1:.6 neonyang:2:1:1.1 wiseongi:3:1:1.6 cheondungi:4:0:3.4:f');
add('star', 'dalto:0:2:.8 kkubeok:0:1:.9 somsatang:0:0:.6 jelligom:0:1:.9 doneoring:1:0:.7 yuryeong:1:1:.9 choseungi:1:1:1 makarongi:1:0:.7 haengseongi:2:1:1.6 oegyekong:2:1:.8 yunibyeol:3:0:2.1:g kkamanghol:4:0:2');
/* 멋진 친구 12종: go/cool.js 의 3D 조각 */
add('fire', 'hwagalgi:2:1:2.2:g bihwaryong:3:2:2.2:f', 1); add('water', 'seorineuk:2:1:1.7:g padoryong:3:1:2.8:g', 1);
add('grass', 'bawigom:1:1:2.3:g gaonppul:2:1:2.3:g', 1); add('elec', 'gangcheol:1:2:1.4:g pokpungmae:2:1:2.2:f noeho:3:1:2:g', 1);
add('star', 'bamgeurim:3:0:1.9:g cheonmaru:4:0:2.6:f eunharyong:4:0:4.2:f', 1);
/* 두 번째로 온 36종 */
add('fire', 'taeyanggal:4:0:3:g bulmoe:4:0:3.6:g modakmeong:0:2:.7 hururu:0:1:.7 seongnyang:0:1:.6 hongrang:3:1:1.9:g gungo:1:0:.7 kkureung:1:1:.9');
add('water', 'binghaon:4:0:5:f simhaewang:4:0:3.2:g sudallae:0:2:.7 meokmul:0:1:.6 haemarin:3:1:1.6:s ppangbok:1:1:.7 sangeomung:2:1:1.9:s binggom:1:2:1.3:g dolgorae:1:1:1.9:s');
add('grass', 'supdeung:4:0:3.4:g ipsaeyong:4:0:3.6:f daerong:3:1:1.4 ttalgi:0:1:.5 bamtol:0:1:.5 dalpaeng:1:1:.7 wandu:1:0:.7 haebara:0:1:.9');
add('elec', 'beongaegirin:4:0:3.2:g gigyeryong:4:0:3.6:f deuroni:1:1:.7 robomeong:0:2:.7 jjiritjang:1:1:1 sinhodeung:0:0:.9 chalkak:0:1:.6 beongaeyang:3:1:1.8:g');
add('star', 'ujuham:1:1:.6 orora:3:1:1.9:g morae:2:0:.9 kkummeok:0:2:.7');
/* 새 전설 15마리 */
add('fire', 'samyeomgyeon:4:0:3:g hongryeonjak:4:0:3.4:f yongamsang:4:0:4:g');
add('water', 'cheongparyong:4:0:5.6:f seolpungho:4:0:3:g haesinma:4:0:3.2:g');
add('grass', 'gumihwa:4:0:3:g samrimryong:4:0:3.6:g bichwisaja:4:0:3.2:f');
add('elec', 'noerangwang:4:0:3.1:f cheolgapsang:4:0:4:g cheonroejo:4:0:3.4:f');
add('star', 'heukseongryong:4:0:3.8:f eunhasaja:4:0:3.3:f seongharyong:4:0:5.6:f');
/* 신화 30마리: 전설 다음 등급. 동굴에서 아주 가끔, 그 속성 전설을 다 만나면 꼭 만나요 */
add('fire', 'hwangyeomje:5:0:5.2:f jeokcheonryong:5:0:7:f yeomraho:5:0:4.6:g taeyangma:5:0:5:f hwasangui:5:0:5.6:g geophwagumi:5:0:4.4:g');
add('water', 'haecheongyeong:5:0:8:f bingcheonryong:5:0:5.8:f simyeonsa:5:0:7:s hyeonmuje:5:0:5.6:s seolryeongrok:5:0:5:g haeilsang:5:0:6:g');
add('grass', 'segyerok:5:0:6:g cheongrimryong:5:0:7.4:f baekhwajo:5:0:5:f mongnyeonho:5:0:4.6:g daejiung:5:0:6.4:g dokwangsa:5:0:6:g');
add('elec', 'noesinryong:5:0:6.2:f jaseongho:5:0:4.8:g cheonduma:5:0:5:f seomgwangrang:5:0:4.8:g cheorikjo:5:0:6:f noeunkyeong:5:0:7.6:f');
add('star', 'taechoryong:5:0:7:f eunhagyeong:5:0:8.4:f wolsinrang:5:0:4.8:g siganggwi:5:0:5.8:g chilsaekjo:5:0:5.2:f ilsiksaja:5:0:5.2:f');
/* 크리스마스 12종과 전설 하나. 이벤트 기간에만 들판에 나와요 (WILD_IDS에는 안 넣어요) */
const XMAS_IDS = [], xadd = (type, row) => { const o = new Set(Object.keys(SP)); add(type, row); Object.keys(SP).forEach((id) => { if (!o.has(id)) { SP[id].xm = 1; XMAS_IDS.push(id); } }); };
xadd('fire', 'santaguri:2:1:1 jinjeokung:0:1:.7 yangmalnyang:1:1:.7'); xadd('water', 'nunmungi:0:2:.9 nunsongyeou:3:1:1.8:g'); xadd('grass', 'trikong:0:2:1 poinryong:2:1:1.2'); xadd('elec', 'banjjakseum:0:1:.6 ttallangi:1:1:.8'); xadd('star', 'rudolkong:1:2:1.1:g seonmulkong:1:1:.8 jipangkaen:0:0:.8 seongyarok:4:0:3.2:f');
/* 새해 5종과 전설 삼족오. 새해 잔치 기간에만 나와요 (xm 표시도 있어서 평소 들판·보스에는 안 섞여요) */
const NY_IDS = [], nadd = (type, row) => { add(type, row); row.split(' ').forEach((x) => { const id = x.split(':')[0]; SP[id].xm = SP[id].ny = 1; NY_IDS.push(id); }); };
nadd('fire', 'haedodi:1:1:.9 samjogo:4:0:3.6:f'); nadd('water', 'tteokgukong:0:1:.7'); nadd('grass', 'kkachiseol:2:1:1.1'); nadd('elec', 'yeonnari:1:1:1.1'); nadd('star', 'bokjumi:0:1:.7');
Object.keys(REPS).forEach((id) => { SP[id] = { id, type: REPS[id], rar: 2, evo: 2, h: .95, ride: '', rep: true }; });
const SECRET = ['bamgeurim', 'cheonmaru'], WILD_IDS = Object.keys(SP).filter((id) => !SP[id].rep && !SP[id].xm);
const RAR = ['일반', '고급', '희귀', '영웅', '전설', '신화'], RCOL = ['#94a3b8', '#4ade80', '#38bdf8', '#c084fc', '#fbbf24', '#ff4f8b'];
const TYPES = ['fire', 'water', 'grass', 'elec', 'star'];
const ADV = { fire: ['grass'], grass: ['water', 'elec'], water: ['fire'], elec: ['water'], star: ['star'] };
const eff = (a, d) => (ADV[a].includes(d) ? 1.6 : a !== d && ADV[d].includes(a) ? 0.62 : 1);
const LV = 50; // 사람도 케스몬도 50이 만렙
/* 스타더스트 상점: [이름, 값, 그림, 설명] */
const SHOP = {
  potion: ['빛 물약', 12, '🧪', '빛을 가득 채워요'],
  candy: ['경험 별사탕', 25, '🍬', '레벨 +1 · Lv.30까지 · 하루 3번', 1], candy5: ['왕 별사탕', 90, '🍭', '레벨 +3 · Lv.30까지 · 하루 3번', 3],
  orbbox: ['보주 상자', 45, '🎁', '보주 하나가 나와요 (희귀 이상 40%)'],
  lamp: ['별빛 등불', 40, '🏮', '10분 동안 희귀한 친구가 더 잘 나와요'], shiny: ['무지개 향', 70, '🌈', '10분 동안 색다른 친구를 5배 잘 만나요'], star2: ['두 배 별', 45, '⭐', '15분 동안 배틀 경험치 2배'],
  egg: ['비밀 알', 150, '🥚', '어떤 친구가 나올지 몰라요! (전설은 빼고)'],
};
const stageOf = (s, lv) => { const e = SP[s].evo; return e === 2 ? (lv >= 26 ? 2 : lv >= 12 ? 1 : 0) : e === 1 ? (lv >= 16 ? 1 : 0) : 0; };
const hOf = (p) => SP[p.s].h * (p.sz || 1) * [1, 1.28, 1.6][stageOf(p.s, p.lv)];
const szName = (z) => (z < .8 ? '꼬마' : z < .93 ? '작은' : z < 1.1 ? '보통' : z < 1.25 ? '큰' : '왕큰');
/* 키가 충분히 커야 탈 수 있어요 */
const rideOf = (p) => { const r = SP[p.s].ride; return r && hOf(p) >= (r === 'f' ? 2.2 : 1.5) ? r : ''; };
/* 바다에서 탈 수 있는 친구: 몸집이 큰 물 친구 */
const swimOf = (p) => SP[p.s].type === 'water' && !!SP[p.s].ride && hOf(p) >= 1.5;
/* 먼바다: 여기까지 갈 수 있어요. 섬마다 하루 한 번 보물상자 */
const SEA = 1400, ISLES = [{ n: '야자 섬', x: 290, z: 1150, r: 38 }, { n: '노을 섬', x: 1060, z: -565, r: 34 }, { n: '별모래 섬', x: -1090, z: -410, r: 36 }];
const seaAt = (x, z) => x < 1500 && Math.hypot(x, z) > R1 + 24;
/* 스타더스트로 키우는 건 Lv.30까지, 별사탕은 하루 3번. 그 위는 배틀로만 자라요. 별사탕 값은 레벨이 높을수록 비싸요 */
const RLV = 25; // 2026-12-25에 한 번, 높은 레벨의 케스몬을 이 근처(20~30)로 맞췄어요
const CLV = 30, CDAY = 3, candyCost = (k, lv) => SHOP[k][1] + (k === 'candy' ? 5 : 15) * lv;
const petNeed = (lv) => 14 + 7 * lv + Math.round(Math.max(0, lv - 20) ** 2 * 1.2), tlNeed = (l) => 60 + 45 * (l - 1);
/* ───── 암즈: 손목에 차고 케스몬을 소환·링크해요 ───── */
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
/* ───── 보주: 케스몬에게 하나씩 달아 줘요 ───── */
const ORBS = { atk: '힘의 보주', def: '수호 보주', hp: '생명 보주', spd: '바람 보주', fire: '불꽃 보주', water: '물결 보주', grass: '새싹 보주', elec: '번개 보주', star: '별빛 보주', xp: '배움 보주' };
const ORBV = [6, 10, 15, 21, 30], OKEYS = Object.keys(ORBS);
const orbText = (o) => (o.k === 'xp' ? '경험치 +' + ORBV[o.r] * 2 : { atk: '공격', def: '방어', hp: '체력', spd: '속도' }[o.k] ? { atk: '공격', def: '방어', hp: '체력', spd: '속도' }[o.k] + ' +' + ORBV[o.r] : '이 속성 기술 +' + ORBV[o.r]) + '%';
/* ───── 지도 (m). 가운데 광장, 둘레에 다섯 지역, 그리고 비밀 ───── */
const R0 = 52, R1 = 1000, SX = 3000;
const hidOf = (x, z) => (x > 1500 && x < 5000 && z > 1200 ? (z < 2350 ? 'deep' : z < 3450 ? 'sky' : 'flip') : '');
function zoneAt(x, z) {
  if (x > 1500) return hidOf(x, z) || 'secret'; const r = Math.hypot(x, z); if (r < R0) return 'plaza';
  let a = Math.atan2(z, x) + .13 * Math.sin(r * .021) + .06 * Math.sin(r * .057 + 1); a = (a / (Math.PI * 2) + 2.1) % 1; return TYPES[Math.floor(a * 5)];
}
const pol = (k, r, da) => { const a = (k + .5) * Math.PI * 2 / 5 - .2 * Math.PI + (da || 0); return { x: Math.round(Math.cos(a) * r), z: Math.round(Math.sin(a) * r) }; };
/* 가운데에서 먼 마을까지 이어지는 큰길: 거리마다 옆으로 휘는 정도 */
const BEND = [.16, -.14, .12, -.16, .08], roadDa = (k, r) => { const t = Math.max(0, Math.min(1, (r - 420) / 280)); return BEND[k] * t * t * (3 - 2 * t); };
/* ───── 마을: 가까운 마을 다섯, 먼 마을 다섯, 그리고 잊힌 마을 하나 ───── */
const TOWNS = [['모닥불 마을', 345], ['조개 항구', 345], ['도토리 마을', 345], ['반짝 마을', 345], ['별지기 마을', 345], ['무쇠 대장간 마을', 730], ['등대 마을', 730], ['큰나무 마을', 730], ['태엽 마을', 730], ['달빛 마을', 730]].map(([n, r], i) => Object.assign(pol(i % 5, r, roadDa(i % 5, r)), { n, t: TYPES[i % 5], i, far: i > 4 ? 1 : 0 }));
TOWNS.push(Object.assign(pol(4, 895, -.2), { n: '그믐골', t: 'star', i: 10, far: 2 })); TOWNS.forEach((w) => { w.a = Math.atan2(-w.x, -w.z); w.r = 40; });
/* 마을 안의 자리: 앞(+z)이 가운데 광장 쪽 */
const inTown = (i, lx, lz) => { const w = TOWNS[i], c = Math.cos(w.a), s = Math.sin(w.a); return { x: Math.round((w.x + c * lx + s * lz) * 10) / 10, z: Math.round((w.z - s * lx + c * lz) * 10) / 10 }; };
/* 처음 가는 마을은 길이 막혀 있어요. 둘레에 숨은 별돌을 모두 찾으면 열려요 (그믐골은 빛씨 열 개) */
const WALL = 47, needS = (v) => (v === 10 ? 0 : v < 2 ? 3 : v < 5 ? 4 : 5), stonesOf = (v) => Array.from({ length: needS(v) }, (_, i) => { const w = TOWNS[v], h = (n) => { const q = Math.sin(v * 91.7 + i * 47.3 + n * 12.9) * 43758.5453; return q - Math.floor(q); }, a = Math.atan2(-w.x, -w.z) + ((i + .5) / needS(v) - .5) * 4.4 + (h(1) - .5) * .5, r = 64 + h(2) * 52; return { x: Math.round(w.x + Math.sin(a) * r), z: Math.round(w.z + Math.cos(a) * r) }; });
const townAt = (x, z, r) => TOWNS.findIndex((w) => Math.hypot(w.x - x, w.z - z) < (r || w.r));
const BADGE = [['불꽃 빛씨', '🔥'], ['물결 빛씨', '🌊'], ['새싹 빛씨', '🌱'], ['번개 빛씨', '⚡'], ['별똥 빛씨', '🌠'], ['무쇠 빛씨', '⚒️'], ['등대 빛씨', '🗼'], ['나이테 빛씨', '🌳'], ['태엽 빛씨', '⚙️'], ['달빛 빛씨', '🌙']];
/* 마을 시합: 마을마다 규칙이 하나씩 달라요 */
const RULE = [['모닥불 열기', '턴마다 둘 다 기운이 하나 더 차요'], ['밀물과 썰물', '홀수 턴은 공격이 세지고, 짝수 턴은 약해져요'], ['쑥쑥 숲', '턴마다 둘 다 체력이 조금씩 차요'], ['거꾸로 신호', '느린 친구가 먼저 움직여요'], ['별똥비', '턴마다 별똥이 한쪽에 떨어져요. 누가 맞을지는 몰라요'], ['달군 쇠', '맞을수록 몸이 단단해져요'], ['거센 파도', '세 턴마다 큰 파도가 모두를 덮쳐요'], ['천 년 나무의 품', '아무도 나쁜 상태에 걸리지 않아요'], ['빨리 감기', '필살기에 드는 기운이 하나 줄어요'], ['달빛 거울', '타입 상성이 거꾸로 돼요']];
const STOPS = [{ x: 0, z: -34 }], GATES = [], NPCS = [];
TYPES.forEach((t, k) => { [[105, .3], [165, -.32], [235, .34], [300, -.2], [365, .22]].forEach(([r, d]) => STOPS.push(pol(k, r, d))); GATES.push(Object.assign(pol(k, 262, 0), { t })); });
TYPES.forEach((t, k) => [[440, -.25], [500, .3], [580, -.3], [640, .28], [700, .36], [790, -.3], [850, .25], [935, .02]].forEach(([r, d]) => STOPS.push(pol(k, r, d)))); TOWNS.forEach((w, i) => STOPS.push(inTown(i, 0, 25)));
GATES.push({ x: SX, z: -60, t: 'secret' }); TYPES.forEach((t, k) => GATES.push(Object.assign(pol(k, 565, roadDa(k, 565)), { t, far: 1 }))); STOPS.push({ x: SX + 40, z: 30 }); /* 전설 레이드가 저절로 열리고 닫히는 때: 12월 24일 밤 8시 50분에 열고, 그날 밤 닫았어요 (한국 시간) */ const RAIDT = [Date.UTC(2026, 11, 24, 11, 50), Date.UTC(2026, 11, 24, 12, 34)], LEGEND = !!(typeof process !== 'undefined' && process.env && process.env.GO_LEGEND), GARDEN = false, /* 숨은 정원 전설 레이드: 2026년 12월 28일 밤에 열었다가 닫았어요. 열 때는 true */ legendOn = (t) => LEGEND || (t >= RAIDT[0] && t < RAIDT[1]), LOBBY = GATES.push({ x: 29, z: -29, t: 'legend' }) - 1; /* 광장의 전설 레이드: 10명 · 10분 */ // 숨은 정원의 정거장은 늘 맨 뒤
[['불꽃 소년 태오', 'fire', 6, ['hwaryang', 'lavagom']], ['물결 소녀 미루', 'water', 9, ['penggeuri', 'ppogeulge', 'bangulbi']], ['숲지기 아린', 'grass', 13, ['ipto', 'bawigom', 'kkotppul']], ['번개 기사 지오', 'elec', 18, ['gangcheol', 'neonyang', 'pokpungmae']], ['별지기 하람', 'star', 24, ['haengseongi', 'dalto', 'bamgeurim']]].forEach((n, k) => NPCS.push(Object.assign(inTown(k, 0, -17), { n: n[0], t: n[1], lv: n[2] + 2, team: n[3], coins: 60 + k * 20, lead: k })));
NPCS.push({ x: 26, z: 10, n: '챔피언 세라', t: 'star', lv: 36, team: ['noeho', 'bihwaryong', 'eunharyong'], coins: 60, champ: true });
NPCS.push({ x: -30, z: -8, n: '라이벌 하루', t: 'star', lv: 4, team: ['dalto'], coins: 5, rival: true });
/* 7~11 먼 마을 대장 · 12~21 마을 제자 · 22~26 반짝단 · 27 그믐 단장 · 28 축제의 하루 · 29~38 길 위의 훈련사 */
[['대장장이 무쇠', 27, ['hwasani', 'hwagalgi', 'bihwaryong']], ['등대지기 파랑', 30, ['haerong', 'sangeomung', 'haemarin', 'padoryong']], ['나무 수호꾼 솔이', 33, ['dalpaeng', 'bawigom', 'daerong', 'gaonppul']], ['태엽 박사 톱니', 36, ['robokong', 'sinhodeung', 'beongaeyang', 'noeho']], ['달지기 월하', 39, ['kkummeok', 'morae', 'orora', 'bamgeurim']]].forEach(([n, lv, team], k) => NPCS.push(Object.assign(inTown(k + 5, 0, -17), { n, t: TYPES[k], lv, team, coins: 180 + k * 30, lead: k + 5 })));
[['불꽃 제자 성냥', 6, ['seongnyang']], ['파도 제자 해솔', 9, ['bangulbi', 'mulbeomi']], ['숲 제자 다람', 13, ['dotoli', 'bamtol']], ['번개 제자 퓨즈', 17, ['geonjeoni', 'jeonguri']], ['별 제자 초롱', 22, ['somsatang', 'choseungi']], ['풀무 제자 불티', 25, ['hururu', 'lavagom', 'hwasani']], ['항해 제자 돛단', 28, ['penggeuri', 'nunkkoti', 'sangeomung']], ['나이테 제자 옹이', 31, ['keurobaa', 'ipto', 'kkotppul']], ['태엽 제자 째깍', 34, ['chalkak', 'deuroni', 'gangcheol']], ['달빛 제자 초승', 37, ['ujuham', 'yuryeong', 'haengseongi']]].forEach(([n, lv, team], k) => NPCS.push(Object.assign(inTown(k, 9.5, -6), { n, t: TYPES[k % 5], lv, team, coins: 15 + k * 4, ap: k })));
[['반짝단 번쩍이', 26, ['kkureung', 'gungo']], ['반짝단 반쩍이', 29, ['meokmul', 'ppangbok', 'nunkkoti']], ['반짝단 번쩍이', 32, ['beoseotong', 'hobaki', 'wandu']], ['반짝단 반쩍이', 35, ['robomeong', 'jjiritjang', 'ppiyongdo']], ['반짝단 번쩍반쩍', 38, ['yuryeong', 'oegyekong', 'kkubeok', 'haengseongi']]].forEach(([n, lv, team], k) => NPCS.push(Object.assign(inTown(k + 5, -5, 14), { n, t: TYPES[k], lv, team, coins: 30 + k * 5, gang: k + 5 })));
NPCS.push(Object.assign(inTown(10, 0, 9), { n: '그믐 단장', t: 'star', lv: 42, team: ['yuryeong', 'pokpungmae', 'seorineuk', 'bamgeurim'], coins: 200, boss: 1 }));
NPCS.push(Object.assign(inTown(10, 0, -17), { n: '축제의 하루', t: 'star', lv: 45, team: ['haemarin', 'gangcheol', 'hwagalgi', 'noeho', 'cheonmaru'], coins: 300, top: 1 }));
[['캠핑 소년 도윤', 0, 11, ['gungo', 'chotto']], ['모래성 소녀 나래', 1, 13, ['gaegulbang', 'ppogeulge']], ['곤충 박사 현우', 2, 16, ['kkulbong', 'dalpaeng']], ['자전거 소녀 윤슬', 3, 20, ['radibung', 'tibizzi']], ['별똥 사진사 은호', 4, 23, ['kkummeok', 'makarongi']], ['화산 연구가 지안', 0, 26, ['pokjuki', 'kkureung', 'noeulyeo']], ['낚시꾼 만복', 1, 29, ['ppangbok', 'haerong', 'goraeun']], ['버섯 할머니 순이', 2, 31, ['beoseotong', 'ttalgi', 'kkotppul']], ['발명가 도담', 3, 34, ['deuroni', 'robokong', 'neonyang']], ['산악인 태산', 4, 37, ['morae', 'doneoring', 'oegyekong']]].forEach(([n, k, lv, team], i) => NPCS.push(Object.assign(pol(k, i < 5 ? 165 : 470, roadDa(k, i < 5 ? 165 : 470) + (i < 5 ? .05 : .02)), { n, t: TYPES[k], lv, team, coins: 10 + i * 3 })));
/* 마을 사람들: 마을마다 두 명, 이야기만 해요 (말은 go/story.js) */
const FOLK = TOWNS.flatMap((w, i) => [Object.assign(inTown(i, -10, 11), { v: i, k: 0 }), Object.assign(inTown(i, 11, 14), { v: i, k: 1 })]);
/* 39~58 마을 사람들: 원하면 연습 배틀을 해요 */
const FOLKN = [['마시멜로 아저씨', '불꽃놀이 언니'], ['진주 할머니', '꼬마 선장'], ['도토리 아줌마', '버섯 소년'], ['전광판 아저씨', '게임 소녀'], ['소원지기', '망원경 소년'], ['광부 아저씨', '화덕 요리사'], ['어부 할아버지', '갈매기 소녀'], ['나무집 목수', '이끼 할머니'], ['시계공', '꼬마 발명가'], ['떡방앗간 토끼탈', '밤 산책가'], ['그믐골 아이', '등 고치는 할아버지']];
FOLK.forEach((p) => { if (p.v > 9) return; const L = WILD_IDS.filter((s) => SP[s].type === TOWNS[p.v].t && SP[s].rar <= (p.v > 4 ? 2 : 1)), n = p.v > 4 ? 3 : p.v > 1 ? 2 : 1, a = p.v * 5 + p.k * 7; NPCS.push({ x: p.x, z: p.z, n: FOLKN[p.v][p.k], t: TOWNS[p.v].t, lv: Math.round([5, 9, 13, 17, 22, 25, 28, 31, 34, 37][p.v] + p.k), team: Array.from({ length: n }, (_, i) => L[(a + i * 3) % L.length]), coins: 8 + p.v * 3, folk: p.k, fv: p.v }); });
/* 마을 건물 여덟 곳: 살림집 도서관 빵집 공방 여관 마을 회관 편의점 치료소. [이름, 그림, 조사할 것 넷] */
const BLD = [['살림집', '🏠', ['책상 위 일기장', '벽난로', '옷장', '화분']], ['도서관', '📚', ['책장', '지구본', '읽던 책', '낡은 상자']], ['빵집', '🥐', ['빵 진열대', '화덕', '밀가루 자루', '계산대']], ['공방', '🔨', ['작업대', '공구 벽', '부품 상자', '설계도']], ['여관', '🛏️', ['침대', '손님 이름책', '여행 가방', '창문']], ['마을 회관', '🏛️', ['게시판', '큰 종', '긴 탁자', '금고']], ['편의점', '🏪', ['냉장고', '물건 진열대', '계산대', '창고 상자']], ['치료소', '💗', ['약장', '침대', '진료 기록', '체중계']]];
const SPOT = [[-4.5, -3.3], [-1.3, -3.3], [2.1, -3.3], [4.9, -.6]];
/* 상처약: [이름, 값, 그림, 낫는 만큼, 설명] */
const MED = { salve: ['상처약', 8, '🩹', .35, '다친 케스몬 한 명을 조금 낫게 해요'], big: ['좋은 상처약', 16, '💊', 1, '다친 케스몬 한 명을 다 낫게 해요'], lunch: ['마을 도시락', 30, '🍱', 9, '다친 케스몬을 모두 낫게 해요'] };
/* 긴급 사건: 단서 셋 [건물, 조사할 것], 정답. 글은 story.js 에 있어요 */
const CASES = [{ c: [[4, 1], [3, 2], [6, 3]], a: 2 }, { c: [[2, 2], [7, 2], [1, 2]], a: 1 }, { c: [[0, 0], [4, 3], [5, 0]], a: 1 }, { c: [[5, 3], [3, 3], [6, 2]], a: 0 }, { c: [[6, 1], [7, 0], [1, 0]], a: 0 }, { c: [[0, 1], [2, 0], [4, 2]], a: 2 }];
const caseOf = (d, v) => { const h = (a, b) => { let x = (a * 374761393 + b * 668265263) >>> 0; x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0; return (x ^ (x >>> 16)) >>> 0; }; if (v < 0 || v > 9 || (h(d, v + 1) % 5 > 1 && v !== d % 5)) return -1; return h(d + 7, v + 3) % CASES.length; };
const LAB = { x: -44, z: 0 }, ROOM = { x: 6000, z: 0, y: 500 }, PED = (i) => ({ x: ROOM.x + (i < 4 ? -1 : 1) * (2.2 + (i % 4 % 2) * 1.9), z: -2.6 + (i % 4 > 1 ? 2.9 : 0) }); // 부엉 박사 연구소: 건물과 안쪽 방
/* 재미있는 것들: 낚시터, 보물 자리, 별고리 길 */
const PONDS = [pol(0, 120, .33), pol(1, 128, .3), pol(2, 118, .33), pol(4, 122, .33)], RACE = { x: 0, z: 46 };
const RINGS = Array.from({ length: 14 }, (_, i) => { const a = Math.PI / 2 - (i + 1) * Math.PI * 2 / 15, r = 84 + Math.sin(i * 2.1) * 9; return { x: Math.round(Math.cos(a) * r), z: Math.round(Math.sin(a) * r) }; });
/* ── 크리스마스 이벤트: 12월 24일 ~ 1월 10일 (한국 시간) ── */
const XM = { tree: { x: 11.5, z: -13 }, santa: { x: 6.2, z: -13.6 }, bell: 20, n: 6, shop: { xtree: 8, xman: 5, xgift: 6, xfire: 10, orb: 7, med: 3, shiny: 9 } };
/* 새해 잔치: 떡국 할머니(세배·윷놀이·가게), 해맞이 북, 소원 등불, 달아난 연 */
const NY = { gran: { x: -9.5, z: 14.5 }, drum: { x: -18.6, z: 2.6 }, lamp: { x: -2, z: 19 }, at: { x: -10, z: 12 }, sun: 20, n: 5, yut: 3, win: 5, lose: 2, shop: { nlamp: 5, nsot: 8, nkite: 6, nscr: 10, orb: 7, med: 3, shiny: 9 } };
const nyDate = (t) => new Date(t + 9 * 36e5).toISOString().slice(5, 7) === '01';
/* 연은 동그랗게 날아다녀요. 가운데 자리는 날마다 달라요 */
const nyKites = (d) => digs(d * 5 + 2).slice(0, NY.n).map((p, i) => { const k = [.5, .85, .6, .95, .55][i], a = 1.257 * i + d % 11 * .4, r = Math.hypot(p.x, p.z) * k; return { x: Math.round(Math.cos(a) * r), z: Math.round(Math.sin(a) * r) }; });
const kiteAt = (p, i, t) => { const a = (i % 2 ? -1 : 1) * t * .34 + i * 1.7; return { x: p.x + Math.cos(a) * 10, z: p.z + Math.sin(a) * 10 }; };
/* 윷판: 바깥 길 1~20(20이 끝), 모퉁이 5·10과 한가운데 23에 딱 서면 지름길로 가요 */
const YN = { 21: 22, 22: 23, 24: 25, 25: 15, 26: 27, 27: 20, 28: 29, 29: 23 }, yutGo = (from, n) => { const P = []; let p = from, was = 0; for (let i = 0; i < n && p !== 20; i++) { const q = i === 0 && p === 5 ? 21 : i === 0 && p === 10 ? 28 : p === 23 ? (i === 0 || was === 29 ? 26 : 24) : YN[p] || p + 1; was = p; p = q; P.push(p); } return P; };
const YUT = ['', '도', '개', '걸', '윷', '모'];
const xmDate = (t) => { const d = new Date(t + 9 * 36e5), m = d.getUTCMonth() + 1, n = d.getUTCDate(); return (m === 12 && n >= 24) || (m === 1 && n <= 10); };
const xgifts = (d) => digs(d * 3 + 1).slice(0, XM.n).map((p, i) => { const k = [.42, .8, .55, .95, .48, .7][i], a = 1.05 * i + d % 7 * .3, r = Math.hypot(p.x, p.z) * k; return { x: Math.round(Math.cos(a) * r), z: Math.round(Math.sin(a) * r) }; });
const digs = (d) => Array.from({ length: 8 }, (_, i) => { const h = (n) => { const v = Math.sin((d % 9973) * 12.9898 + i * 78.233 + n * 37.719) * 43758.5453; return v - Math.floor(v); }; const a = (i + h(1)) / 8 * Math.PI * 2, r = 88 + h(2) * 105; return { x: Math.round(Math.cos(a) * r), z: Math.round(Math.sin(a) * r) }; });
const DAILY = [['catch', 3, '✨ 친구 3명 사귀기'], ['win', 3, '⚔️ 배틀 3번 이기기'], ['stop', 4, '⭐ 정거장 4곳 들르기'], ['heart', 3, '💕 친구와 3번 놀아 주기'], ['feed', 2, '🍓 간식 2번 주기'], ['dig', 3, '⛏️ 보물 3개 파기'], ['fish', 3, '🎣 물고기 친구·선물 3번 낚기'], ['race', 1, '💫 별고리 달리기 끝내기'], ['shoot', 2, '🌠 별똥별 2개 줍기'], ['raid', 1, '👑 레이드 이기기'], ['nice', 3, '🎯 멋진 링크 3번']];
const today3 = (d) => { const k = d * 7 % DAILY.length, a = [k, (k + 3 + d % 2) % DAILY.length, (k + 7) % DAILY.length]; return a.map((i) => DAILY[i]); };
const STAMP = [15, 20, 25, 30, 35, 45, 80];
/* 칭호: [이름, 그림, 어떻게, 조건] */
const BADGES = {
  first: ['새내기 탐험가', '🌱', '첫 친구 사귀기', (m) => Object.keys(m.dex).length > 1], ten: ['친구 부자', '🎈', '도감 20종', (m) => Object.keys(m.dex).length >= 20], fifty: ['도감 박사', '📖', '도감 60종', (m) => Object.keys(m.dex).length >= 60], all: ['별빛 도감왕', '🏅', '도감 100종', (m) => Object.keys(m.dex).length >= 100],
  shiny: ['색다른 눈', '🌈', '색다른 친구 만나기', (m) => m.pets.some((p) => p.sh)], leg1: ['전설을 만난 자', '🐉', '전설과 친구 되기', (m) => m.pets.some((p) => SP[p.s].rar >= 4 && !SP[p.s].rep)], myth1: ['신화를 만난 자', '🌌', '신화와 친구 되기', (m) => m.pets.some((p) => SP[p.s].rar === 5)], leg5: ['전설의 벗', '👑', '전설 5종', (m) => Object.keys(m.dex).filter((s) => SP[s] && SP[s].rar === 4 && !SP[s].rep).length >= 5],
  cave: ['동굴 탐험왕', '🕳️', '동굴 다섯 곳 모두 성공', (m) => TYPES.every((t) => m.cv[t])], max: ['만렙!', '💯', '친구 한 명 50레벨', (m) => m.pets.some((p) => p.lv >= LV)], evo: ['진화 전문가', '🦋', '끝까지 진화한 친구 5명', (m) => m.pets.filter((p) => SP[p.s].evo && stageOf(p.s, p.lv) === SP[p.s].evo).length >= 5],
  love: ['단짝', '💞', '친밀도 하트 5개', (m) => m.pets.some((p) => p.f >= 100)], win: ['배틀 챔피언', '🏆', '배틀 50번 이기기', (m) => m.win >= 50], fish: ['낚시왕', '🎣', '30번 낚기', (m) => m.fun.t.fish >= 30], dig: ['보물 사냥꾼', '💰', '보물 30개', (m) => m.fun.t.dig >= 30], race: ['별똥별 발', '💫', '별고리 45초 안에', (m) => m.fun.t.best > 0 && m.fun.t.best <= 45], hero: ['별빛 영웅', '🌟', '큰별 되돌리기', (m) => m.story.end || m.story.ch > 6], end: ['전설의 탐험가', '✨', '2부 끝까지', (m) => m.story.end || m.story.ch > 12],
  town5: ['마을의 벗', '🏘️', '가까운 마을 빛씨 5개', (m) => [0, 1, 2, 3, 4].every((v) => m.bg.includes(v))], town10: ['꽉 찬 여행 등불', '🏮', '빛씨 10개', (m) => m.bg.length >= 10], champ: ['별빛 길잡이', '🏮', '축제에서 하루에게 이기기', (m) => m.top],
};
/* ───── 히든맵 셋: 바다 소용돌이, 아주 높은 하늘, 고장 난 신호등 ─────
   세상 밖 따로 떨어진 자리에 있어요. 자리는 가운데(x, z)에서 잰 거리. 화면(go/hid.js)과 서버가 같이 써요 */
const HID = {
  deep: { n: '가라앉은 신전', i: '🔱', x: 3000, z: 1800, t: 'water', gate: { x: 820, z: 860 }, start: [0, 66], chest: [0, -14], it: [[-52, 30], [55, 22], [-60, -34], [50, -46], [6, -62]], w: ['진주', '🦪'] },
  sky: { n: '구름 위 하늘섬', i: '🌈', x: 3000, z: 2900, t: '', gate: pol(4, 600, .3), start: [0, 22], chest: [0, -12], it: [[64, -30], [50, 48], [-20, 68], [-68, 14], [-40, -56]], w: ['바람 종', '🔔'] },
  flip: { n: '거꾸로 도시', i: '🙃', x: 3000, z: 4000, t: 'elec', gate: pol(3, 180, .12), start: [0, 62], chest: [17.5, -52.5], it: [[-35, 44], [66, 35], [-64, -6], [35, -20], [-30, -70]], w: ['거꾸로 번호', '🔢'] },
};
/* 거꾸로 도시로 가는 신호등: 깜빡이는 횟수(1~4)가 적은 것부터 눌러요 */
const BELL = 120000, SIG = [[140, .34, 3], [205, -.4, 1], [280, .38, 4], [330, -.42, 2]].map(([r, d, b]) => Object.assign(pol(3, r, d), { b }));
/* 하늘섬: [x, z, 반지름, 높이], 무지개다리: [어느 섬, 어느 섬] */
const SKYI = [[0, 0, 32, 40], [64, -30, 15, 45], [50, 48, 14, 37], [-20, 68, 14, 43], [-68, 14, 15, 47], [-40, -56, 17, 52]], SKYB = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [4, 5]];
const skyR = (i, a) => SKYI[i][2] * (1 + .07 * Math.sin(a * 5 + i * 2) + .05 * Math.sin(a * 3 - i));
const skyB = SKYB.map(([a, b]) => { const A = SKYI[a], B = SKYI[b], L = Math.hypot(B[0] - A[0], B[1] - A[1]); return { a, b, x: A[0], z: A[1], ux: (B[0] - A[0]) / L, uz: (B[1] - A[1]) / L, s: A[2] * .84, e: L - B[2] * .84, ha: A[3], hb: B[3] }; }), skyArc = (b, k) => b.ha + .3 + (b.hb - b.ha) * k + Math.sin(k * Math.PI) * 3.6;
/* 땅 높이. 하늘섬 바깥은 허공(-60) */
function hidH(k, X, Z) {
  if (k === 'deep') { const r = Math.hypot(X, Z), d = Math.hypot(X, Z + 14); let h = 3.4 + 1.3 * Math.sin(X * .07) * Math.cos(Z * .06) + .45 * Math.sin(X * .19 + Z * .13); if (d < 24) h = Math.max(h, 8.2 - Math.max(0, Math.ceil((d - 15) / 3)) * 1.1); if (r > 74) h += ((r - 74) / 14) ** 2 * 15; return h; }
  if (k === 'flip') return 5;
  let h = -60; SKYI.forEach((s, i) => { const dx = X - s[0], dz = Z - s[1], d = Math.hypot(dx, dz), R = skyR(i, Math.atan2(dz, dx)); if (d < R) h = Math.max(h, s[3] + (1 - (d / R) ** 2) * 1.1 + .25 * Math.sin(X * .3) * Math.cos(Z * .27)); });
  for (const b of skyB) { const t = (X - b.x) * b.ux + (Z - b.z) * b.uz, o = Math.abs((X - b.x) * b.uz - (Z - b.z) * b.ux); if (o < 2.1 && t > b.s && t < b.e) h = Math.max(h, skyArc(b, (t - b.s) / (b.e - b.s))); } return h;
}
const hidFloor = (x, z) => { const k = hidOf(x, z), H = HID[k]; return hidH(k, x - H.x, z - H.z); };
/* 걸어갈 수 있는 자리인지 (히든맵 밖에서는 늘 참) */
const hidOk = (x, z) => { const k = hidOf(x, z); if (!k) return true; const X = x - HID[k].x, Z = z - HID[k].z; return k === 'deep' ? Math.hypot(X, Z) < 87 : k === 'flip' ? Math.max(Math.abs(X), Math.abs(Z)) < 76 : hidH(k, X, Z) > 0; };
const HOLE = pol(4, 398, .1), TRADER = { x: -26, z: 12 };
/* ───── 기술: 케스몬마다 자기만의 필살기와 특기가 있어요 ───── */
/* 상태: 한 번에 하나만 걸려요. n = 이어지는 턴 */
const FX = {
  burn: { n: '화상', i: '🔥', t: 3, d: '턴마다 체력이 줄고 공격이 약해져요' }, sleep: { n: '쿨쿨', i: '💤', t: 2, d: '잠들어서 움직이지 못해요' },
  zap: { n: '찌릿', i: '⚡', t: 3, d: '느려지고 가끔 움직이지 못해요' }, ice: { n: '꽁꽁', i: '❄️', t: 1, d: '얼어서 한 번 쉬어요' },
  seed: { n: '씨앗', i: '🌱', t: 4, d: '턴마다 체력을 빼앗겨요' }, dizzy: { n: '어질', i: '💫', t: 3, d: '공격이 자주 빗나가요' },
};
/* 필살기에 붙는 효과 설명 */
const SFX = { burn: '화상을 입혀요', sleep: '잠재워요', zap: '찌릿하게 해요', ice: '꽁꽁 얼려요', seed: '씨앗을 심어요', dizzy: '어질어질하게 해요', drain: '준 피해의 절반을 회복', heal: '때리고 체력 회복', up: '때리고 공격 ↑', down: '상대 방어 ↓', multi: '2~4번 연달아 공격', crit: '급소에 잘 맞아요', wall: '때리고 방어 태세', quick: '무조건 먼저 공격', pierce: '방어를 뚫어요' };
const TRAIT = {
  thorn: ['가시 몸', '맞으면 상대도 조금 다쳐요'], regen: ['쑥쑥 회복', '턴마다 체력이 조금 차요'], tough: ['끈기', '쓰러질 공격을 한 번 버텨요'], rage: ['불끈', '체력이 절반 아래면 공격이 세져요'],
  spark: ['신나는 등장', '나올 때 기운이 하나 더 있어요'], shell: ['단단 껍질', '처음 맞는 공격을 절반만 받아요'], cute: ['애교', '나올 때 상대 공격을 낮춰요'], lucky: ['행운', '급소에 자주 맞혀요'],
  pure: ['맑은 마음', '나쁜 상태에 걸리지 않아요'], touch: ['짜릿 피부', '때린 상대가 가끔 나쁜 상태에 걸려요'], keen: ['약점 찾기', '굉장한 공격이 더 세져요'], cheer: ['응원단', '교체하면 다음 친구를 회복시켜요'],
  swift: ['날쌘돌이', '빠르고 가끔 공격을 피해요'], yum: ['냠냠', '상대를 쓰러뜨리면 체력을 회복해요'],
};
const SK = {}; `
hwaryang|간식 굽기 불꼬리|heal|yum
sutkong|속까지 후끈|burn|tough
chotto|꺼지지 않는 촛불|up|tough
maekomi|매운맛 하품|burn|touch
toasti|토스트 뿅 발사|quick|spark
hotpang|팡팡 핫도그 연타|multi|spark
lavagom|난로 배치기|burn|regen
noeulyeo|노을빛 아홉 꼬리|dizzy|swift
pokjuki|하늘 끝 불꽃놀이|multi|spark
hwasani|부끄부끄 대분화|burn|rage
haenimi|일어나 햇살 폭탄|crit|pure
bulsaerong|백 년의 무지개 불꽃|heal|tough
bangulbi|노란 우비 소나기|down|pure
mulbeomi|찰박찰박 배치기|dizzy|shell
deungkkeobi|느릿느릿 껍질 돌격|wall|shell
ppogeulge|비눗방울 집게|dizzy|cute
penggeuri|배 미끄럼 슛|quick|swift
gaegulbang|한밤의 개굴 합창|sleep|cheer
haerong|흔들흔들 꿈물결|sleep|regen
nunkkoti|냉장고 눈보라|ice|cute
bingsuri|산더미 빙수|ice|yum
goraeun|구름 고래 물줄기|down|regen
soragong|먼바다의 자장가|sleep|cheer
yongoreum|하늘까지 소용돌이|dizzy|pure
ssokssak|햇볕 가득 새싹포|seed|regen
beoseotong|우산 버섯 포자|sleep|cheer
dotoli|까먹은 도토리 폭탄|multi|lucky
keurobaa|네 잎 행운 타격|crit|lucky
seoninkong|따끔 포옹|seed|thorn
hobaki|달밤 호박 불빛|dizzy|tough
kkulbong|간질간질 꽃가루|down|cute
ipto|단풍 회오리|multi|swift
subakdol|수박씨 따발총|multi|shell
kkotppul|꽃길 뿔 돌진|seed|regen
nabirang|무지갯빛 날갯짓|dizzy|cheer
namubyeol|별 열매 비|heal|regen
geonjeoni|힘 나눔 충전포|heal|cheer
jeonguri|번쩍 아이디어|crit|keen
peulleogi|꼬리 콘센트 콕|zap|touch
gureumjjing|삐친 번개 콩|zap|rage
robokong|고장 난 척 펀치|crit|tough
tibizzi|밤샘 만화 광선|sleep|spark
radibung|붕붕 볼륨 최대|dizzy|cheer
bandijjing|길잡이 엉덩이 빛|down|pure
ppiyongdo|정전기 비비기|zap|thorn
neonyang|골목 간판 할퀴기|crit|swift
wiseongi|우주 편지 발사|pierce|keen
cheondungi|하늘 번쩍 재채기|zap|rage
dalto|보름달 떡메치기|down|yum
kkubeok|5초 만에 쿨쿨|sleep|regen
somsatang|간질간질 솜사탕|heal|cute
jelligom|무슨 맛 젤리|dizzy|lucky
doneoring|도넛 비밀 구멍|multi|yum
yuryeong|깜짝이야 까꿍|dizzy|swift
choseungi|초승달 부메랑|multi|yum
makarongi|기분 따라 크림|up|lucky
haengseongi|친구 위성 충돌|multi|shell
oegyekong|지구 간식 납치|drain|keen
yunibyeol|소원의 뿔|heal|pure
kkamanghol|빛을 삼키는 포옹|drain|tough
hwagalgi|바람보다 먼저|quick|swift
bihwaryong|자존심 대폭발|burn|rage
seorineuk|말 없는 서릿발|ice|keen
padoryong|폭풍 해일|down|shell
bawigom|바위산 어깨치기|wall|shell
gaonppul|새들이 쉬는 뿔|heal|cheer
gangcheol|강철 산책 돌격|pierce|shell
pokpungmae|구름 위 급강하|quick|keen
noeho|천둥 한 걸음|zap|swift
bamgeurim|소리 없는 그림자|crit|swift
cheonmaru|구름길 질주|quick|pure
eunharyong|별이 태어나는 숨결|pierce|regen
taeyanggal|해를 깨우는 포효|burn|rage
bulmoe|천 년 만의 기지개|burn|shell
modakmeong|캠핑 불꽃 멍멍|burn|cheer
hururu|뜨끈한 국물 한 그릇|drain|yum
seongnyang|생일 축하 불꽃|up|spark
hongrang|귀여운 호랑이 표정|down|cute
gungo|호호 군고구마|heal|tough
kkureung|배고픈 화산 배꼽|burn|yum
binghaon|만 년 빙하 무너뜨리기|ice|shell
simhaewang|여덟 다리 여덟 가지 일|multi|touch
sudallae|아끼는 조개 던지기|crit|yum
meokmul|부끄러운 먹물|dizzy|swift
haemarin|바닷속 왈츠|sleep|cute
ppangbok|빵빵 두 배 가시|wall|thorn
sangeomung|열 번 닦은 이빨|crit|rage
dolgorae|무지개 세 바퀴 점프|quick|cheer
binggom|눈밭 숨바꼭질|ice|tough
supdeung|걸음마다 꽃숲|seed|regen
ipsaeyong|겨울 끝 봄바람|heal|cheer
daerong|대나무 백 번 치기|multi|keen
ttalgi|딸기씨 세다가 쿨쿨|sleep|cute
bamtol|가시 이불 굴리기|pierce|thorn
dalpaeng|집 채로 이사|wall|shell
wandu|삼 형제 한꺼번에|multi|cheer
haebara|해바라기 씨 햇살|seed|spark
beongaegirin|번개 발자국|zap|swift
gigyeryong|수수께끼 엔진 최대|pierce|pure
samyeomgyeon|세 머리 지옥불 합창|multi|rage
hongryeonjak|천 송이 불꽃 부채|burn|swift
yongamsang|화산 엄니 돌격|crit|tough
cheongparyong|하늘 폭포 거스르기|down|swift
seolpungho|만년설 엄니|ice|rage
haesinma|바다 끝 질주|crit|swift
gumihwa|아홉 꽃잎 춤|multi|regen
samrimryong|세 갈래 덩굴 숨결|drain|tough
bichwisaja|숲의 왕 포효|dizzy|pure
noerangwang|폭풍 부르는 울음|zap|rage
cheolgapsang|천 톤 철갑 전진|pierce|shell
cheonroejo|하늘 가르기|crit|spark
heukseongryong|별 삼키는 두 숨결|drain|thorn
eunhasaja|은하 갈기 폭발|pierce|rage
seongharyong|별의 강 흘리기|heal|pure
hwangyeomje|태양 낳는 날갯짓|burn|pure
jeokcheonryong|붉은 하늘 무너뜨리기|down|rage
yeomraho|심판의 불 엄니|crit|keen
taeyangma|해를 끄는 질주|burn|swift
hwasangui|대륙 만드는 분화|burn|shell
geophwagumi|아홉 겁의 불꽃|multi|touch
haecheongyeong|바다를 하늘로|down|regen
bingcheonryong|세 겨울의 숨결|ice|pure
simyeonsa|끝없는 심연 감기|drain|thorn
hyeonmuje|북쪽 바다의 방패|wall|shell
seolryeongrok|별눈 천만 송이|ice|cheer
haeilsang|천 겹 해일 돌진|crit|tough
segyerok|온 숲의 심장 소리|heal|regen
cheongrimryong|산맥 일으키기|pierce|tough
baekhwajo|백 송이 꽃보라|multi|cheer
mongnyeonho|목련 천둥|dizzy|swift
daejiung|대지 뒤집기|crit|tough
dokwangsa|천 년 덩굴 감옥|sleep|thorn
noesinryong|첫 번째 천둥|zap|rage
jaseongho|별 끌어당기기|down|keen
cheonduma|소리보다 빠른 발굽|quick|swift
seomgwangrang|번쩍 우르릉 쾅|multi|spark
cheorikjo|강철 깃 천 개|pierce|shell
noeunkyeong|하늘 가득 뇌우|zap|regen
taechoryong|시간이 태어난 숨결|pierce|pure
eunhagyeong|은하수 대헤엄|heal|regen
wolsinrang|초승달 베기|crit|swift
siganggwi|시곗바늘 되돌리기|wall|regen
chilsaekjo|일곱 빛깔 하늘길|multi|cheer
ilsiksaja|한낮의 별밤|dizzy|rage
deuroni|잘못 온 택배 투하|dizzy|swift
robomeong|꼬리 충전 배터리|up|spark
jjiritjang|간지럼 전깃불|zap|touch
sinhodeung|빨간불 멈춰요|zap|keen
chalkak|눈 감은 사진 찰칵|dizzy|keen
beongaeyang|천둥 털 빗기|zap|touch
ujuham|별사탕 백 개|multi|yum
orora|밤하늘 오로라 커튼|sleep|pure
morae|천천히 흐르는 시간|zap|regen
kkummeok|나쁜 꿈 냠냠|drain|yum
rudolkong|반짝 코 돌진|dizzy|swift
santaguri|선물 자루 휘두르기|crit|cheer
nunmungi|데굴데굴 눈덩이|ice|tough
trikong|반짝반짝 장식 비|multi|regen
jinjeokung|바삭 쿠키 박치기|heal|yum
banjjakseum|알전구 번쩍|zap|thorn
seonmulkong|깜짝 상자 열기|dizzy|lucky
ttallangi|축복의 종소리|heal|cheer
yangmalnyang|포근 양말 숨기|wall|cute
jipangkaen|달콤 갈고리|down|yum
nunsongyeou|눈송이 소용돌이|ice|swift
poinryong|붉은 꽃잎 폭풍|drain|touch
seongyarok|고요한 밤의 별빛|pierce|pure
haedodi|첫 햇살 짹짹|burn|cheer
samjogo|새해 첫 해돋이|burn|pure
tteokgukong|쫄깃 떡 세례|heal|yum
kkachiseol|반가운 깍깍 바람|multi|swift
yeonnari|번쩍 연줄 감기|zap|lucky
bokjumi|복 많이 받으세요|heal|lucky
bulbul|열정 대장 불꽃|burn|rage
coini|스타더스트 폭탄|multi|lucky
doldol|별 광산 곡괭이|pierce|shell
gamdol|콤보 버튼 연타|multi|keen
jjirit|번개보다 빠르게|quick|swift
banjjak|소원 비는 별빛|heal|pure
malang|말랑 왕 몸통 박치기|drain|regen
hexa|여섯 방패 가디언|wall|shell
`.trim().split('\n').forEach((l) => { const [id, n, e, t] = l.split('|'); SK[id] = { n, e, t }; });
/* 속성 기술은 세 가지 중 하나: [이름, 위력, 효과, 확률] */
const MV = {
  fire: [['불꽃 던지기', 46], ['불똥 뿌리기', 36, 'burn', .45], ['불꽃 돌진', 40, 'quick', 1]],
  water: [['물대포', 46], ['얼음 숨결', 34, 'ice', .28], ['거품 폭탄', 38, 'down', .5]],
  grass: [['잎날 바람', 46], ['씨앗 뿌리기', 33, 'seed', .6], ['덩굴 채찍', 40, 'crit', 1]],
  elec: [['찌릿 볼트', 46], ['정전기 톡톡', 36, 'zap', .45], ['번쩍 돌진', 40, 'quick', 1]],
  star: [['별빛 광선', 46], ['꿈가루', 31, 'sleep', .28], ['빙글빙글 빛', 36, 'dizzy', .45]],
};
const SUP = [{ n: '단단 방어', k: 'guard' }, { n: '기운 모으기', k: 'heal' }, { n: '용기 외치기', k: 'boost' }, { n: '토닥토닥', k: 'cure' }, { n: '크게 숨쉬기', k: 'breath', c: 0 }];
const SOFT = { burn: 1, sleep: 1, zap: 1, ice: 1, seed: 1, dizzy: 1 }, SP2 = { sleep: 56, ice: 66, heal: 64, drain: 70, wall: 70, quick: 74, up: 70, down: 74, multi: 92, crit: 78, pierce: 86 };
const moves = (s) => { const t = SP[s].type, k = SK[s]; let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; const m = MV[t][h % 3]; return [{ n: '재빠른 박치기', p: 32, c: 0, t: '' }, { n: m[0], p: m[1], c: 1, t, e: m[2] || '', q: m[3] || 0 }, { n: k.n, p: SP2[k.e] || 72, c: 3, t, e: k.e, q: 1, sg: 1 }, Object.assign({ c: 1 }, SUP[(h >> 2) % 5])]; };
/* ───── 보주 기술: 등급마다 이름이 달라요. 속성 보주는 같은 속성 친구만 달 수 있어요 ─────
   배틀에서 두 턴이 지나면 쓸 수 있고, 쓰고 나면 세 턴을 다시 모아요. [이름, 효과, 두 번째 효과] */
const ORBSK = {
  fire: [['불씨 톡톡', 'burn'], ['모닥불 춤', 'up'], ['불꽃 회오리', 'burn'], ['용암 분수', 'pierce'], ['불꽃놀이', 'multi', 'burn']],
  water: [['물방울 퐁퐁', 'down'], ['소나기 커튼', 'heal'], ['얼음 종소리', 'ice'], ['파도타기', 'dizzy'], ['바다의 노래', 'heal', 'sleep']],
  grass: [['새싹 콕콕', 'seed'], ['꽃잎 바람', 'drain'], ['덩굴 그네', 'down'], ['숲의 숨결', 'heal'], ['꽃 축제', 'drain', 'seed']],
  elec: [['정전기 찌릿', 'zap'], ['번개 달리기', 'quick'], ['찌릿 그물', 'zap'], ['천둥 북소리', 'crit'], ['번개 콘서트', 'multi', 'zap']],
  star: [['별가루 솔솔', 'dizzy'], ['유성 한 조각', 'crit'], ['달빛 자장가', 'sleep'], ['은하수 폭포', 'down'], ['별빛 광선', 'pierce', 'dizzy']],
  atk: [['으쌰 기합'], ['힘껏 응원'], ['용기의 북'], ['사자의 외침'], ['영웅의 함성']],
  def: [['조약돌 방패'], ['나무 방패'], ['강철 방패'], ['수정 방패'], ['별빛 성벽']],
  hp: [['따뜻한 손길'], ['꿀차 한 잔'], ['회복의 샘'], ['생명의 꽃'], ['기적의 숨결']],
  spd: [['산들바람', 'quick'], ['종이비행기', 'quick'], ['회오리 춤', 'quick'], ['제비 날갯짓', 'quick'], ['폭풍 질주', 'quick']],
};
const OP = [48, 60, 74, 90, 108], OPS = [40, 48, 58, 70, 84], OQ = [.6, .7, .8, 1, 1], ORBCD = 3;
const orbFit = (s, k) => !TYPES.includes(k) || SP[s].type === k;
const orbMove = (o) => { const a = o && ORBSK[o.k] && ORBSK[o.k][o.r]; if (!a) return null; const ty = TYPES.includes(o.k), m = { n: a[0], c: 0, t: ty ? o.k : '', o: { k: o.k, r: o.r } }; return ty || o.k === 'spd' ? Object.assign(m, { p: (ty ? OP : OPS)[o.r], e: a[1], q: ty ? OQ[o.r] : 1, e2: a[2] || '' }) : Object.assign(m, { k: 'o' + o.k }); };
const orbSay = (o) => { const m = orbMove(o); return !m ? '' : m.p ? '위력 ' + m.p + ' · ' + (m.q < 1 && SOFT[m.e] ? '가끔 ' : '') + SFX[m.e] + (m.e2 ? ' · ' + SFX[m.e2] : '') : m.k === 'ohp' ? '체력 ' + (24 + 6 * o.r) + '% 회복 · 나쁜 상태 없애기' : m.k === 'odef' ? '피해를 크게 막고 체력 ' + (6 + 3 * o.r) + '% 회복' : '공격 크게 ↑ · 기운 +' + (o.r > 2 ? 2 : 1); };
/* ───── 전설의 동굴: 지역마다 하나. 방 다섯을 지나 끝까지 가면 전설이 깨어나요 ───── */
const CAVES = {}; TYPES.forEach((t, k) => { CAVES[t] = Object.assign(pol(k, 212, -.16), { t, X: 8000 + k * 600, m: k % 2 ? -1 : 1 }); });
/* 방 가운데 [x, z, 반지름]. 방 사이에는 미로가 있어요 */
const croom = (t) => { const c = CAVES[t]; return [[0, 0, 12], [7, -98, 13], [-7, -210, 13], [0, -340, 17], [0, -389, 19]].map(([x, z, r]) => [c.X + x * c.m, z, r]); };
/* 미로: 날마다 모양이 바뀌어요. 서버와 화면이 같은 씨앗(sd)으로 똑같이 만들어요.
   M[k] = { c: 칸 가운데들, E: 이어진 칸, a: 들어가는 칸, b: 나가는 칸, path: 정답 길, dead: 막다른 칸 }, S = 길 [x1, z1, x2, z2, 반폭], gems = 빛돌 자리 */
const MZW = 3.4, mzMemo = {};
function cmaze(t, sd) {
  const key = t + sd; if (mzMemo[key]) return mzMemo[key]; let q = ((sd * 7919 + TYPES.indexOf(t) * 104729 + 13) % 2147483646) + 1; const rn = () => { q = q * 16807 % 2147483647; return q / 2147483647; };
  const C = CAVES[t], R = croom(t), S = [], M = [[5, 4, -27, 2, 3], [5, 5, -125, 3, 1], [5, 6, -237, 1, 2]].map(([w, h, z0, a0, b0], k) => {
    const P = 14, n = w * h, c = Array.from({ length: n }, (_, i) => [C.X + ((i % w) - (w - 1) / 2) * P * C.m, z0 - Math.floor(i / w) * P]), a = a0, b = (h - 1) * w + b0; let best = null;
    for (let tr = 0; tr < 40; tr++) { const E = [], seen = [a], st = [a], N = c.map(() => []); while (st.length) { const i = st[st.length - 1], x = i % w, y = Math.floor(i / w), o = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([X, Y]) => X >= 0 && Y >= 0 && X < w && Y < h && !seen.includes(Y * w + X)); if (!o.length) { st.pop(); continue; } const [X, Y] = o[Math.floor(rn() * o.length)], j = Y * w + X; E.push([i, j]); N[i].push(j); N[j].push(i); seen.push(j); st.push(j); }
      const from = { [a]: -1 }, L = [a]; for (const i of L) for (const j of N[i]) if (from[j] === undefined) { from[j] = i; L.push(j); } const path = []; for (let i = b; i >= 0; i = from[i]) path.unshift(i); const dead = c.map((_, i) => i).filter((i) => N[i].length === 1 && i !== a && i !== b), sc = Math.min(path.length, n * .7) + Math.min(4, dead.length) * 1.5; if (!best || sc > best.sc) best = { sc, E, N, path, dead }; }
    for (const [i, j] of best.E) S.push([...c[i], ...c[j], MZW]); S.push([R[k][0], R[k][1], ...c[a], MZW], [...c[b], R[k + 1][0], R[k + 1][1], MZW]); return { w, h, c, a, b, E: best.E, N: best.N, path: best.path, dead: best.dead }; });
  S.push([R[3][0], R[3][1], R[4][0], R[4][1], 3.7]);
  const m0 = M[0], far = { [m0.a]: 0 }, FL = [m0.a]; for (const i of FL) for (const j of m0.N[i]) if (far[j] === undefined) { far[j] = far[i] + 1; FL.push(j); } /* 빛돌은 가장 깊은 막다른 곳에 */
  const free = m0.c.map((_, i) => i).filter((i) => i !== m0.a && i !== m0.b && !m0.dead.includes(i)), gems = m0.dead.slice().sort((x, y) => far[y] - far[x]).concat(free.sort(() => rn() - .5)).slice(0, 3).map((i) => m0.c[i]);
  /* 떠도는 그림자: 미로 길을 오가요. 닿으면 미로 입구로 돌아가요 */
  const ghosts = []; M.forEach((m, k) => { for (let g = 0; g < [2, 3, 5][k]; g++) { const w = [m.path[2 + Math.floor(rn() * Math.max(1, m.path.length - 3))]]; let last = -1; while (w.length < 5 + k) { const i = w[w.length - 1], o = m.N[i].filter((j) => j !== last && j !== m.a); if (!o.length) break; last = i; w.push(o[Math.floor(rn() * o.length)]); } if (w.length > 1) ghosts.push({ k, p: w.map((i) => m.c[i]), v: 3 + k * .5, o: rn() * 60 }); } });
  return mzMemo[key] = { M, S, gems, ghosts };
}
/* 그림자가 지금 있는 곳 (모두에게 같은 시각) */
const ghostAt = (g, ms) => { let L = 0; const p = g.p; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); let d = (ms / 1000 * g.v + g.o) % (L * 2); if (d > L) d = L * 2 - d; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= l) return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * d / l, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * d / l]; d -= l; } return p[p.length - 1]; };
const CGUARD = { fire: 'sutkong', water: 'mulbeomi', grass: 'bawigom', elec: 'robokong', star: 'yuryeong' };
const mythsOf = (t) => Object.keys(SP).filter((s) => SP[s].type === t && SP[s].rar === 5);
const MYTH = { hp: 6, co: .35, dmg: .36, time: 420000, links: 5, rate: .2 }; // 신화 레이드: 체력 배수, 친구 한 명마다 늘어나는 체력, 한 번 맞을 때 피해, 시간, 이긴 뒤 링크 기회와 확률
const LEGD = { hp: 9, co: .5, dmg: .35, time: 420000 }; // 전설 레이드: 혼자는 어렵고, 친구와 함께면 할 만해요
const mythAt = (t) => ({ x: CAVES[t].X + 250, z: 0 }); // 신화와 싸우는 별의 무대
/* 신화의 능력 */
const MYW = { fire: '불꽃', water: '파도', grass: '숲', elec: '번개', star: '별빛' };
const MYV = { slam: '내려치기', beam: '꿰뚫는 빛줄기', rain: '소나기', rush: '돌진', fan: '부채 바람', waves: '세 겹 해일', ring: '고리', cross: '열십자 베기', chase: '끈질긴 추적', wall: '성벽', spiral: '소용돌이', meteor: '유성', check: '바둑판', clones: '세 분신', sweep: '휩쓸기', dark: '어둠의 장막', shield: '보호막' };
/* 신화는 13가지, 전설은 8가지 */
const mythMv = (s) => { const ks = Object.keys(MYV).slice(1), R = SP[s].rar, i = Object.keys(SP).filter((x) => SP[x].rar === R).indexOf(s); return ['slam', ...Array.from({ length: R === 5 ? 11 : 6 }, (_, j) => ks[(i * 5 + j * 3) % 16])].map((k) => ({ k, n: MYW[SP[s].type] + ' ' + MYV[k] })).concat({ k: 'ult', n: SK[s].n }); };
const VER = 28; // go/index.html 의 gocore.js?v= 숫자와 같아야 해요. 서버가 더 새것이면 화면이 스스로 새로고침해요
const CAVEN = 10; // 동굴에 함께 들어갈 수 있는 사람 수
const legendsOf = (t) => Object.keys(SP).filter((s) => SP[s].type === t && SP[s].rar === 4 && !SP[s].xm);
/* ───── 우리 집 ───── */
const HOME = { X: 7000, r: 21, h: 1.6, pond: { x: 13, z: 7, r: 5 } }, FURN = { flower: ['꽃밭', 15], bush: ['동글 덤불', 12], tree: ['사과나무', 30], sakura: ['벚나무', 45], bench: ['나무 벤치', 25], lamp: ['별빛 가로등', 40], mat: ['소풍 돗자리', 30], fire: ['모닥불', 50], tent: ['별 텐트', 90], pond: ['작은 연못', 110], swing: ['그네', 120], slide: ['무지개 미끄럼틀', 160], fount: ['별 분수', 260], statue: ['큰별 동상', 400], /* 뒤의 1은 집 안에 놓는 물건 */ plant: ['초록 화분', 15, 1], bear: ['곰 인형', 35, 1], bean: ['말랑 방석', 25, 1], stand: ['포근한 등', 30, 1], rug: ['별 깔개', 40, 1], aqua: ['꼬마 어항', 80, 1], piano: ['작은 피아노', 150, 1], /* 뒤의 숫자는 눈꽃 사탕 값: 산타에게서만 살 수 있어요 */ xtree: ['크리스마스트리', 0, 0, 8], xman: ['마당 눈사람', 0, 0, 5], xgift: ['선물 산더미', 0, 0, 6], xfire: ['양말 벽난로', 0, 1, 10], /* 맨 뒤 1은 떡국 할머니네 물건 */ nlamp: ['청사초롱', 0, 0, 5, 1], nsot: ['떡국 가마솥', 0, 0, 8, 1], nkite: ['방패연 깃대', 0, 0, 6, 1], nscr: ['해돋이 병풍', 0, 1, 10, 1] }, SKIN = 20;
const FOOD = { berry: ['별딸기', 3, 1, 4], cake: ['무지개 케이크', 15, 5, 12] };
const heartOf = (p) => Math.floor((p.f || 0) / 20); // 친밀도 0~5 하트
/* 라이벌 하루는 나와 같이 자라요 */
/* 대장과 단장은 내 힘에 조금 맞춰 줘요 (정해진 레벨에서 너무 멀어지지는 않아요) */
const npcLv = (n, top) => (n.lead === undefined && !n.boss && !n.top ? n.lv : Math.min(LV, Math.max(n.lv, Math.min(n.lv + 5, top - 4))));
/* 대장은 뒤로 갈수록 세져요: [체력, 공격]. 팀과 마을 규칙이 달라서, 같은 레벨로 싸워 본 승률이 점점 낮아지게 맞췄어요 */
const TOUGH = [[1.05, 1.46], [1.1, 1.37], [1.1, 2.19], [1.15, 1.56], [1.15, 1.05], [1.2, 1.1], [1.2, 1.12], [1.25, 1.36], [1.25, 1.69], [1.3, .69], [1.3, 1.17], [1.35, .76]], tough = (n) => (n.lead !== undefined ? TOUGH[n.lead] : n.boss ? TOUGH[10] : n.top ? TOUGH[11] : n.gang !== undefined ? [1.1, 1.2] : null);
const rivalAt = (ch, top) => ({ lv: Math.max(4, ch < 1 ? top - 1 : top + 1), team: ['dalto', 'hwagalgi', 'gangcheol', 'haemarin'].slice(0, ch < 1 ? 1 : ch < 4 ? 2 : ch < 8 ? 3 : 4) });
const ARCH = [[100, 13, 11, 11], [88, 15, 9, 14], [116, 11, 13, 8], [95, 14, 10, 13]];
/* 레이드 자리: 문 앞쪽 바닥 (x 옆, z 앞), 보스는 z=b */
const AR = { x: 10, z0: 6.6, z1: 15, b: 3.4 };
function inAtk(o, x, z) { if (o.sf) return !o.sh.some((s) => Math.hypot(x - s.x, z - s.z) < s.r + .3); return o.k === 'wave' || o.sh.some((s) => { const c = s.r && Math.hypot(x - s.x, z - s.z); if (s.r) return c < s.r + .25 && (!s.ri || c > s.ri - .25); const a = x - s.x, b = z - s.z, d = a * s.dx + b * s.dz; return d > 0 && d < s.l && Math.abs(a * s.dz - b * s.dx) < s.w + .25; }); }
function stats(p, orb) {
  const d = SP[p.s]; let h = 0; for (const c of p.s) h += c.charCodeAt(0);
  const b = ARCH[h % 4], k = [.94, .99, 1.05, 1.12, 1.2, 1.3][d.rar] * (1 + .045 * (p.lv - 1)) * [1, 1.12, 1.26][stageOf(p.s, p.lv)] * (d.evo ? 1 : 1.08), z = Math.sqrt(p.sz || 1), o = (t) => (orb && orb.k === t ? 1 + ORBV[orb.r] / 100 : 1);
  return { hp: Math.round(b[0] * k * z * o('hp')), atk: b[1] * k * o('atk'), def: b[2] * k * z * o('def'), spd: b[3] * k / z * o('spd') };
}
/* ───── 이야기 임무 (대사는 go/story.js) ───── */
const STORY = [
  { m: [['rival', 1], ['catch', 2], ['stop', 1]], by: 6, coins: 20, orb: 0 },
  { m: [['go', 1], ['meet', 1], ['fire', 3], ['win', 2], ['stop', 2], ['lead', 1]], by: 0, v: 0, g: 'haenimi', zone: 'fire', coins: 30, orb: 0 },
  { m: [['go', 1], ['meet', 1], ['water', 3], ['win', 3], ['lead', 1]], by: 1, v: 1, g: 'soragong', zone: 'water', coins: 40, orb: 1 },
  { m: [['go', 1], ['meet', 1], ['grass', 4], ['win', 3], ['nice', 3], ['lead', 1]], by: 2, v: 2, g: 'nabirang', zone: 'grass', coins: 50, orb: 1 },
  { m: [['go', 1], ['meet', 1], ['elec', 4], ['win', 4], ['stop', 3], ['lead', 1]], by: 3, v: 3, g: 'wiseongi', zone: 'elec', coins: 60, orb: 2 },
  { m: [['go', 1], ['meet', 1], ['star', 4], ['win', 4], ['raid', 1], ['lead', 1]], by: 4, v: 4, g: 'yunibyeol', zone: 'star', coins: 70, orb: 2 },
  { m: [['meet', 1], ['catch', 8], ['nice', 5]], by: 5, g: 'kkamanghol', zone: 'star', coins: 200, orb: 3, arms: 'comet' },
  { m: [['rival', 1], ['cfire', 1]], by: 6, zone: 'fire', coins: 90, orb: 2 },
  { m: [['meet', 1], ['cwater', 1], ['heart', 5]], by: 1, zone: 'water', coins: 100, orb: 2 },
  { m: [['meet', 1], ['cgrass', 1], ['feed', 3]], by: 2, zone: 'grass', coins: 110, orb: 2 },
  { m: [['meet', 1], ['celec', 1], ['win', 5]], by: 3, zone: 'elec', coins: 120, orb: 3 },
  { m: [['rival', 1], ['cstar', 1]], by: 6, zone: 'star', coins: 130, orb: 3 },
  { m: [['meet', 1], ['legend', 1]], by: 5, g: 'bamgeurim', zone: 'star', coins: 300, orb: 4, arms: 'bigstar' },
  /* 3부: 먼 마을과 반짝단 */
  { m: [['go', 1], ['meet', 1], ['gang', 1], ['win', 3], ['lead', 1]], by: 7, v: 5, zone: 'fire', coins: 150, orb: 2 },
  { m: [['go', 1], ['meet', 1], ['gang', 1], ['win', 3], ['lead', 1]], by: 8, v: 6, zone: 'water', coins: 160, orb: 2 },
  { m: [['go', 1], ['meet', 1], ['gang', 1], ['win', 4], ['lead', 1]], by: 9, v: 7, zone: 'grass', coins: 170, orb: 3 },
  { m: [['go', 1], ['meet', 1], ['gang', 1], ['win', 4], ['lead', 1]], by: 10, v: 8, zone: 'elec', coins: 180, orb: 3 },
  { m: [['go', 1], ['meet', 1], ['gang', 1], ['win', 5], ['lead', 1]], by: 11, v: 9, zone: 'star', coins: 190, orb: 3 },
  { m: [['badge', 10], ['go', 1], ['boss', 1]], by: 27, v: 10, zone: 'star', coins: 250, orb: 3 },
  { m: [['meet', 1], ['top', 1]], by: 28, v: 10, zone: 'star', coins: 500, orb: 4 },
];
const SEAK = ['haerong', 'penggeuri', 'sudallae', 'meokmul', 'ppangbok'], WEIGHT = [100, 42, 14, 3.6, 0, 0], RATE = [.44, .33, .21, .12, .06, .04];
const SLOT = 10 * 60000;

/* ═════ 진행 (서버와 미리보기에서만 켜요) ═════
   env: wallet(u), save(u,w), now(), rid(), bad(msg,code), main(w,id), luck, spawnMs, daily */
function create(env) {
  const now = env.now || Date.now, rnd = env.rnd || Math.random, bad = env.bad, pick = (a) => a[Math.floor(rnd() * a.length)], int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const live = new Map(), battles = new Map(), rooms = new Map(), codes = new Map(); let queue = null;
  const day = () => Math.floor((now() + 9 * 36e5) / 864e5), xmasOn = () => (env.xmas === undefined ? xmDate(now()) : !!env.xmas), nyOn = () => (env.ny === undefined ? nyDate(now()) : !!env.ny);
  const rid = () => env.rid();
  function sweep() { const t = now(); for (const [k, v] of live) if (t - v.t > 30 * 60000) live.delete(k); for (const m of [battles, rooms]) for (const [k, v] of m) if (t - v.t > 10 * 60000) m.delete(k); for (const [k, v] of codes) if (v.kind === 'cave' ? !rooms.has(v.ref) : t - v.t > 10 * 60000) codes.delete(k); }
  if (typeof setInterval === 'function') { const h = setInterval(sweep, 60000); if (h && h.unref) h.unref(); }
  const L = (u) => { let l = live.get(u); if (!l) { l = { list: [], last: 0, x: 0, z: 0, ry: 0, m: '', inbox: [], t: 0 }; live.set(u, l); } l.t = now(); return l; };
  const mk = (s, lv, x) => Object.assign({ i: rid(), s, lv: lv = Math.min(LV, lv), xp: 0, e: stageOf(s, lv), f: 0, sz: Math.round((.72 + .3 * rnd() + .33 * rnd()) * 100) / 100, sh: 0 }, x || {});
  function G(u) { // 지갑 안의 게임 기록
    const w = env.wallet(u); let g = w.go;
    if (!g || g.v !== 3) {
      const o = g || {}; g = w.go = { v: 3, pets: [], team: [], main: '', dex: o.dex || {}, arms: ['dawn'], arm: 'dawn', orbs: [], en: 20, enT: now(), txp: 0, stops: {}, st: o.st || { ch: 0, on: false, c: {}, g: false }, n: o.n || 0, secret: 0, npc: {}, raid: {}, win: 0, look: { hair: 0, fit: 0 } };
      Object.keys(g.dex).forEach((s) => { if (SP[s]) g.pets.push(mk(s, Math.max(3, Math.min(20, g.dex[s][1] || 3)), { sh: g.dex[s][2] ? 1 : 0 })); });
    }
    const has = g.pets.some((p) => p.s === w.mascot);
    if (w.mascot && SP[w.mascot] && !has && (SP[w.mascot].rep ? !g.pets.some((p) => SP[p.s].rep) : !g.pets.length)) { const p = mk(w.mascot, 5, { sz: 1, own: 1 }); g.pets.unshift(p); g.team = [p.i].concat(g.team).slice(0, 3); g.main = p.i; }
    g.pets.forEach((p) => { if (p.e === undefined) { const e = SP[p.s].evo; p.e = e === 2 ? (p.lv >= 32 ? 2 : p.lv >= 15 ? 1 : 0) : e === 1 && p.lv >= 20 ? 1 : 0; } if (p.f === undefined) p.f = 0; if (p.lv > LV) p.lv = LV; if (p.lv >= LV) p.xp = 0; });
    g.fun = g.fun || { d: 0, t: { fish: 0, dig: 0, shoot: 0, best: 0 }, sn: 0, sd: 0 }; if (g.fun.d !== day()) Object.assign(g.fun, { d: day(), c: {}, got: [], dug: [], isl: [], fish: 0, shoot: 0, race: 0 });
    g.buf = g.buf || {}; g.co = g.co || {}; g.bg = g.bg || {}; g.tv = g.tv || {}; g.sk = g.sk || {}; g.med = g.med || {}; g.csd = g.csd || {}; { const q = g.ny = g.ny || { c: 0, hat: 0, days: 0, gd: 0, d: 0, got: [], sun: 0, wd: 0, yn: 0, win: 0, y: null }; if (q.d !== day()) { q.d = day(); q.got = []; q.yn = 0; } } { const q = g.xm = g.xm || { c: 0, hat: 0, days: 0, gd: 0, d: 0, got: [], bell: 0 }; if (q.d !== day()) { q.d = day(); q.got = []; } } if (g.cs && g.cs.d !== day()) g.cs = null;
    g.hid = g.hid || { f: {}, sq: 0, open: 0, c: {}, d: 0, got: {} }; if (g.hid.d !== day()) { g.hid.d = day(); g.hid.got = {}; } g.cv = g.cv || {}; g.cvd = g.cvd || {}; g.myd = g.myd || {}; g.co = { fire: 1, water: 1, grass: 1, elec: 1, star: 1 }; /* 동굴은 처음부터 모두 열려 있어요 */ g.home = g.home || { it: [], own: { mat: 1, flower: 2, fire: 1 }, d: 0, pat: {} };
    /* 레벨 다시 맞추기 (한 번만): 레벨이 높은 케스몬은 25쯤(20~30, 저마다 달라요)이 돼요. 예전 레벨은 lvbak에 남겨요 */
    if (!g.lz) { g.lz = 1; if (g.st.ch > 0 || g.n) w.lifted = 1; const hi = g.pets.filter((p) => SP[p.s] && SP[p.s].rar < 5).map((p) => [p, int(RLV - 5, RLV + 5)]).filter((x) => x[0].lv > x[1]); if (hi.length) { g.lvbak = Object.fromEntries(hi.map(([p]) => [p.i, p.lv])); hi.forEach(([p, n]) => { p.lv = n; p.xp = 0; p.e = Math.min(p.e || 0, stageOf(p.s, n)); }); g.lgone = hi.length; } }
    /* 신화가 새 규칙(친구와 함께 레이드)으로 바뀌면서, 예전에 데려온 신화는 모두 동굴로 돌아갔어요. 되돌릴 수 있게 mybak에 남겨요 */
    if (!g.mz) { g.mz = 1; const my = g.pets.filter((p) => SP[p.s] && SP[p.s].rar === 5); if (my.length) { g.mybak = my; g.mgone = my.length; g.pets = g.pets.filter((p) => !my.includes(p)); g.orbs.forEach((o) => { if (my.some((p) => p.i === o.on)) o.on = ''; }); if (!g.pets.length) g.pets.push(mk(SP[w.mascot] && SP[w.mascot].rar !== 5 ? w.mascot : 'bulbul', 5, { sz: 1 })); } Object.keys(g.dex).forEach((k) => { if (SP[k] && SP[k].rar === 5) delete g.dex[k]; }); g.myd = {}; }
    g.team = g.team.filter((i) => g.pets.some((p) => p.i === i)); if (!g.team.length && g.pets.length) g.team = g.pets.slice(0, 3).map((p) => p.i);
    if (!g.pets.some((p) => p.i === g.main)) g.main = g.team[0] || '';
    if (g.mgone && SP[w.mascot] && SP[w.mascot].rar === 5 && !g.pets.some((p) => p.s === w.mascot)) { const p = g.pets.find((x) => x.i === g.main); if (p) env.main(w, p.s); }
    const cap = ARMS[g.arm].en; if (g.en < cap) { const n = Math.floor((now() - g.enT) / 60000); if (n > 0) { g.en = Math.min(cap, g.en + n); g.enT += n * 60000; } } else g.enT = now();
    return g;
  }
  const lvOf = (g) => { let l = 1, x = g.txp || 0; while (l < LV && x >= tlNeed(l)) { x -= tlNeed(l); l++; } return [l, x, tlNeed(l)]; };
  /* 빛씨와 도착은 따로 적어 둔 기록으로 세요 (미리 해 두어도 돼요) */
  const mval = (g, d, k) => (k === 'lead' ? (g.bg[d.v] ? 1 : 0) : k === 'badge' ? Object.keys(g.bg).length : k === 'go' ? (g.tv[d.v] ? 1 : 0) : g.st.c[k] || 0);
  const wallOpen = (g, v) => !!(g.tv[v] || g.bg[v] || (v === 10 ? Object.keys(g.bg).length >= 10 : (g.sk[v] || []).length >= needS(v)));
  const topLv = (g) => Math.max(...g.team.map((i) => g.pets.find((p) => p.i === i).lv));
  /* 아직 겨룰 수 없는 까닭 */
  function npcWhy(g, i) { const n = NPCS[i], d = STORY[g.st.ch], far = [0, 1, 2, 3, 4].filter((v) => !g.bg[v]).length;
    if (n.lead !== undefined) { if (n.lead > 4 && far) return '가까운 다섯 마을의 빛씨를 먼저 모아 오렴! (' + far + '개 남았어요)'; }
    if (n.gang !== undefined && !(d && g.st.on && d.v === n.gang && !g.st.c.gang)) return '반짝단은 벌써 달아났어요'; if (n.boss && !(g.st.ch > 18 || g.st.ch === 18 && g.st.on)) return '아직 만날 수 없어요'; if (n.top && !(g.st.ch > 19 || g.st.ch === 19 && g.st.on)) return '아직 만날 수 없어요'; return ''; }
  const orbOn = (g, p) => g.orbs.find((o) => o.on === p.i);
  function storyPub(g) {
    const st = g.st, d = STORY[st.ch]; if (!d) return { ch: st.ch, total: STORY.length, end: true };
    const done = st.on && d.m.every(([k, n]) => mval(g, d, k) >= n);
    return { ch: st.ch, total: STORY.length, on: st.on, m: d.m.map(([k, n]) => [k, n, st.on ? Math.min(n, mval(g, d, k)) : 0]), zone: d.zone || '', by: d.by, v: d.v === undefined ? -1 : d.v, guard: done && !!d.g && !st.g, claim: done && (!d.g || st.g), coins: d.coins };
  }
  const count = (g, ...keys) => { for (const [k, n] of today3(g.fun.d)) if (keys.includes(k)) g.fun.c[k] = Math.min(n, (g.fun.c[k] || 0) + 1); const st = g.st, d = STORY[st.ch]; if (d && st.on) for (const [k, n] of d.m) if (keys.includes(k)) st.c[k] = Math.min(n, (st.c[k] || 0) + 1); };
  function me(u) {
    const w = env.wallet(u), g = G(u), l = lvOf(g), t = now(), stops = {}; for (const k of Object.keys(g.stops)) if (g.stops[k] > t) stops[k] = g.stops[k] - t; else delete g.stops[k];
    return { uid: u, ny: { on: nyOn() ? 1 : 0, gift: g.ny.gd === day() ? 1 : 0, wish: g.ny.wd === day() ? 1 : 0, pos: nyOn() ? nyKites(day()) : [], c: g.ny.c, hat: g.ny.hat, days: g.ny.days, got: g.ny.got, sun: g.ny.sun, yn: g.ny.yn, win: g.ny.win, y: g.ny.y }, xm: Object.assign({ on: xmasOn() ? 1 : 0, gift: g.xm.gd === day() ? 1 : 0, pos: xmasOn() ? xgifts(day()) : [] }, { c: g.xm.c, hat: g.xm.hat, days: g.xm.days, got: g.xm.got, bell: g.xm.bell }), name: w.name || u, coins: w.coins || 0, mascot: w.mascot || '', bond: w.bond || 0, tl: l[0], txp: l[1], tneed: l[2], pets: g.pets, team: g.team, main: g.main, dex: g.dex, arms: g.arms, arm: g.arm, orbs: g.orbs, en: g.en, stops, title: g.title || '', fun: { m: today3(g.fun.d).map((m, n) => [m[2], m[1], g.fun.c[m[0]] || 0, g.fun.got.includes(n) ? 1 : 0, m[0]]), dug: g.fun.dug, dig: digs(g.fun.d), t: g.fun.t, sn: g.fun.sn, stamp: g.fun.sd === day() ? 1 : 0, shoot: g.fun.shoot, isl: g.fun.isl || [] }, buf: Object.fromEntries(Object.entries(g.buf).filter((b) => b[1] > t).map((b) => [b[0], b[1] - t])), story: storyPub(g), bg: Object.keys(g.bg).map(Number), tv: Object.keys(g.tv).map(Number), sk: g.sk, wl: TOWNS.map((_, v) => (wallOpen(g, v) ? 1 : 0)), top: g.top || 0, med: g.med, cs: g.cs ? { v: g.cs.v, k: g.cs.k, m: g.cs.m, ok: g.cs.ok || 0 } : null, csn: g.csn || 0, em: TOWNS.map((_, v) => v).filter((v) => caseOf(day(), v) >= 0 && g.csd[v] !== day()), secret: g.secret, hid: { f: Object.keys(g.hid.f), sq: g.hid.sq, open: g.hid.open, got: g.hid.got, ch: Object.keys(g.hid.c).filter((k) => g.hid.c[k] === day()) }, npc: Object.keys(g.npc).filter((k) => g.npc[k] === day()), win: g.win, look: g.look, cv: g.cv, cvo: TYPES.map((x) => (g.co[x] ? 2 : caveReady(g, x) ? 1 : 0)), mgone: g.mgone || 0, lgone: g.lgone || 0, cdy: g.cdy && g.cdy.d === day() ? g.cdy.n : 0, myd: Object.keys(g.myd).filter((k) => g.myd[k] === day()), cvd: Object.keys(g.cvd).filter((k) => g.cvd[k] === day()), hurt: Object.fromEntries(g.pets.map((p) => [p.i, Math.round(hurtOf(p) * 100)]).filter((x) => x[1] > 0)), home: { in: homeIn(g), it: g.home.it, own: g.home.own, gift: g.home.gift !== day(), pat: g.home.d === day() ? g.home.pat : {}, sk: g.home.sk || [0, 0, 0], nap: g.home.nap === day() ? 1 : 0 } };
  }
  const dex = (g, p) => { const d = g.dex[p.s] || [0, 1, 0]; g.dex[p.s] = [d[0] + 1, Math.max(d[1], p.lv), d[2] || p.sh ? 1 : 0]; return !d[0]; };
  function own(u, i) { const p = G(u).pets.find((q) => q.i === i); if (!p) throw bad('그 친구를 찾지 못했어요', 404); return p; }
  function giveOrb(g, r, k) { const o = { i: rid(), k: k || pick(OKEYS), r: Math.max(0, Math.min(4, r)), on: '' }; if (g.orbs.length >= 120) { const j = g.orbs.findIndex((x) => !x.on && x.r <= o.r); if (j >= 0) g.orbs.splice(j, 1); } g.orbs.push(o); return o; }
  function gainPet(g, p, x, ev) { const o = orbOn(g, p); if (o && o.k === 'xp') x *= 1 + ORBV[o.r] / 50; if (p.lv >= LV) { p.xp = 0; return; } if (g.buf.star2 > now()) x *= 2; p.xp += Math.round(x); const a = p.lv; while (p.lv < LV && p.xp >= petNeed(p.lv)) { p.xp -= petNeed(p.lv); p.lv++; } if (p.lv >= LV) p.xp = 0; if (p.lv > a) ev.push({ up: p.i, s: p.s, lv: p.lv }); }
  function gainTr(g, x, ev) { const a = lvOf(g)[0]; g.txp += Math.round(x); const b = lvOf(g)[0]; if (b > a) ev.push({ tl: b }); }
  /* 집에 데려올 작은 친구 (두 명까지). 고르지 않았으면 작은 친구 가운데 친한 순서 */
  const homeOk = (p) => hOf(p) < HOME.h, homeIn = (g) => { const L = Array.isArray(g.home.in) ? g.home.in.filter((i) => g.pets.some((p) => p.i === i && homeOk(p))) : g.pets.filter((p) => p.i !== g.main && homeOk(p)).sort((a, b) => (b.f || 0) - (a.f || 0)).slice(0, 2).map((p) => p.i); return L.slice(0, 2); };
  const freeze = (u) => { const b = L(u).b && battles.get(L(u).b); if (b && !b.over) throw bad('배틀 중에는 할 수 없어요', 409); };

  /* ── 전설의 동굴 ── */
  /* 예전에는 바위가 동굴을 막았어요. 지금은 처음부터 열려 있고, smash 는 옛날 화면을 위해 남겨 둬요 */
  const caveReady = () => true;
  const song = () => [0, 1, 2, 3, 4, 5, 6, 7].map(() => int(0, 3));
  /* 신화: 동굴 안 아무 데나 숨어 있어요. 흔적 셋을 차례로 찾으면 네 번째 자리에서 만나요 (동굴마다 하루에 한 마리) */
  const MTN = 3;
  function mythNew(g, t, sd) { const M = mythsOf(t), m = M.filter((s) => !g.dex[s]), Z = cmaze(t, sd).M, R = croom(t), k = int(0, 3), a = rnd() * 6.283, q = R[k][2] * .55; return { s: pick(m.length ? m : M), n: 0, p: [0, 1, 2].sort(() => rnd() - .5).map((i) => Z[i].c[pick(Z[i].dead.length ? Z[i].dead : Z[i].path)].slice()).concat([[Math.round((R[k][0] + Math.cos(a) * q) * 10) / 10, Math.round((R[k][1] + Math.sin(a) * q) * 10) / 10]]) }; }
  const mythView = (m, r) => (m && r.st === 4 ? { n: m.n, need: MTN, at: m.p[m.n], s: m.n >= MTN ? m.s : '' } : null);
  /* 이 동굴에서 열린 신화 레이드 */
  const mythRaid = (r, k) => { const x = r[k || 'rd'] && rooms.get(r[k || 'rd']); return x && (x.st === 'lobby' && Object.keys(x.pl).length || x.st === 'fight') ? x : null; };
  const caveRaid = (r) => { const a = mythRaid(r), b = mythRaid(r, 'ld'); return a && b ? (b.st === 'lobby' ? b : a) : a || b; };
  const newRaid = (r, u, s, lv, leg) => { const x = { id: rid(), t: now(), gate: -1, myth: r.c, leg, cv: r.id, boss: { gate: -1, s, tier: leg ? 4 : 5, lv, slot: day() }, st: 'lobby', at: now() + 60000, big: 0, cap: CAVEN, host: u, pl: {}, log: [], n: 0, code: '' }; rooms.set(x.id, x); raidJoin(x, u); r[leg ? 'ld' : 'rd'] = x.id; return { raid: raidView(x, u), cave: caveView(r, u) }; };
  const mythRd = (r, u) => { const x = caveRaid(r); if (x) raidTick(x); return x ? { id: x.id, leg: x.leg, s: x.boss.s, st: x.st, n: Object.keys(x.pl).length, by: (x.pl[x.host] || {}).name || '', at: Math.max(0, x.at - now()), in: x.pl[u] ? 1 : 0 } : null; };
  function legendFor(g, t) { const L0 = legendsOf(t).filter((s) => s !== 'kkamanghol' || g.st.ch > 6), n = L0.filter((s) => !g.dex[s]); return n.length ? n[(day() + (g.cv[t] || 0)) % n.length] : L0[(day() + (g.cv[t] || 0)) % L0.length]; }
  function caveJoin(r, u) { if (!r.pl[u] && Object.keys(r.pl).length >= CAVEN) throw bad('동굴은 ' + CAVEN + '명까지 들어갈 수 있어요', 409); caveLeave(u); const g = G(u); r.pl[u] = { x: CAVES[r.c].X, z: 6, ry: 3.14, m: 0, done: 0, lg: legendFor(g, r.c) }; if (!r.mt) r.mt = mythNew(g, r.c, r.sd); r.t = now(); L(u).cv = r.id; }
  function caveLeave(u) { const l = L(u), r = l.cv && rooms.get(l.cv); if (r && r.pl) { delete r.pl[u]; if (!Object.keys(r.pl).length) rooms.delete(r.id); } l.cv = ''; }
  function caveView(r, u) { return { id: r.id, c: r.c, st: r.st, gems: r.gems, seq: r.st === 1 ? r.seq : null, code: r.code, priv: r.priv, by: r.by || '', done: r.pl[u].done, lg: r.pl[u].lg, sd: r.sd, my: mythView(r.mt, r), mg: G(u).myd[r.c] === day() ? 1 : 0, rd: mythRd(r, u), rest: G(u).cvd[r.c] === day() ? 1 : 0, pl: Object.keys(r.pl).filter((k) => k !== u).map((k) => { const q = r.pl[k], v = L2(k); return { u: k, n: v.name || k, x: q.x, z: q.z, ry: q.ry, look: v.look, arm: v.arm, pet: v.pet, tl: v.tl }; }) }; }
  const L2 = (u) => live.get(u) || {};
  /* ── 배틀 ── */
  function fighter(p, orb) { const s = stats(p, orb), t = SK[p.s].t; return { i: p.i, s: p.s, lv: p.lv, st: stageOf(p.s, p.lv), sz: p.sz, sh: p.sh, hp: s.hp, max: s.hp, atk: s.atk, def: s.def, spd: s.spd * (t === 'swift' ? 1.25 : 1), en: t === 'spark' ? 2 : 1, up: 1, dn: 1, gd: false, tr: t, fr: heartOf(p), fx: null, orb: orb ? { k: orb.k, r: orb.r } : null, oc: 2 }; }
  /* 다침: 배틀이 끝나면 다친 만큼 남아요 (가장 많이 다쳐도 60%). 30분이면 저절로 낫고, 집에서는 바로 치료해요. 사람끼리 배틀·레이드·전설은 모두 건강하게 시작해요 */
  const REST = 30 * 60000, FAIR = { pvp: 1, bot: 1, legend: 1 }, hurtOf = (p) => (p.w ? Math.max(0, p.w - .6 * (now() - p.wt) / REST) : 0), heal = (p) => { delete p.w; delete p.wt; };
  function wound(b) { if (FAIR[b.kind] || b.wd) return; b.wd = 1; b.s.forEach((s) => { if (!s.u) return; const g = G(s.u); s.team.forEach((x) => { const p = g.pets.find((q) => q.i === x.i); if (!p) return; const v = Math.min(.6, 1 - x.hp / x.max); if (v > .03) { p.w = Math.round(v * 100) / 100; p.wt = now(); } else heal(p); }); }); }
  function sideOf(u, n) { const g = G(u), w = env.wallet(u), t = g.team.slice(0, n || ARMS[g.arm].slot); const i = t.indexOf(g.main); if (i > 0) { t.splice(i, 1); t.unshift(g.main); } return { u, name: w.name || u, arm: g.arm, look: g.look, team: t.map((id) => { const p = g.pets.find((q) => q.i === id); return fighter(p, orbOn(g, p)); }), cur: 0, pick: null }; }
  function start(kind, a, b, x) { const bt = Object.assign({ id: rid(), kind, s: [a, b], turn: 1, log: [], n: 0, over: false, win: -1, t: now(), tt: now(), ev: {} }, x || {}); battles.set(bt.id, bt); bt.s.forEach((s) => { if (!s.u) return; L(s.u).b = bt.id; if (!FAIR[kind]) { const g = G(s.u); s.team.forEach((x) => { const p = g.pets.find((q) => q.i === x.i), h = p ? hurtOf(p) : 0; if (h) x.hp = Math.max(1, Math.round(x.max * (1 - h))); }); } }); return bt; }
  const say = (b, o) => { o.n = ++b.n; b.log.push(o); if (b.log.length > 60) b.log.shift(); };
  const cur = (s) => s.team[s.cur], LK = { wild: 1, guard: 1, legend: 1 };
  /* 마을 시합 규칙: 8번 빨리 감기, 9번 달빛 거울 */
  const mvOf = (b, s) => { const L = moves(s); if (b.ru === 8) L.forEach((m) => { if (m.sg) m.c--; }); return L; }, effB = (b, a, d) => { const e = eff(a, d); return b.ru === 9 ? (e > 1 ? .62 : e < 1 ? 1.6 : 1) : e; };
  /* 보주 기술은 9번. 속성이 안 맞으면 쓸 수 없어요 */
  const orbOf = (a) => (a.orb && orbFit(a.s, a.orb.k) ? orbMove(a.orb) : null), mvAt = (b, a, k) => (k === 9 ? orbOf(a) : mvOf(b, a.s)[k]);
  function view(b, u, since) {
    const i = b.s[0].u === u ? 0 : 1, m = b.s[i], f = b.s[1 - i], pub = (x, mine) => ({ i: x.i, s: x.s, lv: x.lv, st: x.st, sz: x.sz, sh: x.sh, hp: x.hp, max: x.max, en: mine ? x.en : undefined, orb: x.orb, tr: x.tr, fx: x.fx ? x.fx.k : '' });
    let need = 'move'; if (b.over) need = ''; else if (m.pick) need = 'wait'; else if (cur(m).hp <= 0) need = 'swap'; else if (cur(f).hp <= 0) need = 'wait';
    return { id: b.id, kind: b.kind, side: i, turn: b.turn, need, ru: b.ru === undefined ? -1 : b.ru, me: { cur: m.cur, arm: m.arm, team: m.team.map((x) => pub(x, true)), moves: mvOf(b, cur(m).s), orb: orbOf(cur(m)) ? Object.assign(orbOf(cur(m)), { cd: cur(m).oc }) : null }, foe: { name: f.name, arm: f.arm, look: f.look, cur: f.cur, team: f.team.map((x, j) => (j === f.cur || x.hp <= 0 || x.seen ? pub(x) : { hidden: 1, hp: 1 })) }, log: b.log.filter((l) => l.n > (since || 0)), over: b.over, win: b.over ? (b.win === i ? 1 : b.win === 2 ? 2 : 0) : null, res: b.ev[u] || null, left: b.kind === 'pvp' && !b.over ? Math.max(0, 45000 - (now() - b.tt)) : 0, link: LK[b.kind] ? 1 : 0 };
  }
  function ai(b, i) { const f = cur(b.s[i]), e = cur(b.s[1 - i]), mv = mvOf(b, f.s); let best = 0, bs = -1; mv.forEach((m, k) => { if (m.c > f.en) return; let v = m.p ? m.p * (m.t ? effB(b, m.t, e.s && SP[e.s].type) : 1) : m.k === 'heal' ? (f.hp < f.max * .4 && !f.hl ? 90 : 0) : m.k === 'guard' ? 18 : m.k === 'cure' ? (f.fx ? 60 : 6) : m.k === 'breath' ? (f.en < 2 ? 24 : 0) : f.up < 1.3 ? 38 : 0; if (m.p && SOFT[m.e] && !e.fx && e.tr !== 'pure') v += 26 * m.q; v *= .6 + rnd() * .8; if (v > bs) { bs = v; best = k; } }); const om = f.oc > 0 ? null : orbOf(f); if (om) { let v = om.p ? om.p * (om.t ? effB(b, om.t, e.s && SP[e.s].type) : 1) * 1.15 : om.k === 'ohp' ? (f.hp < f.max * .5 ? 110 : f.fx ? 50 : 0) : om.k === 'odef' ? (f.hp < f.max * .7 ? 45 : 15) : f.up < 1.4 ? 60 : 0; v *= .6 + rnd() * .8; if (v > bs) best = 9; } return { k: 'move', i: best }; }
  /* 나쁜 상태 걸기: 맑은 마음은 안 걸리고, 이미 걸려 있으면 겹치지 않아요 */
  function curse(b, i, k) { const d = cur(b.s[i]); if (d.hp <= 0 || d.fx) return; if (b.ru === 7) return say(b, { a: 'rule', s: i, k: 7 }); if (d.tr === 'pure') return say(b, { a: 'tr', s: i, k: 'pure' }); if (d.res && (k === 'sleep' || k === 'ice') && d.res >= 2) return; d.fx = { k, n: FX[k].t + (k === 'sleep' ? int(0, 1) : 0) }; if (k === 'sleep' || k === 'ice') d.res = (d.res || 0) + 1; say(b, { a: 'st', s: i, k }); }
  function mend(b, i, v, why) { const f = cur(b.s[i]); if (f.hp <= 0 || f.hp >= f.max) return; v = Math.round(v * Math.max(0, 1 - Math.max(0, b.turn - 40) / 40)); if (v < 1) return; /* 40턴이 넘으면 지쳐요 */ f.hp = Math.min(f.max, f.hp + v); say(b, { a: 'mend', s: i, k: why, hp: f.hp }); }
  /* 나올 때 특기 */
  function enter(b, i) { const f = cur(b.s[i]), o = cur(b.s[1 - i]); if (f.tr === 'cute' && !f.cu && o && o.hp > 0) { f.cu = 1; o.up = Math.max(.6, o.up - .15); say(b, { a: 'tr', s: i, k: 'cute' }); } }
  function hit(b, i, k) {
    const a = cur(b.s[i]), d = cur(b.s[1 - i]), m = mvAt(b, a, k);
    if (a.fx) { const f = a.fx; if (f.k === 'sleep' || f.k === 'ice') { say(b, { a: 'skip', s: i, k: f.k }); if (--f.n <= 0) { a.fx = null; a.wake = f.k; } return; } if (f.k === 'zap' && rnd() < .28) return say(b, { a: 'skip', s: i, k: 'zap' }); if (f.k === 'dizzy' && m.p && rnd() < .36) { a.en = Math.max(0, a.en - m.c); return say(b, { a: 'miss', s: i, m: m.n, t: m.t, k, dz: 1 }); } }
    a.en = Math.max(0, a.en - m.c); if (k === 9) a.oc = ORBCD + 1;
    if (!m.p) {
      if (k === 9) { const r = m.o.r, up = (q) => { const h = Math.round(a.max * q); a.hp = Math.min(a.max, a.hp + h); return h; }; if (m.k === 'ohp') { a.fx = null; const v = up((.24 + .06 * r) * Math.max(0, 1 - Math.max(0, b.turn - 40) / 40)); say(b, { a: 'heal', s: i, m: m.n, v, hp: a.hp, cure: 1, o: m.o }); } else if (m.k === 'odef') { a.gd = true; a.wl = 1; say(b, { a: 'guard', s: i, m: m.n, o: m.o }); mend(b, i, a.max * (.06 + .03 * r), 'heal'); } else { a.up = Math.min(1.7, a.up + .22 + .05 * r); a.en = Math.min(5, a.en + (r > 2 ? 2 : 1)); say(b, { a: 'boost', s: i, m: m.n, o: m.o }); } }
      else if (m.k === 'heal') { const h = Math.round(a.max * .32 * .6 ** (a.hl = (a.hl || 0) + 1) / .6); a.hp = Math.min(a.max, a.hp + h); say(b, { a: 'heal', s: i, m: m.n, v: h, hp: a.hp }); }
      else if (m.k === 'cure') { a.fx = null; const h = Math.round(a.max * .2 * .7 ** (a.hl = (a.hl || 0) + 1) / .7); a.hp = Math.min(a.max, a.hp + h); say(b, { a: 'heal', s: i, m: m.n, v: h, hp: a.hp, cure: 1 }); }
      else if (m.k === 'breath') { a.en = Math.min(5, a.en + 1); say(b, { a: 'boost', s: i, m: m.n, en: 1 }); }
      else if (m.k === 'guard') { a.gd = true; say(b, { a: 'guard', s: i, m: m.n }); } else { a.up = Math.min(1.6, a.up + .25); say(b, { a: 'boost', s: i, m: m.n }); } return;
    }
    const sg = k === 2, x = m.e && rnd() < m.q ? m.e : '';
    if ((sg && rnd() < .08) || (d.tr === 'swift' && !d.fx && rnd() < .1)) return say(b, { a: 'miss', s: i, m: m.n, t: m.t, k, o: m.o });
    let e = m.t ? effB(b, m.t, SP[d.s].type) : 1; if (e > 1 && a.tr === 'keen') e = 1.95; if (e < 1 && x === 'pierce') e = 1;
    const cr = rnd() < (x === 'crit' ? .55 : a.tr === 'lucky' ? .24 : .07 + a.fr * .015) ? 1.5 : 1, ob = a.orb && a.orb.k === m.t ? 1 + ORBV[a.orb.r] / 100 : 1, n = x === 'multi' ? int(2, 4) : 1;
    const pw = x === 'multi' ? m.p * (.24 + n * .22) : m.p, sh = d.tr === 'shell' && !d.sl ? .5 : 1;
    let v = Math.max(1, Math.round(pw * a.atk * a.up * (a.tr === 'rage' && a.hp <= a.max / 2 ? 1.3 : 1) * (a.fx && a.fx.k === 'burn' ? .85 : 1) / (d.def * d.dn) * .52 * (1 + Math.max(0, b.turn - 40) * .04) * e * cr * ob * (d.gd && x !== 'pierce' ? .35 : 1) * sh * (b.ru === 1 ? (b.turn % 2 ? .75 : 1.35) : 1) * (b.ru === 5 ? Math.pow(.94, Math.min(6, d.hot || 0)) : 1) * (.88 + rnd() * .12))); if (b.ru === 5) d.hot = (d.hot || 0) + 1;
    let tough = ''; if (v >= d.hp && d.hp > 1) { if (d.tr === 'tough' && !d.tg) { d.tg = 1; tough = 'tough'; } else if (!d.tf && rnd() < d.fr * .04) { d.tf = 1; tough = 'heart'; } } if (tough) v = d.hp - 1; if (sh < 1) d.sl = 1;
    d.hp = Math.max(0, d.hp - v); say(b, { a: 'hit', s: i, m: m.n, t: m.t, k, v, e, cr: cr > 1, hp: d.hp, ko: d.hp <= 0, h: n, x: sg ? m.e : '', o: m.o });
    if (tough) say(b, { a: 'tr', s: 1 - i, k: tough }); if (sh < 1) say(b, { a: 'tr', s: 1 - i, k: 'shell' });
    if (d.fx && d.fx.k === 'sleep' && d.hp > 0 && rnd() < .4) { d.fx = null; say(b, { a: 'end', s: 1 - i, k: 'sleep' }); }
    if (x === 'drain') mend(b, i, v / 2, 'drain'); else if (x === 'heal') mend(b, i, a.max * .2, 'heal'); else if (x === 'up') { a.up = Math.min(1.6, a.up + .2); say(b, { a: 'up', s: i }); } else if (x === 'down' && d.hp > 0) { d.dn = Math.max(.6, d.dn * .82); say(b, { a: 'down', s: 1 - i }); } else if (x === 'wall') { a.wl = 1; } else if (SOFT[x] && d.hp > 0) curse(b, 1 - i, x); if (m.e2 && d.hp > 0) curse(b, 1 - i, m.e2);
    if (d.hp <= 0) { if (a.tr === 'yum') mend(b, i, a.max * .25, 'yum'); } else if (a.tr === 'touch' && !x && rnd() < .25) curse(b, 1 - i, { fire: 'burn', water: 'ice', grass: 'seed', elec: 'zap', star: 'dizzy' }[SP[a.s].type]);
    if (d.tr === 'thorn' && a.hp > 1) { const w = Math.min(a.hp - 1, Math.max(1, Math.round(v * .18))); a.hp -= w; say(b, { a: 'tick', s: i, k: 'thorn', v: w, hp: a.hp }); }
    if (d.boss && !d.mad && d.hp > 0 && d.hp < d.max * .5) { d.mad = 1; d.fx = null; d.up = Math.min(1.6, d.up + .2); d.en = Math.min(5, d.en + 2); say(b, { a: 'mad', s: 1 - i }); }
  }
  /* 턴 끝: 기운 +1, 화상·씨앗·회복 */
  function endTurn(b) {
    b.s.forEach((s, i) => { const f = cur(s); if (f.hp <= 0) return; f.en = Math.min(5, f.en + 1); if (f.oc > 0) f.oc--; if (f.wake) { say(b, { a: 'end', s: i, k: f.wake }); f.wake = ''; }
      if (f.fx && (f.fx.k === 'burn' || f.fx.k === 'seed')) { const v = Math.max(1, Math.round(f.max * (f.boss ? .03 : .06))); f.hp = Math.max(0, f.hp - v); say(b, { a: 'tick', s: i, k: f.fx.k, v, hp: f.hp, ko: f.hp <= 0 }); if (f.fx.k === 'seed') mend(b, 1 - i, v, 'seed'); }
      if (f.fx && f.fx.k !== 'sleep' && f.fx.k !== 'ice' && --f.fx.n <= 0) { say(b, { a: 'end', s: i, k: f.fx.k }); f.fx = null; } if (f.tr === 'regen') mend(b, i, f.max * (f.boss ? .02 : .05), 'regen'); });
    /* 마을 시합 규칙이 주는 일. 이걸로 쓰러지지는 않아요 */
    const ow = (i, q) => { const f = cur(b.s[i]); if (f.hp <= 1) return; const v = Math.min(f.hp - 1, Math.round(f.max * q)); f.hp -= v; say(b, { a: 'rule', s: i, k: b.ru, v, hp: f.hp }); };
    if (b.ru === 0) { b.s.forEach((s) => { const f = cur(s); if (f.hp > 0) f.en = Math.min(5, f.en + 1); }); say(b, { a: 'rule', k: 0 }); } else if (b.ru === 1) say(b, { a: 'rule', k: 1, up: b.turn % 2 ? 1 : 0 }); else if (b.ru === 2) [0, 1].forEach((i) => { if (cur(b.s[i]).hp > 0) mend(b, i, cur(b.s[i]).max * .03, 'rule'); }); else if (b.ru === 4) ow(rnd() < .5 ? 0 : 1, .1); else if (b.ru === 6 && (b.turn - 1) % 3 === 0) { ow(0, .12); ow(1, .12); }
  }
  function done(b, w) { if (b.over) return; if (b.kind === 'legend' && w === 0) return capture(b, b.s[0].u, 0); b.over = true; wound(b); b.win = w; b.t = now(); b.s.forEach((s, i) => { if (s.u) reward(b, s.u, i, w === i); }); }
  function reward(b, u, i, won) {
    const g = G(u), w = env.wallet(u), ev = [], f = b.s[1 - i], r = { ev, coins: 0 }; if (b.kind === 'npc' && NPCS[b.npc].rival) count(g, 'rival'); // 져도 이야기는 이어져요
    if (b.kind === 'cave' && won) { const c = rooms.get(L(u).cv); if (c && c.st === 2) { c.st = 3; c.by = env.wallet(u).name || u; } }
    if (won) {
      const lv = Math.max(...f.team.map((x) => x.lv)), base = 10 + lv * 4 * (b.kind === 'wild' ? 1 : 1.6);
      b.s[i].team.forEach((x, j) => { const p = g.pets.find((q) => q.i === x.i); if (p) { gainPet(g, p, base * (j === b.s[i].cur ? 1 : .6), ev); if (j === b.s[i].cur && p.f < 100) p.f++; } });
      gainTr(g, 10 + lv, ev); g.win++; count(g, 'win'); w.bond = (w.bond || 0) + 1;
      if (b.kind === 'npc') { const n = NPCS[b.npc]; if (n.gang !== undefined) count(g, 'gang'); if (n.boss) count(g, 'boss'); if (n.top) { g.top = 1; count(g, 'top'); }
        if (n.lead !== undefined && !g.bg[n.lead]) { g.bg[n.lead] = 1; r.badge = n.lead; g.npc[b.npc] = day(); r.coins = n.coins; r.orb = giveOrb(g, n.lead > 4 ? 3 : 2, OKEYS[4 + n.lead % 5]); gainTr(g, 40 + n.lead * 15, ev); } }
      if (b.kind === 'npc' && g.npc[b.npc] !== day()) { g.npc[b.npc] = day(); { const n = NPCS[b.npc]; r.coins = n.lead !== undefined ? 30 : n.coins; } r.orb = giveOrb(g, NPCS[b.npc].champ || NPCS[b.npc].top ? 2 : rnd() < .3 ? 1 : 0); }
      if (b.kind === 'case' && g.cs && g.cs.v === b.cv) { g.csd[b.cv] = day(); g.cs = null; g.csn = (g.csn || 0) + 1; g.med.salve = Math.min(20, (g.med.salve || 0) + 2); r.coins = 40; r.orb = giveOrb(g, 1); r.solved = b.cv; gainTr(g, 25, ev); }
      if (b.kind === 'pvp') { if (g.pd !== day()) { g.pd = day(); g.pn = 0; } if (g.pn < 5) { g.pn++; r.coins = 15; } }
      if (b.kind === 'wild' && rnd() < .12) r.orb = giveOrb(g, rnd() < .15 ? 1 : 0);
      w.coins += r.coins;
    } else if (b.kind !== 'wild') { gainTr(g, 6, ev); }
    b.ev[u] = r; env.save(u, w);
  }
  function resolve(b) {
    const p = b.s.map((s) => s.pick); b.s.forEach((s) => { s.pick = null; const f = cur(s); f.gd = !!f.wl; f.wl = 0; }); b.tt = now(); b.turn++;
    for (const i of [0, 1]) if (p[i].k === 'swap') { const ch = cur(b.s[i]).tr === 'cheer'; b.s[i].cur = p[i].i; cur(b.s[i]).seen = true; say(b, { a: 'swap', s: i, i: p[i].i }); if (ch) mend(b, i, cur(b.s[i]).max * .2, 'cheer'); enter(b, i); }
    const mvv = b.s.map((s, i) => (p[i].k === 'move' ? mvAt(b, cur(s), p[i].i) : {})), sp = (i) => cur(b.s[i]).spd * (cur(b.s[i]).fx && cur(b.s[i]).fx.k === 'zap' ? .5 : 1) * (mvv[i].e === 'quick' ? 7 : 1) * (p[i].k === 'move' && p[i].i === 0 ? 1.5 : p[i].k === 'move' && (p[i].i === 3 || p[i].i === 9 && !mvv[i].p) ? 9 : 1) * (.95 + rnd() * .1);
    const ord = (b.ru === 3 ? sp(0) <= sp(1) : sp(0) >= sp(1)) ? [0, 1] : [1, 0];
    for (const i of ord) if (p[i].k === 'move' && cur(b.s[i]).hp > 0 && cur(b.s[1 - i]).hp > 0) hit(b, i, p[i].i);
    endTurn(b); after(b);
  }
  function after(b) {
    for (const i of [0, 1]) if (b.s[i].team.every((x) => x.hp <= 0)) return done(b, 1 - i);
    for (const i of [0, 1]) { const s = b.s[i]; if (!s.u && cur(s).hp <= 0) { s.cur = s.team.findIndex((x) => x.hp > 0); cur(s).seen = true; say(b, { a: 'swap', s: i, i: s.cur }); enter(b, i); } }
  }
  function tickB(b) { // 친구 배틀: 45초 동안 고르지 않으면 대신 골라요
    if (b.over || b.kind !== 'pvp' || now() - b.tt < 45000) return;
    b.s.forEach((s, i) => { if (s.pick) return; const dead = cur(s).hp <= 0; s.idle = (s.idle || 0) + 1; if (dead) { s.cur = s.team.findIndex((x) => x.hp > 0); say(b, { a: 'swap', s: i, i: s.cur }); } else if (cur(b.s[1 - i]).hp > 0) s.pick = ai(b, i); }); b.tt = now();
    const q = b.s.findIndex((s) => s.idle >= 3); if (q >= 0) return done(b, 1 - q); if (b.s.every((s) => s.pick)) resolve(b);
  }
  function wildFoe(s) { return { u: '', name: '야생', arm: '', team: [fighter(s)], cur: 0, pick: null }; }

  /* ── 레이드 ── */
  const bossAt = (gate) => { const slot = Math.floor(now() / SLOT); let h = Math.imul(slot * 31 + gate * 7 + 5, 2654435761) >>> 0; const t = GATES[gate].t, tier = t === 'secret' || t === 'legend' ? 4 : GATES[gate].far ? [2, 2, 3, 3, 3][h % 5] : [1, 1, 2, 2, 3][h % 5], pool = Object.keys(SP).filter((id) => !SP[id].rep && !SP[id].xm && (t === 'secret' || t === 'legend' ? SP[id].rar === 4 : SP[id].type === t && SP[id].cool && SP[id].rar < 4)); /* 보스는 늠름한 친구만 */ /* 이브 레이드는 끝날 때까지 까망홀만 */ const s = t === 'legend' && now() >= RAIDT[0] && now() < RAIDT[1] ? 'kkamanghol' : pool[(h >>> 8) % pool.length]; return { gate, s, tier, lv: SP[s].rar === 5 ? LV : [0, 10, 18, 28, 40][tier], left: (slot + 1) * SLOT - now(), slot }; };
  function raidNew(u, gate, priv) { const b = bossAt(gate), r = { id: rid(), t: now(), gate, boss: b, st: 'lobby', at: now() + (gate === LOBBY ? 60000 : 25000), big: gate === LOBBY, cap: gate === LOBBY ? 10 : 6, host: u, pl: {}, log: [], n: 0, code: priv ? newCode('raid', u) : '' }; if (r.code) codes.get(r.code).ref = r.id; rooms.set(r.id, r); return r; }
  function raidJoin(r, u) { if (r.st !== 'lobby') throw bad('이미 시작한 레이드예요', 409); if (!r.pl[u] && Object.keys(r.pl).length >= r.cap) throw bad('자리가 꽉 찼어요 (' + r.cap + '명)', 409); raidLeave(u); const s = sideOf(u); r.pl[u] = { name: s.name, team: s.team, cur: 0, dmg: 0, cd: 0, sp: 0, gd: 0, down: 0 }; L(u).r = r.id; }
  function raidLeave(u) { const l = L(u), r = l.r && rooms.get(l.r); if (r && r.myth && r.st === 'fight' && r.pl[u] && Object.keys(r.pl).length > 1) { delete r.pl[u]; if (r.host === u) r.host = Object.keys(r.pl)[0]; } if (r && r.pl[u] && r.st === 'lobby') { delete r.pl[u]; if (r.host === u) r.host = Object.keys(r.pl).find((k) => !r.pl[k].bot) || ''; if (!r.host) rooms.delete(r.id); } l.r = ''; }
  function raidStart(r) {
    if (r.myth) return mythStart(r); const b = r.boss, real = Object.keys(r.pl), lv = Math.round(real.reduce((a, k) => a + r.pl[k].team[0].lv, 0) / real.length), NM = ['콩이', '별이', '바람', '솔이', '구름', '노을', '파도', '이슬', '단비'].map((x) => '도우미 ' + x); if (r.big) b.lv = Math.max(12, Math.min(40, lv + 6)); /* 전설 레이드는 모인 친구들의 레벨에 맞춰요 */
    for (let i = 0; Object.keys(r.pl).length < (r.big ? 10 : 4); i++) { const s = pick(WILD_IDS.filter((id) => SP[id].rar < 3)); r.pl['~' + i] = { bot: true, name: NM[i], team: [fighter(mk(s, Math.max(5, lv)))], cur: 0, dmg: 0, cd: now() + 1500 + i * 400, sp: 0, gd: 0, down: 0 }; }
    const ks = Object.keys(r.pl), n = ks.length, f = fighter({ i: 'boss', s: b.s, lv: b.lv, sz: 1 }), eq = Math.max(.8, Math.min(1.6, lv / b.lv + .45)); f.max = f.hp = Math.round(f.max * (2.9 + b.tier * .38) * (real.length + (n - real.length) * .4) * eq * (r.big ? 1.6 + Math.min(1, real.length / 8) : 1)); r.f = f; r.st = 'fight'; r.at = now(); r.end = now() + (r.big ? 600000 : 180000); r.next = now() + 2600; r.k = 0; r.an = 0; r.atk = []; r.life = r.lmax = r.big ? 5 + real.length * 2 : 2 + real.length; r.mad = 0; r.diz = 0;
    ks.forEach((k, i) => { const p = r.pl[k]; p.x = (i - (n - 1) / 2) * Math.min(3, 18 / (n - 1)); p.z = 11.5; p.pt = now(); p.da = 0; });
  }
  const rsay = (r, o) => { o.n = ++r.n; r.log.push(o); if (r.log.length > (r.big ? 140 : 50)) r.log.shift(); };
  /* 보스가 맞기: 신화의 보호막이 있으면 보호막부터 닳아요 */
  function bossHurt(r, v) { const s = r.shd; if (!s) { r.f.hp = Math.max(0, r.f.hp - v); return; } s.hp -= v; if (s.hp > 0) return; r.shd = null; const t = now(); r.diz = t + 4000; r.next = Math.max(r.next, t + 3600); rsay(r, { a: 'broke' }); }
  function raidHit(r, k, m) { const p = r.pl[k], a = p.team[p.cur], big = m === 2, ty = SP[a.s].type, e = m === 0 ? 1 : eff(ty, SP[r.f.s].type), v = Math.max(1, Math.round([34, 48, 130][m] * a.atk / r.f.def * .3 * e * (rnd() < .08 ? 1.5 : 1) * (.9 + rnd() * .2) * (a.orb && a.orb.k === ty && m ? 1 + ORBV[a.orb.r] / 100 : 1) * (p.pw && p.pw.t > now() ? p.pw.v : 1) * (p.bot ? .4 : 1) * (r.diz > now() ? 1.6 : 1))); bossHurt(r, v); p.dmg += v; p.sp = big ? 0 : Math.min(100, p.sp + 12); rsay(r, { a: 'hit', u: k, v, m, t: m ? ty : '', e }); if (r.f.hp <= 0) return raidEnd(r, true); if (big) { const x = SK[a.s].e, t = now(); if (x === 'sleep' || x === 'ice' || x === 'zap' || x === 'dizzy') { r.next = Math.max(r.next, t) + 1400; r.diz = Math.max(r.diz, t + 1800); rsay(r, { a: 'dizzy', x }); } else if (x === 'heal' || x === 'drain' || x === 'seed') { a.hp = Math.min(a.max, a.hp + Math.round(a.max * .3)); rsay(r, { a: 'heal', u: k }); } else if (x === 'wall' || x === 'up') p.gd = t + 5000; } }
  /* 레이드에서 보주 기술: 14초마다 한 번. 생명 보주는 모두를 회복시켜요 */
  function raidOrb(r, u) {
    const p = r.pl[u], a = p.team[p.cur], m = orbOf(a), t = now(); p.oc = t + 14000; const o = m.o, L = { a: 'orb', u, k: o.k, r: o.r, m: m.n };
    if (m.p) { const e = m.t ? eff(m.t, SP[r.f.s].type) : 1, v = Math.max(1, Math.round((50 + m.p * .75) * a.atk / r.f.def * .3 * e * (.9 + rnd() * .2) * (m.t ? 1 + ORBV[o.r] / 100 : 1) * (p.pw && p.pw.t > t ? p.pw.v : 1) * (r.diz > t ? 1.6 : 1))); bossHurt(r, v); p.dmg += v; p.sp = Math.min(100, p.sp + 15); rsay(r, Object.assign(L, { v, e })); if (m.e === 'heal' || m.e === 'drain') a.hp = Math.min(a.max, a.hp + Math.round(a.max * .15)); if (r.f.hp <= 0) return raidEnd(r, true); if (o.r > 2 && [m.e, m.e2].some((x) => ['sleep', 'ice', 'zap', 'dizzy'].includes(x))) { r.next = Math.max(r.next, t) + 1200; r.diz = Math.max(r.diz, t + 1600); rsay(r, { a: 'dizzy', x: m.e }); } return; }
    if (o.k === 'hp') Object.keys(r.pl).forEach((k) => { const q = r.pl[k], f = q.team[q.cur]; if (f.hp > 0) f.hp = Math.min(f.max, f.hp + Math.round(f.max * (.14 + .04 * o.r))); }); else if (o.k === 'def') p.gd = t + 4000 + o.r * 800; else p.pw = { t: t + 8000, v: 1.2 + .06 * o.r }; rsay(r, L);
  }
  /* 보스 공격: 바닥에 빨간 자리가 먼저 보이고(warn), at에 터져요. 자리에서 벗어나거나, 터지는 순간 대시하면 피해요 */
  function raidPos(p, q, t) { if (q.rx === undefined) return; let x = +q.rx, z = +q.rz; if (!isFinite(x) || !isFinite(z)) return; x = Math.max(-AR.x, Math.min(AR.x, x)); z = Math.max(AR.z0, Math.min(AR.z1, z)); const dt = Math.min(3, (t - p.pt) / 1000), d = Math.hypot(x - p.x, z - p.z), lim = dt * 8.5 + 6.5; if (d > lim) { x = p.x + (x - p.x) * lim / d; z = p.z + (z - p.z) * lim / d; } p.x = x; p.z = z; p.pt = t; }
  /* 전설은 모인 친구들의 힘에 맞춰요 */
  const legLv = (us) => Math.max(8, Math.min(LV, 1 + Math.round(us.reduce((a, u) => { const g = G(u); return a + Math.max(...g.team.map((i) => g.pets.find((p) => p.i === i).lv)); }, 0) / us.length)));
  function mythStart(r) {
    const ks = Object.keys(r.pl), n = ks.length, f = fighter({ i: 'boss', s: r.boss.s, lv: r.boss.lv = r.leg ? legLv(ks) : LV, sz: 1 }), Y = r.leg ? LEGD : MYTH, hp = r.leg ? 5 + n * 2 : 3 + n * 2; f.max = f.hp = Math.round(f.max * Y.hp * (1 + Y.co * (n - 1))); Object.assign(r, { f, st: 'fight', at: now(), end: now() + Y.time, next: now() + 3200, k: 0, an: 0, atk: [], q: [], ul: 0, life: hp, lmax: hp, mad: 0, diz: 0, shd: null, mv: mythMv(r.boss.s), bag: [] });
    ks.forEach((k, i) => { const p = r.pl[k]; p.x = n > 1 ? (i - (n - 1) / 2) * Math.min(3, 18 / (n - 1)) : 0; p.z = 11.5; p.pt = now(); p.da = 0; });
  }
  /* 신화의 능력 쓰기. 체력이 줄수록(66%, 33%) 더 많은 능력을 더 빨리 써요. 75·50·25%에서는 필살기: 초록 자리만 안전해요 */
  function mythWarn(r, t) {
    const f = r.f, h = f.hp / f.max, ph = h > .66 ? 0 : h > .33 ? 1 : 2, sp = [1, .9, .8][ph] * (r.leg ? 1.12 : 1), ks = Object.keys(r.pl).filter((k) => !(r.pl[k].down > t) && t - r.pl[k].pt < 12000), all = ks.length ? ks : Object.keys(r.pl), aim = () => r.pl[pick(all)], X = AR.x, C = (x, z, q) => ({ x: Math.max(-X, Math.min(X, x)), z: Math.max(AR.z0, Math.min(AR.z1, z)), r: q }), rx = () => rnd() * 2 * X - X, rz = () => AR.z0 + rnd() * (AR.z1 - AR.z0), mz = (AR.z0 + AR.z1) / 2;
    const ray = (ox, oz, x, z, w, l) => { const d = Math.hypot(x - ox, z - oz) || 1; return { x: ox, z: oz, dx: (x - ox) / d, dz: (z - oz) / d, w, l: l || 20 }; }, turn = (ox, oz, a, w, l) => ({ x: ox, z: oz, dx: Math.sin(a), dz: Math.cos(a), w, l: l || 20 }); let last = t, nm = '';
    const put = (k, sh, w, m, dl, x) => { const on = Math.max(t, now()) + 550 + (dl || 0), o = Object.assign({ id: ++r.an, k, sh, m, on, at: on + w * sp, done: {} }, x || {}); r.atk.push(o); if (r.atk.length > 30) r.atk.shift(); rsay(r, { a: 'warn', id: o.id, k, sh, sf: o.sf, dk: o.dk, nm, on: o.on, at: o.at }); nm = ''; last = Math.max(last, o.at); return o; };
    if (ph && r.mad < ph) { r.mad = ph; rsay(r, { a: 'mad' }); }
    const ult = r.leg ? h <= .5 && !r.ul : h <= .75 - r.ul * .25 && r.ul < 3; let k; if (ult) { r.ul++; k = 'ult'; } else { const pool = r.mv.slice(0, (r.leg ? [4, 6, 7] : [6, 9, 12])[ph]).map((x) => x.k); r.bag = r.bag.filter((x) => pool.includes(x)); if (!r.bag.length) r.bag = pool.slice().sort(() => rnd() - .5); k = r.bag.shift(); if (k === 'shield' && r.shd) k = 'slam'; }
    r.k++; nm = r.mv.find((x) => x.k === k).n; let diz = 0; const F = {
      slam: () => put('slam', all.slice().sort(() => rnd() - .5).slice(0, 6).map((u) => C(r.pl[u].x, r.pl[u].z, 2.7)).concat([C(rx(), rz(), 2.4), C(rx(), rz(), 2.4)]), 1400, 1),
      beam: () => put('beam', all.slice(0, 4).map((u) => ray(0, AR.b, r.pl[u].x, r.pl[u].z, 1.6)), 1250, 1.1),
      rain: () => put('rain', [C(aim().x, aim().z, 2.2), ...Array.from({ length: 9 }, () => C(rx(), rz(), 2))], 1450, 1),
      rush: () => { const a = aim(); put('rush', [ray(0, AR.b, a.x, a.z, 2.5)], 1300, 1.3); },
      fan: () => { const a = aim(), g = Math.atan2(a.x, a.z - AR.b); put('fan', [-1, -.5, 0, .5, 1].map((o) => turn(0, AR.b, g + o, 1.05)), 1400, 1); },
      waves: () => { for (let i = 0; i < 3; i++) put('wave', [], 1500, .8, i * 1750); diz = 1; },
      ring: () => { const c = C(rx() * .5, mz, 1); put('ring', [{ x: c.x, z: c.z, r: 9, ri: 3 }], 1600, 1.1); put('ring', [{ x: c.x, z: c.z, r: 3.3 }], 1500, 1.1, 1150); },
      cross: () => { const a = aim(), c = [a.x, a.z]; for (const j of [0, 1]) put('cross', [0, 1, 2, 3].map((i) => turn(c[0], c[1], i * Math.PI / 2 + j * Math.PI / 4, 1.2, 16)), 1300, 1, j * 1000); },
      chase: () => { const u = pick(all); for (let i = 0; i < 5; i++) { const go = () => { const p = r.pl[u]; if (!p || r.st !== 'fight') return; const on = now(), o = { id: ++r.an, k: 'chase', sh: [C(p.x, p.z, 2.1)], m: .8, on, at: on + 900 * sp, done: {} }; r.atk.push(o); if (r.atk.length > 30) r.atk.shift(); rsay(r, { a: 'warn', id: o.id, k: 'chase', sh: o.sh, nm: i ? '' : MYW[SP[r.boss.s].type] + ' ' + MYV.chase, on: o.on, at: o.at }); }; r.q.push({ t: t + 400 + i * 620, f: go }); } last = t + 4000; },
      wall: () => { let s = int(0, 4); for (const j of [0, 1]) { put('wall', [0, 1, 2, 3, 4].filter((i) => i !== s).map((i) => turn(-8 + i * 4, AR.b, 0, 2, 14)), 1650, 1.1, j * 1500); s = (s + pick([1, 4, 1, 4, 2])) % 5; } },
      spiral: () => { const a = rnd() * 6.283, d = rnd() < .5 ? 1 : -1; for (let i = 0; i < 5; i++) put('spiral', [0, Math.PI].flatMap((o) => [3, 7].map((q) => C(Math.sin(a + o + d * i * .63) * q, mz + Math.cos(a + o + d * i * .63) * q * .62, 1.9))), 1250, .9, i * 480); },
      meteor: () => { const a = aim(); put('meteor', [C(a.x, a.z, 6)], 2100, 1.6); },
      check: () => { for (const j of [0, 1]) put('check', [0, 1, 2].flatMap((z) => [0, 1, 2, 3, 4, 5].filter((x) => (x + z + j) % 2).map((x) => ({ x: -10 + x * 4, z: 6.8 + z * 4, r: 2 }))), 1500, 1, j * 1200); },
      clones: () => put('clones', [-8.5, 0, 8.5].map((o) => { const a = aim(); return ray(o, AR.b, a.x, a.z, 1.35); }), 1350, 1.05),
      sweep: () => { const d = rnd() < .5 ? 1 : -1; for (let i = 0; i < 6; i++) put('sweep', [turn(0, AR.b, d * (-1.15 + i * .46), 1.5)], 1150, .9, i * 330); },
      dark: () => put('dark', Array.from({ length: 11 }, (_, i) => (i < all.length ? C(r.pl[all[i]].x, r.pl[all[i]].z, 2.3) : C(rx(), rz(), 2))), 1300, 1.1, 0, { dk: 1 }),
      shield: () => { const v = Math.round(f.max * .07); r.shd = { hp: v, max: v, t: t + 13000 }; rsay(r, { a: 'shield', nm }); nm = ''; put('slam', all.slice(0, 6).map((u) => C(r.pl[u].x, r.pl[u].z, 2.5)), 1500, .9, 900); },
      ult: () => { const n = all.length > 4 ? 2 : 1; put('ult', Array.from({ length: n }, (_, i) => C(n > 1 ? (i ? 1 : -1) * (3 + rnd() * 4) : rx() * .6, rz(), n > 1 ? 3 : 2.7)), 2700, 2.2, 300, { sf: 1 }); diz = 1; },
    }; F[k](); if (ph === 2 && !diz && k !== 'chase' && rnd() < .4) put('slam', all.slice(0, 4).map((u) => C(r.pl[u].x, r.pl[u].z, 2.2)), 1400, .9, 900);
    if (diz) { r.dz = last; r.next = last + 3300; } else r.next = last + [1000, 750, 500][ph];
  }
  function raidWarn(r, t) {
    if (r.myth) return mythWarn(r, t);
    const tier = r.boss.tier, f = r.f, ks = Object.keys(r.pl).filter((k) => !(r.pl[k].down > t)), real = ks.filter((k) => !r.pl[k].bot), mad = f.hp < f.max * .5; if (mad && !r.mad) { r.mad = 1; rsay(r, { a: 'mad' }); }
    r.k++; const sp = (mad ? .84 : 1) * [1, 1, .95, .9, .84][tier], C = (x, z, q) => ({ x: Math.max(-AR.x, Math.min(AR.x, x)), z: Math.max(AR.z0, Math.min(AR.z1, z)), r: q }), aim = () => r.pl[pick(real.length && rnd() < .75 ? real : ks.length ? ks : Object.keys(r.pl))], ray = (x, z, w) => { const d = Math.hypot(x, z - AR.b) || 1; return { x: 0, z: AR.b, dx: x / d, dz: (z - AR.b) / d, w, l: 20 }; };
    let k = r.k % 4 === 0 ? 'wave' : pick(tier > 1 || mad ? ['slam', 'beam', 'rain', 'rush', 'fan'] : ['slam', 'beam', 'rain', 'slam']), sh = [], w = 1500, m = 1;
    if (k === 'wave') { w = 1900; m = 1.35; } else if (k === 'slam') { sh = (ks.length > 4 ? [...real.sort(() => rnd() - .5).slice(0, 4), ...ks.filter((u) => r.pl[u].bot)].slice(0, 4) : ks.length ? ks : Object.keys(r.pl)).map((u) => C(r.pl[u].x, r.pl[u].z, 2.5)); } else if (k === 'beam') { const a = aim(); sh = [ray(a.x, a.z, 1.5)]; w = 1300; m = 1.15; } else if (k === 'rush') { const a = aim(); sh = [ray(a.x, a.z, 2.3)]; w = 1450; m = 1.25; } else if (k === 'fan') { const a = aim(), g = Math.atan2(a.x, a.z - AR.b); sh = [-.62, 0, .62].map((o) => ray(Math.sin(g + o) * 9, AR.b + Math.cos(g + o) * 9, 1.15)); } else { const a = aim(); sh = [C(a.x, a.z, 2.2)]; for (let i = 0; i < 5 + tier; i++) sh.push(C(rnd() * 2 * AR.x - AR.x, AR.z0 + rnd() * (AR.z1 - AR.z0), 2)); }
    const o = { id: ++r.an, k, sh, m, on: t + 600, at: t + 600 + w * sp, done: {} }; r.atk.push(o); if (r.atk.length > 6) r.atk.shift(); rsay(r, { a: 'warn', id: o.id, k, sh, on: o.on, at: o.at });
    ks.forEach((u) => { const p = r.pl[u]; if (!p.bot) return; p.sv = rnd() < .62; if (p.sv && k !== 'wave') for (let i = 0; i < 24; i++) { const x = rnd() * 2 * AR.x - AR.x, z = AR.z0 + rnd() * (AR.z1 - AR.z0); if (Math.hypot(x - p.x, z - p.z) < 6 && !inAtk(o, x, z)) { p.x = x; p.z = z; break; } } });
    const combo = (mad || tier > 2) && k !== 'wave' && r.k % 4 !== 3 && rnd() < .4; r.next = combo ? t + 750 : o.at + (k === 'wave' ? 2900 : mad ? 700 : 1150); if (k === 'wave') r.dz = o.at;
  }
  function raidDmg(r, o, u, dash) {
    if (o.done[u] || r.st !== 'fight') return; o.done[u] = 1; const p = r.pl[u], f = p.team[p.cur], t = now(); if (!f || f.hp <= 0 || p.down > t) return; if (r.myth && t - p.pt > 12000) return; if (!inAtk(o, p.x, p.z)) return; if (p.bot ? p.sv : dash) { p.sp = Math.min(100, p.sp + 18); if (!p.bot) rsay(r, { a: 'dodge', u }); return; }
    const gd = p.gd >= o.at, v = Math.max(1, Math.round(f.max * (r.myth ? (r.leg ? LEGD : MYTH).dmg : .31 + .035 * r.boss.tier) * o.m * Math.max(.6, Math.min(1.8, r.f.atk / f.def * .95)) * (eff(SP[r.f.s].type, SP[f.s].type) > 1 ? 1.25 : 1) * (gd ? .35 : 1))); f.hp = Math.max(0, f.hp - v); let ko = 0; if (f.hp <= 0) { ko = 1; if (!p.bot) { const j = p.team.findIndex((x) => x.hp > 0); if (j >= 0) p.cur = j; else { p.down = t + 6000; r.life--; } } else p.cd = t + 7000; } rsay(r, { a: 'hurt', u, v, gd: gd ? 1 : 0, ko }); if (r.life <= 0) raidEnd(r, false);
  }
  function raidEnd(r, win) { if (r.st === 'won' || r.st === 'lost') return; r.st = win ? 'won' : 'lost'; r.t = now(); r.res = {}; const tot = Object.values(r.pl).reduce((a, p) => a + p.dmg, 0) || 1; Object.keys(r.pl).forEach((u) => { const p = r.pl[u]; if (p.bot) return; const g = G(u), w = env.wallet(u), ev = [], tier = r.boss.tier, key = r.gate + ':' + r.boss.slot, x = { ev, coins: 0, orbs: [], share: Math.round(p.dmg / tot * 100), tries: 0 };
    if (r.leg) { if (win) { /* 이기면 모두 전설과 친구가 돼요 (신전마다 하루 한 마리) */
      const got = g.cvd[r.myth] === day(), c = rooms.get(r.cv), s = r.boss.s; count(g, 'raid', 'legend', 'c' + r.myth); g.cv[r.myth] = (g.cv[r.myth] || 0) + 1; if (c && c.pl[u]) c.pl[u].done = 1;
      p.team.forEach((f) => { const q = g.pets.find((z) => z.i === f.i); if (q) gainPet(g, q, (6 + r.boss.lv * 5) * (got ? .3 : 1), ev); }); gainTr(g, got ? 15 : 72, ev); x.coins = got ? 10 : 60; x.got = got ? 1 : 0;
      if (!got) { g.cvd[r.myth] = day(); x.orbs.push(giveOrb(g, 2 + (rnd() < .3 ? 1 : 0))); x.pet = mk(s, r.boss.lv, { sz: 1.12, sh: rnd() < 1 / 25 ? 1 : 0, f: 20 }); g.pets.push(x.pet); if (g.team.length < 3) g.team.push(x.pet.i); dex(g, x.pet); g.n++; count(g, 'catch', SP[s].type); } } else gainTr(g, 10, ev); }
    else if (r.myth) { const got = g.myd[r.myth] === day(); if (win) { count(g, 'raid', 'legend'); p.team.forEach((f) => { const q = g.pets.find((z) => z.i === f.i); if (q) gainPet(g, q, got ? 60 : 300, ev); }); gainTr(g, got ? 20 : 150, ev); x.coins = got ? 10 : 80; x.got = got ? 1 : 0; if (!got) { x.orbs.push(giveOrb(g, 3)); x.tries = MYTH.links; } } else gainTr(g, 10, ev); }
    else if (win) { const first = !g.raid[key]; Object.keys(g.raid).forEach((k) => { if (+k.split(':')[1] < r.boss.slot - 2) delete g.raid[k]; }); g.raid[key] = 1; count(g, 'raid'); p.team.forEach((f) => { const q = g.pets.find((z) => z.i === f.i); if (q) gainPet(g, q, 30 + r.boss.lv * 6 * (first ? 1 : .3), ev); }); gainTr(g, first ? 40 * tier : 10, ev);
      if (first) { x.coins = 15 + tier * 15; x.orbs.push(giveOrb(g, tier - 1 + (rnd() < .3 ? 1 : 0))); if (rnd() < .5) x.orbs.push(giveOrb(g, tier - 1)); const pool = Object.keys(ARMS).filter((a) => !g.arms.includes(a) && ARMS[a].r <= tier && ARMS[a].r >= tier - 1); if (pool.length && rnd() < [0, .15, .12, .12, .18][tier]) { x.arms = pick(pool); g.arms.push(x.arms); } x.tries = 3; }
    } else gainTr(g, 10, ev); w.coins += x.coins; r.res[u] = x; env.save(u, w); });
    if (r.leg) { const c = rooms.get(r.cv); if (c && c.ld === r.id) c.ld = ''; } else if (r.myth) { const c = rooms.get(r.cv); if (c && c.rd === r.id) { c.rd = ''; if (win) c.mt = mythNew(G(r.host && c.pl[r.host] ? r.host : Object.keys(r.pl)[0]), c.c, c.sd); } } }
  function raidTick(r) {
    if (r.st === 'lobby' && now() >= r.at && Object.keys(r.pl).length) { if (r.code) r.at = now() + 1e9; else raidStart(r); }
    let guard = 0; while (r.st === 'fight' && guard++ < 80) {
      if (r.myth) { while (r.q.length && r.q[0].t <= now()) r.q.shift().f(); if (r.shd && now() >= r.shd.t) { r.shd = null; r.f.hp = Math.min(r.f.max, r.f.hp + Math.round(r.f.max * .06)); rsay(r, { a: 'mend' }); } if (!Object.keys(r.pl).some((k) => now() - r.pl[k].pt < 40000)) return raidEnd(r, false); }
      for (const o of r.atk) if (!o.end && now() >= o.at) { for (const u in r.pl) if (r.pl[u].bot) raidDmg(r, o, u); if (now() >= o.at + 800) { o.end = 1; for (const u in r.pl) raidDmg(r, o, u); } } if (r.st !== 'fight') return; // 0.8초 안에 답이 없으면 마지막 자리로 봐요
      if (r.dz && now() >= r.dz) { r.diz = r.dz + 2900; r.dz = 0; rsay(r, { a: 'dizzy' }); }
      let t = r.next, who = ''; for (const k in r.pl) if (r.pl[k].bot && r.pl[k].cd < t) { t = r.pl[k].cd; who = k; }
      if (r.end < t && now() >= r.end) return raidEnd(r, false); if (t > now()) return;
      if (who) { const p = r.pl[who]; p.cd = t + 2300 + rnd() * 900; if (p.team[0].hp > 0) raidHit(r, who, p.sp >= 100 ? 2 : 1); else p.team[0].hp = p.team[0].max; continue; }
      raidWarn(r, Math.max(t, now() - 300));
    }
  }
  function raidView(r, u, since) { raidTick(r); const p = r.pl[u]; if (p && p.down && now() > p.down) { p.down = 0; p.team.forEach((f) => { f.hp = Math.round(f.max * .5); }); p.cur = 0; }
    return { id: r.id, st: r.st, gate: r.gate, myth: r.myth, leg: r.leg ? 1 : 0, shd: r.shd ? r.shd.hp / r.shd.max : 0, code: r.code, cap: r.cap, host: r.host === u, boss: Object.assign({}, r.boss, r.f ? { hp: r.f.hp, max: r.f.max } : {}), at: r.st === 'lobby' ? Math.max(0, r.at - now()) : r.end - now(), life: r.life, lmax: r.lmax, mad: r.mad, diz: r.diz > now() ? r.diz - now() : 0, pl: Object.keys(r.pl).map((k) => { const q = r.pl[k], f = q.team[q.cur]; return { u: k, name: q.name, me: k === u, bot: !!q.bot, x: q.x, z: q.z, s: f.s, st: f.st, sh: f.sh, sz: f.sz, hp: f.hp, max: f.max, dmg: q.dmg, sp: q.sp, ob: k === u && f.oc !== undefined && orbOf(f) ? { k: f.orb.k, r: f.orb.r, n: orbOf(f).n, cd: Math.max(0, (q.oc || 0) - now()) } : undefined, down: q.down ? q.down - now() : 0, left: q.team.filter((x) => x.hp > 0).length }; }), log: r.log.filter((l) => l.n > (since || 0)).map((l) => (l.a === 'warn' ? Object.assign({}, l, { on: l.on - now(), at: l.at - now() }) : l)), res: r.res ? r.res[u] : null }; }

  /* ── 교환 · 초대 · 방 코드 ── */
  function newCode(kind, u) { let c; do c = String(int(1000, 9999)); while (codes.has(c)); codes.set(c, { kind, u, t: now() }); return c; }
  function tradeNew(a, b) { const r = { id: rid(), t: now(), kind: 'trade', p: [a, b], of: ['', ''], ok: [false, false], st: 'open' }; rooms.set(r.id, r); L(a).tr = L(b).tr = r.id; return r; }
  function tradeView(r, u) { const i = r.p.indexOf(u), pet = (k) => { if (!r.of[k]) return null; const p = r.st === 'done' ? r.got[1 - k] : G(r.p[k]).pets.find((q) => q.i === r.of[k]); return p || null; }; return { id: r.id, st: r.st, foe: env.wallet(r.p[1 - i]).name || r.p[1 - i], mine: pet(i), theirs: pet(1 - i), ok: r.ok[i], fok: r.ok[1 - i] }; }
  const canTrade = (g, p) => { if (SP[p.s].rep) throw bad('대표 케스몬은 평생 친구라서 교환할 수 없어요', 409); if (g.pets.length < 2) throw bad('마지막 친구는 교환할 수 없어요', 409); };
  function take(g, i) { const k = g.pets.findIndex((p) => p.i === i), p = g.pets.splice(k, 1)[0]; g.orbs.forEach((o) => { if (o.on === i) o.on = ''; }); g.team = g.team.filter((x) => x !== i); if (!g.team.length) g.team = [g.pets[0].i]; if (g.main === i) g.main = g.team[0]; return p; }
  const pvp = (a, b) => { [a, b].forEach((u) => freeze(u)); return start('pvp', sideOf(a, 3), sideOf(b, 3)); };
  const syncMain = (u) => { const w = env.wallet(u), g = G(u), p = g.pets.find((q) => q.i === g.main); if (p && p.s !== w.mascot) env.main(w, p.s); };
  const near = (u, x, z) => { const l = L(u); return Math.hypot(l.x - x, l.z - z); };

  const A = {
    me: (u) => ({}),
    /* 1초마다: 내 위치를 알리고, 둘레 사람들과 배틀·교환·레이드 소식을 받아요 */
    sync(u, q) {
      const l = L(u), g = G(u), t = now(), n = (v) => (isFinite(+v) ? Math.max(-5000, Math.min(5000, +v)) : 0); l.x = n(q.x); l.z = n(q.z); l.y = n(q.y); l.ry = n(q.ry); l.m = String(q.m || '').slice(0, 24); l.sy = t;
      const p = g.pets.find((x) => x.i === g.main); l.pet = p ? { s: p.s, st: stageOf(p.s, p.lv), sh: p.sh, h: hOf(p) } : null; l.name = env.wallet(u).name || u; l.look = g.look; l.arm = g.arm; l.ti = g.title || ''; l.tl = lvOf(g)[0];
      const near = []; for (const [k, v] of live) if (k !== u && v.sy > t - 12000 && Math.hypot(v.x - l.x, v.z - l.z) < 220) near.push({ u: k, n: v.name, x: v.x, y: v.y, z: v.z, ry: v.ry, m: v.m, pet: v.pet, look: v.look, arm: v.arm, tl: v.tl, ti: v.ti }); near.sort((a, b) => Math.hypot(a.x - l.x, a.z - l.z) - Math.hypot(b.x - l.x, b.z - l.z));
      l.inbox = l.inbox.filter((i) => i.till > t); const o = { ver: VER, near: near.slice(0, 24), inbox: l.inbox.map((i) => ({ id: i.id, kind: i.kind, n: i.n })) };
      if (queue && queue.u === u) { if (t - queue.t > 9000) { queue = null; const lv = Math.max(...g.team.map((i) => g.pets.find((p) => p.i === i).lv)); start('bot', sideOf(u, 3), { u: '', name: 'AI 훈련사 ' + pick(['별이', '구름', '노을', '파도']), arm: 'wave', cur: 0, pick: null, team: [0, 1, 2].map(() => fighter(mk(pick(WILD_IDS.filter((x) => SP[x].rar < 4)), Math.max(3, lv + int(-2, 1))))) }); } else { queue.s = t; o.queue = t - queue.t; } }
      const b = l.b && battles.get(l.b); if (b) { b.t = t; tickB(b); o.battle = view(b, u, q.bn); }
      const r = l.r && rooms.get(l.r); if (r && r.pl[u]) { r.t = t; if (r.st === 'fight') raidPos(r.pl[u], q, t); o.raid = raidView(r, u, q.rn); }
      if (legendOn(t)) { const e = bossAt(LOBBY); let w = null; for (const x of rooms.values()) if (x.boss && x.gate === LOBBY && x.st === 'lobby' && !x.code) w = x; o.ev = w ? { s: w.boss.s, n: Object.keys(w.pl).length, at: Math.max(0, w.at - t) } : { s: e.s, n: 0 }; }
      const cv = l.cv && rooms.get(l.cv); if (cv && cv.pl[u]) { cv.t = t; if (q.cx !== undefined) { const c = cv.pl[u]; c.x = n(+q.cx - 7000) + 7000; c.z = n(q.cz); c.ry = n(q.ry); } o.cave = caveView(cv, u); }
      const tr = l.tr && rooms.get(l.tr); if (tr) { tr.t = t; try { o.trade = tradeView(tr, u); } catch (e) { l.tr = ''; } }
      if (l.cv === undefined || !l.cv) { const v = TOWNS.findIndex((w) => Math.hypot(w.x - l.x, w.z - l.z) < w.r + 4); if (v >= 0 && !g.tv[v] && wallOpen(g, v)) { g.tv[v] = 1; env.save(u, env.wallet(u)); o.town = v; } }
      return o;
    },
    /* 마을: 치료소와 하늘 나루 */
    town(u, q) {
      const g = G(u), l = L(u); freeze(u);
      if (q.k === 'stone') { const v = +q.v, i = +q.i, p = TOWNS[v] && stonesOf(v)[i]; if (!p) throw bad('없는 별돌이에요', 404); if (Math.hypot(l.x - p.x, l.z - p.z) > 26) throw bad('조금 더 가까이 가요', 409); const a = g.sk[v] = g.sk[v] || []; if (!a.includes(i)) { a.push(i); g.en = Math.min(Math.max(g.en, ARMS[g.arm].en), g.en + 5); env.save(u, env.wallet(u)); } return { n: a.length, need: needS(v), open: wallOpen(g, v) ? 1 : 0 }; }
      if (q.k === 'heal') { if (townAt(l.x, l.z, 46) < 0) throw bad('마을에 가야 해요', 409); const H = g.pets.filter((p) => hurtOf(p) > 0).map((p) => p.i); g.pets.forEach(heal); env.save(u, env.wallet(u)); return { heal: H }; }
      if (q.k === 'go') { const v = +q.v; if (v === -1) return { x: 6, z: 27 }; if (!TOWNS[v]) throw bad('없는 마을이에요', 404); if (!g.tv[v]) throw bad('한 번 걸어서 가 본 마을만 갈 수 있어요', 409); const p = inTown(v, 0, 31); l.x = p.x; l.z = p.z; return p; }
      const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), w = env.wallet(u), at = townAt(l.x, l.z, 46);
      if (q.k === 'buy') { const m = has(MED, q.id) && MED[q.id]; if (!m) throw bad('없는 물건이에요', 404); if (at < 0) throw bad('마을 편의점에서 살 수 있어요', 409); if ((g.med[q.id] || 0) >= 20) throw bad('가방이 가득해요 (20개까지)', 409); if ((w.coins || 0) < m[1]) throw bad('스타더스트가 모자라요', 409); w.coins -= m[1]; g.med[q.id] = (g.med[q.id] || 0) + 1; env.save(u, w); return { n: g.med[q.id] }; }
      if (q.k === 'use') { const m = has(MED, q.id) && MED[q.id]; if (!m || !(g.med[q.id] > 0)) throw bad('가방에 없어요', 409); if (l.b && battles.get(l.b) && !battles.get(l.b).over) throw bad('배틀이 끝나고 써요', 409); const L2 = g.pets.filter((p) => hurtOf(p) > 0 && (m[3] > 1 || p.i === q.p)); if (!L2.length) throw bad('다치지 않았어요. 건강해요!', 409); L2.forEach((p) => { const h = hurtOf(p) - m[3]; if (h > .01) { p.w = Math.round(h * 100) / 100; p.wt = now(); } else heal(p); }); g.med[q.id]--; env.save(u, w); return { heal: L2.map((p) => p.i) }; }
      if (q.k === 'case') { const v = at, k = v < 0 ? -1 : caseOf(day(), v); if (k < 0 || g.csd[v] === day()) throw bad('지금은 긴급 사건이 없어요', 409); if (!g.cs || g.cs.v !== v) g.cs = { d: day(), v, k, m: 0 }; env.save(u, w); return { k }; }
      if (q.k === 'clue') { const c = g.cs; if (!c || at !== c.v) throw bad('이 마을의 사건을 먼저 맡아요', 409); const i = CASES[c.k].c.findIndex((x) => x[0] === +q.b && x[1] === +q.s); if (i < 0) throw bad('단서가 없어요', 409); c.m |= 1 << i; env.save(u, w); return { i, m: c.m }; }
      if (q.k === 'solve') { const c = g.cs; if (!c || at !== c.v) throw bad('이 마을의 사건을 먼저 맡아요', 409); if (c.m !== 7) throw bad('단서 세 개를 먼저 모아요', 409); if (+q.a !== CASES[c.k].a && !c.ok) return { wrong: 1 }; c.ok = 1; const n = NPCS[22 + c.k % 5], lv = Math.max(5, topLv(g) - 1), b = start('case', sideOf(u, n.team.length), { u: '', name: ['망토 쓴 손님', '놀란 버섯 배달꾼', '겁먹은 떠돌이', '열쇠 도둑', '가짜 약 장수', '굴뚝 도둑'][c.k], arm: 'neon', cur: 0, pick: null, team: n.team.map((s, i) => fighter({ i: 'n' + i, s, lv: Math.max(3, lv - (n.team.length - 1 - i)), sz: 1, sh: 0 })) }, { cv: c.v }); env.save(u, w); return { battle: view(b, u) }; }
      throw bad('모르는 요청이에요');
    },
    /* 새해 잔치: 세배, 연 잡기, 윷놀이, 소원 등불, 가게, 해맞이 북 */
    ny(u, q) {
      if (!nyOn()) throw bad('새해 잔치가 끝났어요', 409); const g = G(u), x = g.ny, w = env.wallet(u), l = L(u), ev = []; freeze(u);
      const near = (p, r) => { const px = q.x === undefined ? l.x : +q.x, pz = q.z === undefined ? l.z : +q.z; if (l.sy && Math.hypot(l.x - px, l.z - pz) > 40) throw bad('조금 더 가까이 가요', 409); if (!(Math.hypot(px - p.x, pz - p.z) < r)) throw bad('조금 더 가까이 가요', 409); }, sv = () => env.save(u, w), bok = (n) => { x.c = Math.min(999, x.c + n); };
      if (q.k === 'kite') { const n = +q.n, p = nyKites(day())[n]; if (!p) throw bad('없는 연이에요', 404); if (x.got.includes(n)) throw bad('이미 잡은 연이에요', 409); near(p, 19); x.got.push(n); const all = x.got.length === NY.n, c = 2 + (all ? 4 : 0); bok(c); w.coins += 6; const orb = all ? giveOrb(g, 2) : null; gainTr(g, all ? 40 : 8, ev); sv(); return { got: { c, coins: 6, left: NY.n - x.got.length, orb }, ev }; }
      near(NY.at, 22);
      if (q.k === 'bow') { if (x.gd === day()) throw bad('오늘 세배는 벌써 했어요. 내일 또 와요!', 409); x.gd = day(); x.days++; const hat = !x.hat; x.hat = 1; const c = 4 + Math.min(4, x.days - 1), coins = hat ? 100 : 30, orb = giveOrb(g, x.days % 3 === 0 ? 3 : 1); bok(c); w.coins += coins; gainTr(g, 25, ev); sv(); return { got: { c, coins, orb, hat, days: x.days }, ev }; }
      if (q.k === 'wish') { const n = +q.n; if (![0, 1, 2, 3].includes(n)) throw bad('없는 소원이에요', 404); if (x.wd === day()) throw bad('오늘 소원은 벌써 빌었어요. 내일 또 와요!', 409); x.wd = day(); if (n === 0) { g.pets.forEach((p) => heal(p)); g.med.salve = Math.min(20, (g.med.salve || 0) + 1); } else { const k = ['', 'lamp', 'star2', 'shiny'][n]; g.buf[k] = Math.max(now(), g.buf[k] || 0) + 15 * 60000; } bok(1); gainTr(g, 10, ev); sv(); return { n, ev }; }
      if (q.k === 'buy') { const id = String(q.id), v = Object.prototype.hasOwnProperty.call(NY.shop, id) && NY.shop[id]; if (!v) throw bad('없는 물건이에요', 404); if (x.c < v) throw bad('복주머니가 모자라요', 409); let orb = null; if (FURN[id]) { const h = g.home; if ((h.own[id] || 0) + h.it.filter((e) => e.k === id).length >= 12) throw bad('같은 물건은 12개까지예요', 409); h.own[id] = (h.own[id] || 0) + 1; } else if (id === 'orb') orb = giveOrb(g, rnd() < .25 ? 3 : 2); else if (id === 'med') { if ((g.med.salve || 0) >= 20) throw bad('가방이 가득해요 (20개까지)', 409); g.med.salve = Math.min(20, (g.med.salve || 0) + 3); } else g.buf.shiny = Math.max(now(), g.buf.shiny || 0) + 15 * 60000; x.c -= v; sv(); return { orb }; }
      /* 윷놀이: m 내 말 둘, f 할머니 말 둘 (0 출발 전, 20 도착), r 던져 놓은 윷 */
      if (q.k === 'yut') { if (!x.y) { x.y = { m: [0, 0], f: [0, 0], r: 0, p: x.yn < NY.yut ? 1 : 0 }; if (x.y.p) x.yn++; sv(); } return {}; }
      if (q.k === 'throw' || q.k === 'move') {
        const y = x.y; if (!y) throw bad('윷놀이를 먼저 시작해요', 409); const roll = () => { const r = rnd(); return r < .17 ? 1 : r < .5 ? 2 : r < .82 ? 3 : r < .94 ? 4 : 5; };
        if (q.k === 'throw') { if (y.r) throw bad('말을 먼저 옮겨요', 409); y.r = roll(); sv(); return { r: y.r }; }
        /* 같은 자리의 내 말은 업고 같이 가고, 상대 말이 있으면 잡아요 */
        const go = (A, B, i, r) => { const from = A[i], P = yutGo(from, r), to = P[P.length - 1], c = to !== 20 && B.includes(to); A.forEach((p, k) => { if (k === i || (from && p === from)) A[k] = to; }); if (c) B.forEach((p, k) => { if (p === to) B[k] = 0; }); return { i, r, from, P, c: c ? 1 : 0, more: r > 3 || c ? 1 : 0 }; }, done = (A) => A.every((p) => p === 20);
        const i = +q.i; if (!y.r) throw bad('윷을 먼저 던져요', 409); if (![0, 1].includes(i) || y.m[i] === 20) throw bad('그 말은 벌써 들어왔어요', 409);
        const log = [Object.assign({ w: 0 }, go(y.m, y.f, i, y.r))]; y.r = 0; let end = done(y.m) ? 1 : 0;
        if (!end && !log[0].more) for (let n = 0; n < 12; n++) { const r = roll(), sc = (k) => { if (y.f[k] === 20) return -9; const P = yutGo(y.f[k], r), to = P[P.length - 1]; return (to === 20 ? 6 : y.m.includes(to) ? 8 : [5, 10, 23].includes(to) ? 4 : 1) + y.f[k] / 40 + rnd() * 1.5; }, e = go(y.f, y.m, sc(0) >= sc(1) ? 0 : 1, r); log.push(Object.assign({ w: 1 }, e)); if (done(y.f)) { end = 2; break; } if (!e.more) break; }
        let got = null; if (end) { got = { win: end === 1 ? 1 : 0, c: y.p ? (end === 1 ? NY.win : NY.lose) : 0, coins: y.p && end === 1 ? 15 : 0 }; bok(got.c); w.coins += got.coins; if (end === 1) x.win++; if (y.p) gainTr(g, end === 1 ? 15 : 6, ev); x.y = null; } sv(); return { log, m: y.m, f: y.f, got, ev };
      }
      if (q.k === 'sun') {
        if (!g.pets.length) throw bad('함께 갈 친구가 필요해요', 409); if (g.pets.length >= 300) throw bad('친구가 너무 많아요. 몇 명을 놓아줘요', 409); if (!x.sun) { if (x.c < NY.sun) throw bad('복주머니가 모자라요', 409); x.c -= NY.sun; x.sun = 1; } if (g.en < 5) g.en = 5;
        const top = Math.max(...g.team.map((i) => g.pets.find((e) => e.i === i).lv)), s = mk('samjogo', Math.max(8, Math.min(50, top + (g.team.length > 1 ? 1 : 0))), { sz: 1.08, sh: rnd() < 1 / 25 ? 1 : 0 }), foe = wildFoe(s), f = foe.team[0]; f.boss = 1; f.max = f.hp = Math.round(f.max * (1 + Math.max(0, s.lv - 14) * .012) * [.5, .78, 1.12, 1.4, 1.7, 2][Math.min(5, g.team.length - 1)]); sv(); return { battle: view(start('legend', sideOf(u), foe, { wild: s, tries: 0, ny: 1 }), u) };
      }
      throw bad('모르는 요청이에요');
    },
    /* 크리스마스: 트리 선물, 잃어버린 선물, 사탕 가게, 고요한 밤의 종 */
    xmas(u, q) {
      if (!xmasOn()) throw bad('크리스마스 이벤트가 끝났어요', 409); const g = G(u), x = g.xm, w = env.wallet(u), l = L(u), ev = []; freeze(u);
      const near = (p, r) => { const px = q.x === undefined ? l.x : +q.x, pz = q.z === undefined ? l.z : +q.z; if (l.sy && Math.hypot(l.x - px, l.z - pz) > 40) throw bad('조금 더 가까이 가요', 409); if (!(Math.hypot(px - p.x, pz - p.z) < r)) throw bad('조금 더 가까이 가요', 409); }, sv = () => env.save(u, w);
      if (q.k === 'pick') { const n = +q.n, p = xgifts(day())[n]; if (!p) throw bad('없는 선물이에요', 404); if (x.got.includes(n)) throw bad('이미 찾은 선물이에요', 409); near(p, 8); x.got.push(n); const all = x.got.length === XM.n, c = 2 + (all ? 4 : 0); x.c = Math.min(999, x.c + c); w.coins += 6; const orb = all ? giveOrb(g, 2) : null; gainTr(g, all ? 40 : 8, ev); sv(); return { got: { c, coins: 6, left: XM.n - x.got.length, orb }, ev }; }
      near(XM.tree, 16);
      if (q.k === 'gift') { if (x.gd === day()) throw bad('오늘 선물은 벌써 받았어요. 내일 또 와요!', 409); x.gd = day(); x.days++; const hat = !x.hat; x.hat = 1; const c = 4 + Math.min(4, x.days - 1), coins = 30, orb = giveOrb(g, x.days % 3 === 0 ? 3 : 1); x.c = Math.min(999, x.c + c); w.coins += coins; g.med.salve = Math.min(20, (g.med.salve || 0) + 1); gainTr(g, 25, ev); sv(); return { got: { c, coins, orb, hat, days: x.days }, ev }; }
      if (q.k === 'buy') { const id = String(q.id), v = Object.prototype.hasOwnProperty.call(XM.shop, id) && XM.shop[id]; if (!v) throw bad('없는 물건이에요', 404); if (x.c < v) throw bad('눈꽃 사탕이 모자라요', 409); let orb = null; if (FURN[id]) { const h = g.home; if ((h.own[id] || 0) + h.it.filter((e) => e.k === id).length >= 12) throw bad('같은 물건은 12개까지예요', 409); h.own[id] = (h.own[id] || 0) + 1; } else if (id === 'orb') orb = giveOrb(g, rnd() < .25 ? 3 : 2); else if (id === 'med') { if ((g.med.salve || 0) >= 20) throw bad('가방이 가득해요 (20개까지)', 409); g.med.salve = Math.min(20, (g.med.salve || 0) + 3); } else g.buf.shiny = Math.max(now(), g.buf.shiny || 0) + 15 * 60000; x.c -= v; sv(); return { orb }; }
      if (q.k === 'bell') {
        if (!g.pets.length) throw bad('함께 갈 친구가 필요해요', 409); if (g.pets.length >= 300) throw bad('친구가 너무 많아요. 몇 명을 놓아줘요', 409); if (!x.bell) { if (x.c < XM.bell) throw bad('눈꽃 사탕이 모자라요', 409); x.c -= XM.bell; x.bell = 1; } if (g.en < 5) g.en = 5;
        const top = Math.max(...g.team.map((i) => g.pets.find((e) => e.i === i).lv)), s = mk('seongyarok', Math.max(8, Math.min(50, top + (g.team.length > 1 ? 1 : 0))), { sz: 1.08, sh: rnd() < 1 / 25 ? 1 : 0 }), foe = wildFoe(s), f = foe.team[0]; f.boss = 1; f.max = f.hp = Math.round(f.max * (1 + Math.max(0, s.lv - 14) * .012) * [.5, .78, 1.12, 1.4, 1.7, 2][Math.min(5, g.team.length - 1)]); sv(); return { battle: view(start('legend', sideOf(u), foe, { wild: s, tries: 0, xm: 1 }), u) };
      }
      throw bad('모르는 요청이에요');
    },
    /* 둘레의 야생 친구. 희귀할수록 드물어요 */
    look(u, q) {
      const l = L(u), g = G(u), t = now(), z = zoneAt(+q.x || 0, +q.z || 0), ms = env.spawnMs == null ? 7000 : env.spawnMs; if (!l.sy) { l.x = +q.x || 0; l.z = +q.z || 0; }
      const hz = !!HID[z]; if (z === 'secret' && !g.secret || hz && !g.hid.f[z]) throw bad('아직 갈 수 없는 곳이에요', 403);
      l.list = l.list.filter((s) => s.exp > t && Math.hypot(s.x - q.x, s.z - q.z) < 130);
      let add = l.list.length < 9 && t - l.last >= ms ? (l.list.length < 4 ? 4 - l.list.length : 1) : 0; if (add) l.last = t;
      let tryN = 0; const tl = lvOf(g)[0]; while (add-- > 0) {
        const an = rnd() * 6.283, d = 16 + rnd() * 45, x = +q.x + Math.cos(an) * d, y = +q.z + Math.sin(an) * d, sea = z !== 'secret' && !hz && seaAt(x, y); if (hz && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => hidOf(x + a, y + b) !== z || !hidOk(x + a, y + b))) { if (tryN++ < 40) add++; continue; } if (sea && Math.hypot(x, y) > SEA - 10) continue;
        const ev1 = !sea && z !== 'secret' && !hz ? [xmasOn() ? XMAS_IDS : 0, nyOn() ? NY_IDS : 0].filter(Boolean) : [], xm = ev1.length > 0 && rnd() < .42, ids = xm ? (ev1[1] && rnd() < .6 ? ev1[1] : ev1[0]).filter((id) => SP[id].rar < 4) : sea ? WILD_IDS.filter((id) => SP[id].type === 'water' && (SP[id].ride || SEAK.includes(id))) : WILD_IDS.filter((id) => (z === 'secret' ? SP[id].rar >= 2 : hz ? SP[id].rar >= 2 && !SECRET.includes(id) : !SECRET.includes(id))), lure = g.buf.lamp > t, wt = ids.map((id) => WEIGHT[SP[id].rar] * (lure ? [.45, 1.2, 2.6, 4, 1, 1][SP[id].rar] : 1) * (z === 'secret' ? (SECRET.includes(id) ? 6 : WEIGHT[SP[id].rar] ? 1 : 0) : hz ? ((z === 'sky' ? SP[id].ride === 'f' : SP[id].type === HID[z].t) ? 7 : .4) : xm ? 1 : SP[id].type === z ? 6 : .5) * (sea && SP[id].ride ? 2.5 : 1)); let r = rnd() * wt.reduce((a, b) => a + b, 0), id = ids[0]; for (let i = 0; i < ids.length; i++) { r -= wt[i]; if (r <= 0) { id = ids[i]; break; } }
        const rr = hz ? 430 : Math.hypot(q.x, q.z), far = Math.min(1, rr / 430) + Math.max(0, Math.min(1, (rr - 430) / 500)) * 1.2, lv = Math.max(2, Math.min(50, Math.round(int(2, 6) + SP[id].rar * 3 + far * 9 + Math.min(tl, 25) * .7 + (hz ? 6 : z === 'secret' ? 10 : 0))));
        if (z !== 'secret' && !hz && !sea && Math.hypot(x, y) > R1 - 15) continue; const p = mk(id, lv, { sh: rnd() < (g.buf.shiny > t ? 5 : 1) / 60 ? 1 : 0 }); l.list.push(Object.assign(p, { x: Math.round(x * 10) / 10, z: Math.round(y * 10) / 10, exp: t + 4 * 60000 }));
      }
      if (l.star && l.star.t < t) l.star = null; if (l.starAt === undefined) l.starAt = t + 50000; if (!l.star && t > l.starAt && g.fun.shoot < 10 && z !== 'secret' && !hz) { const a = rnd() * 6.283, d = 26 + rnd() * 16, x = +q.x + Math.cos(a) * d, y = +q.z + Math.sin(a) * d; if (Math.hypot(x, y) < R1 - 20) { l.star = { x: Math.round(x), z: Math.round(y), t: t + 80000 }; l.starAt = t + 180000; } }
      return { star: l.star ? { x: l.star.x, z: l.star.z } : null, list: l.list.map((s) => ({ i: s.i, s: s.s, lv: s.lv, sz: s.sz, sh: s.sh, x: s.x, z: s.z })), gates: GATES.map((_, i) => ((i === 5 && !g.secret) || ((i === LOBBY || i === 5 && !GARDEN) && !legendOn(t)) ? null : bossAt(i))) };
    },
    stop(u, q) {
      const n = Math.floor(+q.n), s = STOPS[n], g = G(u), w = env.wallet(u), ev = []; if (!s) throw bad('없는 정거장이에요', 404); if (g.stops[n] > now()) throw bad('아직 별빛을 모으는 중이에요', 409); if (n === STOPS.length - 1 && !g.secret) throw bad('없는 정거장이에요', 404);
      g.stops[n] = now() + 5 * 60000; const cap = ARMS[g.arm].en, a = g.en; g.en = Math.max(a, Math.min(cap, a + 10)); let orb = null; if (rnd() < .35) orb = giveOrb(g, rnd() < .06 ? 2 : rnd() < .25 ? 1 : 0); w.coins += 2; gainTr(g, 8, ev); count(g, 'stop'); env.save(u, w); return { got: { en: g.en - a, coins: 2, orb }, ev };
    },
    /* 바다 섬의 보물상자: 섬마다 하루 한 번 */
    isle(u, q) {
      const n = Math.floor(+q.n), s = ISLES[n], g = G(u), w = env.wallet(u), ev = []; if (!s) throw bad('없는 섬이에요', 404); if (!(near(u, s.x, s.z) < 25)) throw bad('섬에 먼저 가야 해요', 409);
      const I = g.fun.isl = g.fun.isl || []; if (I.includes(n)) throw bad('오늘은 이미 열었어요. 내일 또 와요!', 409); I.push(n);
      w.coins += 15; const orb = giveOrb(g, rnd() < .1 ? 3 : rnd() < .4 ? 2 : 1); gainTr(g, 30, ev); env.save(u, w); return { coins: 15, orb, ev };
    },
    /* 배틀 시작 */
    wild(u, q) { freeze(u); const l = L(u), k = l.list.findIndex((s) => s.i === q.i); if (k < 0) throw bad('친구가 이미 떠났어요', 404); const s = l.list.splice(k, 1)[0], b = start('wild', sideOf(u), wildFoe(s), { wild: s }); return { battle: view(b, u) }; },
    npc(u, q) { freeze(u); let n = NPCS[+q.n]; if (!n) throw bad('없는 훈련사예요', 404); if (n.rival) { const g = G(u); n = Object.assign({}, n, rivalAt(g.st.ch, topLv(g))); } else { const why = npcWhy(G(u), +q.n); if (why) throw bad(why, 409); n = Object.assign({}, n, { lv: npcLv(n, topLv(G(u))) }); } const b = start('npc', sideOf(u, n.team.length), { u: '', name: n.n, arm: n.champ || n.top ? 'bigstar' : n.lead > 4 || n.boss ? 'comet' : 'neon', cur: 0, pick: null, team: n.team.map((s, i) => fighter({ i: 'n' + i, s, lv: Math.max(3, n.lv - (n.team.length - 1 - i)), sz: 1, sh: 0 }, { k: 'atk', r: n.champ || n.top || n.lead > 4 ? 2 : n.lead !== undefined ? 1 : 0 })) }, { npc: +q.n, ru: n.lead === undefined ? -1 : n.lead }); const tf = tough(n); if (tf) b.s[1].team.forEach((x) => { x.hp = x.max = Math.round(x.max * tf[0]); x.atk *= tf[1]; }); return { battle: view(b, u) }; },
    act(u, q) {
      const l = L(u), b = l.b && battles.get(l.b); if (!b || b.over) throw bad('진행 중인 배틀이 없어요', 404); b.t = now(); const i = b.s[0].u === u ? 0 : 1, s = b.s[i], f = b.s[1 - i], c = cur(s); if (s.pick) throw bad('상대가 고르는 중이에요', 409); s.idle = 0;
      if (q.k === 'run') { if (LK[b.kind] || b.kind === 'cave') { b.over = true; wound(b); b.win = 2; b.ev[u] = { ev: [], coins: 0 }; say(b, { a: 'run', s: i }); } else done(b, 1 - i); return { battle: view(b, u, q.bn) }; }
      if (q.k === 'swap') { const j = +q.i; if (!s.team[j] || s.team[j].hp <= 0 || j === s.cur) throw bad('그 친구는 나올 수 없어요'); if (c.hp <= 0) { s.cur = j; b.tt = now(); say(b, { a: 'swap', s: i, i: j }); enter(b, i); return { battle: view(b, u, q.bn) }; } s.pick = { k: 'swap', i: j }; }
      else if (c.hp <= 0) throw bad('다음 친구를 먼저 불러 주세요', 409);
      else if (q.k === 'link') { if (!LK[b.kind]) throw bad(b.kind === 'cave' ? '동굴 지킴이는 이겨야 길을 열어 줘요' : '훈련사의 케스몬과는 링크할 수 없어요', 409); return link(b, u, i, Math.max(0, Math.min(3, Math.floor(+q.q || 0))), q.bn); }
      else { const k = Math.floor(+q.i), m = mvAt(b, c, k); if (!m) throw bad('없는 기술이에요'); if (k === 9 && c.oc > 0) throw bad('보주가 아직 빛을 모으고 있어요 (' + c.oc + '턴)', 409); if (m.c > c.en) throw bad('기운이 모자라요'); s.pick = { k: 'move', i: k }; }
      if (cur(f).hp <= 0) { s.pick = null; throw bad('상대가 다음 친구를 부르는 중이에요', 409); }
      if (!f.u) f.pick = ai(b, 1 - i); if (f.pick) resolve(b); return { battle: view(b, u, q.bn) };
    },
    /* 내 친구들 */
    team(u, q) { freeze(u); const g = G(u), n = ARMS[g.arm].slot, t = Array.isArray(q.team) ? q.team.map(String).filter((x, i, a) => a.indexOf(x) === i && g.pets.some((p) => p.i === x)).slice(0, n) : []; if (!t.length) throw bad('팀에는 한 명 이상 있어야 해요'); g.team = t; if (!t.includes(g.main)) g.main = t[0]; syncMain(u); env.save(u, env.wallet(u)); return {}; },
    main(u, q) { freeze(u); const g = G(u), p = own(u, q.i); g.main = p.i; if (!g.team.includes(p.i)) g.team = [p.i].concat(g.team).slice(0, ARMS[g.arm].slot); syncMain(u); env.save(u, env.wallet(u)); return {}; },
    free(u, q) { freeze(u); const g = G(u), p = own(u, q.i), w = env.wallet(u); if (SP[p.s].rep) throw bad('대표 케스몬은 놓아줄 수 없어요', 409); if (g.pets.length < 2) throw bad('마지막 친구예요', 409); take(g, p.i); w.coins += 1 + SP[p.s].rar; syncMain(u); env.save(u, w); return { coins: 1 + SP[p.s].rar }; },
    orb(u, q) { freeze(u); const g = G(u), o = g.orbs.find((x) => x.i === q.o); if (!o) throw bad('없는 보주예요', 404); if (q.i) { const p = own(u, q.i); if (!orbFit(p.s, o.k)) throw bad(ORBS[o.k] + '는 같은 속성 친구만 달 수 있어요', 409); g.orbs.forEach((x) => { if (x.on === q.i) x.on = ''; }); o.on = q.i; } else o.on = ''; env.save(u, env.wallet(u)); return {}; },
    merge(u, q) { const g = G(u), r = Math.floor(+q.r), a = g.orbs.filter((o) => !o.on && o.k === q.k && o.r === r).slice(0, 3); if (r >= 4 || a.length < 3) throw bad('같은 보주가 3개 있어야 합칠 수 있어요', 409); g.orbs = g.orbs.filter((o) => !a.includes(o)); const orb = giveOrb(g, r + 1, q.k); env.save(u, env.wallet(u)); return { orb }; },
    arms(u, q) { freeze(u); const g = G(u), w = env.wallet(u), a = ARMS[q.id]; if (!a) throw bad('없는 암즈예요', 404); if (!g.arms.includes(q.id)) { if (!a.cost) throw bad('레이드나 이야기에서만 얻을 수 있어요', 409); if (lvOf(g)[0] < a.tl) throw bad('트레이너 레벨 ' + a.tl + '부터 살 수 있어요', 409); if (w.coins < a.cost) throw bad('스타더스트가 모자라요', 409); w.coins -= a.cost; g.arms.push(q.id); } g.arm = q.id; g.team = g.team.slice(0, a.slot); if (!g.team.includes(g.main)) g.main = g.team[0]; env.save(u, w); return {}; },
    skin(u, q) { const g = G(u), n = (k, m) => Math.max(0, Math.min(m, Math.floor(+(q[k] === undefined ? g.look[k] : q[k]) || 0))); const l = { hair: n('hair', 5), fit: n('fit', 5), s: n('s', 5), c: n('c', 4) }; if ((l.c === 3 && !g.xm.hat) || (l.c === 4 && !g.ny.hat)) l.c = 2; if (q.g !== undefined || g.look.g !== undefined) l.g = n('g', 1); g.look = l; env.save(u, env.wallet(u)); return {}; },
    /* 다른 사람 */
    match(u, q) { if (q.off) { if (queue && queue.u === u) queue = null; return {}; } freeze(u); if (queue && queue.u !== u && now() - (queue.s || queue.t) < 5000) { const o = queue.u; queue = null; return { battle: view(pvp(u, o), u) }; } queue = { u, t: now(), s: now() }; return { queue: 0 }; },
    invite(u, q) { const l = live.get(String(q.to)); if (!l || now() - (l.sy || 0) > 12000 || q.to === u) throw bad('지금은 만날 수 없는 친구예요', 404); const kind = q.kind === 'trade' ? 'trade' : 'battle'; l.inbox = l.inbox.filter((i) => i.u !== u); l.inbox.push({ id: rid(), kind, u, n: env.wallet(u).name || u, till: now() + 30000 }); return {}; },
    answer(u, q) { const l = L(u), k = l.inbox.findIndex((i) => i.id === q.id); if (k < 0) throw bad('초대가 끝났어요', 404); const i = l.inbox.splice(k, 1)[0]; if (!q.yes) return {}; if (i.kind === 'trade') return { trade: tradeView(tradeNew(i.u, u), u) }; return { battle: view(pvp(i.u, u), u) }; },
    room(u, q) { const kind = q.kind === 'trade' ? 'trade' : 'battle'; for (const [k, v] of codes) if (v.u === u && v.kind !== 'raid' && v.kind !== 'cave') codes.delete(k); return { code: newCode(kind, u) }; },
    enter(u, q) { const k = String(q.code || ''), c = codes.get(k); if (c && c.u === u && c.kind !== 'cave') throw bad('내가 만든 방이에요. 친구가 이 번호를 넣어야 해요', 409); if (!c) throw bad('그 번호의 방이 없어요', 404); if (c.kind === 'cave') { const r = rooms.get(c.ref); if (!r) throw bad('그 번호의 방이 없어요', 404); freeze(u); caveJoin(r, u); return { cave: caveView(r, u) }; } if (c.kind === 'raid') { const r = rooms.get(c.ref); if (!r) throw bad('그 번호의 방이 없어요', 404); raidJoin(r, u); return { raid: raidView(r, u) }; } codes.delete(k); if (c.kind === 'trade') return { trade: tradeView(tradeNew(c.u, u), u) }; return { battle: view(pvp(c.u, u), u) }; },
    trade(u, q) {
      const l = L(u), r = l.tr && rooms.get(l.tr); if (!r) throw bad('교환이 끝났어요', 404); const i = r.p.indexOf(u), o = r.p[1 - i];
      if (q.k === 'close') { if (r.st === 'open') r.st = 'closed'; l.tr = ''; return {}; } if (r.st !== 'open') throw bad('교환이 끝났어요', 409);
      if (q.k === 'offer') { canTrade(G(u), own(u, q.i)); r.of[i] = q.i; r.ok = [false, false]; }
      else if (q.k === 'ok') { if (!r.of[0] || !r.of[1]) throw bad('둘 다 친구를 골라야 해요', 409); r.ok[i] = true;
        if (r.ok[0] && r.ok[1]) { r.p.forEach((x) => freeze(x)); const gs = r.p.map((x) => G(x)); r.p.forEach((x, k) => canTrade(gs[k], own(x, r.of[k]))); const ps = r.of.map((x, k) => take(gs[k], x)); r.got = [ps[1], ps[0]]; r.got.forEach((p, k) => { p.i = rid(); p.ot = env.wallet(r.p[1 - k]).name || ''; p.f = 0; gs[k].pets.push(p); dex(gs[k], p); if (gs[k].team.length < 3) gs[k].team.push(p.i); }); r.st = 'done'; r.p.forEach((x) => { syncMain(x); env.save(x, env.wallet(x)); }); } }
      return { trade: tradeView(r, u) };
    },
    /* 광장의 교환 상인: 하루에 한 번 */
    swapnpc(u, q) { const g = G(u), d = day(), want = WILD_IDS.filter((id) => SP[id].rar === 1 + (d % 2))[d * 7 % WILD_IDS.filter((id) => SP[id].rar === 1 + (d % 2)).length]; if (!q.i) return { offer: want, done: g.sw === d }; if (g.sw === d) throw bad('오늘은 벌써 교환했어요. 내일 또 와요!', 409); freeze(u); const p = own(u, q.i); canTrade(g, p); take(g, p.i); const n = mk(want, Math.max(5, p.lv), { ot: '교환 상인' }); g.pets.push(n); if (g.team.length < 3) g.team.push(n.i); dex(g, n); g.sw = d; syncMain(u); env.save(u, env.wallet(u)); return { got: n }; },
    raid(u, q) {
      const l = L(u); if (q.k === 'join') { freeze(u); const gate = +q.gate; if (!GATES[gate] || (gate === 5 && !G(u).secret)) throw bad('없는 레이드예요', 404); if ((gate === LOBBY || gate === 5 && !GARDEN) && !legendOn(now())) throw bad('전설 레이드는 지금 닫혀 있어요', 403); let r = null; if (!q.priv) for (const x of rooms.values()) if (x.boss && x.gate === gate && x.st === 'lobby' && !x.code && Object.keys(x.pl).length < x.cap) { r = x; break; } if (!r) r = raidNew(u, gate, !!q.priv); raidJoin(r, u); return { raid: raidView(r, u) }; }
      const r = l.r && rooms.get(l.r); if (!r || !r.pl[u]) throw bad('레이드가 끝났어요', 404); const p = r.pl[u], t = now(); r.t = t; if (r.st === 'fight') { raidPos(p, q, t); if (q.da && t - p.da > 1000) p.da = t - Math.max(0, Math.min(400, +q.da || 0)); }
      if (q.k === 'leave') { raidLeave(u); return {}; } if (q.k === 'start') { if (r.host !== u) throw bad('방장만 시작할 수 있어요', 403); if (r.st === 'lobby') raidStart(r); }
      else if (q.k === 'link') { const x = r.res && r.res[u]; if (!x || !(x.tries > 0)) throw bad('더 이상 링크할 수 없어요', 409); x.tries--; const g = G(u), a = ARMS[g.arm], qq = Math.max(0, Math.min(3, +q.q || 0)), s = r.boss.s, ok = qq > 0 && rnd() < Math.max(env.luck || 0, Math.min(.9, r.myth ? MYTH.rate * a.link * (a.type === SP[s].type ? 1.15 : 1) * [0, 1, 1.3, 1.65][qq] : [0, .29, .2, .13, .06][r.boss.tier] * a.link * [0, 1, 1.35, 1.8][qq])); if (ok) { x.tries = 0; x.pet = mk(s, r.boss.lv, { sh: rnd() < 1 / 20 ? 1 : 0, sz: Math.round((1 + rnd() * .35) * 100) / 100 }); g.pets.push(x.pet); if (g.team.length < 3) g.team.push(x.pet.i); dex(g, x.pet); count(g, 'catch', SP[s].type); if (r.myth) { g.myd[r.myth] = day(); g.n++; } env.save(u, env.wallet(u)); } return { ok, raid: raidView(r, u, q.rn) }; }
      else if (q.k === 'pos') { const o = r.st === 'fight' && r.atk.find((x) => x.id === +q.id); if (o && t >= o.at - 200) raidDmg(r, o, u, p.da && o.at - p.da > -400 && o.at - p.da < 650); }
      else if (q.k === 'hit' || q.k === 'guard') { raidTick(r); if (r.st !== 'fight') return { raid: raidView(r, u, q.rn) }; if (p.down > t) throw bad('다시 일어나는 중이에요', 409); if (p.cd > t + 80) throw bad('아직이에요', 429); if (q.k === 'guard') { p.gd = t + 2200; p.cd = t + 1500; rsay(r, { a: 'guard', u }); } else if (q.m === 3) { if (!orbOf(p.team[p.cur])) throw bad('보주를 단 친구만 쓸 수 있어요', 409); if (p.oc > t + 80) throw bad('보주가 아직 빛을 모으고 있어요', 429); p.cd = t + 1100; raidOrb(r, u); } else { const m = q.m === 2 ? 2 : q.m === 1 ? 1 : 0; if (m === 2 && p.sp < 100) throw bad('필살기가 아직 안 모였어요', 409); p.cd = t + [650, 1100, 1300][m]; raidHit(r, u, m); } }
      return { raid: raidView(r, u, q.rn) };
    },
    /* 전설의 동굴: 빛돌 → 소리 돌 → 지킴이 → 불기둥 길 → 전설 */
    cave(u, q) {
      const l = L(u), g = G(u); if (q.k === 'join') { const c = String(q.c || ''); if (!Object.prototype.hasOwnProperty.call(CAVES, c)) throw bad('없는 동굴이에요', 404); if (!g.co[c]) throw bad('바위가 입구를 막고 있어요', 403); freeze(u); let r = l.cv && rooms.get(l.cv); if (r && r.pl[u] && r.c === c && !r.pl[u].done && !q.priv) return { cave: caveView(r, u) }; /* 이제 막 시작한 열린 동굴이 있으면 같이 들어가요 */ const op = q.priv ? null : [...rooms.values()].find((x) => x.kind === 'cave' && x.c === c && !x.priv && x.st < 2 && !x.pl[u] && Object.keys(x.pl).length < CAVEN); if (op) { caveJoin(op, u); return { cave: caveView(op, u) }; } r = { id: rid(), t: now(), kind: 'cave', c, sd: day() % 9973, st: 0, gems: [], seq: song(), pl: {}, code: newCode('cave', u), priv: !!q.priv }; codes.get(r.code).ref = r.id; /* 번호는 언제나 있어요: 나중에 친구를 불러서 신화 레이드를 같이 해요 */ rooms.set(r.id, r); caveJoin(r, u); return { cave: caveView(r, u) }; }
      if (q.k === 'smash') { const c = String(q.c || ''); if (!TYPES.includes(c)) throw bad('없는 동굴이에요', 404); if (!caveReady(g, c)) throw bad('바위가 너무 단단해요', 403); g.co[c] = 1; env.save(u, env.wallet(u)); return {}; }
      if (q.k === 'leave') { freeze(u); caveLeave(u); return {}; }
      const r = l.cv && rooms.get(l.cv); if (!r || !r.pl[u]) throw bad('동굴 탐험이 끝났어요', 404); r.t = now(); let ok = 1;
      if (q.k === 'gem') { const n = Math.floor(+q.n); if (r.st !== 0 || !(n >= 0 && n < 3)) throw bad('벌써 문이 열렸어요', 409); { const p = cmaze(r.c, r.sd).gems[n]; if (Math.hypot(r.pl[u].x - p[0], r.pl[u].z - p[1]) > 26) throw bad('조금 더 가까이 가요', 409); } if (!r.gems.includes(n)) r.gems.push(n); if (r.gems.length > 2) r.st = 1; }
      else if (q.k === 'song') { if (r.st !== 1) throw bad('벌써 문이 열렸어요', 409); ok = Array.isArray(q.a) && q.a.length === r.seq.length && r.seq.every((v, i) => v === +q.a[i]) ? 1 : 0; if (ok) r.st = 2; else r.seq = song(); }
      else if (q.k === 'fight') { if (r.st !== 2) throw bad('지킴이가 길을 비켜 줬어요', 409); freeze(u); const top = Math.max(...g.team.map((i) => g.pets.find((x) => x.i === i).lv)), f = fighter({ i: 'cg', s: CGUARD[r.c], lv: Math.max(5, Math.min(LV, top + 4)), sz: 1.3, sh: 0 }); f.max = f.hp = Math.round(f.max * (1.35 + .3 * Math.min(3, g.team.length - 1))); return { battle: view(start('cave', sideOf(u), { u: '', name: '동굴 지킴이', arm: '', team: [f], cur: 0, pick: null }), u) }; }
      else if (q.k === 'bell') { if (r.st !== 3) throw bad('아직 종을 울릴 수 없어요', 409); r.st = 4; }
      else if (q.k === 'join2') { const on = caveRaid(r); if (!on) throw bad('레이드가 벌써 끝났어요', 409); if (on.st !== 'lobby' && !on.pl[u]) throw bad('벌써 싸우고 있어요. 끝날 때까지 기다려요!', 409); freeze(u); if (!on.pl[u]) raidJoin(on, u); return { raid: raidView(on, u), cave: caveView(r, u) }; }
      else if (q.k === 'legend') { if (r.st !== 4) throw bad('아직 신전 문이 닫혀 있어요', 409); if (r.pl[u].done) throw bad('전설은 다시 잠들었어요', 409); freeze(u); const on = mythRaid(r, 'ld'); if (on && (on.st === 'lobby' || on.pl[u])) { if (!on.pl[u]) raidJoin(on, u); return { raid: raidView(on, u), cave: caveView(r, u) }; } return newRaid(r, u, r.pl[u].lg, legLv([u]), 1); }
      else if (q.k === 'trace' || q.k === 'myth') {
        const me = r.pl[u], m = r.mt, on = mythRaid(r); if (r.st !== 4) throw bad('아직 신화의 기운이 느껴지지 않아요', 409);
        if (q.k === 'myth' && on) { if (on.st !== 'lobby') throw bad('벌써 싸우고 있어요. 끝날 때까지 기다려요!', 409); freeze(u); if (!on.pl[u]) raidJoin(on, u); return { raid: raidView(on, u), cave: caveView(r, u) }; }
        const at = m.p[m.n]; if (Math.hypot(me.x - at[0], me.z - at[1]) > 26) throw bad('조금 더 가까이 가요', 409);
        if (q.k === 'trace') { if (m.n >= MTN) throw bad('흔적을 모두 찾았어요', 409); m.n++; r.tby = L2(u).name || ''; }
        else { if (m.n < MTN) throw bad('흔적을 먼저 찾아야 해요', 409); freeze(u); return newRaid(r, u, m.s, LV, 0); }
      }
      else throw bad('모르는 요청이에요'); return { ok, cave: caveView(r, u) };
    },
    /* 우리 집: 쓰다듬기, 밥, 꾸미기, 빛나무 선물 */
    /* 낚시 · 보물 · 별똥별 · 별고리 · 오늘의 할 일 · 출석 · 칭호 */
    fun(u, q) {
      const g = G(u), f = g.fun, l = L(u), w = env.wallet(u), t = now(), ev = [], got = { coins: 0 }, at = (p, r) => Math.hypot(+q.x - p.x, +q.z - p.z) <= r;
      if (q.k === 'claim') { const n = Math.floor(+q.n), m = today3(f.d)[n]; if (!m || f.got.includes(n)) throw bad('이미 받았어요', 409); if ((f.c[m[0]] || 0) < m[1]) throw bad('아직 할 일이 남았어요', 409); f.got.push(n); got.coins = 20; gainTr(g, 15, ev); if (f.got.length === 3) got.orb = giveOrb(g, rnd() < .4 ? 2 : 1); }
      else if (q.k === 'stamp') { if (f.sd === day()) throw bad('오늘 도장은 찍었어요', 409); f.sd = day(); got.coins = STAMP[f.sn % 7]; f.sn++; got.stamp = f.sn; if (f.sn % 7 === 0) got.orb = giveOrb(g, 2); }
      else if (q.k === 'dig') { const n = Math.floor(+q.n), p = digs(f.d)[n]; if (!p || f.dug.includes(n)) throw bad('벌써 파낸 자리예요', 409); if (!at(p, 7)) throw bad('조금 더 가까이 가요', 409); f.dug.push(n); f.t.dig++; got.coins = int(4, 12); if (rnd() < .3) got.orb = giveOrb(g, rnd() < .25 ? 2 : rnd() < .5 ? 1 : 0); gainTr(g, 6, ev); count(g, 'dig'); }
      else if (q.k === 'cast') { freeze(u); if (!PONDS.some((p) => at(p, 14))) throw bad('낚시터가 아니에요', 409); l.fish = { t, d: int(1600, 4600) }; return { bite: l.fish.d }; }
      else if (q.k === 'reel') { const c = l.fish, e = c ? t - c.t - c.d : -1; l.fish = null; if (!c || e < -250 || e > 2600) return { got: null }; f.fish++; f.t.fish++; count(g, 'fish');
        if (f.fish <= 12 && rnd() < .4) { const r = rnd(), k = r < .03 ? 3 : r < .16 ? 2 : r < .45 ? 1 : 0, P = WILD_IDS.filter((s) => SP[s].type === 'water' && SP[s].rar === k && !SECRET.includes(s)), s = pick(P.length ? P : WILD_IDS.filter((x) => SP[x].type === 'water' && SP[x].rar < 2)), p = mk(s, int(4, Math.max(6, Math.min(30, lvOf(g)[0] + 4))), { sh: rnd() < 1 / 40 ? 1 : 0 }); g.pets.push(p); if (g.team.length < 3) g.team.push(p.i); got.first = dex(g, p); g.n++; got.pet = p; count(g, 'catch', 'water'); }
        else if (f.fish <= 12 && rnd() < .14) got.orb = giveOrb(g, 1); else got.coins = f.fish <= 12 ? int(2, 7) : 1; gainTr(g, 5, ev); }
      else if (q.k === 'shoot') { const s = l.star; if (!s || s.t < t) throw bad('별똥별이 사라졌어요', 409); if (!at(s, 8)) throw bad('조금 더 가까이 가요', 409); l.star = null; f.shoot++; f.t.shoot++; got.coins = int(6, 12); count(g, 'shoot'); }
      else if (q.k === 'go') { if (!at(RACE, 14)) throw bad('출발선으로 가야 해요', 409); l.race = t; return {}; }
      else if (q.k === 'goal') { const s = l.race ? (t - l.race) / 1000 : 0; l.race = 0; if (s < 14 || s > 240) throw bad('기록을 잴 수 없었어요', 409); got.s = Math.round(s * 10) / 10; got.best = !f.t.best || got.s < f.t.best; if (got.best) f.t.best = got.s; got.medal = s <= 45 ? 3 : s <= 75 ? 2 : 1; got.coins = f.race < 3 ? [0, 6, 12, 20][got.medal] : 1; f.race++; gainTr(g, 8, ev); count(g, 'race'); }
      else if (q.k === 'title') { if (q.id && !(Object.prototype.hasOwnProperty.call(BADGES, q.id) && BADGES[q.id][3](me(u)))) throw bad('아직 얻지 못한 칭호예요', 409); g.title = q.id || ''; }
      else throw bad('모르는 요청이에요');
      w.coins = (w.coins || 0) + got.coins; env.save(u, w); return { got, ev };
    },
    /* 스타더스트 상점 */
    shop(u, q) {
      freeze(u); const it = Object.prototype.hasOwnProperty.call(SHOP, q.id) && SHOP[q.id], g = G(u), w = env.wallet(u), t = now(), ev = [], got = {}; if (!it) throw bad('없는 물건이에요', 404); const cost = it[4] ? candyCost(q.id, own(u, q.i).lv) : it[1]; if ((w.coins || 0) < cost) throw bad('스타더스트가 모자라요', 409);
      if (q.id === 'potion') { const cap = ARMS[g.arm].en; if (g.en >= cap) throw bad('빛이 이미 가득해요', 409); g.en = cap; g.enT = t; }
      else if (it[4]) { const p = own(u, q.i), a = p.lv; if (a >= LV) throw bad('이미 만렙(50)이에요!', 409); if (a >= CLV) throw bad('별사탕은 Lv.' + CLV + '까지만 먹을 수 있어요. 이제 배틀로 키워요!', 409); if (!g.cdy || g.cdy.d !== day()) g.cdy = { d: day(), n: 0 }; if (g.cdy.n >= CDAY) throw bad('별사탕은 하루에 ' + CDAY + '번까지예요. 내일 또 먹어요!', 409); g.cdy.n++; p.lv = Math.min(CLV, a + it[4]); if (p.lv >= LV) p.xp = 0; else p.xp = Math.min(p.xp, petNeed(p.lv) - 1); ev.push({ up: p.i, s: p.s, lv: p.lv }); }
      else if (q.id === 'orbbox') { const r = rnd(); got.orb = giveOrb(g, r < .03 ? 3 : r < .4 ? 2 : r < .75 ? 1 : 0); }
      else if (q.id === 'egg') { const L0 = WILD_IDS.filter((s) => SP[s].rar < 4 && !SECRET.includes(s)), r = rnd(), k = r < .08 ? 3 : r < .35 ? 2 : r < .7 ? 1 : 0, P = L0.filter((s) => SP[s].rar === k), p = mk(pick(P.length ? P : L0), 5, { sh: rnd() < 1 / 20 ? 1 : 0, f: 10 }); g.pets.push(p); if (g.team.length < 3) g.team.push(p.i); got.first = dex(g, p); g.n++; got.pet = p; }
      else g.buf[q.id] = Math.max(t, g.buf[q.id] || 0) + (q.id === 'star2' ? 15 : 10) * 60000;
      w.coins -= cost; env.save(u, w); return { got, ev };
    },
    home(u, q) {
      const g = G(u), w = env.wallet(u), h = g.home, ev = [], cap = (v) => Math.max(-HOME.r, Math.min(HOME.r, Math.round((+v || 0) * 10) / 10)); if (h.d !== day()) { h.d = day(); h.pat = {}; h.fd = {}; } let got = null;
      if (q.k === 'pat') { const p = own(u, q.i), n = h.pat[p.i] || 0; if (n >= 3) throw bad('오늘은 충분히 쓰다듬었어요. 기분이 최고래요!', 409); h.pat[p.i] = n + 1; p.f = Math.min(100, p.f + 2); count(g, 'heart'); }
      else if (q.k === 'feed') { freeze(u); const p = own(u, q.i), f = Object.prototype.hasOwnProperty.call(FOOD, q.f) && FOOD[q.f]; if (!f) throw bad('없는 간식이에요', 404); if (w.coins < f[1]) throw bad('스타더스트가 모자라요', 409); w.coins -= f[1]; p.f = Math.min(100, p.f + f[2] * 2); h.fd = h.fd || {}; const n = h.fd[p.i] || 0; h.fd[p.i] = n + 1; if (n < 3 && p.lv < CLV) gainPet(g, p, f[3] * 6, ev); /* 경험치는 하루 세 번, Lv.30까지. 친밀도는 언제나 올라요 */ count(g, 'feed', 'heart'); }
      else if (q.k === 'buy') { const f = Object.prototype.hasOwnProperty.call(FURN, q.id) && FURN[q.id]; if (!f) throw bad('없는 물건이에요', 404); if (f[3]) throw bad((f[4] ? '떡국 할머니' : '산타 할아버지') + '에게서만 받을 수 있어요', 409); if (w.coins < f[1]) throw bad('스타더스트가 모자라요', 409); if ((h.own[q.id] || 0) + h.it.filter((x) => x.k === q.id).length >= 12) throw bad('같은 물건은 12개까지예요', 409); w.coins -= f[1]; h.own[q.id] = (h.own[q.id] || 0) + 1; }
      else if (q.k === 'put') { if (!Object.prototype.hasOwnProperty.call(FURN, q.id) || !(h.own[q.id] > 0)) throw bad('가진 물건이 없어요', 409); if (h.it.length >= 60) throw bad('마당이 꽉 찼어요', 409); const n = FURN[q.id][2], ck = (v, m) => Math.max(-m, Math.min(m, cap(v))); h.own[q.id]--; h.it.push({ i: rid(), k: q.id, x: n ? ck(q.x, 8.4) : cap(q.x), z: n ? ck(q.z, 5.4) : cap(q.z), r: Math.round((+q.r || 0) * 100) / 100 }); }
      else if (q.k === 'skin') { const n = +q.n, v = +q.v; if (![0, 1, 2].includes(n) || ![0, 1, 2, 3, 4].includes(v)) throw bad('없는 색이에요', 404); h.sk = h.sk || [0, 0, 0]; if (h.sk[n] === v) throw bad('지금 쓰고 있는 색이에요', 409); if (w.coins < SKIN) throw bad('스타더스트가 모자라요', 409); w.coins -= SKIN; h.sk[n] = v; }
      else if (q.k === 'heal') { freeze(u); const L = g.pets.filter((p) => hurtOf(p) > 0).map((p) => p.i); g.pets.forEach(heal); if (!L.length) throw bad('다친 친구가 없어요. 모두 건강해요!', 409); got = { heal: L }; }
      else if (q.k === 'bring') { const L = [...new Set(Array.isArray(q.i) ? q.i : [])]; if (L.length > 2) throw bad('두 명까지 데려올 수 있어요', 409); if (!L.every((i) => { const p = g.pets.find((x) => x.i === i); return p && homeOk(p); })) throw bad('작은 친구만 데려올 수 있어요', 409); h.in = L; }
      else if (q.k === 'nap') { if (h.nap === day()) throw bad('오늘은 벌써 푹 잤어요. 내일 또 자요!', 409); h.nap = day(); g.pets.forEach(heal); g.en = Math.max(g.en, ARMS[g.arm].en); g.pets.forEach((p) => { if (g.team.includes(p.i)) p.f = Math.min(100, p.f + 1); }); }
      else if (q.k === 'take') { const j = h.it.findIndex((x) => x.i === q.i); if (j < 0) throw bad('그 물건을 찾지 못했어요', 404); const it = h.it.splice(j, 1)[0]; h.own[it.k] = (h.own[it.k] || 0) + 1; }
      else if (q.k === 'gift') { if (h.gift === day()) throw bad('빛나무가 쉬고 있어요. 내일 또 열려요!', 409); h.gift = day(); w.coins += 15; got = { coins: 15, orb: rnd() < .4 ? giveOrb(g, rnd() < .2 ? 1 : 0) : null }; }
      else throw bad('모르는 요청이에요'); env.save(u, w); return { ev, got };
    },
    /* 진화 장면을 다 봤어요 */
    evo(u, q) { const g = G(u); (Array.isArray(q.i) ? q.i : [q.i]).slice(0, 300).forEach((i) => { const p = g.pets.find((x) => x.i === i); if (p) p.e = stageOf(p.s, p.lv); }); env.save(u, env.wallet(u)); return {}; },
    /* 숨겨진 곳 */
    secret(u, q) { const g = G(u), w = env.wallet(u), ev = []; if (Math.hypot(+q.x - HOLE.x, +q.z - HOLE.z) > 9) throw bad('아무 일도 일어나지 않았어요', 409); const first = !g.secret; let orb = null; if (first) { g.secret = 1; orb = giveOrb(g, 3); gainTr(g, 80, ev); w.coins += 50; env.save(u, w); } return { first, orb, ev, x: SX, z: 40 }; },
    /* 히든맵: 신호등 누르기(sig), 들어가기(in), 숨은 것 찾기(get), 보물(chest) */
    hid(u, q) {
      const k = Object.prototype.hasOwnProperty.call(HID, q.k) ? q.k : '', H = HID[k], g = G(u), w = env.wallet(u), l = L(u), n = Math.floor(+q.n), ev = [], at = (x, z, r) => { if (!(near(u, x, z) < r)) throw bad('조금 더 가까이 가요', 409); }, sv = () => env.save(u, w); if (!H) throw bad('없는 곳이에요', 404);
      if (q.a === 'sig') { const s = SIG[n]; if (k !== 'flip' || !s) throw bad('없는 신호등이에요', 404); at(s.x, s.z, 14); if (g.hid.open) return { ok: true, n: 4, open: 1 }; const ok = s.b === g.hid.sq + 1; g.hid.sq = ok ? g.hid.sq + 1 : s.b === 1 ? 1 : 0; if (g.hid.sq === SIG.length) g.hid.open = 1; sv(); return { ok, n: g.hid.sq, open: g.hid.open }; }
      if (q.a === 'in') {
        at(H.gate.x, H.gate.z, k === 'sky' ? 45 : 26); if (k === 'sky' && !(l.y > 48)) throw bad('더 높이 올라가야 해요', 409); if (k === 'flip' && !g.hid.open) throw bad('아직 닫혀 있어요', 403);
        const first = !g.hid.f[k]; let orb = null; if (first) { g.hid.f[k] = 1; orb = giveOrb(g, 3, H.t); gainTr(g, 80, ev); w.coins += 50; } l.x = H.x + H.start[0]; l.z = H.z + H.start[1]; l.list = []; sv(); return { first, orb, ev, x: l.x, z: l.z };
      }
      if (!g.hid.f[k]) throw bad('아직 갈 수 없는 곳이에요', 403); const got = g.hid.got[k] = g.hid.got[k] || [];
      if (q.a === 'get') { const p = H.it[n]; if (!p) throw bad('없는 거예요', 404); if (got.includes(n)) throw bad('이미 찾았어요', 409); at(H.x + p[0], H.z + p[1], 9);
        /* 바람 종은 다섯 개를 시간 안에 모두 울려야 해요 */
        if (k === 'sky') { if (!l.rg || now() - l.rg.t > BELL + 6000) l.rg = { t: now(), n: [] }; if (!l.rg.n.includes(n)) l.rg.n.push(n); const c = l.rg.n.length; if (c < H.it.length) return { got, ring: c, ev }; l.rg = null; got.push(...H.it.map((_, i) => i)); gainTr(g, 30, ev); sv(); return { got, ring: c, ev }; } if (k === 'flip' && n !== got.length) throw bad((5 - got.length) + '번부터 찾아요. 여기는 거꾸로니까요!', 409); got.push(n); gainTr(g, 6, ev); sv(); return { got, ev }; }
      if (q.a === 'chest') { if (g.hid.c[k] === day()) throw bad('오늘은 이미 열었어요. 내일 또 와요!', 409); if (got.length < H.it.length) throw bad('아직 다 못 찾았어요', 409); at(H.x + H.chest[0], H.z + H.chest[1], 12); g.hid.c[k] = day(); w.coins += 20; const orb = giveOrb(g, rnd() < .25 ? 3 : 2, H.t); gainTr(g, 40, ev); sv(); return { coins: 20, orb, ev }; }
      throw bad('모르는 요청이에요');
    },
    story(u, q) {
      const w = env.wallet(u), g = G(u), st = g.st, d = STORY[st.ch]; if (!d) throw bad('이야기를 모두 끝냈어요', 409); if (+q.ch !== st.ch) throw bad('이미 지나간 이야기예요', 409); const p = storyPub(g);
      if (q.act === 'start') { if (!st.on) { g.st = { ch: st.ch, on: true, c: {}, g: false }; env.save(u, w); } return {}; }
      if (q.act === 'meet') { if (!st.on || +q.n !== d.by || !d.m.some((x) => x[0] === 'meet')) throw bad('지금 찾는 사람이 아니에요', 409); count(g, 'meet'); env.save(u, w); return {}; }
      if (q.act === 'guard') { if (!p.guard) throw bad('아직 수호자를 만날 수 없어요', 409); if (q.zone !== d.zone) throw bad('수호자가 있는 지역으로 가야 해요', 409); freeze(u); if (g.en < 5) g.en = 5; const top = Math.max(...g.team.map((i) => g.pets.find((x) => x.i === i).lv)), s = mk(d.g, Math.max(6, Math.min(6 + st.ch * 3, top + 1)), { sz: 1.15 }); return { battle: view(start('guard', sideOf(u), wildFoe(s), { wild: s, tries: 0 }), u) }; }
      if (q.act === 'claim') { if (!p.claim) throw bad('아직 임무가 남았어요', 409); w.coins += d.coins; const tm = g.team.map((i) => g.pets.find((x) => x.i === i)).filter(Boolean), mp = st.ch % 6 === 0 || d.arms || !tm.length ? g.pets.find((x) => x.i === g.main) || g.pets[0] : tm[st.ch % tm.length], orb = giveOrb(g, d.orb, mp ? SP[mp.s].type : ''), ev = []; let arms = ''; if (d.arms && !g.arms.includes(d.arms)) { g.arms.push(d.arms); arms = d.arms; } gainTr(g, 50 + 20 * st.ch, ev); g.en = Math.max(g.en, ARMS[g.arm].en); g.st = { ch: st.ch + 1, on: false, c: {}, g: false }; env.save(u, w); return { coins: d.coins, orb, arms, ev }; }
      throw bad('모르는 요청이에요');
    },
  };
  function capture(b, u, i) { // 새 친구 맞이하기 (링크 성공, 또는 전설이 마음을 인정했을 때)
    const g = G(u), w = env.wallet(u), s = b.wild, d = SP[s.s], ev = [], lg = b.kind === 'legend', guard = b.kind === 'guard', keep = !(lg && b.rest); let p = null, first = false, coins = 0, orb = null, candy = 0, bok = 0, morph = '';
    /* 아주 가끔(200번에 한 번) 새 친구가 같은 타입의 전설로 변해요. 크리스마스 친구는 성야록, 새해 친구는 삼족오가 돼요 */
    if (!lg && !guard && d.rar < 4 && rnd() < (env.morph == null ? 1 / 200 : env.morph)) { morph = s.s; s.s = d.ny ? 'samjogo' : d.xm ? 'seongyarok' : pick(legendsOf(d.type)); }
    if (keep) { p = mk(s.s, s.lv, { sz: s.sz, sh: s.sh, f: lg ? 20 : 0 }); g.pets.push(p); if (g.team.length < 3) g.team.push(p.i); first = dex(g, p); g.n++; count(g, 'catch', d.type); coins = first ? [5, 8, 15, 30, 60, 100][SP[s.s].rar] : 1; } else coins = 10;
    if (d.ny) { const c = lg || !nyOn() ? 0 : 2 + d.rar; if (c) { g.ny.c = Math.min(999, g.ny.c + c); bok = c; } } else if (d.xm && xmasOn()) candy = lg ? 0 : 2 + d.rar; if (candy) g.xm.c = Math.min(999, g.xm.c + candy); if (lg && b.ny) { g.ny.sun = Math.max(0, g.ny.sun - 1); orb = giveOrb(g, 3); coins += 60; } else if (lg && b.xm) { g.xm.bell = Math.max(0, g.xm.bell - 1); orb = giveOrb(g, 3); coins += 60; } else if (lg) { g.cv[b.cave] = (g.cv[b.cave] || 0) + 1; if (g.cvd[b.cave] !== day()) { g.cvd[b.cave] = day(); orb = giveOrb(g, 2 + (rnd() < .3 ? 1 : 0)); coins += 40; } count(g, 'c' + b.cave, 'legend'); const r = rooms.get(L(u).cv); if (r && r.pl[u]) r.pl[u].done = 1; }
    w.coins += coins; gainTr(g, 14 + d.rar * 12 + (first ? 10 : 0), ev); b.s[i].team.forEach((x) => { const q = g.pets.find((z) => z.i === x.i); if (q) gainPet(g, q, 6 + s.lv * (lg ? 5 : 2), ev); }); if (guard) g.st.g = true; b.over = true; wound(b); b.win = i; b.t = now(); b.ev[u] = { ev, coins, orb, pet: p, first, guard, legend: lg ? s.s : '', candy, bok, morph }; env.save(u, w);
  }
  function link(b, u, i, qq, bn) { // 암즈의 빛으로 마음을 이어요. 약해질수록, 정확할수록 잘 돼요
    const g = G(u), w = env.wallet(u), f = cur(b.s[1 - i]), s = b.wild, a = ARMS[g.arm], d = SP[s.s]; if (g.pets.length >= 300) throw bad('친구가 너무 많아요. 몇 명을 놓아줘요', 409);
    if (g.en < 1) throw bad('암즈의 빛이 없어요. 별똥 정거장에 들러요!', 409); if (g.en >= a.en) g.enT = now(); g.en--;
    if (qq >= 2) count(g, 'nice'); const lg = b.kind === 'legend', guard = b.kind === 'guard' || lg; if (guard) b.tries++;
    const rate = (lg ? .04 + .02 * b.tries : guard ? .25 + .1 * b.tries : RATE[d.rar]) * (1 + 1.3 * (1 - f.hp / f.max)) * a.link * (f.fx ? (f.fx.k === 'sleep' || f.fx.k === 'ice' ? 1.35 : 1.15) : 1) * (a.type === d.type ? 1.15 : 1) * [0, 1, 1.3, 1.65][qq] * (g.dex[s.s] ? 1 : 1.1), ok = qq > 0 && rnd() < Math.max(env.luck || 0, Math.min(.96, rate));
    say(b, { a: 'link', s: i, q: qq, ok, sh: ok ? 3 : qq ? int(0, 2) : 0 });
    if (ok) { capture(b, u, i); return { battle: view(b, u, bn) }; }
    if (!guard && qq && f.hp > f.max * .3 && rnd() < .05 + d.rar * .02) { b.over = true; wound(b); b.win = 2; b.ev[u] = { ev: [], coins: 0, fled: 1 }; say(b, { a: 'flee', s: 1 - i }); env.save(u, w); return { battle: view(b, u, bn) }; }
    const m = ai(b, 1 - i); b.s.forEach((x) => { cur(x).gd = false; }); hit(b, 1 - i, m.i); endTurn(b); b.turn++; after(b); env.save(u, w); return { battle: view(b, u, bn) };
  }
  function call(u, act, q) {
    if (!Object.prototype.hasOwnProperty.call(A, act)) throw bad('없는 주소예요', 404); const w = env.wallet(u); q = q || {};
    if (act !== 'me' && act !== 'skin' && !SP[w.mascot]) throw bad('케스몬을 먼저 골라 주세요'); const r = A[act](u, q);
    if (act === 'sync') { const l = L(u); if (r.battle && r.battle.over && l.bo !== r.battle.id) { l.bo = r.battle.id; r.me = me(u); } else if (r.raid && r.raid.res && l.ro !== r.raid.id) { l.ro = r.raid.id; r.me = me(u); } else if (r.trade && r.trade.st === 'done' && l.to !== r.trade.id) { l.to = r.trade.id; r.me = me(u); } } else r.me = me(u);
    return r;
  }
  /* 회장이 주는 신화 선물: 아직 없는 신화 가운데 아무나 하나. 선물 번호마다 한 번만 */
  function giftMyth(u, no, lv = LV) {
    const g = G(u); g.gf = g.gf || [];
    if (g.gf.includes(no)) { // 먼저 50레벨로 준 선물은 신화는 그대로 두고 레벨만 한 번 맞춰요
      if (g.gf.includes(no + ':' + lv) || lv >= LV) return null; g.gf.push(no + ':' + lv); const q = g.pets.filter((p) => SP[p.s] && SP[p.s].rar === 5 && p.lv === LV).pop(); if (q) { q.lv = lv; q.xp = 0; q.e = Math.min(q.e || 0, stageOf(q.s, lv)); const d = g.dex[q.s]; if (d && d[0] === 1) d[1] = lv; } return q || { i: '' };
    }
    const all = Object.keys(SP).filter((s) => SP[s].rar === 5), left = all.filter((s) => !g.pets.some((p) => p.s === s)), L2 = left.length ? left : all, p = mk(L2[Math.min(L2.length - 1, Math.floor(rnd() * L2.length))], lv);
    g.gf.push(no, no + ':' + lv); g.pets.push(p); if (g.team.length < 3) g.team.push(p.i); dex(g, p); return p;
  }
  /* 선물한 신화를 다른 신화로 한 번만 바꿔요. 레벨, 팀 자리, 보주는 그대로예요. 레이드로 얻은 50레벨 신화는 안 건드려요 */
  function swapMyth(u, no, ids, lv) {
    const g = G(u); g.gf = g.gf || []; if (g.gf.includes(no)) return null; g.gf.push(no);
    const q = g.pets.filter((p) => SP[p.s] && SP[p.s].rar === 5 && p.lv < LV).sort((a, b) => b.lv - a.lv).pop(); if (q && ids.includes(q.s)) return q;
    const left = ids.filter((s) => !g.pets.some((p) => p.s === s)), L2 = left.length ? left : ids, s = pick(L2);
    if (!q) { const p = mk(s, lv); g.pets.push(p); if (g.team.length < 3) g.team.push(p.i); dex(g, p); return p; }
    const o = q.s; q.s = s; q.e = stageOf(s, q.lv); if (g.dex[o] && g.dex[o][0] <= 1 && !g.pets.some((p) => p.s === o)) delete g.dex[o]; dex(g, q); return q;
  }
  return { call, G, me, live, battles, rooms, codes, L, giftMyth, swapMyth };
}
return { HID, BELL, SIG, SKYI, skyB, skyR, skyArc, hidH, hidOf, hidOk, hidFloor, TOUGH, WALL, needS, stonesOf, NY, NY_IDS, nyDate, nyKites, kiteAt, yutGo, YUT, XM, XMAS_IDS, xmDate, xgifts, BLD, SPOT, MED, CASES, caseOf, TOWNS, FOLK, BADGE, RULE, inTown, townAt, roadDa, npcLv, PONDS, RACE, RINGS, digs, DAILY, STAMP, BADGES, LV, SHOP, SP, REPS, WILD_IDS, SECRET, FX, SFX, SK, TRAIT, CAVES, croom, cmaze, ghostAt, mythAt, mythMv, CGUARD, legendsOf, mythsOf, MYTH, LEGD, CAVEN, VER, RLV, CLV, CDAY, candyCost, HOME, FURN, SKIN, FOOD, heartOf, rivalAt, RAR, RCOL, TYPES, ADV, eff, stageOf, hOf, szName, rideOf, swimOf, SEA, ISLES, seaAt, petNeed, tlNeed, ARMS, ORBS, ORBV, orbText, ORBSK, orbFit, orbMove, orbSay, OKEYS, R0, R1, SX, zoneAt, STOPS, GATES, LOBBY, LEGEND, RAIDT, legendOn, NPCS, HOLE, TRADER, LAB, ROOM, PED, STORY, AR, inAtk, moves, stats, create };
});
