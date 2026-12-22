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
  await t('별빛 탐험: 야생 목록이 화면과 같고, 잡은 친구만 메인으로, 호감도는 친구마다 따로', async () => {
    const { KSWILD } = require('../go/wild.js');
    const gg = (await call('POST', '/api/signup', { id: 'gogo', pw: 'pw1234' })).j.token;
    assert.strictEqual((await call('POST', '/api/go/look', {})).s, 401);
    assert.strictEqual((await call('POST', '/api/go/look', {}, gg)).s, 400); // 대표 친구를 먼저 골라야 해요
    for (const m of KSWILD.list) assert.strictEqual((await call('POST', '/api/mascot', { id: m.id }, gg)).s, 400, m.id); // 야생은 처음에 못 골라요
    await call('POST', '/api/mascot', { id: 'doldol' }, gg);
    await call('POST', '/api/mascot-feed', { food: 'cake' }, gg);
    const wal = async () => (await call('GET', '/api/data', null, gg)).j.data.wallets[0];
    const bond0 = (await wal()).bond; assert.strictEqual(bond0, 22);
    const lk = await call('POST', '/api/go/look', { zone: 'fire' }, gg); assert.strictEqual(lk.s, 200); assert.strictEqual(lk.j.list.length, 4); assert.strictEqual(lk.j.bag.orb, 25);
    assert.ok(lk.j.list.every((x) => KSWILD.by[x.mid] && x.lv >= 1 && x.lv <= 10));
    const s = lk.j.list[0], me0 = (await call('GET', '/api/go/me', null, gg)).j.me; assert.strictEqual(me0.starter, 'doldol'); assert.ok(!JSON.stringify(me0).includes('hash')); assert.strictEqual((await call('GET', '/api/go/me')).s, 401);
    assert.strictEqual((await call('POST', '/api/go/main', { id: s.mid }, gg)).s, 403);
    assert.strictEqual((await call('POST', '/api/go/main', { id: 'hexa' }, gg)).s, 403); // 고르지 않은 대표 친구도 안 돼요
    assert.strictEqual((await call('POST', '/api/go/main', { id: 'constructor' }, gg)).s, 400);
    const miss = await call('POST', '/api/go/throw', { id: s.id, ball: 'orb', q: 0 }, gg); assert.strictEqual(miss.j.hit, false); assert.strictEqual(miss.j.bag.orb, 24);
    assert.strictEqual((await call('POST', '/api/go/throw', { id: s.id, ball: 'rainbow', q: 3 }, gg)).s, 400); // 없는 구슬
    const c = await call('POST', '/api/go/throw', { id: s.id, ball: 'great', q: 3 }, gg); assert.ok(c.j.caught && c.j.first); assert.ok(c.j.coins >= 5);
    assert.strictEqual((await call('POST', '/api/go/throw', { id: s.id, q: 3 }, gg)).s, 404); // 두 번 잡을 수 없어요
    assert.strictEqual((await call('POST', '/api/go/main', { id: s.mid }, gg)).j.lv, s.lv);
    assert.strictEqual((await call('POST', '/api/battle/start', { level: 'easy' }, gg)).j.me.mid, s.mid);
    assert.strictEqual((await call('POST', '/api/mascot', { id: 'hexa' }, gg)).s, 409);
    assert.strictEqual((await call('POST', '/api/go/main', { id: 'doldol' }, gg)).s, 200); assert.strictEqual((await wal()).bond, bond0); // 돌아와도 호감도 그대로
    const st = await call('POST', '/api/go/stop', { n: 3 }, gg); assert.ok(st.j.got.orb >= 4); assert.strictEqual((await call('POST', '/api/go/stop', { n: 3 }, gg)).s, 409);
    assert.strictEqual((await call('POST', '/api/go/stop', { n: 99 }, gg)).s, 404);
    // 화면(go/wild.js)과 서버의 목록·속성·희귀도가 같은지
    const src = require('fs').readFileSync(__dirname + '/server.js', 'utf8'); for (const m of KSWILD.list) assert.ok(new RegExp('\\n  ' + m.type + ": '[^']*\\b" + m.id + ':' + m.rar + '\\b').test(src), m.id);
  });
  await t('별빛 탐험 이야기: 순서대로만, 임무·수호자·보상 한 번씩, 끝까지 깰 수 있음', async () => {
    const vm = require('vm'), win = {}; vm.runInNewContext(require('fs').readFileSync(__dirname + '/../go/story.js', 'utf8'), { window: win }); const CH = win.KSSTORY.CH;
    const tk = (await call('POST', '/api/signup', { id: 'story', pw: 'pw1234' })).j.token; await call('POST', '/api/mascot', { id: 'hexa' }, tk);
    const st = (act, ch, zone) => call('POST', '/api/go/story', { act, ch, zone }, tk);
    assert.strictEqual((await st('claim', 0)).s, 409); assert.strictEqual((await st('start', 3)).s, 409);
    for (let ch = 0; ch < CH.length; ch++) {
      let me = (await st('start', ch)).j.me; assert.strictEqual(me.story.ch, ch); assert.strictEqual(me.story.total, CH.length); assert.ok(me.story.m.every((x) => x[2] === 0));
      assert.strictEqual((await st('claim', ch)).s, 409); assert.strictEqual((await st('guard', ch, me.story.zone)).s, 409);
      { const s = C.wallets.story.go.st; me.story.m.forEach(([k, n]) => { s.c[k] = n; }); } me = (await call('GET', '/api/go/me', null, tk)).j.me;
      assert.strictEqual(!!CH[ch].g, me.story.guard); assert.strictEqual(!CH[ch].g, me.story.claim);
      if (CH[ch].g) {
        assert.strictEqual((await st('guard', ch, 'nowhere')).s, 409);
        const g = await st('guard', ch, me.story.zone); assert.strictEqual(g.j.s.mid, CH[ch].g); assert.strictEqual((await st('guard', ch, me.story.zone)).j.s.id, g.j.s.id);
        assert.strictEqual((await st('claim', ch)).s, 409);
        const c = await call('POST', '/api/go/throw', { id: g.j.s.id, ball: 'orb', q: 1 }, tk); assert.ok(c.j.caught && c.j.story); assert.strictEqual(c.j.me.story.claim, true);
      }
      const coins = me.coins, r = await st('claim', ch); assert.strictEqual(r.s, 200); assert.ok(r.j.coins > 0); assert.ok(r.j.me.coins >= coins + r.j.coins); assert.strictEqual((await st('claim', ch)).s, 409);
    }
    assert.strictEqual((await call('GET', '/api/go/me', null, tk)).j.me.story.end, true);
    // 실제 행동으로도 임무가 올라가는지
    const t2 = (await call('POST', '/api/signup', { id: 'story2', pw: 'pw1234' })).j.token; await call('POST', '/api/mascot', { id: 'hexa' }, t2); await call('POST', '/api/go/story', { act: 'start', ch: 0 }, t2);
    const l = (await call('POST', '/api/go/look', { zone: 'star' }, t2)).j.list; for (const x of l.slice(0, 3)) await call('POST', '/api/go/throw', { id: x.id, q: 1 }, t2);
    assert.strictEqual((await call('POST', '/api/go/stop', { n: 1 }, t2)).j.me.story.claim, true);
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
