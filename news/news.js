/* 신문고: 별빛신문을 읽는 곳. 새 신문은 ISSUES 맨 앞에 한 줄 더하고 news/<호>/ 에 p1.webp…, cover.webp, text.js 를 넣어요 */
(function () {
  'use strict';
  var ISSUES = [{ no: 3, name: '별빛신문 3호', date: '2026년 12월 31일', head: '던지고, 낚고, 도망쳐라! 피싱 시뮬레이터 특집', toc: ['던지고, 낚고, 도망쳐라!', '낚시하는 방법과 물고기 도감', '다섯 섬, 심해 괴물, 시작하는 방법'] },
    { no: 2, name: '별빛신문 2호', date: '2026년 12월 23일', head: '게임이 모이는 별빛 광장, KS STUDIO', toc: ['게임이 모이는 별빛 광장', '공식 게임 열두 개', '광장 둘러보기', 'STARLIGHT GO와 케스몬', '넓어진 지도', '마을 여행', '마을 대장과 빛씨', '별빛 이야기 스무 장', '편의점과 긴급 사건', '다른 사람은 어떻게 보일까', '우리 집, 바다, 아바타', '동굴, 전설, 시작하는 방법'] }];
  var pg = document.getElementById('pg'), zoom = false, sx = 0, sy = 0, multi = false;
  /* 주소: #2/3 은 2호 3면을 신문 그대로, #2/3/t 는 큰 글씨로 */
  function at() { var m = /^#(\d+)\/(\d+)(\/t)?$/.exec(location.hash), a = m && ISSUES.filter(function (q) { return q.no === +m[1]; })[0]; return a ? { a: a, p: Math.max(1, Math.min(a.toc.length, +m[2])), t: !!m[3] } : null; }
  function url(a, p, t) { return '#' + a.no + '/' + p + (t ? '/t' : ''); }
  function text(a, done) { if (window['NEWS_' + a.no]) return done(); var s = document.createElement('script'); s.src = a.no + '/text.js?v=1'; s.onload = function () { done(); }; s.onerror = function () { s.remove(); done(true); }; document.head.appendChild(s); }
  function shelf() {
    document.title = 'KS STUDIO 신문고'; document.body.classList.remove('rd'); var small = innerWidth <= 760;
    pg.innerHTML = ISSUES.map(function (a) {
      var A = '<a class="b' + (small ? '' : ' p') + '" href="' + url(a, 1) + '">신문 그대로 보기</a>', B = '<a class="b' + (small ? ' p' : '') + '" href="' + url(a, 1, 1) + '">큰 글씨로 보기</a>';
      return '<section class="is"><a class="cv" href="' + url(a, 1, small) + '"><img src="' + a.no + '/cover.webp?v=1" width="420" height="594" alt="' + a.name + ' 1면"></a><div><h1>' + a.name + '</h1><p class="dt">' + a.date + ' · 모두 ' + a.toc.length + '면</p><p class="hd">' + a.head + '</p><div class="go">' + (small ? B + A : A + B) + '</div><ol class="toc">' + a.toc.map(function (t, i) { return '<li><a href="' + url(a, i + 1, small) + '"><b>' + (i + 1) + '면</b>' + t + '</a></li>'; }).join('') + '</ol></div></section>';
    }).join('');
  }
  function block(a, q) {
    if (q.h) return '<h' + q.h + '>' + q.t.replace(/<br>/g, ' · ') + '</h' + q.h + '>';
    if (q.tag) return '<p class="tg">' + q.tag + '</p>';
    if (q.pic) return '<figure' + (q.sm ? ' class="sm"' : '') + '><img loading="lazy" src="' + a.no + '/x' + q.pic + '.webp?v=1" width="' + q.w + '" height="' + q.hh + '" alt="' + (q.alt || '').replace(/"/g, '&quot;') + '">' + (q.cap ? '<figcaption>' + q.cap + '</figcaption>' : '') + '</figure>';
    if (q.l) return '<ol>' + q.l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
    var wide = q.tb && q.th && q.tb[0].length > 3; if (q.tb) return '<div class="tw"><table' + (wide ? ' class="wd"' : '') + '>' + q.tb.map(function (r, i) { var c = q.th && !i ? 'th' : 'td'; return '<tr>' + r.map(function (x, k) { return '<' + c + (i && k && wide ? ' data-l="' + q.tb[0][k].replace(/<[^>]*>/g, '') + '"' : '') + '>' + x + '</' + c + '>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    if (q.ans) return '<details><summary>정답 보기</summary>' + q.ans + '</details>';
    return '<p' + (q.d ? ' class="dk"' : '') + '>' + q.p + '</p>';
  }
  function show() {
    var r = at(); if (!r) return shelf(); var a = r.a, n = a.toc.length; zoom = false;
    document.body.classList.add('rd'); document.title = a.name + ' ' + r.p + '면';
    pg.innerHTML = '<div class="bar"><a class="b" href="#" aria-label="신문고로 돌아가기">나가기</a><strong>' + r.p + '면 / ' + n + '면</strong><div class="sg"><button data-m="" aria-pressed="' + !r.t + '">신문</button><button data-m="1" aria-pressed="' + r.t + '">큰 글씨</button></div></div>' + (r.t ? '<article class="ar"><p>불러오는 중이에요</p></article>' : '<div class="sh"><img src="' + a.no + '/p' + r.p + '.webp?v=1" width="1405" height="1988" alt="' + a.name + ' ' + r.p + '면: ' + a.toc[r.p - 1] + '. 글로 읽으려면 큰 글씨를 누르세요"></div>') + '<div class="nx"><button class="b" data-g="-1"' + (r.p < 2 ? ' disabled' : '') + '>이전 면</button>' + (r.t ? '' : '<button class="b" data-z aria-pressed="false">크게</button>') + '<button class="b p" data-g="1"' + (r.p >= n ? ' disabled' : '') + '>다음 면</button></div>';
    scrollTo(0, 0);
    if (r.t) text(a, function (bad) { var x = at(), e = pg.querySelector('.ar'); if (!e || !x || x.p !== r.p || x.a !== a) return; e.innerHTML = bad ? '<p>글을 못 불러왔어요. 인터넷을 확인하고 다시 눌러 주세요.</p>' : window['NEWS_' + a.no][r.p - 1].map(function (q) { return block(a, q); }).join(''); });
    else if (r.p < n) new Image().src = a.no + '/p' + (r.p + 1) + '.webp?v=1';
  }
  /* 면을 넘길 때는 주소만 바꿔서, 뒤로 가기를 누르면 바로 신문고로 나가요 */
  function to(p, t) { var r = at(); if (!r || p < 1 || p > r.a.toc.length) return; history.replaceState(null, '', url(r.a, p, t)); show(); }
  function big(e) { var s = pg.querySelector('.sh'), i = s.firstChild, b = i.getBoundingClientRect(), fx = e ? (e.clientX - b.left) / b.width : .5, fy = e ? (e.clientY - b.top) / b.height : 0; zoom = !zoom; s.classList.toggle('z', zoom); var z = pg.querySelector('[data-z]'); z.textContent = zoom ? '작게' : '크게'; z.setAttribute('aria-pressed', zoom); scrollTo(0, 0); if (zoom) { s.scrollLeft = i.offsetWidth * fx - s.clientWidth / 2; s.scrollTop = i.offsetHeight * fy - s.clientHeight / 2; } }
  pg.addEventListener('click', function (e) {
    var r = at(), b = e.target.closest('button'); if (!r) return;
    if (b && b.dataset.g) { to(r.p + +b.dataset.g, r.t); return; }
    if (b && b.dataset.m !== undefined) { to(r.p, !!b.dataset.m); return; }
    if (b && b.dataset.z !== undefined) return big(); if (e.target.matches('.sh img')) big(e);
  });
  addEventListener('keydown', function (e) { var r = at(); if (!r || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape') location.hash = ''; if (zoom) return; if (e.key === 'ArrowRight') to(r.p + 1, r.t); if (e.key === 'ArrowLeft') to(r.p - 1, r.t); });
  /* 옆으로 밀어서 넘기기 (크게 볼 때, 두 손가락, 표를 밀 때는 안 넘겨요) */
  pg.addEventListener('touchstart', function (e) { multi = e.touches.length > 1 || !!e.target.closest('.tw'); sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  pg.addEventListener('touchend', function (e) { var r = at(), t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; if (!r || zoom || multi || (window.visualViewport && visualViewport.scale > 1.05) || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return; to(r.p + (dx < 0 ? 1 : -1), r.t); }, { passive: true });
  addEventListener('hashchange', show); show();
})();
