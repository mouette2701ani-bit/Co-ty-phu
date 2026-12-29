// Hoa văn truyền thống từng nước, vẽ bằng canvas: viền bàn, sân trái tim, nền cỏ và góc ô cờ.
import { MAPS } from './maps.js';
const TAU = Math.PI * 2;
const make = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); return cv; };
const dot = (c, col, x, y, r, ry = r, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, ry, rot, 0, TAU); c.fill(); };
const poly = (c, col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const circ = (c, col, w, x, y, r, a = 0, b = TAU) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
const star = (c, col, x, y, R, n = 5, k = .4, rot = -Math.PI / 2) => poly(c, col, Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? R * k : R, a = rot + i * Math.PI / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }));
const sakura = (c, x, y, r, a = '#ff9dbb', b = '#fff') => { for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * TAU / 5; dot(c, a, x + Math.cos(t) * r * .55, y + Math.sin(t) * r * .55, r * .48, r * .34, t); } dot(c, b, x, y, r * .2); };
const lotus = (c, x, y, r, a = '#f27ba5', b = '#ffc4d8') => { for (const t of [-1.15, -.6, .6, 1.15, 0]) dot(c, Math.abs(t) > 1 ? a : t ? b : a, x + Math.sin(t) * r * .5, y - Math.cos(t) * r * .35 + r * .2, r * .22, r * .55, t); };
const cloud = (c, col, x, y, r) => { for (const [a, b, s] of [[-.6, .15, .32], [0, -.1, .42], [.6, .15, .32]]) circ(c, col, r * .13, x + a * r, y + b * r, s * r, Math.PI * .85, Math.PI * 2.6); };
const folk = (c, x, y, r, a = '#d8343f', b = '#f0b93a') => { for (let i = 0; i < 8; i++) { const t = i * TAU / 8; dot(c, i % 2 ? b : a, x + Math.cos(t) * r * .6, y + Math.sin(t) * r * .6, r * .36, r * .17, t); } dot(c, a, x, y, r * .26); dot(c, b, x, y, r * .13); };

// Hoạ tiết nhỏ ở góc ô cờ
export const sprig = (c, map, x, y, r) => ({
  vn: () => lotus(c, x, y, r), cn: () => cloud(c, '#dd8a4a', x, y, r * .9), jp: () => sakura(c, x, y, r),
  us: () => star(c, '#d6494f', x, y, r * .85), ru: () => folk(c, x, y, r),
}[map] ?? (() => {}))();

// Dải viền bàn cờ, lặp lại theo chiều ngang
export const bandCanvas = map => make(128, 64, (c, W, H) => {
  const P = { vn: ['#a5402f', '#f6c65b'], cn: ['#c02a26', '#ffcf5a'], jp: ['#2f4a80', '#f4f7ff'], us: ['#2b4c9b', '#ffffff'], ru: ['#fbfaf6', '#cf2f3b'] }[map] ?? ['#fff', '#000'];
  c.fillStyle = P[0]; c.fillRect(0, 0, W, H); c.fillStyle = P[1]; if (map !== 'us') { c.fillRect(0, 2, W, 5); c.fillRect(0, H - 7, W, 5); }
  if (map === 'vn') for (let i = 0; i < 4; i++) { const x = i * 32; poly(c, P[1], [[x, 52], [x + 16, 14], [x + 32, 52]]); poly(c, P[0], [[x + 8, 48], [x + 16, 28], [x + 24, 48]]); dot(c, P[1], x, 20, 5); if (!i) dot(c, P[1], W, 20, 5); }
  if (map === 'cn') { c.strokeStyle = P[1]; c.lineWidth = 5; for (const x of [0, 64]) { c.beginPath(); [[0, 50], [10, 50], [10, 16], [54, 16], [54, 48], [24, 48], [24, 30], [40, 30]].forEach(([a, b], i) => (i ? c.lineTo(x + a, b) : c.moveTo(x + a, b))); c.stroke(); c.beginPath(); c.moveTo(x + 10, 50); c.lineTo(x + 64, 50); c.stroke(); } }
  if (map === 'jp') for (let row = 0; row < 4; row++) for (let i = -1; i < 5; i++) { const x = i * 32 + (row % 2) * 16, y = 24 + row * 13; dot(c, P[1], x, y, 16); dot(c, P[0], x, y, 13); dot(c, P[1], x, y, 9.5); dot(c, P[0], x, y, 6.5); dot(c, P[1], x, y, 3); }
  if (map === 'us') { for (let i = 0; i < 2; i++) { star(c, '#fff', i * 64 + 32, 25, 14); } c.fillStyle = '#fff'; c.fillRect(0, 43, W, 21); c.fillStyle = '#d23c43'; c.fillRect(0, 43, W, 7); c.fillRect(0, 57, W, 7); }
  if (map === 'ru') for (let i = 0; i < 2; i++) { const x = i * 64 + 32, q = (a, b, col = P[1]) => { c.fillStyle = col; c.fillRect(x + a * 5 - 2.5, 32 + b * 5 - 2.5, 5, 5); c.fillRect(x - a * 5 - 2.5, 32 + b * 5 - 2.5, 5, 5); }; [[0, 0, '#2f4a9e'], [1, 1], [1, -1], [2, 0], [0, 2], [0, -2], [2, 2], [2, -2], [3, 1], [3, -1], [0, 4], [0, -4], [1, 3], [1, -3], [4, 0, '#2f4a9e'], [5, 2], [5, -2], [6, 0], [6, 4], [6, -4], [6, 2, '#2f4a9e'], [6, -2, '#2f4a9e']].forEach(v => q(...v)); }
});

// Mặt sân trái tim, tâm ở giữa ảnh
export const plazaCanvas = map => make(1024, 1024, (c, S) => {
  const [a, b] = MAPS[map].plaza, O = 512; c.fillStyle = b; c.fillRect(0, 0, S, S);
  if (map === 'vn') { // trống đồng Đông Sơn
    const g = '#a8622c', l = '#ffe3a1'; c.fillStyle = '#d99a4a'; c.fillRect(0, 0, S, S);
    [[480, 8], [462, 4], [372, 8], [280, 4], [268, 8], [190, 5]].forEach(([r, w]) => circ(c, g, w, O, O, r));
    for (let i = 0; i < 60; i++) { const t = i * TAU / 60; circ(c, g, 4, O + Math.cos(t) * 420, O + Math.sin(t) * 420, 15); dot(c, l, O + Math.cos(t) * 420, O + Math.sin(t) * 420, 6); }
    for (let i = 0; i < 14; i++) { c.save(); c.translate(O, O); c.rotate(i * TAU / 14); c.translate(0, -325); poly(c, g, [[-58, 8], [-18, -8], [-34, -34], [6, -12], [30, -18], [62, -6], [30, -2], [8, 14], [-20, 32], [-16, 12]]); c.restore(); }
    for (let i = 0; i < 48; i++) { const t = i * TAU / 48; poly(c, g, [[O + Math.cos(t) * 258, O + Math.sin(t) * 258], [O + Math.cos(t + .06) * 200, O + Math.sin(t + .06) * 200], [O + Math.cos(t - .06) * 200, O + Math.sin(t - .06) * 200]]); }
    dot(c, l, O, O, 184); star(c, g, O, O, 178, 14, .36); dot(c, l, O, O, 34);
  }
  if (map === 'cn') { // mây lành và đồng tiền cổ
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) cloud(c, '#f0b63f', x * 128 + (y % 2) * 64, y * 120 + 30, 40);
    dot(c, a, O, O, 330); circ(c, '#ffd66b', 14, O, O, 308); circ(c, '#ffd66b', 6, O, O, 284);
    for (let i = 0; i < 8; i++) { const t = i * TAU / 8 + .39; cloud(c, '#ffd66b', O + Math.cos(t) * 228, O + Math.sin(t) * 228, 44); }
    dot(c, '#ffd66b', O, O, 160); circ(c, a, 8, O, O, 142); c.fillStyle = a; c.fillRect(O - 48, O - 48, 96, 96);
  }
  if (map === 'jp') { // sóng seigaiha và hoa anh đào
    for (let y = -1; y < 24; y++) for (let x = -1; x < 12; x++) { const X = x * 96 + (y % 2) * 48, Y = y * 46; for (const [r, k] of [[50, '#ffd3df'], [42, b], [32, '#ffd3df'], [24, b], [14, '#ffd3df']]) dot(c, k, X, Y + 24, r); }
    dot(c, '#fff', O, O, 330); dot(c, '#e5404d', O, O, 300); sakura(c, O, O, 290, '#ffc3d5', '#ffe27a');
    for (const [x, y, r] of [[170, 250, 80], [850, 240, 90], [250, 820, 70], [780, 800, 76], [512, 110, 56]]) sakura(c, x, y, r);
  }
  if (map === 'us') { // sao và sọc
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fff' : '#dd4a50'; c.fillRect(0, i * 79, S, 79); }
    dot(c, '#fff', O, O, 345); dot(c, '#2b4c9b', O, O, 325); for (let i = 0; i < 13; i++) { const t = i * TAU / 13 - Math.PI / 2; star(c, '#fff', O + Math.cos(t) * 268, O + Math.sin(t) * 268, 32); } star(c, '#fff', O, O, 200); star(c, '#dd4a50', O, O, 140);
  }
  if (map === 'ru') { // hoa văn khokhloma
    c.fillStyle = '#b3202c'; c.fillRect(0, 0, S, S); const g = '#f3bd45';
    for (let i = 0; i < 16; i++) { const t = i * TAU / 16, x = O + Math.cos(t) * 410, y = O + Math.sin(t) * 410; circ(c, g, 8, x, y, 46, t, t + 4.4); dot(c, g, x + Math.cos(t + 1) * 60, y + Math.sin(t + 1) * 60, 26, 11, t); dot(c, '#ffe9b8', x, y, 12); }
    dot(c, '#2a1a22', O, O, 345); circ(c, g, 12, O, O, 330); for (let i = 0; i < 8; i++) { const t = i * TAU / 8; folk(c, O + Math.cos(t) * 235, O + Math.sin(t) * 235, 74, i % 2 ? '#e23b42' : '#f7f0dd', g); dot(c, '#5fa35a', O + Math.cos(t + .39) * 262, O + Math.sin(t + .39) * 262, 46, 15, t + .39); } folk(c, O, O, 180, '#e23b42', g);
  }
});

// Nền giữa bàn cờ
export const groundCanvas = map => make(1024, 1024, (c, S) => {
  c.fillStyle = MAPS[map].grass; c.fillRect(0, 0, S, S); let n = 7; const rnd = () => ((n = n * 16807 % 2147483647) - 1) / 2147483646;
  if (map === 'cn') { c.strokeStyle = '#00000012'; c.lineWidth = 5; for (let y = 0; y < 13; y++) for (let x = 0; x < 9; x++) c.strokeRect(x * 128 - (y % 2) * 64, y * 80, 128, 80); }
  else if (map === 'jp') { c.lineWidth = 6; for (const [x, y] of [[150, 560], [880, 620], [512, 150]]) for (let r = 30; r < 230; r += 22) circ(c, '#ffffff55', 6, x, y, r); }
  else if (map === 'us') for (let i = 0; i < 12; i += 2) { c.fillStyle = '#ffffff22'; c.fillRect(i * 86, 0, 86, S); }
  else if (map === 'ru') for (let i = 0; i < 60; i++) { const x = rnd() * S, y = rnd() * S, r = 10 + rnd() * 18; for (let j = 0; j < 3; j++) { c.save(); c.translate(x, y); c.rotate(j * Math.PI / 3); c.fillStyle = '#a9cfe288'; c.fillRect(-r, -2, r * 2, 4); c.restore(); } }
  else for (let i = 0; i < 9; i++) circ(c, '#ffffff33', 10, 512, 1500, 560 + i * 110);
  for (let i = 0; i < 70; i++) dot(c, map === 'ru' ? '#ffffff' : '#ffffff30', rnd() * S, rnd() * S, 6 + rnd() * 16);
});
