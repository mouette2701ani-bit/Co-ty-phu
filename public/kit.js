// Dụng cụ dựng hình 3D: khối cơ bản, mái nhà, và gộp nhiều khối thành một lưới cho máy yếu.
import * as T from 'three';

export const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .75, ...o });
export const add = (g, geo, m, x = 0, y = 0, z = 0, s = [1, 1, 1], r = [0, 0, 0]) => {
  const k = new T.Mesh(geo, m.isMaterial ? m : mat(m)); k.position.set(x, y, z); k.scale.set(...s); k.rotation.set(...r);
  k.castShadow = k.receiveShadow = true; g.add(k); return k;
};
export const BALL = new T.SphereGeometry(1, 20, 14), CONE = new T.ConeGeometry(1, 1, 18), CYL = new T.CylinderGeometry(1, 1, 1, 20), BOX = new T.BoxGeometry(1, 1, 1);
const ORB = new T.SphereGeometry(1, 12, 9), ROD = new T.CylinderGeometry(1, 1, 1, 8), SPIKE = new T.ConeGeometry(1, 1, 10);
const HIP = new T.CylinderGeometry(.2, Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4), PYR = new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4);
const tri = new T.Shape(); tri.moveTo(-.5, 0); tri.lineTo(.5, 0); tri.lineTo(0, 1);
const GABLE = new T.ExtrudeGeometry(tri, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).rotateY(Math.PI / 2);

const SHARED = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72 });
export const SOOT = new T.MeshStandardMaterial({ vertexColors: true, color: '#4a4048', roughness: 1 });
// Gộp mọi khối màu trong nhóm thành một lưới: từ vài chục lệnh vẽ còn một
export function bake(g, skin = SHARED) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), M = new T.Matrix4(), N = new T.Matrix3(), v = new T.Vector3(), P = [], Q = [], C = [], I = [], gone = [];
  g.traverse(m => {
    if (!m.isMesh || m.material.map || m.userData.keep) return;
    M.multiplyMatrices(inv, m.matrixWorld); N.getNormalMatrix(M);
    const { position: p, normal: n } = m.geometry.attributes, base = P.length / 3, c = m.material.color, ix = m.geometry.index;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); Q.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); }
    for (let i = 0; i < (ix ? ix.count : p.count); i++) I.push(base + (ix ? ix.getX(i) : i));
    gone.push(m);
  });
  gone.forEach(m => { m.removeFromParent(); m.material.dispose(); });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.userData.own = 1;
  const m = new T.Mesh(geo, skin); m.castShadow = m.receiveShadow = true; g.add(m); g.userData.baked = m; return g;
}
export const unbake = g => { g?.traverse(m => { if (m.isMesh && m.geometry.userData.own) m.geometry.dispose(); }); };

// Bộ "đồ chơi xếp hình": y là đáy của khối
export const blocks = g => {
  const k = {
    box: (c, x, y, z, w, h, d, ry = 0) => add(g, BOX, c, x, y + h / 2, z, [w, h, d], [0, ry, 0]),
    rod: (c, x, y, z, r, h) => add(g, ROD, c, x, y + h / 2, z, [r, h, r]),
    cone: (c, x, y, z, r, h) => add(g, SPIKE, c, x, y + h / 2, z, [r, h, r]),
    ball: (c, x, y, z, r, ry = r, rz = r) => add(g, ORB, c, x, y, z, [r, ry, rz]),
    gable: (c, x, y, z, w, h, d) => add(g, GABLE, c, x, y, z, [w, h, d]),
    hip: (c, x, y, z, w, h, d) => add(g, HIP, c, x, y + h / 2, z, [w, h, d]),
    pyr: (c, x, y, z, w, h, d) => add(g, PYR, c, x, y + h / 2, z, [w, h, d]),
    // mái cong Á Đông: bốn góc hếch lên
    eave(c, x, y, z, w, h, d, tip = c) { k.hip(c, x, y, z, w, h, d); k.box(tip, x, y + h * .96, z, w * .34, .018, d * .2); for (const a of [-1, 1]) for (const b of [-1, 1]) add(g, SPIKE, tip, x + a * w * .49, y + h * .2, z + b * d * .49, [.022, h * .7 + .03, .022], [b * .7, 0, -a * .7]); },
    onion(c, x, y, z, r, c2 = c) { k.ball(c, x, y + r * .8, z, r, r * .95); for (let i = 0; i < 6; i += 2) { const a = i * Math.PI / 3; k.ball(c2, x + Math.cos(a) * r * .3, y + r * .82, z + Math.sin(a) * r * .3, r * .74, r * .9); } k.cone(c, x, y + r * 1.45, z, r * .5, r * .95); k.ball('#ffcf33', x, y + r * 2.45, z, r * .17); },
    lamp: (x, y, z, s = 1) => { k.ball('#e8332c', x, y, z, .04 * s, .036 * s); k.box('#ffcf33', x, y - .05 * s, z, .012 * s, .03 * s, .012 * s); },
    win: (x, y, z, w = .05, h = .07, c = '#5b7fae') => k.box(c, x, y, z, w, h, .012),
    row: (n, w, f) => { for (let i = 0; i < n; i++) f(n > 1 ? -w / 2 + w * i / (n - 1) : 0, i); },
  };
  return k;
};
