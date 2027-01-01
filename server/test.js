'use strict';
process.env.GO_LEGEND = '1'; // 전설 레이드가 열려 있을 때도 검사해요
// 서버 규칙 자동 점검: STORE=memory 로 서버를 띄우고 실제 요청을 보내 봐요.  실행: node test.js
process.env.STORE = 'memory'; process.env.PORT = '0'; process.env.ADMIN_ID = 'boss'; process.env.ADMIN_PASSWORD = 'adminpw1';
{ const Z = require('./gocore'), mk = Z.create; Z.create = (e) => mk(Object.assign({ xmas: false, ny: false, morph: 0 }, e)); } // 날짜와 우연에 흔들리지 않게
process.env.TOKEN_SECRET = 'test-secret'; process.env.KART_COOLDOWN_MS = '0'; process.env.BATTLE_DAILY = '2'; process.env.WRITE_LIMIT = '2000'; process.env.GO_LUCK = '1'; process.env.SUB_ADMINS = 'lk_studio'; // 보조 어드민 기능 시험용
const assert = require('assert');
const { boot, server, C, EVENTS, CALS, GO } = require('./server');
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
  await t('크리스마스 선물 메모: 한 사람당 3장, 60자, 내 것만 떼기', async () => {
    const put = (k, tok) => call('POST', '/api/doc', { col: 'comments', id: 'gm' + k, data: { p: 'xmas-gift', text: '장난감'.repeat(40) } }, tok);
    for (const k of [1, 2, 3]) assert.strictEqual((await put(k, a)).s, 200); assert.strictEqual((await put(4, a)).s, 409); assert.strictEqual((await put(5, b)).s, 200);
    const L = (await call('GET', '/api/data', null, b)).j.data.comments.filter((c) => c.p === 'xmas-gift'); assert.strictEqual(L.length, 4); assert.ok(L.every((c) => c.text.length <= 60));
    assert.strictEqual((await call('DELETE', '/api/doc/comments/gm1', null, b)).s, 403); assert.strictEqual((await call('DELETE', '/api/doc/comments/gm1', null, a)).s, 200);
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
  await t('워프 게이트: 최고 기록보다 10점 높으면 하루 한 번 15개', async () => {
    const day = 864e5, real = Date.now; let off = 0; Date.now = () => real() + off;
    try {
      const get = async () => (await call('GET', '/api/warp', null, a)).j, post = (score, ticket) => call('POST', '/api/warp', { score, ticket }, a);
      const coins = async () => (await call('GET', '/api/data', null, a)).j.data.wallets[0].coins;
      assert.strictEqual((await call('GET', '/api/warp')).s, 401);
      let v = await get(), c = await coins(); assert.strictEqual(v.goal, 10); assert.strictEqual(v.done, false);
      assert.strictEqual((await post(500, v.ticket)).s, 400); assert.strictEqual((await post(5, 'x.y')).s, 400);
      off += 60000; let r = (await post(7, v.ticket)).j; assert.strictEqual(r.got, 0); assert.strictEqual(r.goal, 10); assert.strictEqual(r.best, 7);
      off += 60000; r = (await post(12, r.ticket)).j; assert.strictEqual(r.got, 15); assert.ok(r.done); assert.strictEqual(await coins(), c + 15 + r.bonus);
      off += 60000; r = (await post(40, r.ticket)).j; assert.strictEqual(r.got, 0); assert.strictEqual(r.best, 40);
      off += day; v = await get(); assert.strictEqual(v.goal, 50); assert.strictEqual(v.done, false);
      off += 60000; r = (await post(49, v.ticket)).j; assert.strictEqual(r.got, 0); assert.strictEqual(r.goal, 50);
      off += 60000; r = (await post(50, r.ticket)).j; assert.strictEqual(r.got, 15); assert.strictEqual(r.best, 50);
    } finally { Date.now = real; }
  });
  await t('미니게임 셋: 게임마다 따로 15개, 없는 게임은 안 됨', async () => {
    const real = Date.now; let off = 0; Date.now = () => real() + off;
    try {
      for (const k of ['stack', 'core', 'freeze']) {
        const v = (await call('GET', '/api/mini/' + k, null, b)).j; assert.strictEqual(v.goal, 10); assert.strictEqual(v.done, false);
        assert.strictEqual((await call('POST', '/api/mini/' + k, { score: 900, ticket: v.ticket }, b)).s, 400);
        off += 60000; const r = (await call('POST', '/api/mini/' + k, { score: 21, ticket: v.ticket }, b)).j; assert.strictEqual(r.got, 15); assert.strictEqual(r.best, 21);
        off += 60000; const z = (await call('POST', '/api/mini/' + k, { score: 40, ticket: r.ticket }, b)).j; assert.strictEqual(z.got, 0); assert.strictEqual(z.best, 40);
      }
      const w = (await call('GET', '/api/data', null, b)).j.data.wallets[0]; assert.strictEqual(Object.keys(w.mini).length, 3);
      const v = (await call('GET', '/api/mini/stack', null, b)).j; assert.strictEqual((await call('POST', '/api/mini/core', { score: 1, ticket: v.ticket }, b)).s, 400, '다른 게임 표');
      assert.strictEqual((await call('GET', '/api/mini/constructor', null, b)).s, 404); off += 864e5; assert.strictEqual((await call('GET', '/api/mini/core', null, b)).j.goal, 50);
    } finally { Date.now = real; }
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
    assert.ok(rewarded <= 2, '하루 보상 제한'); assert.strictEqual(after.bw || 0, wins); assert.ok(after.coins >= before);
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
    const { KSWILD } = require('../go/wild.js'); assert.deepStrictEqual(KSWILD.list.map((m) => m.id + m.type + m.rar + m.evo).sort(), K.WILD_IDS.concat(K.XMAS_IDS, K.NY_IDS).map((id) => id + K.SP[id].type + K.SP[id].rar + K.SP[id].evo).sort());
    const gg = (await call('POST', '/api/signup', { id: 'gogo', pw: 'pw1234' })).j.token;
    assert.strictEqual((await go('look')).s, 401); assert.strictEqual((await go('look', {}, gg)).s, 400);
    for (const id of K.WILD_IDS.concat(K.XMAS_IDS, K.NY_IDS)) assert.strictEqual((await call('POST', '/api/mascot', { id }, gg)).s, 400, id);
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
  await t('우리 집: 집 안 물건은 집 안 크기에, 색 바꾸기, 하루 한 번 잠자기', async () => {
    const W = {}, c = K.create({ wallet: (u) => W[u] || (W[u] = { name: u, coins: 100, mascot: 'hexa' }), save() {}, rid: () => Math.random().toString(36).slice(2), bad: (m, s) => Object.assign(Error(m), { s }), main() {}, spawnMs: 0 }), h = (o) => c.call('a', 'home', o), H = () => c.call('a', 'me', {}).me.home;
    h({ k: 'buy', id: 'plant' }); h({ k: 'put', id: 'plant', x: 99, z: -99, r: 0 }); const it = H().it[0]; assert.deepStrictEqual([it.x, it.z], [8.4, -5.4]); h({ k: 'put', id: 'mat', x: 99, z: 0 }); assert.strictEqual(H().it[1].x, 21);
    assert.deepStrictEqual(H().sk, [0, 0, 0]); h({ k: 'skin', n: 2, v: 1 }); assert.deepStrictEqual(H().sk, [0, 0, 1]); assert.strictEqual(W.a.coins, 65); assert.throws(() => h({ k: 'skin', n: 2, v: 1 }), /지금/); assert.throws(() => h({ k: 'skin', n: '__proto__', v: 1 }), /없는/); assert.throws(() => h({ k: 'skin', n: 0, v: 9 }), /없는/);
    c.G('a').en = 1; h({ k: 'nap' }); assert.strictEqual(c.G('a').en, 20); assert.strictEqual(H().nap, 1); assert.throws(() => h({ k: 'nap' }), /내일/);
  });
  await t('아바타: 여자·남자, 머리 모양과 장식을 고르고, 다른 사람에게도 보여요', async () => {
    const W = {}; let n = 0; const c = K.create({ wallet: (u) => W[u] || (W[u] = { name: u, coins: 0, mascot: 'hexa' }), save() {}, now: () => 1e12, rid: () => 'v' + ++n, bad: (m, s) => Object.assign(Error(m), { s }), main() {}, spawnMs: 0 }), me = (u) => c.call(u, 'me', {}).me.look;
    assert.strictEqual(me('a').g, undefined); W.z = { name: 'z', coins: 0, mascot: '' }; c.call('z', 'skin', { g: 1, s: 2 }); assert.strictEqual(me('z').g, 1); assert.throws(() => c.call('z', 'look', { x: 0, z: 0 }), /먼저/); c.call('a', 'skin', { hair: 2 }); assert.strictEqual(me('a').g, undefined); c.call('a', 'skin', { g: 1, s: 3, c: 1, hair: 4, fit: 5 }); assert.deepStrictEqual(me('a'), { hair: 4, fit: 5, s: 3, c: 1, g: 1 });
    c.call('a', 'skin', { fit: 1 }); assert.deepStrictEqual(me('a'), { hair: 4, fit: 1, s: 3, c: 1, g: 1 }); c.call('a', 'skin', { g: 9, s: 99, c: -4, hair: 'x', fit: 1e9 }); assert.deepStrictEqual(me('a'), { hair: 0, fit: 5, s: 5, c: 0, g: 1 });
    c.call('a', 'sync', { x: 0, z: 0, y: 0, ry: 0 }); const o = c.call('b', 'sync', { x: 1, z: 1, y: 0, ry: 0 }).near.find((q) => q.u === 'a'); assert.strictEqual(o.look.s, 5); assert.strictEqual(o.look.g, 1);
  });
  await t('다침과 치료: 배틀에서 다치고, 시간이 지나거나 집에서 나아요. 집에는 작은 친구 둘까지', async () => {
    let T = 1e12; const W = {}; let n = 0; const c = K.create({ wallet: (u) => W[u] || (W[u] = { name: u, coins: 100, mascot: 'hexa' }), save() {}, now: () => T, rid: () => 'q' + ++n, bad: (m, s) => Object.assign(Error(m), { s }), main() {}, spawnMs: 0 }), g = c.G('a'), me = () => c.call('a', 'me', {}).me;
    const p = g.pets[0]; p.lv = 10; let v = c.call('a', 'npc', { n: 5 }).battle, k = 0; while (!v.over && k++ < 90) v = c.call('a', 'act', { k: 'move', i: 0 }).battle; assert.ok(v.over); assert.strictEqual(me().hurt[p.i], 60);
    v = c.call('a', 'npc', { n: 29 }).battle; const x = v.me.team[0]; assert.ok(Math.abs(x.hp / x.max - .4) < .02, x.hp + '/' + x.max); c.call('a', 'act', { k: 'run' }); T += 15 * 60000; assert.ok(me().hurt[p.i] <= 31); T += 20 * 60000; assert.deepStrictEqual(me().hurt, {});
    p.w = .5; p.wt = T; assert.deepStrictEqual(c.call('a', 'home', { k: 'heal' }).got.heal, [p.i]); assert.deepStrictEqual(me().hurt, {}); assert.throws(() => c.call('a', 'home', { k: 'heal' }), /건강/);
    const add = (s, i) => g.pets.push({ i, s, lv: 5, xp: 0, sz: 1, sh: 0, e: 0, f: 0 }); add('hwaryang', 'x1'); add('sutkong', 'x2'); add('wandu' in K.SP ? 'wandu' : 'ssokssak', 'x3'); add('goraeun', 'big'); assert.strictEqual(me().home.in.length, 2); c.call('a', 'home', { k: 'bring', i: ['x3'] }); assert.deepStrictEqual(me().home.in, ['x3']);
    assert.throws(() => c.call('a', 'home', { k: 'bring', i: ['x1', 'x2', 'x3'] }), /두 명/); assert.throws(() => c.call('a', 'home', { k: 'bring', i: ['big'] }), /작은/); c.call('a', 'home', { k: 'bring', i: [] }); assert.deepStrictEqual(me().home.in, []);
  });
  await t('GO 막힌 길: 별돌을 다 찾아야 마을이 열리고, 대장은 뒤로 갈수록 세져요', async () => {
    const W = {}; let n = 0; const c = K.create({ wallet: (u) => W[u] || (W[u] = { name: u, coins: 0, mascot: 'bulbul' }), save() {}, now: () => 1e12, rid: () => 'w' + ++n, bad: (m, s) => Object.assign(Error(m), { s }), main() {}, spawnMs: 0 }), g = c.G('a'), at = (x, z) => c.call('a', 'sync', { x, z }), me = () => { const j = c.call('a', 'me', {}); return j.me || j; };
    for (const v of [0, 3, 9]) { const w = K.TOWNS[v], P = K.stonesOf(v); assert.strictEqual(P.length, K.needS(v)); P.forEach((p) => assert.ok(Math.hypot(p.x - w.x, p.z - w.z) > K.WALL + 8)); assert.strictEqual(at(w.x, w.z).town, undefined); assert.strictEqual(me().wl[v], 0); assert.throws(() => c.call('a', 'town', { k: 'stone', v, i: 0 }), /가까이/); assert.throws(() => c.call('a', 'town', { k: 'stone', v, i: 9 }), /없는/);
      P.forEach((p, i) => { at(p.x, p.z); const r = c.call('a', 'town', { k: 'stone', v, i }); assert.strictEqual(r.n, i + 1); assert.strictEqual(c.call('a', 'town', { k: 'stone', v, i }).n, i + 1); assert.strictEqual(r.open, i + 1 === P.length ? 1 : 0); }); assert.strictEqual(at(w.x, w.z).town, v); }
    assert.strictEqual(at(K.TOWNS[10].x, K.TOWNS[10].z).town, undefined); for (let i = 0; i < 10; i++) g.bg[i] = 1; assert.strictEqual(at(K.TOWNS[10].x, K.TOWNS[10].z).town, 10);
    const L = K.NPCS.filter((x) => x.lead !== undefined).sort((a, b) => a.lead - b.lead); L.forEach((x, i) => { assert.ok(K.npcLv(x, 5) >= x.lv); if (i) assert.ok(K.npcLv(x, 20) >= K.npcLv(L[i - 1], 20) && x.lv > L[i - 1].lv && K.TOUGH[i][0] >= K.TOUGH[i - 1][0]); });
  });
  await t('마스코트 레벨 = STARLIGHT GO 파트너 레벨 (홈 먹이도 같은 레벨이 올라요)', async () => {
    const tk = await join('lvsame'); const w = C.wallets.lvsame; w.mascot = 'bulbul'; w.coins = 500; await go('me', null, tk); const p = w.go.pets.find((x) => x.i === w.go.main); p.lv = 23; p.xp = 0; w.bond = 0;
    const r = (await call('POST', '/api/mascot-feed', { food: 'candy' }, tk)).j; assert.strictEqual(r.lv, 23); assert.ok(r.pet.xp > 0); w.bond = 99999; assert.strictEqual((await go('me', null, tk)).j.me.pets.find((x) => x.i === w.go.main).lv, 23); /* 먹이로는 만렙이 안 돼요 */ p.lv = 30; p.xp = 0; w.fed = 0; await call('POST', '/api/mascot-feed', { food: 'candy' }, tk); assert.strictEqual(p.xp, 0);
  });
  await t('GO 보주 기술: 같은 속성만 장착, 턴 모으기, 45가지 이름, 이야기 선물은 내 친구 속성', async () => {
    const W = {}; let n = 0; const c = K.create({ wallet: (u) => W[u] || (W[u] = { name: u, coins: 0, mascot: 'bulbul' }), save() {}, now: () => 1e12, rid: () => 'o' + ++n, bad: (m, s) => Object.assign(Error(m), { s }), main() {}, spawnMs: 0 }), g = c.G('a'), p = g.pets[0];
    const names = Object.keys(K.ORBSK).flatMap((k) => [0, 1, 2, 3, 4].map((r) => { const o = { k, r }; assert.ok(K.orbSay(o), k + r); return K.orbMove(o).n; })); assert.strictEqual(new Set(names).size, 45); assert.strictEqual(K.orbMove({ k: 'fire', r: 4 }).n, '불꽃놀이'); assert.strictEqual(K.orbMove({ k: 'star', r: 4 }).n, '별빛 광선');
    g.orbs.push({ i: 'w', k: 'water', r: 4, on: '' }, { i: 'f', k: 'fire', r: 4, on: '' }); assert.throws(() => c.call('a', 'orb', { o: 'w', i: p.i }), /같은 속성/); c.call('a', 'orb', { o: 'f', i: p.i }); p.lv = 30;
    let b = c.call('a', 'npc', { n: 5 }).battle; const B = c.battles.get(b.id), top = () => B.s.forEach((s) => s.team.forEach((x) => { x.hp = x.max; x.fx = null; x.tr = 'pure'; })), act = (i) => { top(); return c.call('a', 'act', { k: 'move', i }).battle; };
    assert.strictEqual(b.me.orb.n, '불꽃놀이'); assert.throws(() => act(9), /모으고/); act(0); act(0); b = act(9); assert.ok(b.log.some((l) => l.k === 9 && l.o && l.o.k === 'fire' && l.o.r === 4)); assert.ok(b.me.orb.cd > 0); assert.throws(() => act(9), /모으고/);
    const d = c.G('b'); d.st = { ch: 0, on: true, c: { rival: 1, catch: 2, stop: 1 }, g: false }; const j = c.call('b', 'story', { act: 'claim', ch: 0 }); assert.strictEqual(j.orb.k, 'fire'); assert.ok(K.orbFit(d.pets[0].s, j.orb.k));
  });
  await t('GO 마을: 상처약 사기·쓰기, 긴급 사건 단서와 추리', async () => {
    let T = Date.UTC(2026, 5, 1, 3), v = -1, dd = 0; const day = () => Math.floor((T + 9 * 36e5) / 864e5), W = { a: { mascot: 'bulbul', coins: 100, name: 'a' } }, c = K.create({ now: () => T, wallet: (u) => W[u], save() {}, rid: () => 'z' + Math.random(), bad: (m, s) => Object.assign(Error(m), { s }), main() {}, spawnMs: 0 }), go = (x) => { const p = K.inTown(x, 0, 12); return c.call('a', 'sync', { x: p.x, z: p.z, y: 0, ry: 0, m: '' }); }; c.call('a', 'me', {}); const g = c.G('a');
    assert.throws(() => c.call('a', 'town', { k: 'buy', id: 'salve' }), /편의점/); while (v < 0 || v > 4) { T += 864e5; v = [0, 1, 2, 3, 4].findIndex((x) => K.caseOf(day(), x) >= 0); if (dd++ > 20) break; } assert.ok(v >= 0); go(v);
    c.call('a', 'town', { k: 'buy', id: 'salve' }); assert.strictEqual(W.a.coins, 92); assert.throws(() => c.call('a', 'town', { k: 'buy', id: '__proto__' })); g.pets[0].w = .6; g.pets[0].wt = T; c.call('a', 'town', { k: 'use', id: 'salve', p: g.pets[0].i }); assert.ok(g.pets[0].w < .3 && g.pets[0].w > .2); assert.throws(() => c.call('a', 'town', { k: 'use', id: 'salve', p: g.pets[0].i }), /가방/);
    const k = c.call('a', 'town', { k: 'case' }).k, C = K.CASES[k]; assert.throws(() => c.call('a', 'town', { k: 'solve', a: C.a }), /단서/); C.c.forEach((q) => c.call('a', 'town', { k: 'clue', b: q[0], s: q[1] })); assert.strictEqual(c.call('a', 'town', { k: 'solve', a: (C.a + 1) % 3 }).wrong, 1);
    g.pets[0].lv = 50; let b = c.call('a', 'town', { k: 'solve', a: C.a }).battle, n = 0; while (!b.over && n++ < 100) { const r = c.battles.get(b.id); r.s[1].team.forEach((x) => { x.hp = Math.min(x.hp, 1); }); r.s[0].team[0].hp = r.s[0].team[0].max; r.s[0].team[0].fx = null; b = c.call('a', 'act', { k: 'move', i: 0 }).battle; } assert.strictEqual(b.win, 1); assert.strictEqual(g.csn, 1); assert.strictEqual(g.med.salve, 2); assert.throws(() => c.call('a', 'town', { k: 'case' }), /사건/);
  });
  await t('마을: 제자 다음 대장, 배지는 한 번, 먼 마을은 배지 다섯 개부터, 치료소와 하늘 나루, 반짝단', async () => {
    const W = {}; let n = 0, T = 1e12; const c = K.create({ wallet: (u) => W[u] || (W[u] = { name: u, coins: 0, mascot: 'hexa' }), save() {}, now: () => T, rid: () => 't' + ++n, bad: (m, s) => Object.assign(Error(m), { s }), main() {}, spawnMs: 0 }), g = c.G('a'), me = () => c.call('a', 'me', {}).me;
    assert.strictEqual(K.TOWNS.length, 11); K.TOWNS.forEach((w) => { assert.strictEqual(K.zoneAt(w.x, w.z), w.t); assert.ok(Math.hypot(w.x, w.z) < K.R1 - 60); }); K.NPCS.forEach((p) => p.team.forEach((s) => assert.ok(K.SP[s], s))); assert.ok(K.STOPS[K.STOPS.length - 1].x > 1500);
    const idx = (k, v) => K.NPCS.findIndex((p) => p[k] === v), win = (i) => { g.pets[0].lv = 50; let v = c.call('a', 'npc', { n: i }).battle, k = 0; while (!v.over && k++ < 200) { const b = c.battles.get(v.id); b.s[1].team.forEach((x) => { x.hp = Math.min(x.hp, 1); }); b.s[0].team[0].hp = b.s[0].team[0].max; b.s[0].team[0].fx = null; v = c.call('a', 'act', { k: 'move', i: 0 }).battle; } assert.strictEqual(v.win, 1); T += 864e5; return v.res; };
    win(idx('ap', 0)); win(idx('fv', 0)); assert.deepStrictEqual(me().bg, []); let r = win(0); assert.strictEqual(r.badge, 0); assert.strictEqual(r.coins, 60); assert.strictEqual(r.orb.k, 'fire'); r = win(0); assert.strictEqual(r.badge, undefined); assert.deepStrictEqual(me().bg, [0]);
     assert.throws(() => c.call('a', 'npc', { n: 7 }), /4개/); [1, 2, 3, 4].forEach((v) => { g.bg[v] = 1; }); assert.strictEqual(win(7).badge, 5); assert.ok(K.BADGES.town5[3](me()) && !K.BADGES.town10[3](me()));
    assert.throws(() => c.call('a', 'npc', { n: idx('gang', 5) }), /달아났/); assert.throws(() => c.call('a', 'npc', { n: idx('top', 1) }), /아직/); g.st = { ch: 13, on: true, c: {}, g: false }; assert.strictEqual(me().story.v, 5); assert.strictEqual(me().story.m.find((m) => m[0] === 'lead')[2], 1); win(idx('gang', 5)); assert.strictEqual(me().story.m.find((m) => m[0] === 'gang')[2], 1); assert.throws(() => c.call('a', 'npc', { n: idx('gang', 5) }), /달아났/);
    /* 별등 시합 규칙 열 가지: 끝까지 돌아가고, 규칙 기록이 남아요 */
    const seen = {}; g.pets[0].lv = 40; for (let v = 0; v < 10; v++) { for (let z = 0; z < 6; z++) { let q = c.call('a', 'npc', { n: v < 5 ? v : v + 2 }).battle, k = 0; assert.strictEqual(q.ru, v); assert.strictEqual(q.me.moves[2].c, v === 8 ? 2 : 3); while (!q.over && k++ < 200) { const f = q.me.team[0], o = [2, 1, 0].find((x) => q.me.moves[x].c <= f.en); q = c.call('a', 'act', { k: 'move', i: o }).battle; q.log.forEach((l) => { if (l.a === 'rule') { seen[l.k] = 1; if (l.v) assert.ok(l.hp > 0); } }); } assert.ok(q.over); g.pets.forEach((p) => { delete p.w; }); } } assert.ok([0, 1, 4, 6].every((k) => seen[k]), JSON.stringify(seen)); g.bg[9] = 1;
    assert.throws(() => c.call('a', 'town', { k: 'go', v: 5 }), /걸어서/); const w = K.TOWNS[5]; assert.strictEqual(c.call('a', 'sync', { x: w.x, z: w.z }).town, 5); assert.strictEqual(c.call('a', 'sync', { x: w.x, z: w.z }).town, undefined); assert.strictEqual(K.townAt(...Object.values(c.call('a', 'town', { k: 'go', v: 5 })).slice(0, 2)), 5);
    g.pets[0].w = .5; g.pets[0].wt = T; assert.strictEqual(c.call('a', 'town', { k: 'heal' }).heal.length, 1); c.call('a', 'sync', { x: 0, z: 0 }); assert.throws(() => c.call('a', 'town', { k: 'heal' }), /마을/);
    g.st = { ch: 19, on: true, c: { meet: 1 }, g: false }; win(idx('top', 1)); assert.ok(me().top && me().story.claim && K.BADGES.champ[3](me())); assert.ok(K.npcLv(K.NPCS[7], 5) >= 20 && K.npcLv(K.NPCS[7], 50) === 32);
  });
  await t('바다: 큰 물 친구만 타고, 먼바다에는 물 친구만, 섬 보물은 하루 한 번', async () => {
    assert.ok(K.swimOf({ s: 'dolgorae', lv: 5 }) && K.swimOf({ s: 'goraeun', lv: 5 }) && K.swimOf({ s: 'sangeomung', lv: 5 })); assert.ok(!K.swimOf({ s: 'bangulbi', lv: 50 }) && !K.swimOf({ s: 'noeho', lv: 30 }) && !K.swimOf({ s: 'dolgorae', lv: 5, sz: .7 })); assert.strictEqual(K.rideOf({ s: 'dolgorae', lv: 5 }), 's');
    const W = {}, c = K.create({ wallet: (u) => W[u] || (W[u] = { name: u, coins: 0, mascot: 'hexa' }), save() {}, rid: () => Math.random().toString(36).slice(2), bad: (m, s) => Object.assign(Error(m), { s }), main() {}, spawnMs: 0 });
    let far = 0, dol = 0; for (let i = 0; i < 200; i++) { c.L('a').list = []; c.call('a', 'look', { x: 290, z: 1090 }).list.forEach((s) => { const r = Math.hypot(s.x, s.z); assert.ok(r > K.R1 + 23 && r <= K.SEA, r); assert.strictEqual(K.SP[s.s].type, 'water'); assert.ok(K.SP[s.s].rar < 4); far++; if (s.s === 'dolgorae') dol++; }); } assert.ok(far > 300 && dol > 20, far + ' ' + dol);
    for (let i = 0; i < 60; i++) { c.L('a').list = []; c.call('a', 'look', { x: 100, z: 60 }).list.forEach((s) => assert.ok(Math.hypot(s.x, s.z) < K.R1)); }
    const s = K.ISLES[1]; c.call('a', 'sync', { x: 0, z: 0 }); assert.throws(() => c.call('a', 'isle', { n: 1 }), /먼저/); c.call('a', 'sync', { x: s.x, z: s.z }); const r = c.call('a', 'isle', { n: 1 }); assert.ok(r.coins === 15 && r.orb.r >= 1); assert.throws(() => c.call('a', 'isle', { n: 1 }), /내일/); assert.throws(() => c.call('a', 'isle', { n: 9 }), /없는/); assert.deepStrictEqual(c.call('a', 'me', {}).me.fun.isl, [1]);
  });
  await t('탐험: 야생 배틀 → 링크로 친구 되기, 훈련사 배틀, 보주, 팀, 교환 상인', async () => {
    const tk = await join('hunter'), l = (await go('look', { x: 80, z: 40 }, tk)).j.list; assert.ok(l.length >= 3);
    let r = (await go('wild', { i: l[0].i }, tk)).j.battle; assert.strictEqual(r.foe.team[0].s, l[0].s); assert.strictEqual((await go('wild', { i: l[1].i }, tk)).s, 409); assert.strictEqual((await go('team', { team: [] }, tk)).s, 409);
    assert.strictEqual((await go('act', { k: 'move', i: 2 }, tk)).s, 400); // 기운이 모자라요
    r = (await go('act', { k: 'link', q: 3 }, tk)).j; assert.ok(r.battle.over && r.battle.win === 1); assert.strictEqual(r.me.pets.length, 2); assert.strictEqual(r.me.en, 19); assert.strictEqual((await go('act', { k: 'link', q: 3 }, tk)).s, 404);
    await go('wild', { i: l[1].i }, tk); assert.strictEqual((await go('act', { k: 'link', q: 0 }, tk)).j.battle.over, false); r = (await go('act', { k: 'run' }, tk)).j; assert.strictEqual(r.battle.win, 2);
    C.wallets.hunter.go.pets.forEach((p) => { p.lv = 40; }); let b = (await go('npc', { n: 29 }, tk)).j.battle, k = 0; assert.strictEqual((await go('act', { k: 'link', q: 3 }, tk)).s, 409);
    while (!b.over && k++ < 60) { const x = await go('act', b.need === 'swap' ? { k: 'swap', i: b.me.team.findIndex((f) => f.hp > 0) } : { k: 'move', i: 0 }, tk); assert.strictEqual(x.s, 200); b = x.j.battle; r = x.j; } assert.strictEqual(b.win, 1); assert.ok(b.res.orb && b.res.coins === 10); assert.ok(r.me.npc.includes('29'));
    const o = b.res.orb, p = r.me.pets[1]; o.k = C.wallets.hunter.go.orbs.find((q) => q.i === o.i).k = 'hp'; assert.strictEqual((await go('orb', { o: o.i, i: p.i }, tk)).j.me.orbs.find((q) => q.i === o.i).on, p.i); assert.strictEqual((await go('merge', { k: o.k, r: o.r }, tk)).s, 409);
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
    { const p = require.resolve('./gocore'), old = require.cache[p], e = process.env.GO_LEGEND; delete require.cache[p]; delete process.env.GO_LEGEND; const Z = require('./gocore'); require.cache[p] = old; process.env.GO_LEGEND = e; // 닫혀 있을 때
      let T = Z.RAIDT[0] - 1, ri = 0; const w = { mascot: 'bulbul', coins: 0 }, c = Z.create({ wallet: () => w, save() {}, now: () => T, rid: () => 'x' + ++ri, bad: (m, s2) => Object.assign(new Error(m), { s: s2 }), main() {} }); assert.strictEqual(Z.LEGEND, false); assert.strictEqual(Z.LOBBY, 11); c.G('z').secret = 1;
      for (const g of [5, 11, -1]) assert.throws(() => c.call('z', 'raid', { k: 'join', gate: g })); assert.strictEqual(c.call('z', 'look', { x: Z.SX, z: 0 }).gates[5], null); assert.strictEqual(c.call('z', 'sync', {}).ev, undefined); assert.strictEqual(c.call('z', 'look', { x: 0, z: 0 }).gates[11], null); T++; assert.ok(c.call('z', 'sync', {}).ev); for (let q = Z.RAIDT[0]; q < Z.RAIDT[1]; q += 6e5) { T = q; assert.strictEqual(c.call('z', 'sync', {}).ev.s, 'kkamanghol'); } T = Z.RAIDT[0]; assert.ok(c.call('z', 'look', { x: 0, z: 0 }).gates[11]); assert.strictEqual(c.call('z', 'raid', { k: 'join', gate: 11 }).raid.cap, 10); c.call('z', 'raid', { k: 'leave' }); T = Z.RAIDT[1]; assert.throws(() => c.call('z', 'raid', { k: 'join', gate: 11 }), /닫혀/); assert.ok(c.call('z', 'raid', { k: 'join', gate: 0 }).raid); }
    { const B = K.LOBBY, us = []; for (let i = 0; i < 11; i++) us.push(await join('lr' + i)); const v = (await go('raid', { k: 'join', gate: B }, us[0])).j.raid; assert.strictEqual(v.cap, 10); assert.strictEqual(K.SP[v.boss.s].rar, 4);
      for (let i = 1; i < 10; i++) assert.strictEqual((await go('raid', { k: 'join', gate: B }, us[i])).j.raid.pl.length, i + 1);
      assert.strictEqual((await go('sync', {}, us[10])).j.ev.n, 10); assert.strictEqual((await go('raid', { k: 'join', gate: B }, us[10])).j.raid.pl.length, 1); // 11번째는 새 방
      const f = (await go('raid', { k: 'start' }, us[0])).j.raid; assert.strictEqual(f.pl.length, 10); assert.ok(f.at > 590000 && f.pl.every((p) => Math.abs(p.x) <= 10)); assert.ok(f.boss.lv <= 40); }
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
      if (ch && me.story.m[0][0] === 'meet') { assert.ok(CH[ch].talk.length); const by = me.story.by; assert.strictEqual((await go('story', { act: 'meet', ch, n: (by + 1) % 5 }, tk)).s, 409); me = (await go('story', { act: 'meet', ch, n: by }, tk)).j.me; assert.deepStrictEqual(me.story.m[0], ['meet', 1, 1]); }
      me.story.m.forEach(([k, n]) => { const g = C.wallets.story.go; if (k === 'lead') g.bg[me.story.v] = 1; else if (k === 'go') g.tv[me.story.v] = 1; else if (k !== 'badge') g.st.c[k] = n; });
      if (CH[ch].g) { assert.strictEqual((await st('claim', ch)).s, 409); assert.strictEqual((await st('guard', ch, 'nowhere')).s, 409); assert.strictEqual((await st('guard', ch, me.story.zone)).j.battle.foe.team[0].s, CH[ch].g); assert.ok((await go('act', { k: 'link', q: 1 }, tk)).j.battle.res.guard); }
      const r = await st('claim', ch); assert.strictEqual(r.s, 200, JSON.stringify(r.j)); assert.strictEqual((await st('claim', ch)).s, 409);
    }
    const me = (await go('me', null, tk)).j.me; assert.strictEqual(me.story.end, true); assert.ok(me.arms.includes('comet'));
  });
  await t('탐험: 모든 친구의 필살기가 다르고, 상태·특기가 배틀에서 일어나고, 배틀은 꼭 끝남', async () => {
    const ids = Object.keys(K.SP); assert.strictEqual(new Set(ids.map((s) => K.SK[s].n)).size, ids.length); ids.forEach((s) => { const k = K.SK[s]; assert.ok(K.SFX[k.e] && K.TRAIT[k.t], s); });
    const w = { mascot: 'bulbul', coins: 9999 }, seen = {}; let id = 0; const c = K.create({ wallet: () => w, save() {}, now: Date.now, rid: () => 'r' + ++id, bad: (m) => new Error(m), main(x, s) { x.mascot = s; } });
    for (let n = 0; n < 150; n++) { const g = c.G('a'); g.pets.forEach((p, i) => { if (i) g.pets.splice(1); }); [1, 2].forEach((i) => { g.pets.push({ i: 'x' + i, s: K.WILD_IDS[(n * 2 + i) % 108], lv: 38, xp: 0, sz: 1, sh: 0, e: 0, f: 50 }); }); g.pets[0].lv = 38; g.team = g.pets.map((p) => p.i); g.npc = {};
      let v = c.call('a', 'npc', { n: 5 }).battle, k = 0; while (!v.over && k++ < 200) { v.log.forEach((l) => { seen[l.a] = 1; }); const m = v.me.moves, f = v.me.team[v.me.cur]; if (v.need === 'swap') { v = c.call('a', 'act', { k: 'swap', i: v.me.team.findIndex((x) => x.hp > 0) }).battle; continue; } const o = [2, 1, 3, 0].filter((i) => m[i].c <= f.en); v = c.call('a', 'act', { k: 'move', i: o[Math.floor(Math.random() * o.length)] }).battle; assert.ok(Number.isFinite(v.me.team[v.me.cur].hp) && Number.isFinite(v.foe.team[v.foe.cur].hp)); } v.log.forEach((l) => { seen[l.a] = 1; }); assert.ok(v.over, '끝나지 않는 배틀'); }
    for (const a of ['hit', 'st', 'skip', 'tick', 'mend', 'tr', 'end', 'up', 'down', 'boost']) assert.ok(seen[a], a);
  });
  await t('탐험: 전설의 동굴 (순서대로만, 둘이 함께, 전설은 하루 한 번), 들판에는 전설이 없음', async () => {
    const a = await join('ca'), b = await join('cb', 'hexa'), cv = (o, tk) => go('cave', o, tk || a); GO.G('ca').pets[0].lv = GO.G('cb').pets[0].lv = 60; assert.deepStrictEqual((await go('me', null, a)).j.me.cvo, [2, 2, 2, 2, 2]);
    assert.strictEqual((await cv({ k: 'gem', n: 0 })).s, 404); assert.strictEqual((await cv({ k: 'join', c: '__proto__' })).s, 404); const v = (await cv({ k: 'join', c: 'water', priv: 1 })).j.cave; assert.strictEqual(v.st, 0);
    assert.strictEqual((await go('enter', { code: v.code }, b)).j.cave.pl.length, 1); assert.strictEqual((await cv({ k: 'legend' })).s, 409); assert.strictEqual((await cv({ k: 'bell' })).s, 409);
    assert.strictEqual((await cv({ k: 'gem', n: 0 })).s, 409); /* 멀리서는 못 주워요 */
    const Z = K.cmaze('water', v.sd), put = (u, q) => Object.assign(GO.rooms.get(GO.L(u).cv).pl[u], { x: q[0], z: q[1] }), gem = async (n, u, tk) => { put(u, Z.gems[n]); return cv({ k: 'gem', n }, tk); }; await gem(0, 'ca'); await gem(0, 'ca'); await gem(1, 'ca'); let r = (await gem(2, 'cb', b)).j.cave; assert.strictEqual(r.st, 1); assert.strictEqual((await cv({ k: 'song', a: [9] })).j.ok, 0);
    r = (await go('sync', { x: 0, z: 0, cx: 8600, cz: 1 }, a)).j.cave; r = (await cv({ k: 'song', a: r.seq })).j.cave; assert.strictEqual(r.st, 2);
    const fight = async (o, tk, weak) => { let x = (await cv(o, tk)).j.battle, n = 0; assert.ok(x); if (weak) GO.battles.get(x.id).s[1].team[0].hp = 1; /* 졌다가 다시 할 때: 1분 요청 제한(400번)에 걸리지 않게 짧게 */ while (!x.over && n++ < 90) { const f = x.me.team[x.me.cur], m = x.me.moves; const q = await go('act', x.need === 'swap' ? { k: 'swap', i: x.me.team.findIndex((y) => y.hp > 0) } : { k: 'move', i: m[2].c <= f.en ? 2 : m[1].c <= f.en ? 1 : 0 }, tk); assert.ok(q.j.battle, q.s + ' ' + JSON.stringify(q.j) + JSON.stringify([x.need, x.me])); x = q.j.battle; } return x; };
    let z = await fight({ k: 'fight' }, a, 1); assert.strictEqual(z.win, 1); assert.strictEqual((await cv({ k: 'fight' })).s, 409); r = (await cv({ k: 'bell' }, b)).j.cave; assert.strictEqual(r.st, 4);
    /* 전설 레이드: 한 명이 열면 친구도 들어오고, 이기면 모두 전설과 친구가 돼요 */
    const rd = (o, tk) => go('raid', o, tk || a), kill1 = async (tk) => { const x = GO.rooms.get(GO.L('ca').r); x.shd = null; x.f.hp = 1; return (await rd({ k: 'hit', m: 0 }, tk)).j.raid; };
    const lb = (await cv({ k: 'legend' })).j; assert.strictEqual(lb.raid.leg, 1); assert.strictEqual(lb.cave.rd.st, 'lobby'); assert.strictEqual((await cv({ k: 'join2' }, b)).j.raid.pl.length, 2); const fr = (await rd({ k: 'start' })).j.raid; assert.strictEqual(fr.st, 'fight'); assert.ok(!fr.pl.some((p) => p.bot)); assert.strictEqual(K.mythMv(fr.boss.s).length, 8); assert.strictEqual((await kill1(b)).st, 'won');
    for (const [tk, u] of [[a, 'ca'], [b, 'cb']]) { const q = (await rd({ k: 'pos', rx: 0, rz: 10 }, tk)).j.raid.res; assert.strictEqual(q.pet.s, fr.boss.s); assert.strictEqual(K.SP[q.pet.s].rar, 4); assert.strictEqual(q.orbs.length, 1); assert.ok(C.wallets[u].go.pets.some((p) => p.i === q.pet.i)); assert.strictEqual(C.wallets[u].go.cv.water, 1); await rd({ k: 'leave' }, tk); assert.strictEqual((await cv({ k: 'legend' }, tk)).s, 409); } assert.strictEqual((await cv({ k: 'join2' })).s, 409);
    const n = C.wallets.ca.go.pets.length; await cv({ k: 'leave' }); assert.strictEqual((await cv({ k: 'join', c: 'water' })).j.cave.rest, 1); GO.rooms.get(GO.L('ca').cv).st = 4; await cv({ k: 'legend' }); await rd({ k: 'start' }); z = await kill1(a); assert.strictEqual(z.res.pet, undefined); assert.strictEqual(z.res.got, 1); await rd({ k: 'leave' }); assert.strictEqual(C.wallets.ca.go.pets.length, n);
    assert.strictEqual(K.CAVEN, 10); assert.ok(require('fs').readFileSync(require('path').join(__dirname, '../go/index.html'), 'utf8').includes('gocore.js?v=' + K.VER + '"'), '버전 숫자가 달라요');
    /* 미로: 날마다 달라도 언제나 길이 이어지고, 빛돌 셋이 있어요 */
    for (const s of K.TYPES) for (let d = 0; d < 60; d++) { const m = K.cmaze(s, d); assert.strictEqual(m.gems.length, 3); m.M.forEach((x) => { assert.strictEqual(x.E.length, x.c.length - 1); assert.ok(x.path[0] === x.a && x.path[x.path.length - 1] === x.b && x.dead.length); }); m.ghosts.forEach((g) => { const p = K.ghostAt(g, 1e12 + d * 999); assert.ok(Number.isFinite(p[0] + p[1])); }); }
    for (const s of K.TYPES) assert.strictEqual(K.legendsOf(s).length, 6); for (const s of K.TYPES) assert.strictEqual(K.mythsOf(s).length, 6); for (let i = 0; i < 300; i++) { GO.L('ca').list = []; (await go('look', { x: 100, z: 60 }, a)).j.list.forEach((s) => assert.ok(K.SP[s.s].rar < 4)); }
  });
  await t('신화 레이드: 흔적 찾기, 친구와 함께, 능력 13가지, 이기면 링크 5번, 하루 한 마리', async () => {
    const a = await join('ma'), b = await join('mb', 'hexa'), cv = (o, tk) => go('cave', o, tk || a), rd = (o, tk) => go('raid', o, tk || a); for (const u of ['ma', 'mb']) { GO.G(u).pets[0].lv = 50; }
    const v = (await cv({ k: 'join', c: 'fire', priv: 1 })).j.cave; await go('enter', { code: v.code }, b); const R = GO.rooms.get(GO.L('ma').cv), at = (u) => { const q = R.mt.p[R.mt.n]; R.pl[u].x = q[0]; R.pl[u].z = q[1]; };
    assert.strictEqual((await cv({ k: 'trace' })).s, 409); R.st = 4; R.pl.ma.x = 0; assert.strictEqual((await cv({ k: 'trace' })).s, 409); at('ma'); assert.strictEqual((await cv({ k: 'myth' })).s, 409);
    const hunt = async () => { for (let i = 0; i < 3; i++) { const u = i % 2 ? 'mb' : 'ma'; at(u); const j = (await cv({ k: 'trace' }, i % 2 ? b : a)).j; assert.strictEqual(j.cave.my.n, i + 1); assert.strictEqual(!!j.cave.my.s, i === 2); } at('ma'); };
    await hunt(); const lob = (await cv({ k: 'myth' })).j; assert.strictEqual(lob.raid.boss.lv, 50); assert.strictEqual(K.SP[lob.raid.boss.s].rar, 5); assert.strictEqual(lob.cave.rd.st, 'lobby'); assert.strictEqual((await cv({ k: 'myth' }, b)).j.raid.pl.length, 2); assert.strictEqual((await rd({ k: 'start' }, b)).s, 403); const f = (await rd({ k: 'start' })).j.raid; assert.strictEqual(f.st, 'fight'); assert.strictEqual(f.pl.length, 2); assert.ok(!f.pl.some((p) => p.bot));
    const x = GO.rooms.get(GO.L('ma').r); assert.strictEqual(K.mythMv(x.boss.s).length, 13); x.shd = { hp: 1, max: 9, t: Date.now() + 9999 }; const h0 = x.f.hp; await rd({ k: 'hit', m: 0 }); assert.strictEqual(x.f.hp, h0); assert.strictEqual(x.shd, null); x.f.hp = 1; x.pl.mb.cd = 0; const w = (await rd({ k: 'hit', m: 0 }, b)).j.raid; assert.strictEqual(w.st, 'won'); assert.strictEqual(w.res.tries, 5); assert.ok(w.res.orbs.length); assert.strictEqual(R.mt.n, 0);
    for (let i = 4; i >= 0; i--) { const j = (await rd({ k: 'link', q: 0 })).j; assert.strictEqual(j.ok, false); assert.strictEqual(j.raid.res.tries, i); } assert.strictEqual((await rd({ k: 'link', q: 3 })).s, 409); /* 실패하면 다시 찾을 수 있어요 */
    let y = null; for (let k = 0; k < 60 && !y; k++) { R.mt.n = 3; at('ma'); await cv({ k: 'myth' }); await rd({ k: 'start' }); const q = GO.rooms.get(GO.L('ma').r); assert.strictEqual(q.st, 'fight'); q.f.hp = 1; const e = (await rd({ k: 'hit', m: 0 })).j.raid; assert.strictEqual(e.res.tries, 5); for (let n = 0; n < 5 && !y; n++) y = (await rd({ k: 'link', q: 3 })).j.raid.res.pet; } assert.strictEqual(K.SP[y.s].rar, 5); assert.strictEqual(y.lv, 50);
    R.mt.n = 3; at('ma'); await cv({ k: 'myth' }); await rd({ k: 'start' }); GO.rooms.get(GO.L('ma').r).f.hp = 1; const z = (await rd({ k: 'hit', m: 0 })).j.raid; assert.strictEqual(z.res.tries, 0); assert.strictEqual(z.res.got, 1);
  });
  await t('신화 레이드: 모든 능력이 말썽 없이 나오고, 그냥 서 있으면 지고, 싸움은 꼭 끝남', async () => {
    let T = 1e12, id = 0; const W = {}, c = K.create({ wallet: (u) => (W[u] = W[u] || { mascot: 'bulbul', coins: 0 }), save() {}, now: () => T, rid: () => 'r' + ++id, bad: (m) => new Error(m), main() {}, spawnMs: 0 }), seen = {};
    for (const ty of K.TYPES) for (const s of K.mythsOf(ty)) { const g = c.G('a'); g.pets[0].lv = 50; const q = c.call('a', 'cave', { k: 'join', c: ty, priv: 1 }).cave, R = c.rooms.get(q.id); R.st = 4; R.mt.s = s; R.mt.n = 3; [R.pl.a.x, R.pl.a.z] = R.mt.p[3]; let r = c.call('a', 'cave', { k: 'myth' }).raid, n = 0, k = 0; r = c.call('a', 'raid', { k: 'start' }).raid; const X = c.rooms.get(r.id); while (r.st === 'fight' && k++ < 2500) { T += 350; X.f.hp = Math.max(1, X.f.max * (1 - k / 400)); if (k < 380) X.life = 9; r = c.call('a', 'raid', { k: 'pos', rx: 0, rz: 10, rn: n }).raid; r.log.forEach((l) => { n = Math.max(n, l.n); seen[l.k || l.a] = 1; if (l.a === 'warn') l.sh.forEach((h) => assert.ok(Object.values(h).every(Number.isFinite))); }); } assert.strictEqual(r.st, 'lost'); c.call('a', 'raid', { k: 'leave' }); c.call('a', 'cave', { k: 'leave' }); }
    for (const k of ['slam', 'beam', 'rain', 'rush', 'fan', 'wave', 'ring', 'cross', 'chase', 'wall', 'spiral', 'meteor', 'check', 'clones', 'sweep', 'dark', 'shield', 'ult', 'mad', 'dizzy', 'mend']) assert.ok(seen[k], k);
  });
  await t('전설 서른 마리: 능력 여덟 가지가 모두 제대로, 필살기가 섞이지 않음', async () => {
    for (const s of K.TYPES.flatMap((x) => K.legendsOf(x))) { const m = K.mythMv(s); assert.strictEqual(new Set(m.map((x) => x.k)).size, 8); assert.strictEqual(m[7].k, 'ult'); m.forEach((x) => assert.ok(!/undefined/.test(x.n))); }
  });
  await t('새 규칙 한 번 맞추기: 예전 신화는 돌아가고, 높은 레벨은 25쯤으로 저마다 다르게', async () => {
    const a = await join('za'), w = C.wallets.za, g = GO.G('za'); g.pets.push({ i: 'my1', s: K.mythsOf('fire')[0], lv: 50, xp: 0, e: 2, f: 0, sz: 1, sh: 0 }, { i: 'hi1', s: K.legendsOf('fire')[0], lv: 47, xp: 9, e: 2, f: 0, sz: 1, sh: 0 }); g.dex[K.mythsOf('fire')[0]] = [1, 50, 0]; g.main = 'my1'; g.team = ['my1', 'hi1']; w.mascot = K.mythsOf('fire')[0]; delete g.mz; delete g.lz;
    const m = (await go('me', null, a)).j.me; assert.ok(!m.pets.some((p) => K.SP[p.s].rar === 5)); assert.ok(!m.dex[K.mythsOf('fire')[0]]); { const l = m.pets.find((p) => p.i === 'hi1').lv; assert.ok(l >= 20 && l <= 30); } assert.ok(m.pets.some((p) => p.i === m.main)); assert.strictEqual(m.mgone, 1); assert.strictEqual(w.mascot, m.pets.find((p) => p.i === m.main).s); /* 집 마스코트도 새 파트너로 */ assert.strictEqual(g.mybak.length, 1); g.pets.find((p) => p.i === 'hi1').lv = 40; assert.strictEqual((await go('me', null, a)).j.me.pets.find((p) => p.i === 'hi1').lv, 40); /* 다시 키운 건 그대로 */
  });
  await t('탐험: 우리 집 (쓰다듬기 하루 3번, 간식, 꾸미기, 선물), 진화 축하는 볼 때까지 남아 있음', async () => {
    const a = await join('ha'), h = (o) => go('home', o, a), w = C.wallets.ha; w.coins = 100; const p = GO.G('ha').pets[0]; for (let i = 0; i < 3; i++) assert.strictEqual((await h({ k: 'pat', i: p.i })).s, 200); assert.strictEqual((await h({ k: 'pat', i: p.i })).s, 409); assert.strictEqual(p.f, 6);
    p.lv = 11; p.xp = K.petNeed(11) - 1; const r = (await h({ k: 'feed', i: p.i, f: 'berry' })).j; assert.strictEqual(w.coins, 97); assert.ok(r.ev.some((e) => e.up)); assert.strictEqual(r.me.pets[0].e, 0); assert.strictEqual(K.stageOf(p.s, p.lv), 1); assert.strictEqual((await go('evo', { i: p.i }, a)).j.me.pets[0].e, 1);
    assert.strictEqual((await h({ k: 'buy', id: 'constructor' })).s, 404); assert.strictEqual((await h({ k: 'buy', id: 'statue' })).s, 409); await h({ k: 'buy', id: 'flower' }); assert.strictEqual(w.coins, 82); let m = (await h({ k: 'put', id: 'flower', x: 999, z: 2 })).j.me.home; assert.strictEqual(m.it[0].x, K.HOME.r); assert.strictEqual(m.own.flower, 2);
    m = (await h({ k: 'take', i: m.it[0].i })).j.me.home; assert.strictEqual(m.own.flower, 3); assert.strictEqual((await h({ k: 'put', id: 'swing', x: 0, z: 0 })).s, 409); assert.strictEqual((await h({ k: 'gift' })).j.got.coins, 15); assert.strictEqual((await h({ k: 'gift' })).s, 409);
  });
  await t('탐험: 만렙은 50, 스타더스트 상점', async () => {
    const a = await join('sa'), b = (id, i) => go('shop', { id, i }, a), w = C.wallets.sa, g = GO.G('sa'), p = g.pets[0]; w.coins = 60; assert.strictEqual((await b('constructor')).s, 404); assert.strictEqual((await b('egg')).s, 409); assert.strictEqual((await b('candy', 'nope')).s, 404); assert.strictEqual(w.coins, 60);
    p.lv = 6; let r = (await b('candy', p.i)).j; assert.strictEqual(r.me.pets[0].lv, 7); assert.strictEqual(w.coins, 5); w.coins = 9999; p.lv = 29; r = (await b('candy5', p.i)).j; assert.strictEqual(r.me.pets[0].lv, 30); assert.strictEqual((await b('candy', p.i)).s, 409); p.lv = 10; assert.strictEqual((await b('candy', p.i)).s, 200); assert.strictEqual((await b('candy', p.i)).s, 409); /* 하루 세 번 */ p.lv = 50;
    await go('home', { k: 'feed', i: p.i, f: 'cake' }, a); assert.strictEqual(p.lv, 50); assert.strictEqual(p.xp, 0); p.lv = 60; assert.strictEqual((await go('me', null, a)).j.me.pets[0].lv, 50); g.txp = 1e9; assert.strictEqual((await go('me', null, a)).j.me.tl, 50);
    assert.strictEqual((await b('potion')).s, 409); g.en = 0; await b('potion'); assert.strictEqual(g.en, K.ARMS[g.arm].en); assert.ok((await b('orbbox')).j.got.orb); for (let i = 0; i < 40; i++) assert.ok(K.SP[(await b('egg')).j.got.pet.s].rar < 4); r = (await b('lamp')).j; assert.ok(r.me.buf.lamp > 59e4); r = (await b('lamp')).j; assert.ok(r.me.buf.lamp > 119e4);
  });
  await t('탐험: 낚시·보물·별똥별·별고리·출석·오늘의 할 일·칭호', async () => {
    const a = await join('fa'), f = (o) => go('fun', o, a), w = C.wallets.fa, g = GO.G('fa'), l = GO.L('fa'); w.coins = 0; g.pets[0].lv = 5; const F = (await go('me', null, a)).j.me.fun; assert.strictEqual(F.dig.length, 8); assert.strictEqual(F.m.length, 3); assert.strictEqual(new Set(F.m.map((x) => x[4])).size, 3);
    assert.strictEqual((await f({ k: 'dig', n: 0, x: 0, z: 0 })).s, 409); let r = (await f({ k: 'dig', n: 0, ...F.dig[0] })).j; assert.ok(r.got.coins > 0); assert.strictEqual(w.coins, r.got.coins); assert.strictEqual((await f({ k: 'dig', n: 0, ...F.dig[0] })).s, 409); assert.strictEqual((await f({ k: 'dig', n: 99, x: 0, z: 0 })).s, 409);
    const P = K.PONDS[0]; assert.strictEqual((await f({ k: 'cast', x: 0, z: 0 })).s, 409); assert.ok((await f({ k: 'cast', x: P.x, z: P.z })).j.bite > 1000); assert.strictEqual((await f({ k: 'reel' })).j.got, null); assert.strictEqual((await f({ k: 'reel' })).j.got, null); let fish = 0; for (let i = 0; i < 30; i++) { await f({ k: 'cast', x: P.x, z: P.z }); l.fish.t = Date.now() - l.fish.d - 300; r = (await f({ k: 'reel' })).j.got; assert.ok(r); if (r.pet) { fish++; assert.strictEqual(K.SP[r.pet.s].type, 'water'); } } assert.ok(fish <= 12);
    assert.strictEqual((await f({ k: 'shoot', x: 0, z: 0 })).s, 409); l.star = { x: 5, z: 5, t: Date.now() + 9999 }; assert.strictEqual((await f({ k: 'shoot', x: 5, z: 5 })).s, 200); assert.strictEqual((await f({ k: 'shoot', x: 5, z: 5 })).s, 409);
    assert.strictEqual((await f({ k: 'goal' })).s, 409); await f({ k: 'go', ...K.RACE }); assert.strictEqual((await f({ k: 'goal' })).s, 409); await f({ k: 'go', ...K.RACE }); l.race -= 40000; r = (await f({ k: 'goal' })).j; assert.strictEqual(r.got.medal, 3); assert.ok(r.me.fun.t.best >= 40);
    r = (await f({ k: 'stamp' })).j; assert.strictEqual(r.got.coins, 15); assert.strictEqual((await f({ k: 'stamp' })).s, 409); assert.strictEqual((await f({ k: 'claim', n: 9 })).s, 409); g.fun.c = {}; assert.strictEqual((await f({ k: 'claim', n: 0 })).s, 409); F.m.forEach((m) => { g.fun.c[m[4]] = m[1]; }); for (const n of [0, 1, 2]) r = (await f({ k: 'claim', n })).j; assert.ok(r.got.orb); assert.strictEqual((await f({ k: 'claim', n: 1 })).s, 409);
    assert.strictEqual((await f({ k: 'title', id: 'end' })).s, 409); assert.strictEqual((await f({ k: 'title', id: 'constructor' })).s, 409); assert.strictEqual((await f({ k: 'title', id: 'race' })).j.me.title, 'race'); for (let d = 0; d < 200; d++) K.digs(d).forEach((p) => assert.ok(Math.hypot(p.x, p.z) < K.R1 - 30));
  });
  await t('비밀번호 바꾸기, 계정 삭제', async () => {
    const r = await call('POST', '/api/change-password', { old: 'pw1234', pw: 'second1' }, a); assert.strictEqual(r.s, 200); a = r.j.token;
    assert.strictEqual((await call('POST', '/api/change-password', { old: 'pw1234', pw: 'third33' }, a)).s, 403);
    assert.strictEqual((await call('POST', '/api/delete-account', { pw: 'wrong' }, a)).s, 403);
    assert.strictEqual((await call('POST', '/api/delete-account', { pw: 'second1' }, a)).s, 200);
    assert.strictEqual((await call('POST', '/api/login', { id: 'alice', pw: 'second1' })).s, 401);
    assert.ok(!(await call('GET', '/api/data', null, admin)).j.data.games.some((g) => g.owner === 'alice')); // 올린 게임도 같이 지워짐
  });
  await t('새해 잔치: 기간, 세배, 연, 윷놀이, 소원, 해맞이 북', async () => {
    const K = require('./gocore'); let T = Date.UTC(2026, 11, 31, 14, 59), n = 0; const W = {}, c = K.create({ wallet: (u) => W[u] || (W[u] = { name: u, coins: 0, mascot: 'hexa' }), save() {}, now: () => T, rid: () => 'y' + ++n, bad: (m, s) => Object.assign(Error(m), { s }), main() {}, spawnMs: 0, xmas: undefined, ny: undefined, morph: 0 }), ny = () => c.call('a', 'me', {}).me.ny, at = { ...K.NY.at }, call = (k, o) => c.call('a', 'ny', { k, ...at, ...o });
    assert.strictEqual(ny().on, 0); assert.throws(() => call('bow'), /끝났/); T += 60000; assert.strictEqual(ny().on, 1);
    c.call('a', 'skin', { c: 4 }); assert.strictEqual(c.G('a').look.c, 2); const r = call('bow'); assert.ok(r.got.hat && r.got.orb && W.a.coins >= 100); assert.throws(() => call('bow'), /내일/); c.call('a', 'skin', { c: 4 }); assert.strictEqual(c.G('a').look.c, 4);
    const ks = K.nyKites(Math.floor((T + 324e5) / 864e5)); assert.strictEqual(ks.length, 5); ks.forEach((p, i) => { const q = K.kiteAt(p, i, T / 1000); assert.ok(Math.hypot(q.x, q.z) > 30); call('kite', { n: i, x: q.x, z: q.z }); }); assert.throws(() => call('kite', { n: 0, ...ks[0] }), /이미/); assert.strictEqual(ny().c, 18);
    assert.deepStrictEqual([K.yutGo(0, 5), K.yutGo(5, 5), K.yutGo(10, 4), K.yutGo(23, 5), K.yutGo(4, 3), K.yutGo(18, 5), K.yutGo(25, 2)], [[1, 2, 3, 4, 5], [21, 22, 23, 24, 25], [28, 29, 23, 26], [26, 27, 20], [5, 6, 7], [19, 20], [15, 16]]);
    /* 윷놀이 30판: 늘 끝나고, 상은 하루 세 판만 */
    let won = 0; const c0 = ny().c; for (let k = 0; k < 30; k++) { call('yut'); let g = null; for (let s = 0; s < 400 && !g; s++) { const y = c.G('a').ny.y; if (!y.r) { assert.throws(() => call('move', { i: 0 }), /던져/); call('throw'); assert.throws(() => call('throw'), /옮겨/); } const i = y.m[0] === 20 ? 1 : y.m[1] === 20 ? 0 : s % 2, j = call('move', { i }); assert.ok(j.m.concat(j.f).every((p) => p >= 0 && p <= 29)); g = j.got; } assert.ok(g); won += g.win; assert.strictEqual(g.c > 0, k < 3); } assert.ok(won > 4 && won < 27, won); assert.ok(ny().c >= c0 + 6 && ny().c <= c0 + 15);
    call('wish', { n: 2 }); assert.ok(c.G('a').buf.star2 > T); assert.throws(() => call('wish', { n: 1 }), /내일/); assert.throws(() => call('buy', { id: 'toString' }), /없는/);
    const g = c.G('a'); g.ny.c = 30; g.pets[0].lv = 40; call('buy', { id: 'nlamp' }); assert.strictEqual(g.home.own.nlamp, 1); assert.throws(() => c.call('a', 'home', { k: 'buy', id: 'nlamp' }), /떡국/); const b = call('sun').battle; assert.strictEqual(b.foe.team[0].s, 'samjogo'); assert.strictEqual(ny().c, 5); assert.strictEqual(ny().sun, 1); c.call('a', 'act', { k: 'run' });
    const seen = { x: 0, n: 0 }; for (let i = 0; i < 60; i++) { c.L('a').list = []; c.call('a', 'look', { x: 0, z: 90 }).list.forEach((s) => { const d = K.SP[s.s]; if (d.xm) { assert.ok(d.rar < 4); seen[d.ny ? 'n' : 'x']++; } }); } assert.ok(seen.x > 10 && seen.n > 10);
    T = Date.UTC(2027, 1, 1); assert.strictEqual(ny().on, 0); for (let i = 0; i < 20; i++) { c.L('a').list = []; c.call('a', 'look', { x: 0, z: 90 }).list.forEach((s) => assert.ok(!K.SP[s.s].xm)); }
  });
  await t('크리스마스: 기간, 선물, 가게, 고요한 밤의 종, 전설로 변신', async () => {
    const K = require('./gocore'); let T = Date.UTC(2026, 11, 25, 3), n = 0; const W = {}, mk = (o) => K.create(Object.assign({ wallet: (u) => W[u] || (W[u] = { name: u, coins: 0, mascot: 'hexa' }), save() {}, now: () => T, rid: () => 'x' + ++n, bad: (m, s) => Object.assign(Error(m), { s }), main() {}, spawnMs: 0 }, o)), c = mk({ xmas: undefined }), xm = () => c.call('a', 'me', {}).me.xm;
    assert.ok(K.xmDate(Date.UTC(2026, 11, 23, 15)) && !K.xmDate(Date.UTC(2026, 11, 23, 14, 59)) && K.xmDate(Date.UTC(2027, 0, 10, 14)) && !K.xmDate(Date.UTC(2027, 0, 10, 15)));
    for (let d = 20000; d < 20400; d++) K.xgifts(d).forEach((p) => { const r = Math.hypot(p.x, p.z); assert.ok(r > 30 && r < 190, r); });
    assert.strictEqual(xm().on, 1); assert.throws(() => c.call('a', 'skin', { c: 9 }) && assert.strictEqual(c.G('a').look.c, 3)); const at = Object.assign({}, K.XM.tree);
    const r = c.call('a', 'xmas', { k: 'gift', ...at }); assert.ok(r.got.hat && r.got.orb); assert.throws(() => c.call('a', 'xmas', { k: 'gift', ...at }), /오늘 선물/); assert.throws(() => c.call('a', 'xmas', { k: 'pick', n: 0, x: 900, z: 900 }), /가까이/);
    K.xgifts(Math.floor((T + 324e5) / 864e5)).forEach((p, i) => c.call('a', 'xmas', { k: 'pick', n: i, x: p.x, z: p.z })); assert.throws(() => c.call('a', 'xmas', { k: 'pick', n: 0, ...K.xgifts(Math.floor((T + 324e5) / 864e5))[0] }), /이미/); assert.strictEqual(xm().c, 20);
    let seen = 0; for (let i = 0; i < 40; i++) { c.L('a').list = []; c.call('a', 'look', { x: 0, z: 90 }).list.forEach((s) => { if (K.SP[s.s].xm) { seen++; assert.ok(K.SP[s.s].rar < 4); } }); } assert.ok(seen > 20, seen);
    const g = c.G('a'); g.pets[0].lv = 40; let b = c.call('a', 'xmas', { k: 'bell', ...at }).battle; assert.strictEqual(b.foe.team[0].s, 'seongyarok'); assert.strictEqual(xm().c, 0); assert.strictEqual(xm().bell, 1); c.call('a', 'act', { k: 'run' });
    T += 864e5; assert.strictEqual(xm().got.length, 0); assert.strictEqual(xm().gift, 0); g.xm.c = 30; c.call('a', 'xmas', { k: 'buy', id: 'xtree', ...at }); assert.strictEqual(g.home.own.xtree, 1); assert.throws(() => c.call('a', 'home', { k: 'buy', id: 'xtree' }), /산타/); assert.throws(() => c.call('a', 'xmas', { k: 'buy', id: 'toString', ...at }), /없는/);
    T = Date.UTC(2027, 5, 1); c.L('a').list = []; for (let i = 0; i < 30; i++) { c.L('a').list = []; c.call('a', 'look', { x: 0, z: 90 }).list.forEach((s) => assert.ok(!K.SP[s.s].xm)); } assert.throws(() => c.call('a', 'xmas', { k: 'gift', ...at }), /끝났/);
    /* 200번에 한 번 일어나는 변신: 확률을 1로 두고 확인 */
    const q = mk({ morph: 1, luck: 1 }); W.z = { name: 'z', coins: 0, mascot: 'hexa' }; const s = q.call('z', 'look', { x: 0, z: 90 }).list[0], ty = K.SP[s.s].type; q.call('z', 'wild', { i: s.i }); for (let i = 0; i < 9 && q.G('z').pets.length < 2; i++) q.call('z', 'act', { k: 'link', q: 3 }); const p = q.G('z').pets[1]; assert.ok(p && K.SP[p.s].rar === 4 && K.SP[p.s].type === ty, p && p.s);
  });
  await t('이벤트 광장: 인사, 세뱃돈 한 번, 같이 모으기, 출석 도장, 친구 선물', async () => {
    const P = (x, b2, tok) => call('POST', '/api/plaza/' + x, b2 || {}, tok), E = EVENTS[0], real = [E.start, E.end], coins = (id) => C.wallets[id].coins;
    const mk = async (id) => (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token, x = await mk('plz1'), y = await mk('plz2');
    assert.strictEqual(new Date(E.start).toISOString(), '2026-12-31T15:00:00.000Z');
    E.start = Date.now() + 1e6; E.end = E.start + 1; assert.strictEqual((await call('GET', '/api/plaza')).j.ev, null); assert.strictEqual((await P('gift', {}, x)).s, 400);
    E.start = 0; E.end = Date.now() + 1e9; assert.strictEqual((await P('hi', { k: 0 })).s, 401); assert.strictEqual((await P('gift', {}, x)).s, 400); assert.strictEqual((await P('hi', { k: 99 }, x)).s, 400);
    assert.strictEqual((await P('hi', { k: 1 }, x)).j.n, 1); assert.strictEqual((await P('hi', { k: 1 }, x)).s, 409);
    const two = await Promise.all([P('gift', {}, x), P('gift', {}, x)]); assert.deepStrictEqual(two.map((r) => r.s).sort(), [200, 409]); assert.strictEqual(coins('plz1'), 2127);
    assert.strictEqual((await P('goal', { i: 0 }, x)).s, 400); C.plaza[E.id].n = 10; assert.strictEqual((await P('goal', { i: 0 }, y)).s, 400); assert.strictEqual((await P('goal', { i: 0 }, x)).s, 200); assert.strictEqual((await P('goal', { i: 0 }, x)).s, 409); assert.strictEqual(coins('plz1'), 2227);
    assert.strictEqual((await P('stamp', {}, x)).j.stamp.n, 1); assert.strictEqual((await P('stamp', {}, x)).s, 409);
    for (let i = 2; i <= 7; i++) { C.wallets.plz1.stamp.d = 'x'; const j = (await P('stamp', {}, x)).j; assert.strictEqual(j.stamp.n, i); assert.strictEqual(!!j.full, i === 7); } assert.strictEqual(coins('plz1'), 2227 + 480); C.wallets.plz1.stamp.d = 'x'; assert.strictEqual((await P('stamp', {}, x)).j.stamp.n, 1);
    assert.strictEqual((await P('send', { to: 'plz1', k: 0 }, x)).s, 400); assert.strictEqual((await P('send', { to: 'constructor', k: 0 }, x)).s, 404); assert.strictEqual((await P('send', { to: 'plz2', k: 2 }, x)).s, 200); assert.strictEqual((await P('send', { to: 'plz2', k: 2 }, x)).s, 409);
    const m = (await call('GET', '/api/plaza', null, y)).j.mail; assert.strictEqual(m.length, 1); assert.strictEqual((await P('open', { id: m[0].id }, x)).s, 404); const op = await Promise.all([P('open', { id: m[0].id }, y), P('open', { id: m[0].id }, y)]); assert.deepStrictEqual(op.map((r) => r.s).sort(), [200, 404]); assert.strictEqual(coins('plz2'), 130);
    [E.start, E.end] = real;
  });
  await t('2층 업무방: 팀원만, 할 일·아이디어·수다, 이벤트는 대장만', async () => {
    const P = (x, b2, tok) => call('POST', '/api/team/' + x, b2 || {}, tok), G = (tok) => call('GET', '/api/team', null, tok), mk = async (id) => (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token, x = await mk('tm1'), y = await mk('tm2');
    assert.strictEqual((await G()).s, 401); assert.strictEqual((await G(x)).s, 403); assert.strictEqual((await P('chat', { text: '몰래' }, x)).s, 403); assert.strictEqual((await call('GET', '/api/plaza', null, x)).j.team, false);
    assert.strictEqual((await P('member-add', { id: 'nobody9' }, admin)).s, 404); assert.strictEqual((await P('member-add', { id: 'tm1' }, admin)).s, 200); assert.strictEqual((await P('member-add', { id: 'tm1' }, admin)).s, 409); assert.strictEqual((await P('member-add', { id: 'tm2' }, x)).s, 403); assert.strictEqual((await G(x)).s, 200); assert.strictEqual((await call('GET', '/api/plaza', null, x)).j.team, true);
    const H = (b2, tok) => call('POST', '/api/hq', b2, tok); assert.strictEqual((await H({ x: 1 })).s, 401); await H({ f: 2, x: 3, z: 999, r: 1 }, x); let hq = (await H({ f: 2, x: 0, z: 0 }, y)).j; assert.strictEqual(hq.f, 1); assert.strictEqual(hq.list.length, 0); hq = (await H({ f: 2, x: 0, z: 0 }, admin)).j; assert.strictEqual(hq.list[0].id, 'tm1'); assert.strictEqual(hq.list[0].z, 20); await H({ bye: 1 }, x); assert.strictEqual((await H({ f: 2 }, admin)).j.list.length, 0);
    let j = (await P('task-add', { text: ' 보스  그리기 ', who: 'tm1' }, x)).j; const id = j.tasks[0].id; assert.strictEqual(j.tasks[0].text, '보스 그리기'); assert.strictEqual((await P('task-add', { text: 'a', who: 'tm2' }, x)).s, 400); assert.strictEqual((await P('task-move', { id, st: 4 }, x)).s, 400); assert.strictEqual((await P('task-move', { id, st: 3 }, x)).j.tasks[0].st, 3); assert.strictEqual((await P('task-move', { id: '__proto__', st: 1 }, x)).s, 404);
    assert.strictEqual((await P('task-edit', { id, text: '보스 그리기', due: '2027-13-99' }, x)).s, 400); j = (await P('task-edit', { id, text: '보스 그리기', st: 1, due: '2027-01-15', memo: '색은\n빨강' }, x)).j; assert.deepStrictEqual([j.tasks[0].st, j.tasks[0].due, j.tasks[0].memo, j.tasks[0].who], [1, '2027-01-15', '색은\n빨강', '']); await P('task-edit', { id, text: '보스 그리기', who: 'tm1' }, x);
    j = (await P('idea-add', { text: '낚시' }, x)).j; assert.strictEqual(j.ideas[0].up, 1); assert.strictEqual((await P('idea-up', { id: j.ideas[0].id }, admin)).j.ideas[0].up, 2); j = (await P('idea-task', { id: j.ideas[0].id }, x)).j; assert.strictEqual(j.ideas.length, 0); assert.strictEqual(j.tasks.length, 2);
    j = (await P('chat', { text: '안녕' }, admin)).j; assert.strictEqual(j.chat.length, 1); assert.strictEqual((await P('chat-del', { id: j.chat[0].id }, x)).s, 403);
    const n = Date.now(), ev = { name: '번개 파티', start: n - 1000, end: n + 864e5, coins: 100, says: ['번개!'], theme: 'spring' }; assert.strictEqual((await P('event-add', ev, x)).s, 403); assert.strictEqual((await P('event-add', { ...ev, coins: 99999 }, admin)).s, 400); j = (await P('event-add', ev, admin)).j; assert.strictEqual(j.events.length, 1); assert.strictEqual((await P('event-add', ev, admin)).s, 409);
    let pz = (await call('GET', '/api/plaza', null, y)).j; assert.strictEqual(pz.ev.name, '번개 파티'); assert.deepStrictEqual(pz.says, ['번개!']); await call('POST', '/api/plaza/hi', { k: 0 }, y); assert.strictEqual((await call('POST', '/api/plaza/gift', {}, y)).j.coins, 100); assert.strictEqual((await call('POST', '/api/plaza/gift', {}, y)).s, 409);
    assert.strictEqual((await P('event-del', { id: j.events[0].id }, admin)).j.events.length, 0); j = (await P('member-del', { id: 'tm1' }, admin)).j; assert.ok(j.tasks.every((q) => !q.who)); assert.strictEqual((await G(x)).s, 403);
    assert.ok(!JSON.stringify((await call('GET', '/api/data', null, y)).j).includes('보스 그리기'));
  });
  await t('선물 달력: 날마다 문 하나, 선물 고르기, 꾸미기', async () => {
    const P = (x, b2, tok) => call('POST', '/api/plaza/' + x, b2 || {}, tok), y = (await call('POST', '/api/signup', { id: 'adv1', pw: 'pw1234' })).j.token, K = CALS[0], real = [K.start, K.end], w = () => C.wallets.adv1; K.start = Date.now() - 2.5 * 864e5; K.end = Date.now() + 30 * 864e5;
    let j = (await call('GET', '/api/plaza', null, y)).j, c = j.cals.find((q) => q.id === K.id); assert.strictEqual(c.doors.filter((d) => d.opts).length, 3); assert.ok(c.doors[3].lock && !c.doors[3].opts); const at = (i, s) => j.cals.find((q) => q.id === K.id).doors[i].opts.findIndex((o) => o[1].includes(s));
    assert.strictEqual((await P('door', { cal: K.id, i: 3, c: 0 }, y)).s, 400); assert.strictEqual((await P('door', { cal: K.id, i: 0, c: 9 }, y)).s, 400); assert.strictEqual((await P('door', { cal: '__proto__', i: 0, c: 0 }, y)).s, 404); assert.strictEqual((await P('door', { cal: K.id, i: 0, c: 0 })).s, 401);
    const m0 = w().coins; assert.ok((await P('door', { cal: K.id, i: 0, c: at(0, '보주') }, y)).s >= 400); assert.strictEqual(w().coins, m0); await call('POST', '/api/mascot', { id: 'hexa' }, y); const o0 = GO.G('adv1').orbs.length;
    j = (await P('door', { cal: K.id, i: 0, c: at(0, '보주') }, y)).j; assert.strictEqual(j.kind, 'orb'); assert.strictEqual(GO.G('adv1').orbs.length, o0 + 1); assert.strictEqual(w().coins, m0); assert.strictEqual((await P('door', { cal: K.id, i: 0, c: 0 }, y)).s, 409);
    j = (await P('door', { cal: K.id, i: 1, c: at(1, '꾸미기') }, y)).j; const d = j.deco.own[0][0]; assert.strictEqual(j.deco.on[d[0]], d); await P('hi', { k: 0 }, y); assert.ok((await P('wear', { k: d }, y)).j.deco.on[d[0]] === undefined); assert.strictEqual((await P('wear', { k: 'b_crown' }, y)).s, 404);
    j = (await P('door', { cal: K.id, i: 2, c: at(2, '티켓') }, y)).j; assert.strictEqual(w().items.ticket, 1);
    K.start = Date.now() - 11.5 * 864e5; j = (await call('GET', '/api/plaza', null, y)).j; assert.strictEqual(j.cals[0].doors[11].opts.length, 4); const p0 = GO.G('adv1').pets.length; j = (await P('door', { cal: K.id, i: 11, c: at(11, '비밀 알') }, y)).j; assert.ok(j.won[2]); assert.strictEqual(GO.G('adv1').pets.length, p0 + 1); assert.strictEqual(w().coins, m0); for (let i = 3; i < 11; i++) assert.strictEqual((await P('door', { cal: K.id, i, c: 0 }, y)).s, 200); assert.ok(w().coins > m0 + 300);
    [K.start, K.end] = real; const n = Date.now(), ev = { name: '달력 파티', start: n - 1000, end: n + 5 * 864e5, coins: 10 }; assert.strictEqual((await call('POST', '/api/team/event-add', { ...ev, cal: 25 }, admin)).s, 400); const e = (await call('POST', '/api/team/event-add', { ...ev, cal: 5 }, admin)).j.events.find((q) => q.name === '달력 파티'); j = (await call('GET', '/api/plaza', null, y)).j; assert.ok(j.cals.some((q) => q.id === e.id && q.doors.length === 5 && q.doors[0].opts)); await call('POST', '/api/team/event-del', { id: e.id }, admin);
  });
  await t('업무방: 공지, 프로젝트, 체크리스트, 댓글, 문서, 투표, 자료, 근무 상태, 기록', async () => {
    const P = (x, b2, tok) => call('POST', '/api/team/' + x, b2 || {}, tok), mk = async (id) => (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token, x = await mk('wk1'), y = await mk('wk2'); await P('member-add', { id: 'wk1' }, admin); await P('member-add', { id: 'wk2' }, admin);
    assert.strictEqual((await P('note-add', { title: 'a' }, x)).s, 403); let j = (await P('note-add', { title: '모이는 날', text: '토요일', pin: true }, admin)).j; assert.strictEqual(j.notes[0].read.length, 1); await P('note-read', { id: j.notes[0].id }, x); j = (await P('note-read', { id: j.notes[0].id }, x)).j; assert.strictEqual(j.notes[0].read.length, 2); assert.strictEqual(j.notes[0].mine, true);
    assert.strictEqual((await P('proj-add', { name: 'GO', link: 'javascript:alert(1)' }, admin)).s, 400); j = (await P('proj-add', { name: 'GO', link: 'https://example.com/' }, admin)).j; const pj = j.projs[0].id; assert.strictEqual((await P('proj-add', { name: 'GO' }, admin)).s, 409);
    assert.strictEqual((await P('task-add', { text: 'q', proj: '__proto__' }, x)).s, 400); assert.strictEqual((await P('task-add', { text: 'q', pri: 9 }, x)).s, 400);
    const find = (d) => d.tasks.find((q) => q.text === '지도 넓히기'); j = (await P('task-add', { text: '지도 넓히기', who: 'wk2', proj: pj, pri: 2, subs: [{ x: '바다' }, { x: '산', d: true }, { x: ' ' }] }, x)).j; let k = find(j); assert.deepStrictEqual([k.pri, k.proj, k.subs.length, k.subs[1].d], [2, pj, 2, true]); assert.strictEqual(j.log[0].to, 'wk2');
    k = find((await P('task-edit', { id: k.id, text: k.text, who: 'wk2', st: 3 }, x)).j); assert.strictEqual(k.doneBy, 'wk2'); assert.strictEqual(k.subs.length, 2); k = find((await P('task-move', { id: k.id, st: 1 }, x)).j); assert.ok(!k.doneT);
    k = find((await P('task-say', { id: k.id, text: '좋아' }, y)).j); assert.strictEqual(k.cm[0].x, '좋아'); assert.strictEqual((await P('task-unsay', { id: k.id, cid: k.cm[0].id }, x)).s, 403); assert.strictEqual(find((await P('task-unsay', { id: k.id, cid: k.cm[0].id }, y)).j).cm.length, 0);
    let d = (await P('doc-save', { title: '회의', body: '첫 줄\n둘째', kind: 'meet' }, x)).j; assert.strictEqual(d.docs[0].body, undefined); d = d.doc; assert.strictEqual((await P('doc-save', { id: d.id, v: 1, title: '회의', body: '고침' }, y)).j.doc.v, 2); assert.strictEqual((await P('doc-save', { id: d.id, v: 1, title: '회의', body: '덮기' }, x)).s, 409); assert.strictEqual((await P('doc-read', { id: d.id }, x)).j.doc.body, '고침'); assert.strictEqual((await P('doc-del', { id: d.id }, y)).s, 403); assert.strictEqual((await P('doc-save', { title: 'a', body: 'a'.repeat(10001) }, x)).s, 400);
    assert.strictEqual((await P('vote-add', { text: '이름?', opts: ['a', 'a'] }, x)).s, 400); j = (await P('vote-add', { text: '이름?', opts: ['별', '달'] }, x)).j; const v = j.votes[0].id; await P('vote', { id: v, i: 0 }, y); j = (await P('vote', { id: v, i: 1 }, y)).j; assert.deepStrictEqual(j.votes[0].opts.map((q) => q.n), [0, 1]); assert.strictEqual((await P('vote-end', { id: v }, y)).s, 403); await P('vote-end', { id: v }, x); assert.strictEqual((await P('vote', { id: v, i: 0 }, y)).s, 409);
    assert.strictEqual((await P('link-add', { name: 'a', url: 'http://x.com' }, x)).s, 400); assert.strictEqual((await P('link-add', { name: '그림', url: 'https://x.com/a' }, x)).j.links.length, 1);
    j = (await P('work', { st: 'work', msg: '지도' }, x)).j; assert.strictEqual(j.members.find((q) => q.id === 'wk1').w.st, 'work'); assert.strictEqual((await P('work', { st: 'zz' }, x)).s, 400);
    j = (await P('proj-del', { id: pj }, admin)).j; assert.strictEqual(find(j).proj, ''); assert.ok(j.log.length > 5); assert.ok(!JSON.stringify((await call('GET', '/api/data', null, null)).j).includes('지도 넓히기'));
    await P('member-del', { id: 'wk1' }, admin); await P('member-del', { id: 'wk2' }, admin);
  });
  await t('업무방 역할: 대장만 나누고, 아이디가 맞으면 초대, 각자에게 보여요', async () => {
    const mk = async (id, name) => { const k = (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token; if (name) await call('POST', '/api/rename', { name }, k); return k; }, a = await mk('role_a'), c = await mk('role_c', '역할이'), P = (x, b, k) => call('POST', '/api/team/' + x, b, k);
    let q = await P('roles', { text: 'ROLE_A: 로고, 디자인, 로고\n\n역할이：홍보\n없는이: 그림' }, admin); assert.strictEqual(q.s, 200); assert.strictEqual(q.j.done, 1); assert.deepStrictEqual(q.j.miss.map((m) => [m.k, m.ids]), [['역할이', ['role_c']], ['없는이', []]]);
    const v = (await call('GET', '/api/team', null, a)).j; assert.deepStrictEqual(v.members.find((m) => m.id === 'role_a').role, ['로고', '디자인']); assert.ok(v.log.some((g) => g.to === 'role_a' && g.k === '역할을 정했어요'));
    assert.strictEqual((await call('GET', '/api/team', null, c)).s, 403); assert.strictEqual((await P('roles', { text: 'role_a: 대장' }, a)).s, 403); assert.strictEqual((await P('roles', { text: '그냥 글' }, admin)).s, 400);
    q = await P('roles', { text: 'role_c: 홍보' }, admin); assert.strictEqual((await call('GET', '/api/team', null, c)).s, 200); q = await P('roles', { text: '역할이: 테스트' }, admin); assert.deepStrictEqual(q.j.members.find((m) => m.id === 'role_c').role, ['테스트']);
    await P('roles', { text: 'role_c:' }, admin); q = await P('member-del', { id: 'role_a' }, admin); assert.deepStrictEqual(q.j.members.find((m) => m.id === 'role_c').role, []); assert.ok(!q.j.members.some((m) => m.id === 'role_a')); await P('member-del', { id: 'role_c' }, admin);
  });
  await t('업무방 첫 역할: 아이디가 맞으면 한 번만 넣고, 이름만 같으면 대장이 확인', async () => {
    const m = require('./server.js'), mk = async (id, name) => { const k = (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token; if (name) await call('POST', '/api/rename', { name }, k); return k; }, a = await mk('seed_a'), c = await mk('seed_c', '가짜씨'), T = (k) => call('GET', '/api/team', null, k);
    delete m.C.team.l_first; await m.firstRoles([[m.roleKey('SEED_A'), ['로고']], [m.roleKey('가짜씨'), ['그림', '홍보']]]);
    let v = await T(a); assert.deepStrictEqual(v.j.members.find((q) => q.id === 'seed_a').role, ['로고']); assert.deepStrictEqual(v.j.wait, []); assert.strictEqual((await T(c)).s, 403); assert.deepStrictEqual((await T(admin)).j.wait, [{ list: ['그림', '홍보'], ids: ['seed_c'] }]);
    await call('POST', '/api/team/roles', { text: 'seed_a: 디자인' }, admin); await m.firstRoles([[m.roleKey('seed_a'), ['로고']]]); v = await call('POST', '/api/team/roles', { text: 'seed_c: 그림, 홍보' }, admin); assert.deepStrictEqual(v.j.wait, []); assert.deepStrictEqual(v.j.members.find((q) => q.id === 'seed_a').role, ['디자인']); assert.strictEqual((await T(c)).s, 200);
    for (const id of ['seed_a', 'seed_c']) await call('POST', '/api/team/member-del', { id }, admin);
  });
  await t('업무방 보고: 회장과 보낸 사람만 보고, 사진과 답장', async () => {
    const mk = async (id) => { const k = (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token; await call('POST', '/api/team/member-add', { id }, admin); return k; }, a = await mk('rep_a'), c = await mk('rep_c'), P = (x, b, k) => call('POST', '/api/team/' + x, b, k), V = async (k) => (await call('GET', '/api/team', null, k)).j.reports, pic = 'data:image/jpeg;base64,' + 'A'.repeat(200000);
    assert.strictEqual((await P('report-add', { text: '' }, a)).s, 400); for (const url of ['http://a.com', 'javascript:alert(1)']) assert.strictEqual((await P('report-add', { text: 'x', url }, a)).s, 400); for (const q of ['data:image/svg+xml;base64,AAAA', 'data:image/png;base64,A"onerror=', 'data:image/png;base64,' + 'A'.repeat(27e4)]) assert.strictEqual((await P('report-add', { text: 'x', pic: q }, a)).s, 400);
    let j = (await P('report-add', { text: '로고 만들었습니다', url: 'https://example.com/game', pic }, a)).j; const id = j.reports[0].id; assert.ok(j.reports[0].pic === true && !JSON.stringify(j).includes('AAAA'));
    assert.strictEqual((await V(admin)).length, 1); assert.strictEqual((await V(c)).length, 0); assert.ok(!JSON.stringify((await call('GET', '/api/team', null, c)).j).includes('로고 만들었습니다'));
    assert.strictEqual((await P('report-pic', { id }, admin)).j.pic, pic); assert.strictEqual((await P('report-pic', { id }, c)).s, 403); assert.strictEqual((await P('report-re', { id, re: 'good' }, a)).s, 403); assert.strictEqual((await P('report-del', { id }, c)).s, 403);
    await P('report-re', { id, re: 'good', msg: '멋져요' }, admin); j = (await V(a))[0]; assert.deepStrictEqual([j.read, j.re, j.msg, j.seen], [true, 'good', '멋져요', false]); await P('report-seen', {}, a); assert.strictEqual((await V(a))[0].seen, true);
    const m = require('./server.js'); for (let i = 0; i < 35; i++) m.C.team['q_z' + i] = { id: 'z' + i, by: 'rep_c', t: 1e15, pic }, m.C.team['h_z' + i] = { id: 'z' + i, by: 'rep_c', text: 'x', t: 1e15, pic: true, read: false }; assert.strictEqual((await P('report-add', { text: '새 사진', pic }, a)).s, 200); assert.strictEqual((await V(a)).find((q) => q.id === id).pic, false); assert.strictEqual((await P('report-add', { text: '더', pic }, a)).s, 409); // 안 본 보고의 사진은 안 지워요
    for (let i = 0; i < 35; i++) { delete m.C.team['q_z' + i]; delete m.C.team['h_z' + i]; } await P('report-del', { id }, a); await call('POST', '/api/delete-account', { pw: 'pw1234' }, a); assert.ok(!Object.values(m.C.team).some((q) => q.by === 'rep_a'));
    for (const q of (await V(admin))) await P('report-del', { id: q.id }, admin); assert.ok(!Object.keys(m.C.team).some((k) => /^[hq]_/.test(k))); for (const x of ['rep_a', 'rep_c']) await P('member-del', { id: x }, admin);
  });
  await t('업무방 직함: 한 번만 넣고, 회장만 바꾸고, 높은 순서로 보여요', async () => {
    const m = require('./server.js'), T = m.C.team, K = m.roleKey, mk = async (id) => (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token, P = (x, b, k) => call('POST', '/api/team/' + x, b, k), a = await mk('ti_a'), c = await mk('ti_c'); await mk('ti_typo'); delete T.l_first; delete T.l_titles;
    const R = [[K('ti_a'), ['그림']], [K('ti_c'), ['홍보']], [K('ti_tpyo'), ['소리', '음악']]]; await m.firstRoles(R); await m.firstTitles([[K('ti_a'), '부장'], [K('ti_c'), '사장'], [K('ti_tpyo'), '상무', K('ti_typo')]], R);
    let j = (await call('GET', '/api/team', null, admin)).j; const of = (id) => (j.members.find((q) => q.id === id) || {}).title; assert.deepStrictEqual([of('boss'), of('ti_a'), of('ti_c'), of('ti_typo')], ['회장', '부장', '사장', undefined]); assert.deepStrictEqual(j.wait, [{ list: ['소리', '음악'], ids: ['ti_typo'], title: '상무' }]);
    const L = j.members.map((q) => q.id); assert.ok(L.indexOf('boss') < L.indexOf('ti_c') && L.indexOf('ti_c') < L.indexOf('ti_a'));
    j = (await P('roles', { text: 'ti_typo: 소리, 음악' }, admin)).j; assert.strictEqual(of('ti_typo'), '상무'); assert.strictEqual((await P('title', { id: 'ti_a', title: '사장' }, c)).s, 403); assert.strictEqual((await P('title', { id: 'ti_a', title: '왕' }, admin)).s, 400); assert.strictEqual((await P('title', { id: 'nobody9', title: '부장' }, admin)).s, 400);
    j = (await P('title', { id: 'ti_a', title: '과장' }, admin)).j; assert.strictEqual(of('ti_a'), '과장'); await m.firstTitles([[K('ti_a'), '부장']], R); j = (await P('title', { id: 'ti_c', title: '' }, admin)).j; assert.deepStrictEqual([of('ti_a'), of('ti_c')], ['과장', '']); assert.strictEqual((await P('event-x', {}, a)).s, 404);
    for (const id of ['ti_a', 'ti_c', 'ti_typo']) await P('member-del', { id }, admin); assert.ok(!Object.keys(T).some((k) => /^j_ti/.test(k)));
  });
  await t('업무방 첫 할 일은 한 번만 넣고, 설명 영상은 사람마다 한 번', async () => {
    const m = require('./server.js'), T = m.C.team, K = m.roleKey, mk = async (id) => (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token, P = (x, b, k) => call('POST', '/api/team/' + x, b, k), V = async (k) => (await call('GET', '/api/team', null, k)).j, a = await mk('ft_a'); await mk('ft_c'); delete T.l_first; delete T.l_tasks; const before = Object.keys(T).filter((k) => /^t_/.test(k));
    const R = [[K('ft_a'), ['그림']], [K('ft_x'), ['춤']]], W = [[K('ft_a'), '새 그림', '2027-01-10', 0], [K('ft_a'), '지난 일', '', 3], [K('ft_x'), '춤추기', '', 0]]; await m.firstRoles(R); await m.firstTasks(W, R); await m.firstTasks(W, R); let j = await V(a); const of = (x) => j.tasks.filter((q) => q.text === x);
    assert.deepStrictEqual([of('새 그림').length, of('새 그림')[0].who, of('새 그림')[0].due, of('지난 일')[0].st, of('지난 일')[0].doneBy, of('춤추기')[0].who], [1, 'ft_a', '2027-01-10', 3, 'ft_a', '']); await P('roles', { text: 'ft_c: 춤' }, admin); j = await V(a); assert.strictEqual(of('춤추기')[0].who, 'ft_c');
    assert.strictEqual(j.tut, false); assert.strictEqual((await P('tut-done', {}, a)).j.tut, true); assert.strictEqual((await V(a)).tut, true); assert.strictEqual((await V(admin)).tut, false);
    for (const id of ['ft_a', 'ft_c']) await P('member-del', { id }, admin); for (const k of Object.keys(T)) if (/^t_/.test(k) && !before.includes(k)) delete T[k]; assert.ok(!T.s_ft_a);
  });
  await t('콕이 AI: 팀원만, 열쇠와 팀 자료는 안 나가고, 막히면 다음 모델', async () => {
    const { AI } = require('./server.js'), k = (await call('POST', '/api/signup', { id: 'ai_a', pw: 'pw1234' })).j.token, P = (b, x) => call('POST', '/api/team/ask', b, x), got = []; assert.strictEqual((await P({ q: '안녕' }, k)).s, 403); assert.strictEqual((await P({ q: '안녕' }, admin)).s, 503);
    const sv = require('http').createServer((q, r) => { let d = ''; q.on('data', (c) => { d += c; }); q.on('end', () => { const b = JSON.parse(d); got.push([q.url, q.headers.authorization, b]); if (b.model === 'no') { r.statusCode = 403; return r.end('{"errors":[{"code":5035}]}'); } r.end(JSON.stringify({ choices: [{ message: { content: '<think>음</think>**하늘**은 파래요.' } }] })); }); }); await new Promise((r) => sv.listen(0, r));
    const was = Object.assign({}, AI); Object.assign(AI, { acc: 'a'.repeat(32), key: 'SECRET', base: 'http://127.0.0.1:' + sv.address().port + '/', models: ['no', 'yes'] });
    let r = await P({ q: '하늘은 왜 파래?', old: [{ me: true, t: '안녕' }, { t: '안녕하세요' }, { me: 1, t: 5 }] }, admin); assert.strictEqual(r.j.a, '하늘은 파래요.'); assert.strictEqual(got.length, 2); assert.strictEqual(got[1][0], '/' + 'a'.repeat(32) + '/ai/v1/chat/completions'); assert.strictEqual(got[1][1], 'Bearer SECRET'); assert.deepStrictEqual(got[1][2].messages.map((m) => m.role), ['system', 'user', 'assistant', 'user']); assert.ok(!JSON.stringify(got[1][2]).includes('boss'));
    const v = await call('GET', '/api/team', null, admin); assert.strictEqual(v.j.ai, true); assert.ok(!JSON.stringify(v.j).includes('SECRET')); assert.strictEqual((await P({ q: ' ' }, admin)).s, 400); AI.models = ['no']; assert.strictEqual((await P({ q: 'a' }, admin)).s, 503); AI.max = 1; assert.strictEqual((await P({ q: 'a' }, admin)).s, 429); Object.assign(AI, was); sv.close();
  });
  await t('히든맵 셋: 들어가는 법, 숨은 것 찾기, 하루 한 번 보물', () => {
    const Z = require('./gocore.js'); let ri = 0, T = Math.floor((Date.now() + 324e5) / 864e5) * 864e5 + 108e5; /* 늘 한국 낮 12시부터: 밤에 돌려도 자정을 안 넘게 */ const w = { mascot: 'bulbul', coins: 0 }, c = Z.create({ wallet: () => w, save() {}, now: () => T, rid: () => 'h' + ++ri, bad: (m, s) => Object.assign(new Error(m), { s }), main() {} }), go = (x, z, y) => c.call('a', 'sync', { x, z, y: y || 0 }), H = Z.HID, hid = (k, a, n) => c.call('a', 'hid', { k, a, n });
    for (const k in H) { const h = H[k]; for (const p of [h.start, h.chest, ...h.it]) { const x = h.x + p[0], z = h.z + p[1]; assert.ok(Z.hidOf(x, z) === k && Z.hidOk(x, z) && Z.hidFloor(x, z) > 1, k + p); } assert.strictEqual(Z.zoneAt(h.x, h.z), k); go(0, 0); assert.throws(() => hid(k, 'in'), /가까이/); assert.throws(() => c.call('a', 'look', { x: h.x, z: h.z }), /아직/); }
    assert.strictEqual(Z.zoneAt(Z.SX, 0), 'secret'); assert.ok(Z.SIG.every((s) => Z.zoneAt(s.x, s.z) === 'elec') && Z.zoneAt(H.flip.gate.x, H.flip.gate.z) === 'elec' && Z.seaAt(H.deep.gate.x, H.deep.gate.z)); assert.throws(() => hid('toString', 'in'), /없는/);
    go(H.sky.gate.x, H.sky.gate.z, 10); assert.throws(() => hid('sky', 'in'), /높이/); go(H.flip.gate.x, H.flip.gate.z); assert.throws(() => hid('flip', 'in'), /닫혀/);
    const press = (b) => { const i = Z.SIG.findIndex((s) => s.b === b), s = Z.SIG[i]; go(s.x, s.z); return hid('flip', 'sig', i); }; assert.ok(press(1).ok); assert.ok(!press(3).ok); assert.deepStrictEqual([1, 2, 3, 4].map((b) => press(b).open), [0, 0, 0, 1]);
    for (const k in H) {
      const h = H[k], to = (p) => go(h.x + p[0], h.z + p[1], 60); go(h.gate.x, h.gate.z, 70); const c0 = w.coins, r = hid(k, 'in'); assert.ok(r.first && r.orb.r === 3 && w.coins === c0 + 50); go(h.gate.x, h.gate.z, 70); assert.strictEqual(hid(k, 'in').first, false);
      to(h.chest); assert.throws(() => hid(k, 'chest'), /아직/); if (k === 'flip') { to(h.it[2]); assert.throws(() => hid(k, 'get', 2), /5번/); }
      h.it.forEach((p, n) => { to(p); const j = hid(k, 'get', n); assert.strictEqual(k === 'sky' && n < 4 ? j.ring : j.got.length, n + 1); if (k !== 'sky' || n === 4) assert.throws(() => hid(k, 'get', n), /이미/); }); to(h.chest); const j = hid(k, 'chest'); assert.ok(j.coins === 20 && j.orb.r >= 2); assert.throws(() => hid(k, 'chest'), /내일/);
      if (k === 'sky') { T += 86400000; to(h.it[0]); hid(k, 'get', 0); T += 200000; to(h.it[1]); assert.strictEqual(hid(k, 'get', 1).ring, 1); T -= 86600000; c.call('a', 'me', {}); }
      let seen = 0; for (let i = 0; i < 40; i++) { T += 8000; to(h.start); for (const s of c.call('a', 'look', { x: h.x + h.start[0], z: h.z + h.start[1] }).list) { seen++; assert.ok(Z.hidOk(s.x, s.z) && Z.SP[s.s].rar >= 2 && Z.SP[s.s].rar < 4 && !Z.SECRET.includes(s.s), s.s); } } assert.ok(seen > 20, k + seen);
    }
    assert.deepStrictEqual(c.call('a', 'me', {}).me.hid.ch.sort(), ['deep', 'flip', 'sky']); T += 86400000; assert.deepStrictEqual([c.call('a', 'me', {}).me.hid.ch.length, c.call('a', 'me', {}).me.hid.got.sky, c.call('a', 'me', {}).me.hid.open], [0, undefined, 1]);
  });
  await t('업무방: 게임 투표, 버그 신고함, 자료 창고, 이달의 직원', async () => {
    const S = require('./server.js'), G = S.C.team, mk = async (id) => (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token, P = (x, b, k) => call('POST', '/api/team/' + x, b, k), a = await mk('gv_a'), c = await mk('gv_b'), PNG = 'data:image/png;base64,iVBORw0KGgo='; assert.strictEqual((await P('game-add', { name: 'x', text: 'y' }, a)).s, 403); for (const id of ['gv_a', 'gv_b']) await P('member-add', { id }, admin);
    assert.strictEqual((await P('game-add', { name: '구름', text: '' }, a)).s, 400); assert.strictEqual((await P('game-add', { name: '구름', text: '점프', pic: 'data:text/html;base64,AA==' }, a)).s, 400); let j = (await P('game-add', { name: '구름', text: '점프', pic: PNG }, a)).j; const g1 = j.games[0].games[0].id; assert.strictEqual(j.games[0].games[0].pic, true); assert.strictEqual((await P('pics', { ids: [g1, 'zz', '__proto__'] }, c)).j.pics[g1], PNG); assert.strictEqual((await P('game-add', { name: '구름', text: 'a' }, c)).s, 409);
    j = (await P('game-add', { name: '바다', text: '수영' }, c)).j; const g2 = j.games[0].games[1].id; assert.strictEqual((await P('game-del', { id: g2 }, a)).s, 403); assert.strictEqual((await P('game-next', {}, a)).s, 403); assert.strictEqual((await P('game-next', {}, admin)).s, 409);
    assert.strictEqual((await P('game-vote', { id: g1 }, a)).s, 403); await P('game-vote', { id: g2 }, a); j = (await P('game-vote', { id: g1 }, c)).j; assert.deepStrictEqual(j.games[0].games.map((q) => q.v), [1, 1]); assert.strictEqual(j.games[0].my, g1); assert.strictEqual((await P('game-next', { pick: 'zz' }, admin)).s, 409); assert.strictEqual((await P('maker-vote', { who: 'gv_a' }, a)).s, 409);
    j = (await P('game-next', { pick: g2 }, admin)).j; assert.deepStrictEqual([j.games[0].st, j.games[0].win], [1, g2]); assert.strictEqual((await P('game-add', { name: 'z', text: 'z' }, a)).s, 409); assert.strictEqual((await P('game-del', { id: g2 }, c)).s, 409); assert.strictEqual((await P('maker-vote', { who: 'nobody' }, a)).s, 400); assert.strictEqual((await P('maker-vote', { who: 'gv_a' }, a)).s, 403); await P('maker-vote', { who: 'gv_a' }, c);
    j = (await P('game-next', {}, admin)).j; const T = j.tasks.find((q) => q.text === '「바다」 만들기'), pj = j.projs.find((q) => q.name === '바다'); assert.deepStrictEqual([j.games[0].st, j.games[0].maker, T.who, T.proj, pj.link], [2, 'gv_a', 'gv_a', pj.id, '']); assert.strictEqual(j.log[0].to, 'gv_a');
    assert.strictEqual((await P('bug-add', { text: '안 열려요' }, a)).s, 400); j = (await P('bug-add', { game: 'GO', text: '안 열려요', how: '눌렀어요', pri: 2, pic: PNG }, a)).j; const b1 = j.bugs[0].id; assert.ok(j.bugs[0].pic && j.bugs[0].st === 0); j = (await P('bug-st', { id: b1, st: 1 }, c)).j; assert.strictEqual(j.bugs[0].who, 'gv_b'); j = (await P('bug-st', { id: b1, st: 2 }, c)).j; assert.deepStrictEqual([j.bugs[0].doneBy, j.log[0].to], ['gv_b', 'gv_a']); assert.strictEqual((await P('bug-st', { id: b1, st: 7 }, c)).s, 400); assert.strictEqual((await P('bug-del', { id: b1 }, c)).s, 403);
    assert.strictEqual((await P('asset-add', { name: '로고', cat: 0 }, a)).s, 400); j = (await P('asset-add', { name: '로고', cat: 0, pic: PNG }, a)).j; const s1 = j.assets[0].id; assert.strictEqual((await P('asset-del', { id: s1 }, c)).s, 403); j = (await P('asset-del', { id: s1 }, a)).j; assert.ok(!j.assets.length && !G['y_' + s1]);
    const m = new Date(Date.now() + 324e5).toISOString().slice(0, 7); assert.strictEqual((await P('best-pick', { m, who: 'gv_b' }, a)).s, 403); assert.strictEqual((await P('best-pick', { m: '2020-01', who: 'gv_b' }, admin)).s, 400); j = (await P('best-pick', { m, who: 'gv_b', msg: '최고' }, admin)).j; assert.deepStrictEqual([j.best[0].who, j.best[0].msg], ['gv_b', '최고']);
    await P('round-del', { id: j.games[0].id }, admin); await P('bug-del', { id: b1 }, admin); await P('task-del', { id: T.id }, admin); await P('proj-del', { id: pj.id }, admin); for (const id of ['gv_a', 'gv_b']) await P('member-del', { id }, admin); assert.ok(!Object.keys(G).some((k) => /^[gbay]_/.test(k))); delete G['o_' + m];
  });
  await t('누구나 쓰는 게임 투표와 버그 신고함, 비밀 디자인', async () => {
    const S = require('./server.js'), G = S.C.team, mk = async (id) => (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token, P = (x, b, k) => call('POST', '/api/team/' + x, b, k), Q = (x, b, k) => call('POST', '/api/open/' + x, b, k), V = async (k) => (await call('GET', '/api/open', undefined, k)).j, PNG = 'data:image/png;base64,iVBORw0KGgo=', a = await mk('op_a'), c = await mk('op_b'), d = await mk('op_c'), z = await mk('op_z'); for (const id of ['op_a', 'op_b', 'op_c']) await P('member-add', { id }, admin);
    assert.strictEqual((await call('GET', '/api/open')).s, 401); assert.strictEqual((await call('GET', '/api/team', undefined, z)).s, 403); let j = (await P('game-add', { name: '구름', text: '점프', pic: PNG }, a)).j; const g1 = j.games[0].games[0].id; j = await V(z); assert.ok(j.out && j.members.length === 1 && !j.log.length); assert.strictEqual(j.games[0].games[0].by, ''); assert.ok(!JSON.stringify(j).includes('op_a"') || j.games[0].games[0].n === 'op_a'); assert.strictEqual((await Q('pics', { ids: [g1] }, z)).j.pics[g1], PNG);
    j = (await Q('game-vote', { id: g1 }, z)).j; assert.deepStrictEqual([j.games[0].games[0].v, j.games[0].my, j.out], [1, g1, true]); j = (await Q('game-add', { name: '바다', text: '수영', pic: PNG }, z)).j; const g2 = j.games[0].games[1]; assert.deepStrictEqual([g2.by, g2.pic], ['op_z', false]); assert.strictEqual((await Q('game-add', { name: '산', text: 'a' }, z)).s, 409); assert.strictEqual((await Q('game-del', { id: g1 }, z)).s, 403);
    for (const x of ['maker-vote', 'game-next', 'bug-st', 'asset-add', 'chat', 'member-add', 'ask', 'round-del', 'task-add']) assert.strictEqual((await Q(x, { id: g1, who: 'op_a', text: 'x' }, z)).s, 403, x);
    j = (await Q('bug-add', { game: 'GO', text: '비밀 버그', pic: PNG }, z)).j; const b1 = j.bugs[0].id; assert.strictEqual(j.bugs.length, 1); j = (await P('bug-add', { game: 'GO', text: '팀 버그', pic: PNG }, a)).j; const b2 = j.bugs.find((q) => q.text === '팀 버그').id; assert.strictEqual(j.bugs.length, 2); assert.strictEqual((await V(z)).bugs.length, 1); j = (await Q('pics', { ids: [b1, b2] }, z)).j.pics; assert.deepStrictEqual(Object.keys(j), [b1]); assert.strictEqual((await Q('bug-del', { id: b2 }, z)).s, 403); for (let i = 0; i < 4; i++) assert.strictEqual((await Q('bug-add', { game: 'GO', text: 'b' + i }, z)).s, 200); assert.strictEqual((await Q('bug-add', { game: 'GO', text: 'b' }, z)).s, 409);
    const at = new Date(Date.now() + 324e5 + 864e5).toISOString().slice(0, 16), logs = (await V(admin)).log.length; assert.strictEqual((await P('asset-add', { name: 'x', cat: 0, pic: PNG, hide: '1', at: '2020-01-01T00:00' }, a)).s, 400); j = (await P('asset-add', { name: '비밀 로고', cat: 0, pic: PNG, hide: '1', with: 'op_b', at }, a)).j; const x = j.assets[0]; assert.deepStrictEqual(x.priv.withN, ['op_b']); assert.strictEqual(j.log.length, logs); const see = async (k) => [(await call('GET', '/api/team', undefined, k)).j.assets.length, !!(await P('pics', { ids: [x.id] }, k)).j.pics[x.id]];
    assert.deepStrictEqual(await see(c), [1, true]); assert.deepStrictEqual(await see(admin), [1, true]); assert.deepStrictEqual(await see(d), [0, false]); assert.ok(!(await Q('pics', { ids: [x.id] }, z)).j.pics[x.id]); assert.strictEqual((await P('asset-del', { id: x.id }, d)).s, 404); assert.strictEqual((await P('asset-open', { id: x.id }, d)).s, 404); assert.strictEqual((await P('asset-open', { id: x.id }, c)).s, 403);
    G['a_' + x.id].priv.at = Date.now() - 1; assert.deepStrictEqual(await see(d), [1, true]); G['a_' + x.id].priv.at = 0; assert.deepStrictEqual(await see(d), [0, false]); await P('asset-open', { id: x.id }, a); assert.deepStrictEqual(await see(d), [1, true]);
    await P('asset-del', { id: x.id }, a); for (const q of (await V(admin)).bugs) await P('bug-del', { id: q.id }, admin); for (const id of [g1, g2.id]) await P('game-del', { id }, admin); for (const id of ['op_a', 'op_b', 'op_c']) await P('member-del', { id }, admin); assert.ok(!Object.keys(G).some((k) => /^[gbay]_/.test(k)));
  });
  await t('게임 투표는 1주일마다 저절로 넘어가고, 정한 날짜에 KS STUDIO 로고가 바뀌어요', async () => {
    const S = require('./server.js'), G = S.C.team, mk = async (id) => (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token, P = (x, b, k) => call('POST', '/api/team/' + x, b, k), V = async (k) => (await call('GET', '/api/team', undefined, k)).j, L = async (p) => (await call('GET', '/api/logo' + (p || ''))).j, PNG = 'data:image/png;base64,iVBORw0KGgo=', a = await mk('lg_a'), c = await mk('lg_b'); for (const id of ['lg_a', 'lg_b']) await P('member-add', { id }, admin);
    let j = (await P('game-add', { name: '구름', text: '점프' }, a)).j; const r = j.games[0], x = () => G['g_' + r.id], g1 = r.games[0].id; assert.ok(Math.abs(r.till - Date.now() - 7 * 864e5) < 5000); const g2 = (await P('game-add', { name: '바다', text: '수영' }, c)).j.games[0].games[1].id;
    x().till = Date.now() - 1; j = await V(a); assert.ok(j.games[0].st === 0 && j.games[0].till > Date.now() + 6 * 864e5); await P('game-vote', { id: g2 }, a); await P('game-vote', { id: g1 }, c); assert.strictEqual((await V(a)).games[0].st, 0); x().till = Date.now() - 1; assert.strictEqual((await V(a)).games[0].st, 0); await P('game-vote', { id: g1 }, admin); await Promise.all([V(a), V(c), V(a)]); j = await V(a); assert.deepStrictEqual([j.games[0].st, j.games[0].win], [1, g1]); assert.ok(j.games[0].till > Date.now() + 6 * 864e5);
    await P('maker-vote', { who: 'lg_b' }, a); assert.strictEqual((await V(a)).games[0].st, 1); x().till = Date.now() - 1; await Promise.all([V(a), V(c), V(a)]); j = await V(a); assert.deepStrictEqual([j.games[0].st, j.games[0].maker, j.tasks.filter((q) => q.text === '「구름」 만들기').length], [2, 'lg_b', 1]); await P('task-del', { id: j.tasks.find((q) => q.text === '「구름」 만들기').id }, admin); await P('proj-del', { id: j.projs.find((q) => q.name === '구름').id }, admin); await P('round-del', { id: r.id }, admin);
    const at = new Date(Date.now() + 324e5 + 864e5).toISOString().slice(0, 16), A = { name: '새 로고', cat: 0, pic: PNG, hide: '1', at, logo: '1', logoPic: PNG }; assert.strictEqual((await L()).v, ''); assert.strictEqual((await P('asset-add', A, a)).s, 403); assert.strictEqual((await P('asset-add', Object.assign({}, A, { at: '' }), admin)).s, 400); assert.strictEqual((await P('asset-add', Object.assign({}, A, { logoPic: 'x' }), admin)).s, 400); j = (await P('asset-add', A, admin)).j; const id = j.assets[0].id, y = G['a_' + id]; assert.ok(j.assets[0].logo.at === j.assets[0].priv.at && !j.assets[0].logo.pic); assert.strictEqual((await V(a)).assets.length, 0); assert.deepStrictEqual(await L(), { ok: true, v: '' });
    y.logo.at = Date.now() - 5; const n = await L(); assert.ok(n.v.startsWith(id) && !n.pic); assert.strictEqual((await L('/pic')).pic, PNG); assert.strictEqual((await V(a)).assets.length, 1); y.logo.end = Date.now() - 1; assert.strictEqual((await L()).v, ''); assert.strictEqual((await P('logo-set', { id, logoPic: PNG }, a)).s, 403); assert.strictEqual((await P('logo-set', { id, at, end: at, logoPic: PNG }, admin)).s, 400); await P('logo-set', { id, logoPic: PNG }, admin); assert.ok((await L()).v); await P('logo-off', { id }, admin); assert.strictEqual((await L()).v, ''); assert.strictEqual((await V(a)).assets.length, 1);
    const k = (await P('asset-add', { name: '디자이너', cat: 0, pic: PNG }, a)).j.assets[0].id; await P('logo-set', { id: k, at, logoPic: PNG }, admin); assert.strictEqual((await P('asset-del', { id: k }, a)).s, 403); for (const q of [id, k]) await P('asset-del', { id: q }, admin); for (const q of ['lg_a', 'lg_b']) await P('member-del', { id: q }, admin); assert.ok(!Object.keys(G).some((q) => /^[gbay]_/.test(q)));
  });
  await t('회장이 맡긴 일은 한 번만, 역할과 할 일과 소식에 같이 들어가요', async () => {
    const m = require('./server.js'), G = m.C.team, K = m.roleKey, mk = async (id) => (await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token, a = await mk('jb_a'); await mk('jb_c'); await call('POST', '/api/team/member-add', { id: 'jb_a' }, admin); await call('POST', '/api/team/member-add', { id: 'jb_c' }, admin); const had = G.l_first; G.l_first = had || { t: 1, wait: [] }; await call('POST', '/api/team/roles', { text: 'jb_a: 그림' + String.fromCharCode(10) + 'jb_c: 노래, 춤' }, admin);
    const J = [['x1', K('jb_a'), '로고 하나', '로고 만들기', '2027-01-04', '메모'], ['x2', K('jb_typo'), '노래 둘', '노래 만들기', '', ''], ['x3', K('jb_none'), '없음', '주인 없는 일', '', '']], R = [[K('jb_typo'), ['노래', '춤']]]; await m.addJobs(J, R); await m.addJobs(J, R); const v = (await call('GET', '/api/team', undefined, a)).j, of = (x) => v.tasks.filter((q) => q.text === x);
    assert.deepStrictEqual([of('로고 만들기').length, of('로고 만들기')[0].who, of('로고 만들기')[0].due, of('노래 만들기')[0].who, of('주인 없는 일')[0].who], [1, 'jb_a', '2027-01-04', 'jb_c', '']); assert.deepStrictEqual(v.members.find((q) => q.id === 'jb_a').role, ['그림', '로고 하나']); assert.ok(v.log.some((q) => q.to === 'jb_a' && q.x === '로고 만들기'));
    for (const x of ['로고 만들기', '노래 만들기', '주인 없는 일']) await call('POST', '/api/team/task-del', { id: of(x)[0].id }, admin); for (const id of ['jb_a', 'jb_c']) await call('POST', '/api/team/member-del', { id }, admin); delete G.l_jobs; if (!had) delete G.l_first;
  });
  await t('신화 선물은 한 사람에게 한 번만, 아직 없는 신화로', async () => {
    const m = require('./server.js'), K = require('./gocore'), tk = (await call('POST', '/api/signup', { id: 'my_a', pw: 'pw1234' })).j.token; assert.ok(tk); const w = m.C.wallets.my_a; w.mascot = 'bulbul'; const n = m.GO.G('my_a').pets.length, J = [['t1', m.roleKey('my_a')], ['t1', m.roleKey('my_none')]]; await m.mythGifts(J); await m.mythGifts(J);
    const g = w.go, my = g.pets.filter((p) => K.SP[p.s].rar === 5); assert.strictEqual(g.pets.length, n + 1); assert.strictEqual(my.length, 1); assert.strictEqual(my[0].lv, K.LV); assert.ok(g.dex[my[0].s] && g.team.includes(my[0].i)); assert.strictEqual(m.GO.G('my_a').pets.length, n + 1);
    const s0 = my[0].s, i0 = my[0].i, K20 = [['t1', m.roleKey('my_a'), 20]]; await m.mythGifts(K20); assert.deepStrictEqual([my[0].s, my[0].i, my[0].lv, my[0].xp, g.pets.length], [s0, i0, 20, 0, n + 1]); my[0].lv = 50; await m.mythGifts(K20); assert.strictEqual(my[0].lv, 50, '나중에 키운 레벨은 안 건드려요'); const nw = m.GO.giftMyth('my_a', 'r0', 20); assert.strictEqual(nw.lv, 20); assert.strictEqual(m.GO.giftMyth('my_a', 'r0', 20), null);
    for (let i = 1; i < 29; i++) m.GO.giftMyth('my_a', 'r' + i); assert.strictEqual(new Set(g.pets.filter((p) => K.SP[p.s].rar === 5).map((p) => p.s)).size, 30);
  });
  await t('준 신화 바꾸기: 하늘을 나는 전기 신화로 한 번만, 레벨과 자리는 그대로', async () => {
    const m = require('./server.js'), K = require('./gocore'), F = ['noesinryong', 'cheonduma', 'cheorikjo', 'noeunkyeong']; F.forEach((s) => assert.deepStrictEqual([K.SP[s].type, K.SP[s].rar, K.SP[s].ride], ['elec', 5, 'f']));
    const mk = async (id) => { assert.ok((await call('POST', '/api/signup', { id, pw: 'pw1234' })).j.token); m.C.wallets[id].mascot = 'bulbul'; return m.GO.G(id); }, R = (id, no) => [[no, m.roleKey(id), F, 20]];
    const g = await mk('sw_a'); m.GO.giftMyth('sw_a', 'z1', 20); const q = g.pets.find((p) => K.SP[p.s].rar === 5); delete g.dex[q.s]; q.s = 'daejiung'; q.lv = 23; g.dex.daejiung = [1, 23, 0]; g.pets.push(Object.assign({}, q, { i: 'raid', s: 'haeilsang', lv: 50 })); const n = g.pets.length, i = q.i, tm = g.team.slice();
    await m.mythSwaps(R('sw_a', 'w1')); assert.ok(F.includes(q.s)); assert.deepStrictEqual([q.i, q.lv, g.pets.length, g.team, g.dex.daejiung, g.pets.find((p) => p.i === 'raid').s], [i, 23, n, tm, undefined, 'haeilsang']); assert.ok(g.dex[q.s] && K.rideOf(q) === 'f');
    const s = q.s; q.s = 'daejiung'; await m.mythSwaps(R('sw_a', 'w1')); assert.strictEqual(q.s, 'daejiung', '두 번은 안 바꿔요'); q.s = s;
    const h = await mk('sw_b'), c = h.pets.length; await m.mythSwaps(R('sw_b', 'w1')); const p = h.pets[h.pets.length - 1]; assert.deepStrictEqual([h.pets.length, F.includes(p.s), p.lv], [c + 1, true, 20]);
  });
  await t('첫 화면 문: 팀원인지 아닌지 알려 줘요', async () => {
    const k = (await call('POST', '/api/signup', { id: 'gate_a', pw: 'pw1234' })).j.token, T = async (x) => (await call('GET', '/api/data', null, x)).j.data.me.team; assert.deepStrictEqual([await T(), await T(k), await T(admin)], [false, false, true]);
    await call('POST', '/api/team/member-add', { id: 'gate_a' }, admin); assert.strictEqual(await T(k), true); await call('POST', '/api/team/member-del', { id: 'gate_a' }, admin); assert.strictEqual(await T(k), false);
  });
  await t('내보내기/불러오기, 변경 없으면 same 응답', async () => {
    const ex = await call('GET', '/api/admin/export', null, admin); assert.ok(ex.j.docs.length > 3);
    assert.strictEqual((await call('POST', '/api/admin/import', { docs: ex.j.docs }, admin)).j.count, ex.j.docs.length);
    const d = await call('GET', '/api/data', null, admin); assert.strictEqual((await call('GET', '/api/data?v=' + encodeURIComponent(d.j.v), null, admin)).j.same, true);
  });
  console.log('\n' + pass + '개 통과'); server.close(); process.exit(0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
