'use strict';
// KS STUDIO 서버 (Render용). 데이터를 저장하고, 로그인·스타더스트·구매·어드민 규칙을 서버에서 검사해요.
const http = require('http');
const crypto = require('crypto');
const makeStore = require('./store');

const PORT = process.env.PORT || 3000;
const ORIGIN = process.env.ALLOWED_ORIGINS || '*'; // 예: https://ywshin0527.github.io  (쉼표로 여러 개)
const ADMIN_ID = (process.env.ADMIN_ID || 'scp신jam67').toLowerCase();
const ADMINS = new Set((process.env.ADMINS || ADMIN_ID).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const START_COINS = 100;
const KART_REWARD_MAX = 10, KART_COOLDOWN_MS = +(process.env.KART_COOLDOWN_MS || 20000), KART_DAILY_MAX = +(process.env.KART_DAILY_MAX || 1);
const HOSTS = ['itch.io', 'github.io', 'vercel.app', 'netlify.app', 'pages.dev', 'onrender.com', 'scratch.mit.edu'];
const ID_RE = /^[a-z0-9_ㄱ-ㆎ가-힣]{2,16}$/;
const TOKEN_DAYS = 30;

let SECRET = process.env.TOKEN_SECRET || '';
if (!SECRET) { SECRET = crypto.randomBytes(32).toString('hex'); console.warn('[warn] TOKEN_SECRET 이 없어서 임시 키를 썼어요. 서버가 다시 켜지면 모두 로그아웃돼요.'); }

// 코드에 들어 있는 기념 이벤트(화면의 BUILTIN_DROPS와 같은 것)
const BUILTIN_DROPS = {
  launch500: { id: 'launch500', coins: 500, end: Date.UTC(2026, 11, 14, 23, 59, 59) - 9 * 36e5 },
};

const store = makeStore();
const C = {}; // C[col][id] = data
const COLS = ['accounts', 'wallets', 'games', 'likes', 'buys', 'reports', 'mines', 'posts', 'comments', 'drops'];
COLS.forEach((c) => { C[c] = {}; });
C.vouchers = {}; // 게임에서 쓰는 아이템 코드
C.chat = {}; // 수다방 채팅 (화면 데이터와 따로 저장해서, 새 글이 올 때마다 전체를 다시 받지 않게 해요)
let chatSeq = 0; const CHAT_MAX = 200;
let ver = 0;
const BOOT = crypto.randomBytes(4).toString('hex');

/* ───── 도우미 ───── */
const now = () => Date.now();
const rid = () => now().toString(36) + crypto.randomBytes(3).toString('hex');
// 보조 어드민: 어드민 기능은 다 쓰지만 이벤트(스타더스트 뿌리기·전체 지급·백업 불러오기)는 못 열어요.
const SUB_ADMINS = new Set((process.env.SUB_ADMINS || '').split(',').map((s) => s.trim().toLowerCase()).filter((s) => s && !ADMINS.has(s)));
const isOwner = (u) => !!u && ADMINS.has(u);                 // 전체 권한
const isAdmin = (u) => !!u && (ADMINS.has(u) || SUB_ADMINS.has(u));
function kst(d) { const k = new Date((d === undefined ? now() : d) + 9 * 36e5); return k.getUTCFullYear() + '-' + ('0' + (k.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + k.getUTCDate()).slice(-2); }
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const bad = (msg, code) => new HttpError(code || 400, msg);

async function put(col, id, data) { C[col][id] = data; ver++; await store.put(col, id, data); }
async function del(col, id) { delete C[col][id]; ver++; await store.del(col, id); }

function hashPw(pw, salt) { return crypto.scryptSync(pw, salt, 32).toString('hex'); }
function checkPw(acc, pw) {
  if (!acc || typeof pw !== 'string') return false;
  const a = Buffer.from(hashPw(pw, acc.salt), 'hex'), b = Buffer.from(acc.hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function sign(u) {
  const acc = C.accounts[u];
  const body = Buffer.from(JSON.stringify({ u, pv: acc ? acc.pv || 0 : 0, exp: now() + TOKEN_DAYS * 864e5 })).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
}
function verify(tok) {
  if (typeof tok !== 'string') return '';
  const [body, mac] = tok.split('.');
  if (!body || !mac) return '';
  const ok = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  if (mac.length !== ok.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(ok))) return '';
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    const acc = C.accounts[p.u];
    if (!acc || p.exp < now() || (acc.pv || 0) !== (p.pv || 0)) return '';
    return p.u;
  } catch (e) { return ''; }
}

/* ───── 요청 제한 (메모리) ───── */
const hits = new Map(), fails = new Map();
function limit(map, key, max, ms) {
  const t = now(), a = (map.get(key) || []).filter((x) => t - x < ms);
  if (a.length >= max) { map.set(key, a); return false; }
  a.push(t); map.set(key, a); return true;
}
setInterval(() => { const t = now(); for (const m of [hits, fails]) for (const [k, a] of m) if (!a.some((x) => t - x < 600000)) m.delete(k); }, 60000).unref();

/* ───── 지갑 ───── */
const MASCOTS = ['bulbul', 'coini', 'doldol', 'gamdol', 'jjirit', 'banjjak', 'malang', 'hexa'];
/* 야생 마스코트 (별빛 탐험에서만 잡아요. 처음에 고를 수 없어요). 'id:희귀도' — go/wild.js 와 똑같아야 해요 */
const WILD = {};
for (const [type, row] of Object.entries({
  fire: 'hwaryang:0 sutkong:0 chotto:0 maekomi:0 toasti:0 hotpang:1 lavagom:1 noeulyeo:2 pokjuki:2 hwasani:2 haenimi:3 bulsaerong:4',
  water: 'bangulbi:0 mulbeomi:0 deungkkeobi:0 ppogeulge:1 penggeuri:0 gaegulbang:0 haerong:1 nunkkoti:1 bingsuri:1 goraeun:2 soragong:3 yongoreum:4',
  grass: 'ssokssak:0 beoseotong:0 dotoli:0 keurobaa:0 seoninkong:1 hobaki:1 kkulbong:0 ipto:1 subakdol:1 kkotppul:2 nabirang:3 namubyeol:4',
  elec: 'geonjeoni:0 jeonguri:1 peulleogi:0 gureumjjing:1 robokong:0 tibizzi:1 radibung:0 bandijjing:1 ppiyongdo:0 neonyang:2 wiseongi:3 cheondungi:4',
  star: 'dalto:0 kkubeok:0 somsatang:0 jelligom:0 doneoring:1 yuryeong:1 choseungi:1 makarongi:1 haengseongi:2 oegyekong:2 yunibyeol:3 kkamanghol:4',
})) row.split(' ').forEach((x) => { const [id, rar] = x.split(':'); WILD[id] = { type, rar: +rar }; });
const isMascot = (id) => MASCOTS.includes(id) || Object.prototype.hasOwnProperty.call(WILD, id);
/* ───── 마스코트 키우기 (다마고치) ───── */
const FOODS = {
  candy:  { n: '별사탕',        cost: 5,  bond: 2,  full: 30,  gift: 0.12 },
  cookie: { n: '별빛 쿠키',     cost: 15, bond: 7,  full: 55,  gift: 0.2 },
  cake:   { n: '은하수 케이크', cost: 40, bond: 22, full: 100, gift: 0.3 },
};
const FULL_HOURS = 10, FULL_BLOCK = 80;            // 배부름 100 → 0 까지 10시간, 80 이상이면 더 못 먹어요
const BOND_GIFT_EVERY = 30;                        // 호감도 30마다 확정 선물
function fullness(w) { return Math.max(0, (w.fed || 0) - (now() - (w.fedAt || 0)) / 36e5 * (100 / FULL_HOURS)); }

/* ───── 마스코트 배틀 (턴제, 서버가 판정해요) ───── */
const BT_TYPE = { bulbul: 'fire', coini: 'star', doldol: 'grass', gamdol: 'elec', jjirit: 'elec', banjjak: 'star', malang: 'water', hexa: 'grass' };
const BT_BASE = { // [체력, 공격, 방어, 속도]
  bulbul: [90, 16, 9, 12], coini: [105, 12, 12, 10], doldol: [115, 12, 14, 7], gamdol: [95, 14, 10, 13],
  jjirit: [85, 14, 9, 16], banjjak: [95, 15, 10, 12], malang: [120, 11, 12, 8], hexa: [100, 13, 13, 10],
};
// 야생 마스코트: 희귀할수록 조금 더 강하고, 능력치 모양은 친구마다 달라요
Object.keys(WILD).forEach((id, i) => {
  const w = WILD[id], k = [0.94, 0.98, 1.03, 1.08, 1.14][w.rar], s = [[100, 13, 11, 11], [88, 15, 9, 14], [115, 11, 13, 8], [95, 14, 10, 13]][i % 4];
  BT_TYPE[id] = w.type; BT_BASE[id] = s.map((v, j) => (j ? Math.round(v * k * 10) / 10 : Math.round(v * k)));
});
const BT_ADV = { fire: ['grass'], grass: ['water', 'elec'], water: ['fire'], elec: ['water'] }; // 앞 속성이 뒤 속성에 강해요
const BT_MOVES = {
  fire:  [['불꽃 튀기', 55, 95], ['활활 폭발', 80, 75]], water: [['물총 발사', 55, 95], ['큰 파도', 80, 75]],
  grass: [['덩굴 채찍', 55, 95], ['잎사귀 폭풍', 80, 75]], elec: [['찌릿 번개', 55, 95], ['벼락 내리치기', 80, 75]],
  star:  [['별빛 발사', 55, 95], ['유성우', 80, 75]],
};
const BT_DAILY = Math.max(0, +process.env.BATTLE_DAILY || 5);
const BT_REWARD = { easy: 8, normal: 15, hard: 28, player: 15 };
const BT_NAMES = ['별빛 훈련사', '광산 반장', '번개 소년', '슬라임 장인', '카트 선수', '별지기'];
/* 보스: 3턴마다 힘을 모았다가 큰 공격을 해요. 방어 자세로 막을 수 있어요 */
const BOSSES = {
  slime:  { n: '슬라임 킹',      mid: 'malang', lv: 5,  hp: 130, atk: 11, def: 10, spd: 8,  big: '왕의 대폭발',   reward: 40 },
  dragon: { n: '불꽃 드래곤',    mid: 'bulbul', lv: 10, hp: 122, atk: 11.5, def: 10, spd: 11, big: '용의 화염 브레스', reward: 80 },
  golem:  { n: '번개 골렘',      mid: 'jjirit', lv: 15, hp: 140, atk: 12.5, def: 11, spd: 10, big: '천둥 강타',     reward: 130 },
  forest: { n: '가시 숲의 왕',   mid: 'doldol', lv: 20, hp: 145, atk: 13, def: 11.5, spd: 9,  big: '숲의 분노',     reward: 190 },
  star:   { n: '별 파괴자',      mid: 'hexa',   lv: 25, hp: 150, atk: 14, def: 12, spd: 12, big: '종말의 유성',   reward: 300 },
};
function btBoss(id) {
  const d = BOSSES[id], k = 1 + 0.04 * (d.lv - 1), max = Math.round(d.hp * k);
  return { mid: d.mid, name: d.n, type: BT_TYPE[d.mid], lv: d.lv, hp: max, max, atk: d.atk * k, def: d.def * k, spd: d.spd * k, heal: 0, boss: id };
}
const BT = new Map();
setInterval(() => { const t = now(); for (const [k, b] of BT) if (t - b.t > 15 * 60000) BT.delete(k); }, 60000).unref();
// 레벨은 올릴수록 더 많은 호감도가 필요해요: Lv.n→n+1 에 20+3(n-1). Lv.15에서 1진화, Lv.45에서 2진화
const LV_MAX = 50, bondFor = (lv) => 20 * (lv - 1) + 3 * (lv - 1) * (lv - 2) / 2;
const btLevel = (w) => { const b = (w && w.bond) || 0; let l = 1; while (l < LV_MAX && b >= bondFor(l + 1)) l++; return l; };
function btFighter(mid, lv, name) {
  const b = BT_BASE[mid], k = (1 + 0.04 * (Math.min(lv, 25) - 1)) * (lv >= 45 ? 1.25 : lv >= 15 ? 1.1 : 1); // 진화 보너스
  const max = Math.round(b[0] * k);
  return { mid, name, type: BT_TYPE[mid], lv, hp: max, max, atk: b[1] * k, def: b[2] * k, spd: b[3] * k, heal: 2 };
}
const btMove = (f, k) => k === 0 ? ['몸통박치기', 35, 100] : k === 3 ? ['기운 모으기', 0, 100] : BT_MOVES[f.type][k - 1];
const btPub = (f) => ({ boss: f.boss || '', mid: f.mid, name: f.name, type: f.type, lv: f.lv, hp: f.hp, max: f.max, heal: f.heal, moves: [0, 1, 2, 3].map((k) => { const m = btMove(f, k); return { n: m[0], pow: m[1], acc: m[2] }; }) });
function btAct(a, d, k, side, log, opt) {
  const m = (opt && opt.mv) || btMove(a, k), st = () => ({ me: side === 'me' ? a.hp : d.hp, foe: side === 'me' ? d.hp : a.hp });
  if (k === 3) {
    if (a.heal <= 0) { log.push({ s: side, t: a.name + '은(는) 더 이상 기운을 모을 수 없어요!' }); return; }
    a.heal--; const h = Math.round(a.max * 0.35); a.hp = Math.min(a.max, a.hp + h);
    log.push(Object.assign({ s: side, t: a.name + '의 ' + m[0] + '! 체력 +' + h, heal: h }, st())); return;
  }
  if (Math.random() * 100 >= m[2]) { log.push({ s: side, t: a.name + '의 ' + m[0] + '… 빗나갔어요!', miss: true }); return; }
  let eff = 1; if ((BT_ADV[a.type] || []).includes(d.type)) eff = 1.6; else if ((BT_ADV[d.type] || []).includes(a.type)) eff = 0.6;
  const crit = Math.random() < 1 / 12 ? 1.5 : 1;
  const dmg = Math.max(1, Math.round(m[1] * (a.atk / d.def) * 0.3 * eff * (0.85 + Math.random() * 0.15) * crit * ((opt && opt.mul) || 1)));
  d.hp = Math.max(0, d.hp - dmg);
  log.push(Object.assign({ s: side, t: a.name + '의 ' + m[0] + '! ' + dmg + ' 피해' + (eff > 1 ? ' · 효과가 굉장했어요!' : eff < 1 ? ' · 효과가 별로예요…' : '') + (crit > 1 ? ' · 급소!' : ''), dmg, eff, crit: crit > 1 }, st()));
}
function btAi(f, foe, lvl) {
  if (f.hp < f.max * 0.35 && f.heal > 0 && Math.random() < 0.6) return 3;
  if (lvl === 'easy') return Math.floor(Math.random() * 3);
  let best = 0, bs = -1;
  for (const k of [0, 1, 2]) {
    const m = btMove(f, k); let e = 1; if ((BT_ADV[f.type] || []).includes(foe.type)) e = 1.6; else if ((BT_ADV[foe.type] || []).includes(f.type)) e = 0.6;
    const sc = m[1] * m[2] / 100 * e * (lvl === 'hard' ? 1 : 0.7 + Math.random() * 0.6);
    if (sc > bs) { bs = sc; best = k; }
  }
  return best;
}
/* ───── 별빛 탐험 (지도를 걸으며 야생 마스코트를 잡아요. 나오는 친구·포획 확률은 모두 서버가 정해요) ───── */
const GO_START = 25, GO_ORB_MAX = 300, GO_LIVE = 7, GO_LIFE = 4 * 60000, GO_STOPS = 24;
const GO_SPAWN_MS = process.env.GO_SPAWN_MS ? +process.env.GO_SPAWN_MS : 6000, GO_STOP_MS = 5 * 60000;
const GO_WEIGHT = [100, 45, 16, 5, 1.2], GO_RATE = [0.62, 0.48, 0.34, 0.22, 0.13], GO_FLEE = [0.06, 0.09, 0.12, 0.15, 0.15];
const GO_BONUS = [5, 8, 15, 30, 60];                // 도감에 처음 등록하면 받는 스타더스트
const GO_BALL = { orb: 1, great: 1.6, rainbow: 2.5 };
const GO_LUCK = process.env.GO_LUCK ? +process.env.GO_LUCK : 0;   // 자동 점검용
const GO = new Map();                               // u → { list: 지금 지도에 있는 친구들, last, stops }
setInterval(() => { const t = now(); for (const [k, g] of GO) if (t - g.t > 30 * 60000) GO.delete(k); }, 60000).unref();
function goBag(w) { // 지갑에 저장되는 탐험 기록: dex[id]=[잡은 수, 최고 레벨, 색다른 친구 여부]
  if (!w.go) w.go = { orb: GO_START, great: 3, rainbow: 0, berry: 3, dex: {}, n: 0 };
  return w.go;
}
function goLive(u) { let g = GO.get(u); if (!g) { g = { list: [], last: 0, stops: {}, t: now() }; GO.set(u, g); } g.t = now(); g.list = g.list.filter((s) => g.t < s.exp); return g; }
function goPick(zone) {
  const ids = Object.keys(WILD), wt = ids.map((id) => GO_WEIGHT[WILD[id].rar] * (WILD[id].type === zone ? 5 : 1));
  let x = Math.random() * wt.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ids.length; i++) { x -= wt[i]; if (x < 0) return ids[i]; }
  return ids[0];
}
// 메인 마스코트 바꾸기: 호감도(레벨)는 친구마다 따로 기억해요
function goSwap(w, id) {
  w.bonds = w.bonds || {};
  if (isMascot(w.mascot)) { w.bonds[w.mascot] = w.bond || 0; w.bond = w.bonds[id] || 0; } // 첫 선택이면 지금 호감도를 그대로 둬요
  if (MASCOTS.includes(id)) w.starter = id; else if (!w.starter && MASCOTS.includes(w.mascot)) w.starter = w.mascot;
  w.mascot = id;
}
const goPub = (w) => { const g = goBag(w); return { orb: g.orb, great: g.great, rainbow: g.rainbow, berry: g.berry }; };
/* 이야기: 장마다 임무 [무엇, 몇 번] → (수호자 만나기) → 보상. 대사는 go/story.js 에 있어요
   catch=아무나 잡기, stop=정거장, nice=‘좋아요’ 이상으로 던지기, fire/water/…=그 속성 잡기 */
const GO_STORY = [
  { m: [['catch', 3], ['stop', 1]], coins: 20, orb: 10 },
  { m: [['fire', 3], ['stop', 2]], g: 'haenimi', zone: 'fire', coins: 30, orb: 10 },
  { m: [['water', 3], ['stop', 3]], g: 'soragong', zone: 'water', coins: 40, orb: 10 },
  { m: [['grass', 4], ['nice', 3]], g: 'nabirang', zone: 'grass', coins: 50, orb: 15 },
  { m: [['elec', 4], ['stop', 4]], g: 'wiseongi', zone: 'elec', coins: 60, orb: 15 },
  { m: [['star', 5], ['nice', 5]], g: 'yunibyeol', zone: 'star', coins: 70, orb: 20 },
  { m: [['catch', 10], ['nice', 6]], g: 'kkamanghol', zone: 'star', coins: 200, orb: 30, rainbow: 5 },
];
// st = { ch: 지금 장, on: 시작했는지, c: 센 수, g: 수호자와 친해졌는지 }
const goStory = (bag) => bag.st || (bag.st = { ch: 0, on: false, c: {}, g: false });
function goCount(bag, keys) {
  const st = goStory(bag), d = GO_STORY[st.ch]; if (!d || !st.on) return;
  for (const [k, need] of d.m) if (keys.includes(k)) st.c[k] = Math.min(need, (st.c[k] || 0) + 1);
}
const goDone = (st) => !!GO_STORY[st.ch] && st.on && GO_STORY[st.ch].m.every(([k, need]) => (st.c[k] || 0) >= need);
function goStoryPub(g) {
  const st = g.st || { ch: 0, on: false, c: {}, g: false }, d = GO_STORY[st.ch];
  if (!d) return { ch: st.ch, total: GO_STORY.length, end: true };
  const done = goDone(st);
  return { ch: st.ch, total: GO_STORY.length, on: st.on, m: d.m.map(([k, need]) => [k, need, st.on ? st.c[k] || 0 : 0]), zone: d.zone || '', guard: done && !!d.g && !st.g, claim: done && (!d.g || st.g), coins: d.coins, orb: d.orb };
}
function goMe(u) {
  const w = wallet(u), g = w.go || {};
  return { uid: u, name: w.name, coins: w.coins, mascot: w.mascot || '', starter: w.starter || (MASCOTS.includes(w.mascot) ? w.mascot : ''), bond: w.bond || 0, bonds: w.bonds || {}, dex: g.dex || {}, story: goStoryPub(g) };
}
/* ───── 아이템 상점 (게임 안에서 쓰는 아이템) ───── */
const ITEMS = {
  skincase:   { game: 'SHOTTER', n: '스킨 케이스',       cost: 500 },
  ticket_ltd: { game: 'CATWAR',  n: '한정 뽑기 티켓',    cost: 250 },
  ticket:     { game: 'CATWAR',  n: '일반 뽑기 티켓',    cost: 80 },
};
const VOUCHER_MS = 7 * 864e5;
function newWallet(id) { return { coins: START_COINS, name: id, claims: {} }; }
function wallet(u) { const w = C.wallets[u]; if (!w) throw bad('지갑이 없어요', 404); return w; }
function mineRecord(w, n) {
  const t = kst(), y = kst(now() - 864e5);
  if (w.lastMine !== t) { w.streak = w.lastMine === y ? (w.streak || 0) + 1 : 1; w.lastMine = t; }
  const bonus = Math.min(Math.max((w.streak || 1) - 1, 0), 5);
  w.coins += n + bonus; w.mined = (w.mined || 0) + n + bonus;
  return bonus;
}

/* ───── 화면에 내려 줄 데이터 ───── */
function list(col) { return Object.keys(C[col]).map((id) => Object.assign({}, C[col][id], { id })); }
function snapshot(u) {
  const admin = isAdmin(u);
  const buys = list('buys').filter((b) => admin || b.u === u);
  const bought = new Set(buys.map((b) => b.g));
  const games = list('games').map((g) => {
    if (g.price && !(admin || g.owner === u || bought.has(g.id))) { const c = Object.assign({}, g); delete c.url; return c; } // 낸 사람만 주소를 봐요
    return g;
  });
  const wallets = list('wallets').filter((w) => admin || w.id === u);
  return {
    me: { uid: u, admin, events: isOwner(u) },
    games, likes: list('likes'), buys,
    reports: admin ? list('reports') : [],
    mines: list('mines'), posts: list('posts'), comments: list('comments'), drops: list('drops'),
    wallets,
    accounts: admin ? list('accounts').map((a) => ({ id: a.id, created: a.created })) : [],
  };
}

/* ───── 규칙: 문서 만들기 / 지우기 ───── */
function validHost(url) {
  let h; try { h = new URL(url).hostname; } catch (e) { return false; }
  return HOSTS.some((x) => h === x || h.endsWith('.' + x));
}
async function createDoc(u, col, id, d) {
  const admin = isAdmin(u);
  if (!d || typeof d !== 'object') throw bad('내용이 올바르지 않아요');
  if (col === 'likes') {
    const g = str(d.g, 80); if (!C.games[g] && !isBuiltinGame(g)) throw bad('없는 게임이에요');
    return put('likes', g + '__' + u, { g, u });
  }
  if (id && C[col][id] && col !== 'likes') throw bad('이미 있어요', 409);
  id = id || rid();
  if (!/^[\w-]{1,40}$/.test(id)) id = rid();
  if (col === 'reports') {
    const g = str(d.g, 80); if (!C.games[g]) throw bad('없는 게임이에요');
    return put('reports', id, { g, u, reason: str(d.reason, 200), created: now() });
  }
  if (col === 'posts') {
    const title = str(d.title, 60); if (!title) throw bad('제목을 적어 주세요');
    return put('posts', id, { title, body: str(d.body, 2000), author: u, authorName: wallet(u).name, notice: !!(admin && d.notice), created: now() });
  }
  if (col === 'comments') {
    if (!C.posts[d.p] && !isBuiltinPost(d.p)) throw bad('없는 글이에요');
    const text = str(d.text, 200); if (!text) throw bad('내용이 없어요');
    return put('comments', id, { p: String(d.p), u, name: wallet(u).name, text, created: now() });
  }
  if (col === 'mines') {
    if (!admin) throw bad('어드민만 할 수 있어요', 403);
    const name = str(d.name, 30), url = str(d.url, 300); if (!name || !/^https:\/\//.test(url)) throw bad('이름과 https 주소가 필요해요');
    return put('mines', id, { name, sub: str(d.sub, 60), url, coins: Math.max(1, Math.min(1000, Math.floor(+d.coins || 0))), created: now() });
  }
  if (col === 'drops') {
    if (!admin) throw bad('어드민만 할 수 있어요', 403);
    if (!isOwner(u)) throw bad('이벤트는 메인 어드민만 열 수 있어요', 403);
    const coins = Math.max(1, Math.min(10000, Math.floor(+d.coins || 0)));
    const end = +d.end > 0 ? +d.end : 0; if (end && end < now()) throw bad('종료 날짜가 이미 지났어요');
    return put('drops', id, { title: str(d.title, 40) || '스타더스트 선물', coins, created: now(), by: u, end, msg: str(d.msg, 150) });
  }
  if (col === 'games') return createGame(u, id, d);
  throw bad('지원하지 않는 요청이에요', 404);
}
function isBuiltinGame(id) { return ['shotter', 'prophecy', 'catwar', 'military', 'monster', 'outlive100', 'escape99', 'starlight'].indexOf(id) >= 0; }
function isBuiltinPost(id) { return id === 'launch-notice'; }

async function createGame(u, id, d) {
  const admin = isAdmin(u);
  const name = str(d.name, 30), url = str(d.url, 300), logo = typeof d.logo === 'string' ? d.logo : '';
  if (!name) throw bad('게임 이름을 적어 주세요');
  if (!/^https:\/\//.test(url)) throw bad('https:// 로 시작하는 주소를 넣어 주세요');
  if (!admin && !validHost(url)) throw bad('올릴 수 있는 곳: ' + HOSTS.join(' · '));
  if (!/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(logo) || logo.length > 90000) throw bad('로고 그림을 확인해 주세요');
  const age = [0, 12, 15].indexOf(+d.age) >= 0 ? +d.age : 0;
  const price = [0, 10, 30, 50, 100, 200, 500].indexOf(+d.price) >= 0 ? +d.price : 0;
  const mine = Object.keys(C.games).filter((k) => C.games[k].owner === u).length;
  if (!admin && mine >= 20) throw bad('올릴 수 있는 게임은 20개까지예요');
  const official = admin && !!d.official;
  return put('games', id, { name, sub: str(d.sub, 60), descr: str(d.descr, 1000), url, logo, age, price, owner: u, ownerName: official ? 'KS STUDIO' : wallet(u).name, official, plays: 0, created: now() });
}

async function removeGameData(id) {
  for (const k of Object.keys(C.likes)) if (C.likes[k].g === id) await del('likes', k);
  for (const k of Object.keys(C.buys)) if (C.buys[k].g === id) await del('buys', k);
  for (const k of Object.keys(C.reports)) if (C.reports[k].g === id) await del('reports', k);
  await del('games', id);
}
async function deleteDoc(u, col, id) {
  const admin = isAdmin(u), d = C[col] && C[col][id];
  if (!d) return;
  if (col === 'likes') { if (!id.endsWith('__' + u) && !admin) throw bad('내 것이 아니에요', 403); return del('likes', id); }
  if (col === 'reports' || col === 'mines' || col === 'drops') { if (!admin) throw bad('어드민만 할 수 있어요', 403); if (col === 'drops' && !isOwner(u)) throw bad('이벤트는 메인 어드민만 지울 수 있어요', 403); return del(col, id); }
  if (col === 'comments') { if (!admin && d.u !== u) throw bad('내 것이 아니에요', 403); return del('comments', id); }
  if (col === 'posts') {
    if (!admin && d.author !== u) throw bad('내 것이 아니에요', 403);
    for (const k of Object.keys(C.comments)) if (C.comments[k].p === id) await del('comments', k);
    return del('posts', id);
  }
  if (col === 'games') { if (!admin && d.owner !== u) throw bad('내 게임이 아니에요', 403); return removeGameData(id); }
  throw bad('지원하지 않는 요청이에요', 404);
}
async function removeAccount(id) {
  for (const k of Object.keys(C.likes)) if (C.likes[k].u === id) await del('likes', k);
  for (const k of Object.keys(C.buys)) if (C.buys[k].u === id) await del('buys', k);
  for (const k of Object.keys(C.games)) if (C.games[k].owner === id) await removeGameData(k);
  await del('wallets', id); await del('accounts', id);
}

/* ───── 요청 처리 ───── */
async function route(req, method, path, q, body, u, ip) {
  const need = () => { if (!u) throw bad('로그인이 필요해요', 401); return u; };
  const adm = () => { need(); if (!isAdmin(u)) throw bad('어드민만 할 수 있어요', 403); return u; };
  const ok = (extra) => Object.assign({ ok: true, v: BOOT + ':' + ver }, extra || {});

  if (method === 'GET' && path === '/api/ping') return { ok: true };
  if (method === 'GET' && path === '/api/data') {
    const cur = BOOT + ':' + ver;
    if (q.get('v') === cur) return { v: cur, same: true };
    return { v: cur, data: snapshot(u) };
  }

  if (method === 'POST' && (path === '/api/signup' || path === '/api/login')) {
    const id = str(body.id, 16).toLowerCase(), pw = typeof body.pw === 'string' ? body.pw : '';
    if (!limit(fails, ip + '|' + id, 10, 600000)) throw bad('잠시 후에 다시 해 주세요', 429);
    if (path === '/api/signup') {
      if (!ID_RE.test(id)) throw bad('아이디는 2~16자 (글자·숫자·_)로 만들어 주세요');
      if (pw.length < 4 || pw.length > 40) throw bad('비밀번호는 4자 이상이에요');
      if (ADMINS.has(id)) throw bad('쓸 수 없는 아이디예요', 403);
      if (C.accounts[id]) throw bad('이미 있는 아이디예요', 409);
      const salt = crypto.randomBytes(8).toString('hex');
      await put('accounts', id, { salt, hash: hashPw(pw, salt), created: now(), pv: 0 });
      await put('wallets', id, newWallet(id));
      return ok({ token: sign(id), uid: id });
    }
    const acc = C.accounts[id];
    if (!acc || !checkPw(acc, pw)) throw bad('아이디나 비밀번호가 틀렸어요', 401);
    return ok({ token: sign(id), uid: id });
  }

  if (method === 'POST' && path === '/api/doc') { need(); await createDoc(u, str(body.col, 20), str(body.id, 40), body.data); return ok(); }
  if (method === 'DELETE' && path.startsWith('/api/doc/')) {
    need(); const [, , , col, id] = path.split('/'); await deleteDoc(u, decodeURIComponent(col || ''), decodeURIComponent(id || '')); return ok();
  }

  if (method === 'POST' && path === '/api/play') {
    const g = C.games[str(body.g, 80)];
    if (g && u && limit(hits, 'play|' + u + '|' + g.id, 1, 30000)) { g.plays = (g.plays || 0) + 1; await put('games', body.g, g); }
    return ok();
  }
  if (method === 'POST' && path === '/api/buy') {
    need(); const id = str(body.g, 80), g = C.games[id];
    if (!g || !g.price) throw bad('살 수 없는 게임이에요');
    if (g.owner === u || C.buys[id + '__' + u]) return ok();
    const w = wallet(u); if (w.coins < g.price) throw bad('스타더스트가 모자라요');
    w.coins -= g.price; const ow = C.wallets[g.owner]; if (ow) { ow.coins += g.price; await put('wallets', g.owner, ow); }
    await put('wallets', u, w); await put('buys', id + '__' + u, { g: id, u, t: now() });
    return ok();
  }
  if (method === 'POST' && path === '/api/claim-drop') {
    need(); const id = str(body.id, 40), d = C.drops[id] ? Object.assign({ id }, C.drops[id]) : BUILTIN_DROPS[id];
    if (!d) throw bad('없는 이벤트예요', 404);
    if (d.end && d.end < now()) throw bad('이벤트가 끝났어요');
    const w = wallet(u); w.claims = w.claims || {};
    if (w.claims['drop_' + id]) throw bad('이미 받았어요', 409);
    w.claims['drop_' + id] = true; w.coins += d.coins; await put('wallets', u, w);
    return ok({ coins: d.coins });
  }
  if (method === 'POST' && path === '/api/claim-mine') {
    need(); const id = str(body.id, 40), m = C.mines[id]; if (!m) throw bad('없는 채굴장이에요', 404);
    const w = wallet(u); w.claims = w.claims || {};
    if (w.claims[id] === kst()) throw bad('오늘은 이미 받았어요. 내일 또 오세요!', 409);
    w.claims[id] = kst(); const bonus = mineRecord(w, m.coins); await put('wallets', u, w);
    return ok({ coins: m.coins, bonus, streak: w.streak });
  }
  if (method === 'POST' && path === '/api/reward') { // 카트 레이스 클리어 (결과는 브라우저가 알려 주는 값이라 횟수를 제한해요)
    need(); const n = Math.floor(+body.n || 0); if (n < 1 || n > KART_REWARD_MAX) throw bad('보상 값이 올바르지 않아요');
    if (!limit(hits, 'kart|' + u, 1, KART_COOLDOWN_MS)) throw bad('조금 뒤에 다시 받을 수 있어요', 429);
    const w = wallet(u); w.kart = w.kart && w.kart.d === kst() ? w.kart : { d: kst(), n: 0 };
    if (w.kart.n >= KART_DAILY_MAX) throw bad('오늘 카트 보상은 이미 받았어요. 내일 또 도전해요!', 429);
    w.kart.n++; const bonus = mineRecord(w, n); await put('wallets', u, w);
    return ok({ bonus, streak: w.streak });
  }
  if (method === 'POST' && path === '/api/rename') {
    need(); const name = str(body.name, 16); if (!name) throw bad('이름을 적어 주세요');
    const w = wallet(u); w.name = name; await put('wallets', u, w); return ok();
  }
  if (method === 'GET' && path === '/api/chat') {
    const after = Math.max(0, Math.floor(+q.get('after') || 0));
    const msgs = Object.keys(C.chat).map((id) => C.chat[id]).filter((m) => m.s > after).sort((a, b) => a.s - b.s).slice(-100);
    return { ok: true, seq: chatSeq, msgs };
  }
  if (method === 'POST' && path === '/api/chat') {
    need(); if (!limit(hits, 'chat|' + u, 6, 10000)) throw bad('조금 천천히 보내 주세요', 429);
    const text = str(body.text, 200).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text) throw bad('내용을 적어 주세요');
    const w = wallet(u), id = rid(), m = { id, s: ++chatSeq, t: now(), u, n: str(w.name, 16) || u, m: isMascot(w.mascot) ? w.mascot : '', text };
    C.chat[id] = m; await store.put('chat', id, m);
    const ids = Object.keys(C.chat);
    if (ids.length > CHAT_MAX) for (const k of ids.sort((a, b) => C.chat[a].s - C.chat[b].s).slice(0, ids.length - CHAT_MAX)) { delete C.chat[k]; await store.del('chat', k); }
    return { ok: true, msg: m };
  }
  if (method === 'POST' && path === '/api/chat/delete') {
    need(); const m = C.chat[str(body.id, 40)]; if (!m) throw bad('없는 메시지예요', 404);
    if (m.u !== u && !isAdmin(u)) throw bad('내 메시지가 아니에요', 403);
    delete C.chat[m.id]; await store.del('chat', m.id); return { ok: true };
  }
  if (method === 'POST' && path === '/api/mascot') {
    need(); const id = str(body.id, 20); if (!MASCOTS.includes(id)) throw bad('없는 마스코트예요');
    const w = wallet(u); if (isMascot(w.mascot) && w.mascot !== id && !isAdmin(u)) throw bad('마스코트는 처음 한 번만 고를 수 있어요', 409);
    if (w.mascot !== id) goSwap(w, id);
    await put('wallets', u, w); return ok();
  }
  if (method === 'POST' && path === '/api/shop-buy') {
    need(); if (!limit(hits, 'shop|' + u, 30, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const id = str(body.item, 20), it = ITEMS[id]; if (!it) throw bad('없는 아이템이에요');
    const qty = Math.floor(+body.qty || 1); if (qty < 1 || qty > 10) throw bad('한 번에 1~10개까지 살 수 있어요');
    const w = wallet(u), cost = it.cost * qty; if (w.coins < cost) throw bad('스타더스트가 모자라요');
    w.coins -= cost; w.items = w.items || {}; w.items[id] = (w.items[id] || 0) + qty;
    await put('wallets', u, w); return ok({ coins: w.coins, count: w.items[id] });
  }
  if (method === 'POST' && path === '/api/item-code') {
    need(); if (!limit(hits, 'icode|' + u, 20, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const id = str(body.item, 20), it = ITEMS[id]; if (!it) throw bad('없는 아이템이에요');
    const w = wallet(u); if (!(w.items && w.items[id] > 0)) throw bad('가진 아이템이 없어요');
    w.items[id] -= 1; await put('wallets', u, w);
    const code = 'KS-' + crypto.randomBytes(5).toString('hex').toUpperCase();
    const v = { u, item: id, t: now(), used: 0 }; C.vouchers[code] = v; await store.put('vouchers', code, v);
    return ok({ code, item: id, expires: v.t + VOUCHER_MS });
  }
  if (method === 'POST' && path === '/api/voucher/redeem') { // 게임이 부르는 곳: 로그인 없이 코드로만 확인해요
    if (!limit(hits, 'redeem|' + ip, 60, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const code = str(body.code, 20).toUpperCase().trim(), v = C.vouchers[code];
    if (!v) throw bad('없는 코드예요', 404);
    if (v.used) throw bad('이미 쓴 코드예요', 409);
    if (now() - v.t > VOUCHER_MS) throw bad('기간이 지난 코드예요', 410);
    const it = ITEMS[v.item], gm = str(body.game, 20).toUpperCase();
    if (gm && gm !== it.game) throw bad('이 코드는 ' + it.game + ' 게임에서 쓰는 코드예요', 400); // 다른 게임이면 코드를 쓴 걸로 치지 않아요
    v.used = now(); await store.put('vouchers', code, v);
    return { ok: true, item: v.item, game: it.game, name: it.n, user: v.u };
  }
  if (method === 'GET' && path === '/api/battle/opponents') {
    need(); const mine = wallet(u);
    const all = Object.keys(C.wallets).filter((id) => id !== u && isMascot(C.wallets[id].mascot));
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return ok({ list: all.slice(0, 6).map((id) => { const w = C.wallets[id]; return { id, name: str(w.name, 16) || id, mascot: w.mascot, lv: btLevel(w), win: w.bw || 0 }; }), left: Math.max(0, BT_DAILY - (mine.btDay === kst() ? mine.btN || 0 : 0)), daily: BT_DAILY });
  }
  if (method === 'GET' && path === '/api/battle/bosses') {
    need(); const w = wallet(u), cleared = (w.boss && w.boss.day === kst()) ? w.boss.ids || {} : {};
    return ok({ list: Object.keys(BOSSES).map((id) => ({ id, name: BOSSES[id].n, mid: BOSSES[id].mid, type: BT_TYPE[BOSSES[id].mid], lv: BOSSES[id].lv, reward: BOSSES[id].reward, done: !!cleared[id] })), myLv: btLevel(w) });
  }
  if (method === 'POST' && path === '/api/battle/start') {
    need(); if (!limit(hits, 'bts|' + u, 60, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const w = wallet(u); if (!isMascot(w.mascot)) throw bad('마스코트를 먼저 골라 주세요');
    const mylv = btLevel(w), me = btFighter(w.mascot, mylv, (str(w.name, 16) || u) + '의 마스코트');
    let foe, kind;
    if (body.mode === 'boss') {
      const bid = str(body.boss, 12); if (!BOSSES[bid]) throw bad('없는 보스예요', 404);
      foe = btBoss(bid); kind = 'boss'; me.guard = 3;
    } else if (body.mode === 'player') {
      const t = C.wallets[str(body.uid, 30).toLowerCase()]; if (!t || !isMascot(t.mascot) || t === w) throw bad('상대를 찾지 못했어요', 404);
      foe = btFighter(t.mascot, btLevel(t), (str(t.name, 16) || '친구') + '의 마스코트'); kind = 'player';
    } else {
      kind = ['easy', 'normal', 'hard'].includes(body.level) ? body.level : 'normal';
      const mid = MASCOTS[Math.floor(Math.random() * MASCOTS.length)], lv = Math.max(1, Math.min(LV_MAX, mylv + (kind === 'easy' ? -3 : kind === 'hard' ? 4 : 0)));
      foe = btFighter(mid, lv, 'AI ' + BT_NAMES[Math.floor(Math.random() * BT_NAMES.length)] + '의 마스코트');
    }
    const id = rid(); BT.set(id, { id, u, t: now(), me, foe, kind, over: false, turn: 0, charge: false });
    const day = w.btDay === kst() ? w.btN || 0 : 0;
    const done = kind === 'boss' && w.boss && w.boss.day === kst() && (w.boss.ids || {})[foe.boss];
    return ok({ id, me: btPub(me), foe: btPub(foe), kind, guard: kind === 'boss' ? me.guard : 0, left: Math.max(0, BT_DAILY - day), reward: kind === 'boss' ? (done ? 0 : BOSSES[foe.boss].reward) : BT_REWARD[kind] });
  }
  if (method === 'POST' && path === '/api/battle/move') {
    need(); if (!limit(hits, 'btm|' + u, 200, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const b = BT.get(str(body.id, 20)); if (!b || b.u !== u) throw bad('진행 중인 배틀이 없어요', 404);
    if (b.over) throw bad('이미 끝난 배틀이에요', 409);
    const k = Math.floor(+body.move); if (!(k >= 0 && k <= (b.kind === 'boss' ? 4 : 3))) throw bad('없는 기술이에요');
    if (k === 3 && b.me.heal <= 0) throw bad('기운 모으기를 다 썼어요');
    if (k === 4 && b.me.guard <= 0) throw bad('방어 자세를 다 썼어요');
    b.t = now(); b.turn++;
    const log = [], boss = b.kind === 'boss';
    let fk, fopt = null;
    if (boss) {
      const bd = BOSSES[b.foe.boss];
      if (!b.enraged && b.foe.hp < b.foe.max * 0.4) { b.enraged = true; b.foe.atk *= 1.2; log.push({ s: 'foe', t: '🔥 ' + b.foe.name + '이(가) 격노했어요! 공격이 강해져요!', warn: true }); }
      if (b.charge) { b.charge = false; fk = 1; fopt = { mv: [bd.big, 100, 100], mul: 1 }; }
      else if (b.turn % 3 === 0) { b.charge = true; fk = -1; }
      else fk = btAi(b.foe, b.me, 'hard');
    } else fk = btAi(b.foe, b.me, b.kind === 'player' ? 'hard' : b.kind);
    let guarded = false;
    if (k === 4) { b.me.guard--; guarded = true; }
    if (fopt && guarded) fopt.mul = 0.3; else if (guarded) fopt = { mul: 0.35 };
    const meFirst = k === 4 ? true : b.me.spd * (0.9 + Math.random() * 0.2) >= b.foe.spd * (0.9 + Math.random() * 0.2);
    const foeDo = () => {
      if (b.foe.hp <= 0 || b.me.hp <= 0) return;
      if (fk === -1) { log.push({ s: 'foe', t: '⚠️ ' + b.foe.name + '이(가) 엄청난 힘을 모으고 있어요! 다음 턴에 큰 공격이 와요!', warn: true, charge: true }); return; }
      if (fopt && fopt.mv) log.push({ s: 'foe', t: '💥 ' + b.foe.name + '의 필살기!', warn: true });
      btAct(b.foe, b.me, fk, 'foe', log, fopt);
      if (guarded && log.length && log[log.length - 1].dmg) log[log.length - 1].t += ' · 방어로 줄였어요!';
    };
    const meDo = () => {
      if (b.foe.hp <= 0 || b.me.hp <= 0) return;
      if (k === 4) { log.push({ s: 'me', t: b.me.name + '이(가) 방어 자세를 취했어요! 🛡️', guard: true }); return; }
      btAct(b.me, b.foe, k, 'me', log);
    };
    if (meFirst) { meDo(); foeDo(); } else { foeDo(); meDo(); }
    const res = { log, me: b.me.hp, foe: b.foe.hp, healLeft: b.me.heal, guardLeft: b.me.guard || 0, charging: !!b.charge, over: false };
    if (b.me.hp <= 0 || b.foe.hp <= 0) {
      b.over = true; const win = b.foe.hp <= 0, w = wallet(u);
      res.over = true; res.win = win; res.reward = 0;
      if (win && boss) {
        w.bw = (w.bw || 0) + 1; w.bossWins = (w.bossWins || 0) + 1;
        if (!w.boss || w.boss.day !== kst()) w.boss = { day: kst(), ids: {} };
        if (!w.boss.ids[b.foe.boss]) { w.boss.ids[b.foe.boss] = 1; res.reward = BOSSES[b.foe.boss].reward; w.coins += res.reward; w.bond = (w.bond || 0) + 3; }
        else res.capped = true;
      } else if (win) {
        w.bw = (w.bw || 0) + 1;
        const day = w.btDay === kst() ? w.btN || 0 : 0;
        if (day < BT_DAILY) { res.reward = BT_REWARD[b.kind]; w.coins += res.reward; w.bond = (w.bond || 0) + 1; w.btDay = kst(); w.btN = day + 1; }
        else res.capped = true;
      } else w.bl = (w.bl || 0) + 1;
      await put('wallets', u, w); res.coins = w.coins; res.bw = w.bw || 0; res.bl = w.bl || 0;
      res.left = Math.max(0, BT_DAILY - (w.btDay === kst() ? w.btN || 0 : 0)); BT.delete(b.id);
    }
    return ok(res);
  }
  if (method === 'GET' && path === '/api/go/me') { // 게임을 켤 때 내 정보 (전체 데이터를 받지 않게 따로 줘요)
    need(); return ok({ me: goMe(u) });
  }
  if (method === 'POST' && path === '/api/go/look') { // 주변 둘러보기: 시간이 지나면 새 친구가 하나씩 나타나요
    need(); if (!limit(hits, 'gol|' + u, 40, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const w = wallet(u); if (!isMascot(w.mascot)) throw bad('마스코트를 먼저 골라 주세요');
    const fresh = !w.go, bag = goBag(w), g = goLive(u), t = now(), zone = str(body.zone, 8);
    let add = !g.last ? 4 : Math.min(3, Math.floor((t - g.last) / GO_SPAWN_MS));
    if (add > 0) g.last = t;
    while (add-- > 0 && g.list.length < GO_LIVE) {
      const id = goPick(zone), rar = WILD[id].rar;
      g.list.push({ id: rid(), mid: id, lv: 1 + Math.floor(Math.random() * 6) + rar, shiny: Math.random() < 1 / 50, exp: t + GO_LIFE, berry: false });
    }
    if (fresh) await put('wallets', u, w);
    const stops = {}; for (const k of Object.keys(g.stops)) { const left = g.stops[k] + GO_STOP_MS - t; if (left > 0) stops[k] = left; else delete g.stops[k]; }
    return ok({ list: g.list.filter((s) => !s.story).map((s) => ({ id: s.id, mid: s.mid, lv: s.lv, shiny: s.shiny, left: s.exp - t })), stops, bag: goPub(w), me: goMe(u) });
  }
  if (method === 'POST' && path === '/api/go/stop') { // 별똥 정거장: 구슬 받기 (정거장마다 5분에 한 번)
    need(); if (!limit(hits, 'gos|' + u, 6, 60000)) throw bad('조금 천천히 돌아 주세요', 429);
    const n = Math.floor(+body.n); if (!(n >= 0 && n < GO_STOPS)) throw bad('없는 정거장이에요', 404);
    const w = wallet(u), bag = goBag(w), g = goLive(u), t = now();
    if (g.stops[n] && t - g.stops[n] < GO_STOP_MS) throw bad('이 정거장은 조금 뒤에 다시 받을 수 있어요', 409);
    g.stops[n] = t;
    const got = { orb: 4 + Math.floor(Math.random() * 4), great: Math.random() < 0.35 ? 1 : 0, rainbow: Math.random() < 0.05 ? 1 : 0, berry: Math.random() < 0.3 ? 1 : 0 };
    for (const k of Object.keys(got)) { const b = bag[k] || 0; bag[k] = Math.max(b, Math.min(GO_ORB_MAX, b + got[k])); got[k] = bag[k] - b; }
    goCount(bag, ['stop']);
    await put('wallets', u, w); return ok({ got, bag: goPub(w), wait: GO_STOP_MS, me: goMe(u) });
  }
  if (method === 'POST' && path === '/api/go/berry') {
    need(); if (!limit(hits, 'gob|' + u, 30, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const w = wallet(u), bag = goBag(w), s = goLive(u).list.find((x) => x.id === body.id); if (!s) throw bad('친구가 이미 떠났어요', 404);
    if (s.berry) throw bad('이미 열매를 먹었어요', 409); if (!(bag.berry > 0)) throw bad('달콤 열매가 없어요');
    bag.berry--; s.berry = true; await put('wallets', u, w); return ok({ bag: goPub(w) });
  }
  if (method === 'POST' && path === '/api/go/throw') { // 구슬 던지기. q: 0=빗나감, 1=맞음, 2=좋아요, 3=최고
    need(); if (!limit(hits, 'got|' + u, 40, 60000)) throw bad('조금 천천히 던져 주세요', 429);
    const w = wallet(u), bag = goBag(w), g = goLive(u), s = g.list.find((x) => x.id === body.id); if (!s) throw bad('친구가 이미 떠났어요', 404);
    const ball = Object.prototype.hasOwnProperty.call(GO_BALL, body.ball) ? body.ball : 'orb'; if (!(bag[ball] > 0)) throw bad('구슬이 없어요. 별똥 정거장에서 받아요');
    const q = Math.max(0, Math.min(3, Math.floor(+body.q || 0))), rar = WILD[s.mid].rar;
    bag[ball]--; s.exp = Math.max(s.exp, now() + 60000);
    if (!q) { await put('wallets', u, w); return ok({ hit: false, bag: goPub(w) }); }
    if (q >= 2) goCount(bag, ['nice']);
    if (s.story) s.tries = (s.tries || 0) + 1; // 이야기 수호자는 달아나지 않고, 던질수록 마음을 열어요
    const p = Math.min(0.97, (s.story ? 0.3 + 0.1 * s.tries : GO_RATE[rar]) * GO_BALL[ball] * [0, 1, 1.2, 1.5][q] * (s.berry ? 1.5 : 1)); s.berry = false;
    if (Math.random() >= p && !GO_LUCK) {
      const fled = !s.story && Math.random() < GO_FLEE[rar]; if (fled) g.list = g.list.filter((x) => x !== s);
      await put('wallets', u, w); return ok({ hit: true, caught: false, fled, shakes: Math.floor(Math.random() * 3), bag: goPub(w), me: goMe(u) });
    }
    g.list = g.list.filter((x) => x !== s);
    const d = bag.dex[s.mid], first = !d, res = { hit: true, caught: true, shakes: 3, first, mid: s.mid, lv: s.lv, shiny: s.shiny, coins: 0, bond: 0 };
    w.bonds = w.bonds || {};
    const mainNow = w.mascot === s.mid, cur = mainNow ? w.bond || 0 : w.bonds[s.mid] || 0;
    let next = Math.max(cur, bondFor(s.lv));
    if (first) { res.coins = GO_BONUS[rar]; w.coins += res.coins; } else { res.bond = 5; next = Math.min(99999, next + 5); } // 같은 친구를 또 만나면 호감도가 올라요
    if (mainNow) w.bond = next; else w.bonds[s.mid] = next;
    bag.dex[s.mid] = [(d ? d[0] : 0) + 1, Math.max(d ? d[1] : 1, s.lv), (d && d[2]) || s.shiny ? 1 : 0]; bag.n = (bag.n || 0) + 1;
    if (s.story) { const st = goStory(bag); if (GO_STORY[st.ch] && GO_STORY[st.ch].g === s.mid && goDone(st)) st.g = true; res.story = true; }
    else goCount(bag, ['catch', WILD[s.mid].type]);
    await put('wallets', u, w); res.bag = goPub(w); res.me = goMe(u); return ok(res);
  }
  if (method === 'POST' && path === '/api/go/story') {
    need(); if (!limit(hits, 'gost|' + u, 120, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const w = wallet(u); if (!isMascot(w.mascot)) throw bad('마스코트를 먼저 골라 주세요');
    const bag = goBag(w), st = goStory(bag), d = GO_STORY[st.ch]; if (!d) throw bad('이야기를 모두 끝냈어요', 409);
    if (+body.ch !== st.ch) throw bad('이미 지나간 이야기예요', 409); // 두 번 눌러도 한 번만
    if (body.act === 'start') { if (!st.on) { st.on = true; st.c = {}; st.g = false; await put('wallets', u, w); } return ok({ me: goMe(u) }); }
    if (body.act === 'guard') { // 수호자와 만나기
      if (!goDone(st) || !d.g || st.g) throw bad('아직 수호자를 만날 수 없어요', 409);
      if (str(body.zone, 8) !== d.zone) throw bad('수호자가 있는 지역으로 가야 해요', 409);
      if (bag.orb + bag.great + bag.rainbow < 5) { bag.orb += 5; await put('wallets', u, w); } // 구슬이 없어서 이야기가 막히지 않게
      const g = goLive(u); let s = g.list.find((x) => x.story && x.mid === d.g);
      if (!s) { s = { id: rid(), mid: d.g, lv: 6 + st.ch, shiny: false, exp: 0, berry: false, story: true }; g.list.push(s); }
      s.exp = now() + 15 * 60000;
      return ok({ s: { id: s.id, mid: s.mid, lv: s.lv, shiny: false, story: true }, bag: goPub(w) });
    }
    if (body.act === 'claim') {
      if (!goDone(st) || (d.g && !st.g)) throw bad('아직 임무가 남았어요', 409);
      w.coins += d.coins; bag.orb = Math.max(bag.orb, Math.min(GO_ORB_MAX, bag.orb + d.orb)); bag.rainbow += d.rainbow || 0;
      bag.st = { ch: st.ch + 1, on: false, c: {}, g: false }; await put('wallets', u, w);
      return ok({ coins: d.coins, orb: d.orb, rainbow: d.rainbow || 0, bag: goPub(w), me: goMe(u) });
    }
    throw bad('모르는 요청이에요');
  }
  if (method === 'POST' && path === '/api/go/main') { // 잡은 친구(또는 처음 고른 대표 친구)를 내 마스코트로
    need(); if (!limit(hits, 'gom|' + u, 20, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const w = wallet(u), id = str(body.id, 20), bag = goBag(w); if (!isMascot(id)) throw bad('없는 마스코트예요');
    if (!isMascot(w.mascot)) throw bad('처음 친구를 먼저 골라 주세요');
    if (id !== w.mascot && !(WILD[id] ? bag.dex[id] : id === w.starter)) throw bad('아직 잡지 못한 친구예요', 403);
    if (id !== w.mascot) { goSwap(w, id); await put('wallets', u, w); }
    return ok({ mascot: w.mascot, lv: btLevel(w), me: goMe(u) });
  }
  if (method === 'POST' && path === '/api/mascot-feed') {
    need(); if (!limit(hits, 'feed|' + u, 20, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const f = FOODS[str(body.food, 10)]; if (!f) throw bad('없는 먹이예요');
    const w = wallet(u); if (!isMascot(w.mascot)) throw bad('마스코트를 먼저 골라 주세요');
    const cur = fullness(w); if (cur >= FULL_BLOCK) throw bad('배불러서 지금은 못 먹어요. 조금 있다가 줘요');
    if (w.coins < f.cost) throw bad('스타더스트가 모자라요');
    w.coins -= f.cost; w.fed = Math.min(100, cur + f.full); w.fedAt = now();
    const before = w.bond || 0; w.bond = Math.min(before + f.bond, 99999);
    let gift = 0, kind = '';
    if (Math.floor(w.bond / BOND_GIFT_EVERY) > Math.floor(before / BOND_GIFT_EVERY)) { gift = 20 + 10 * Math.min(Math.floor(w.bond / BOND_GIFT_EVERY), 8); kind = 'milestone'; }
    else if (Math.random() < f.gift) { gift = Math.max(1, Math.round(f.cost * (0.5 + Math.random()))); kind = 'lucky'; }
    if (gift) { w.coins += gift; w.gifts = (w.gifts || 0) + 1; }
    await put('wallets', u, w);
    return ok({ bond: w.bond, full: Math.round(w.fed), gift, kind, coins: w.coins });
  }
  if (method === 'POST' && path === '/api/mascot-love') {
    need(); if (!limit(hits, 'love|' + u, 40, 60000)) throw bad('잠시 후에 다시 해 주세요', 429);
    const n = Math.max(1, Math.min(3, Math.floor(+body.n || 1)));
    const w = wallet(u); w.mlove = Math.min((w.mlove || 0) + n, 99999); await put('wallets', u, w); return ok({ love: w.mlove });
  }
  if (method === 'POST' && path === '/api/change-password') {
    need(); const pw = typeof body.pw === 'string' ? body.pw : '';
    if (!limit(fails, 'pw|' + u, 10, 600000)) throw bad('잠시 후에 다시 해 주세요', 429);
    if (!checkPw(C.accounts[u], body.old)) throw bad('지금 비밀번호가 틀렸어요', 403);
    if (pw.length < 4 || pw.length > 40) throw bad('새 비밀번호는 4자 이상이에요');
    const a = C.accounts[u]; a.salt = crypto.randomBytes(8).toString('hex'); a.hash = hashPw(pw, a.salt); a.pv = (a.pv || 0) + 1;
    await put('accounts', u, a); return ok({ token: sign(u) });
  }
  if (method === 'POST' && path === '/api/delete-account') {
    need(); if (isAdmin(u)) throw bad('어드민 계정은 지울 수 없어요', 403);
    if (!limit(fails, 'pw|' + u, 10, 600000)) throw bad('잠시 후에 다시 해 주세요', 429);
    if (!checkPw(C.accounts[u], body.pw)) throw bad('비밀번호가 틀렸어요', 403);
    await removeAccount(u); return ok();
  }

  /* 어드민 */
  if (method === 'POST' && path === '/api/admin/give') {
    adm(); const id = str(body.id, 16), w = C.wallets[id]; if (!w) throw bad('없는 사람이에요', 404);
    w.coins += Math.max(1, Math.min(10000, Math.floor(+body.coins || 100))); await put('wallets', id, w); return ok();
  }
  if (method === 'POST' && path === '/api/admin/gift-all') {
    adm(); if (!isOwner(u)) throw bad('이벤트는 메인 어드민만 열 수 있어요', 403); const c = Math.max(1, Math.min(10000, Math.floor(+body.coins || 0)));
    for (const id of Object.keys(C.wallets)) { C.wallets[id].coins += c; await put('wallets', id, C.wallets[id]); }
    await put('posts', rid(), { title: '🎁 ' + (str(body.title, 40) || '스타더스트 선물'), body: '모두에게 스타더스트 ' + c + '개를 드렸어요!', author: u, authorName: 'KS STUDIO', notice: true, created: now() });
    return ok();
  }
  if (method === 'POST' && path === '/api/admin/reset-password') {
    adm(); const id = str(body.id, 16), pw = typeof body.pw === 'string' ? body.pw : '', a = C.accounts[id];
    if (!a) throw bad('없는 사람이에요', 404); if (pw.length < 4 || pw.length > 40) throw bad('4자 이상으로 적어 주세요');
    a.salt = crypto.randomBytes(8).toString('hex'); a.hash = hashPw(pw, a.salt); a.pv = (a.pv || 0) + 1; await put('accounts', id, a); return ok();
  }
  if (method === 'POST' && path === '/api/admin/delete-account') {
    adm(); const id = str(body.id, 16); if (isAdmin(id)) throw bad('어드민 계정은 지울 수 없어요', 403); await removeAccount(id); return ok();
  }
  if (method === 'POST' && path === '/api/admin/official') {
    adm(); const g = C.games[str(body.g, 80)]; if (!g) throw bad('없는 게임이에요', 404);
    g.official = !!body.official; if (g.official) g.ownerName = 'KS STUDIO'; await put('games', body.g, g); return ok();
  }
  if (method === 'GET' && path === '/api/admin/export') { adm(); return { docs: COLS.flatMap((col) => Object.keys(C[col]).map((id) => ({ col, id, data: C[col][id] }))) }; }
  if (method === 'POST' && path === '/api/admin/import') { // 백업 파일 불러오기 (같은 id는 덮어써요)
    adm(); if (!isOwner(u)) throw bad('백업 불러오기는 메인 어드민만 할 수 있어요', 403); const docs = Array.isArray(body.docs) ? body.docs : []; let n = 0;
    for (const d of docs) if (d && COLS.indexOf(d.col) >= 0 && typeof d.id === 'string' && d.data && typeof d.data === 'object') { await put(d.col, d.id, d.data); n++; }
    return ok({ count: n });
  }
  throw bad('없는 주소예요', 404);
}

function cors(req, res) {
  const o = req.headers.origin, allow = ORIGIN.split(',').map((s) => s.trim());
  if (ORIGIN === '*') res.setHeader('Access-Control-Allow-Origin', '*');
  else if (o && allow.indexOf(o) >= 0) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Max-Age', '86400');
}

const server = http.createServer((req, res) => {
  cors(req, res);
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/') { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('ksstudio server ok'); }
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const auth0 = req.headers.authorization || '';
  const big = url.pathname === '/api/admin/import'; // 백업 불러오기만 큰 요청을 받고, 어드민만 보낼 수 있어요
  if (big && !isAdmin(verify(auth0.startsWith('Bearer ') ? auth0.slice(7) : ''))) { send(403, { ok: false, error: '어드민만 할 수 있어요' }); return req.resume(); }
  const maxBody = big ? 2e7 : 3e5;
  let size = 0; const chunks = [];
  req.on('data', (c) => { size += c.length; if (size > maxBody) { req.destroy(); } else chunks.push(c); });
  req.on('end', async () => {
    try {
      if (req.method !== 'GET' && !limit(hits, 'w|' + ip, +process.env.WRITE_LIMIT || 120, 60000)) throw bad('요청이 너무 많아요', 429);
      let body = {};
      if (chunks.length) { try { body = JSON.parse(Buffer.concat(chunks).toString()); } catch (e) { throw bad('요청 형식이 올바르지 않아요'); } }
      const auth = req.headers.authorization || '', u = verify(auth.startsWith('Bearer ') ? auth.slice(7) : '');
      send(200, await route(req, req.method, url.pathname, url.searchParams, body || {}, u, ip));
    } catch (e) {
      if (e instanceof HttpError) send(e.code, { ok: false, error: e.message });
      else { console.error(e); send(500, { ok: false, error: '서버에 문제가 생겼어요' }); }
    }
  });
});

async function boot() {
  const rows = await store.load();
  rows.forEach((r) => { if (C[r.col]) C[r.col][r.id] = typeof r.data === 'string' ? JSON.parse(r.data) : r.data; });
  for (const k of Object.keys(C.chat)) chatSeq = Math.max(chatSeq, C.chat[k].s || 0);
  if (ADMIN_PASSWORD && !C.accounts[ADMIN_ID]) {
    const salt = crypto.randomBytes(8).toString('hex');
    await put('accounts', ADMIN_ID, { salt, hash: hashPw(ADMIN_PASSWORD, salt), created: now(), pv: 0 });
    await put('wallets', ADMIN_ID, newWallet(ADMIN_ID));
    console.log('어드민 계정을 만들었어요: ' + ADMIN_ID);
  } else if (!C.accounts[ADMIN_ID]) console.warn('[warn] ADMIN_PASSWORD 가 없어서 어드민 계정이 아직 없어요.');
  await new Promise((r) => server.listen(PORT, r));
  console.log('ksstudio server on ' + PORT + ' · store=' + store.kind + ' · docs=' + rows.length);
}
if (require.main === module) boot().catch((e) => { console.error(e); process.exit(1); });
module.exports = { boot, server, C, store };
