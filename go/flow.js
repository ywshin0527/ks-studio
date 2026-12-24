/* 이야기가 저절로 흘러가게 하는 곳.
   지금 할 일은 언제나 딱 하나(명령) · 걸어가면 길에서 사건이 벌어지고 · 임무를 끝내면 바로 다음 장면 · 장을 마치면 부엉 박사가 날아와 물건을 건네요 */
import { T } from './model.js';
import { CLUE } from './way.js';
const K = window.KSGO, Y = window.KSSTORY, V3 = (x, y, z) => new T.Vector3(x, y, z);
const TN = { fire: '🔥 불꽃', water: '💧 물', grass: '🌿 풀', elec: '⚡ 번개', star: '⭐ 별' }, CQ = { cfire: 'fire', cwater: 'water', cgrass: 'grass', celec: 'elec', cstar: 'star' };
const LAMP = '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M30 24Q50-6 70 24" fill="none" stroke="#fde047" stroke-width="5"/><g stroke="#3b2478" stroke-width="4" stroke-linejoin="round"><path d="M28 24H72L80 38H20Z" fill="#7c5cff"/><path d="M24 38H76V86H24Z" fill="#fff3c4"/><path d="M18 86H82L74 100H26Z" fill="#7c5cff"/><path d="M42 38V86M58 38V86" stroke-width="3"/></g><path d="M50 46Q64 62 50 80Q36 62 50 46Z" fill="#fb923c"/><path d="M50 58Q57 67 50 76Q43 67 50 58Z" fill="#fef08a"/></svg>';
export function createFlow(Q, H) {
  const { G, X, api, esc, jo, SD, wait, reduce, label, addPet } = Q, ME = () => Q.ME(), w3 = Q.w3(), F = { owl: null };
  let find = { v: -1, t: 0, n: 0 }, quiet = 0, hold = 0, d0 = 0, key = '', shown = '', box = null, boxT = 0, stick = '', auto = '', running = 0;
  const D = (x, z) => Math.hypot(x - G.x, z - G.z), at = (i) => ({ x: K.NPCS[i].x, z: K.NPCS[i].z, t: K.NPCS[i].n, i }), lead = (k, v) => K.NPCS.findIndex((n) => n[k] === v);
  /* 어디까지 봤는지 (이 기기에 적어요) */
  const read = () => { let o = null; try { o = JSON.parse(localStorage.getItem('ks_go_fl')); } catch (e) { /* 새로 시작 */ } const s = ME().story; if (!o || o.u !== ME().uid || o.ch !== s.ch) o = { u: ME().uid, ch: s.ch, m: s.on ? s.m.map((q) => (q[2] >= q[1] ? 1 : 0)) : [], w: 0, a: 0, g: 0, n: 1 }; return o; };
  const write = (o) => { try { localStorage.setItem('ks_go_fl', JSON.stringify(o)); } catch (e) { /* 저장 못 해도 괜찮아요 */ } };
  const ro = (t) => t + ([0, 8].includes((t.charCodeAt(t.length - 1) - 44032) % 28) ? '로' : '으로');
  /* ── 지금 할 일 하나 ── */
  function task() { const s = ME().story; if (!s || s.end || !s.on) return null; if (s.claim) return { k: 'owl' }; if (s.guard) return { k: 'guard' }; const i = s.m.findIndex((q) => q[2] < q[1]); return i < 0 ? null : { k: s.m[i][0], a: s.m[i][2], n: s.m[i][1], i }; }
  F.task = task;
  const nextLead = () => { const v = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((x) => !ME().bg.includes(x)); return v === undefined ? -1 : lead('lead', v); };
  /* 아직 못 찾은 마을로 가야 할 때: 빛기둥 없이 단서만 보고 직접 찾아요 */
  const goV = (t) => { const s = ME().story, v = t && (t.k === 'badge' ? (nextLead() < 0 ? -1 : K.NPCS[nextLead()].lead) : ['go', 'meet', 'lead', 'gang', 'boss', 'top'].includes(t.k) ? (t.k === 'meet' ? (K.NPCS[s.by].lead !== undefined ? K.NPCS[s.by].lead : -1) : s.v) : -1); return v >= 0 && G.way && !G.way.known(v) ? v : -1; };
  F.hunt = () => goV(task());
  F.tip = () => { if (!G.way || G.room) return ''; const v = G.way.at(); return v < 0 ? '' : '별돌 ' + G.way.n(v) + '/' + K.needS(v) + ' · ' + G.way.tip(v); };
  F.cmd = () => {
    { const t = task(), v = goV(t); if (v >= 0) { const n = K.TOWNS[v].n; if (G.way.open(v)) { if (Math.hypot(K.TOWNS[v].x - G.x, K.TOWNS[v].z - G.z) < 170) return { t: '🎉 길이 열렸다! ' + ro(n) + ' 들어가자!', h: '안에서 누가 기다리고 있을까요?', a: 0, n: 1 }; } else if (G.way.at() === v) return { t: '🧱 길이 막혔다! 숨은 별돌을 찾아라!', h: '가까워지면 뜨거워요. 수풀과 바위 사이를 살펴봐요', a: G.way.n(v), n: K.needS(v) }; return { t: '🔍 ' + n + (n.endsWith('골') || n.endsWith('을') ? '을' : '를') + ' 찾아라!', h: '단서: ' + CLUE[v].slice(0, find.v === v ? find.n + 1 : 1).join(' · '), a: 0, n: 1 }; } }
    const t = task(), s = ME().story; if (!t) return null; const k = t.k, L = '다가가서 배틀하고, 약해지면 ✨ 링크!', c = (a, b) => ({ t: a, h: b, a: t.a, n: t.n });
    if (k === 'owl') return c('🦉 부엉 박사에게 다가가자!', '무언가 줄 것이 있대요');
    if (k === 'guard') return c('✨ 수호자에게 다가가자!', '무슨 일인지 이야기를 들어 줘요');
    if (k === 'meet') return c(K.NPCS[s.by].n + '에게 다가가자!', '노란 빛기둥이 보이는 곳이에요');
    if (k === 'rival') return c('⚔️ 하루와 배틀하자!', '노란 빛기둥에서 하루가 기다려요');
    if (TN[k]) return c(TN[k] + ' 케스몬과 친구가 되자!', L);
    if (CQ[k]) return c('🕳️ ' + Y.CAVE[CQ[k]].n + ' 끝까지 가자!', '방 다섯 개를 지나면 전설을 만나요');
    if (k === 'lead') return c('🏮 ' + K.NPCS[lead('lead', s.v)].n + '에게 도전하자!', '이기면 빛씨를 받아요');
    if (k === 'badge') { const i = nextLead(); return c('🏮 ' + (i < 0 ? '빛씨를 모으자!' : K.NPCS[i].n + '에게 도전하자!'), '여행 등불에 빛씨 열 개를 모아요'); }
    if (k === 'go') return c('🥾 ' + ro(K.TOWNS[s.v].n) + ' 가자!', '큰 케스몬을 타면 훨씬 빨라요 🏇');
    return c(...({ catch: ['야생 케스몬과 친구가 되자!', L], stop: ['⭐ 별똥 정거장에 들르자!', '가까이 가서 ‘별빛 받기’를 눌러요'], nice: ['링크에서 ‘좋아요’를 받자!', '고리가 작아졌을 때 눌러요'], win: ['⚔️ 배틀에서 이기자!', '야생 케스몬이나 훈련사와 겨뤄요'], raid: ['👑 레이드에서 이기자!', '레이드 문에 다가가요'], legend: ['🕳️ 동굴에서 전설을 만나자!', '열린 동굴의 끝까지 가요'], heart: ['🏡 우리 집에서 친구와 놀자!', '아래 ‘우리 집’ 버튼을 눌러요'], feed: ['🍎 친구에게 간식을 주자!', '아래 ‘우리 집’ 버튼을 눌러요'], gang: ['🌑 반짝단을 막자!', '빛을 훔친 범인이 마을에 숨어 있어요'], boss: ['🌑 그믐 단장에게 다가가자!', '그믐골의 별등 아래에 있어요'], top: ['🏆 무대에서 하루와 겨루자!', '별빛 길잡이를 뽑는 마지막 배틀!'] }[k] || ['다음 이야기로 가자!', '']));
  };
  /* 가까운 것 중 하나를 정해 두고, 사라질 때까지 계속 가리켜요 */
  const near = (L) => { const a = L.find((o) => o.id === stick); if (a) return a; let b = null; for (const o of L) if (!b || D(o.x, o.z) < D(b.x, b.z)) b = o; stick = b ? b.id : ''; return b; };
  F.goal = () => {
    const t = task(), s = ME().story; if (!t) return null; const k = t.k, hv = goV(t);
    if (hv >= 0) return G.way.open(hv) && Math.hypot(K.TOWNS[hv].x - G.x, K.TOWNS[hv].z - G.z) < 170 ? { x: K.TOWNS[hv].x, z: K.TOWNS[hv].z, t: K.TOWNS[hv].n } : null;
    if (k === 'owl') return F.owl ? { x: F.owl.x, z: F.owl.z, t: '부엉 박사' } : null;
    if (k === 'guard') return G.gd ? { x: G.gd.x, z: G.gd.z, t: '수호자' } : null;
    if (k === 'meet' || k === 'rival') return at(s.by);
    if (k === 'lead') return at(lead('lead', s.v)); if (k === 'gang') return at(lead('gang', s.v)); if (k === 'boss') return at(27); if (k === 'top') return at(28);
    if (k === 'badge') { const i = nextLead(); return i < 0 ? null : at(i); }
    if (k === 'go') return { x: K.TOWNS[s.v].x, z: K.TOWNS[s.v].z, t: K.TOWNS[s.v].n };
    if (CQ[k]) { const c = K.CAVES[CQ[k]]; return { x: c.x, z: c.z, t: Y.CAVE[CQ[k]].n }; }
    if (k === 'legend') return near(K.TYPES.filter((x, i) => ME().cvo[i] === 2).map((x) => ({ id: x, x: K.CAVES[x].x, z: K.CAVES[x].z, t: Y.CAVE[x].n })));
    if (k === 'stop') return near(K.STOPS.map((p, i) => ({ id: 's' + i, x: p.x, z: p.z, t: '별똥 정거장', i })).filter((p) => p.x < 1500 && !(ME().stops[p.i] > 0) && !(K.townAt(p.x, p.z, 60) >= 0 && G.way && !G.way.known(K.townAt(p.x, p.z, 60)))));
    if (k === 'raid') return near(K.GATES.map((p, i) => ({ id: 'g' + i, x: p.x, z: p.z, t: '레이드 문', i })).filter((p) => p.x < 1500 && p.i !== K.LOBBY && G.gates && G.gates[p.i]));
    if (TN[k] || k === 'catch' || k === 'nice' || k === 'win') { const L = Object.keys(G.ents).map((i) => G.ents[i]).filter((e) => e.o && (!TN[k] || K.SP[e.s.s].type === k)).map((e) => ({ id: 'e' + e.s.i, x: e.x, z: e.z, t: '야생 케스몬' })); if (L.length) return near(L); if (TN[k] && K.zoneAt(G.x, G.z) !== k) { const c = K.CAVES[k]; return { x: c.x * .8, z: c.z * .8, t: TN[k] + ' 케스몬이 사는 곳' }; } }
    return null;
  };
  /* ── 화면 한가운데에 명령을 크게 ── */
  F.pop = () => { const c = F.cmd(); if (!c) return; if (box) box.remove(); clearTimeout(boxT); box = document.createElement('div'); box.className = 'cmdp'; box.setAttribute('role', 'status'); box.innerHTML = '<small>지금 할 일</small><b>' + esc(c.t) + '</b><p>' + esc(c.h) + '</p>'; document.body.appendChild(box); SD.stop(); boxT = setTimeout(() => { if (box) box.remove(); box = null; }, 4200); };
  /* ── 장면 ── */
  const haru = () => { const e = G.npc[6]; if (e && e.o && e.o.root.visible && D(e.x, e.z) < 26) return { s: { p: () => V3(e.x, w3.floor(e.x, e.z), e.z), h: 1.75, ry: () => e.ry }, end() {} }; const o = Q.person({ hair: 1, fit: 2, g: 0, s: 0, c: 0 }, K.ARMS.wave.col), p = spot(2.6, 1), ry = Math.atan2(G.x - p.x, G.z - p.z); o.root.position.set(p.x, p.y, p.z); o.root.rotation.y = ry; w3.S.add(o.root); w3.fx.burst(V3(p.x, p.y + .4, p.z), ['#ffffff', '#fde047'], 14, 2, 2); return { s: { p: () => V3(p.x, p.y, p.z), h: 1.75, ry: () => ry }, end() { w3.S.remove(o.root); } }; };
  async function scene(L, ch, more) { const st = Object.assign({ look: 'm' }, more); let h = null; if (L.some((l) => l[0] === 'h') && !G.mount && G.mode === 'walk') { h = haru(); st.h = h.s; } try { await Q.talk(L, ch, st); } finally { if (h) h.end(); } }
  /* 내 앞쪽에서 설 만한 땅을 찾아요 */
  function spot(r, any) { for (const q of [r, r * .75, r * 1.3]) for (const a of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.1]) { const x = G.x + Math.sin(G.ry + a) * q, z = G.z + Math.cos(G.ry + a) * q, y = w3.floor(x, z); if (w3.clear(x, z, 1) && (any || y > .15) && Math.abs(y - w3.floor(G.x, G.z)) < 3.2) return { x, y, z }; } const x = G.x + Math.sin(G.ry) * r, z = G.z + Math.cos(G.ry) * r; return { x, y: Math.max(.35, w3.floor(x, z)), z }; }
  const cut = (ch) => { const L = Y.CH[ch].outro, i = L.findIndex((l) => l[0] === 'b'); return i < 0 || L.slice(i).some((l) => !'bmh'.includes(l[0]) && !(l[2] && l[2][0] === '@')) ? [L, []] : [L.slice(0, i), L.slice(i)]; };
  F.gone = () => { if (F.owl) { if (F.owl.o) F.owl.o.kill(); F.owl.l.kill(); F.owl = null; } };
  async function owlCome(ch) { // 부엉 박사가 내 앞으로 날아와요
    F.gone(); const p = spot(13), o = await addPet('owl', 0, 0, 1.7), W = F.owl = { x: p.x, y: p.y, z: p.z, ry: 0, o, l: label('🦉 부엉 박사', 'np'), t0: performance.now(), t1: 0 }; W.l.far = 90; W.l.p.set(p.x, p.y + 2.1, p.z); SD.meet();
    const st = { look: 'b', b: { p: () => o.root.position.clone(), h: 1.7, ry: () => o.root.rotation.y } }; F.step(0); await Q.talk([['n', '푸드덕, 푸드덕! 하늘에서 커다란 날갯소리가 들려요.'], ['b', ch ? ['부엉부엉! {u}! 여기일세, 여기!', '해냈구먼, {u}! 하늘에서 다 보고 있었네!', '{u}! 자네를 찾아 한참 날아왔네!'][ch % 3] : '부엉부엉! {u}! 아주 잘해 주었네!'], ['b', '이리 가까이 와 보게. 자네에게 줄 것이 있네!']], ch, st);
  }
  F.step = (t) => { const W = F.owl; if (!W || !W.o) return; const n = performance.now(), k = W.t1 ? Math.min(1, (n - W.t1) / 1500) : 1 - Math.min(1, (n - W.t0) / (reduce ? 1 : 1700)), e = k * k; W.o.root.position.set(W.x + Math.sin(e * 3) * 7 * e, W.y + e * 15, W.z + Math.cos(e * 3) * 7 * e); if (!W.t1) W.ry = Math.atan2(G.x - W.x, G.z - W.z); W.o.root.rotation.y = W.ry; W.o.move(t || n / 1000, 0, k > .02); if (W.t1 && k >= 1) F.gone(); };
  /* 물건을 건네는 장면. 여기서 다음 장까지 끊기지 않고 이어져요 */
  F.give = async (lab) => {
    const s = ME().story, ch = s.ch, c = Y.CH[ch], [, B] = cut(ch), gift = Y.FLOW[ch].gift, W = F.owl; if (!s.claim || G.sb) return; G.sb = 1; if (!lab) H.dismount();
    const sg = lab || { b: { p: () => V3(W.x, W.y, W.z), h: 1.7, ry: () => W.ry } }; sg.look = 'b'; sg.items = { '@lamp': LAMP };
    try {
      const j = await api('story', { act: 'claim', ch }), o = j.orb, m = K.orbMove(o), big = (r) => '<span class="big-orb" style="--c:' + K.RCOL[o.r] + '">' + { fire: '🔥', water: '💧', grass: '🌿', elec: '⚡', star: '⭐', atk: '⚔', def: '⛨', hp: '♥', spd: '➤', xp: '✎' }[o.k] + '</span>', nm = K.RAR[o.r] + ' ' + K.ORBS[o.k];
      sg.items['@orb'] = big(); if (j.arms) sg.items['@arms'] = H.armPic(j.arms).replace('class="ap"', '');
      const L = B.concat([['n', '부엉 박사가 ‘' + nm + '’' + jo(K.ORBS[o.k], '을', '를').slice(K.ORBS[o.k].length) + ' 내밀었어요!', '@orb'], ['b', gift[0]], ['b', gift[1]]]);
      if (m) L.push(['b', (m.t ? '이 보주는 ' + TN[m.t].slice(2).trim() + ' 케스몬에게 달아 주게. ' : '이 보주는 누구에게나 달 수 있네. ') + '그럼 배틀에서 ‘' + m.n + '’' + jo(m.n, '을', '를').slice(m.n.length) + ' 쓸 수 있다네!'], ['n', '🔮 보주 기술 ‘' + m.n + '’\n' + K.orbSay(o) + '\n(배틀에서 빛이 모이면 🔮 단추를 눌러요)', '@orb']);
      if (j.arms) L.push(['n', '부엉 박사가 이번에는 ‘' + K.ARMS[j.arms].n + '’' + jo(K.ARMS[j.arms].n, '을', '를').slice(K.ARMS[j.arms].n.length) + ' 두 손으로 내밀었어요!', '@arms'], ['b', '새 암즈라네! 가방에서 바꿔 찰 수 있지. 링크가 훨씬 잘 될 걸세.']);
      await Q.talk(L, ch, sg); await H.prize(ch, j); await Q.gains(j.ev);
      if (!ME().story.end && !ME().story.on) { const n = ME().story.ch, I = Y.CH[n].intro.slice(); sg.sub = ''; await Q.talk(I, n, Object.assign({}, sg, { h: undefined })); await api('story', { act: 'start', ch: n }); }
    } catch (e) { X.toast('❌ ' + e.message); hold = performance.now() + 6000; }
    if (F.owl && !lab) { F.owl.t1 = performance.now(); SD.meet(); F.owl.l.p.y = -99; } G.sb = 0; quiet = 0; shown = ''; Q.quest();
  };
  F.find = (c) => { if (F.owl && !F.owl.t1) c(D(F.owl.x, F.owl.z), 5, { pr: 20, t: '🦉 부엉 박사와 이야기하기', f: () => F.give() }); };
  const idle = () => !(H.frozen() || G.room || G.busy || G.sb || G.evo || G.r || G.smash || H.pre() || G.x > 1500 || G.fun && G.fun.goal && G.fun.goal());
  /* 0.2초마다: 다음에 벌어질 일을 찾아요 */
  F.tick = async (fast) => {
    const n = performance.now(); if (!ME() || !ME().story || !idle() || running) { quiet = n; return; } if (F.owl && !F.owl.t1 && (D(F.owl.x, F.owl.z) > 90 || !ME().story.claim)) F.gone(); if (n < hold || !fast && n - quiet < 700) return;
    const s = ME().story, ch = s.ch, c = Y.CH[ch], fl = Y.FLOW[ch]; if (s.end) return; const o = read(), me = G.mode === 'walk' || G.mode === 'g'; running = 1;
    const run = async (f) => { G.sb = 1; try { await f(); } catch (e) { console.error(e); X.toast('❌ ' + (e.message || '')); hold = performance.now() + 6000; } G.sb = 0; quiet = performance.now(); };
    try {
      if (!s.on) { await run(async () => { const I = c.intro.slice(); I.pre = 1; await Q.talk(I, ch); await api('story', { act: 'start', ch }); }); shown = ''; Q.quest(); return; }
      /* 임무 하나를 막 끝냈어요 */
      const now = s.m.map((q) => (q[2] >= q[1] ? 1 : 0)), just = now.map((v, i) => (v && !o.m[i] ? i : -1)).filter((i) => i >= 0); if (just.length || o.n) { o.m = now; o.n = 0; write(o); const L = just.length && fl.done[s.m[just[just.length - 1]][0]]; if (L) { await run(() => scene(L, ch)); return; } }
      if (s.claim) { if (F.owl) { if (!F.owl.t1 && D(F.owl.x, F.owl.z) < 3.8 && G.y - w3.floor(G.x, G.z) < 4) { running = 0; await F.give(); } else if (shown !== 'owl') { shown = 'owl'; F.pop(); } return; }
        await run(async () => { const A = cut(ch)[0]; if (!o.a) { o.a = 1; write(o); if (A.length) await Q.talk(A, ch); } await owlCome(ch); }); return; }
      /* 새 명령 */
      const t = task(), hv = goV(t), k = ch + ':' + t.k + (t.k === 'badge' ? t.a : '') + (hv < 0 ? '' : ':' + (G.way.open(hv) ? 'o' : G.way.at() === hv ? 'w' + G.way.n(hv) : 'f'));
      if (hv >= 0) { if (find.v !== hv) find = { v: hv, t: 0, n: 0 }; if (G.way.at() !== hv) find.t += .2; const m = find.t > 130 ? 2 : find.t > 55 ? 1 : 0; if (m !== find.n) { find.n = m; X.toast('💡 새 단서! ' + CLUE[hv][m], 5200); SD.stop(); Q.quest(); } } if (k !== key) { key = k; d0 = 0; auto = ''; } if (shown !== k) { shown = k; F.pop(); Q.quest(); }
      const g = F.goal() || (hv >= 0 ? { x: K.TOWNS[hv].x, z: K.TOWNS[hv].z } : null); if (!g) return; const d = D(g.x, g.z); d0 = Math.max(d0, d);
      /* 길에서 벌어지는 일 */
      if (t.k === 'guard' && c.mid && !o.g && (d < 70 || d < d0 * .55)) { o.g = 1; write(o); await run(() => scene(c.mid, ch)); return; }
      if (fl.way && o.w < fl.way.length && d0 > 80 && ['meet', 'rival', 'go', 'legend', 'lead', 'boss'].concat(Object.keys(CQ)).includes(t.k) && d < d0 * (1 - (o.w + 1) / (fl.way.length + 1)) && d > 12) { const L = fl.way[o.w++]; write(o); await run(() => scene(L, ch)); return; }
      /* 가까이 가면 저절로 말을 걸어요 (한 번 하고 나면 멀어졌다가 다시 올 때) */
      if (auto && d > 11) auto = ''; const r = t.k === 'guard' ? 6.5 : 3.2; if (hv < 0 && !auto && me && !G.mount && d < r) { auto = k; if (t.k === 'guard') H.guard(); else if ((t.k === 'meet' || t.k === 'rival') && G.npc[s.by].o) H.visit(s.by); }
    } finally { running = 0; }
  };
  /* 연구소 안에서 마무리할 때 */
  F.inLab = async (stage) => { const o = read(), ch = ME().story.ch, A = cut(ch)[0]; if (!o.a && A.length) { o.a = 1; write(o); G.sb = 1; await Q.talk(A, ch); G.sb = 0; } await F.give(stage); };
  return F;
}
