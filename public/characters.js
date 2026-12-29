// Nhân vật: sáu con thú và người (nam, nữ) mặc đồ theo tủ đồ.
import * as T from 'three';
import { add, mat, bake, BALL, CONE, CYL, BOX } from './kit.js';
import { HUMAN } from './board.js';
import { SKIN, HAIRC, CLOTH, cleanLook } from './wardrobe.js';

const PI = Math.PI;
function base(color) {
  const g = new T.Group(), body = new T.Group(); g.add(body); g.userData.body = body;
  add(g, CYL, color, 0, .025, 0, [.32, .05, .32]); return [g, body];
}
function animal(av, color) {
  const [g, body] = base(color);
  const main = ['#a9b4dc', '#fff4f7', '#a9714b', '#ffd93d', '#6cc551', '#ff7a3d'][av];
  const pale = ['#f4f6ff', '#ffd3df', '#ecd0b4', '#fff3b8', '#dff5c8', '#fff3e6'][av], M = mat(main), L = mat(pale), K = mat('#33203a');
  add(body, BALL, M, 0, .3, 0, [.27, .3, .24]); add(body, BALL, L, 0, .28, .07, [.19, .22, .19]); add(body, BALL, M, 0, .74, .02, [.32, .28, .28]);
  for (const s of [-1, 1]) {
    add(body, BALL, M, s * .13, .05, .08, [.1, .07, .14]); add(body, BALL, M, s * .27, .36, .06, [.07, .13, .08], [0, 0, s * .6]);
    if (av !== 4) { add(body, BALL, K, s * .12, .78, .265, [.042, .055, .03]); add(body, BALL, '#ffffff', s * .12 + .014, .8, .292, [.015, .018, .01]); }
    add(body, BALL, '#ff8fa3', s * .2, .68, .22, [.05, .032, .03]);
    if (av === 0 || av === 5) { add(body, CONE, M, s * .19, 1.01, 0, [.11, .24, .08], [0, 0, -s * .3]); add(body, CONE, av ? '#5a3226' : '#ff9fb2', s * .185, .99, .045, [.06, .15, .05], [0, 0, -s * .3]); }
    if (av === 1) { add(body, BALL, M, s * .12, 1.18, 0, [.075, .27, .06], [0, 0, -s * .15]); add(body, BALL, '#ff9fb8', s * .12, 1.18, .045, [.04, .2, .03], [0, 0, -s * .15]); }
    if (av === 2) { add(body, BALL, M, s * .23, .97, 0, [.1, .1, .07]); add(body, BALL, L, s * .23, .97, .05, [.055, .055, .04]); }
    if (av === 4) { add(body, BALL, M, s * .16, .98, .1, [.12, .12, .11]); add(body, BALL, '#ffffff', s * .16, 1, .17, [.08, .085, .06]); add(body, BALL, K, s * .16, 1, .222, [.045, .05, .03]); }
  }
  if (av === 3) { add(body, BALL, '#ff8a1f', 0, .69, .33, [.12, .045, .13]); add(body, CONE, M, 0, 1.05, 0, [.05, .16, .05], [-.4, 0, 0]); }
  else if (av === 4) add(body, new T.TorusGeometry(.11, .014, 8, 20, PI), K, 0, .73, .285, [1, .6, 1], [.1, 0, PI]);
  else { add(body, BALL, L, 0, .67, .25, [.12, .085, .07]); add(body, BALL, av === 1 ? '#ff7f9c' : '#33203a', 0, .71, .315, [.035, .026, .02]); }
  if (av === 0) add(body, new T.TorusGeometry(.16, .045, 8, 16, 4), M, .2, .3, -.24, [1, 1, 1], [0, 1.2, 0]);
  if (av === 5) { add(body, BALL, M, 0, .32, -.32, [.12, .12, .22], [.5, 0, 0]); add(body, BALL, '#ffffff', 0, .43, -.48, [.08, .08, .11], [.5, 0, 0]); }
  if (av === 1) add(body, BALL, '#ffffff', 0, .22, -.24, [.09, .09, .09]);
  add(body, new T.TorusGeometry(.2, .06, 10, 24), color, 0, .52, .01, [1, 1, 1], [PI / 2, 0, 0]);
  add(body, BOX, color, .13, .4, .23, [.1, .2, .04], [-.15, 0, .15]);
  return g;
}

const ring = (r, t, arc = PI * 2) => new T.TorusGeometry(r, t, 8, 24, arc);
const tube = (a, b, h) => new T.CylinderGeometry(a, b, h, 22);
const CAP = new T.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI * .52);

function human(raw, color) {
  const l = cleanLook(raw), [g, B] = base(color), girl = l.g === 1;
  const skin = SKIN[l.skin], hair = HAIRC[l.hairc], tc = CLOTH[l.topc], bc = CLOTH[l.botc], sc = CLOTH[l.shoec], hc = CLOTH[l.hatc], gold = '#f5c542', dark = '#33203a', white = '#ffffff';
  const p = (geo, c, x, y, z, s, r) => add(B, geo, c, x, y, z, s, r), both = f => { f(-1); f(1); };
  const skirt = (c, r, top, len) => p(tube(.14, r, len), c, 0, top - len / 2, 0);
  const legs = (c, r = .062) => both(s => p(CYL, c, s * .078, .16, 0, [r, .26, r]));
  const arms = (c, wide = 0, bare = 0) => both(s => {
    p(CYL, bare ? skin : c, s * .205, .42, .02, [.04, .26, .04], [0, 0, s * .42]);
    if (bare) p(CYL, c, s * .175, .49, .02, [.056, .12, .056], [0, 0, s * .42]);
    if (wide) p(tube(.05, .105, .22), c, s * .225, .39, .02, [1, 1, .8], [0, 0, s * .42]);
    p(BALL, skin, s * .262, .295, .02, [.046, .046, .046]);
  });
  const torso = (c, low = .15) => { p(tube(.115, low, .3), c, 0, .42, 0, [1, 1, .85]); p(BALL, c, 0, .56, 0, [.135, .05, .11]); };
  const collar = c => both(s => p(BOX, c, s * .035, .535, .105, [.035, .1, .02], [-.2, 0, s * .5]));
  const belt = (c, y = .3, r = .148) => p(ring(r, .022), c, 0, y, 0, [1, .87, 1.4], [PI / 2, 0, 0]);

  // Thân và quần áo
  let shoe = l.shoe, shoeC = sc;
  switch (l.set) {
    case 1: legs(white, .068); torso(tc); arms(tc); p(tube(.145, .17, .34), tc, 0, .27, 0, [1, 1, .62]); p(ring(.075, .022), tc, 0, .575, .01, [1, 1, 1], [PI / 2, 0, 0]); [0, 1, 2].forEach(i => p(BALL, gold, .05 + i * .022, .53 - i * .05, .108 + i * .004, [.012, .012, .01])); p(BALL, gold, 0, .2, .108, [.045, .045, .01]); break;
    case 2: skirt(white, .23, .33, .28); torso(tc); skirt(tc, .2, .34, .2); arms(tc, 1); collar(white); belt(gold, .33); p(BOX, gold, .02, .2, .175, [.035, .22, .02], [-.16, 0, 0]); break;
    case 3: torso(tc); p(tube(.14, .165, .32), tc, 0, .2, 0, [1, 1, .9]); arms(tc, 1); collar(white); p(CYL, CLOTH[l.botc], 0, .36, 0, [.148, .1, .128]); p(BOX, gold, 0, .36, .128, [.06, .03, .02]); p(BOX, CLOTH[l.botc], 0, .39, -.15, [.17, .13, .06]); [[-.08, .16], [.07, .22], [.02, .1], [-.05, .27]].forEach(([x, y]) => p(BALL, white, x, y, .147, [.02, .02, .01])); break;
    case 4: legs('#3d5a94', .07); torso('#c94a3b'); arms('#c94a3b'); p(tube(.125, .158, .24), '#7a4a2f', 0, .43, -.012, [1, 1, .88]); p(BOX, '#c94a3b', 0, .44, .118, [.1, .26, .03]); belt('#4a2b1c', .29); p(BALL, gold, 0, .29, .14, [.03, .025, .015]); p(ring(.1, .035), '#ffd23f', 0, .555, .02, [1, 1, 1], [PI / 2 + .2, 0, 0]); shoe = 1; shoeC = '#7a4a2f'; break;
    case 5: if (girl) { torso(white); arms(white, 1); skirt('#d42e3a', .25, .46, .4); p(tube(.128, .14, .1), '#d42e3a', 0, .47, 0, [1, 1, .9]); p(ring(.235, .016), gold, 0, .085, 0, [1, 1, 1], [PI / 2, 0, 0]); p(BOX, gold, 0, .32, .165, [.035, .36, .02], [-.27, 0, 0]); } else { legs(dark, .07); torso('#d42e3a', .17); arms('#d42e3a', 1); belt(gold, .3, .16); p(BOX, gold, .05, .5, .11, [.03, .13, .02]); } shoe = 1; shoeC = '#8f1f2b'; break;
    case 6: if (girl) { torso(white); arms(white, 0, 1); skirt(white, .31, .36, .32); p(ring(.29, .02), '#ffe3ec', 0, .07, 0, [1, 1, 1], [PI / 2, 0, 0]); belt('#ffb6cc', .35, .14); p(tube(.1, .24, .55), '#fff6fa', 0, .72, -.2, [1, 1, .3]); } else { legs('#2c2a3a', .07); torso('#2c2a3a'); arms('#2c2a3a'); p(BOX, white, 0, .47, .108, [.085, .2, .02], [-.08, 0, 0]); both(s => p(CONE, '#d42e3a', s * .03, .545, .125, [.022, .045, .015], [0, 0, s * PI / 2])); } break;
    default: {
      const b = l.bot;
      if (b === 0) legs(bc, .068); else if (b === 1) { legs(skin, .052); both(s => p(CYL, bc, s * .078, .245, 0, [.076, .1, .076])); } else if (b === 2) { legs(bc); both(s => p(tube(.066, .1, .24), bc, s * .085, .17, 0)); } else legs(skin, .05);
      if (b < 3) p(CYL, bc, 0, .285, 0, [.152, .06, .13]);
      if (b === 3) skirt(bc, .25, .34, .18); if (b === 5) skirt(bc, .22, .34, .29);
      if (b === 4) { skirt(bc, .215, .34, .16); for (let i = 0; i < 14; i++) { const a = i * PI / 7; p(BOX, bc, Math.sin(a) * .188, .245, Math.cos(a) * .188, [.02, .15, .03], [0, a, 0]); } }
      const t = l.top; torso(tc); arms(tc, 0, t === 0 || t === 5);
      if (t === 1) { collar(white); [0, 1, 2].forEach(i => p(BALL, tc === white ? '#9aa3c7' : white, 0, .5 - i * .07, .115 + i * .007, [.012, .012, .008])); }
      if (t === 2) { p(ring(.105, .042), tc, 0, .565, -.02, [1, 1, 1], [PI / 2 - .25, 0, 0]); p(BOX, tc, 0, .355, .12, [.15, .08, .03]); both(s => p(CYL, white, s * .035, .49, .125, [.007, .1, .007])); }
      if (t === 3) { p(BOX, tc === white ? '#9aa3c7' : white, 0, .43, .112, [.085, .28, .03], [-.12, 0, 0]); collar(tc); }
      if (t === 4) [.35, .43, .51].forEach((y, i) => p(ring(.147 - i * .012, .014), tc === white ? '#e0364a' : white, 0, y, 0, [1, .87, 1], [PI / 2, 0, 0]));
      if (t === 5) { p(ring(.12, .035), tc, 0, .555, 0, [1, .9, 1], [PI / 2, 0, 0]); for (let i = 0; i < 9; i++) p(BALL, tc, Math.sin(i * .7) * .13, .535, Math.cos(i * .7) * .11, [.036, .03, .03]); }
    }
  }
  // Giày
  both(s => {
    if (shoe === 0) { p(BALL, shoeC, s * .08, .065, .035, [.064, .048, .105]); p(BALL, white, s * .08, .04, .035, [.07, .022, .112]); }
    if (shoe === 1) { p(BALL, shoeC, s * .08, .06, .035, [.066, .048, .105]); p(CYL, shoeC, s * .08, .13, 0, [.076, .14, .076]); }
    if (shoe === 2) { p(BALL, shoeC, s * .08, .06, .05, [.05, .03, .09]); p(CYL, shoeC, s * .08, .05, -.04, [.015, .06, .015]); }
    if (shoe === 3) { p(BALL, skin, s * .08, .06, .035, [.055, .035, .095]); p(BALL, shoeC, s * .08, .035, .035, [.066, .016, .108]); p(BOX, shoeC, s * .08, .088, .06, [.11, .018, .03]); }
  });
  // Đầu và mặt
  p(CYL, skin, 0, .59, 0, [.055, .08, .055]); p(BALL, skin, 0, .81, 0, [.25, .235, .235]);
  both(s => {
    p(BALL, dark, s * .092, .8, .222, [.032, .044, .018]); p(BALL, white, s * .092 + .011, .817, .24, [.012, .014, .006]);
    p(BALL, '#ff8fa3', s * .15, .735, .19, [.04, .024, .02]); p(BOX, hair, s * .092, .875, .215, [.065, .014, .02], [0, s * .3, girl ? -s * .12 : s * .1]);
    p(BALL, skin, s * .245, .79, 0, [.035, .05, .035]);
    if (girl) both(k => p(BOX, dark, s * (.12 + k * .012), .828 + k * .008, .222, [.03, .009, .012], [0, 0, s * (.6 + k * .2)]));
  });
  p(BALL, skin, 0, .765, .235, [.02, .016, .018]); p(ring(.034, .009, PI), '#b8384e', 0, .73, .224, [1, .8, 1], [0, 0, PI]);
  // Tóc
  const flat = [1, 2, 3, 4, 5].includes(l.hat), H = (x, y, z, ...s) => p(BALL, hair, x, y, z, s.length > 1 ? s : [s[0], s[0], s[0]]);
  p(CAP, hair, 0, .815, -.012, [.268, .255, .258], [-.3, 0, 0]); H(0, .8, -.09, .245, .215, .185);
  if (l.hair !== 1) [-.13, -.045, .045, .13].forEach((x, i) => H(x, .945 - Math.abs(x) * .3, .185 - Math.abs(x) * .4, .062, .05, .04));
  if (l.hair === 1 && !flat) [-.12, -.04, .04, .12].forEach((x, i) => p(CONE, hair, x, 1.06, .1 - Math.abs(x) * .3, [.065, .17, .07], [.35, 0, -x * 2.5]));
  if (l.hair === 2) for (let i = 0; i < 16; i++) { const a = i * 2.4, y = flat ? .78 + (i % 4) * .05 : .8 + (i % 5) * .062, r = .27 * Math.sqrt(Math.max(.1, 1 - ((y - .8) / .29) ** 2)); if (Math.cos(a) < .55 || y > .95) H(Math.sin(a) * r, y, Math.cos(a) * r * .9 - .02, .075); }
  if (l.hair === 3) { H(0, .62, -.13, .235, .29, .11); both(s => H(s * .215, .66, .02, .055, .2, .075)); }
  if (l.hair === 4) { H(0, .93, -.27, .08); H(0, .73, -.32, .085, .2, .075); p(ring(.05, .02), hc, 0, .9, -.27, [1, 1, 1], [1, 0, 0]); }
  if (l.hair === 5) { both(s => H(s * .19, flat ? .72 : 1.02, flat ? -.12 : -.02, .1)); both(s => H(s * .225, .72, .04, .04, .11, .05)); }
  // Mũ
  switch (l.hat) {
    case 1: p(new T.ConeGeometry(.38, .25, 28), '#f0d59a', 0, 1.06, 0); [.34, .25, .16].forEach((r, i) => p(ring(r, .006), '#c9a45c', 0, .955 + i * .058, 0, [1, 1, 1], [PI / 2, 0, 0])); both(s => p(CYL, '#ff8fb5', s * .2, .77, .1, [.008, .33, .008], [0, 0, s * .32])); break;
    case 2: p(CAP, hc, 0, .86, -.01, [.285, .25, .275]); p(BALL, hc, 0, .885, .27, [.17, .02, .15], [.12, 0, 0]); p(BALL, white, 0, .985, .235, [.05, .045, .02], [-.5, 0, 0]); break;
    case 3: p(CAP, hc, 0, .86, -.01, [.285, .29, .275]); p(ring(.268, .04), white, 0, .89, -.01, [1, .96, 1], [PI / 2, 0, 0]); p(BALL, white, 0, 1.17, -.01, [.07, .07, .07]); break;
    case 4: p(CYL, '#8a5630', 0, .945, 0, [.42, .025, .34]); both(s => p(BALL, '#8a5630', s * .39, .965, 0, [.06, .035, .24])); p(tube(.17, .23, .2), '#8a5630', 0, 1.05, 0); p(CYL, hc, 0, .98, 0, [.233, .035, .233]); break;
    case 5: p(CYL, '#8d7466', 0, 1.0, 0, [.29, .18, .28]); p(BALL, '#6f584c', 0, 1.08, 0, [.27, .08, .26]); p(BOX, '#a68c7d', 0, 1.0, .27, [.3, .16, .05]); p(BALL, gold, 0, 1.0, .305, [.032, .032, .012]); both(s => p(BALL, '#8d7466', s * .275, .8, -.01, [.06, .15, .1])); break;
    case 6: p(tube(.165, .145, .08), gold, 0, 1.06, 0); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7; p(CONE, gold, Math.sin(a) * .148, 1.14, Math.cos(a) * .148, [.04, .12, .03]); p(BALL, i % 2 ? '#e0364a' : '#55b8ef', Math.sin(a) * .162, 1.065, Math.cos(a) * .162, [.02, .02, .02]); } break;
    case 7: both(s => p(CONE, hc, s * .09 + .08, 1.06, .06, [.085, .17, .05], [0, 0, s * PI / 2])); p(BALL, hc, .08, 1.06, .075, [.038, .042, .04]); break;
    case 8: both(s => { p(CONE, hc, s * .16, 1.07, 0, [.085, .18, .05], [0, 0, -s * .25]); p(CONE, '#ffc4d4', s * .16, 1.055, .03, [.05, .11, .03], [0, 0, -s * .25]); }); break;
  }
  // Trang sức, phụ kiện
  const has = i => l.acc >> i & 1;
  if (has(1)) { both(s => p(BALL, '#1d1a26', s * .092, .805, .238, [.072, .055, .018], [0, s * .2, 0])); p(BOX, '#1d1a26', 0, .82, .25, [.06, .014, .014]); }
  else if (has(0)) { both(s => p(ring(.058, .009), '#7a4a2f', s * .092, .8, .246, [1, 1, 1], [0, s * .2, 0])); p(BOX, '#7a4a2f', 0, .81, .258, [.05, .011, .011]); }
  if (has(2)) { p(ring(.098, .013), gold, 0, .565, .035, [1, 1, 1], [PI / 2 + .5, 0, 0]); p(BALL, '#e0364a', 0, .52, .13, [.024, .028, .015]); }
  if (has(3)) both(s => { p(BALL, gold, s * .268, .735, .01, [.016, .016, .016]); p(BALL, '#55b8ef', s * .27, .695, .01, [.022, .03, .022]); });
  if (has(4)) both(s => p(ring(.05, .014), gold, s * .247, .33, .02, [1, 1, 1], [PI / 2, s * .42, 0]));
  if (has(5)) { p(ring(.185, .013), '#8a5630', 0, .42, 0, [.95, 1.25, .75], [0, 0, .72]).scale.z = 9; p(BOX, '#b5713c', -.19, .27, .06, [.08, .12, .14]); p(BOX, gold, -.232, .28, .06, [.01, .03, .03]); }
  return g;
}
export function makeCharacter(who, color) {
  const g = who.av === HUMAN ? human(who.look, color) : animal(who.av, color);
  bake(g.userData.body); return g;
}
