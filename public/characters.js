// Nhân vật: sáu con thú và người (nam, nữ) mặc đồ theo tủ đồ.
import * as T from 'three';
import { add, mat, bake, BALL, CONE, CYL, BOX } from './kit.js';
import { HUMAN } from './board.js';
import { SKIN, HAIRC, CLOTH, EYES, cleanLook, isPants } from './wardrobe.js';

const PI = Math.PI;
// Chất liệu nhựa bóng: phản chiếu một phòng chụp nhỏ vẽ bằng canvas
const room = document.createElement('canvas'); room.width = 256; room.height = 128;
{ const c = room.getContext('2d'), s = c.createLinearGradient(0, 0, 0, 128); s.addColorStop(0, '#fff'); s.addColorStop(.5, '#d9cdc6'); s.addColorStop(1, '#8a7a78'); c.fillStyle = s; c.fillRect(0, 0, 256, 128); c.filter = 'blur(3px)'; c.fillStyle = '#fff'; for (const [x, y, w, h] of [[30, 22, 44, 30], [150, 26, 30, 26], [215, 18, 24, 40]]) c.fillRect(x, y, w, h); }
const glow = new T.CanvasTexture(room); glow.mapping = T.EquirectangularReflectionMapping; glow.colorSpace = T.SRGBColorSpace;
const VINYL = new T.MeshPhysicalMaterial({ vertexColors: true, color: '#ece6e6', roughness: .42, clearcoat: .55, clearcoatRoughness: .22, envMap: glow, envMapIntensity: .26 });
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

const ring = (r, t, arc = PI * 2) => new T.TorusGeometry(r, t, r < .06 ? 6 : 8, r < .06 ? 14 : 26, arc);
const tube = (a, b, h) => new T.CylinderGeometry(a, b, h, 26);
const HI = new T.SphereGeometry(1, 34, 22), MID = new T.SphereGeometry(1, 14, 10), SEED = new T.SphereGeometry(1, 7, 5), CAP = new T.SphereGeometry(1, 40, 18, 0, PI * 2, 0, PI * .5);
// Mũ trùm kín đầu, chừa khoảng tròn cho khuôn mặt
const HOOD = new T.SphereGeometry(1, 40, 24, 0, PI * 2, .98, PI - .98).rotateX(PI / 2);
const HX = .335, HY = .295, HZ = .3, HC = .82; // khuôn đầu
const onFace = (x, y) => HZ * Math.sqrt(Math.max(.05, 1 - (x / HX) ** 2 - ((y - HC) / HY) ** 2));
const lathe = p => { const pts = p[0][1] > p.at(-1)[1] ? [...p].reverse() : p; return latheUp(pts); };
const latheUp = pts => new T.LatheGeometry(new T.SplineCurve(pts.map(([r, y]) => new T.Vector2(r, y))).getPoints(16), 26);
const shade = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();

// Hình in lên vải
const flat = s => new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -.25);
const HEART = (() => { const s = new T.Shape(); s.moveTo(0, -1); s.bezierCurveTo(-2, .3, -.9, 1.5, 0, .6); s.bezierCurveTo(.9, 1.5, 2, .3, 0, -1); return flat(s); })();
const STAR = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const q = i % 2 ? .48 : 1.1, a = PI / 2 + i * PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return flat(s); })();
const curve = q => new T.SplineCurve(q.map(v => new T.Vector2(...v))).getPoints(60);
const radius = pts => y => pts.reduce((a, v) => (Math.abs(v.y - y) < Math.abs(a.y - y) ? v : a)).x;

// Dáng búp bê vinyl: đầu to, thân tròn, tai lớn, mắt bóng
function human(raw, color) {
  const l = cleanLook(raw), [g, B] = base(color), girl = l.g === 1;
  const skin = SKIN[l.skin], hair = HAIRC[l.hairc], tc = CLOTH[l.topc], bc = CLOTH[l.botc], sc = CLOTH[l.shoec], hc = CLOTH[l.hatc], gold = '#f5b942', dark = '#2c2230', white = '#ffffff', leaf = '#79b843', stem = '#6b3a24';
  // khối càng nhỏ thì lưới càng thưa, cho máy yếu
  const fit = (geo, s) => { const m = s ? Math.max(...s) : 1; return geo !== HI && geo !== BALL ? geo : m < .035 ? SEED : m < .075 ? MID : m < .17 ? BALL : geo; };
  const p = (geo, c, x, y, z, s, r) => add(B, fit(geo, s), c, x, y, z, s, r), both = f => { f(-1); f(1); };
  const hood = (l.hat >= 14 && l.hat <= 16) || l.hat === 23, has = i => l.acc >> i & 1, patC = CLOTH[l.patc], patB = CLOTH[l.patbc];
  // ---- Thân
  let line = [];
  const body = (c, r = .2, low = .165) => { const q = [[0, .14], [low * .8, .15], [low, .2], [r, .31], [r * .86, .44], [.12, .56], [0, .6]]; line = curve(q); p(lathe(q), c, 0, 0, 0, [1, 1, .88]); };
  const wide = y => radius(line)(y); // bán kính thân ở độ cao y
  // In hoạ tiết quanh một khối tròn xoay R(y), từ độ cao y0 tới y1
  const print = (kind, c, R, y0, y1, flatZ = .88) => {
    if (!kind) return; const h = y1 - y0, rows = Math.max(2, Math.round(h / .072)), at = (a, y, d = 0) => { const q = R(y) + d; return [Math.sin(a) * q, y, Math.cos(a) * q * flatZ]; };
    const put = (geo, col, a, y, s, thick = .012, d = 0) => { const m = p(geo, col, ...at(a, y, d), [s, s, thick]), k = Math.atan((R(y - .02) - R(y + .02)) / .04); m.rotation.set(-k, a, 0, 'YXZ'); return m; };
    if (kind === 2 || kind === 3) for (let i = 0; i < rows; i++) { const y = y0 + (i + .5) * h / rows; p(ring(R(y) + .001, kind === 2 ? .0125 : .007), c, 0, y, 0, [1, flatZ, 1], [PI / 2, 0, 0]); }
    if (kind === 3) { for (let j = 0; j < 14; j++) { const a = j * PI / 7, v = Array.from({ length: 5 }, (_, i) => new T.Vector3(...at(a, y0 + h * i / 4, .001))); p(new T.TubeGeometry(new T.CatmullRomCurve3(v), 6, .007, 5), c, 0, 0, 0); } return; }
    if (kind === 2) return;
    for (let i = 0; i < rows; i++) for (let j = 0; j < 9; j++) {
      const a = (j + (i % 2) * .5) * PI * 2 / 9, y = y0 + (i + .5) * h / rows;
      if (kind === 1) put(BALL, c, a, y, .02);
      if (kind === 4) { for (let q = 0; q < 5; q++) { const e = q * 1.257; put(SEED, c, a + Math.sin(e) * .017 / R(y), y + Math.cos(e) * .017, .0125); } put(SEED, c === gold ? white : gold, a, y, .009, .017); }
      if (kind === 5) put(HEART, c, a, y, .019, .02); if (kind === 6) put(STAR, c, a, y, .025, .02);
      if (kind === 7) { const s = .02 + ((i * 7 + j * 5) % 4) * .003; put(SEED, shade(c, .55), a + (j % 3) * .05, y + (j % 2) * .012, s, .009); put(SEED, c, a + (j % 3) * .05, y + (j % 2) * .012, s * .55, .014); }
    }
  };
  const legs = (c, r = .078, y = .06) => both(s => p(CYL, c, s * .095, y + .09, 0, [r, .2, r]));
  const arms = (c, wide = 0, bare = 0) => both(s => {
    const R = [0, 0, s * .5]; p(BALL, c, s * .165, .485, .01, [.066, .062, .066]);
    p(new T.CapsuleGeometry(.05, .17, 6, 14), bare ? skin : c, s * .215, .4, .02, [1, 1, 1], R);
    if (bare) p(tube(.058, .072, .11), c, s * .188, .45, .015, [1, 1, 1], R);
    if (wide) p(tube(.055, .12, .2), c, s * .232, .37, .02, [1, 1, .85], R);
    p(HI, skin, s * .272, .295, .035, [.062, .066, .06]); p(BALL, skin, s * .235, .3, .075, [.024, .03, .024]);
  });
  let hem = null; // hình dáng phần dưới, để in hoạ tiết
  const gown = (c, pts, z = 1) => { hem = [radius(curve(pts)), pts, z]; p(lathe(pts), c, 0, 0, 0, [1, 1, z]); };
  const skirt = (c, r, top, len) => { const q = [[.13, top], [.17, top - len * .3], [r, top - len * .92], [r * .98, top - len]]; gown(c, q); p(lathe([[r * .98, top - len], [r * .8, top - len * .93]]), shade(c, .8), 0, 0, 0).material.side = T.DoubleSide; };
  const frill = (c, r, y, n = 14, s = .04) => { for (let i = 0; i < n; i++) { const a = i * PI * 2 / n; p(BALL, c, Math.sin(a) * r, y, Math.cos(a) * r, [s, s * .7, s]); } };
  const bow = (c, x, y, z, s, a = 0) => { both(k => p(HI, c, x + k * s * .75, y, z, [s * .75, s * .52, s * .3], [0, a, k * .35])); p(BALL, shade(c, .85), x, y, z + s * .15, [s * .28, s * .32, s * .26]); };
  const collar = c => both(s => p(BALL, c, s * .055, .515, .115, [.055, .03, .02], [-.5, 0, -s * .5]));
  const belt = (c, y = .32, r = .195) => p(ring(r, .02), c, 0, y, 0, [1, .88, 1.3], [PI / 2, 0, 0]);
  const belly = c => p(HI, c, 0, .325, .076, [.128, .15, .132]);
  const spots = (c, list) => list.forEach(([a, y, r]) => { const R = wide(y) - .004; p(BALL, c, Math.sin(a) * R, y, Math.cos(a) * R * .88, [r, r, .018], [0, a, 0]); });
  const seeds = c => { for (let i = 0; i < 48; i++) { const a = i * 2.4, y = .19 + (i % 7) * .046, R = wide(y) + .003; p(SEED, c, Math.sin(a) * R, y, Math.cos(a) * R * .88, [.011, .017, .008], [0, a, 0]); } };
  const paws = c => { both(s => { p(HI, c, s * .1, .075, .03, [.1, .07, .125]); [-1, 0, 1].forEach(i => p(SEED, dark, s * .1 + i * .045, .055, .143 - Math.abs(i) * .012, [.015, .021, .017])); }); };
  const leafCollar = () => { for (let i = 0; i < 9; i++) { const a = i * PI * 2 / 9; p(BALL, leaf, Math.sin(a) * .15, .535, Math.cos(a) * .14, [.055, .018, .085], [.45 * Math.cos(a), a, -.45 * Math.sin(a) * 0]); } };

  let shoe = l.shoe, shoeC = sc, feet = 1;
  switch (l.set) {
    case 1: legs(white, .074); body(tc, .185); arms(tc); p(lathe([[.17, .36], [.19, .2], [.205, .07]]), tc, 0, 0, 0, [1, 1, .8]).material.side = T.DoubleSide; p(ring(.12, .026), tc, 0, .555, .01, [1, 1, 1], [PI / 2, 0, 0]); [0, 1, 2].forEach(i => p(BALL, gold, .06 + i * .025, .5 - i * .05, .125 + i * .02, [.014, .014, .012])); p(BALL, gold, 0, .2, .158, [.05, .05, .012]); for (let i = 0; i < 5; i++) p(BALL, '#ff8fb5', Math.sin(i * 1.257) * .045, .2 + Math.cos(i * 1.257) * .045, .16, [.022, .022, .012]); break;
    case 2: skirt(white, .265, .36, .31); body(tc, .185); skirt(tc, .235, .38, .24); arms(tc, 1); collar(white); belt(gold, .35, .19); p(BOX, gold, .02, .22, .21, [.04, .22, .02], [-.2, 0, 0]); break;
    case 3: body(tc, .185); p(lathe([[.17, .4], [.19, .25], [.2, .075], [.17, .07]]), tc, 0, 0, 0, [1, 1, .9]); arms(tc, 1); collar(white); p(CYL, bc, 0, .36, 0, [.197, .1, .175]); p(BOX, gold, 0, .36, .172, [.07, .03, .02]); p(BOX, bc, 0, .4, -.19, [.2, .15, .07]); [[-.1, .16], [.09, .23], [.02, .11], [-.06, .26], [.13, .14]].forEach(([x, y]) => p(BALL, white, x, y, Math.sqrt(.036 - x * x) * .93, [.024, .024, .012])); break;
    case 4: legs('#3d5a94', .085); body('#c94a3b'); arms('#c94a3b'); p(lathe([[.2, .22], [.21, .31], [.184, .43], [.14, .52]]), '#7a4a2f', 0, 0, -.012, [1, 1, .9]).material.side = T.DoubleSide; p(HI, '#c94a3b', 0, .37, .075, [.085, .16, .12]); belt('#4a2b1c', .245, .195); p(BALL, gold, 0, .245, .19, [.036, .03, .018]); p(ring(.13, .038), '#ffd23f', 0, .535, .02, [1, 1, 1], [PI / 2 + .2, 0, 0]); shoe = 1; shoeC = '#7a4a2f'; break;
    case 5: if (girl) { body(white, .185); arms(white, 1); skirt('#d42e3a', .29, .46, .4); p(ring(.283, .016), gold, 0, .09, 0, [1, 1, 1], [PI / 2, 0, 0]); p(BOX, gold, 0, .27, .222, [.04, .36, .02], [-.3, 0, 0]); } else { legs(dark, .084); body('#d42e3a'); arms('#d42e3a', 1); belt(gold, .29); p(BOX, gold, .05, .44, .165, [.035, .15, .02], [-.3, 0, 0]); } shoe = 1; shoeC = '#8f1f2b'; break;
    case 6: if (girl) { body(white, .185); arms(white, 0, 1); skirt(white, .34, .38, .34); p(ring(.325, .024), '#ffe3ec', 0, .07, 0, [1, 1, 1], [PI / 2, 0, 0]); belt('#ffb6cc', .37, .178); p(tube(.14, .3, .6), '#fff6fa', 0, .75, -.3, [1, 1, .25]); } else { legs('#2c2a3a', .084); body('#2c2a3a'); arms('#2c2a3a'); p(HI, white, 0, .42, .07, [.07, .13, .1]); both(s => p(CONE, '#d42e3a', s * .035, .51, .165, [.03, .055, .02], [0, 0, s * PI / 2])); } break;
    case 7: legs(tc, .09); body(tc, .212, .19); arms(tc); belly('#fff6e2'); spots(shade(tc, .72), [[1.15, .42, .032], [1.35, .3, .042], [-1.25, .36, .038], [2.5, .35, .05], [-2.4, .28, .05]]); paws(tc); feet = 0; break;
    case 8: legs('#e33b35', .08); body('#e8403a', .235, .2); arms('#e33b35'); seeds('#ffd98a'); leafCollar(); shoe = 0; shoeC = '#d42e2e'; feet = 2; break;
    case 9: legs(skin, .072); body('#b3cc3f', .235, .21); arms('#b3cc3f', 0, 1); seeds('#d8e67c'); shoeC = '#8a4b2c'; feet = 2; break;
    case 10: legs(tc, .085); body(tc, .225, .19); arms(tc); seeds(shade(tc, .82)); shoeC = tc; feet = 2; break;
    case 11: legs(skin, .072); body('#fff1d6', .222, .2); arms('#fff1d6', 0, 1); spots(tc, [[.3, .33, .034], [-.5, .4, .026], [-.2, .24, .03], [.85, .27, .036], [-1, .28, .034], [.75, .44, .022], [1.6, .36, .03], [-1.7, .38, .03], [2.6, .3, .04], [-2.7, .4, .034]]); feet = 1; break;
    case 12: legs(skin, .07); both(s => p(CYL, white, s * .095, .13, 0, [.077, .07, .077])); body(white); arms(white, 0, 1); p(lathe([[.17, .15], [.2, .2], [.212, .31], [.19, .33]]), '#4a5168', 0, 0, 0, [1, 1, .9]); both(s => p(CYL, '#4a5168', s * .1, .19, 0, [.1, .1, .1])); p(BOX, gold, .1, .43, .148, [.05, .045, .02], [-.3, .4, .1]); p(BOX, '#ff9838', -.06, .4, .165, [.05, .04, .02], [-.2, -.2, 0]); break;
    case 13: body(tc, .185); arms(white, 0, 1); both(s => p(HI, tc, s * .185, .475, .01, [.1, .085, .09])); skirt(tc, .37, .38, .33); [0, 1, 2, 3, 4, 5].forEach(i => { const a = i * PI / 3 + .52; p(HI, shade(tc, .9), Math.sin(a) * .285, .19, Math.cos(a) * .285, [.09, .1, .05], [0, a, 0]); bow(gold, Math.sin(a - .52) * .3, .25, Math.cos(a - .52) * .3, .035, a - .52); }); frill(white, .35, .065, 20); belt(gold, .37, .178); p(HI, white, 0, .42, .09, [.075, .09, .075]); break;
    case 14: legs(white, .085); body(tc); arms(tc); collar(white); belt(gold, .28); both(s => { p(HI, gold, s * .175, .515, .01, [.075, .026, .07]); [0, 1, 2].forEach(i => p(BALL, gold, s * .05, .45 - i * .06, .15 + i * .018, [.014, .014, .012])); }); p(BOX, bc, 0, .4, .16, [.045, .4, .012], [-.1, 0, .75]).scale.y = .3; p(lathe([[.13, .54], [.23, .3], [.31, .06]]), bc, 0, 0, -.06, [1, 1, .8]).material.side = T.DoubleSide; shoe = 1; shoeC = '#33303f'; break;
    case 15: skirt(bc, .35, .47, .41); body(white, .17); p(lathe([[.17, .4], [.18, .45], [.125, .55]]), tc, 0, .005, 0, [1.04, 1, .96]); arms(tc, 1); both(s => p(BOX, white, s * .035, .505, .14, [.022, .12, .02], [-.35, 0, s * .55])); p(BOX, patC, .05, .36, .225, [.035, .24, .014], [-.35, 0, .06]); p(BOX, patC, .085, .37, .222, [.03, .19, .014], [-.35, 0, .16]); bow(patC, .05, .47, .175, .04); break;
    case 16: skirt('#33303f', .28, .36, .31); body(tc, .185); arms(tc); p(HI, white, 0, .43, .075, [.085, .12, .1]); p(lathe([[.186, .36], [.21, .24], [.235, .13]]), tc, 0, 0, -.022, [1, 1, 1]).material.side = T.DoubleSide; p(HI, '#3fae6a', 0, .3, .2, [.05, .13, .035], [-.2, 0, .08]); belt('#e0364a', .36, .186); p(HI, '#e0364a', .06, .27, .2, [.03, .1, .02], [-.2, 0, .25]); break;
    case 17: if (girl) { legs(skin, .068); body(white); skirt(tc, .28, .36, .18); } else { legs(tc, .085); body(white); } arms(white); p(lathe([[.13, .555], [.2, .47], [.205, .45]]), tc, 0, 0, 0, [1, 1, .95]).material.side = T.DoubleSide; p(ring(.198, .007), white, 0, .47, 0, [1, .95, 1], [PI / 2, 0, 0]); bow('#e0364a', 0, .455, .19, .06); both(s => p(ring(.058, .012), tc, s * .24, .355, .03, [1, 1, 1], [PI / 2, s * .5, 0])); break;
    case 18: legs('#f2f3f7', .098); body('#f2f3f7', .225, .19); arms('#f2f3f7'); p(ring(.15, .045), '#a3a8b5', 0, .535, 0, [1, .92, 1], [PI / 2, 0, 0]); p(BOX, '#d5d9e3', 0, .37, .19, [.17, .12, .05]); ['#e0364a', '#ffd23f', '#55b8ef'].forEach((c, i) => p(BALL, c, -.05 + i * .05, .385, .22, [.016, .016, .012])); p(BOX, '#33303f', 0, .345, .216, [.11, .02, .01]); both(s => { p(ring(.082, .014), tc, s * .098, .15, 0, [1, 1, 1], [PI / 2, 0, 0]); p(ring(.062, .014), tc, s * .245, .345, .03, [1, 1, 1], [PI / 2, s * .5, 0]); }); p(BOX, '#d5d9e3', 0, .38, -.24, [.26, .28, .12]); shoe = 1; shoeC = '#c3c8d4'; break;
    case 19: legs(tc, .085); body(tc); arms(tc); p(lathe([[.17, .15], [.2, .2], [.206, .27]]), bc, 0, 0, 0, [1, 1, .9]); belt(gold, .285, .198); p(STAR, gold, 0, .41, .172, [.062, .062, .05], [-.25, 0, 0]); p(lathe([[.13, .55], [.24, .32], [.33, .1]]), bc, 0, 0, -.09, [1, 1, .7]).material.side = T.DoubleSide; shoe = 1; shoeC = bc; break;
    case 20: legs(tc, .09); body(tc, .215, .19); arms(tc); belly('#fff3c9'); paws(tc); feet = 0; [[.5, .15], [.41, .2], [.31, .22], [.21, .21]].forEach(([y, z], i) => p(CONE, patC, 0, y, -z, [.045, .1, .06], [-1.35, 0, 0])); p(new T.TubeGeometry(new T.CatmullRomCurve3([[0, .22, -.14], [0, .13, -.3], [.06, .11, -.42]].map(v => new T.Vector3(...v))), 10, .055, 8), tc, 0, 0, 0); p(BALL, tc, .06, .11, -.42, [.055, .055, .055]); break;
    case 21: legs('#d42e3a', .088); body('#d42e3a', .215, .185); arms('#d42e3a'); belt('#2c2230', .29, .212); p(BOX, gold, 0, .29, .196, [.07, .055, .025]); p(BOX, white, 0, .43, .165, [.045, .2, .035], [-.28, 0, 0]); p(ring(.14, .038), white, 0, .535, 0, [1, .92, 1], [PI / 2, 0, 0]); both(s => p(ring(.06, .024), white, s * .25, .34, .03, [1, 1, 1], [PI / 2, s * .5, 0])); shoe = 1; shoeC = '#2c2230'; break;
    default: {
      const b = l.bot, pants = c => gown(c, [[.1, .15], [.17, .17], [.208, .29], [.198, .34]], .9);
      if (b === 0) legs(bc, .085); else if (b === 1) { legs(skin, .07); both(s => p(tube(.09, .102, .1), bc, s * .098, .185, 0)); } else if (b === 2) both(s => p(tube(.085, .12, .2), bc, s * .105, .155, 0));
      else if (b === 6) { legs(skin, .068, .02); both(s => { p(CYL, bc, s * .098, .175, 0, [.09, .13, .09]); p(ring(.09, .017), white, s * .098, .145, 0, [1, 1, 1], [PI / 2, 0, 0]); p(BOX, white, s * .1, .205, .165, [.045, .014, .01], [0, 0, s * .15]); }); }
      else if (b === 7) { legs(bc, .092); both(s => { p(BOX, shade(bc, .85), s * .185, .2, .06, [.05, .09, .1]); p(BOX, shade(bc, .7), s * .188, .245, .06, [.052, .025, .105]); }); }
      else if (b === 8) { legs(bc, .086); both(s => { [-.014, .014].forEach(z => p(BOX, bc === white ? '#2f4a9e' : white, s * .176, .24, .085 + z, [.014, .16, .014], [0, 0, 0])); p(ring(.078, .02), bc, s * .095, .1, 0, [1, 1, 1], [PI / 2, 0, 0]); }); }
      else if (b === 9) legs(bc, .086); else legs(skin, .068);
      const t = l.top; body(tc); arms(tc, 0, t === 0 || t === 5);
      if (isPants(b)) pants(bc);
      if (b === 3) skirt(bc, .3, .36, .2); if (b === 5) skirt(bc, .27, .36, .3);
      if (b === 4) { skirt(bc, .27, .36, .19); for (let i = 0; i < 16; i++) { const a = i * PI / 8; p(BALL, bc, Math.sin(a) * .238, .24, Math.cos(a) * .238, [.026, .095, .03], [-.35 * Math.cos(a), a, .35 * Math.sin(a)]); } }
      const bib = () => { { const w = .62, pts = Array.from({ length: 9 }, (_, i) => new T.Vector2(wide(.3 + i * .0215) + .009, .3 + i * .0215)); p(new T.LatheGeometry(pts, 14, -w, w * 2), bc, 0, 0, 0, [1, 1, .88]).material.side = T.DoubleSide; } both(s => { p(new T.TubeGeometry(new T.CatmullRomCurve3([[.075, .47, .145], [.1, .54, .05], [.09, .5, -.12], [.05, .36, -.18]].map(([x, y, z]) => new T.Vector3(x * s, y, z))), 12, .017, 6), bc, 0, 0, 0); p(BALL, gold, s * .072, .472, .158, [.018, .018, .012]); }); p(HI, shade(bc, .85), 0, .395, .163, [.05, .038, .014], [-.15, 0, 0]); };
      if (b === 9) bib();
      if (b === 10) { skirt(bc, .24, .36, .13); for (let i = 0; i < 3; i++) p(lathe([[.17, .35 - i * .02], [.33 - i * .02, .24 - i * .035], [.35 - i * .03, .225 - i * .035]]), i % 2 ? white : bc, 0, 0, 0).material.side = T.DoubleSide; frill(bc, .335, .235, 22, .03); }
      if (b === 11) { skirt(bc, .31, .36, .28); [[.21, .27], [.262, .185], [.312, .1]].forEach(([q, y], i) => frill(i % 2 ? patB : bc, q, y, 16 + i * 3, .034)); }
      if (b === 12) { gown(bc, [[.15, .36], [.26, .3], [.3, .22], [.25, .14], [.17, .12]]); p(ring(.18, .02), shade(bc, .85), 0, .125, 0, [1, 1, 1], [PI / 2, 0, 0]); }
      if (b === 13) { gown(bc, [[.16, .36], [.205, .29], [.17, .18], [.2, .12], [.31, .06]]); frill(bc, .295, .07, 20, .036); }
      if (b === 14) { skirt(bc, .285, .36, .22); bib(); }
      if (b === 15) { skirt(bc, .28, .36, .21); [0, 1, 2].forEach(i => p(BALL, gold, 0, .315 - i * .055, .19 + i * .03, [.018, .018, .014])); both(s => p(BOX, shade(bc, .82), s * .11, .25, .205, [.07, .05, .015], [-.45, s * .45, 0])); }
      const alt = tc === white ? '#ff9838' : white;
      if (t === 0 && !l.pat) { p(BALL, alt, .06, .43, .152, [.03, .03, .014], [-.3, .3, 0]); }
      if (t === 1) { collar(white); [0, 1, 2].forEach(i => p(BALL, alt, 0, .47 - i * .05, .145 + i * .018, [.013, .013, .01])); }
      if (t === 2) { p(ring(.145, .05), tc, 0, .545, -.03, [1, 1, 1], [PI / 2 - .25, 0, 0]); p(HI, shade(tc, .88), 0, .36, .1, [.1, .055, .09]); both(s => p(CYL, white, s * .04, .46, .15, [.008, .11, .008], [-.3, 0, 0])); }
      if (t === 3) { p(HI, alt, 0, .4, .07, [.075, .17, .115]); collar(tc); }
      if (t === 4) [.36, .43, .5].forEach((y, i) => p(ring([.2, .176, .14][i], .015), alt, 0, y, 0, [1, .88, 1], [PI / 2, 0, 0]));
      if (t === 6) { collar(tc); p(BOX, alt, 0, .47, .15, [.035, .1, .014], [-.35, 0, 0]); p(BALL, alt, .09, .44, .137, [.018, .018, .01]); }
      if (t === 7) { p(lathe([[.206, .32], [.206, .36], [.182, .45], [.155, .5]]), patC, 0, 0, 0, [1, 1, .9]).material.side = T.DoubleSide; collar(tc); both(s => p(BOX, alt, s * .04, .465, .165, [.014, .11, .014], [-.3, 0, s * .4])); [.33, .35].forEach(y => p(ring(.207, .006), alt, 0, y, 0, [1, .9, 1], [PI / 2, 0, 0])); }
      if (t === 8) { p(HI, alt === white ? white : '#33303f', 0, .42, .066, [.06, .16, .11]); both(s => { p(BOX, shade(tc, 1.25), s * .075, .48, .145, [.06, .1, .02], [-.35, s * .3, s * .6]); p(BOX, '#d5d9e3', s * .07, .37, .178, [.008, .14, .01], [-.05, 0, s * .1]); p(BALL, '#d5d9e3', s * .18, .53, .03, [.02, .02, .02]); }); p(ring(.2, .015), shade(tc, .8), 0, .315, 0, [1, .9, 1], [PI / 2, 0, 0]); p(BOX, '#d5d9e3', 0, .315, .182, [.05, .035, .015]); }
      if (t === 9) { p(HI, white, 0, .44, .07, [.07, .12, .1]); p(BOX, patC, 0, .43, .172, [.03, .14, .012], [-.2, 0, 0]); both(s => { p(BOX, shade(tc, .85), s * .062, .44, .155, [.04, .17, .02], [-.28, s * .2, s * .32]); }); [0, 1].forEach(i => p(BALL, gold, 0, .335 - i * .035, .2, [.014, .014, .01])); p(BOX, patC, .11, .45, .13, [.04, .02, .012], [0, .6, .1]); }
      if (t === 10) { [.33, .4, .47, .53].forEach((y, i) => p(ring([.182, .175, .155, .125][i], .044), tc, 0, y, 0, [1, .9, 1], [PI / 2, 0, 0])); both(s => [0, 1, 2].forEach(i => p(BALL, tc, s * (.18 + i * .032), .455 - i * .062, .02, [.068, .046, .066], [0, 0, s * .5]))); p(BOX, alt, 0, .42, .205, [.012, .22, .014], [-.12, 0, 0]); }
      if (t === 11) { p(lathe([[.13, .555], [.205, .465], [.208, .45]]), patC, 0, 0, 0, [1, 1, .95]).material.side = T.DoubleSide; p(ring(.2, .007), white, 0, .468, 0, [1, .95, 1], [PI / 2, 0, 0]); bow(alt, 0, .45, .195, .05); }
      if (t === 12) { both(s => { p(new T.CapsuleGeometry(.055, .15, 5, 12), patC, s * .215, .4, .02, [1, 1, 1], [0, 0, s * .5]); p(BALL, patC, s * .165, .485, .01, [.07, .066, .07]); }); [0, 1, 2, 3].forEach(i => p(BALL, white, 0, .49 - i * .05, .14 + i * .017, [.012, .012, .01])); p(ring(.2, .018), patC, 0, .32, 0, [1, .9, 1], [PI / 2, 0, 0]); p(STAR, patC, .08, .43, .158, [.036, .036, .03], [-.25, .45, 0]); }
      if (t === 13) { bow(patC, 0, .455, .175, .1); both(s => p(HI, patC, s * .035, .37, .19, [.022, .06, .014], [-.1, 0, s * .25])); both(s => p(HI, tc, s * .185, .47, .01, [.09, .08, .085])); }
      if (t === 14) { p(lathe([[.125, .565], [.24, .44], [.315, .27]]), patC, 0, 0, 0, [1, 1, .95]).material.side = T.DoubleSide; p(ring(.313, .014), gold, 0, .275, 0, [1, .95, 1], [PI / 2, 0, 0]); p(BALL, gold, 0, .52, .165, [.024, .024, .02]); }
      if (hem) { const ys = hem[1].map(q => q[1]); print(l.patb, patB, hem[0], Math.min(...ys) + (isPants(b) ? .035 : .02), Math.max(...ys) - (isPants(b) ? .01 : .06), hem[2]); }
      if (t === 5) for (let i = 0; i < 12; i++) p(BALL, tc, Math.sin(i * PI / 6) * .15, .525, Math.cos(i * PI / 6) * .135, [.05, .034, .045]);
    }
  }
  if ([1, 2, 3, 10].includes(l.set) || (l.set === 0 && ![7, 8, 10, 14].includes(l.top))) print(l.pat, patC, wide, .35, .53);
  // ---- Giày
  const frill2 = (x, y) => { for (let i = 0; i < 9; i++) p(BALL, '#fff6ea', x + Math.sin(i * .7) * .09, y, Math.cos(i * .7) * .09, [.04, .034, .04]); };
  if (feet) both(s => {
    const x = s * .1;
    if (feet === 2) { p(HI, shoeC, x, .075, .03, [.1, .068, .13]); return; }
    if (shoe === 0) { p(HI, shoeC, x, .085, .035, [.098, .068, .13]); p(CYL, white, x, .045, .035, [.1, .035, .133]); p(BALL, white, x, .115, .1, [.045, .02, .035], [.5, 0, 0]); }
    if (shoe === 1) { p(HI, shoeC, x, .08, .035, [.098, .07, .128]); p(CYL, shoeC, x, .15, 0, [.094, .13, .094]); p(ring(.09, .016), shade(shoeC, .8), x, .21, 0, [1, 1, 1], [PI / 2, 0, 0]); }
    if (shoe === 2) { p(HI, shoeC, x, .075, .045, [.08, .048, .115]); p(BALL, white, x, .115, .1, [.028, .018, .02]); }
    if (shoe === 4) { p(HI, shoeC, x, .085, .035, [.098, .068, .13]); p(CYL, white, x, .045, .035, [.1, .035, .133]); p(CYL, shoeC, x, .16, -.005, [.088, .12, .09]); p(BALL, white, x, .085, .135, [.06, .035, .035]); [0, 1, 2].forEach(i => p(BOX, white, x, .125 + i * .035, .105 - i * .012, [.055, .01, .012])); p(STAR, white, x + s * .088, .16, 0, [.024, .024, .02], [0, PI / 2, 0]); }
    if (shoe === 5) { p(CYL, white, x, .14, 0, [.076, .1, .076]); p(HI, shoeC, x, .075, .04, [.09, .055, .122]); p(ring(.072, .014), shoeC, x, .118, .04, [1, 1, 1], [.35, 0, 0]); p(BALL, gold, x + s * .072, .118, .05, [.016, .016, .016]); }
    if (shoe === 6) { p(HI, shoeC, x, .085, .035, [.105, .075, .13]); p(CYL, shoeC, x, .15, 0, [.1, .1, .1]); frill2(x, .2); }
    if (shoe === 7) { p(CYL, white, x, .055, .035, [.108, .08, .138]); p(ring(.108, .008), shoeC, x, .055, .035, [1, 1.28, 1], [PI / 2, 0, 0]); p(HI, shoeC, x, .12, .03, [.098, .062, .125]); p(BALL, white, x, .165, .09, [.045, .02, .035], [.5, 0, 0]); }
    if (shoe === 8) { p(HI, skin, x, .08, .02, [.076, .05, .1]); p(HI, shoeC, x, .062, .04, [.086, .042, .12]); bow(shoeC, x, .1, .115, .034); p(ring(.074, .009), shoeC, x, .14, 0, [1, 1, 1], [PI / 2 + .25, 0, 0]); p(ring(.074, .009), shoeC, x, .17, 0, [1, 1, 1], [PI / 2 - .25, 0, 0]); }
    if (shoe === 9) { p(HI, shoeC, x, .08, .045, [.108, .07, .135]); both(k => p(HI, shoeC, x + k * .04, .185, .06, [.024, .07, .02], [-.25, 0, -k * .2])); both(k => p(SEED, dark, x + k * .035, .105, .163, [.011, .013, .01])); p(SEED, '#ff8fa3', x, .085, .178, [.012, .009, .009]); }
    if (shoe === 10) { p(HI, shoeC, x, .08, .04, [.102, .07, .132]); p(CYL, shoeC, x, .165, 0, [.096, .17, .096]); p(ring(.096, .017), white, x, .25, 0, [1, 1, 1], [PI / 2, 0, 0]); p(CYL, shade(shoeC, .7), x, .03, .035, [.104, .025, .136]); }
    if (shoe === 11) { p(HI, shoeC, x, .115, .03, [.092, .06, .125]); p(CYL, shoeC, x, .17, -.01, [.085, .1, .085]); p(BOX, white, x, .075, .03, [.08, .025, .19]); both(k => p(CYL, patC, x, .042, .035 + k * .075, [.038, .11, .038], [0, 0, PI / 2])); p(BOX, white, x, .15, .085, [.055, .012, .012]); }
    if (shoe === 12) { p(HI, shoeC, x, .085, .035, [.098, .068, .13]); p(CYL, white, x, .045, .035, [.1, .035, .133]); [0, 1, 2].forEach(i => p(HI, white, x + s * .1, .12 + i * .03, -.03 - i * .025, [.018, .022, .06 + i * .012], [.5, s * -.25, 0])); }
    if (shoe === 3) { p(HI, skin, x, .08, .035, [.08, .05, .115]); p(CYL, shoeC, x, .045, .035, [.096, .03, .13]); p(ring(.075, .018), shoeC, x, .075, .06, [1, 1, 1], [0, 0, 0]); }
  });

  // ---- Đầu và mặt
  p(CYL, skin, 0, .56, 0, [.075, .08, .07]); p(HI, skin, 0, HC, 0, [HX, HY, HZ]);
  const eyeC = EYES[l.eye], soft = new T.Color(eyeC).lerp(new T.Color('#ffffff'), .38).getStyle();
  both(s => {
    if (!hood) { p(HI, skin, s * .35, .765, -.01, [.088, .1, .055], [0, -s * .35, 0]); p(BALL, shade(skin, .9), s * .362, .765, .035, [.05, .062, .02], [0, -s * .35, 0]); }
    const x = s * .138, y = .782, z = onFace(x, y), R = [.05, s * .42, 0], n = Math.sin(.42) * s, at = (d, dx, dy) => [x + n * d + dx, y + dy, z + d];
    p(HI, shade(eyeC, .42), ...at(-.004, 0, .001), [.068, .064, .02], R); p(HI, eyeC, ...at(.001, 0, -.003), [.062, .057, .02], R); p(HI, soft, ...at(.0035, 0, -.024), [.045, .031, .019], R);
    p(HI, shade(eyeC, .3), ...at(.007, 0, .004), [.027, .028, .016], R); p(BALL, white, ...at(.019, .02, .022), [.012, .013, .008], R);
    p(HI, skin, ...at(-.006, 0, .071), [.082, .032, .032], [.05, s * .42, 0]); p(BALL, dark, ...at(.012, 0, .044), [.066, .0065, .012], [0, s * .42, 0]);
    p(HI, '#ff8d8d', s * .205, .7, onFace(s * .205, .7) - .012, [.052, .03, .018], [.1, s * .7, 0]).material.color.lerp(new T.Color(skin), .45);
    p(BALL, shade(hair, .9), s * .13, .878, onFace(.13, .878) + .002, [.03, .006, .01], [0, s * .4, -s * .05]);
    if (girl) [0, 1].forEach(k => p(SEED, dark, s * (.203 + k * .006), .822 - k * .022, onFace(.2, .82) + .012, [.022, .006, .007], [0, s * .6, s * (.55 - k * .3)]));
  });
  p(BALL, skin, 0, .742, onFace(0, .742) + .002, [.022, .016, .018]);
  p(ring(.026, .0065, PI * .8), '#b5534f', 0, .664, onFace(0, .68) + .004, [1, .75, 1], [.45, 0, PI * .1]);

  // ---- Tóc
  const H = (x, y, z, ...s) => p(HI, hair, x, y, z, s.length > 1 ? s : [s[0], s[0], s[0]]), covered = (l.hat >= 1 && l.hat <= 5) || (l.hat >= 9 && ![19, 20, 21].includes(l.hat));
  const lock = (x, y, w, h, tilt) => p(HI, hair, x, y, onFace(x, Math.min(y, 1)) + .004, [w, h, .04], [-.3, x * 1.7, tilt]);
  if (!hood) { p(CAP, hair, 0, .845, -.02, [HX + .02, HY + .015, HZ + .022], [-.3, 0, 0]); H(0, .8, -.075, HX + .008, .255, .262); }
  if (l.hair === 1 && !covered) { [-.2, -.1, 0, .1, .2].forEach((x, i) => p(CONE, hair, x, 1.14 - Math.abs(x) * .5, .1 - Math.abs(x) * .3, [.085, .22, .09], [.35, 0, -x * 2.6])); [-.15, .02, .17].forEach(x => lock(x, .985, .08, .05, -x)); }
  else if (l.hair === 2) for (let i = 0; i < 30; i++) { const a = i * 2.4, y = .74 + (i % 7) * (covered ? .035 : .055), r = Math.sqrt(Math.max(.12, 1 - ((y - HC) / .34) ** 2)); if (Math.cos(a) < .35 || y > .97) H(Math.sin(a) * r * .345, y, Math.cos(a) * r * .31 - .01, .075); }
  if (l.hair === 6) { for (let i = -4; i <= 4; i++) lock(i * .056, .925 - Math.abs(i) * .006, .042, .085, 0); if (!hood) { H(0, .7, -.12, .345, .2, .22); both(s => H(s * .3, .7, .06, .075, .17, .11)); } }
  else if (l.hair !== 1 || covered) { lock(-.215, .925, .07, .125, -.75); lock(-.13, .952, .07, .125, -.95); lock(-.03, .968, .07, .12, -1.15); lock(.075, .966, .066, .12, 1.15); lock(.16, .945, .066, .12, .9); lock(.24, .915, .055, .11, .6); }
  if (hood) p(CAP, hair, 0, .9, .0, [.31, .25, .285], [.12, 0, 0]);
  if (!hood) both(s => H(s * .295, .83, .1, .045, .1, .06));
  if (l.hair === 3) { if (!hood) H(0, .58, -.16, .29, .33, .13); both(s => H(s * .285, .6, hood ? .1 : .02, .065, hood ? .13 : .24, .08)); }
  if (l.hair === 4) { H(0, .7, -.4, .095, .24, .09); p(ring(.06, .022), hc, 0, .9, -.35, [1, 1, 1], [1, 0, 0]); }
  if (l.hair === 7) both(s => { for (let i = 0; i < 6; i++) H(s * (.3 + Math.sin(i * .5) * .03), .66 - i * .07, .06 + i * .008, .062 - i * .004, .05, .058); p(BALL, hc, s * .315, .255, .1, [.036, .026, .036]); H(s * .315, .215, .1, .032, .045, .032); });
  if (l.hair === 8 && !covered) { H(0, 1.2, -.07, .15, .125, .15); p(ring(.1, .028), hc, 0, 1.115, -.06, [1, 1, 1], [PI / 2, 0, 0]); } else if (l.hair === 8) H(0, .66, -.3, .13);
  if (l.hair === 9) { if (!hood) H(0, .56, -.18, .3, .3, .14); both(s => [0, 1, 2, 3].forEach(i => H(s * (.3 + (i % 2) * .035), .72 - i * .105, .03 + (i % 2) * .03, .075, .085, .085))); }
  if (l.hair === 5) both(s => { if (covered) { H(s * .315, .6, -.03, .062, .1, .06); H(s * .345, .515, -.02, .042, .06, .042); p(BALL, hc, s * .31, .68, -.03, [.034, .024, .034]); } else { H(s * .23, 1.09, -.03, .125); p(ring(.075, .022), hc, s * .19, 1.01, -.02, [1, 1, 1], [PI / 2, s * .5, 0]); } });

  // ---- Mũ
  const Y = .925, TILT = -.13; // vành mũ
  const shell = (c, h = .3, rim = c, w = .385) => { p(CAP, c, 0, Y, -.02, [w, h, w * .94], [TILT, 0, 0]); p(ring(w - .012, .034), rim, 0, Y, -.02, [1, .94, 1], [PI / 2 + TILT, 0, 0]); };
  const leafy = (x, y, z, a, len = .13, up = .25, c = leaf) => { const f = p(HI, c, x + Math.sin(a) * len * .8, y + up * len, z + Math.cos(a) * len * .8, [len * .46, .02, len]); f.rotation.set(-up, a, 0, 'YXZ'); };
  const calyx = (y, n = 5, len = .13, up = .2, z = -.05) => { for (let i = 0; i < n; i++) leafy(0, y, z, i * PI * 2 / n + .3, len, up, i % 2 ? '#6aa838' : '#86c64c'); };
  const stalk = (y, c = stem, h = .11, z = -.05) => p(new T.CapsuleGeometry(.021, h, 4, 10), c, .012, y + h / 2, z, [1, 1, 1], [0, 0, -.18]);
  const dots = (c, h, n, w = .392, r = .013) => { for (let i = 0; i < n; i++) { const a = i * 2.4, u = .12 + .8 * ((i + .5) / n), R = Math.cos(u * PI / 2), y = Math.sin(u * PI / 2); p(SEED, c, Math.sin(a) * R * w, Y + y * h + Math.cos(a) * R * w * .122, -.02 + Math.cos(a) * R * w * .94 - y * h * .13, [r, r * 1.5, r], [Math.cos(a) * u * -1.2, a, Math.sin(a) * u * 0]); } };
  const cover = (c, rim, sy = 1) => { p(HOOD, c, 0, .845, -.05, [.425, .39 * sy, .405], [.1, 0, 0]); p(ring(.35, .036), rim, 0, .82, .165, [1, .9, 1], [.1, 0, 0]); };
  const poke = (c, n, sy = .39, r = .012) => { for (let i = 0; i < n; i++) { const a = i * 2.4, y = 1 - 2 * (i + .5) / n, R = Math.sqrt(1 - y * y), x = Math.sin(a) * R, z = Math.cos(a) * R; if (z > .5 && y < .75) continue; p(SEED, c, x * .427, .845 + y * sy * 1.005, -.05 + z * .407, [r, r * 1.4, r], [0, a, 0]); } };
  switch (l.hat) {
    case 1: p(new T.ConeGeometry(.52, .3, 40), '#f0d59a', 0, 1.13, -.02, [1, 1, 1], [-.1, 0, 0]); [.48, .37, .26, .14].forEach((r, i) => p(ring(r, .007), '#c9a45c', 0, 1.005 + i * .064, -.01 - i * .006, [1, 1, 1], [PI / 2 - .1, 0, 0])); both(s => p(CYL, '#ff8fb5', s * .27, .8, .1, [.01, .4, .01], [0, 0, s * .32])); break;
    case 2: shell(hc, .27); p(HI, hc, 0, Y + .02, .34, [.23, .022, .19], [.12, 0, 0]); p(BALL, white, 0, 1.06, .31, [.065, .06, .02], [-.6, 0, 0]); p(BALL, hc, 0, 1.2, -.055, [.03, .02, .03]); break;
    case 3: shell(hc, .32, white); p(HI, white, 0, 1.28, -.06, [.09, .09, .09]); break;
    case 4: p(CYL, '#8a5630', 0, 1.0, -.02, [.56, .026, .46]); both(s => p(HI, '#8a5630', s * .52, 1.03, -.02, [.08, .045, .32])); p(lathe([[.3, 0], [.28, .14], [.24, .24], [.1, .25], [0, .22]]), '#8a5630', 0, 1.0, -.02); p(CYL, hc, 0, 1.035, -.02, [.304, .045, .304]); break;
    case 5: p(tube(.36, .385, .22), '#8d7466', 0, 1.06, -.02); p(HI, '#6f584c', 0, 1.17, -.02, [.35, .09, .34]); p(HI, '#a68c7d', 0, 1.07, .27, [.24, .12, .11]); p(BALL, gold, 0, 1.08, .385, [.04, .04, .014]); both(s => p(HI, '#8d7466', s * .365, .85, -.02, [.07, .19, .13])); break;
    case 6: p(tube(.225, .2, .1), gold, 0, 1.12, -.04).material.side = T.DoubleSide; for (let i = 0; i < 8; i++) { const a = i * PI / 4; p(CONE, gold, Math.sin(a) * .205, 1.21, -.04 + Math.cos(a) * .205, [.055, .15, .035], [0, a, 0]); p(BALL, i % 2 ? '#e0364a' : '#55b8ef', Math.sin(a) * .222, 1.12, -.04 + Math.cos(a) * .222, [.025, .025, .02]); } break;
    case 7: both(s => p(HI, hc, s * .12 + .12, 1.13, .06, [.12, .1, .05], [0, 0, s * .35])); p(BALL, shade(hc, .85), .12, 1.12, .09, [.045, .05, .045]); break;
    case 8: both(s => { p(CONE, hc, s * .22, 1.14, 0, [.12, .22, .07], [0, 0, -s * .3]); p(CONE, '#ffc4d4', s * .215, 1.12, .04, [.07, .14, .04], [0, 0, -s * .3]); }); break;
    case 9: shell('#b9cf4a', .33); stalk(1.22); leafy(.02, 1.28, -.05, 1.5, .13, .35); break;
    case 10: shell('#e23a35', .34); dots('#ffd27a', .345, 40); calyx(1.255); stalk(1.26, leaf, .06); break;
    case 11: shell('#f58a3c', .33); dots('#e07527', .333, 60, .387, .008); p(HI, '#e8702a', 0, 1.235, -.06, [.09, .02, .09]); stalk(1.22); leafy(.02, 1.29, -.05, 1.35, .15, .3); break;
    case 12: shell('#ffe28a', .33); dots('#f0c75a', .333, 22, .387, .014); both(s => p(BALL, dark, s * .1, 1.105, .27, [.02, .022, .014], [-.5, 0, 0])); p(HI, '#f2674a', 0, 1.065, .315, [.04, .028, .03]); calyx(1.245, 4, .14, .55); break;
    case 13: shell('#f2f0ec', .31); both(s => { p(HI, '#2c2a33', s * .25, 1.2, -.05, [.105, .105, .07]); p(HI, '#1f1d28', s * .125, 1.045, .3, [.105, .075, .04], [-.42, s * .35, 0]); p(ring(.1, .028), '#ff9838', s * .125, 1.045, .305, [1.05, .78, 1], [-.42, s * .35, 0]); p(BALL, '#8fa6c9', s * .125 - .03, 1.075, .33, [.03, .012, .01], [-.4, 0, .5]); }); p(ring(.392, .026), '#ff9838', 0, 1.0, -.03, [1, .94, 1.6], [PI / 2 - .13, 0, 0]); break;
    case 14: cover('#f58a2e', '#f7a052'); poke('#df741c', 90, .39, .008); both(s => { p(HI, '#2c2230', s * .28, 1.18, -.08, [.11, .11, .075]); p(HI, '#2c2230', s * .125, 1.12, .19, [.055, .042, .03], [-.75, 0, s * .5]); }); p(HI, '#fff3df', 0, 1.085, .235, [.072, .052, .05], [-.4, 0, 0]); p(BALL, dark, 0, 1.105, .28, [.024, .016, .016]); break;
    case 15: cover('#e23a35', '#f4bfa8'); poke('#ffd27a', 70); calyx(1.225, 6, .15, .02, -.06); stalk(1.23, stem, .09); break;
    case 16: cover('#b7ce45', '#c9dc66'); p(lathe([[.33, 0], [.25, .12], [.185, .23], [.12, .3], [0, .315]]), '#b7ce45', 0, 1.06, -.06); poke('#d6e57a', 70); stalk(1.36); leafy(-.01, 1.4, -.05, -1.5, .13, .35, '#4f8f3a'); break;
    case 17: shell('#3f9a4c', .34, '#e9f5d8'); for (let i = 0; i < 9; i++) { const a = i * PI * 2 / 9, m = p(new T.TorusGeometry(.372, .02, 8, 20, PI * .42), '#1f6b38', 0, Y, -.02, [1, .92, 1]); m.rotation.set(TILT, a, 0, 'XYZ'); } stalk(1.24, leaf, .05); break;
  }

  switch (l.hat) {
    case 18: p(HI, hc, .05, 1.08, -.03, [.4, .12, .37], [-.12, 0, -.16]); p(ring(.3, .03), shade(hc, .85), 0, 1.0, -.03, [1, .94, 1], [PI / 2 + TILT, 0, 0]); p(CYL, hc, .07, 1.22, -.04, [.014, .06, .014], [0, 0, -.2]); break;
    case 19: for (let i = 0; i < 16; i++) { const a = i * PI / 8, x = Math.sin(a) * .325, z = Math.cos(a) * .3 - .02, y = 1.0 + Math.cos(a) * .035, c = ['#ff8fb5', '#ffd23f', '#ffffff', '#cdb8f2'][i % 4]; if (i % 2) { p(BALL, leaf, x, y, z, [.05, .02, .035], [0, a, .3]); p(BALL, c, x, y + .02, z, [.028, .028, .028]); } else { for (let q = 0; q < 5; q++) p(BALL, c, x + Math.cos(a) * Math.cos(q * 1.257) * .035, y + .015 + Math.sin(q * 1.257) * .035, z - Math.sin(a) * Math.cos(q * 1.257) * .035, [.025, .025, .02], [0, a, 0]); p(BALL, gold, x * 1.06, y + .015, z * 1.06, [.018, .018, .018]); } } break;
    case 20: p(ring(.36, .022, PI), hc, 0, .84, -.02); both(s => { const bend = s > 0; p(HI, hc, s * .14, 1.32, -.02, [.07, .19, .045], [0, 0, -s * .15]); p(HI, '#ffc4d4', s * .14, 1.32, .018, [.042, .14, .02], [0, 0, -s * .15]); if (bend) p(HI, hc, .235, 1.47, 0, [.065, .1, .045], [0, 0, -1.3]); }); break;
    case 21: p(ring(.375, .028, PI), '#33303f', 0, .84, -.02, [1, 1.02, 1]); both(s => { p(CYL, '#33303f', s * .385, .8, 0, [.105, .07, .105], [0, 0, PI / 2]); p(CYL, hc, s * .425, .8, 0, [.085, .035, .085], [0, 0, PI / 2]); p(STAR, white, s * .446, .8, 0, [.045, .045, .02], [0, PI / 2, 0]); }); break;
    case 22: [0, 1, 2].forEach(i => p(ring(.345 - i * .012, .05), i % 2 ? shade(hc, .88) : hc, 0, .985 + i * .048, -.03, [1, .94, 1], [PI / 2 + TILT, 0, 0])); break;
    case 23: cover('#6cc551', '#8ed873'); both(s => { p(HI, '#6cc551', s * .19, 1.2, .04, [.11, .105, .1]); p(HI, white, s * .19, 1.215, .105, [.075, .075, .05]); p(BALL, dark, s * .19, 1.215, .15, [.038, .045, .016]); p(BALL, '#ff9fb0', s * .24, 1.1, .235, [.04, .022, .02], [-.6, s * .5, 0]); }); p(ring(.07, .009, PI), dark, 0, 1.13, .275, [1, .5, 1], [-.5, 0, PI]); break;
    case 24: p(CYL, '#ecd096', 0, .99, -.02, [.58, .02, .55], [-.08, 0, 0]); p(CAP, '#ecd096', 0, 1.0, -.03, [.33, .26, .32], [-.08, 0, 0]); [.42, .5, .575].forEach(q => p(ring(q, .008), '#cba765', 0, 1.0, -.02, [1, .95, 1], [PI / 2 - .08, 0, 0])); p(ring(.325, .03), hc, 0, 1.03, -.03, [1, .97, 1.3], [PI / 2 - .08, 0, 0]); bow(hc, .2, 1.04, .26, .085, .6); break;
    case 25: p(CYL, hc, 0, .99, -.02, [.52, .025, .49], [-.1, 0, 0]); p(lathe([[.32, 0], [.24, .16], [.14, .34], [.03, .5], [0, .51]]), hc, 0, .99, -.03, [1, 1, .97], [-.1, 0, -.08]); p(ring(.31, .03), gold, 0, 1.03, -.03, [1, .97, 1.3], [PI / 2 - .1, 0, 0]); [[-.12, 1.2, .2], [.1, 1.16, .235], [.02, 1.33, .13]].forEach(([x, y, z], i) => p(STAR, '#ffe27a', x, y, z, [.034, .034, .04], [-.5, x, i])); break;
  }

  // ---- Vòng hạt, trang sức, phụ kiện
  if (has(1)) { both(s => p(HI, '#1d1a26', s * .135, .8, onFace(.135, .8) + .03, [.098, .075, .02], [0, s * .42, 0])); p(BOX, '#1d1a26', 0, .82, .315, [.09, .018, .016]); }
  else if (has(0)) { both(s => p(ring(.088, .01), '#7a4a2f', s * .137, .79, onFace(.137, .79) + .028, [1, 1, 1], [0, s * .42, 0])); p(BOX, '#7a4a2f', 0, .8, .322, [.07, .013, .013]); }
  if (has(2)) { const n = 18, mix = ['#fff4e6', '#d9cfc6', '#ffb9a8']; for (let i = 0; i < n; i++) { const a = i * PI * 2 / n; p(BALL, i % 5 === 0 ? gold : mix[i % 3], Math.sin(a) * .185, .515 - Math.cos(a) * .035, Math.cos(a) * .178 + .012, [.029, .025, .027]); } p(ring(.03, .012), gold, 0, .436, .2, [1, 1, 1], [-.2, 0, 0]); p(BALL, '#ff8a5c', 0, .436, .2, [.024, .024, .012]); }
  if (has(3)) both(s => { const x = hood ? .3 : .385; p(BALL, gold, s * x, .67, .03, [.02, .02, .02]); p(BALL, '#55b8ef', s * x, .625, .03, [.026, .036, .026]); });
  if (has(4)) both(s => { p(ring(.056, .02), s > 0 ? '#2f3140' : '#f3ece4', s * .252, .335, .025, [1, 1, 1], [PI / 2, s * .5, 0]); p(BALL, gold, s * .262, .335, .082, [.018, .018, .014]); });
  if (has(5)) { for (const back of [1, -1]) { const c = new T.CatmullRomCurve3([[.15, .53, 0], [.1, .47, .155], [0, .39, .188], [-.12, .31, .172], [-.21, .27, .06]].map(([x, y, z]) => new T.Vector3(x, y, (z + .016) * back))); p(new T.TubeGeometry(c, 20, .015, 6), '#2f2b38', 0, 0, 0); } p(BOX, '#2f2b38', -.2, .27, .13, [.12, .11, .07], [0, -.5, 0]); p(BALL, gold, -.222, .27, .163, [.02, .02, .012], [0, -.5, 0]); }
  if (has(6)) { both(s => { p(HEART, '#e0364a', s * .137, .8, onFace(.137, .8) + .03, [.075, .078, .03], [0, s * .42, 0]); p(HEART, '#ff8fa8', s * .139, .803, onFace(.137, .8) + .037, [.056, .058, .03], [0, s * .42, 0]); }); p(BOX, '#e0364a', 0, .815, .318, [.07, .015, .015]); }
  if (has(7)) for (let q = 0; q < 2; q++) for (let i = 0; i < 20; i++) { const a = i * PI / 10, R = .165 + q * .028; p(BALL, '#fffaf2', Math.sin(a) * R, .525 - q * .035 - Math.cos(a) * .025, Math.cos(a) * R * .95 + .012, [.02, .02, .02]); }
  if (has(8)) { p(ring(.17, .009), gold, 0, .51, .02, [1, .97, 1], [PI / 2 + .28, 0, 0]); p(HEART, '#e0364a', 0, .43, .198, [.036, .036, .045], [-.2, 0, 0]); p(BALL, white, -.014, .443, .211, [.008, .01, .006]); }
  if (has(9)) { p(ring(.165, .05), hc, 0, .535, .01, [1, .95, 1.1], [PI / 2 + .12, 0, 0]); p(HI, hc, .1, .4, .185, [.05, .13, .028], [-.12, .3, .1]); [0, 1].forEach(i => p(BOX, white, .098 + i * .005, .36 - i * .04, .212, [.09, .015, .014], [-.12, .3, .1])); }
  if (has(10)) both(s => p(ring(.052, .009), gold, s * (hood ? .3 : .39), .625, .03, [1, 1, 1], [0, .5, 0]));
  if (has(11)) { p(ring(.056, .017), '#8a5a3a', .252, .335, .025, [1, 1, 1], [PI / 2, .5, 0]); p(CYL, gold, .275, .345, .08, [.036, .02, .036], [PI / 2 - .2, 0, -.3]); p(CYL, white, .278, .346, .09, [.028, .014, .028], [PI / 2 - .2, 0, -.3]); }
  if (has(12)) both(s => [0, 1, 2].forEach(i => p(HI, white, s * (.4 - i * .045), .6 - i * .1, -.2, [.24 - i * .045, .075, .035], [0, s * .35, s * (.75 - i * .32)])));
  if (has(13)) { p(HI, '#c98a5a', 0, .36, -.25, [.16, .16, .1]); both(s => { p(BALL, '#c98a5a', s * .11, .51, -.25, [.05, .05, .035]); p(new T.TubeGeometry(new T.CatmullRomCurve3([[.1, .48, -.16], [.12, .53, 0], [.115, .46, .14], [.15, .33, .14], [.17, .28, -.1]].map(([x, y, z]) => new T.Vector3(x * s, y, z))), 14, .017, 6), '#a9693d', 0, 0, 0); p(BALL, dark, s * .05, .38, -.345, [.014, .016, .01]); }); p(HI, '#f3dcc0', 0, .33, -.335, [.055, .042, .03]); }
  if (has(14)) bow(hc, 0, .5, .185, .07);
  if (has(15) && !hood) { p(STAR, gold, -.27, .935, .232, [.058, .058, .05], [-.2, -.75, .2]); p(BALL, '#ff8fb5', -.31, .86, .19, [.024, .024, .02]); }
  if (has(16)) { for (const back of [1, -1]) p(new T.TubeGeometry(new T.CatmullRomCurve3([[-.15, .53, 0], [-.1, .47, .155], [0, .39, .188], [.12, .31, .172], [.2, .26, .08]].map(([x, y, z]) => new T.Vector3(x, y, (z + .016) * back))), 20, .01, 6), gold, 0, 0, 0); p(HEART, '#ff6f91', .2, .24, .15, [.075, .075, .1], [0, .45, 0]); p(BALL, gold, .222, .25, .185, [.014, .014, .01]); }
  if (has(17)) both(s => { p(HI, hc, s * .273, .293, .036, [.07, .073, .068]); p(BALL, hc, s * .232, .3, .08, [.029, .036, .029]); p(ring(.058, .02), white, s * .25, .345, .028, [1, 1, 1], [PI / 2, s * .5, 0]); });
  return g;
}
export function makeCharacter(who, color) {
  const g = who.av === HUMAN ? human(who.look, color) : animal(who.av, color);
  bake(g.userData.body, VINYL); return g;
}
