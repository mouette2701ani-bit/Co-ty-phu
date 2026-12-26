// Cảnh 3D: hòn đảo, bàn cờ, nhân vật, xúc xắc, nhà cửa và camera.
import * as T from 'three';
import { TILES, COLORS, AVATARS, CARDS, DECKS } from './board.js';
import { tileCanvas, pipCanvas, cardCanvas } from './art.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .75, ...o });
const add = (g, geo, m, x = 0, y = 0, z = 0, s = [1, 1, 1], r = [0, 0, 0]) => {
  const k = new T.Mesh(geo, m.isMaterial ? m : mat(m)); k.position.set(x, y, z); k.scale.set(...s); k.rotation.set(...r);
  k.castShadow = k.receiveShadow = true; g.add(k); return k;
};
const BALL = new T.SphereGeometry(1, 24, 18), CONE = new T.ConeGeometry(1, 1, 20), CYL = new T.CylinderGeometry(1, 1, 1, 24), BOX = new T.BoxGeometry(1, 1, 1);

export function tilePos(i) {
  if (i === 0) return [3.75, 3.75]; if (i === 7) return [-3.75, 3.75]; if (i === 14) return [-3.75, -3.75]; if (i === 21) return [3.75, -3.75];
  if (i < 7) return [3.5 - i, 3.75]; if (i < 14) return [-3.75, 3.5 - (i - 7)];
  return i < 21 ? [i - 14 - 3.5, -3.75] : [3.75, i - 21 - 3.5];
}
const sideOf = i => (i % 7 === 0 ? -1 : Math.floor(i / 7));
const inward = i => [[0, -1], [1, 0], [0, 1], [-1, 0]][Math.max(0, sideOf(i))];

function animal(av, color) {
  const g = new T.Group(), body = new T.Group(); g.add(body); g.userData.body = body;
  const main = ['#a9b4dc', '#fff4f7', '#a9714b', '#ffd93d', '#6cc551', '#ff7a3d'][av];
  const pale = ['#f4f6ff', '#ffd3df', '#ecd0b4', '#fff3b8', '#dff5c8', '#fff3e6'][av], M = mat(main), L = mat(pale), K = mat('#33203a', { roughness: .3 });
  add(body, BALL, M, 0, .3, 0, [.27, .3, .24]); add(body, BALL, L, 0, .28, .07, [.19, .22, .19]);
  add(body, BALL, M, 0, .74, .02, [.32, .28, .28]);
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
  else if (av === 4) add(body, new T.TorusGeometry(.11, .014, 8, 20, Math.PI), K, 0, .73, .285, [1, .6, 1], [.1, 0, Math.PI]);
  else { add(body, BALL, L, 0, .67, .25, [.12, .085, .07]); add(body, BALL, av === 1 ? '#ff7f9c' : '#33203a', 0, .71, .315, [.035, .026, .02]); }
  if (av === 0) add(body, new T.TorusGeometry(.16, .045, 8, 16, 4), M, .2, .3, -.24, [1, 1, 1], [0, 1.2, 0]);
  if (av === 5) { add(body, BALL, M, 0, .32, -.32, [.12, .12, .22], [.5, 0, 0]); add(body, BALL, '#ffffff', 0, .43, -.48, [.08, .08, .11], [.5, 0, 0]); }
  if (av === 1) add(body, BALL, '#ffffff', 0, .22, -.24, [.09, .09, .09]);
  // khăn quàng theo màu người chơi
  add(body, new T.TorusGeometry(.2, .06, 10, 24), color, 0, .52, .01, [1, 1, 1], [Math.PI / 2, 0, 0]);
  add(body, BOX, color, .13, .4, .23, [.1, .2, .04], [-.15, 0, .15]);
  add(g, CYL, color, 0, .025, 0, [.32, .05, .32]);
  return g;
}

function house(lv, color) {
  const g = new T.Group(), one = (x, s) => {
    add(g, BOX, '#fffaf0', x, .1 * s, 0, [.2 * s, .2 * s, .2 * s]);
    add(g, new T.ConeGeometry(.18 * s, .16 * s, 4), color, x, .28 * s, 0, [1, 1, 1], [0, Math.PI / 4, 0]);
    add(g, BOX, '#8a5236', x, .06 * s, .101 * s, [.06 * s, .11 * s, .01]);
  };
  if (lv < 4) for (let k = 0; k < lv; k++) one((k - (lv - 1) / 2) * .27, 1.15);
  else {
    add(g, BOX, '#fff4f7', 0, .16, 0, [.44, .32, .24]);
    for (const x of [-.27, .27]) { add(g, CYL, '#fff4f7', x, .23, 0, [.1, .46, .1]); add(g, CONE, color, x, .57, 0, [.14, .24, .14]); }
    add(g, CYL, '#fff4f7', 0, .4, 0, [.12, .36, .12]); add(g, CONE, color, 0, .75, 0, [.17, .34, .17]);
    add(g, BOX, '#8a5236', 0, .1, .122, [.12, .2, .01]); add(g, BALL, '#ffcf33', 0, .95, 0, [.045, .045, .045]);
  }
  return g;
}

export function createScene(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: true });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
  const S = new T.Scene(); S.background = new T.Color('#4fcbd0');
  const cam = new T.PerspectiveCamera(32, 1, .5, 90);
  const lights = s => {
    s.add(new T.HemisphereLight('#fff6ea', '#b48fd0', 1.9));
    const d = new T.DirectionalLight('#fff0d6', 2.3); d.position.set(-6, 12, 6); s.add(d); return d;
  };
  const sun = lights(S); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });

  // Biển và đảo
  add(S, CYL, mat('#4fcbd0', { roughness: 1 }), 0, -.8, 0, [60, .1, 60]).castShadow = false;
  const foam = [];
  for (const [r, c, y] of [[8.9, '#74dcdc', -.74], [7.9, '#a5ecea', -.73]]) foam.push(add(S, new T.CylinderGeometry(r, r, .02, 64), mat(c, { roughness: 1 }), 0, y, 0));
  add(S, new T.CylinderGeometry(6.9, 7.3, .5, 64), '#ffe0a3', 0, -.5, 0);
  add(S, BOX, '#ff6f8b', 0, -.13, 0, [9.36, .24, 9.36]); add(S, BOX, '#8bd36a', 0, .02, 0, [6, .14, 6]);

  // Ô cờ
  const tiles = TILES.map((t, i) => {
    const side = sideOf(i), [x, z] = tilePos(i), w = side < 0 || side % 2 ? 1.5 : 1, d = side < 0 || side % 2 === 0 ? 1.5 : 1;
    const tex = new T.CanvasTexture(tileCanvas(i, side)); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = R.capabilities.getMaxAnisotropy();
    const edge = mat('#f3dcc0'), m = add(S, BOX, edge, x, .06, z, [w - .03, .16, d - .03]);
    m.material = [edge, edge, mat('#ffffff', { map: tex }), edge, edge, edge]; m.userData.tile = i; return m;
  });
  const marks = {}, HL = new T.Group();
  { const m = new T.MeshBasicMaterial({ color: '#ff4f6d' }); for (const [x, z, a, b] of [[0, .5, 1, .06], [0, -.5, 1, .06], [.5, 0, .06, 1], [-.5, 0, .06, 1]]) { const k = new T.Mesh(BOX, m); k.position.set(x, 0, z); k.scale.set(a + .06, .05, b); HL.add(k); } HL.visible = false; S.add(HL); }

  // Trang trí giữa đảo
  const shape = new T.Shape(); shape.moveTo(0, -1.45); shape.bezierCurveTo(-2.9, .4, -1.3, 2.05, 0, .85); shape.bezierCurveTo(1.3, 2.05, 2.9, .4, 0, -1.45);
  const heartGeo = new T.ExtrudeGeometry(shape, { depth: .1, bevelEnabled: true, bevelSize: .06, bevelThickness: .04, bevelSegments: 3, curveSegments: 24 });
  add(S, heartGeo, '#ff9db4', 0, .1, .35, [1.2, 1.2, 1], [-Math.PI / 2, 0, 0]); add(S, heartGeo, '#ffd6df', 0, .16, .33, [1.05, 1.05, 1], [-Math.PI / 2, 0, 0]);
  const tree = (x, z, s, k) => { add(S, CYL, '#9a6236', x, .09 + .15 * s, z, [.05 * s, .3 * s, .05 * s]); if (k) for (const j of [0, 1, 2]) add(S, CONE, ['#2f9e6b', '#3cb57a', '#55c98d'][j], x, .09 + (.42 + j * .2) * s, z, [(.32 - j * .07) * s, .34 * s, (.32 - j * .07) * s]); else { add(S, BALL, '#ff8fb0', x, .09 + .5 * s, z, [.3 * s, .28 * s, .3 * s]); add(S, BALL, '#ffb3c8', x - .14 * s, .09 + .62 * s, z + .08 * s, [.19 * s, .17 * s, .19 * s]); } };
  [[-2.6, -2.5, 1.2, 1], [-2.1, -2.7, .9, 1], [-2.7, -1.9, .85, 1], [2.6, -2.55, 1.2, 0], [2.05, -2.7, .85, 0], [2.7, -1.9, .9, 0], [-2.65, 2.6, .9, 0], [2.65, 2.6, .8, 1]].forEach(q => tree(...q));
  for (const [x, z, r] of [[-.75, -2.35, .75], [.35, -2.5, 1], [1.2, -2.4, .6]]) { add(S, CONE, '#69a98d', x, .09 + r * .6, z, [r * .75, r * 1.2, r * .5]); add(S, CONE, '#ffffff', x, .09 + r * 1.055, z, [r * .19, r * .3, r * .13]); }
  for (let k = 0; k < 26; k++) { const a = k * 2.4, r = 2.35 + (k % 5) * .13, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > -1.5 && z < .8) add(S, BALL, ['#ff4f6d', '#ffcf33', '#ffffff', '#a86be8'][k % 4], x, .13, z, [.05, .05, .05]); }
  // Hai tụ bài
  const piles = {}; let hot = null;
  for (const [k, x] of [['luck', -2.15], ['love', 2.15]]) {
    const g = new T.Group(), tex = new T.CanvasTexture(cardCanvas(k, DECKS[k])), edge = mat('#fff6ea'), pad = add(g, BOX, '#fffaf0', 0, 0, 0, [1.12, .05, 1.42]);
    tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const mats = [edge, edge, mat('#ffffff', { map: tex }), edge, edge, edge], pile = add(g, BOX, edge, 0, .2, 0, [.93, .34, 1.24]), fly = add(g, BOX, edge, 0, .3, 0, [.93, .02, 1.24]);
    pile.material = fly.material = mats; fly.visible = false; pile.userData.deck = pad.userData.deck = k;
    const ring = new T.Mesh(BOX, new T.MeshBasicMaterial({ color: '#ffcf33' })); ring.scale.set(1.3, .04, 1.6); ring.visible = false; g.add(ring);
    g.position.set(x, .11, 1.75); g.rotation.y = x < 0 ? .14 : -.14; S.add(g); piles[k] = { g, pile, pad, fly, ring, h: .34 };
  }
  const setPiles = n => { for (const k in piles) { const q = piles[k], left = n[k] || CARDS[k].length; q.h = .05 + .3 * left / CARDS[k].length; q.pile.scale.y = q.h; q.pile.position.y = .025 + q.h / 2; } };
  async function draw(k) {
    const { g, fly, h } = piles[k], y0 = .04 + h; fly.visible = true; focus = null; hot = null;
    await tween(650, t => { const u = ease(t); fly.position.set(-g.position.x * u, y0 + u * 3, -u * .9); fly.rotation.set(u * .55, Math.sin(t * Math.PI) * .4, u * Math.PI * 2); fly.scale.set(.93 * (1 + u * .7), .02, 1.24 * (1 + u * .7)); });
    await tween(260, () => {});
    return () => { fly.visible = false; };
  }
  const balloon = new T.Group(); S.add(balloon);
  for (let k = 0; k < 8; k++) add(balloon, new T.SphereGeometry(.7, 6, 18, k * Math.PI / 4, Math.PI / 4), k % 2 ? '#ffcf33' : '#ff4f6d', 0, 1, 0, [1, 1.12, 1]);
  add(balloon, BOX, '#9a6236', 0, -.12, 0, [.28, .22, .28]); for (const x of [-.12, .12]) for (const z of [-.12, .12]) add(balloon, CYL, '#33203a', x * 1.5, .16, z * 1.5, [.012, .42, .012]);
  const clouds = [[-7, 2.4, -5.5], [6.5, 3, -6.5], [8, 1.8, 1], [-8.5, 1.8, 2.5]].map(([x, y, z]) => { const g = new T.Group(); for (const [a, b, r] of [[-.6, 0, .45], [0, .15, .62], [.65, 0, .42]]) add(g, BALL, mat('#ffffff', { emissive: '#8fb8c4', emissiveIntensity: .35 }), a, b, 0, [r, r * .75, r * .8]); g.position.set(x, y, z); S.add(g); return g; });
  const boat = new T.Group(); add(boat, BALL, '#c65f3c', 0, 0, 0, [.5, .2, .22]); add(boat, CYL, '#9a6236', 0, .45, 0, [.03, .8, .03]); add(boat, new T.ConeGeometry(.36, .7, 3), '#ffffff', .1, .5, 0, [1, 1, .12]); S.add(boat);

  // Chuyển động
  const tweens = new Set();
  const tween = (ms, fn) => new Promise(done => { if (document.hidden) { fn(1); return done(); } tweens.add({ t0: performance.now(), ms: calm ? ms * .5 : ms, fn, done }); });
  const step = now => tweens.forEach(w => { const k = Math.min(1, Math.max(0, (now - w.t0) / w.ms)); w.fn(k); if (k === 1) { tweens.delete(w); w.done(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) step(Infinity); });
  const ease = k => (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);

  // Xúc xắc
  const pips = [3, 4, 1, 6, 2, 5].map(n => { const x = new T.CanvasTexture(pipCanvas(n)); x.colorSpace = T.SRGBColorSpace; return mat('#ffffff', { map: x, roughness: .4 }); });
  const FACE = { 1: [0, 0, 0], 6: [Math.PI, 0, 0], 2: [-Math.PI / 2, 0, 0], 5: [Math.PI / 2, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2] };
  const dice = [-1, 1].map(s => { const m = new T.Mesh(BOX, pips); m.scale.setScalar(.62); m.position.set(s * .5, .6, .3); m.castShadow = true; S.add(m); return m; });
  async function roll(d) {
    const goal = d.map(n => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (Math.random() - .5) * .9).multiply(new T.Quaternion().setFromEuler(new T.Euler(...FACE[n]))));
    const ax = d.map(() => new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize()), q = new T.Quaternion(), end = d.map((_, j) => [(j ? .5 : -.5) + (Math.random() - .5) * .25, .1 + Math.random() * .5]);
    await tween(1150, k => dice.forEach((m, j) => {
      const u = 1 - (1 - k) ** 2, hop = Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) ** 1.4 * 3;
      m.position.set(end[j][0], .6 + hop, end[j][1] + (1 - u) * 2.6);
      m.quaternion.copy(goal[j]).premultiply(q.setFromAxisAngle(ax[j], (1 - u) * 16));
    }));
  }

  // Nhân vật
  let tok = [], pos = [0, 0], focus = null, active = -1;
  const spot = (p, i) => { const [x, z] = tilePos(i), side = sideOf(i), [ax, az] = side < 0 ? [0, 0] : inward(i).map(v => -v * .12), o = p ? .24 : -.24; return side > 0 && side % 2 ? [x + ax, z + o] : [x + o * (side < 0 ? 1.3 : 1), z + az]; };
  const put = (p, i) => { pos[p] = i; const [x, z] = spot(p, i); tok[p].position.set(x, .14, z); };
  function setPlayers(list) { tok.forEach(t => S.remove(t)); tok = list.map((a, p) => { const g = animal(a.av, COLORS[p]); g.scale.setScalar(.82); S.add(g); return g; }); list.forEach((a, p) => put(p, a.pos ?? 0)); }
  async function hop(p, i, ms = 230, h = .55) {
    const g = tok[p], a = g.position.clone(), [x, z] = spot(p, i), B = g.userData.body; pos[p] = i; focus = p;
    await tween(ms, k => { g.position.set(a.x + (x - a.x) * k, .14 + Math.sin(k * Math.PI) * h, a.z + (z - a.z) * k); const q = Math.sin(k * Math.PI); B.scale.set(1 - q * .12, 1 + q * .22, 1 - q * .12); g.rotation.y = Math.max(-.7, Math.min(.7, (x - a.x) * .7)) * q; });
  }
  // Phản ứng khi bị ném icon trúng
  let shake = [0, 0];
  const react = (p, hit) => { shake[p] = performance.now() + (hit ? 550 : 420); tok[p].userData.hit = hit; };
  async function jump(p, i) { const g = tok[p]; focus = p; await tween(300, k => { g.position.y = .14 + ease(k) * 2.5; g.rotation.y = k * 6.28; }); const [x, z] = spot(p, i), a = g.position.clone(); pos[p] = i; await tween(500, k => g.position.set(a.x + (x - a.x) * ease(k), a.y + Math.sin(k * Math.PI) * .5, a.z + (z - a.z) * ease(k))); await tween(260, k => { g.position.y = 2.64 - 2.5 * k * k; }); g.rotation.y = 0; }

  // Cờ và nhà
  function setProp(i, d, pop) {
    const key = d && [d.o, d.lv, d.m].join();
    if ((marks[i]?.key ?? undefined) === (key || undefined)) return;
    if (marks[i]) { S.remove(marks[i].g); delete marks[i]; }
    if (!d) return;
    const g = new T.Group(), [x, z] = tilePos(i), [ix, iz] = inward(i), col = d.m ? '#9a93a3' : COLORS[d.o];
    if (d.lv) g.add(house(d.lv, col)); else { add(g, CYL, '#fffaf0', 0, .22, 0, [.02, .44, .02]); add(g, BOX, col, .12, .36, 0, [.24, .16, .02]); }
    add(g, BOX, col, 0, .012, 0, [.84, .03, .2]);
    g.position.set(x + ix * .62, .14, z + iz * .62); g.rotation.y = ix ? (ix > 0 ? Math.PI / 2 : -Math.PI / 2) : 0;
    S.add(g); marks[i] = { g, key };
    if (pop) tween(420, k => g.scale.setScalar(k === 1 ? 1 : 1 + Math.sin(k * 9) * (1 - k) * .7 - (1 - k) ** 3));
  }

  // Trái tim bay
  const hearts = [];
  function burst(p, n = 14) {
    if (calm) return;
    for (let k = 0; k < n; k++) { const m = new T.Mesh(heartGeo, mat(['#ff4f6d', '#ff9db4', '#ffcf33'][k % 3])); const at = p < 0 ? { x: 0, y: .5, z: 0 } : tok[p].position; m.position.set(at.x, at.y + .8, at.z); m.scale.setScalar(.07); m.userData = { v: [(Math.random() - .5) * 2, 2 + Math.random() * 1.6, (Math.random() - .5) * 2], life: 1.6 }; S.add(m); hearts.push(m); }
  }

  // Camera
  let az = 0, zoom = 1, W = 1, H = 1, pad = [90, 150, 0], idle = true;
  const look = new T.Vector3(), eye = { d: 24, el: .95, az: 0 };
  function size() { W = innerWidth; H = innerHeight; R.setPixelRatio(Math.min(2, devicePixelRatio)); R.setSize(W, H, false); cam.aspect = W / H; }
  addEventListener('resize', size); size();
  function camera(dt, now) {
    const free = Math.max(200, H - pad[0] - pad[1]), tan = Math.tan(cam.fov * Math.PI / 360);
    const el = W - pad[2] < H ? 1.08 : .9, need = Math.max(5.1 / (tan * cam.aspect * (W - pad[2]) / W) + 3.3, (4.75 * Math.sin(el) + .9) / (tan * free / H) + 1.5);
    const on = focus !== null && tok[focus], z = on ? (W < H ? .6 : .74) : 1, g = calm ? 1 : 1 - Math.exp(-dt * 4);
    const tx = on ? tok[focus].position.x * .8 : 0, tz = on ? tok[focus].position.z * .8 : 0;
    look.x += (tx - look.x) * g; look.z += (tz - look.z) * g;
    eye.d += (need * z / zoom - eye.d) * g; eye.el += (el - eye.el) * g; eye.az += ((idle && !calm ? Math.sin(now / 9000) * .35 : az) - eye.az) * g;
    cam.position.set(look.x + Math.sin(eye.az) * Math.cos(eye.el) * eye.d, Math.sin(eye.el) * eye.d, look.z + Math.cos(eye.az) * Math.cos(eye.el) * eye.d);
    cam.lookAt(look.x, 0, look.z); cam.setViewOffset(W, H, pad[2] / 2, (pad[1] - pad[0]) / 2, W, H); cam.updateProjectionMatrix();
  }
  const ptr = new Map(); let moved = 0, pinch = 0, onTile = () => {}, onDeck = () => {};
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; });
  canvas.addEventListener('pointermove', e => {
    const o = ptr.get(e.pointerId); if (!o) return;
    if (ptr.size === 1) { const dx = e.clientX - o[0]; moved += Math.abs(dx) + Math.abs(e.clientY - o[1]); if (moved > 8) az = Math.max(-.75, Math.min(.75, az - dx * .005)); }
    ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom = Math.max(1, Math.min(2.2, zoom * d / pinch)); pinch = d; moved = 99; }
  });
  const ray = new T.Raycaster();
  const up = e => { const had = ptr.delete(e.pointerId); pinch = 0; if (e.type !== 'pointerup' || !had || moved > 8 || idle) return; ray.setFromCamera(new T.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cam); const hit = ray.intersectObjects([...tiles, ...Object.values(piles).flatMap(q => [q.pile, q.pad])])[0]; if (hit?.object.userData.deck) onDeck(hit.object.userData.deck); else if (hit) onTile(hit.object.userData.tile); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(1, Math.min(2.2, zoom * Math.exp(-e.deltaY * .0012))); }, { passive: false });

  const v = new T.Vector3();
  const screen = p => { v.copy(tok[p].position); v.y += 1.15; v.project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  let last = performance.now();
  R.setAnimationLoop(() => {
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; step(now);
    if (!calm) {
      balloon.position.set(-5.7 + Math.sin(now / 5000) * .3, 1.6 + Math.sin(now / 1700) * .15, -4.6 + Math.cos(now / 6000) * .3); balloon.rotation.y = now / 6000;
      clouds.forEach((c, k) => { c.position.x += Math.sin(now / 4000 + k) * dt * .12; });
      for (const k in piles) { const q = piles[k], on = hot === k; q.g.position.y = .11 + (on ? Math.abs(Math.sin(now / 260)) * .16 : 0); }
      foam.forEach((m, k) => m.scale.setScalar(1 + Math.sin(now / 1400 + k) * .012));
      const a = now / 14000; boat.position.set(Math.cos(a) * 9.6, -.66 + Math.sin(now / 600) * .03, Math.sin(a) * 9.6); boat.rotation.y = -a - Math.PI / 2;
      tok.forEach((t, p) => { const B = t.userData.body, k = active === p ? 1 : .3; if (focus !== p) { const q = Math.abs(Math.sin(now / 330 + p)); B.position.y = q * .1 * k; B.scale.set(1, 1 + Math.sin(now / 330 + p) * .02, 1); } else B.position.y = 0; const left = shake[p] - now; B.rotation.z = left > 0 && t.userData.hit ? Math.sin(left / 32) * left / 1100 : 0; if (left > 0 && !t.userData.hit) B.position.y += Math.sin(left / 420 * Math.PI) * .4; });
    } else balloon.position.set(-5.7, 1.6, -4.6);
    for (let k = hearts.length; k--;) { const m = hearts[k], u = m.userData; u.life -= dt; u.v[1] -= dt * 3; m.position.x += u.v[0] * dt; m.position.y += u.v[1] * dt; m.position.z += u.v[2] * dt; m.rotation.y += dt * 4; if (u.life < 0) { S.remove(m); m.material.dispose(); hearts.splice(k, 1); } }
    camera(dt, now); R.render(S, cam);
  });

  function portraits() {
    const rt = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); rt.setSize(200, 200);
    const c = new T.PerspectiveCamera(24, 1, .1, 20), out = AVATARS.map((_, a) => { const s = new T.Scene(); lights(s); s.add(animal(a, '#ff4f6d')); const h = a === 1 ? .86 : .74; c.position.set(.7, h + .35, 3.3); c.lookAt(0, h - .06, 0); rt.render(s, c); return rt.domElement.toDataURL(); });
    rt.dispose(); rt.forceContextLoss(); return out;
  }
  return {
    setPlayers, put, roll, jump, setProp, burst, screen, portraits, onTile: f => { onTile = f; }, onDeck: f => { onDeck = f; }, setPiles, draw, react,
    deck: k => { hot = k; for (const q in piles) piles[q].ring.visible = q === k; },
    async walk(p, path, tick) { for (const i of path) { await hop(p, i, path.length > 8 ? 170 : 230); tick(); } tok[p].userData.body.scale.set(1, 1, 1); },
    focus: p => { focus = p; }, active: p => { active = p; }, idle: x => { idle = x; az = 0; zoom = 1; }, pad: (a, b, c = 0) => { pad = [a, b, c]; },
    mark(i) { HL.visible = i !== null; if (i === null) return; const s = sideOf(i), [x, z] = tilePos(i); HL.position.set(x, .16, z); HL.scale.set(s < 0 || s % 2 ? 1.46 : .96, 1, s < 0 || s % 2 === 0 ? 1.46 : .96); },
    wait: ms => tween(ms, () => {}),
  };
}
