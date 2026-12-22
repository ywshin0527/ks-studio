'use strict';
// 서버 규칙 자동 점검: STORE=memory 로 서버를 띄우고 실제 요청을 보내 봐요.  실행: node test.js
process.env.STORE = 'memory'; process.env.PORT = '0'; process.env.ADMIN_ID = 'boss'; process.env.ADMIN_PASSWORD = 'adminpw1';
process.env.TOKEN_SECRET = 'test-secret'; process.env.KART_COOLDOWN_MS = '0'; process.env.BATTLE_DAILY = '2'; process.env.WRITE_LIMIT = '2000'; process.env.GO_LUCK = '1'; process.env.SUB_ADMINS = 'lk_studio'; // 보조 어드민 기능 시험용
const assert = require('assert');
const { boot, server, C } = require('./server');
let base, pass = 0;
async function call(method, path, body, tok) {
  const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { s: r.status, j: await r.json() };
}
const t = async (name, fn) => { await fn(); pass++; console.log('ok  ' + name); };
const LOGO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
(async () => {
  await boot(); base = 'http://127.0.0.1:' + server.address().port;
  let admin, a, b;
  await t('어드민 계정은 가입할 수 없고, 비밀번호로만 로그인', async () => {
    assert.strictEqual((await call('POST', '/api/signup', { id: 'boss', pw: 'x1234' })).s, 403);
    const r = await call('POST', '/api/login', { id: 'boss', pw: 'adminpw1' }); assert.strictEqual(r.s, 200); admin = r.j.token;
    assert.strictEqual((await call('POST', '/api/login', { id: 'boss', pw: 'nope' })).s, 401);
  });
  await t('가입 시 코인 100, 중복 아이디 막기', async () => {
    a = (await call('POST', '/api/signup', { id: 'alice', pw: 'pw1234' })).j.token; b = (await call('POST', '/api/signup', { id: 'bob', pw: 'pw1234' })).j.token;
    assert.strictEqual((await call('POST', '/api/signup', { id: 'alice', pw: 'pw1234' })).s, 409);
    const d = (await call('GET', '/api/data', null, a)).j.data; assert.strictEqual(d.wallets.length, 1); assert.strictEqual(d.wallets[0].coins, 100);
    assert.strictEqual(d.accounts.length, 0); assert.ok(!JSON.stringify(d).includes('hash'));
  });
  await t('잘못된 토큰은 로그인 취급 안 함', async () => { assert.strictEqual((await call('POST', '/api/doc', { col: 'posts', data: { title: 'x' } }, a + 'x')).s, 401); });
  let gid;
  await t('게임 올리기: 허용 호스트만, 공식 체크는 어드민만', async () => {
    const g = { name: 'G', url: 'https://evil.example.com/x', logo: LOGO, price: 50, official: true };
    assert.strictEqual((await call('POST', '/api/doc', { col: 'games', data: g }, a)).s, 400);
    g.url = 'https://alice.github.io/g/'; assert.strictEqual((await call('POST', '/api/doc', { col: 'games', id: 'g1', data: g }, a)).s, 200);
    gid = 'g1'; const got = (await call('GET', '/api/data', null, a)).j.data.games.find((x) => x.id === gid);
    assert.strictEqual(got.official, false); assert.strictEqual(got.owner, 'alice'); assert.strictEqual(got.price, 50);
  });
  await t('유료 게임 주소는 낸 사람에게만 보임, 구매하면 코인이 올린 사람에게', async () => {
    const seen = (tok) => call('GET', '/api/data', null, tok).then((r) => r.j.data.games.find((x) => x.id === gid));
    assert.ok((await seen(a)).url); assert.ok(!(await seen(b)).url);
    assert.strictEqual((await call('POST', '/api/buy', { g: gid }, b)).s, 200);
    assert.ok((await seen(b)).url);
    assert.strictEqual((await call('GET', '/api/data', null, b)).j.data.wallets[0].coins, 50);
    assert.strictEqual((await call('GET', '/api/data', null, a)).j.data.wallets[0].coins, 150);
    assert.strictEqual((await call('POST', '/api/buy', { g: gid }, b)).s, 200); // 두 번 눌러도 두 번 내지 않아요
    assert.strictEqual((await call('GET', '/api/data', null, b)).j.data.wallets[0].coins, 50);
  });
  await t('남의 게임은 못 지우고, 주인과 어드민은 지울 수 있음', async () => {
    assert.strictEqual((await call('DELETE', '/api/doc/games/' + gid, null, b)).s, 403);
    assert.strictEqual((await call('DELETE', '/api/doc/games/' + gid, null, a)).s, 200);
  });
  await t('좋아요는 내 이름으로만', async () => {
    await call('POST', '/api/doc', { col: 'games', id: 'g2', data: { name: 'H', url: 'https://x.itch.io/h', logo: LOGO } }, a);
    await call('POST', '/api/doc', { col: 'likes', data: { g: 'g2', u: 'alice' } }, b);
    const l = (await call('GET', '/api/data', null, b)).j.data.likes; assert.deepStrictEqual(l.map((x) => x.id), ['g2__bob']);
  });
  await t('이벤트 코인은 한 번만, 끝난 이벤트는 못 받음', async () => {
    const live = Date.now() < Date.UTC(2026, 11, 14, 23, 59, 59) - 9 * 36e5; // 오픈 기념 이벤트는 12/14 에 끝나요
    const first = (await call('POST', '/api/claim-drop', { id: 'launch500' }, b)).s;
    if (live) { assert.strictEqual(first, 200); assert.strictEqual((await call('POST', '/api/claim-drop', { id: 'launch500' }, b)).s, 409); }
    else assert.ok(first >= 400, '끝난 이벤트는 받을 수 없어요');
    assert.strictEqual((await call('POST', '/api/doc', { col: 'drops', data: { coins: 5, title: 'x' } }, b)).s, 403);
    assert.strictEqual((await call('POST', '/api/doc', { col: 'drops', id: 'd1', data: { coins: 20, title: '이벤트', end: Date.now() + 1e6 } }, admin)).s, 200);
    assert.strictEqual((await call('POST', '/api/claim-drop', { id: 'd1' }, b)).s, 200);
  });
  await t('채굴장은 하루 한 번, 연속 보너스는 첫날 0', async () => {
    assert.strictEqual((await call('POST', '/api/doc', { col: 'mines', id: 'm1', data: { name: '채굴', url: 'https://x.itch.io/m', coins: 10 } }, admin)).s, 200);
    const r = await call('POST', '/api/claim-mine', { id: 'm1' }, a); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.bonus, 0);
    assert.strictEqual((await call('POST', '/api/claim-mine', { id: 'm1' }, a)).s, 409);
  });
  await t('카트 보상은 1~10, 하루 한 번만', async () => {
    assert.strictEqual((await call('POST', '/api/reward', { n: 999 }, a)).s, 400);
    assert.strictEqual((await call('POST', '/api/reward', { n: 10 }, b)).s, 200);
    const again = await call('POST', '/api/reward', { n: 10 }, b);
    assert.strictEqual(again.s, 429); assert.ok(/오늘/.test(again.j.error));
  });
  await t('일반 유저는 어드민 기능을 못 씀', async () => {
    for (const p of ['/api/admin/give', '/api/admin/gift-all', '/api/admin/reset-password', '/api/admin/official', '/api/admin/import'])
      assert.strictEqual((await call('POST', p, { id: 'alice', coins: 999 }, a)).s, 403, p);
    assert.strictEqual((await call('GET', '/api/admin/export', null, a)).s, 403);
  });
  await t('어드민: 코인 지급, 전체 지급, 비번 초기화(기존 토큰 무효)', async () => {
    const before = (await call('GET', '/api/data', null, b)).j.data.wallets[0].coins;
    await call('POST', '/api/admin/give', { id: 'bob', coins: 100 }, admin);
    await call('POST', '/api/admin/gift-all', { coins: 7, title: '선물' }, admin);
    assert.strictEqual((await call('GET', '/api/data', null, b)).j.data.wallets[0].coins, before + 107);
    await call('POST', '/api/admin/reset-password', { id: 'bob', pw: 'newpw1' }, admin);
    assert.strictEqual((await call('GET', '/api/data', null, b)).j.data.me.uid, '');
    assert.strictEqual((await call('POST', '/api/login', { id: 'bob', pw: 'newpw1' })).s, 200);
  });
  await t('마스코트: 정해진 8마리만, 친밀도는 서버가 한 번에 최대 3씩, 로그인 필요', async () => {
    assert.strictEqual((await call('POST', '/api/mascot', { id: 'dragon' }, a)).s, 400);
    assert.strictEqual((await call('POST', '/api/mascot', { id: 'bulbul' })).s, 401);
    assert.strictEqual((await call('POST', '/api/mascot', { id: 'hexa' }, a)).s, 200);
    assert.strictEqual((await call('POST', '/api/mascot', { id: 'hexa' }, a)).s, 200); // 같은 친구는 OK
    assert.strictEqual((await call('POST', '/api/mascot', { id: 'malang' }, a)).s, 409); // 한 번 고르면 변경 불가
    assert.strictEqual((await call('POST', '/api/mascot-love', { n: 999 }, a)).j.love, 3);
    assert.strictEqual((await call('POST', '/api/mascot-love', { n: 1 }, a)).j.love, 4);
    const w = (await call('GET', '/api/data', null, a)).j.data.wallets[0]; assert.strictEqual(w.mascot, 'hexa'); assert.strictEqual(w.mlove, 4);
  });
  await t('수다방 채팅: 로그인해야 보내고, 길이·도배 제한, 내 메시지만 지움', async () => {
    const carol = (await call('POST', '/api/signup', { id: 'carol', pw: 'pw1234' })).j.token;
    assert.strictEqual((await call('POST', '/api/chat', { text: 'hi' })).s, 401);
    assert.strictEqual((await call('POST', '/api/chat', { text: '   ' }, a)).s, 400);
    const r1 = await call('POST', '/api/chat', { text: '안녕!' + 'ㅋ'.repeat(300) }, a); assert.strictEqual(r1.s, 200); assert.ok(r1.j.msg.text.length <= 200);
    const first = r1.j.msg;
    const lst = await call('GET', '/api/chat?after=0'); assert.ok(lst.j.msgs.some((m) => m.id === first.id));
    assert.strictEqual((await call('GET', '/api/chat?after=' + first.s)).j.msgs.length, 0);
    assert.strictEqual((await call('POST', '/api/chat/delete', { id: first.id }, admin)).s, 200); // 어드민은 지울 수 있어요
    const r2 = await call('POST', '/api/chat', { text: '둘째' }, a);
    assert.strictEqual((await call('POST', '/api/chat/delete', { id: r2.j.msg.id }, carol)).s, 403);
    assert.strictEqual((await call('POST', '/api/chat/delete', { id: r2.j.msg.id }, a)).s, 200);
    let hit = 0; for (let i = 0; i < 10; i++) if ((await call('POST', '/api/chat', { text: 'x' + i }, a)).s === 429) hit++; assert.ok(hit > 0);
  });
  await t('마스코트 키우기: 먹이 값, 배부름, 호감도, 선물', async () => {
    const dan = (await call('POST', '/api/signup', { id: 'dan', pw: 'pw1234' })).j.token;
    assert.strictEqual((await call('POST', '/api/mascot-feed', { food: 'candy' })).s, 401);
    assert.strictEqual((await call('POST', '/api/mascot-feed', { food: 'candy' }, dan)).s, 400); // 마스코트 없음
    await call('POST', '/api/mascot', { id: 'bulbul' }, dan);
    assert.strictEqual((await call('POST', '/api/mascot-feed', { food: 'pizza' }, dan)).s, 400);
    const r1 = await call('POST', '/api/mascot-feed', { food: 'candy' }, dan); assert.strictEqual(r1.s, 200);
    assert.strictEqual(r1.j.coins, 100 - 5 + r1.j.gift); assert.strictEqual(r1.j.bond, 2); assert.strictEqual(r1.j.full, 30);
    const r2 = await call('POST', '/api/mascot-feed', { food: 'cookie' }, dan); assert.strictEqual(r2.s, 200); assert.strictEqual(r2.j.full, 85);
    assert.strictEqual((await call('POST', '/api/mascot-feed', { food: 'candy' }, dan)).s, 400); // 배불러요
  });
  await t('아이템 상점: 값, 보관, 코드 만들기, 한 번만 쓰는 코드', async () => {
    const eve = (await call('POST', '/api/signup', { id: 'eve', pw: 'pw1234' })).j.token;
    await call('POST', '/api/admin/give', { id: 'eve', coins: 1400 }, admin); // 100 + 1400 = 1500
    assert.strictEqual((await call('POST', '/api/shop-buy', { item: 'skincase' })).s, 401);
    assert.strictEqual((await call('POST', '/api/shop-buy', { item: 'nope' }, eve)).s, 400);
    assert.strictEqual((await call('POST', '/api/shop-buy', { item: 'ticket', qty: 99 }, eve)).s, 400);
    const r = await call('POST', '/api/shop-buy', { item: 'skincase', qty: 2 }, eve); assert.strictEqual(r.s, 200); assert.strictEqual(r.j.coins, 500); assert.strictEqual(r.j.count, 2); // 스킨 케이스 500
    const r2 = await call('POST', '/api/shop-buy', { item: 'ticket_ltd', qty: 2 }, eve); assert.strictEqual(r2.j.coins, 0); // 한정 티켓 250
    assert.strictEqual((await call('POST', '/api/shop-buy', { item: 'ticket' }, eve)).s, 400); // 스타더스트 부족
    assert.strictEqual((await call('POST', '/api/item-code', { item: 'ticket' }, eve)).s, 400); // 가진 게 없어요
    const c = await call('POST', '/api/item-code', { item: 'skincase' }, eve); assert.strictEqual(c.s, 200); assert.ok(/^KS-[0-9A-F]{10}$/.test(c.j.code));
    assert.strictEqual((await call('POST', '/api/voucher/redeem', { code: c.j.code, game: 'CATWAR' })).s, 400); // 다른 게임이면 거절, 코드는 그대로
    const rd = await call('POST', '/api/voucher/redeem', { code: c.j.code.toLowerCase(), game: 'shotter' }); assert.strictEqual(rd.s, 200); assert.strictEqual(rd.j.game, 'SHOTTER'); assert.strictEqual(rd.j.user, 'eve');
    assert.strictEqual((await call('POST', '/api/voucher/redeem', { code: c.j.code })).s, 409);
    assert.strictEqual((await call('POST', '/api/voucher/redeem', { code: 'KS-NOPE' })).s, 404);
    const snap = await call('GET', '/api/data', null, eve); assert.strictEqual(snap.j.data.wallets.find((w) => w.id === 'eve').items.skincase, 1);
  });
  await t('마스코트 배틀: 시작, 판정, 하루 보상 제한, 다른 사람 마스코트', async () => {
    const fy = (await call('POST', '/api/signup', { id: 'fay', pw: 'pw1234' })).j.token, gus = (await call('POST', '/api/signup', { id: 'gus', pw: 'pw1234' })).j.token;
    assert.strictEqual((await call('POST', '/api/battle/start', {})).s, 401);
    assert.strictEqual((await call('POST', '/api/battle/start', {}, fy)).s, 400); // 마스코트 없음
    await call('POST', '/api/mascot', { id: 'bulbul' }, fy); await call('POST', '/api/mascot', { id: 'malang' }, gus);
    const op = await call('GET', '/api/battle/opponents', null, fy); assert.ok(op.j.list.some((x) => x.id === 'gus')); assert.ok(!op.j.list.some((x) => x.id === 'fay'));
    assert.strictEqual((await call('POST', '/api/battle/start', { mode: 'player', uid: 'fay' }, fy)).s, 404); // 나 자신은 안 돼요
    let wins = 0, rewarded = 0, before = (await call('GET', '/api/data', null, fy)).j.data.wallets.find((w) => w.id === 'fay').coins;
    for (let g = 0; g < 8 && rewarded < 3; g++) {
      const st = await call('POST', '/api/battle/start', g % 2 ? { mode: 'player', uid: 'gus' } : { level: 'easy' }, fy); assert.strictEqual(st.s, 200); assert.strictEqual(st.j.me.moves.length, 4);
      let r, n = 0; do { r = await call('POST', '/api/battle/move', { id: st.j.id, move: n % 5 === 4 ? 3 : 2 }, fy); if (r.s === 400) r = await call('POST', '/api/battle/move', { id: st.j.id, move: 1 }, fy); assert.strictEqual(r.s, 200); n++; } while (!r.j.over && n < 80);
      assert.ok(r.j.over); if (r.j.win) { wins++; if (r.j.reward) rewarded++; else assert.ok(r.j.capped); }
      assert.strictEqual((await call('POST', '/api/battle/move', { id: st.j.id, move: 1 }, fy)).s, 404); // 끝난 배틀은 사라져요
    }
    const after = (await call('GET', '/api/data', null, fy)).j.data.wallets.find((w) => w.id === 'fay');
    assert.ok(rewarded <= 2, '하루 보상 제한'); assert.strictEqual(after.bw, wins); assert.ok(after.coins >= before);
    const st2 = await call('POST', '/api/battle/start', { level: 'normal' }, fy);
    assert.strictEqual((await call('POST', '/api/battle/move', { id: st2.j.id, move: 1 }, gus)).s, 404); // 남의 배틀은 못 건드려요
    assert.strictEqual((await call('POST', '/api/battle/move', { id: st2.j.id, move: 9 }, fy)).s, 400);
  });
  await t('보스 배틀: 시작, 힘 모으기·필살기, 방어 자세, 보스별 하루 한 번 보상', async () => {
    const hk = (await call('POST', '/api/signup', { id: 'hank', pw: 'pw1234' })).j.token;
    await call('POST', '/api/mascot', { id: 'hexa' }, hk);
    const bl = await call('GET', '/api/battle/bosses', null, hk); assert.strictEqual(bl.j.list.length, 5); assert.ok(bl.j.list.every((b) => !b.done));
    assert.strictEqual((await call('POST', '/api/battle/start', { mode: 'boss', boss: 'nope' }, hk)).s, 404);
    const n = await call('POST', '/api/battle/start', { level: 'easy' }, hk);
    assert.strictEqual((await call('POST', '/api/battle/move', { id: n.j.id, move: 4 }, hk)).s, 400); // 일반 배틀엔 방어 자세가 없어요
    const st = await call('POST', '/api/battle/start', { mode: 'boss', boss: 'slime' }, hk); assert.strictEqual(st.s, 200);
    assert.strictEqual(st.j.guard, 3); assert.strictEqual(st.j.foe.boss, 'slime');
    let sawCharge = false, sawBig = false, r, i = 0, g = 0;
    do {
      const mv = r && r.charging && g < 3 ? (g++, 4) : (r && r.me < st.j.me.max * 0.3 && r.healLeft > 0 ? 3 : 2);
      r = await call('POST', '/api/battle/move', { id: st.j.id, move: mv }, hk); assert.strictEqual(r.s, 200); r = Object.assign({ s: 200 }, r.j); i++;
      r.log.forEach((e) => { if (e.charge) sawCharge = true; if (/필살기/.test(e.t)) sawBig = true; });
    } while (!r.over && i < 80);
    assert.ok(r.over); assert.ok(sawCharge, '3턴마다 힘을 모아요'); assert.ok(sawBig || r.win, '모은 뒤에 필살기');
    if (r.win) assert.strictEqual(r.reward, 40);
    const bl2 = await call('GET', '/api/battle/bosses', null, hk); assert.strictEqual(bl2.j.list.find((b) => b.id === 'slime').done, !!r.win);
  });
  await t('보조 어드민(lk_studio): 어드민 기능은 쓰되 이벤트·백업 불러오기는 못 함', async () => {
    const lk = (await call('POST', '/api/signup', { id: 'lk_studio', pw: 'pw1234' })).j.token;
    const me = (await call('GET', '/api/data', null, lk)).j.data.me; assert.strictEqual(me.admin, true); assert.strictEqual(me.events, false);
    assert.strictEqual((await call('GET', '/api/data', null, admin)).j.data.me.events, true);
    assert.strictEqual((await call('POST', '/api/doc', { col: 'drops', id: 'lkd', data: { coins: 5, title: 'x' } }, lk)).s, 403);
    assert.strictEqual((await call('POST', '/api/admin/gift-all', { coins: 5 }, lk)).s, 403);
    assert.strictEqual((await call('POST', '/api/admin/import', { docs: [] }, lk)).s, 403);
    await call('POST', '/api/doc', { col: 'drops', id: 'ownd', data: { coins: 5, title: 'y', end: Date.now() + 1e6 } }, admin);
    assert.strictEqual((await call('DELETE', '/api/doc/drops/ownd', null, lk)).s, 403);
    assert.strictEqual((await call('POST', '/api/doc', { col: 'posts', id: 'lkp', data: { title: '공지', body: 'b', notice: true } }, lk)).s, 200); // 글·공지는 가능
    assert.strictEqual((await call('DELETE', '/api/doc/posts/lkp', null, lk)).s, 200);
    assert.strictEqual((await call('POST', '/api/admin/give', { id: 'lk_studio', coins: 10 }, lk)).s, 200); // 그 밖의 어드민 기능
    assert.strictEqual((await call('DELETE', '/api/doc/drops/ownd', null, admin)).s, 200);
  });
  /* ── STARLIGHT GO ── */
  const { GO } = require('./server'), K = require('./gocore');
  const go = (act, b, tk) => call(act === 'me' ? 'GET' : 'POST', '/api/go/' + act, act === 'me' ? null : b || {}, tk);
  const join = async (id, m) => { const tk = (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token; await call('POST', '/api/mascot', { id: m || 'doldol' }, tk); return tk; };
  await t('탐험: 규칙집과 화면 목록이 같고, 대표만 처음에 고를 수 있고, 이상한 요청은 막음', async () => {
    const { KSWILD } = require('../go/wild.js'); assert.deepStrictEqual(KSWILD.list.map((m) => m.id + m.type + m.rar + m.evo).sort(), K.WILD_IDS.map((id) => id + K.SP[id].type + K.SP[id].rar + K.SP[id].evo).sort());
    const gg = (await call('POST', '/api/signup', { id: 'gogo', pw: 'pw1234' })).j.token;
    assert.strictEqual((await go('look')).s, 401); assert.strictEqual((await go('look', {}, gg)).s, 400);
    for (const id of K.WILD_IDS) assert.strictEqual((await call('POST', '/api/mascot', { id }, gg)).s, 400, id);
    await call('POST', '/api/mascot', { id: 'doldol' }, gg); const me = (await go('me', null, gg)).j.me; assert.strictEqual(me.pets.length, 1); assert.strictEqual(me.pets[0].s, 'doldol'); assert.strictEqual(me.main, me.pets[0].i);
    for (const a of ['constructor', '__proto__', 'nope']) assert.strictEqual((await go(a, {}, gg)).s, 404);
    assert.strictEqual((await go('look', { x: K.SX, z: 0 }, gg)).s, 403); // 숨은 곳은 찾아야 갈 수 있어요
    assert.strictEqual((await go('secret', { x: 0, z: 0 }, gg)).s, 409); const f = (await go('secret', K.HOLE, gg)).j; assert.ok(f.first && f.orb.r === 3); assert.strictEqual((await go('secret', K.HOLE, gg)).j.first, false);
    assert.ok((await go('look', { x: K.SX, z: 0 }, gg)).j.list.every((s) => K.SP[s.s].rar >= 2));
    assert.strictEqual((await go('arms', { id: 'wave' }, gg)).s, 409); assert.strictEqual((await go('arms', { id: 'bigstar' }, gg)).s, 409);
    const st = await go('stop', { n: 3 }, gg); assert.strictEqual(st.s, 200); assert.strictEqual((await go('stop', { n: 3 }, gg)).s, 409); assert.strictEqual((await go('stop', { n: 999 }, gg)).s, 404);
  });
  await t('탐험: 희귀할수록 드물고 링크가 어려움, 진화는 친구마다 0~2번', async () => {
    let n = [0, 0, 0, 0, 0]; const W = {}, c = K.create({ wallet: (u) => W[u] || (W[u] = { name: u, coins: 0, mascot: 'hexa' }), save() {}, rid: () => Math.random().toString(36).slice(2), bad: (m) => Error(m), main() {}, spawnMs: 0 });
    for (let i = 0; i < 700; i++) { c.L('a').list = []; c.call('a', 'look', { x: 100, z: 60 }).list.forEach((s) => { n[K.SP[s.s].rar]++; }); }
    for (let i = 1; i < 5; i++) assert.ok(n[i] < n[i - 1] * .8, n.join());
    const e = [0, 1, 2].map((k) => K.WILD_IDS.filter((id) => K.SP[id].evo === k).length); assert.ok(e.every((x) => x >= 10), e.join()); assert.strictEqual(K.stageOf('sutkong', 60), 0); assert.strictEqual(K.stageOf('hexa', 32), 2);
  });
  await t('탐험: 야생 배틀 → 링크로 친구 되기, 훈련사 배틀, 보주, 팀, 교환 상인', async () => {
    const tk = await join('hunter'), l = (await go('look', { x: 80, z: 40 }, tk)).j.list; assert.ok(l.length >= 3);
    let r = (await go('wild', { i: l[0].i }, tk)).j.battle; assert.strictEqual(r.foe.team[0].s, l[0].s); assert.strictEqual((await go('wild', { i: l[1].i }, tk)).s, 409); assert.strictEqual((await go('team', { team: [] }, tk)).s, 409);
    assert.strictEqual((await go('act', { k: 'move', i: 2 }, tk)).s, 400); // 기운이 모자라요
    r = (await go('act', { k: 'link', q: 3 }, tk)).j; assert.ok(r.battle.over && r.battle.win === 1); assert.strictEqual(r.me.pets.length, 2); assert.strictEqual(r.me.en, 19); assert.strictEqual((await go('act', { k: 'link', q: 3 }, tk)).s, 404);
    await go('wild', { i: l[1].i }, tk); assert.strictEqual((await go('act', { k: 'link', q: 0 }, tk)).j.battle.over, false); r = (await go('act', { k: 'run' }, tk)).j; assert.strictEqual(r.battle.win, 2);
    C.wallets.hunter.go.pets.forEach((p) => { p.lv = 40; }); let b = (await go('npc', { n: 0 }, tk)).j.battle, k = 0; assert.strictEqual((await go('act', { k: 'link', q: 3 }, tk)).s, 409);
    while (!b.over && k++ < 60) { const x = await go('act', b.need === 'swap' ? { k: 'swap', i: b.me.team.findIndex((f) => f.hp > 0) } : { k: 'move', i: 0 }, tk); assert.strictEqual(x.s, 200); b = x.j.battle; r = x.j; } assert.strictEqual(b.win, 1); assert.ok(b.res.orb && b.res.coins === 10); assert.ok(r.me.npc.includes('0'));
    const o = b.res.orb, p = r.me.pets[1]; assert.strictEqual((await go('orb', { o: o.i, i: p.i }, tk)).j.me.orbs.find((q) => q.i === o.i).on, p.i); assert.strictEqual((await go('merge', { k: o.k, r: o.r }, tk)).s, 409);
    const g = C.wallets.hunter.go; for (let i = 0; i < 3; i++) g.orbs.push({ i: 'm' + i, k: 'hp', r: 1, on: '' }); assert.strictEqual((await go('merge', { k: 'hp', r: 1 }, tk)).j.orb.r, 2);
    assert.strictEqual((await go('swapnpc', { i: r.me.pets[0].i }, tk)).s, 409); // 대표는 교환 불가
    const sw = (await go('swapnpc', { i: p.i }, tk)).j; assert.ok(!sw.me.pets.some((q) => q.i === p.i)); assert.ok(sw.me.pets.some((q) => q.i === sw.got.i)); assert.strictEqual(sw.me.orbs.find((q) => q.i === o.i).on, ''); // 보주는 돌아와요
    await go('main', { i: sw.got.i }, tk); assert.strictEqual(C.wallets.hunter.mascot, sw.got.s); assert.strictEqual((await call('POST', '/api/mascot', { id: 'hexa' }, tk)).s, 409);
  });
  await t('탐험: 친구와 배틀·교환 (초대, 방 번호), 복사·가로채기 막음', async () => {
    const a = await join('pa'), b = await join('pb', 'hexa'), c = await join('pc', 'malang'); for (const [k, i] of [[a, 0], [b, 5], [c, 9]]) await go('sync', { x: i, z: 0 }, k);
    assert.strictEqual((await go('sync', { x: 0, z: 0 }, a)).j.near.length, 2); assert.strictEqual((await go('invite', { to: 'pb', kind: 'battle' }, a)).s, 200);
    const inv = (await go('sync', { x: 5, z: 0 }, b)).j.inbox[0]; assert.strictEqual(inv.kind, 'battle'); assert.strictEqual((await go('answer', { id: inv.id, yes: 1 }, c)).s, 404); assert.ok((await go('answer', { id: inv.id, yes: 1 }, b)).j.battle);
    let n = 0, va; do { va = (await go('sync', {}, a)).j.battle; if (va.over) break; assert.strictEqual((await go('act', { k: 'move', i: 0 }, a)).s, 200); assert.strictEqual((await go('act', { k: 'move', i: 0 }, a)).s, 409); await go('act', { k: 'move', i: 0 }, b); } while (n++ < 60);
    const vb = (await go('sync', {}, b)).j.battle; assert.ok(va.over); assert.strictEqual(va.win + vb.win, 1);
    const L1 = (await go('look', { x: 80, z: 0 }, a)).j.list[0], L2 = (await go('look', { x: 80, z: 0 }, b)).j.list[0]; await go('wild', { i: L1.i }, a); await go('wild', { i: L2.i }, b);
    const pa = (await go('act', { k: 'link', q: 3 }, a)).j.battle.res.pet, pb = (await go('act', { k: 'link', q: 3 }, b)).j.battle.res.pet;
    const code = (await go('room', { kind: 'trade' }, a)).j.code; assert.strictEqual((await go('enter', { code: '0' }, b)).s, 404); assert.ok((await go('enter', { code }, b)).j.trade); assert.strictEqual((await go('enter', { code }, c)).s, 404);
    assert.strictEqual((await go('trade', { k: 'offer', i: C.wallets.pa.go.pets[0].i }, a)).s, 409); assert.strictEqual((await go('trade', { k: 'offer', i: pb.i }, a)).s, 404);
    await go('trade', { k: 'offer', i: pa.i }, a); assert.strictEqual((await go('trade', { k: 'ok' }, a)).s, 409); await go('trade', { k: 'offer', i: pb.i }, b); await go('trade', { k: 'ok' }, a);
    await go('trade', { k: 'offer', i: pb.i }, b); let x = (await go('trade', { k: 'ok' }, b)).j.trade; assert.strictEqual(x.st, 'open'); // 바꾸면 다시 확인해야 해요
    x = (await go('trade', { k: 'ok' }, a)).j; assert.strictEqual(x.trade.st, 'done'); assert.strictEqual((await go('trade', { k: 'ok' }, b)).s, 409);
    const sa = C.wallets.pa.go.pets, sb = C.wallets.pb.go.pets; assert.strictEqual(sa.length, 2); assert.strictEqual(sb.length, 2); assert.strictEqual(sa[1].s, pb.s); assert.strictEqual(sb[1].s, pa.s); assert.strictEqual(sa[1].sz, pb.sz); assert.strictEqual((await go('sync', {}, b)).j.me.pets.length, 2);
  });
  await t('탐험: 레이드 (같이 잡기, 번호방, 등급 보상 한 번, 보스와 링크)', async () => {
    const a = await join('ra'), b = await join('rb', 'hexa'); for (const u of ['ra', 'rb']) GO.G(u).pets[0].lv = 60;
    const r = (await go('raid', { k: 'join', gate: 0, priv: 1 }, a)).j.raid; assert.ok(/^\d{4}$/.test(r.code)); assert.strictEqual((await go('raid', { k: 'join', gate: 5 }, b)).s, 404); assert.strictEqual((await go('enter', { code: r.code }, b)).j.raid.pl.length, 2);
    assert.strictEqual((await go('raid', { k: 'start' }, b)).s, 403); const f = (await go('raid', { k: 'start' }, a)).j.raid; assert.strictEqual(f.st, 'fight'); assert.strictEqual(f.pl.length, 4);
    assert.strictEqual((await go('raid', { k: 'hit', m: 2 }, a)).s, 409); GO.rooms.get(r.id).f.hp = 1; const w = (await go('raid', { k: 'hit', m: 1 }, a)).j; assert.strictEqual(w.raid.st, 'won'); const x = w.raid.res; assert.ok(x.coins >= 30 && x.orbs.length); assert.ok((await go('sync', {}, b)).j.raid.res.coins >= 30);
    const n = C.wallets.ra.go.pets.length, l = (await go('raid', { k: 'link', q: 2 }, a)).j; assert.ok(l.ok); assert.strictEqual(l.me.pets.length, n + 1); assert.strictEqual((await go('raid', { k: 'link', q: 2 }, a)).s, 409);
    await go('raid', { k: 'join', gate: 0, priv: 1 }, a); await go('raid', { k: 'start' }, a); GO.rooms.get(GO.L('ra').r).f.hp = 1; const again = (await go('raid', { k: 'hit', m: 1 }, a)).j.raid.res; assert.strictEqual(again.coins, 0); assert.strictEqual(again.orbs.length, 0);
  });
  await t('탐험: 레이드 보스 공격 피하기 (자리에서 벗어나기, 대시, 하트가 다 떨어지면 짐)', async () => {
    const a = await join('rc'); GO.G('rc').pets[0].lv = 30; await go('raid', { k: 'join', gate: 0, priv: 1 }, a); await go('raid', { k: 'start' }, a);
    const r = GO.rooms.get(GO.L('rc').r), p = r.pl.rc, hp = () => p.team.reduce((x, f) => x + f.hp, 0), atk = (o) => { r.next = Date.now() + 1e6; const x = Object.assign({ id: 900 + r.atk.length, k: 'slam', sh: [{ x: 0, z: 10, r: 2.5 }], m: 1, on: 0, at: Date.now(), done: {} }, o); r.atk.push(x); return x.id; }, pos = (id, rx, rz, d) => go('raid', Object.assign({ k: 'pos', id, rx, rz }, d ? { da: 50 } : {}), a);
    r.next = Date.now() + 1e6; r.atk.length = 0; p.x = 4; p.z = 10; let h = hp(); await pos(atk(), 4, 10); assert.strictEqual(hp(), h); // 벗어남
    let id = atk(); await pos(id, 0, 10); assert.ok(hp() < h); h = hp(); await pos(id, 0, 10); assert.strictEqual(hp(), h); // 맞음, 한 번만
    await pos(atk({ k: 'wave', sh: [] }), 0, 10, 1); assert.strictEqual(hp(), h); assert.ok(r.log.some((l) => l.a === 'dodge')); // 대시로 파도 피함
    await pos(atk({ at: Date.now() + 5000 }), 0, 10); assert.strictEqual(hp(), h); // 아직 안 터짐
    p.x = 0; p.z = 10; p.pt = Date.now(); await go('raid', { k: 'dash', rx: 10, rz: 15 }, a); assert.ok(Math.hypot(p.x, p.z - 10) < 7); // 순간이동 막음
    p.da = 0; r.life = 1; p.team.forEach((f) => { f.hp = 1; }); for (let i = 0; i < p.team.length; i++) await pos(atk({ k: 'wave', sh: [] }), 0, 10); assert.strictEqual(r.st, 'lost');
  });
  await t('탐험 이야기: 순서대로만, 임무·수호자·보상 한 번씩, 끝까지 깰 수 있음', async () => {
    const vm = require('vm'), win = {}; vm.runInNewContext(require('fs').readFileSync(__dirname + '/../go/story.js', 'utf8'), { window: win }); const CH = win.KSSTORY.CH; assert.strictEqual(CH.length, K.STORY.length);
    const tk = await join('story', 'hexa'), st = (act, ch, zone) => go('story', { act, ch, zone }, tk); assert.strictEqual((await st('claim', 0)).s, 409); assert.strictEqual((await st('start', 3)).s, 409);
    for (let ch = 0; ch < CH.length; ch++) {
      let me = (await st('start', ch)).j.me; assert.strictEqual(me.story.ch, ch); assert.strictEqual((await st('claim', ch)).s, 409); assert.strictEqual((await st('guard', ch, me.story.zone)).s, 409); assert.strictEqual(CH[ch].g || '', K.STORY[ch].g || '');
      if (ch) { assert.ok(CH[ch].talk.length); const by = me.story.by; assert.strictEqual((await go('story', { act: 'meet', ch, n: (by + 1) % 5 }, tk)).s, 409); me = (await go('story', { act: 'meet', ch, n: by }, tk)).j.me; assert.deepStrictEqual(me.story.m[0], ['meet', 1, 1]); }
      me.story.m.forEach(([k, n]) => { C.wallets.story.go.st.c[k] = n; });
      if (CH[ch].g) { assert.strictEqual((await st('claim', ch)).s, 409); assert.strictEqual((await st('guard', ch, 'nowhere')).s, 409); assert.strictEqual((await st('guard', ch, me.story.zone)).j.battle.foe.team[0].s, CH[ch].g); assert.ok((await go('act', { k: 'link', q: 1 }, tk)).j.battle.res.guard); }
      const r = await st('claim', ch); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); assert.strictEqual((await st('claim', ch)).s, 409);
    }
    const me = (await go('me', null, tk)).j.me; assert.strictEqual(me.story.end, true); assert.ok(me.arms.includes('comet'));
  });
  await t('비밀번호 바꾸기, 계정 삭제', async () => {
    const r = await call('POST', '/api/change-password', { old: 'pw1234', pw: 'second1' }, a); assert.strictEqual(r.s, 200); a = r.j.token;
    assert.strictEqual((await call('POST', '/api/change-password', { old: 'pw1234', pw: 'third33' }, a)).s, 403);
    assert.strictEqual((await call('POST', '/api/delete-account', { pw: 'wrong' }, a)).s, 403);
    assert.strictEqual((await call('POST', '/api/delete-account', { pw: 'second1' }, a)).s, 200);
    assert.strictEqual((await call('POST', '/api/login', { id: 'alice', pw: 'second1' })).s, 401);
    assert.ok(!(await call('GET', '/api/data', null, admin)).j.data.games.some((g) => g.owner === 'alice')); // 올린 게임도 같이 지워짐
  });
  await t('내보내기/불러오기, 변경 없으면 same 응답', async () => {
    const ex = await call('GET', '/api/admin/export', null, admin); assert.ok(ex.j.docs.length > 3);
    assert.strictEqual((await call('POST', '/api/admin/import', { docs: ex.j.docs }, admin)).j.count, ex.j.docs.length);
    const d = await call('GET', '/api/data', null, admin); assert.strictEqual((await call('GET', '/api/data?v=' + encodeURIComponent(d.j.v), null, admin)).j.same, true);
  });
  console.log('\n' + pass + '개 통과'); server.close(); process.exit(0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
