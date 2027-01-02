/* 위아래로 넘겨 보는 숏폼. 화면에 보이는 영상만 틀어요 */
(function () {
  var F = document.getElementById('feed'), S = document.getElementById('snd'), U = document.getElementById('ud').children, say = document.getElementById('say'), L = window.SHORTS, cur = -1, loud = false, tm;
  F.innerHTML = L.map(function (o, i) {
    return '<section class="v' + (o.v ? '' : ' soon') + '" data-i="' + i + '" aria-label="' + o.t + ' ' + o.s + '"><div class="bg" style="background-image:url(' + o.p + ')"></div><div class="fr">' + (o.v ? '<video playsinline loop muted preload="none" poster="' + o.p + '" data-v="' + o.v + '"></video><div class="pl"><svg viewBox="0 0 24 24"><path d="M5 3l16 9-16 9z"/></svg></div>' : '<img src="' + o.p + '" alt=""><b><span>곧 공개돼요!</span></b>') + '</div><div class="in"><div>' + (o.v ? '<input class="pg" type="range" min="0" max="1000" value="0" aria-label="영상 위치">' : '') + '<h2>' + o.t + ' <em>' + o.s + '</em></h2><p>' + o.d + '</p>' + (o.v ? '<div class="ac"><button type="button" data-a="full">크게 보기</button><button type="button" data-a="share">링크 복사</button></div>' : '') + '</div></div></section>';
  }).join('');
  var E = [].slice.call(F.children), V = E.map(function (e) { return e.querySelector('video'); });
  function toast(t) { say.textContent = t; say.classList.add('on'); clearTimeout(tm); tm = setTimeout(function () { say.classList.remove('on'); }, 1800); }
  function sound(on) { loud = on; V.forEach(function (v) { if (v) v.muted = !on; }); S.textContent = on ? '소리 끄기' : '소리 켜기'; S.setAttribute('aria-pressed', on); }
  function load(i) { var v = V[i]; if (v && !v.src) { v.src = v.dataset.v; v.preload = 'auto'; } }
  function play(v) { var p = v.play(); if (p) p.catch(function () { if (!v.muted && v.paused) { sound(false); v.play().catch(function () {}); } }); }
  function show(i) { if (i === cur) return; cur = i; V.forEach(function (v, k) { if (v && k !== i) { v.pause(); if (v.readyState) v.currentTime = 0; } }); load(i); if (V[i]) play(V[i]); U[0].disabled = i === 0; U[1].disabled = i === L.length - 1; try { history.replaceState(null, '', '#' + L[i].id); } catch (e) {} }
  function go(i) { i = Math.max(0, Math.min(L.length - 1, i)); E[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  var ob = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) show(+x.target.dataset.i); }); }, { root: F, threshold: .6 });
  E.forEach(function (e, i) {
    var v = V[i], r = e.querySelector('.pg'); if (v) {
      v.onplay = function () { e.classList.add('on'); }; v.onpause = function () { e.classList.remove('on'); }; v.onclick = function () { v.paused ? play(v) : v.pause(); };
      v.ontimeupdate = function () { if (v.duration) r.value = v.currentTime / v.duration * 1000; if (v.currentTime > 5) load(i + 1); }; r.oninput = function () { if (v.duration) v.currentTime = r.value / 1000 * v.duration; };
      v.onerror = function () { toast('영상을 불러오지 못했어요. 새로고침해 주세요'); };
    }
    e.onclick = function (q) { var a = q.target.dataset.a; if (a === 'full') full(v); if (a === 'share') share(L[i]); };
  });
  function full(v) { if (v.requestFullscreen) v.requestFullscreen().then(function () { var o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(function () {}); }).catch(function () {}); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); }
  function share(o) { var u = location.href.split('#')[0] + '#' + o.id; if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast('링크를 복사했어요'); }, function () { prompt('링크', u); }); else prompt('링크', u); }
  S.onclick = function () { sound(!loud); if (V[cur] && V[cur].paused) play(V[cur]); };
  [0, 1].forEach(function (k) { U[k].onclick = function () { go(cur + +U[k].dataset.d); }; });
  addEventListener('keydown', function (e) { if (e.target.matches('input')) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); go(cur + (e.key === 'ArrowDown' ? 1 : -1)); } else if (e.key === ' ' && !e.target.matches('button,a')) { e.preventDefault(); if (V[cur]) V[cur].onclick(); } else if (e.key === 'm') sound(!loud); });
  document.addEventListener('visibilitychange', function () { var v = V[cur]; if (!v) return; if (document.hidden) v.pause(); });
  var s = L.findIndex(function (o) { return '#' + o.id === location.hash; }); if (s > 0) E[s].scrollIntoView(); E.forEach(function (e) { ob.observe(e); });
  addEventListener('hashchange', function () { var k = L.findIndex(function (o) { return '#' + o.id === location.hash; }); if (k >= 0 && k !== cur) go(k); });
})();
