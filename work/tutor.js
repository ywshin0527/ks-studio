/* 처음 들어온 사람에게 보여 주는 설명 영상. 끝까지 봐야 시작할 수 있고, 다시 볼 때는 닫을 수 있어요 */
(function () {
  'use strict';
  var el = null, tm = 0, seen = {}, LEN = 6200;
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var CUR = '<svg class="cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2l14 11-6.5 1L16 21l-3 1.5-3.5-7L5 19z" fill="#14203a" stroke="#fff" stroke-width="1.5"/></svg>';
  function scenes(D) {
    var m = D.members.find(function (x) { return x.id === D.me; }) || { n: D.me, role: [], title: '' }, A = D.tasks.filter(function (t) { return t.who === D.me && t.st < 3; }).slice(0, 3), nm = esc(m.n) + (m.title ? ' <i>' + esc(m.title) + '</i>' : ''), B = D.boss;
    return [
      ['안녕하세요! 저는 도우미 콕이예요. 업무방 쓰는 법을 짧게 보여 줄게요.', '<div class="s0">' + KSH.art + '<h2>KS STUDIO 업무방에<br>온 걸 환영해요</h2></div>'],
      ['들어오면 먼저 일 시작을 눌러요. 그러면 친구들이 내가 일하는 걸 알 수 있어요.', '<div class="card s1"><p class="ty">로고 그리는 중</p><div class="bs"><b class="go">일 시작</b><b>쉬기</b><b>퇴근</b></div><p class="ok">' + nm + ' <em>일하는 중</em></p>' + CUR + '</div>'],
      ['할 일은 왼쪽에서 오른쪽으로 옮겨요. 시작하면 진행 중, 다 하면 완료예요.', '<div class="s2"><section>할 일</section><section>진행 중</section><section>완료</section><b class="mv">새 게임 만들기</b></div>'],
      ['할 일에 날짜가 적혀 있으면 그날까지 끝내요. 일정 달력에서도 볼 수 있어요.', '<div class="card s3">' + Array.from({ length: 21 }, function (_, i) { return '<span' + (i === 16 ? ' class="due"' : '') + '>' + (i + 1) + (i === 16 ? '<b>마감</b>' : '') + '</span>'; }).join('') + '</div>'],
      B ? ['팀원이 오늘 한 일을 보내면 보고에 와요. 보고 나서 답장을 눌러 주세요.', '<div class="card s4"><p><b>새 보고가 왔어요</b></p><p class="ms">로고 만들었습니다!</p><div class="pic">' + KSH.art + '</div><div class="bs"><b>확인했어요</b><b class="go">아주 잘했어요</b></div>' + CUR + '</div>']
        : ['오늘 한 일은 보고에서 회장에게 보내요. 게임은 링크, 그림은 사진을 넣어요.', '<div class="card s4"><p class="ty">로고 만들었습니다!</p><div class="pic">' + KSH.art + '</div><div class="bs"><b class="go">회장에게 보내기</b></div><p class="ok">회장: 아주 잘했어요</p>' + CUR + '</div>'],
      ['팀원끼리 하고 싶은 말은 대화에 적어요. 비밀번호나 집 주소는 적지 않아요.', '<div class="card s5"><p class="l">배경 다 그렸어요</p><p class="r">와, 멋져요!</p><p class="l">이제 소리만 넣으면 돼요</p></div>'],
      [B ? '팀원의 직함과 역할은 팀원 화면에서 회장이 정해요.' : '이게 내 직함과 할 일이에요. 언제든지 홈에서 다시 볼 수 있어요.', '<div class="card s6"><h3>' + nm + '</h3>' + (m.role.length ? '<ul>' + m.role.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + (A.length ? A.map(function (t) { return '<p>' + esc(t.text) + (t.due ? '<em>' + +t.due.slice(5, 7) + '월 ' + +t.due.slice(8) + '일까지</em>' : '') + '</p>'; }).join('') : '<p>지금 맡은 일은 없어요</p>') + '</div>'],
      ['모르는 게 있으면 오른쪽 아래에 있는 저를 눌러 주세요. 그럼 시작해 볼까요?', '<div class="s0 s7">' + KSH.art + '<p class="bu">보고는 어떻게 해?</p></div>']
    ];
  }
  function lock(v) { ['app', 'hp'].forEach(function (i) { var e = document.getElementById(i); if (e) e.inert = v; }); document.documentElement.style.overflow = v ? 'hidden' : ''; }
  function close() { clearInterval(tm); if (el) el.remove(); el = null; lock(false); }
  function play(D, first, done) {
    if (el || !window.KSH) return; var S = scenes(D), i = -1, t = 0, last = 0;
    el = document.createElement('div'); el.id = 'tu'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '업무방 설명 영상');
    el.innerHTML = '<div class="tp">' + S.map(function () { return '<i><b></b></i>'; }).join('') + '</div>' + (first ? '' : '<button type="button" class="tx">닫기</button>') + '<div class="tv"></div><p class="tc" aria-live="polite"></p><button type="button" class="pri tg" hidden>' + (first ? '업무방 시작하기' : '다 봤어요') + '</button>';
    document.body.appendChild(el); lock(true); var bars = el.querySelectorAll('.tp b'), end = el.querySelector('.tg'), x = el.querySelector('.tx'); if (x) { x.onclick = close; x.focus(); }
    end.onclick = function () { close(); if (first) { seen[D.me] = 1; done(); } };
    function show() { i++; t = 0; el.querySelector('.tv').innerHTML = S[i][1]; el.querySelector('.tc').textContent = S[i][0]; if (i) bars[i - 1].style.width = '100%'; }
    show(); last = Date.now();
    tm = setInterval(function () { var n = Date.now(), d = Math.min(n - last, 300); last = n; if (document.hidden || !end.hidden) return; t += d; bars[i].style.width = Math.min(100, t / LEN * 100) + '%'; if (t < LEN) return; if (i < S.length - 1) show(); else { end.hidden = false; end.focus(); } }, 100);
  }
  window.KST = { on: function (D, done) { if (!D.tut && !seen[D.me]) play(D, true, done); }, off: close, play: function (D) { play(D, false); } };
})();
