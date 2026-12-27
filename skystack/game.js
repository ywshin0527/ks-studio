/* 스카이 스택: 움직이는 층을 딱 맞춰 떨어뜨려 우주까지 쌓아요 (2D) */
(() => {
  const cv = document.getElementById('c'), g = cv.getContext('2d');
  const K = KSMini({ id: 'stack', title: 'SKY STACK', ko: '스카이 스택', start,
    rules: [['#7dd3fc', '<b>떨어뜨리기</b> 화면을 누르거나 스페이스 키. 층이 탑 위에 왔을 때 눌러요'], ['#ff7a59', '<b>잘림</b> 삐져나온 만큼 잘려요. 하나도 안 겹치면 끝!'], ['#ffd15a', '<b>퍼펙트</b> 딱 맞추면 안 잘리고 점수를 더 줘요. 3번 이어지면 층이 다시 넓어져요']] });
  K.$('right').innerHTML = '<div class="score" id="fl" style="font-size:24px">0층</div><div class="sub" id="cb"></div>';
  const BASE = 200, H = 34, DX = 16, DY = 10, TOL = 5;
  let W = 1, HH = 1, u = 1, blocks, mv, cam = 0, zoom = 1, state = 'menu', score = 0, combo = 0, parts = [], cuts = [], shake = 0, T = 0, deadT = 0;
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; HH = innerHeight; cv.width = W * d; cv.height = HH * d; g.setTransform(d, 0, 0, d, 0, 0); u = Math.min(W / 440, HH / 620, 1.5); }
  addEventListener('resize', size); size();
  const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const hue = (i) => (205 + i * 7) % 360;
  function reset() { blocks = [{ x: -BASE / 2, w: BASE, i: 0 }]; score = combo = 0; cuts = []; parts = []; zoom = 1; cam = 0; spawn(); }
  function spawn() {
    const t = blocks[blocks.length - 1], i = blocks.length;
    mv = { w: t.w, i, dir: i % 2 ? 1 : -1, x: 0, v: Math.min(470, 185 + i * 5.5), gold: i % 10 === 0 };
    mv.x = -t.w / 2 - mv.dir * 215;
  }
  function start() { state = 'play'; reset(); hud(); K.beep(330, 0.2, 'triangle', 0.08, 660); }
  function hud() { K.$('fl').textContent = blocks.length - 1 + '층'; K.$('cb').textContent = combo > 1 ? '퍼펙트 ×' + combo : ''; }
  const topY = (i) => -i * H;
  function burst(x, y, w, n, c) { for (let k = 0; k < n; k++) parts.push({ x: x + Math.random() * w, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 190, t: 0.5 + Math.random() * 0.5, c, s: 2 + Math.random() * 4 }); }
  function drop() {
    if (state !== 'play') return;
    const t = blocks[blocks.length - 1], d = mv.x - t.x, y = topY(mv.i);
    if (Math.abs(d) <= TOL) {
      combo++; let x = t.x, w = t.w; if (combo >= 3 || mv.gold) { const a = Math.min(BASE - w, mv.gold ? 34 : 12); w += a; x -= a / 2; }
      blocks.push({ x, w, i: mv.i, gold: mv.gold, fl: 1 }); const p = 1 + Math.min(combo, 5) + (mv.gold ? 3 : 0); score += p;
      K.popup(combo > 1 ? '퍼펙트 ×' + combo : '퍼펙트'); K.beep(440 * Math.pow(1.06, Math.min(combo, 14)), 0.3, 'triangle', 0.1, 880 * Math.pow(1.06, Math.min(combo, 14))); burst(x, y, w, 22, '#ffe08a');
    } else {
      const x = Math.max(t.x, mv.x), r = Math.min(t.x + t.w, mv.x + mv.w), w = r - x; combo = 0;
      if (w <= 2) { cuts.push({ x: mv.x, w: mv.w, y, i: mv.i, vx: mv.dir * 60, vy: 0, a: 0, va: mv.dir * 1.2 }); return die(); }
      blocks.push({ x, w, i: mv.i, gold: mv.gold }); score += 1;
      const left = d < 0; cuts.push({ x: left ? mv.x : r, w: mv.w - w, y, i: mv.i, vx: left ? -70 : 70, vy: 0, a: 0, va: left ? -2 : 2 });
      shake = 5; K.beep(170, 0.14, 'square', 0.05, 90); K.noise(0.12, 0.12, 1800); burst(left ? x : r, y, 2, 8, '#fff');
    }
    K.score(score); hud(); spawn();
  }
  function die() { state = 'dead'; deadT = 0; mv = null; shake = 12; K.noise(0.5, 0.25, 900); K.beep(260, 0.7, 'sawtooth', 0.07, 60); }
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); drop(); });
  addEventListener('keydown', (e) => { if (['Space', 'Enter', 'ArrowDown'].includes(e.code) && !e.repeat && state === 'play') { e.preventDefault(); drop(); } });

  /* ── 하늘: 저녁 도시 → 구름 → 높은 하늘 → 우주 ── */
  const SKY = [[0, [52, 36, 92], [255, 150, 110]], [12, [62, 92, 178], [255, 196, 160]], [28, [38, 104, 200], [156, 216, 255]], [48, [14, 34, 96], [74, 140, 220]], [72, [6, 8, 30], [30, 40, 110]], [110, [4, 3, 16], [44, 16, 70]]];
  function sky(f) { let k = 0; while (k < SKY.length - 2 && f > SKY[k + 1][0]) k++; const a = SKY[k], b = SKY[k + 1], t = Math.max(0, Math.min(1, (f - a[0]) / (b[0] - a[0]))), m = (n) => 'rgb(' + a[n].map((v, i) => v + (b[n][i] - v) * t | 0) + ')'; const G = g.createLinearGradient(0, 0, 0, HH); G.addColorStop(0, m(1)); G.addColorStop(1, m(2)); return G; }
  function back(f) {
    g.fillStyle = sky(f); g.fillRect(0, 0, W, HH);
    const st = Math.max(0, Math.min(1, (f - 30) / 30)) + (f < 8 ? 0.25 * (1 - f / 8) : 0);
    if (st > 0) for (let i = 0; i < 110; i++) { const y = ((rnd(i) * HH * 1.3 + f * (1 + rnd(i + 9) * 3)) % (HH * 1.1)); g.globalAlpha = st * (0.35 + 0.65 * Math.abs(Math.sin(T * (0.5 + rnd(i + 5)) + i))); g.fillStyle = '#fff'; const s = 0.8 + rnd(i + 3) * 1.7; g.beginPath(); g.arc(rnd(i + 1) * W, y, s, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    // 달과 행성
    const orb = (at, x, r, c1, c2, ring) => { const y = HH * 0.35 + (f - at) * 9 * u; if (y < -r * 3 || y > HH + r * 3) return; const G = g.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); G.addColorStop(0, c1); G.addColorStop(1, c2); g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (ring) { g.strokeStyle = ring; g.lineWidth = r * 0.16; g.beginPath(); g.ellipse(x, y, r * 1.75, r * 0.42, -0.35, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke(); g.beginPath(); g.ellipse(x, y, r * 1.75, r * 0.42, -0.35, 1.13 * Math.PI, 1.87 * Math.PI); g.globalCompositeOperation = 'destination-over'; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.35; g.stroke(); g.globalAlpha = 1; } };
    orb(52, W * 0.8, 44 * u, '#fffdf2', '#b9b6c8'); orb(80, W * 0.2, 56 * u, '#ffd9a0', '#a34d2a', '#ffe2b8'); orb(112, W * 0.82, 70 * u, '#9ff5e4', '#1d5a8a'); orb(145, W * 0.22, 60 * u, '#ffb1c9', '#6b1f6e', '#ffd3ee');
    // 멀리 있는 도시
    for (let L = 0; L < 3; L++) { const by = HH * (0.86 + L * 0.05) + f * H * u * (0.25 + L * 0.2); if (by > HH + 260 * u) continue; g.fillStyle = ['#5b4684', '#3e2f66', '#261c47'][L]; for (let i = 0; i < 26; i++) { const w = W / 22 + 8, x = i * W / 24 - 10, h = (50 + rnd(i + L * 40) * 130) * u * (1 - L * 0.16); g.fillRect(x, by - h, w, h + HH); if (L > 0) { g.save(); g.fillStyle = 'rgba(255,214,130,.5)'; for (let q = 0; q < 6; q++) if (rnd(i * 7 + q + L * 99) > 0.5) g.fillRect(x + 5 + (q % 2) * (w / 2 - 2), by - h + 10 + (q >> 1) * 17, 4, 6); g.restore(); } } }
    // 구름
    for (let i = 0; i < 16; i++) { const at = 6 + i * 3.1, y = HH * 0.4 + (f - at) * H * u * 0.7, s = (0.7 + rnd(i + 70) * 0.8) * u; if (y < -80 || y > HH + 80) continue; const x = ((rnd(i + 20) * W * 1.4 + T * (6 + rnd(i) * 9)) % (W * 1.4)) - W * 0.2; g.fillStyle = 'rgba(255,255,255,' + (0.28 + rnd(i + 2) * 0.3) + ')'; g.beginPath(); for (const [a, b, r] of [[-46, 6, 22], [-16, -8, 32], [22, -2, 27], [50, 8, 18]]) { g.moveTo(x + (a + r) * s, y + b * s); g.arc(x + a * s, y + b * s, r * s, 0, 7); } g.rect(x - 50 * s, y + 4 * s, 104 * s, 22 * s); g.fill(); }
  }
  function box(x, y, w, i, o) {
    const h = o.gold ? 46 : hue(i), s = o.gold ? 95 : 62, c = (l) => 'hsl(' + h + ',' + s + '%,' + l + '%)';
    const G = g.createLinearGradient(0, y, 0, y + H); G.addColorStop(0, c(61)); G.addColorStop(1, c(48)); g.fillStyle = G; g.fillRect(x, y, w, H + 0.6);
    g.fillStyle = c(33); g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w + DX, y - DY); g.lineTo(x + w + DX, y + H - DY); g.lineTo(x + w, y + H + 0.6); g.fill();
    g.fillStyle = c(77); g.beginPath(); g.moveTo(x, y); g.lineTo(x + DX, y - DY); g.lineTo(x + w + DX, y - DY); g.lineTo(x + w, y); g.fill();
    if (i > 0) { // 창문은 자리에 붙어 있어서, 잘리면 창문도 같이 잘려요
      g.save(); g.beginPath(); g.rect(x + 3, y, w - 6, H); g.clip(); const a = Math.floor((x + 200) / 20), z = Math.ceil((x + w + 200) / 20);
      for (let k = a; k <= z; k++) { const wx = k * 20 - 200 + 4, on = rnd(k * 3.3 + i * 17.7) > 0.42; g.fillStyle = on ? (o.gold ? '#fffbe0' : '#ffeeb0') : c(36); g.fillRect(wx, y + 9, 12, 16); if (on) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(wx, y + 9, 12, 5); } } g.restore();
    } else { g.fillStyle = c(28); g.fillRect(x + w / 2 - 16, y + 7, 32, H - 7); g.fillStyle = '#ffe9a8'; g.fillRect(x + w / 2 - 12, y + 11, 11, H - 11); g.fillRect(x + w / 2 + 1, y + 11, 11, H - 11); }
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, y, w, 2.5); if (o.fl > 0) { g.fillStyle = 'rgba(255,255,255,' + o.fl * 0.7 + ')'; g.fillRect(x, y - DY, w + DX, H + DY); }
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now; T += dt; const n = blocks.length;
    if (mv && state === 'play') { mv.x += mv.dir * mv.v * dt; const c = mv.x + mv.w / 2; if (c > 215) { mv.dir = -1; } else if (c < -215) { mv.dir = 1; } }
    if (state === 'menu') { if (!mv) spawn(); mv.x += mv.dir * 150 * dt; const t = blocks[n - 1]; if ((mv.x - t.x) * mv.dir >= 0) { blocks.push({ x: t.x, w: t.w, i: mv.i, fl: 0.6, gold: mv.gold }); if (n > 24) reset(); else spawn(); } }
    if (state === 'dead') { deadT += dt; if (deadT > 1.5) { state = 'over'; K.over(score, n - 1 + '층까지 쌓았어요'); } }
    const far = state === 'dead' || state === 'over', wantZ = far ? Math.max(0.12, Math.min(1, HH * 0.62 / u / (n * H + 60))) : 1, e = 1 - Math.exp(-dt * (far ? 2.4 : 6));
    zoom += (wantZ - zoom) * e; cam += ((far ? n * H / 2 * (wantZ < 1 ? 1 : 0.6) : n * H) - cam) * e; shake *= Math.exp(-dt * 9);
    back(cam / H * (far ? 1 : 1)); g.save(); g.translate(W / 2 + (Math.random() - 0.5) * shake, HH * (far ? 0.5 : 0.56) + (Math.random() - 0.5) * shake); g.scale(u * zoom, u * zoom); g.translate(-DX / 2, cam);
    // 바닥
    g.fillStyle = '#1c1536'; g.fillRect(-3000, H, 6000, 4000); g.fillStyle = '#4b3b78'; g.fillRect(-3000, H - DY, 6000, DY); 
    const vis = HH / u / zoom; for (const b of blocks) { const y = topY(b.i); if (y + cam > vis || y + cam < -vis) continue; if (b.fl) b.fl = Math.max(0, b.fl - dt * 2.5); box(b.x, y, b.w, b.i, b); }
    if (mv) { const t = blocks[n - 1], y = topY(mv.i), sx = Math.max(t.x, mv.x), ex = Math.min(t.x + t.w, mv.x + mv.w), lift = 12; if (ex > sx) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(sx, y + H); g.lineTo(sx + DX, y + H - DY); g.lineTo(ex + DX, y + H - DY); g.lineTo(ex, y + H); g.fill(); } box(mv.x, y - lift, mv.w, mv.i, mv); }
    for (const c of cuts) { c.vy += 900 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; g.save(); g.translate(c.x + c.w / 2, c.y + H / 2); g.rotate(c.a); box(-c.w / 2, -H / 2, c.w, c.i, {}); g.restore(); } cuts = cuts.filter((c) => c.y < 900 + topY(n));
    for (const p of parts) { p.t -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s); } g.globalAlpha = 1; parts = parts.filter((p) => p.t > 0);
    g.restore(); requestAnimationFrame(frame);
  }
  reset(); requestAnimationFrame(frame);
  window.__g = { get s() { return { state, score, mv, top: blocks[blocks.length - 1], n: blocks.length }; }, drop };
})();
