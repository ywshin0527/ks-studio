/* KS STUDIO 스타더스트 광산 미니게임이 함께 쓰는 부분: 설명 창, 점수, 오늘 목표, 스타더스트 받기, 소리
   스타더스트는 어제까지의 최고 기록보다 10점 높으면 하루에 한 번 받아요 (서버가 정해요) */
window.KSMini = function (o) {
  const $ = (id) => document.getElementById(id), API = 'https://ksstudio-server.onrender.com', STEP = 10, REWARD = 15, URL_ = API + '/api/mini/' + o.id;
  const STAR = '<i class="ci" role="img" aria-label="스타더스트"></i>', BACK = '<a class="lnk" href="../#mine">← KS STUDIO 스타더스트 광산</a>', KEY = 'ksmini:' + o.id;
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  document.body.insertAdjacentHTML('beforeend',
    '<div class="hud"><div><div class="score" id="score">0</div><div class="sub" id="best"></div><div class="sub" id="goalhud"></div></div><div class="right" id="right"></div></div>' +
    '<div class="pop" id="pop" aria-live="polite"></div>' +
    '<div class="overlay" id="menu"><div class="card"><h1>' + o.title + '</h1><p class="ko">' + o.ko + '</p><ul class="rules">' +
    o.rules.map((r) => '<li style="--d:' + r[0] + '"><span>' + r[1] + '</span></li>').join('') + '</ul><div class="goal" id="goal"></div><button id="start" disabled></button>' + BACK + '</div></div>' +
    '<div class="overlay hide" id="over"><div class="card"><p id="why" style="margin:0"></p><div class="big" id="final">0</div><p id="overmsg"></p><div class="goal" id="result"></div>' +
    '<button id="resend" hidden>기록 다시 보내기</button><button id="again">한 번 더</button>' + BACK + '</div></div><button id="mute"></button>');

  let token = get('ksstudio:token') || '', me = null, ready = false, left = 0, msg = '', unsent = 0, sending = false, local = +get(KEY + ':best') || 0, hit = false, cur = 0, playing = false;
  const best = () => (me ? me.best : local), goal = () => (me && !me.done ? me.goal : 0);
  async function api(method, body) {
    const c = new AbortController(), tm = setTimeout(() => c.abort(), 70000);
    try {
      const q = await fetch(URL_, { method, signal: c.signal, headers: Object.assign({ Authorization: 'Bearer ' + token }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
      const j = await q.json().catch(() => ({}));
      if (!q.ok) { const e = new Error(j.error || '서버가 대답하지 않아요'); e.code = q.status; throw e; }
      return j;
    } finally { clearTimeout(tm); }
  }
  function goalText() {
    if (me) return me.done ? '<strong>오늘 스타더스트는 받았어요!</strong>내 최고 기록 <b>' + me.best + '점</b><br>내일은 <b>' + (me.best + STEP) + '점</b>에 도전해요'
      : '<strong>오늘 목표 ' + me.goal + '점 → ' + STAR + ' ' + REWARD + '개</strong>내 최고 기록보다 <b>' + STEP + '점 높게</b> 받으면<br>하루에 한 번 스타더스트 ' + REWARD + '개를 줘요';
    return '<strong>매일 ' + STAR + ' ' + REWARD + '개</strong>내 최고 기록보다 <b>' + STEP + '점 높게</b> 받으면 하루에 한 번!<br>' + msg;
  }
  function menu() {
    $('goal').innerHTML = goalText(); $('start').disabled = !ready || left > 0;
    $('start').textContent = left > 0 ? '설명을 읽어 주세요 ' + left : ready ? (token && !me ? '연습하기' : '시작!') : '기록 불러오는 중…'; hud();
  }
  function hud() { $('score').textContent = cur; $('best').textContent = '최고 ' + Math.max(best(), cur); $('goalhud').textContent = goal() ? '오늘 목표 ' + goal() : ''; }
  async function load() {
    if (!token) { msg = '<a href="../#home">KS STUDIO에 로그인</a>하고 오면 스타더스트를 받을 수 있어요'; ready = true; return menu(); }
    msg = '서버를 깨우고 있어요. 1분쯤 걸릴 수 있어요'; menu();
    for (let i = 0; i < 3 && !me; i++) {
      try { me = await api('GET'); } catch (e) {
        if (e.code === 401) { token = ''; return load(); }
        ready = true; msg = '지금은 기록을 불러오지 못했어요. 이대로 하면 스타더스트는 못 받아요'; menu();
        await new Promise((f) => setTimeout(f, 4000));
      }
    }
    ready = true; menu();
  }
  async function send(sc) {
    const box = $('result'); $('resend').hidden = true;
    if (!token || !me) { box.innerHTML = goalText(); return; }
    if (sending) { unsent = Math.max(unsent, sc); return; }
    sending = true; sc = Math.max(sc, unsent); unsent = sc; box.innerHTML = '기록을 보내고 있어요…';
    for (let i = 0; ; i++) {
      try {
        const need = goal(), j = await api('POST', { score: sc, ticket: me.ticket }); me = j; if (unsent === sc) unsent = 0;
        box.innerHTML = j.got ? '<strong>목표 달성! ' + STAR + ' +' + (j.got + j.bonus) + '</strong>' + (j.bonus ? '연속 ' + j.streak + '일 보너스 +' + j.bonus + '이 들어 있어요<br>' : '') + '내일은 <b>' + (j.best + STEP) + '점</b>에 도전해요'
          : j.done ? goalText() : '<strong>스타더스트까지 ' + Math.max(1, need - sc) + '점!</strong>오늘 목표는 <b>' + j.goal + '점</b>이에요';
        break;
      } catch (e) {
        if (i < 2 && !e.code) { await new Promise((f) => setTimeout(f, 1500)); continue; }
        if (e.code === 401 || e.code === 400) { unsent = 0; box.textContent = e.code === 401 ? '로그인이 풀렸어요. KS STUDIO에서 다시 로그인해 주세요' : e.message; }
        else { box.innerHTML = '기록을 보내지 못했어요. 인터넷을 확인해 주세요'; $('resend').hidden = false; }
        break;
      }
    }
    sending = false; if (unsent > sc) send(unsent);
  }

  /* ── 소리 ── */
  let ac = null, mute = get('ksmini:mute') === '1';
  const mt = () => { $('mute').textContent = mute ? '소리 켜기' : '소리 끄기'; }; mt();
  $('mute').onclick = () => { mute = !mute; set('ksmini:mute', mute ? '1' : '0'); mt(); $('mute').blur(); };
  function beep(f, d, type, vol, f2, at) {
    if (!ac || mute) return; const t = ac.currentTime + (at || 0), s = ac.createOscillator(), g = ac.createGain();
    s.type = type || 'sine'; s.frequency.setValueAtTime(f, t); if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(g).connect(ac.destination); s.start(t); s.stop(t + d);
  }
  function noise(d, vol, lp) {
    if (!ac || mute) return; const b = ac.createBuffer(1, Math.max(1, ac.sampleRate * d | 0), ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 2;
    const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp || 6000; g.gain.value = vol; s.buffer = b; s.connect(q).connect(g).connect(ac.destination); s.start();
  }

  function popup(t) { const p = $('pop'); p.textContent = t; p.classList.remove('show'); void p.offsetWidth; p.classList.add('show'); }
  function begin() {
    if ($('start').disabled || playing) return;
    try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
    $('menu').classList.add('hide'); $('over').classList.add('hide'); if (document.activeElement) document.activeElement.blur();
    cur = 0; hit = false; playing = true; document.body.classList.add('playing'); hud(); o.start();
  }
  $('start').onclick = $('again').onclick = begin; $('resend').onclick = () => send(unsent);
  addEventListener('keydown', (e) => { if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat && !/BUTTON|^A$/.test(e.target.tagName) && !playing && !$('menu').classList.contains('hide')) { e.preventDefault(); e.stopImmediatePropagation(); begin(); } });
  addEventListener('contextmenu', (e) => { if (e.target.tagName === 'CANVAS') e.preventDefault(); });
  if (!get(KEY + ':read')) { left = 6; const iv = setInterval(() => { left--; if (!left) { clearInterval(iv); set(KEY + ':read', '1'); } menu(); }, 1000); }
  load(); menu();
  return {
    $, beep, noise, popup, goal, best,
    score(n) { cur = n; hud(); const g = goal(); if (g && !hit && n >= g) { hit = true; popup('목표 달성!'); beep(660, 0.5, 'triangle', 0.1, 1980); } },
    over(n, why) {
      const was = best(); playing = false; document.body.classList.remove('playing'); cur = n; $('why').textContent = why; $('final').textContent = n; $('overmsg').textContent = n > was ? '신기록!' : '최고 기록 ' + was + '점';
      if (n > local) { local = n; set(KEY + ':best', n); } $('over').classList.remove('hide'); send(n); hud();
    },
    fail(t) { $('menu').innerHTML = '<div class="card"><h1>' + o.title + '</h1><p>' + t + '</p>' + BACK + '</div>'; $('menu').classList.remove('hide'); $('over').classList.add('hide'); },
  };
};
