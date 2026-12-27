/* 본부 공통: 서버 연결과 작은 도구. 로그인은 KS STUDIO에서 한 것을 그대로 써요 */
(function () {
  var API = 'https://ksstudio-server.onrender.com', $ = function (i) { return document.getElementById(i); }, get = function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, token = get('ksstudio:token'), subs = [];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function toast(t, ms) { var e = $('toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('show'); }, ms || 2600); }
  async function api(m, path, body) { var h = {}, r, j = {}; if (body) h['Content-Type'] = 'application/json'; if (token) h.Authorization = 'Bearer ' + token; try { r = await fetch(API + path, { method: m, headers: h, body: body ? JSON.stringify(body) : undefined }); } catch (e) { throw new Error('서버에 연결하지 못했어요. 잠시 뒤에 다시 해 주세요'); } try { j = await r.json(); } catch (e) {} if (!r.ok || j.ok === false) { var x = new Error(j.error || '요청하지 못했어요 (' + r.status + ')'); x.status = r.status; throw x; } return j; }
  var X = window.KSX = { base: '../', S: { uid: token ? get('ksstudio:session') : '' }, esc: esc, toast: toast, $: $,
    Store: { get: function (p) { return api('GET', p); }, call: async function (p, b) { var j = await api('POST', p, b || {}); if (j.coins !== undefined) X.money(); return j; }, watchAll: function (cb) { subs.push(cb); cb(); } },
    needLogin: function () { if (X.S.uid) return false; toast('KS STUDIO 첫 화면에서 로그인하고 와 주세요!'); return true; },
    mascotOf: function (id) { var R = window.KSREP, W = window.KSWILD; return R.MASC.find(function (m) { return m.id === id; }) || (W && Object.prototype.hasOwnProperty.call(W.by, id) ? W.by[id] : null); },
    mascotSVG: function (m, st) { return m.wild ? window.KSWILD.svg(m, st || 0) : window.KSREP.svg(m, st || 0); },
    money: async function () { if (!X.S.uid) return; try { var j = await api('GET', '/api/data'), w = ((j.data || {}).wallets || []).find(function (w) { return w.id === X.S.uid; }); if (w) { X.wallet = w; $('coin').hidden = false; $('coin').textContent = '✦ ' + w.coins; } } catch (e) {} } };
  X.money();
})();
