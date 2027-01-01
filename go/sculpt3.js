/* 크리스마스 케스몬. 도구는 sculpt.js 것을 빌려 써요. 앞 +z, 위 +y, 발바닥 y=0 */
export function xmas(t) {
  const { T, hex, blob, tint, horn, ball, mir, at, rot, sc, grad, dye, sq, lathe, tube, rope, slab, star, lump, leaf, flower, heart, coneEar, quad, biped, dragon, round, stub, INK } = t;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, merge = (L) => T.mergeGeometries(L.map((g) => { g.deleteAttribute('uv'); return g; })), ring = (r, w, c, y) => at(tint(new T.TorusGeometry(r, w, 10, 34), c).rotateX(PI / 2), 0, y || 0, 0);
  const RED = '#e02b3c', DRED = '#a8152b', SNOW = '#fbfdff', GREEN = '#1f8f52', GOLD = '#fbbf24', BULB = ['#ff5a6e', '#ffd84d', '#5fe08a', '#5fc8ff', '#ff9df0'];
  /* 산타 모자: 옆으로 폭 접혀요 */
  const hat = (s, c) => merge([horn([[0, -.02, 0], [0, .2, 0], [.1, .36, -.02], [.27, .33, 0]], .235, c || RED, 16), ring(.225, .062, SNOW, .02), ball(.285, .3, 0, .075, .075, .075, SNOW)]).scale(s, s, s);
  /* 목도리와 리본과 방울 */
  const scarf = (k, r, y, z, c, d) => { k.add(at(ring(r, .062, c), 0, y, z), at(rot(sq(.055, .15, .03, 4, c), .12, 0, .12), r * .55, y - .15, z + r * .86), at(rot(sq(.058, .03, .034, 4, d || SNOW), .12, 0, .12), r * .57, y - .25, z + r * .87)); };
  const bow = (s, c) => merge([rot(ball(-.12, 0, 0, .12, .08, .05, c), 0, 0, -.25), rot(ball(.12, 0, 0, .12, .08, .05, c), 0, 0, .25), ball(0, 0, .02, .05, .05, .05, c)]).scale(s, s, s);
  const bell = (s) => merge([ball(0, 0, 0, .075, .075, .075, GOLD), rot(tint(new T.TorusGeometry(.076, .012, 6, 20), '#fde68a'), PI / 2), sq(.01, .03, .03, 4, '#6b3f0a').translate(0, -.035, .055), ball(0, .08, 0, .02, .02, .02, '#d99a1b')]).scale(s, s, s);
  const antler = (s, c) => { const L = [horn([[0, 0, 0], [.12, .2, -.02], [.17, .4, 0], [.13, .58, .04]], .042, c, 12), horn([[.12, .2, -.02], [.24, .28, .04], [.29, .4, .07]], .032, c, 7), horn([[.165, .38, 0], [.06, .48, .04], [.03, .57, .07]], .028, c, 7)]; return merge(L).scale(s, s, s); };
  const flake = (r, w, c) => { const L = []; for (let i = 0; i < 6; i++) { const a = i * PI / 3, p = (q, b) => [cos(a + (b || 0)) * q, sin(a + (b || 0)) * q, 0]; L.push(rope([[0, 0, 0], p(r)], w, c, 3), rope([p(r * .55), p(r * .85, .3)], w * .8, c, 3), rope([p(r * .55), p(r * .85, -.3)], w * .8, c, 3)); } return merge(L); };
  /* 복주머니: 입구를 꽉 묶은 둥근 주머니 */
  const pouch = (s, c, c2) => { const g = lump(.5, .46, .44, c, (a, y) => 1 + .035 * Math.max(0, y + .1) * cos(a * 12) - .1 * Math.max(0, y - .3), 60); return merge([grad(g, c2 || c, c), at(lathe([[.2, 0], [.17, .05], [.25, .16], [.34, .27], [.3, .28], [0, .2]], c, 40), 0, .36, 0), at(ring(.2, .035, GOLD), 0, .41, 0)]).scale(s, s, s); };
  return {
    /* 새해 친구들: 해돋이 병아리 */
    haedodi(k) {
      const A = '#ffb02e'; k.body(grad(blob([[[0, .42, 0], [0, .5, .02], .4, .38, A], [[0, .5, -.3], [0, .62, -.44], .12, .06, A]], .05, .07), '#ffe27a', '#ff8a2e')); k.body(at(sq(.24, .22, .1, 2.2, '#fff6dc'), 0, .4, .32));
      for (let i = 0; i < 13; i++) { const a = -1.75 + i * 3.5 / 12, l = (i % 2 ? .17 : .27) * Math.sqrt(k.G); k.glow(at(rot(sc(coneEar(.07, l, .05, i % 2 ? '#ff6a2e' : '#ffd23f'), 1), 0, 0, -a), sin(a) * .42, .5 + cos(a) * .4, -.12)); }
      k.add(at(horn([[0, 0, 0], [0, -.01, .07], [0, -.03, .13]], .065, '#ff7a1a', 8), 0, .55, .37)); const w = blob([[[0, 0, 0], [.17, -.08, -.02], .09, .06, '#ffc24a'], [[.17, -.08, -.02], [.25, 0, -.04], .06, .035, '#ff8a2e']], .03, .03); k.wing(w, .36, .5, 0);
      k.leg(.13, .03, '#ff7a1a', { r: .07, h: .12 }); k.look({ y: .68, gap: .15, e: 'dot', m: 0, blush: '#ff7f6a' }); k.seat = [0, .85, -.05]; k.hop = 1; if (k.st) for (const s of [-1, 1]) k.add(at(sc(sq(.12, .035, .1, 2, '#ffffff', 18), 1), s * .33, .09, .2), at(sq(.09, .03, .08, 2, '#ffe3ec', 18), s * .44, .07, .12));
    },
    /* 떡국 그릇 */
    tteokgukong(k) {
      k.body(at(grad(lathe([[0, 0], [.2, 0], [.22, .05], [.2, .08], [.36, .2], [.47, .4], [.5, .56], [.53, .58], [.5, .6], [0, .56]], '#f4f8ff', 44), '#ffffff', '#b9d4f4'), 0, .04, 0)); k.add(at(ring(.512, .022, '#3f74d9'), 0, .615, 0), at(ring(.27, .016, '#3f74d9'), 0, .17, 0)); k.add(at(sq(.475, .03, .475, 2, '#fff4d8', 36), 0, .625, 0));
      for (const [x, z, r, t] of [[-.2, .12, .3, .1], [.16, .18, -.25, -.15], [.02, -.02, .15, .3], [-.24, -.16, -.3, .2], [.25, -.1, .3, -.2], [0, -.27, -.2, 0], [-.02, .3, .32, .05]]) k.add(at(rot(sq(.135, .03, .095, 2.4, '#ffffff', 20), r, t * 4, t), x, .68, z)); for (const [x, z, a, c] of [[.1, .06, .5, '#ffd23f'], [-.1, -.06, -.6, '#ffd23f'], [.05, -.14, 1.2, '#2f9e5a'], [-.14, .26, .3, '#2f9e5a'], [.28, .08, -.8, '#2f9e5a']]) k.add(at(rot(sq(.085, .016, .024, 3, c, 14), 0, a, 0), x, .715, z)); for (const [x, z] of [[.18, -.02], [-.3, 0], [.0, .17]]) k.add(ball(x, .72, z, .024, .018, .024, '#e0392b'));
      for (const s of [-1, 1]) k.glow(rope([[s * .12, .84, -.05], [s * .12 + .05, .94, -.05], [s * .12 - .03, 1.04, -.05], [s * .12 + .03, 1.14 + k.st * .1, -.05]], .018, '#ffffff', 12)); if (k.st) { k.add(rope([[.24, .7, -.1], [.46, 1.06, -.22]], .024, '#c98a3f', 4), rope([[.31, .7, -.06], [.55, 1.02, -.14]], .024, '#c98a3f', 4)); k.both(at(flower(.5, '#ff8fb3'), .4, .3, .3)); }
      k.leg(.16, .05, '#3f74d9', { r: .08, h: .1 }); k.arm(.38, .42, .06, '#dbe9fb', { r: .06, l: .13 }); k.look({ y: .4, gap: .15, e: 'big', c: '#3f74d9', m: 'open', blush: '#ff9db3' }); k.seat = [0, .85, -.05];
    },
    /* 반가운 소식 까치 */
    kkachiseol(k) {
      const N = '#232a4a', B = '#3f6fd6'; k.body(blob([[[0, .4, -.03], [0, .72, 0], .31, .28, N], [[0, .36, .12], [0, .48, .13], .23, .2, '#ffffff'], [[-.06, .8, .05], [.06, .8, .05], .27, .27, N], [[0, .32, -.22], [0, .34, -.38], .13, .06, N]], .045, .05));
      k.add(at(rot(horn([[0, 0, 0], [0, -.01, .1], [0, -.05, .2]], .06, '#3a3550', 8), 0), 0, .78, .29)); const f = []; for (let i = -2; i <= 2; i++) f.push(rot(blob([[[0, 0, 0], [0, .1, -.5 * k.G + Math.abs(i) * .06], .05, .045, i % 2 ? B : N]], .03, .02), 0, i * .17, 0)); k.tail(merge(f), 0, .36, -.32);
      const w = blob([[[0, 0, 0], [.2, -.1, -.05], .11, .1, '#ffffff'], [[.2, -.1, -.05], [.36, -.26, -.14], .09, .045, B], [[.06, -.12, -.06], [.25, -.3, -.14], .07, .04, N]], .03, .03); k.wing(w, .25, .6, -.02);
      /* 목에는 색동 띠, 머리에는 빨간 댕기 */ k.add(at(ring(.25, .045, RED), 0, .6, .03)); ['#ffd23f', '#3fae5f', '#3f74d9'].forEach((c, i) => k.add(at(rot(sq(.05, .032, .025, 4, c, 14), .2, 0, 0), .1, .53 - i * .06, .3))); k.add(at(bow(.95, RED), .0, 1.08, -.0)); if (k.st) for (const s of [-1, 1]) k.add(at(rot(leaf(.3, '#3fae5f', '#c9f59a'), -.2, 0, -s * .7), s * .1, 1.05, -.1));
      k.leg(.12, .03, '#4a4560', { r: .06, h: .14 }); k.look({ y: .88, gap: .13, e: 'big', c: '#ffc83d', m: 0, blush: '#ff8fa8' }); k.seat = [0, .95, -.1];
    },
    /* 방패연 */
    yeonnari(k) {
      const W = .42, H = .5; k.body(at(sq(W, H, .07, 7, '#fffaf0', 44), 0, .78, 0)); const P = (w, h, c, x, y, z) => at(sq(w, h, .012, 7, c, 18), x, y, z === undefined ? .066 : z); k.add(P(.4, .075, RED, 0, 1.2, .05), P(.13, .08, '#2f6fd6', -.27, .36, .055), P(.13, .08, '#ffd23f', 0, .36, .055), P(.13, .08, '#3fae5f', .27, .36, .055)); k.add(at(ring(.3, .03, '#2b2350').rotateX(PI / 2), 0, .82, .05)); k.add(rope([[-.4, 1.25, -.06], [.4, .32, -.06]], .018, '#c99a5a', 4), rope([[.4, 1.25, -.06], [-.4, .32, -.06]], .018, '#c99a5a', 4));
      for (const s of [-1, 0, 1]) { const L = []; for (let i = 0; i < 6; i++) L.push([[s * .24 + sin(i * 1.1) * .06, -.1 * i, -.07 * i], [s * .24 + sin((i + 1) * 1.1) * .06, -.1 * (i + 1), -.07 * (i + 1)], .045, .04, [RED, '#ffd23f', '#3f74d9'][(i + s + 1) % 3]]); k.tail(blob(L.slice(0, 4 + k.st * 2), .03, .02), 0, .34, -.02); }
      k.arm(.72, .4, .02, '#fff1d6', { r: .05, l: .17, up: 1 }); if (k.st) { k.both(at(rot(merge([rope([[0, 0, 0], [.1, .24, 0]], .02, '#c99a5a', 3), at(star(.1, .05, '#ffe14d'), .12, .32, 0)]), 0, 0, -.2), .3, 1.24, 0)); k.glow(at(slab(null, .02, '#ffe14d', .004, (h) => { h.moveTo(.03, .1); h.lineTo(-.05, -.01); h.lineTo(0, -.01); h.lineTo(-.03, -.1); h.lineTo(.05, .02); h.lineTo(0, .02); h.closePath(); }), 0, 1.2, .085)); }
      k.look({ y: .86, gap: .15, e: 'big', c: '#f5b400', m: 'open', blush: '#ff8fa8' }); k.seat = [0, 1.25, -.02]; k.hop = .7; k.base.length = 1;
    },
    /* 복주머니 */
    bokjumi(k) {
      const c = k.st ? '#c81e4a' : '#e8365a'; k.body(at(pouch(1, c, '#ff6f8a'), 0, .5, 0)); for (const s of [-1, 1]) { k.add(rope([[s * .15, .92, .16], [s * .3, .86, .28], [s * .36, .7, .32]], .022, GOLD, 8), ball(s * .36, .66, .33, .045, .045, .045, GOLD), at(sq(.03, .07, .03, 4, '#ffe08a', 12), s * .36, .58, .33)); }
      k.add(at(rot(merge([flower(.62, '#ffffff', GOLD)]), -.35, 0, 0), 0, .955, .24)); ['#3f74d9', '#ffd23f', '#3fae5f'].forEach((q, i) => k.add(k.stick(sq(.035, .05, .012, 4, q, 12), -.24 + i * .09, .25, .002), k.stick(sq(.035, .05, .012, 4, q, 12), .24 - i * .09, .25, .002))); if (k.st) { for (const [x, y, z, r] of [[-.16, 1.2, 0, .3], [.14, 1.24, -.04, -.3], [0, 1.34, 0, 0]]) k.glow(at(rot(tint(new T.CylinderGeometry(.1, .1, .03, 28), '#ffd84d'), PI / 2, 0, r), x, y, z)); }
      k.leg(.15, .05, c, { r: .09, h: .12 }); k.arm(.48, .42, .06, '#ff6f8a', { r: .06, l: .14, up: 1 }); k.look({ y: .56, gap: .15, e: 'dot', m: 'cat', blush: '#ffb3c8' }); k.seat = [0, 1.1, -.05]; k.hop = 1;
    },
    /* 코가 빛나는 아기 사슴 */
    rudolkong(k) {
      quad(k, { a: '#b87445', b: '#fff0d8', foot: '#6b3f2a', nose: '#b87445', head: .32, face: { e: 'big', c: '#7a4a2b', m: 'smile' }, paint: (p, c, n) => (n[1] > .2 && p[2] < .1 && p[1] < .75 && sin(p[0] * 34) * sin(p[2] * 30 + 1) > .62 ? hex('#ffe3bd') : null) });
      const [, y, z] = k.H, s = k.hit(0, y - .06); k.glow(ball(0, y - .055, s.p[2] + .03, .07, .062, .06, '#ff3348'), ball(-.02, y - .03, s.p[2] + .078, .018, .015, .01, '#ffffff'));
      k.both(at(antler((.62 + k.st * .16), '#8a5a34'), .1, y + .26, z - .06)); k.both(at(rot(coneEar(.075, .22, .05, '#b87445'), .2, 0, -1.25), .22, y + .16, z - .08)); k.tail(merge([ball(0, .04, -.05, .09, .11, .08, '#b87445'), ball(0, .03, -.1, .06, .08, .06, SNOW)]), 0, .5, -.36);
      scarf(k, .215, y - .3, z - .1, RED); k.add(at(bell(1), 0, y - .37, z + .13)); if (k.st) k.both(at(bell(.7), .32, y + .4 + k.st * .1, z - .02)); if (k.st > 1) k.both(at(bell(.7), .2, y + .68, z));
    },
    /* 선물 자루를 멘 너구리 */
    santaguri(k) {
      const A = '#9a7560'; biped(k, { a: A, b: '#fff3e0', foot: '#4a3230', armc: RED, belly: RED, face: { e: 'dot', m: 'cat' }, paint: (p, c) => (p[1] < .56 && p[1] > .22 ? hex(Math.abs(p[1] - .33) < .035 ? '#2a1b2b' : Math.abs(p[0]) < .035 && p[2] > 0 ? SNOW : RED) : p[2] > .16 && p[1] > .78 && p[1] < .97 && Math.abs(p[0]) > .07 && Math.abs(p[0]) < .27 ? hex('#5a3b38') : null) });
      const y = k.H[1]; for (const s of [-1, 1]) { k.add(ball(s * .24, y + .24, -.02, .085, .085, .05, A), ball(s * .24, y + .245, .025, .05, .05, .03, '#5a3b38')); } k.add(at(rot(hat(1.02), -.12, 0, -.12), .02, y + .27, -.02)); k.add(at(sq(.05, .04, .02, 4, GOLD), 0, .33, .26));
      k.add(at(lump(.24, .27, .22, '#c9975b', (a, q) => 1 - .16 * Math.max(0, q), 26), -.04, .52, -.34), at(ring(.1, .035, GOLD), -.04, .77, -.34), at(sq(.08, .08, .08, 6, GREEN), .04, .84, -.34), at(rot(star(.09, .04, '#fde047'), 0, 0, .3), -.13, .86, -.32));
      const L = []; for (let i = 0; i < 5; i++) L.push([[0, .02 + i * .07 * .8, -.1 - i * .09], [0, .02 + (i + 1) * .07 * .8, -.1 - (i + 1) * .09], .09, .09 - i * .008, i % 2 ? '#5a3b38' : A]); k.tail(blob(L, .036, .03), .2, .2, -.16); if (k.st) k.arm(.5, .2, .06, RED, { r: .08, l: .17, up: 1 });
    },
    /* 눈사람 */
    nunmungi(k) {
      k.body(grad(blob([[[0, .3, 0], [0, .31, 0], .33, .33, SNOW], [[0, .8, .01], [0, .81, .01], .29, .29, SNOW]], .05, .07), '#ffffff', '#cfe6fb')); k.add(horn([[0, .78, .26], [.01, .775, .4], [.02, .79, .5]], .05, '#fb8c2e', 8)); for (const y of [.42, .3]) k.add(k.stick(ball(0, 0, 0, .034, .034, .02, INK), 0, y, .004));
      scarf(k, .235, .56, 0, RED); const tw = merge([horn([[0, 0, 0], [.16, .08, .03], [.3, .2, .05]], .026, '#6b432b', 8), horn([[.2, .11, .04], [.3, .1, .07], [.34, .13, .09]], .018, '#6b432b', 5)]); k.swing.push({ g: merge([at(tw, .28, 0, 0), mir(tw)]), p: [0, .45, .02], arm: 1 });
      if (k.st) { const c = '#2b2350'; k.add(at(rot(merge([tint(new T.CylinderGeometry(.3, .3, .035, 30), c), at(tint(new T.CylinderGeometry(.2, .185, .3, 28), c), 0, .16, 0), at(tint(new T.CylinderGeometry(.194, .194, .06, 28), RED), 0, .05, 0)]), -.08, 0, -.12), 0, 1.06, -.02)); k.add(at(rot(leaf(.13, GREEN), 0, 0, .8), .1, 1.13, .19), at(rot(leaf(.13, GREEN), 0, 0, -.6), .1, 1.13, .19), ball(.1, 1.14, .23, .025, .025, .025, RED)); } else k.both(merge([ball(.29, .82, 0, .075, .1, .1, RED)])); if (!k.st) k.add(at(rot(tint(new T.TorusGeometry(.29, .02, 8, 24, PI), '#7f1d2d'), 0, 0, 0), 0, .83, 0));
      k.look({ y: .86, gap: .12, e: 'dot', m: 'wide', ms: .62, my: .72, blush: '#ffb3c4' }); k.seat = [0, 1, -.05]; k.hop = 1;
    },
    /* 크리스마스트리 */
    trikong(k) {
      const cone = (r, h, y, a, b) => { const g = lathe([[0, .03], [r * .7, .02], [r, 0], [r * .99, .05], [r * .72, h * .4], [r * .42, h * .74], [r * .16, h], [0, h * 1.02]], a, 60), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.max(0, 1 - p.getY(i) / (h * .45)), m = 1 + .05 * q * cos(Math.atan2(x, z) * 11); p.setX(i, x * m); p.setZ(i, z * m); p.setY(i, p.getY(i) - .025 * q * cos(Math.atan2(x, z) * 11)); } g.computeVertexNormals(); return at(grad(g, a, b), 0, y, 0); };
      k.add(at(tint(new T.CylinderGeometry(.13, .15, .2, 18), '#7a4a2b'), 0, .16, 0)); k.body(cone(.5, .66, .2, '#2fa860', '#14693d')); k.add(cone(.36, .46, .62, '#38b86b', '#1a7a47'), cone(.24, .36, .94, '#46c97a', '#239152'));
      for (const [r, y, n] of [[.5, .235, 11], [.355, .65, 8], [.235, .97, 6]]) for (let i = 0; i < n; i++) { const a = (i + .5) * 2 * PI / n; k.glow(ball(sin(a) * r, y - .01, cos(a) * r, .04, .044, .04, BULB[(i + n) % 5])); k.add(ball(sin(a) * r * .9, y + .06, cos(a) * r * .9, .05, .022, .05, SNOW)); }
      k.glow(at(star(.17 * Math.sqrt(k.G), .08, '#fde047'), 0, 1.42, 0)); if (k.st) { for (const [x, z, q, s] of [[-.46, .32, RED, .1], [.47, .28, '#5b8cff', .085], [.36, .46, '#ff9df0', .06]]) k.add(at(sq(s, s, s, 7, q), x, s, z), at(sq(s * 1.04, s * 1.02, s * .24, 7, SNOW), x, s, z), at(bow(.55, SNOW), x, s * 2.1, z)); k.add(at(bow(.9, RED), 0, .68, .37)); }
      k.look({ y: .5, gap: .125, e: k.st > 1 ? 'star' : 'dot', m: 'open', s: .92, blush: '#ff8fa8' }); k.leg(.13, .06, '#7a4a2b', { r: .075, h: .12 }); k.seat = [0, 1.1, -.1];
    },
    /* 생강 쿠키 곰 */
    jinjeokung(k) {
      const A = '#c47a3c', o = (g) => g, body = blob([[[-.05, .86, 0], [.05, .86, 0], .27, .27, A], [[0, .5, 0], [0, .38, 0], .22, .24, A], [[-.2, .56, 0], [-.4, .5, 0], .1, .1, A], [[.2, .56, 0], [.4, .5, 0], .1, .1, A], [[-.12, .3, 0], [-.17, .12, 0], .12, .12, A], [[.12, .3, 0], [.17, .12, 0], .12, .12, A], [[-.23, 1.08, 0], [-.23, 1.09, 0], .1, .1, A], [[.23, 1.08, 0], [.23, 1.09, 0], .1, .1, A]], .042, .06); sc(body, 1, 1, .62); k.body(grad(body, '#d68f4c', '#a9602b'));
      const ic = (pts) => k.add(k.line(pts, .017, SNOW)); for (const s of [-1, 1]) { ic([[s * .36, .57], [s * .4, .53], [s * .35, .49], [s * .4, .45]]); ic([[s * .08, .17], [s * .13, .2], [s * .18, .16], [s * .23, .19]]); k.add(k.stick(ball(0, 0, 0, .05, .05, .018, '#ffd6e0'), s * .23, 1.09, 0, 0)); }
      [[.56, '#5fe08a'], [.44, RED], [.32, '#5fc8ff']].forEach(([y, c]) => k.add(k.stick(ball(0, 0, 0, .042, .042, .034, c), 0, y, .004))); k.add(k.stick(bow(.85, RED), 0, .655, .03)); if (k.st) { k.add(at(rot(hat(.8, '#ff8fb3'), -.05, 0, -.2), .05, 1.1, 0)); for (const [x, y] of [[-.12, .4], [.13, .5], [-.1, .54]]) k.add(k.stick(star(.045, .02, '#fde047'), x, y, .01)); }
      k.look({ y: .88, gap: .12, e: 'dot', m: 'smile', blush: '#ff9d8a' }); k.seat = [0, 1.05, -.05]; k.hop = .8;
    },
    /* 전구를 두른 고슴도치 */
    banjjakseum(k) {
      k.body(blob([[[0, .4, -.1], [0, .42, .06], .34, .31, '#3b2f6b'], [[0, .36, .2], [0, .35, .3], .25, .16, '#ffe6c9'], [[0, .33, .36], [0, .32, .42], .085, .06, '#ffe6c9']], .046, .06)); k.add(ball(0, .335, .475, .045, .038, .035, INK)); k.leg(.15, .16, '#ffd1a3', { r: .075, h: .14 }); k.leg(.15, -.16, '#ffd1a3', { r: .075, h: .14, f: 1 });
      for (let i = 0; i < 74; i++) { const c = 1 - 1.55 * (i + .5) / 74, r = Math.sqrt(1 - c * c), a = i * 2.39996, d = [cos(a) * r, c, sin(a) * r]; if (d[2] > .42) continue; const l = .1 + .03 * (i % 3) + k.st * .05, q = (m) => [d[0] * (.31 + m), .41 + d[1] * (.3 + m), -.07 + d[2] * (.33 + m)]; if (i % 4 === 0) { k.add(horn([q(0), q(l * .6), q(l * .7)], .03, '#1f8f52', 4)); const p = q(l + .02), s = .05 + k.st * .012; k.glow(ball(p[0], p[1], p[2], s, s * 1.15, s, BULB[(i / 4) % 5])); } else k.add(horn([q(-.02), q(l * .6), q(l * 1.2)], .042, i % 2 ? '#5b49a3' : '#7a63cf', 4)); }
      k.both(ball(.2, .62, .17, .07, .07, .04, '#ffd1a3')); const w = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * PI * 2; w.push([sin(a) * .335, .42 + .05 * sin(a * 5), cos(a) * .16 + .02]); } k.look({ y: .45, gap: .115, e: 'dot', m: 'cat', my: .27, ms: .7, s: .92 }); k.seat = [0, .75, -.1];
    },
    /* 선물 상자 */
    seonmulkong(k) {
      const A = ['#7c5cf0', '#e02b3c', '#e02b3c'][k.st]; k.body(at(grad(sq(.37, .3, .33, 8, A), k.st ? '#ff5a6e' : '#a78bfa', k.st ? '#b3132c' : '#5b3fd0'), 0, .34, 0)); k.add(at(sq(.075, .305, .337, 9, GOLD), -.0, .34, -.004), at(sq(.375, .305, .07, 9, GOLD), 0, .34, 0)); k.base.push(k.sol[k.sol.length - 2]);
      k.add(at(rot(merge([sq(.42, .085, .38, 9, A), sq(.08, .09, .386, 9, GOLD), sq(.426, .09, .075, 9, GOLD)]), -.13, 0, .05), 0, .73, -.04)); k.add(at(bow(1.75 * Math.sqrt(k.G), '#fde047'), 0, .9, -.03)); k.glow(at(sq(.33, .02, .28, 9, '#fff2a8'), 0, .645, .02)); if (k.st) for (const [x, y, z, c] of [[-.28, .95, .1, '#ffffff'], [.3, 1.02, 0, '#fde68a'], [.12, 1.16, -.1, '#ffffff']]) k.glow(at(star(.06, .035, c), x, y, z));
      k.both(k.stick(star(.06, .02, '#ffffff'), .27, .16, .004, 1)); k.arm(.36, .36, .05, k.st ? '#ff8fa0' : '#c4b5fd', { r: .06, l: .13, up: k.st > 0 }); k.leg(.17, .05, k.st ? '#a8152b' : '#4c35a8', { r: .085, h: .12 }); k.look({ y: .4, gap: .175, e: k.st ? 'star' : 'dot', m: 'open', flat: 1 }); k.seat = [0, .85, 0]; k.hop = .8;
    },
    /* 황금 방울 */
    ttallangi(k) {
      k.body(at(grad(lathe([[0, .02], [.2, .02], [.46, .02], [.5, .07], [.45, .15], [.39, .32], [.35, .56], [.24, .74], [0, .82]], GOLD, 44), '#ffe27a', '#e89a16'), 0, .14, 0)); k.add(at(ring(.485, .036, '#fff0b0'), 0, .215, 0), at(ring(.375, .02, '#d98a12'), 0, .52, -.0), at(rot(tint(new T.TorusGeometry(.085, .026, 8, 22), '#d98a12'), 0), 0, 1.0, 0)); k.swing.push({ g: merge([ball(0, -.12, 0, .115, .115, .115, '#c2410c'), ball(-.03, -.09, .09, .03, .03, .02, '#fdba74')]), p: [0, .22, .02], arm: 1 });
      k.add(at(bow(1.35 * Math.sqrt(k.G), RED), 0, .97, .1)); k.both(at(rot(leaf(.24 * k.G, GREEN, '#5fd08a'), .3, 0, -1.1), .08, .98, .02)); k.add(ball(-.05, 1.05, .12, .035, .035, .035, '#ff5a6e'), ball(.05, 1.05, .12, .035, .035, .035, '#ff5a6e')); if (k.st) for (const s of [-1, 1]) k.glow(at(rot(tint(new T.TorusGeometry(.2, .018, 6, 18, 1.5), '#fff2a8'), 0, 0, s > 0 ? -.75 : PI - .75), s * .42, .56, 0));
      k.look({ y: .5, gap: .15, e: k.st ? 'happy' : 'dot', m: 'open' }); k.leg(.2, .02, '#d98a12', { r: .085, h: .13 }); k.seat = [0, .95, -.1]; k.hop = .7;
    },
    /* 양말 속 아기 고양이 */
    yangmalnyang(k) {
      const c = (p) => (p[1] > .02 && Math.floor((p[1] + .02) / .105) % 2 ? hex('#ffffff') : null); k.body(blob([[[0, .5, -.06], [0, .24, -.06], .25, .235, RED], [[0, .2, -.05], [0, .19, .2], .2, .19, RED]], .042, .08, (p, q) => (p[2] > .22 ? hex(GREEN) : p[2] < -.2 && p[1] < .22 ? hex(GREEN) : c(p)))); k.add(at(tint(new T.TorusGeometry(.245, .075, 12, 34), SNOW).rotateX(PI / 2), 0, .55, -.06));
      const A = '#ffb765', y = .84; const h = blob([[[-.05, y, 0], [.05, y, 0], .265, .265, A], [[-.045, y - .09, .2], [.045, y - .09, .2], .09, .09, '#fff3df'], [[-.15, y - .1, .08], [.15, y - .1, .08], .14, .14, '#fff3df']], .046, .07, (p) => (p[1] > y + .08 && p[2] > -.2 && sin(p[0] * 38 + PI / 2) > .7 ? hex('#e07a2a') : null)); k.body(h); k.both(at(rot(coneEar(.105, .2, .06, A), -.08, 0, -.38), .17, y + .19, 0)); k.both(at(rot(coneEar(.06, .13, .03, '#ffc2cf'), -.08, 0, -.38), .17, y + .195, .045));
      k.both(at(ball(0, 0, 0, .07, .055, .065, '#fff3df'), .13, .62, .17)); k.add(k.stick(ball(0, 0, 0, .03, .022, .02, '#ff6f8f'), 0, y - .055, .004)); if (k.st) { k.add(at(rot(hat(.72), 0, 0, -.25), .04, y + .24, -.02)); k.add(at(sq(.07, .07, .07, 6, '#5b8cff'), -.2, .68, -.2), at(rot(star(.1, .04, '#fde047'), 0, 0, .3), .2, .72, -.2)); }
      const P = []; for (let i = 0; i < 8; i++) P.push([.02 * i, i * .05, -.02 - .03 * sin(i * .7)]); k.tail(rope(P, .035, A, 24), -.12, .58, -.24); k.look({ y: y + .05, gap: .135, e: k.st ? 'happy' : 'big', c: '#4fb36a', m: 'cat', my: y - .1, ms: .8 }); k.seat = [0, 1.02, -.08]; k.hop = 1;
    },
    /* 지팡이 사탕 */
    jipangkaen(k) {
      const P = []; for (let i = 0; i <= 8; i++) P.push([0, .12 + i * .1, 0]); for (let i = 1; i <= 9; i++) { const a = i / 9 * PI * 1.06; P.push([.21 - cos(a) * .21, .92 + sin(a) * .23, 0]); } const cv = new T.CatmullRomCurve3(P.map((p) => new T.Vector3(...p))), g = new T.TubeGeometry(cv, 120, .145, 20, false), n = tint(g, SNOW), cl = n.attributes.color, a = hex(RED), b = hex('#2fae66'); for (let i = 0; i <= 120; i++) for (let j = 0; j <= 20; j++) { const u = ((i / 120 * 7.5 + j / 20) % 1); const q = u < .42 ? a : u > .6 && u < .7 ? b : null; if (q) cl.setXYZ(i * 21 + j, ...q); } const e = P[P.length - 1]; k.body(n); k.add(ball(...P[0], .145, .13, .145, SNOW), ball(...e, .145, .145, .145, RED));
      k.add(at(sq(.19, .15, .05, 2.4, '#fff7f2'), 0, .56, .115)); k.base.push(k.sol[k.sol.length - 1]); k.add(at(bow(1.25, GREEN), 0, .31, .16), at(bell(.8), 0, .26, .22)); k.look({ y: .59, gap: .075, s: .8, e: 'dot', m: 'smile', flat: 1 }); k.arm(.42, .13, .03, RED, { r: .05, l: .15, up: 1 }); k.leg(.1, .04, '#2fae66', { r: .085, h: .13 }); k.seat = [.05, 1.1, -.1]; k.hop = 1;
    },
    /* 눈송이 꼬리 여우 */
    nunsongyeou(k) {
      quad(k, { a: '#eaf4ff', b: '#ffffff', foot: '#7fb2ee', cheek: '#ffffff', head: .32, w: .22, face: { e: 'big', c: '#3f8cff', lash: 1, m: 'cat' }, paint: (p, c, n) => (n[1] > .55 && p[2] < 0 ? hex('#bfdcff') : null) }); const [, y, z] = k.H; k.both(at(rot(coneEar(.125, .36, .07, '#eaf4ff'), -.1, 0, -.35), .19, y + .2, z - .04)); k.both(at(rot(coneEar(.07, .24, .035, '#8fc0ff'), -.1, 0, -.35), .19, y + .205, z + .01));
      const L = [], q = [[0, 0, 0], [0, .06, -.2], [0, .24, -.38], [0, .5, -.42], [0, .72, -.32]], r = [.075, .15, .2, .17, .04]; for (let i = 0; i < 4; i++) L.push([q[i], q[i + 1], r[i] * (1 + k.st * .04), r[i + 1], i > 1 ? '#8fc0ff' : '#ffffff']); k.tail(blob(L, .05, .05), 0, .48, -.32); k.glow(at(flake(.2 * k.G, .017, '#7fe3ff'), 0, 1.0, -.62)); k.glow(k.stick(flake(.075, .009, '#5fc8ff'), 0, y + .2, .012, .3)); k.add(at(ring(.2, .055, '#ffffff'), 0, y - .3, z - .08)); k.glow(at(sc(tint(new T.OctahedronGeometry(.055), '#7fe3ff'), .8, 1.3, .6), 0, y - .36, z + .14));
    },
    /* 포인세티아 아기 용 */
    poinryong(k) {
      dragon(k, { a: '#2f9e5f', b: '#fff3c9', m: '#e02b3c', band: '#ffe08a', face: { e: 'big', c: '#e8a317' } }); const [, y, z] = k.H; for (let i = 0; i < 9; i++) { const a = i * 2 * PI / 9; const s = (i % 2 ? .24 : .3) * Math.sqrt(k.G); k.add(at(rot(leaf(s, i % 2 ? '#c4162e' : '#ef3347', '#ff7a86'), .75, 0, -a), sin(a) * .14, y - .2 + cos(a) * .06, z - .14)); }
      const P = []; for (let i = 0; i < 6; i++) P.push(rot(leaf(.21, i % 2 ? '#c4162e' : '#ef3347', '#ff7a86'), 1.1, 0, 0).rotateY(i * PI / 3)); k.add(at(merge(P), 0, y + .27, z - .05)); for (let i = 0; i < 4; i++) k.glow(ball(sin(i * 1.6) * .035, y + .32, z - .05 + cos(i * 1.6) * .035, .026, .026, .026, '#fde047')); const w = rot(leaf(.5 * k.G, '#1f8f52', '#7fdc9a'), 0, PI / 2, -1.0); k.wing(w, .14, .62, -.14, { rest: .1 }); k.tail(merge([0, 1, 2].map((i) => rot(leaf(.17, '#ef3347', '#ff7a86'), -1.3 + 0, (i - 1) * .8, 0))), 0, .26, -.74);
    },
  };
}
