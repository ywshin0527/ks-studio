/* 딥 코어: 땅을 파고 내려가 보석을 캐고, 산소가 끝나기 전에 올라와요 (2D) */
(() => {
  const cv = document.getElementById('c'), g = cv.getContext('2d');
  const K = KSMini({ id: 'core', title: 'DEEP CORE', ko: '딥 코어', start,
    rules: [['#5eead4', '<b>조종</b> 폰은 가고 싶은 쪽으로 끌고 있기, 컴퓨터는 방향키나 마우스로 누르고 있기'], ['#ffd15a', '<b>캐기</b> 깊을수록 비싼 보석이 나와요. 땅 위로 올라와야 점수가 돼요'], ['#ff6b6b', '<b>산소</b> 땅속에서 산소가 끝나면 캔 보석을 다 잃어요. 산소 줄의 빨간 선은 돌아갈 때 드는 산소예요'], ['#c4b5fd', '<b>잠수 3번</b> 한 번 다녀올 때마다 드릴카를 업그레이드해요']] });
  K.$('right').innerHTML = '<div class="score" id="cg" style="font-size:24px">0</div><div class="sub" id="dp"></div><div class="sub" id="dv"></div>';
  document.body.insertAdjacentHTML('beforeend', '<div id="o2"><i></i><b></b><span>산소</span></div><div class="overlay hide" id="up"><div class="card"><p class="ko" id="upt"></p><p id="ups"></p><div id="upc"></div></div></div>');
  document.head.insertAdjacentHTML('beforeend', '<style>#o2{position:fixed;left:50%;transform:translateX(-50%);bottom:max(18px,env(safe-area-inset-bottom));width:min(320px,52vw);height:22px;border-radius:99px;background:#0b1020cc;border:2px solid #ffffff55;overflow:hidden;z-index:2;pointer-events:none}#o2 i{position:absolute;inset:0;transform-origin:0 0;background:linear-gradient(90deg,#22d3ee,#5eead4)}#o2.low i{background:#ff5d5d}#o2 b{position:absolute;top:0;bottom:0;width:3px;background:#ff3b3b}#o2 span{position:absolute;inset:0;text-align:center;font:700 12px/18px "Noto Sans KR",sans-serif;color:#fff;text-shadow:0 1px 3px #000}#upc{display:grid;gap:10px}#upc button{display:block;width:100%;text-align:left;padding:10px 18px;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.28)}#upc button:hover{background:rgba(255,255,255,.2)}#upc b{color:#ffd15a;display:block}#upc small{font-weight:400;font-size:14px;color:#d6d3ea}</style>');
  const N = 11, ORE = [['#ffb15a', '#b85a12', 1], ['#e6edf7', '#8494ad', 2], ['#ffd83d', '#b77c00', 4], ['#4ff0a4', '#0c7f58', 7], ['#7ddcff', '#1a69c4', 12], ['#ff8df2', '#8a1fb0', 20]];
  const LAY = [[0, '#8a5a3a', '#6d432a'], [10, '#6f6478', '#544a5e'], [22, '#3f6f8f', '#2c5470'], [36, '#5b3a72', '#43285a'], [52, '#7a2f35', '#571d25'], [72, '#2d2b52', '#1d1b3b']];
  let W, H, ts, rows, p, cam = 0, state = 'menu', bank = 0, cargo = 0, o2 = 1, max = 30, dive = 1, st, parts = [], fly = [], T = 0, shake = 0, flash = 0, wait = 0, tick = 0;
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); ts = Math.max(26, Math.min(W / N, H / 11, 66)); tex(); }
  /* 흙 그림을 층마다 4장씩 미리 그려 둬요 */
  let TEX = []; const rs = (n) => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
  function tex() { const q = Math.ceil(ts) + 1, d = 2; TEX = LAY.map((L, li) => [0, 1, 2, 3].map((v) => { const c = document.createElement('canvas'); c.width = c.height = q * d; const x = c.getContext('2d'); x.scale(d, d); x.fillStyle = L[1]; x.fillRect(0, 0, q, q); for (let i = 0; i < 13; i++) { const n = li * 100 + v * 20 + i; x.globalAlpha = 0.5; x.fillStyle = rs(n) > 0.5 ? L[2] : 'rgba(255,255,255,.16)'; x.beginPath(); x.ellipse(rs(n + 1) * q, rs(n + 2) * q, q * (0.04 + rs(n + 3) * 0.12), q * (0.03 + rs(n + 4) * 0.07), rs(n + 5) * 3, 0, 7); x.fill(); } return c; })); }
  const layer = (y) => { let k = 0; while (k < LAY.length - 1 && y >= LAY[k + 1][0]) k++; return k; };
  function row(y) {
    while (rows.length <= y) {
      const r = rows.length, a = [];
      for (let x = 0; x < N; x++) {
        const k = Math.random(), d = r; let t = { k: 1 };
        if (d === 0) t = { k: 0 };
        else if (d > 2 && k < Math.min(0.17, 0.05 + d * 0.0025)) t = { k: 2 };
        else if (k < 0.33 && k > 0.2) { const top = Math.min(5, d / 11 + Math.random() * 1.3 - 0.5); t = { k: 3, o: Math.max(0, Math.min(5, Math.round(top))) }; }
        else if (d > 6 && k > 0.985) t = { k: 4 };
        else if (d > 16 && k > 0.985 - Math.min(0.06, d * 0.0011)) t = { k: 5 };
        else if (d > 4 && k > 0.915 && k < 0.928) t = { k: 6 };
        a.push(t);
      }
      if (r > 0 && a.every((t) => t.k === 2 || t.k === 5)) a[Math.random() * N | 0] = { k: 1 };
      rows.push(a);
    } return rows[y];
  }
  const at = (x, y) => (x < 0 || x >= N || y < 0 ? { k: 2 } : row(y)[x]);
  function reset() { rows = []; st = { drill: 1, move: 1, light: 1, luck: 0 }; max = 30; o2 = max; bank = cargo = 0; dive = 1; parts = []; fly = []; p = { x: 5, y: 0, fx: 5, fy: 0, tx: 5, ty: 0, t: 0, d: 0, a: Math.PI / 2, dx: 0, dy: 1, dig: false }; wait = 0; cam = 0; }
  function start() { reset(); state = 'play'; K.popup('첫 번째 잠수!'); K.beep(220, 0.4, 'triangle', 0.08, 440); }

  /* ── 조종 ── */
  const keys = {}; let ptr = null;
  addEventListener('keydown', (e) => { keys[e.code] = 1; if (/^Arrow|Space/.test(e.code)) e.preventDefault(); });
  addEventListener('keyup', (e) => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; ptr = null; });
  cv.addEventListener('pointerdown', (e) => { ptr = { id: e.pointerId, m: e.pointerType === 'mouse', ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', (e) => { if (!ptr || e.pointerId !== ptr.id) return; ptr.x = e.clientX; ptr.y = e.clientY; if (!ptr.m) { const dx = ptr.x - ptr.ox, dy = ptr.y - ptr.oy, l = Math.hypot(dx, dy); if (l > 46) { ptr.ox = ptr.x - dx / l * 46; ptr.oy = ptr.y - dy / l * 46; } } });
  const up = (e) => { if (ptr && e.pointerId === ptr.id) ptr = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const X0 = () => (W - N * ts) / 2, sy = (y) => y * ts - cam;
  function dir() {
    const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ky = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (ky) return [0, ky]; if (kx) return [kx, 0]; if (!ptr) return null;
    const dx = ptr.m ? ptr.x - (X0() + (p.x + 0.5) * ts) : ptr.x - ptr.ox, dy = ptr.m ? ptr.y - sy(p.y + 0.5) : ptr.y - ptr.oy; if (Math.max(Math.abs(dx), Math.abs(dy)) < (ptr.m ? ts * 0.55 : 12)) return null;
    return Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
  }
  const mvT = () => 0.17 / st.move, digT = (y) => (0.3 + Math.min(y, 90) * 0.0115) / st.drill;
  const need = () => p.fy * mvT() * 1.2 + 0.4;
  function bits(x, y, c, n) { for (let i = 0; i < n; i++) parts.push({ x: x + 0.5, y: y + 0.5, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.7) * 5, t: 0.3 + Math.random() * 0.4, c, s: 0.05 + Math.random() * 0.09 }); }
  function take(x, y) {
    const t = at(x, y); if (t.k === 0) return; const L = LAY[layer(y)]; bits(x, y, L[1], 7);
    if (t.k === 3) { const o = ORE[t.o], v = o[2]; cargo += v; fly.push({ x, y, t: 1, s: '+' + v, c: o[0] }); bits(x, y, o[0], 9); K.beep(520 + t.o * 130, 0.18, 'triangle', 0.09, 900 + t.o * 200); }
    else if (t.k === 4) { o2 = Math.min(max, o2 + 8); fly.push({ x, y, t: 1, s: '산소 +8', c: '#8ff' }); K.beep(400, 0.35, 'sine', 0.1, 1200); }
    else if (t.k === 5) { o2 -= 5; flash = 0.7; shake = 9; fly.push({ x, y, t: 1, s: '앗 뜨거! -5', c: '#ff9a5a' }); K.noise(0.4, 0.2, 1200); }
    else if (t.k === 6) { row(y)[x] = { k: 0 }; shake = 14; K.noise(0.6, 0.3, 700); K.beep(120, 0.5, 'square', 0.08, 40); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (x + a >= 0 && x + a < N && y + b > 0) { const q = at(x + a, y + b); if (q.k === 3 || q.k === 4) take(x + a, y + b); else { bits(x + a, y + b, '#ffb36b', 6); row(y + b)[x + a] = { k: 0 }; } } return; }
    else K.noise(0.05, 0.05, 900);
    row(y)[x] = { k: 0 };
  }
  const UP = [['drill', '강한 드릴', '땅을 30% 빨리 파요', () => { st.drill *= 1.3; }], ['o2', '큰 산소통', '산소가 9초 늘어요', () => { max += 9; }], ['move', '빠른 엔진', '파 놓은 길을 35% 빨리 달려요', () => { st.move *= 1.35; }], ['light', '밝은 탐지등', '더 멀리까지 보여요', () => { st.light *= 1.5; }], ['luck', '보석 자석', '바로 옆에 있는 보석도 같이 캐요', () => { st.luck = 1; }]];
  let had;
  function endDive(ok) {
    const got = cargo; if (ok) { bank += cargo; K.score(bank); K.beep(523, 0.15, 'triangle', 0.1); K.beep(784, 0.3, 'triangle', 0.1, null, 0.13); } else { K.beep(300, 0.9, 'sawtooth', 0.07, 50); }
    cargo = 0; o2 = max; p.x = p.fx = p.tx = 5; p.y = p.fy = p.ty = 0; p.t = 0; p.a = Math.PI / 2; ptr = null;
    if (dive >= 3) { state = 'over'; return K.over(bank, ok ? '세 번 모두 잠수했어요' : '산소가 끝났어요'); }
    state = 'up'; had = had && dive > 1 ? had : []; K.$('upt').textContent = ok ? '보석 ' + got + '점을 가져왔어요!' : '산소가 끝나서 ' + got + '점을 잃었어요'; K.$('ups').textContent = '남은 잠수 ' + (3 - dive) + '번 · 업그레이드를 하나 골라요';
    const L = UP.filter((q) => !had.includes('luck') || q[0] !== 'luck').sort(() => Math.random() - 0.5).slice(0, 3), box = K.$('upc'); box.innerHTML = '';
    for (const q of L) { const b = document.createElement('button'); b.innerHTML = '<b>' + q[1] + '</b><small>' + q[2] + '</small>'; b.onclick = () => { if (state !== 'up') return; had.push(q[0]); q[3](); dive++; o2 = max; state = 'play'; K.$('up').classList.add('hide'); b.blur(); K.popup(dive === 2 ? '두 번째 잠수!' : '마지막 잠수!'); K.beep(330, 0.3, 'triangle', 0.09, 880); }; box.appendChild(b); }
    setTimeout(() => K.$('up').classList.remove('hide'), 350);
  }
  function step(dt) {
    if (p.fy > 0 || p.y > 0) o2 -= dt;
    if (o2 <= 0) { shake = 10; return endDive(false); }
    if (need() > o2 && p.y > 0) { tick -= dt; if (tick < 0) { tick = 0.45; K.beep(880, 0.08, 'square', 0.04); } }
    if (!p.d) {
      const v = dir(); if (!v) { p.dig = false; return; }
      p.dx = v[0]; p.dy = v[1]; const x = p.x + v[0], y = p.y + v[1], t = at(x, y);
      if (y < 0 || x < 0 || x >= N) { p.dig = false; return; } if (t.k === 2) { p.dig = true; if (Math.random() < dt * 14) bits(x - v[0] * 0.4, y - v[1] * 0.4, '#cbd5e1', 1); return; }
      p.tx = x; p.ty = y; p.dig = t.k !== 0; p.d = p.dig ? digT(y) : mvT(); p.t = 0;
    }
    p.t += dt; const k = Math.min(1, p.t / p.d); p.fx = p.x + (p.tx - p.x) * k; p.fy = p.y + (p.ty - p.y) * k;
    if (p.dig && Math.random() < dt * 30) bits(p.fx + p.dx * 0.5, p.fy + p.dy * 0.5, LAY[layer(p.ty)][1], 1);
    if (k >= 1) { p.x = p.tx; p.y = p.ty; p.d = 0; take(p.x, p.y); if (st.luck) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (p.x + a >= 0 && p.x + a < N && p.y + b > 0 && at(p.x + a, p.y + b).k === 3) take(p.x + a, p.y + b); if (p.y === 0) { if (cargo > 0) endDive(true); else o2 = max; } }
  }
  /* ── 그림 ── */
  function gem(x, y, o, s) { const c = ORE[o]; g.save(); g.translate(x, y); g.fillStyle = c[1]; const P = [[0, -0.32], [0.27, -0.12], [0.2, 0.24], [0, 0.34], [-0.2, 0.24], [-0.27, -0.12]]; g.beginPath(); P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0] * s, q[1] * s)); g.closePath(); g.fill(); g.lineWidth = s * 0.035; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(); g.fillStyle = c[0]; g.beginPath(); [[0, -0.32], [0.27, -0.12], [0.05, 0.02], [-0.27, -0.12]].forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0] * s, q[1] * s)); g.fill(); g.globalAlpha = 0.6; g.beginPath(); [[-0.27, -0.12], [0.05, 0.02], [0, 0.34], [-0.2, 0.24]].forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0] * s, q[1] * s)); g.fill(); g.globalAlpha = 0.5 + 0.5 * Math.sin(T * 3 + x + y); g.fillStyle = '#fff'; g.beginPath(); g.arc(-0.07 * s, -0.16 * s, s * 0.045, 0, 7); g.fill(); g.restore(); }
  function rover(x, y) {
    const s = ts, want = Math.atan2(p.dy, p.dx); let da = ((want - p.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; p.a += da * 0.3; g.save(); g.translate(x + (p.dig ? Math.sin(T * 70) * s * 0.015 : 0), y); g.rotate(p.a); if (Math.cos(p.a) < -0.1) g.scale(1, -1);
    const rr = (a, b, c, d, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(a * s, b * s, c * s, d * s, r * s); g.fill(); };
    rr(-0.4, 0.2, 0.62, 0.17, 0.08, '#23263a'); for (let i = 0; i < 4; i++) { g.fillStyle = '#8790ac'; g.beginPath(); g.arc((-0.31 + i * 0.15) * s, 0.285 * s, s * 0.05, 0, 7); g.fill(); }
    const G = g.createLinearGradient(0, -0.3 * s, 0, 0.25 * s); G.addColorStop(0, '#ffd45e'); G.addColorStop(1, '#f07f1c'); rr(-0.42, -0.2, 0.64, 0.42, 0.12, G); rr(-0.42, 0.08, 0.64, 0.07, 0, '#fff6'); 
    rr(-0.14, -0.33, 0.3, 0.27, 0.1, '#ffbf3a'); rr(-0.09, -0.28, 0.22, 0.17, 0.06, '#1b2f52'); rr(-0.07, -0.26, 0.1, 0.05, 0.02, '#8fe8ff'); rr(-0.47, -0.14, 0.1, 0.26, 0.04, '#59607f');
    // 드릴
    g.fillStyle = '#59607f'; g.fillRect(0.2 * s, -0.16 * s, 0.07 * s, 0.34 * s); g.beginPath(); g.moveTo(0.27 * s, -0.17 * s); g.lineTo(0.54 * s, 0.01 * s); g.lineTo(0.27 * s, 0.19 * s); g.closePath(); const D = g.createLinearGradient(0, -0.17 * s, 0, 0.19 * s); D.addColorStop(0, '#f4f7ff'); D.addColorStop(1, '#8993b3'); g.fillStyle = D; g.fill(); g.save(); g.clip(); g.strokeStyle = '#5d6687'; g.lineWidth = s * 0.03; const o = p.dig ? (T * 2.4) % 0.1 : 0; for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo((0.24 + i * 0.1 + o) * s, -0.2 * s); g.lineTo((0.3 + i * 0.1 + o) * s, 0.22 * s); g.stroke(); } g.restore(); g.restore();
  }
  function draw(dt) {
    const bx = X0(); cam += ((p.fy + 0.5) * ts - H * (p.fy < 3 ? 0.42 : 0.46) - cam) * (1 - Math.exp(-dt * 7)); g.save(); g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.exp(-dt * 8);
    // 하늘과 기지
    const y1 = sy(1); if (y1 > -20) { const G = g.createLinearGradient(0, y1 - H * 0.6, 0, y1); G.addColorStop(0, '#120c33'); G.addColorStop(0.6, '#5a2f7d'); G.addColorStop(1, '#ff8f6b'); g.fillStyle = G; g.fillRect(-20, -20, W + 40, y1 + 20); for (let i = 0; i < 50; i++) { g.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(T + i)); g.fillStyle = '#fff'; g.fillRect(rs(i) * W, y1 - H * 0.2 - rs(i + 50) * H * 0.5, 2, 2); } g.globalAlpha = 1; g.fillStyle = '#ffe3c0'; g.beginPath(); g.arc(W * 0.8, y1 - ts * 3.3, ts * 0.75, 0, 7); g.fill(); g.fillStyle = '#3c2060'; g.beginPath(); g.moveTo(-20, y1); for (let i = 0; i <= 14; i++) g.lineTo(i * W / 13, y1 - ts * (0.5 + rs(i + 7) * 1.5)); g.lineTo(W + 20, y1); g.fill();
      const cx = bx + 5.5 * ts; for (const s of [-1, 1]) { g.fillStyle = '#434a6b'; g.fillRect(cx + s * 1.35 * ts - 4, y1 - 2.2 * ts, 8, 2.2 * ts); g.fillStyle = '#ffd15a'; g.beginPath(); g.arc(cx + s * 1.35 * ts, y1 - 2.25 * ts, 6 + Math.sin(T * 4) * 1.5, 0, 7); g.fill(); } g.fillStyle = '#5b648c'; g.fillRect(cx - 1.35 * ts - 4, y1 - 2.0 * ts, 2.7 * ts + 8, ts * 0.42); g.fillStyle = '#fff'; g.font = '700 ' + ts * 0.27 + 'px Audiowide,"Noto Sans KR",sans-serif'; g.textAlign = 'center'; g.fillText('KS BASE', cx, y1 - 1.7 * ts); }
    const a = Math.max(1, Math.floor(cam / ts)), z = Math.ceil((cam + H) / ts);
    for (let y = a; y <= z; y++) {
      const L = layer(y), Y = sy(y), R = row(y); g.fillStyle = LAY[L][2]; g.fillRect(-20, Y, W + 40, ts + 1); if (bx > 0) { g.globalAlpha = 0.55; for (let x = -1; x * -ts < bx + ts; x--) { g.drawImage(TEX[L][(y * 7 - x * 3) & 3], bx + x * ts, Y, ts + 1, ts + 1); g.drawImage(TEX[L][(y * 5 - x) & 3], bx + (N - 1 - x) * ts, Y, ts + 1, ts + 1); } g.globalAlpha = 1; }
      for (let x = 0; x < N; x++) {
        const t = R[x], Xx = bx + x * ts, cx = Xx + ts / 2, cy = Y + ts / 2;
        if (t.k === 0) { g.fillStyle = '#0a0814'; g.globalAlpha = 0.72; g.fillRect(Xx, Y, ts + 0.6, ts + 0.6); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.35)'; if (y > 1 && at(x, y - 1).k) g.fillRect(Xx, Y, ts, ts * 0.12); continue; }
        g.drawImage(TEX[L][(x * 3 + y * 5) & 3], Xx, Y, ts + 1, ts + 1);
        if (y > 1 ? !at(x, y - 1).k : false) { g.fillStyle = y === 1 ? '#7ccf6a' : 'rgba(255,255,255,.22)'; g.fillRect(Xx, Y, ts + 1, ts * (y === 1 ? 0.14 : 0.06)); }
        if (t.k === 2) { g.fillStyle = '#3b3f52'; g.beginPath(); g.roundRect(Xx + ts * 0.05, Y + ts * 0.07, ts * 0.9, ts * 0.87, ts * 0.24); g.fill(); g.fillStyle = '#6b7189'; g.beginPath(); g.roundRect(Xx + ts * 0.09, Y + ts * 0.09, ts * 0.76, ts * 0.6, ts * 0.2); g.fill(); g.fillStyle = '#8d94ad'; g.beginPath(); g.roundRect(Xx + ts * 0.18, Y + ts * 0.15, ts * 0.36, ts * 0.16, ts * 0.08); g.fill(); }
        else if (t.k === 3) gem(cx, cy, t.o, ts);
        else if (t.k === 4) { g.fillStyle = 'rgba(140,240,255,.35)'; g.beginPath(); g.arc(cx, cy, ts * 0.34, 0, 7); g.fill(); g.strokeStyle = '#d9fbff'; g.lineWidth = ts * 0.05; g.stroke(); g.fillStyle = '#fff'; g.font = '700 ' + ts * 0.28 + 'px Audiowide,sans-serif'; g.textAlign = 'center'; g.fillText('O₂', cx, cy + ts * 0.1); }
        else if (t.k === 5) { const G = g.createRadialGradient(cx, cy, 1, cx, cy, ts * 0.6); G.addColorStop(0, '#ffe27a'); G.addColorStop(0.5, '#ff7a1f'); G.addColorStop(1, '#b3200f'); g.fillStyle = G; g.fillRect(Xx, Y, ts + 0.6, ts + 0.6); g.fillStyle = 'rgba(255,240,170,.8)'; g.beginPath(); g.arc(Xx + ts * (0.3 + 0.1 * Math.sin(T * 2 + x)), Y + ts * (0.6 + 0.12 * Math.sin(T * 3 + y)), ts * 0.08, 0, 7); g.arc(Xx + ts * 0.68, Y + ts * (0.35 + 0.1 * Math.cos(T * 2.4 + x)), ts * 0.06, 0, 7); g.fill(); }
        else if (t.k === 6) { g.fillStyle = '#c62f3e'; for (const q of [-0.2, 0, 0.2]) { g.beginPath(); g.roundRect(cx + (q - 0.085) * ts, cy - ts * 0.18, ts * 0.17, ts * 0.44, ts * 0.05); g.fill(); } g.fillStyle = '#ffe9b0'; g.fillRect(cx - ts * 0.3, cy - ts * 0.02, ts * 0.6, ts * 0.11); g.strokeStyle = '#eee'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy - ts * 0.18); g.quadraticCurveTo(cx + ts * 0.05, cy - ts * 0.34, cx + ts * 0.16, cy - ts * 0.34); g.stroke(); g.fillStyle = '#ffd15a'; g.beginPath(); g.arc(cx + ts * 0.17, cy - ts * 0.34, ts * (0.04 + 0.02 * Math.sin(T * 9)), 0, 7); g.fill(); }
      }
      if (y % 10 === 0) { g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(bx, Y, N * ts, 1.5); g.font = '700 ' + Math.max(11, ts * 0.25) + 'px Audiowide,sans-serif'; g.textAlign = 'left'; g.fillText(y + 'm', bx + 6, Y - 4); }
    }
    if (y1 > -20 && y1 < H + 20) { g.fillStyle = '#58ad55'; g.fillRect(-20, y1 - 1, W + 40, ts * 0.13); g.fillStyle = '#8fe07c'; g.fillRect(-20, y1 - 1, W + 40, ts * 0.05); }
    const px = bx + (p.fx + 0.5) * ts, py = sy(p.fy + 0.5);
    for (const q of parts) { q.t -= dt; q.vy += 12 * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.globalAlpha = Math.max(0, Math.min(1, q.t * 3)); g.fillStyle = q.c; const s = q.s * ts; g.fillRect(bx + q.x * ts - s / 2, sy(q.y) - s / 2, s, s); } parts = parts.filter((q) => q.t > 0); g.globalAlpha = 1;
    rover(px, py);
    const dk = Math.min(0.94, p.fy * 0.06); if (dk > 0.02) { const r = ts * 3.7 * st.light, G = g.createRadialGradient(px, py, r * 0.3, px, py, r * 1.35); G.addColorStop(0, 'rgba(5,3,14,0)'); G.addColorStop(0.6, 'rgba(5,3,14,' + dk * 0.5 + ')'); G.addColorStop(1, 'rgba(5,3,14,' + dk + ')'); g.fillStyle = G; g.fillRect(-20, Math.max(-20, sy(1)), W + 40, H + 40); }
    g.textAlign = 'center'; for (const f of fly) { f.t -= dt; g.globalAlpha = Math.max(0, Math.min(1, f.t * 2)); g.font = '700 ' + ts * 0.42 + 'px Audiowide,"Noto Sans KR",sans-serif'; g.lineWidth = 4; g.strokeStyle = '#0009'; const X = Math.max(40, Math.min(W - 40, bx + (f.x + 0.5) * ts)), Y = sy(f.y) - (1 - f.t) * ts; g.strokeText(f.s, X, Y); g.fillStyle = f.c; g.fillText(f.s, X, Y); } fly = fly.filter((f) => f.t > 0); g.globalAlpha = 1;
    g.restore();
    const low = state === 'play' && p.fy > 0 && need() > o2; flash = Math.max(0, flash - dt * 2); const al = Math.max(flash * 0.5, low ? 0.18 + 0.14 * Math.sin(T * 9) : 0); if (al > 0) { g.fillStyle = 'rgba(255,40,40,' + al + ')'; g.fillRect(0, 0, W, H); }
    if (ptr && !ptr.m && state === 'play') { g.globalAlpha = 0.35; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(ptr.ox, ptr.oy, 40, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ptr.x, ptr.y, 18, 0, 7); g.fill(); g.globalAlpha = 1; }
    const O = K.$('o2'); O.hidden = state !== 'play'; O.className = low ? 'low' : ''; O.children[0].style.transform = 'scaleX(' + Math.max(0, o2 / max) + ')'; O.children[1].style.left = Math.min(98, need() / max * 100) + '%'; O.children[1].hidden = p.fy < 1; O.children[2].textContent = '산소 ' + Math.ceil(Math.max(0, o2)) + '초';
    K.$('cg').textContent = '들고 있는 보석 ' + cargo; K.$('cg').style.fontSize = '17px'; K.$('dp').textContent = '깊이 ' + Math.round(p.fy) + 'm'; K.$('dv').textContent = '잠수 ' + dive + ' / 3';
  }
  let last = performance.now();
  function frame(now) { const dt = Math.min((now - last) / 1000, 0.05); last = now; T += dt; if (state === 'play') step(dt); draw(dt); requestAnimationFrame(frame); }
  addEventListener('resize', size); size(); reset(); requestAnimationFrame(frame);
  window.__g = { get s() { return { state, bank, cargo, o2, max, dive, x: p.x, y: p.y, need: need() }; }, at };
})();
