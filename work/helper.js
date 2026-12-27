/* 도우미 콕이: 업무방 쓰는 법과 지금 업무방에 있는 내용을 알려 줘요. 물어본 말은 밖으로 보내지 않아요 */
(function () {
  'use strict';
  var D = null, box, log, inp, hi = false, $ = function (h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
  var ART = '<svg viewBox="0 0 120 124" aria-hidden="true"><ellipse class="kk-s" cx="60" cy="117" rx="30" ry="5" fill="#172033" opacity=".13"/><g class="kk"><g class="kk-w"><path d="M97 66q12-3 13-15" fill="none" stroke="#1b46bf" stroke-width="7" stroke-linecap="round"/></g><path d="M23 70q-11 3-12 14" fill="none" stroke="#1b46bf" stroke-width="7" stroke-linecap="round"/><path d="M43 105v7M75 105v7" stroke="#1b46bf" stroke-width="8" stroke-linecap="round"/><path d="M36 20h48a16 16 0 0 1 16 16v44L76 106H36a16 16 0 0 1-16-16V36a16 16 0 0 1 16-16z" fill="#4d7cf6"/><path d="M36 20h48a16 16 0 0 1 16 16v5a16 16 0 0 0-16-16H36a16 16 0 0 0-16 16v-5a16 16 0 0 1 16-16z" fill="#86a7ff"/><path d="M100 80H86a10 10 0 0 0-10 10v16z" fill="#c9d8ff"/><g class="kk-e"><ellipse cx="45" cy="59" rx="6" ry="7.5" fill="#14203a"/><ellipse cx="75" cy="59" rx="6" ry="7.5" fill="#14203a"/><circle cx="47.3" cy="56" r="2.3" fill="#fff"/><circle cx="77.3" cy="56" r="2.3" fill="#fff"/></g><path d="M52 70q8 9 16 0" fill="none" stroke="#14203a" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="34" cy="71" rx="6" ry="4" fill="#ffb3c6"/><ellipse cx="86" cy="71" rx="6" ry="4" fill="#ffb3c6"/><g transform="rotate(14 60 16)"><rect x="42" y="9" width="36" height="17" rx="8.5" fill="#fff"/><rect x="42" y="9" width="36" height="17" rx="8.5" fill="none" stroke="#14203a" stroke-width="3"/><path d="M54 17l4.500 4.500L67 13.5" fill="none" stroke="#2457e6" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g></g></svg>';
  var ST = ['할 일', '진행 중', '검토 중', '완료'], WS = { work: '지금 일하는 중이에요', rest: '지금 쉬는 중이에요', off: '지금은 퇴근했어요' };
  function day(t) { return new Date(t + 324e5).toISOString().slice(0, 10); } function md(d) { return +d.slice(5, 7) + '월 ' + +d.slice(8, 10) + '일'; }
  function me() { return D.members.find(function (m) { return m.id === D.me; }) || { n: D.me, role: [], title: '' }; }
  function nm(m) { return m.n + (m.title ? ' ' + m.title : ''); } function call(m) { return m.title ? m.title + '님' : m.n + '님'; }
  function open_() { return D.tasks.filter(function (t) { return t.st < 3; }); }
  function list(A, f) { return A.slice(0, 6).map(function (x) { return '· ' + f(x); }).join('\n') + (A.length > 6 ? '\n그리고 ' + (A.length - 6) + '개 더 있어요.' : ''); }
  function task(t) { return t.text + (t.whoN ? ' (' + t.whoN + ')' : '') + (t.due ? ', ' + md(t.due) + '까지' : ''); }
  var go = function (h, n) { return [h, n]; };
  /* 답: 글 또는 [글, 화면들] */
  function person(m) { var A = open_().filter(function (t) { return t.who === m.id; }); return [nm(m) + '이에요.\n' + (m.role.length ? '맡은 역할: ' + m.role.join(', ') + '\n' : '아직 정해진 역할은 없어요.\n') + WS[m.w.st] + (m.w.st !== 'off' && m.w.msg ? ' (' + m.w.msg + ')' : '') + '.\n' + (A.length ? '맡은 일 ' + A.length + '개\n' + list(A, function (t) { return t.text; }) : '지금 맡은 일은 없어요.'), [go('team', '팀원 보기')]]; }
  function find(q) { var B = null, n = 0; D.members.forEach(function (m) { [m.n, m.id].forEach(function (k) { k = k.toLowerCase().replace(/\s/g, ''); if (k.length > n && k.length > 1 && q.indexOf(k) >= 0) { B = m; n = k.length; } }); }); return B; }
  var HOW = /어떻게|어떡|방법|하는법|하려면|싶어|어디|할수있|할래/;
  var R = [
    [/^(안녕|하이|반가|ㅎㅇ|hi|hello)/, function () { return '안녕하세요, ' + call(me()) + '! 무엇이 궁금해요?'; }],
    [/고마|감사|땡큐|최고/, function () { return '도움이 됐다니 기뻐요. 또 궁금하면 불러 주세요!'; }],
    [/(너|넌|네)(는|의)?(누구|이름|뭐)|콕이|네이름|도우미/, function () { return '저는 업무방 도우미 콕이예요. 메모지에서 태어났어요. 업무방을 쓰는 방법이랑, 지금 누가 무슨 일을 하는지 알려 줄 수 있어요.'; }],
    [/직함|직급|직책/, function (q) { return HOW.test(q) || /바꾸|바꿔|정하/.test(q) ? ['회장이 팀원 화면에서 정해요. 이름 옆 칸에서 직함을 고르면 바로 바뀌어요.', [go('team', '팀원 열기')]] : [list(D.members.filter(function (m) { return m.title; }), nm) || '아직 정해진 직함이 없어요.', [go('team', '팀원 보기')]]; }],
    [/초대|팀원추가|내보내/, function () { return ['회장이 팀원 화면에서 친구 아이디를 적고 초대를 누르면 돼요. 친구가 먼저 KS STUDIO에 가입해야 해요.', [go('team', '팀원 열기')]]; }],
    [/사진|로고.*(보내|올리)|이미지/, function () { return ['보고 화면에서 오늘 한 일을 적고 사진을 고르면 회장에게 보낼 수 있어요. 큰 사진은 알아서 작게 줄여 줘요.', [go('reports', '보고 열기')]]; }],
    [/보고|오늘.*한일|^한일/, function (q) { var A = D.reports, n = A.filter(function (x) { return day(x.t) === day(D.now); }).length; if (D.boss && HOW.test(q)) return ['팀원이 보고 화면에서 오늘 한 일, 링크, 사진을 적어 보내면 회장에게 와요. 회장은 세 가지 답장 중 하나를 누르면 돼요.', [go('reports', '보고 보기')]]; if (D.boss) return ['오늘 온 보고는 ' + n + '개예요. 아직 답장하지 않은 보고는 ' + A.filter(function (x) { return !x.read; }).length + '개예요.', [go('reports', '보고 보기')]]; return ['보고 화면에서 오늘 한 일을 적고 회장에게 보내기를 누르면 돼요. 링크와 사진도 넣을 수 있어요. 나와 회장만 볼 수 있어요.\n' + (n ? '오늘은 ' + n + '개 보냈어요.' : '오늘은 아직 안 보냈어요.'), [go('reports', '보고하기')]]; }],
    [/급한|급해|마감|언제까지|늦은|밀린/, function () { var t = day(D.now), e = day(D.now + 7 * 864e5), A = open_().filter(function (x) { return x.pri === 2 || (x.due && x.due <= e); }).sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; }); return [A.length ? '급하거나 7일 안에 끝낼 일이에요.\n' + list(A, function (x) { return task(x) + (x.due && x.due < t ? ' (날짜가 지났어요)' : ''); }) : '급한 일이 없어요. 여유 있게 해도 돼요.', [go('tasks', '할 일 보기')]]; }],
    [/(일|할일).*(맡기|나누|추가|만들|주려)|맡(기|겨|길)/, function () { return ['할 일 추가를 누르고 할 일을 적은 다음 맡을 사람을 골라요. 그러면 그 친구 홈에 소식이 떠요.', [go('tasks', '할 일 열기')]]; }],
    [/역할/, function (q) { var m = find(q); if (m) return person(m); if (/바꾸|바꿔|정하|나누/.test(q) || (HOW.test(q) && !/내|나/.test(q))) return ['회장이 팀원 화면에서 정해요. 이름 옆 역할을 누르고 고친 다음 역할 저장을 눌러요.', [go('team', '팀원 열기')]]; if (/내|나는|나의|제/.test(q)) { m = me(); return m.role.length ? call(m) + '의 역할은 ' + m.role.join(', ') + '이에요.' : '아직 정해진 역할이 없어요. 회장에게 물어보세요.'; } return [list(D.members.filter(function (x) { return x.role.length; }), function (x) { return nm(x) + ': ' + x.role.join(', '); }) || '아직 정해진 역할이 없어요.', [go('team', '팀원 보기')]]; }],
    [/나(는|)누구|내가누구/, function () { return person(me()); }],
    [/내.*(할일|일)|나.*(뭐해|뭐하|할일)|뭐해야|뭐하지|할일/, function (q) { var A = open_().filter(function (t) { return t.who === D.me; }), F = open_().filter(function (t) { return !t.who; }); return [A.length ? call(me()) + '이 맡은 일은 ' + A.length + '개예요.\n' + list(A, function (t) { return t.text + ' (' + ST[t.st] + ')' + (t.due ? ', ' + md(t.due) + '까지' : ''); }) : '지금 맡은 일이 없어요.' + (F.length ? ' 아직 맡은 사람이 없는 일이 ' + F.length + '개 있어요.\n' + list(F, function (t) { return t.text; }) : ''), [go('tasks', '할 일 보기')]]; }],
    [/누가.*(일|있)|일하는(사람|친구)|지금누구|접속/, function () { var A = D.members.filter(function (m) { return m.w.st !== 'off'; }); return [A.length ? list(A, function (m) { return nm(m) + ': ' + (m.w.st === 'rest' ? '쉬는 중' : '일하는 중') + (m.w.msg ? ', ' + m.w.msg : ''); }) : '지금은 일 시작을 누른 사람이 없어요.', [go('home', '홈 보기')]]; }],
    [/팀원|몇명|누구누구/, function () { return ['팀원은 모두 ' + D.members.length + '명이에요.\n' + list(D.members, nm), [go('team', '팀원 보기')]]; }],
    [/공지/, function (q) { return HOW.test(q) ? ['공지는 회장과 부회장이 공지 화면에서 올려요.', [go('notes', '공지 열기')]] : [D.notes.length ? '지금 공지예요.\n' + list(D.notes, function (n) { return n.title; }) : '아직 공지가 없어요.', [go('notes', '공지 보기')]]; }],
    [/일정|달력|캘린더/, function () { return ['할 일에 날짜를 적으면 일정 달력에 보여요. 날짜가 있는 남은 일은 ' + open_().filter(function (t) { return t.due; }).length + '개예요.', [go('cal', '일정 열기')]]; }],
    [/프로젝트/, function () { return [D.projs.length ? '지금 프로젝트예요.\n' + list(D.projs, function (p) { var A = D.tasks.filter(function (t) { return t.proj === p.id; }); return p.name + ': ' + (A.length ? '일 ' + A.length + '개 중 ' + A.filter(function (t) { return t.st === 3; }).length + '개 완료' : '아직 일이 없어요'); }) : '아직 프로젝트가 없어요. 회장이나 부회장이 만들 수 있어요.', [go('projs', '프로젝트 열기')]]; }],
    [/문서|기획서|회의록/, function () { return ['문서 화면에서 메모, 회의록, 기획서를 같이 쓸 수 있어요. 지금 ' + D.docs.length + '개가 있어요.', [go('docs', '문서 열기')]]; }],
    [/투표/, function () { return ['투표 화면에서 질문과 고를 것을 적으면 투표가 열려요. 지금 하고 있는 투표는 ' + D.votes.filter(function (v) { return !v.end; }).length + '개예요.', [go('votes', '투표 열기')]]; }],
    [/아이디어/, function () { return ['떠오른 생각은 아이디어 화면에 올려요. 마음에 드는 아이디어는 할 일로 옮길 수 있어요.', [go('ideas', '아이디어 열기')]]; }],
    [/게임.*(올리|올려|올릴|등록)|올(리|려|릴).*게임/, function () { return ['KS STUDIO 첫 화면의 친구들의 게임에서 게임 올리기를 눌러요. 다 올린 다음에는 보고에 게임 링크를 보내 주세요.', [go('reports', '보고하기')]]; }],
    [/링크|자료|주소/, function () { return ['모두 같이 볼 링크는 자료에, 회장에게 보여 줄 링크는 보고에 넣어요. https:// 로 시작해야 해요.', [go('links', '자료 열기'), go('reports', '보고 열기')]]; }],
    [/통계|얼마나|몇개.*(완료|끝)/, function () { return ['지금까지 끝낸 일은 ' + D.tasks.filter(function (t) { return t.st === 3; }).length + '개, 남은 일은 ' + open_().length + '개예요.', [go('stats', '통계 보기')]]; }],
    [/끝(내|냈|났|나)|완료|다했/, function () { return ['할 일을 눌러서 상태를 완료로 바꾸고 저장해요. 컴퓨터에서는 완료 칸으로 끌어다 놓아도 돼요. 그다음 보고에 보내면 회장이 볼 수 있어요.', [go('tasks', '할 일 열기'), go('reports', '보고하기')]]; }],
    [/대화|채팅|수다/, function () { return ['팀원끼리 이야기하는 곳은 대화예요.', [go('chat', '대화 열기')]]; }],
    [/비밀번호|비번/, function () { return '비밀번호는 KS STUDIO에서 쓰는 것과 같아요. 저에게도, 다른 친구에게도 비밀번호는 알려 주지 마세요.'; }],
    [/로그아웃|로그인/, function () { return '로그아웃은 내 이름 옆이나 아래에 있어요. 다른 아이디로 들어가려면 로그아웃한 다음 다시 로그인해요.'; }],
    [/지우|삭제/, function () { return '지우기를 두 번 누르면 지워져요. 지운 것은 되돌릴 수 없으니 조심해 주세요.'; }],
    [/백업/, function () { return '백업은 회장이 KS STUDIO 관리 화면에서 내려받을 수 있어요.'; }],
    [/몇시|며칠|오늘날짜|무슨요일/, function () { var t = new Date(D.now + 324e5); return '한국 시간으로 ' + md(day(D.now)) + ' ' + '일월화수목금토'[t.getUTCDay()] + '요일, ' + t.getUTCHours() + '시 ' + t.getUTCMinutes() + '분이에요.'; }],
    [/뭐(를|)할수|도와|기능|사용법|쓰는법|뭐있/, function () { return '이런 걸 물어볼 수 있어요.\n· 내 할 일이 뭐야?\n· 급한 일 있어?\n· 사장이 누구야?\n· 누가 일하고 있어?\n· 보고는 어떻게 해?\n· 일은 어떻게 맡겨?'; }]
  ];
  function answer(raw) {
    var q = raw.toLowerCase().replace(/[\s?!.,~]/g, ''), m = find(q), t = (D.titles || []).filter(function (x) { return q.indexOf(x) >= 0; }).sort(function (a, b) { return b.length - a.length; })[0];
    if (m && !HOW.test(q) && !/맡(기|겨|길)|초대/.test(q)) return person(m);
    if (t && /누구|누가|누군|몇명|^(회장|부회장|사장|부사장|전무|상무|이사|부장|차장|과장|대리|사원)(님|은|는)?$/.test(q)) { var A = D.members.filter(function (x) { return x.title === t; }); return A.length === 1 ? person(A[0]) : [A.length ? t + '은 ' + A.length + '명이에요.\n' + list(A, function (x) { return x.n + (x.role.length ? ': ' + x.role.join(', ') : ''); }) : '지금 ' + t + '은 없어요.', [go('team', '팀원 보기')]]; }
    for (var i = 0; i < R.length; i++) if (R[i][0].test(q)) return R[i][1](q);
    return ['그건 제가 아직 몰라요. 저는 업무방에 대한 것만 알아요. 팀 대화에 물어보면 친구들이 알려 줄 거예요.', [['ask', '팀 대화에서 물어보기', raw]]];
  }
  function say(t, who, L) { var p = document.createElement('div'); p.className = 'hm ' + who; p.textContent = t; if (L) { var d = document.createElement('div'); d.className = 'hl'; L.forEach(function (l) { var b = document.createElement('button'); b.type = 'button'; b.textContent = l[1]; b.onclick = function () { shut(); location.hash = l[0] === 'ask' ? 'chat' : l[0]; if (l[0] === 'ask') setTimeout(function () { var i = document.querySelector('[data-f=chat] input'); if (i) { i.value = l[2]; i.focus(); } }, 60); }; d.appendChild(b); }); p.appendChild(d); } log.appendChild(p); while (log.children.length > 60) log.firstChild.remove(); log.scrollTop = log.scrollHeight; }
  function ask(t) { t = t.trim(); if (!t || !D) return; say(t, 'u'); var a = answer(t); if (typeof a === 'string') a = [a]; say(a[0], 'k', a[1]); box.classList.remove('hop'); void box.offsetWidth; box.classList.add('hop'); }
  function shut() { box.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); }
  box = $('<div id="hp" hidden><section role="dialog" aria-label="도우미 콕이"><header>' + ART + '<div><b>콕이</b><small>업무방 도우미</small></div><button type="button" class="hx">닫기</button></header><div class="hg" role="log" aria-live="polite"></div><div class="hq"></div><form><input maxlength="100" placeholder="궁금한 것을 적어요" aria-label="콕이에게 물어보기" autocomplete="off"><button class="pri">묻기</button></form></section><button type="button" class="hb" aria-label="도우미 콕이에게 물어보기" aria-expanded="false">' + ART + '</button></div>');
  document.body.appendChild(box); log = box.querySelector('.hg'); inp = box.querySelector('input'); var btn = box.querySelector('.hb');
  ['내 할 일이 뭐야?', '급한 일 있어?', '보고는 어떻게 해?', '누가 일하고 있어?'].forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = function () { ask(t); }; box.querySelector('.hq').appendChild(b); });
  btn.onclick = function () { if (!D) return; var on = box.classList.toggle('on'); btn.setAttribute('aria-expanded', on); if (!on) return; if (!hi) { hi = true; say('안녕하세요, ' + call(me()) + '! 저는 콕이예요. 업무방에서 궁금한 것을 물어보세요.', 'k'); } if (innerWidth > 860) inp.focus(); };
  box.querySelector('.hx').onclick = function () { shut(); btn.focus(); }; box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { shut(); btn.focus(); } });
  box.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); ask(inp.value); inp.value = ''; });
  window.KSH = { on: function (d) { D = d; box.hidden = false; }, off: function () { D = null; box.hidden = true; shut(); log.textContent = ''; hi = false; }, answer: answer };
})();
