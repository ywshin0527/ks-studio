/* STARLIGHT GO 바다: 튜브 타고 헤엄치기, 먼바다 섬 세 곳과 보물상자 */
import { T } from './model.js';
export function createSea(Q) {
  const { G, X, api, label, SD } = Q, w3 = Q.w3(), K = window.KSGO, { kit } = w3, F = {}, V3 = (x, y, z) => new T.Vector3(x, y, z);
  /* 튜브 */
  const tg = []; for (let i = 0; i < 8; i++) { const g = new T.TorusGeometry(.46, .15, 10, 6, Math.PI / 4); g.rotateZ(i * Math.PI / 4); g.rotateX(Math.PI / 2); tg.push(kit.tint(g, i % 2 ? '#ffffff' : '#fb5a7e')); }
  const tube = new T.Mesh(kit.nuv(tg), kit.matV); tube.castShadow = true; tube.visible = false; w3.S.add(tube);
  F.tube = (me, on) => { tube.visible = on && me.root.visible; if (on) { tube.position.set(me.root.position.x, me.root.position.y + 1, me.root.position.z); tube.rotation.y = me.root.rotation.y; } };
  /* 섬 */
  const isles = K.ISLES.map((s, i) => {
    const y = (x, z) => w3.floor(x, z), put = (g, x, z, k, r) => { const m = new T.Mesh(g, kit.matV); m.position.set(x, y(x, z) - .12, z); m.scale.setScalar(k); m.rotation.y = r; m.castShadow = true; w3.S.add(m); return m; };
    for (let k = 0; k < 11; k++) { const a = k * 2.4 + i, r = s.r * (.42 + (k % 4) * .13), x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; if (y(x, z) > .5) put(k % 4 === 3 ? kit.G.rock : kit.G.palm, x, z, k % 4 === 3 ? 1.1 : 1 + (k % 3) * .28, a * 3); }
    const cy = y(s.x, s.z), base = put(kit.nuv([kit.box(1.9, .95, 1.25, 0, .5, 0, '#a9683a'), kit.box(.2, 1, 1.3, -.65, .5, 0, '#fde047'), kit.box(.2, 1, 1.3, .65, .5, 0, '#fde047'), kit.box(.34, .4, .1, 0, .75, .66, '#fff3b0')]), s.x, s.z, 1.15, Math.atan2(-s.x, -s.z));
    const lid = new T.Group(), lm = new T.Mesh(kit.nuv([kit.box(1.96, .42, 1.32, 0, .2, .64, '#c47f45'), kit.box(.22, .46, 1.36, -.65, .2, .64, '#fde047'), kit.box(.22, .46, 1.36, .65, .2, .64, '#fde047')]), kit.matV); lid.add(lm); lid.position.set(0, .97, -.64); base.add(lid);
    const l = label('🏝️ ' + s.n, 'np'); l.far = 130; l.p.set(s.x, cy + 4.2, s.z); return { s, lid, l, o: 0 };
  });
  const got = () => (Q.ME().fun || {}).isl || [];
  F.tick = (dt) => { isles.forEach((q, i) => { const w = got().includes(i) ? -1.9 : 0; q.o += (w - q.o) * Math.min(1, dt * 5); q.lid.rotation.x = q.o; }); };
  F.find = (c, D) => K.ISLES.forEach((s, i) => { if (!got().includes(i)) c(D(s.x, s.z), 5, { pr: 6, t: '🎁 ' + s.n + ' 보물상자 열기', f: () => open(i) }); });
  async function open(i) {
    if (G.busy) return; G.busy = true; const s = K.ISLES[i];
    try {
      await api('sync', { x: G.x, y: G.y, z: G.z, ry: G.ry, m: '', bn: 0, rn: 0 }); const j = await api('isle', { n: i }); SD.win(); w3.fx.burst(V3(s.x, w3.floor(s.x, s.z) + 1.4, s.z), ['#fde047', '#ffffff', '#7dd3fc'], 60, 5, 6); await Q.wait(900);
      X.dialog('<div class="pz"><h3>🎁 ' + s.n + '의 보물!</h3>' + Q.orbCard(j.orb) + '<p><b>✦ +' + j.coins + '</b></p><p class="note">보물상자는 내일 다시 채워져요</p><button class="go" id="okX">좋아요!</button></div>'); document.getElementById('okX').onclick = () => { X.closeDlg(); Q.gains(j.ev); };
    } catch (e) { X.toast('❌ ' + e.message); }
    G.busy = false;
  }
  return F;
}
