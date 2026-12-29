// Cảnh 3D: hòn đảo, bàn cờ, xúc xắc, hiệu ứng nổ và camera.
import * as T from 'three';
import { TILES, COLORS, CARDS, DECKS } from './board.js';
import { MAPS } from './maps.js';
import { add, mat, bake, unbake, blocks, SOOT, BALL, CONE, CYL, BOX } from './kit.js';
import { makeCharacter } from './characters.js';
import { house, decor, around, flyer, ship } from './places.js';
import { bandCanvas, plazaCanvas, groundCanvas } from './motif.js';
import { tileCanvas, pipCanvas, cardCanvas } from './art.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function tilePos(i) {
  if (i === 0) return [3.75, 3.75]; if (i === 7) return [-3.75, 3.75]; if (i === 14) return [-3.75, -3.75]; if (i === 21) return [3.75, -3.75];
  if (i < 7) return [3.5 - i, 3.75]; if (i < 14) return [-3.75, 3.5 - (i - 7)];
  return i < 21 ? [i - 14 - 3.5, -3.75] : [3.75, i - 21 - 3.5];
}
const sideOf = i => (i % 7 === 0 ? -1 : Math.floor(i / 7));
const inward = i => [[0, -1], [1, 0], [0, 1], [-1, 0]][Math.max(0, sideOf(i))];

export function createScene(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: true });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
  const S = new T.Scene(); S.background = new T.Color('#4fcbd0');
  const cam = new T.PerspectiveCamera(32, 1, .5, 90);
  const lights = (s, fill = 1.3) => {
    s.add(new T.HemisphereLight('#fff6ea', '#b48fd0', fill > 1 ? 1.9 : 1.75));
    const d = new T.DirectionalLight('#fff0d6', 2.3); d.position.set(-6, 12, 6); s.add(d); const front = new T.DirectionalLight('#fff4ea', fill); front.position.set(1, 1.5, 10); s.add(front); return d;
  };
  const sun = lights(S, .35); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -9.5, right: 9.5, top: 9.5, bottom: -9.5, near: 1, far: 34 });

  // Biển và đảo
  add(S, CYL, mat('#4fcbd0', { roughness: 1 }), 0, -.8, 0, [60, .1, 60]).castShadow = false;
  const foam = [];
  const seaTop = S.children.at(-1);
  for (const [r, y] of [[10.4, -.74], [9.4, -.73]]) foam.push(add(S, new T.CylinderGeometry(r, r, .02, 64), mat('#ffffff', { roughness: 1 }), 0, y, 0));
  const sand = add(S, new T.CylinderGeometry(8.4, 8.8, .5, 72), '#ffffff', 0, -.5, 0), rim = add(S, BOX, '#ffffff', 0, -.13, 0, [9.9, .24, 9.9]), grass = add(S, BOX, '#ffffff', 0, .02, 0, [6, .14, 6]);

  const band = mat('#ffffff'), paint = (m, cv, u = 1, v = 1) => { const x = new T.CanvasTexture(cv); x.colorSpace = T.SRGBColorSpace; x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(u, v); x.anisotropy = R.capabilities.getMaxAnisotropy(); m.map?.dispose(); m.map = x; m.color.set('#ffffff'); m.needsUpdate = true; return x; };
  for (let i = 0; i < 4; i++) { const h = new T.Group(); h.rotation.y = i * Math.PI / 2; const s = add(h, new T.PlaneGeometry(9.9, .42), band, 0, -.005, 4.73, [1, 1, 1], [-Math.PI / 2, 0, 0]); s.castShadow = false; S.add(h); }

  // Ô cờ
  const tiles = TILES.map((t, i) => {
    const side = sideOf(i), [x, z] = tilePos(i), w = side < 0 || side % 2 ? 1.5 : 1, d = side < 0 || side % 2 === 0 ? 1.5 : 1;
    const edge = mat('#f3dcc0'), m = add(S, BOX, edge, x, .06, z, [w - .03, .16, d - .03]);
    m.material = [edge, edge, mat('#ffffff'), edge, edge, edge]; m.userData.tile = i; return m;
  });
  const marks = {}, HL = new T.Group();
  { const m = new T.MeshBasicMaterial({ color: '#ff4f6d' }); for (const [x, z, a, b] of [[0, .5, 1, .06], [0, -.5, 1, .06], [.5, 0, .06, 1], [-.5, 0, .06, 1]]) { const k = new T.Mesh(BOX, m); k.position.set(x, 0, z); k.scale.set(a + .06, .05, b); HL.add(k); } HL.visible = false; S.add(HL); }

  // Trang trí giữa đảo
  const shape = new T.Shape(); shape.moveTo(0, -1.45); shape.bezierCurveTo(-2.9, .4, -1.3, 2.05, 0, .85); shape.bezierCurveTo(1.3, 2.05, 2.9, .4, 0, -1.45);
  const heartGeo = new T.ExtrudeGeometry(shape, { depth: .1, bevelEnabled: true, bevelSize: .06, bevelThickness: .04, bevelSegments: 3, curveSegments: 24 });
  const plaza = [add(S, heartGeo, '#ff9db4', 0, .1, .35, [1.2, 1.2, 1], [-Math.PI / 2, 0, 0]), add(S, heartGeo, '#ffd6df', 0, .16, .33, [1.05, 1.05, 1], [-Math.PI / 2, 0, 0])];
  plaza[1].material = [mat('#ffffff'), mat('#ffffff')];
  // Tuyết hoặc cánh hoa rơi
  const flakes = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ size: .13, color: '#ffffff' })); flakes.visible = false; S.add(flakes);
  flakes.geometry.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 420 }, (_, i) => (i % 3 === 1 ? Math.random() * 7 : (Math.random() - .5) * 20)), 3)); flakes.frustumCulled = false;
  let map = null, land = null;
  function setMap(key) {
    document.body.dataset.map = MAPS[key] ? key : 'vn';
    if (key === map || !MAPS[key]) return; map = key; const M = MAPS[key];
    S.background.set(M.sea[0]); seaTop.material.color.set(M.sea[0]); foam[0].material.color.set(M.sea[1]); foam[1].material.color.set(M.sea[2]);
    sand.material.color.set(M.sand); rim.material.color.set(M.rim); grass.material.color.set(M.grass); plaza[0].material.color.set(M.plaza[0]); paint(grass.material, groundCanvas(key)); paint(band, bandCanvas(key), 11, 1);
    { const x = paint(plaza[1].material[0], plazaCanvas(key), 1 / 4, 1 / 4); x.offset.set(.5, .5); plaza[1].material[1].color.set(M.plaza[0]); }
    for (const q of Object.values(piles)) q.pad.material.color.set(M.rim);
    tiles.forEach((m, i) => { const x = m.material[2], tex = new T.CanvasTexture(tileCanvas(key, i, sideOf(i))); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = R.capabilities.getMaxAnisotropy(); x.map?.dispose(); x.map = tex; x.needsUpdate = true; });
    if (land) { S.remove(land); unbake(land); } land = new T.Group(); land.add(decor(key), around(key)); S.add(land);
    for (const [g, make] of [[balloon, flyer], [boat, ship]]) { unbake(g); g.clear(); g.add(make(key)); }
    flakes.visible = !calm && (key === 'jp' || key === 'ru'); flakes.material.color.set(key === 'jp' ? '#ffb0c8' : '#ffffff');
    for (const i in marks) { const d = marks[i].d; setProp(+i); setProp(+i, d); }
  }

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
  const clouds = [[-9.5, 2.4, -7.5], [9, 3, -8], [11, 1.8, 1], [-11, 1.8, 2.5]].map(([x, y, z]) => { const g = new T.Group(); for (const [a, b, r] of [[-.6, 0, .45], [0, .15, .62], [.65, 0, .42]]) add(g, BALL, mat('#ffffff', { emissive: '#8fb8c4', emissiveIntensity: .35 }), a, b, 0, [r, r * .75, r * .8]); g.position.set(x, y, z); S.add(g); return g; });
  const boat = new T.Group(); S.add(boat);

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
  let dead = [], graves = [];
  let tok = [], pos = [0, 0], focus = null, active = -1;
  const spot = (p, i) => { const [x, z] = tilePos(i), side = sideOf(i), [ax, az] = side < 0 ? [0, 0] : inward(i).map(v => -v * .12), o = p ? .24 : -.24; return side > 0 && side % 2 ? [x + ax, z + o] : [x + o * (side < 0 ? 1.3 : 1), z + az]; };
  const put = (p, i) => { pos[p] = i; const [x, z] = spot(p, i); tok[p].position.set(x, .14, z); };
  function setPlayers(list) { tok.forEach(t => { S.remove(t); unbake(t); }); graves.forEach(g => S.remove(g)); graves = []; dead = []; focus = null; tok = list.map((a, p) => { const g = makeCharacter(a, COLORS[p]); g.scale.setScalar(.9); g.userData.body.userData.baked.rotation.x = -.3; /* ngả ra sau để camera thấy mặt */ S.add(g); return g; }); list.forEach((a, p) => put(p, a.pos ?? 0)); }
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
    if (marks[i]) { S.remove(marks[i].g); unbake(marks[i].g); delete marks[i]; }
    if (!d) return;
    const g = new T.Group(), [x, z] = tilePos(i), [ix, iz] = inward(i), col = d.m ? '#9a93a3' : COLORS[d.o];
    if (d.lv) g.add(house(map, d.lv, col)); else { add(g, CYL, '#fffaf0', 0, .22, 0, [.02, .44, .02]); add(g, BOX, col, .12, .36, 0, [.24, .16, .02]); }
    add(g, BOX, col, 0, .012, 0, d.lv ? [.95, .03, .6] : [.84, .03, .2]);
    { const off = d.lv ? .86 : .62; g.position.set(x + ix * off, .14, z + iz * off); } g.rotation.y = ix ? (ix > 0 ? Math.PI / 2 : -Math.PI / 2) : 0;
    S.add(g); marks[i] = { g, key, d: { ...d } };
    if (pop) tween(420, k => g.scale.setScalar(k === 1 ? 1 : 1 + Math.sin(k * 9) * (1 - k) * .7 - (1 - k) ** 3));
  }

  // Trái tim bay
  const hearts = [];
  function burst(p, n = 14) {
    if (calm) return;
    for (let k = 0; k < n; k++) { const m = new T.Mesh(heartGeo, mat(['#ff4f6d', '#ff9db4', '#ffcf33'][k % 3])); const at = p < 0 ? { x: 0, y: .5, z: 0 } : tok[p].position; m.position.set(at.x, at.y + .8, at.z); m.scale.setScalar(.07); m.userData = { v: [(Math.random() - .5) * 2, 2 + Math.random() * 1.6, (Math.random() - .5) * 2], life: 1.6 }; S.add(m); hearts.push(m); }
  }

  // Vụ nổ: những cụm khói lửa nở ra rồi tan
  const FIRE = ['#fff6c9', '#ffc62e', '#ff7a2b', '#e8402c', '#5a4c58', '#8c8190'].map(c => new T.MeshBasicMaterial({ color: c })), PUFF = new T.SphereGeometry(1, 16, 12), puffs = [];
  let quake = 0;
  function boom(x, y, z, size = 1) {
    for (let k = 0; k < (calm ? 8 : 20); k++) { const m = new T.Mesh(PUFF, FIRE[k % 6]), a = Math.random() * 6.28, v = (.5 + Math.random() * 2.2) * size; m.position.set(x, y, z); m.scale.setScalar(.01); m.userData = { v: [Math.cos(a) * v, (.6 + Math.random() * 2.4) * size, Math.sin(a) * v], age: -Math.random() * .08, life: .5 + Math.random() * .5 + (k % 6 > 3 ? .35 : 0), r: (.16 + Math.random() * .24) * size }; S.add(m); puffs.push(m); }
    if (!calm) quake = Math.max(quake, .16 * size);
  }
  const char = (p, on) => { const m = tok[p].userData.body.userData.baked; if (on) { m.userData.clean ??= m.material; m.material = SOOT; } else if (m.userData.clean) m.material = m.userData.clean; };

  // Đại pháo phạt tiền
  const gun = new T.Group(), barrel = new T.Group(); S.add(gun); gun.visible = false; gun.add(barrel);
  { const k = blocks(gun); k.box('#c8323a', 0, .16, -.05, .34, .14, .62); k.box('#8f1f2b', 0, .06, -.38, .26, .12, .2); for (const s of [-1, 1]) { add(gun, CYL, '#7a4a2f', s * .24, .2, .04, [.2, .07, .2], [0, 0, Math.PI / 2]); add(gun, CYL, '#ffcf33', s * .285, .2, .04, [.07, .03, .07], [0, 0, Math.PI / 2]); }
    add(barrel, new T.CylinderGeometry(.13, .19, .8, 20), '#3d3a4d', 0, 0, .2, [1, 1, 1], [Math.PI / 2, 0, 0]); add(barrel, BALL, '#3d3a4d', 0, 0, -.2, [.19, .19, .17]); for (const z of [.02, .57]) add(barrel, new T.TorusGeometry(z > .1 ? .14 : .175, .035, 8, 20), '#ffcf33', 0, 0, z); add(barrel, CYL, '#1a1822', 0, 0, .605, [.1, .01, .1], [Math.PI / 2, 0, 0]); barrel.position.set(0, .42, 0); barrel.rotation.x = -.3; gun.remove(barrel); bake(gun); bake(barrel); gun.add(barrel); }
  const shell = add(S, BALL, '#2a2733', 0, 0, 0, [.13, .13, .13]); shell.visible = false;
  async function cannon(p, on = {}) {
    const t = tok[p], a = t.position.clone(), n = Math.hypot(a.x, a.z) || 1, gx = a.x - a.x / n * 2.1, gz = a.z - a.z / n * 2.1; focus = p;
    gun.position.set(gx, .3, gz); gun.rotation.y = Math.atan2(a.x - gx, a.z - gz); gun.scale.setScalar(.01); gun.visible = true; on.aim?.();
    await tween(330, k => gun.scale.setScalar(Math.max(.01, 1.15 * (1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2))));
    await tween(380, k => { t.userData.body.rotation.z = Math.sin(k * 40) * .06; });
    const m = new T.Vector3(gx + a.x / n * .8, .95, gz + a.z / n * .8); on.fire?.(); boom(m.x, m.y, m.z, .45); shell.visible = true;
    tween(300, k => { barrel.position.z = -Math.sin(k * Math.PI) * .22; });
    await tween(260, k => shell.position.set(m.x + (a.x - m.x) * k, m.y + (.6 - m.y) * k + Math.sin(k * Math.PI) * .35, m.z + (a.z - m.z) * k));
    shell.visible = false; boom(a.x, .55, a.z, 1.15); char(p, true); on.hit?.();
    await tween(780, k => { t.position.y = .14 + Math.sin(k * Math.PI) * 1.9; t.rotation.set(0, k * 12.56, 0); t.userData.body.rotation.z = Math.sin(k * Math.PI) * 2.6; });
    t.rotation.set(0, 0, 0); t.userData.body.rotation.z = 0; t.position.copy(a);
    await tween(430, k => gun.scale.setScalar(Math.max(.01, 1.15 * (1 - k * k)))); gun.visible = false; await tween(250, () => {}); char(p, false);
  }

  // Máy bay B-52 rải bom
  const plane = new T.Group(); plane.visible = false; S.add(plane);
  { const G = '#66735f', D = '#4b5547', wing = (pts, th, c, y) => { const s = new T.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z))); return add(plane, new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }), c, 0, y, 0, [1, 1, 1], [Math.PI / 2, 0, 0]); };
    add(plane, CYL, G, 0, 0, 0, [.24, 3.9, .27], [0, 0, Math.PI / 2]); add(plane, BALL, G, 1.95, 0, 0, [.5, .24, .27]); add(plane, BALL, G, -1.95, .04, 0, [.6, .2, .22]); add(plane, BOX, '#1f2b38', 2.12, .13, 0, [.2, .1, .3]);
    wing([[.95, 0], [-.55, 3.1], [-.95, 3.1], [-.25, 0], [-.95, -3.1], [-.55, -3.1]], .07, D, .2); wing([[-1.75, 0], [-2.2, .95], [-2.45, .95], [-2.3, 0], [-2.45, -.95], [-2.2, -.95]], .05, D, .12);
    { const s = new T.Shape(); s.moveTo(-1.5, .1); s.lineTo(-2.2, 1.05); s.lineTo(-2.5, 1.05); s.lineTo(-2.4, .1); add(plane, new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: false }), G, 0, 0, -.03); }
    for (const z of [1.05, 2]) for (const s of [-1, 1]) { const x = .75 - z * .48; add(plane, BOX, D, x, .04, s * z, [.35, .14, .05]); for (const q of [-.1, .1]) { add(plane, CYL, '#39413a', x + .15, -.1, s * z + q, [.09, .55, .09], [0, 0, Math.PI / 2]); add(plane, CYL, '#15171a', x + .43, -.1, s * z + q, [.07, .012, .07], [0, 0, Math.PI / 2]); } }
    for (const s of [-1, 1]) { add(plane, CYL, '#ffffff', -.35, .215, s * 1.9, [.17, .012, .17]); add(plane, new T.ConeGeometry(.12, .012, 3), '#e0364a', -.35, .225, s * 1.9); } bake(plane); }
  const nuke = new T.Group(); { add(nuke, BALL, '#33303f', 0, 0, 0, [.24, .11, .11]); add(nuke, BALL, '#e0364a', .15, 0, 0, [.1, .08, .08]); add(nuke, BOX, '#8c8190', -.22, 0, 0, [.12, .22, .02]); add(nuke, BOX, '#8c8190', -.22, 0, 0, [.12, .02, .22]); bake(nuke); }
  async function fallen(p) {
    const t = tok[p], a = t.position.clone(), B = t.userData.body, side = a.x > 0 ? -1 : 1; dead[p] = true; char(p, true); boom(a.x, .6, a.z, 1.9);
    await tween(1100, k => { t.position.y = .14 + Math.sin(k * Math.PI) * 3; t.rotation.y = k * 18.85; B.rotation.z = side * (k * Math.PI * 2 + k * Math.PI / 2); });
    t.rotation.y = 0; t.position.copy(a); B.rotation.z = side * Math.PI / 2; B.position.set(0, .26, 0);
    const stone = new T.Group(), k = blocks(stone); k.box('#9aa0ac', 0, 0, 0, .46, .4, .16); add(stone, CYL, '#9aa0ac', 0, .4, 0, [.23, .16, .23], [Math.PI / 2, 0, 0]); k.box('#6c7280', 0, .24, .085, .07, .26, .01); k.box('#6c7280', 0, .37, .085, .2, .06, .01); k.box('#7fae5a', 0, 0, 0, .6, .05, .3); bake(stone); stone.position.set(a.x * .84, .14, a.z * .84 - .1); S.add(stone); graves.push(stone);
    const ghost = new T.Group(), W = new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#c9d8ff', emissiveIntensity: .45 }); add(ghost, BALL, W, 0, .5, 0, [.24, .26, .22]); add(ghost, new T.CylinderGeometry(.24, .29, .42, 14), W, 0, .28, 0); for (const s of [-1, 1]) { add(ghost, BALL, '#33203a', s * .09, .54, .2, [.035, .05, .02]); add(ghost, BALL, W, s * .3, .36, .05, [.1, .06, .06], [0, 0, s * .5]); } add(ghost, BALL, '#33203a', 0, .42, .215, [.03, .04, .02]); add(ghost, new T.TorusGeometry(.17, .025, 8, 24), new T.MeshBasicMaterial({ color: '#ffd23f' }), 0, .92, 0, [1, 1, 1], [Math.PI / 2, 0, 0]); S.add(ghost); graves.push(ghost);
    await tween(1900, u => { ghost.position.set(a.x + Math.sin(u * 9) * .18, .3 + ease(u) * 1.5, a.z); ghost.scale.setScalar(Math.min(1, u * 5)); });
  }
  async function airstrike(p, on = {}) {
    const a = tok[p].position, z = a.z * .7, H = 4.1, drops = [-4.3, -3, -1.6, -.3, 1, 2.4, 3.9].map((x, i) => ({ x, z: Math.max(-4.2, Math.min(4.2, z + [1.6, -1.4, .7, -1.9, 1.8, -.8, 1.2][i])) })).filter(d => Math.hypot(d.x - a.x, d.z - a.z) > 1.1);
    drops.push({ x: a.x, z: a.z, hit: 1 }); drops.forEach(d => { d.m = nuke.clone(); d.m.visible = false; S.add(d.m); });
    focus = null; plane.visible = true; let last; on.fly?.();
    await tween(4600, k => {
      const px = -15 + 30 * k; plane.position.set(px, H + Math.sin(k * 9) * .08, z); plane.rotation.x = Math.sin(k * 7) * .05;
      for (const d of drops) { if (d.done) continue; const u = (px - d.x + 2) / 2.7; d.m.visible = u > 0 && u < 1; if (d.m.visible) { d.m.position.set(d.x - 2 + 2 * u, H - .3 - (H - .5) * u * u, z + (d.z - z) * u); d.m.rotation.z = -u * 1.25; } if (u >= 1) { d.done = 1; S.remove(d.m); on.boom?.(); d.hit ? last = fallen(p) : boom(d.x, .3, d.z, 1.15); } }
    });
    plane.visible = false; await last;
  }

  // Camera
  let slow = .016, quality = 2, live = null;
  let az = 0, zoom = 1, W = 1, H = 1, pad = [90, 150, 0], idle = true;
  const look = new T.Vector3(), eye = { d: 24, el: .95, az: 0 };
  function size() { W = innerWidth; H = innerHeight; R.setPixelRatio(Math.min([1, 1.4, 2][quality], devicePixelRatio)); R.setSize(W, H, false); cam.aspect = W / H; }
  addEventListener('resize', size); size();
  function camera(dt, now) {
    const free = Math.max(200, H - pad[0] - pad[1]), tan = Math.tan(cam.fov * Math.PI / 360);
    const el = W - pad[2] < H ? 1.05 : .8, need = Math.max(5.1 / (tan * cam.aspect * (W - pad[2]) / W) + 3.3, (5.05 * Math.sin(el) + 1.05) / (tan * free / H) + 1.5);
    const on = focus !== null && tok[focus], z = on ? (W < H ? .6 : .74) : 1, g = calm ? 1 : 1 - Math.exp(-dt * 4);
    const tx = on ? tok[focus].position.x * .8 : 0, tz = on ? tok[focus].position.z * .8 : 0;
    look.x += (tx - look.x) * g; look.z += (tz - look.z) * g;
    eye.d += (need * z / zoom - eye.d) * g; eye.el += (el - eye.el) * g; eye.az += ((idle && !calm ? Math.sin(now / 9000) * .35 : az) - eye.az) * g;
    cam.position.set(look.x + Math.sin(eye.az) * Math.cos(eye.el) * eye.d, Math.sin(eye.el) * eye.d, look.z + Math.cos(eye.az) * Math.cos(eye.el) * eye.d);
    cam.lookAt(look.x, 0, look.z); if (quake > .002) { cam.position.x += (Math.random() - .5) * quake; cam.position.y += (Math.random() - .5) * quake; quake *= Math.exp(-dt * 5); } cam.setViewOffset(W, H, pad[2] / 2, (pad[1] - pad[0]) / 2, W, H); cam.updateProjectionMatrix();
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
      balloon.position.set(-5.9 + Math.sin(now / 5000) * .3, 2.5 + Math.sin(now / 1700) * .15, -5.6 + Math.cos(now / 6000) * .3); balloon.rotation.y = Math.sin(now / 4000) * .5;
      clouds.forEach((c, k) => { c.position.x += Math.sin(now / 4000 + k) * dt * .12; });
      for (const k in piles) { const q = piles[k], on = hot === k; q.g.position.y = .11 + (on ? Math.abs(Math.sin(now / 260)) * .16 : 0); }
      foam.forEach((m, k) => m.scale.setScalar(1 + Math.sin(now / 1400 + k) * .012));
      const a = now / 14000; boat.position.set(Math.cos(a) * 10.8, -.7 + Math.sin(now / 600) * .03, Math.sin(a) * 10.8); boat.rotation.y = -a - Math.PI / 2;
      if (flakes.visible) { const q = flakes.geometry.attributes.position; for (let i = 0; i < q.count; i++) { let y = q.getY(i) - dt * (.45 + (i % 5) * .09); if (y < 0) y = 7; q.setXYZ(i, q.getX(i) + Math.sin(now / 900 + i) * dt * .3, y, q.getZ(i)); } q.needsUpdate = true; }
      tok.forEach((t, p) => { if (dead[p]) return; const B = t.userData.body, k = active === p ? 1 : .3; if (focus !== p) { const q = Math.abs(Math.sin(now / 330 + p)); B.position.y = q * .1 * k; B.scale.set(1, 1 + Math.sin(now / 330 + p) * .02, 1); } else B.position.y = 0; if (gun.visible) return; const left = shake[p] - now; B.rotation.z = left > 0 && t.userData.hit ? Math.sin(left / 32) * left / 1100 : 0; if (left > 0 && !t.userData.hit) B.position.y += Math.sin(left / 420 * Math.PI) * .4; });
    } else balloon.position.set(-5.9, 2.5, -5.6);
    for (let k = hearts.length; k--;) { const m = hearts[k], u = m.userData; u.life -= dt; u.v[1] -= dt * 3; m.position.x += u.v[0] * dt; m.position.y += u.v[1] * dt; m.position.z += u.v[2] * dt; m.rotation.y += dt * 4; if (u.life < 0) { S.remove(m); m.material.dispose(); hearts.splice(k, 1); } }
    for (let k = puffs.length; k--;) { const m = puffs[k], u = m.userData; u.age += dt; const q = u.age / u.life; if (q >= 1) { S.remove(m); puffs.splice(k, 1); continue; } if (q < 0) continue; u.v[1] -= dt * 2; m.position.x += u.v[0] * dt; m.position.y = Math.max(.15, m.position.y + u.v[1] * dt); m.position.z += u.v[2] * dt; m.scale.setScalar(Math.max(.001, u.r * Math.sin(Math.min(1, q * 1.15 + .12) * Math.PI) * 1.15)); }
    camera(dt, now); R.render(S, cam); if (live) { live.rotation.y = calm ? .3 : Math.sin(now / 1400) * .8; studio.render(live.parent, eyeCam); }
    // Máy yếu: tự hạ độ nét để giữ mượt
    if (now > 4000 && !document.hidden) { slow = slow * .97 + dt * .03; if (slow > .034 && quality > 0) { quality--; slow = .016; if (quality === 0) sun.shadow.mapSize.set(1024, 1024), sun.shadow.map?.dispose(), sun.shadow.map = null; size(); } }
  });

  // Phòng thử đồ: chụp ảnh nhỏ và xem trước nhân vật xoay
  const studio = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), eyeCam = new T.PerspectiveCamera(24, 1, .1, 20), shots = new Map(); studio.setSize(260, 260, false);
  const stage = who => { const s = new T.Scene(), g = makeCharacter(who, '#ff4f6d'); lights(s); s.add(g); return g; };
  const aim = v => { const [y, d] = { head: [.98, 2.75], feet: [.16, 1.5], body: [.42, 2.2] }[v] ?? [.74, 4]; eyeCam.position.set(d * .2, y + d * .11, d); eyeCam.lookAt(0, y, 0); };
  function face(who, view = 'all') {
    const key = view + who.av + JSON.stringify(who.look ?? ''); if (shots.has(key)) return shots.get(key);
    const g = stage(who); aim(view); studio.render(g.parent, eyeCam); const url = studio.domElement.toDataURL(); unbake(g); if (shots.size > 400) shots.clear(); shots.set(key, url); if (live) aim('all'); return url;
  }
  function preview(host, who) { if (live) { unbake(live); live = null; } if (!host) return; aim('all'); live = stage(who); studio.domElement.id = 'model'; if (studio.domElement.parentNode !== host) host.append(studio.domElement); }
  return {
    setPlayers, put, roll, jump, setProp, burst, screen, face, preview, setMap, cannon, airstrike, onTile: f => { onTile = f; }, onDeck: f => { onDeck = f; }, setPiles, draw, react,
    deck: k => { hot = k; for (const q in piles) piles[q].ring.visible = q === k; },
    async walk(p, path, tick) { for (const i of path) { await hop(p, i, path.length > 8 ? 170 : 230); tick(); } if (tok[p]) tok[p].userData.body.scale.set(1, 1, 1); },
    focus: p => { focus = p; }, active: p => { active = p; }, idle: x => { idle = x; az = 0; zoom = 1; }, pad: (a, b, c = 0) => { pad = [a, b, c]; },
    mark(i) { HL.visible = i !== null; if (i === null) return; const s = sideOf(i), [x, z] = tilePos(i); HL.position.set(x, .16, z); HL.scale.set(s < 0 || s % 2 ? 1.46 : .96, 1, s < 0 || s % 2 === 0 ? 1.46 : .96); },
    wait: ms => tween(ms, () => {}),
  };
}
