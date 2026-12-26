// Vẽ mặt trên từng ô cờ bằng canvas 2D. Mọi hình nằm trong khung 100x100.
import { TILES, GROUPS } from './board.js';

const INK = '#3a2340';
const ART = (c) => {
  const f = (col, ...p) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); };
  const o = (col, x, y, r, ry = r, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, ry, rot, 0, 7); c.fill(); };
  const b = (col, x, y, w, h, r = 3) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const l = (col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const heart = (col, x, y, s) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 2, y - s * .3, x - s * .9, y - s * 1.4, x, y - s * .45); c.bezierCurveTo(x + s * .9, y - s * 1.4, x + s * 2, y - s * .3, x, y + s); c.fill(); };
  const sky = (col) => { c.save(); c.beginPath(); c.roundRect(2, 2, 96, 96, 20); c.clip(); c.fillStyle = col; c.fillRect(0, 0, 100, 100); };
  const sea = (y = 66, col = '#2fb5c9') => { b(col, 0, y, 100, 50, 0); l('#ffffffaa', 3, [12, y + 12], [30, y + 12]); l('#ffffffaa', 3, [62, y + 20], [84, y + 20]); };
  const palm = (x, y) => { l('#9a6236', 5, [x, y], [x + 5, y - 38]); for (const a of [-2.6, -2, -1.1, -.5, .1]) o('#2ea05a', x + 5 + Math.cos(a) * 13, y - 38 + Math.sin(a) * 9, 14, 5, a); };
  const D = {
    mountain() { sky('#bfe9ff'); o('#fff3a8', 78, 22, 10); f('#5f9e7c', [-5, 90], [36, 24], [80, 90]); f('#fff', [27, 39], [36, 24], [45, 39], [38, 44], [32, 40]); f('#3f8263', [40, 90], [74, 40], [110, 90]); ['#ffe070', '#c9dc58', '#8cc152'].forEach((k, i) => o(k, 40, 88 + i * 9, 66, 14)); },
    pass() { sky('#ffe1b8'); f('#6a8f5c', [-5, 100], [28, 20], [62, 100]); f('#4c7350', [35, 100], [72, 30], [112, 100]); l('#fff', 6, [20, 96], [62, 84], [32, 70], [60, 58], [40, 48]); },
    train() { sky('#cdeeff'); b('#8b5e46', 0, 80, 100, 6, 0); b('#e8433f', 12, 34, 76, 42, 12); b('#ffe9a8', 12, 56, 76, 7, 0); [22, 44, 66].forEach(x => b('#fff', x, 41, 14, 12)); [28, 50, 72].forEach(x => { o(INK, x, 78, 8); o('#fff', x, 78, 3); }); },
    bay() { sky('#c9f1ff'); o('#4e9a72', 22, 60, 18, 30); o('#3a7d5b', 80, 60, 17, 36); o('#6db58c', 58, 66, 11, 20); sea(66); f('#e8533f', [36, 66], [36, 34], [60, 62]); f('#ffb13d', [34, 64], [34, 42], [20, 62]); b('#7a4a2f', 22, 68, 42, 8, 6); },
    river() { sky('#d6f5dc'); o('#5aa06c', 14, 48, 24, 38); o('#468a5a', 86, 48, 26, 42); b('#6fcf97', 0, 66, 100, 40, 0); o('#ffe26a', 50, 80, 26, 6); f('#7a4a2f', [28, 72], [72, 72], [62, 84], [38, 84]); f('#f7d58a', [38, 56], [50, 44], [62, 56]); b('#f06ba8', 44, 56, 12, 17, 5); },
    storm() { sky('#5b4b9a'); [[32, 44, 19], [54, 36, 23], [72, 46, 17]].forEach(q => o('#e9e4ff', ...q)); b('#e9e4ff', 22, 44, 62, 20, 10); f('#ffd43b', [52, 62], [38, 82], [49, 82], [43, 98], [66, 76], [54, 76], [60, 62]); l(INK, 4, [40, 40], [48, 45]); l(INK, 4, [66, 40], [58, 45]); l(INK, 4, [47, 56], [53, 52], [59, 56]); },
    cave() { sky('#6b5876'); o('#ffd98a', 50, 70, 34, 46); o('#fff1c4', 50, 78, 22, 32); [[22, 34], [38, 24], [62, 26], [78, 36]].forEach(([x, h]) => f('#54435f', [x - 9, 0], [x + 9, 0], [x, h + 10])); b('#35a7b8', 0, 82, 100, 20, 0); f('#7a4a2f', [34, 80], [66, 80], [58, 88], [42, 88]); },
    clover() { sky('#dff7c9'); l('#2c8f4e', 6, [50, 54], [58, 90]); [[36, 36], [64, 36], [36, 62], [64, 62]].forEach(([x, y]) => o('#43b96b', x, y, 17)); [[36, 36], [64, 36], [36, 62], [64, 62]].forEach(([x, y]) => o('#7ddc94', x, y, 7)); },
    citadel() { sky('#ffe7c2'); b('#c65f3c', 8, 60, 84, 32, 2); b(INK, 42, 70, 16, 22, 8); b('#e58a52', 24, 42, 52, 18, 2); f('#f2b233', [14, 46], [30, 28], [70, 28], [86, 46]); f('#d98f1e', [30, 28], [42, 14], [58, 14], [70, 28]); l('#e0303b', 4, [50, 14], [50, 3]); },
    scooter() { sky('#ffe0ea'); o(INK, 26, 76, 13); o(INK, 76, 76, 13); o('#fff', 26, 76, 5); o('#fff', 76, 76, 5); l('#ff4f6d', 10, [28, 70], [50, 72], [64, 52], [76, 70]); b('#ff4f6d', 20, 48, 34, 20, 10); b('#7a3b2a', 20, 42, 32, 8, 4); l(INK, 5, [66, 54], [62, 30], [54, 28]); heart('#ff4f6d', 34, 24, 9); },
    bridge() { sky('#bfe9ff'); sea(70); b('#8f98ad', 0, 62, 100, 8, 0); c.strokeStyle = '#ffb21e'; c.lineWidth = 9; c.beginPath(); c.moveTo(2, 62); c.bezierCurveTo(20, 20, 36, 26, 48, 54); c.bezierCurveTo(56, 70, 66, 34, 82, 32); c.stroke(); o('#ffb21e', 86, 32, 11, 8); f('#ff5a36', [94, 28], [101, 34], [93, 38]); o(INK, 87, 30, 2); },
    lantern() { sky('#40306b'); [[28, 40, '#ff5a4d'], [70, 34, '#ffc53d'], [52, 70, '#4fd1c5']].forEach(([x, y, k]) => { l('#fff8', 2, [x, 0], [x, y]); o(k, x, y, 17, 15); o('#fff6', x, y, 6, 15); b(INK, x - 7, y - 18, 14, 5, 2); b(INK, x - 7, y + 13, 14, 5, 2); l(k, 3, [x, y + 18], [x, y + 26]); }); },
    pig() { sky('#ffe0ea'); o('#ff8fb0', 50, 58, 34, 27); b('#ff8fb0', 28, 76, 11, 16, 4); b('#ff8fb0', 60, 76, 11, 16, 4); f('#f0648e', [66, 30], [82, 26], [78, 46]); o('#f0648e', 82, 60, 9, 8); o(INK, 80, 60, 2); o(INK, 85, 60, 2); o(INK, 70, 50, 3.5); b(INK, 38, 32, 20, 4, 2); o('#ffcf33', 48, 18, 11); heart('#e08a00', 48, 18, 5); },
    beach() { sky('#bdf0ff'); o('#fff3a8', 76, 24, 11); sea(56); o('#ffe0a0', 26, 98, 60, 26); palm(28, 82); },
    letter() { sky('#ffd3df'); b('#fff', 14, 30, 72, 48, 7); l('#f3a6bb', 4, [16, 34], [50, 60], [84, 34]); heart('#ff4f6d', 50, 54, 14); },
    fish() { sky('#2aa8cf'); o('#ff9838', 48, 52, 28, 18); f('#ff9838', [70, 52], [92, 34], [92, 70]); b('#fff', 44, 35, 8, 34, 4); o('#fff', 32, 48, 6); o(INK, 31, 48, 3); [[14, 24, 5], [22, 12, 3], [80, 18, 4]].forEach(q => o('#d8f6ff', ...q)); l('#ff6b81', 6, [20, 98], [20, 82], [12, 76]); l('#ff6b81', 6, [20, 86], [30, 78]); },
    balloon() { sky('#d3f0ff'); o('#fff', 20, 78, 18, 8); o('#fff', 84, 26, 15, 6); o('#ff4f6d', 50, 38, 29, 31); o('#ffcf33', 50, 38, 17, 31); o('#ff4f6d', 50, 38, 6, 31); l(INK, 2, [36, 64], [44, 78]); l(INK, 2, [64, 64], [56, 78]); b('#9a6236', 41, 77, 18, 14, 4); },
    flower() { sky('#e6dcff'); l('#3f9a57', 6, [50, 50], [50, 96]); o('#3f9a57', 36, 80, 14, 6, .5); o('#3f9a57', 64, 76, 14, 6, -.5); for (let i = 0; i < 8; i++) { const a = i * .785; o(i % 2 ? '#a24de0' : '#c07bf0', 50 + Math.cos(a) * 18, 40 + Math.sin(a) * 18, 12); } o('#ffcf33', 50, 40, 11); },
    dune() { sky('#ffd9a0'); o('#ff7a45', 74, 28, 13); f('#f2994a', [-5, 100], [30, 46], [70, 100]); f('#d9752e', [30, 46], [46, 74], [44, 100], [90, 100]); o('#f7b267', 84, 98, 48, 28); l('#fff8', 3, [56, 84], [80, 78], [98, 84]); },
    oops() { sky('#ffcf33'); b('#fff', 12, 16, 76, 50, 16); f('#fff', [30, 62], [28, 86], [50, 64]); b('#ef4b4b', 45, 24, 11, 22, 5); o('#ef4b4b', 50.5, 55, 6); },
    market() { sky('#c9f1ff'); sea(60, '#c99a63'); f('#7a4a2f', [10, 62], [90, 62], [76, 82], [24, 82]); [[30, 56, '#ff9838'], [44, 54, '#ef4b4b'], [58, 55, '#ffcf33'], [70, 57, '#43b96b'], [38, 44, '#ffcf33'], [52, 42, '#ff9838']].forEach(([x, y, k]) => o(k, x, y, 9)); },
    city() { sky('#ffc9b0'); b('#7a5ce0', 8, 48, 20, 60, 2); b('#ef6b8f', 72, 42, 22, 60, 2); f('#2f6df6', [34, 100], [40, 26], [52, 8], [62, 30], [66, 100]); o('#bcd3ff', 64, 40, 12, 4); [58, 70, 82].forEach(y => [13, 21, 77, 86].forEach(x => b('#ffe9a8', x - 2, y, 5, 6, 1))); },
    tea() { sky('#d9f5e5'); f('#d99a6c', [28, 32], [72, 32], [65, 92], [35, 92]); f('#f3d3b0', [28, 32], [72, 32], [70, 46], [30, 46]); b('#fff', 24, 25, 52, 9, 4); l('#ff4f6d', 6, [54, 26], [62, 4]); [[42, 84], [52, 86], [60, 82], [47, 75], [57, 74]].forEach(([x, y]) => o(INK, x, y, 4.5)); },
    turtle() { sky('#9be7df'); [[26, 40], [70, 40], [28, 74], [70, 74]].forEach(([x, y]) => o('#5cb85c', x, y, 12, 8, x > 50 ? -.6 : .6)); o('#5cb85c', 48, 22, 11); o('#2f8f6b', 48, 57, 28, 27); [[48, 46], [36, 60], [60, 60], [48, 72]].forEach(q => o('#7ed6a5', ...q, 7)); o(INK, 44, 19, 2.4); o(INK, 53, 19, 2.4); },
    sunset() { sky('#ff9a76'); o('#ffe26a', 50, 60, 24); sea(62, '#5a4fcf'); l('#ffe26a', 4, [38, 72], [62, 72]); l('#ffe26a', 4, [43, 82], [57, 82]); palm(80, 94); },
    heart() { sky('#ff6f8b'); heart('#fff', 50, 50, 25); heart('#ffd43b', 50, 50, 12); },
  };
  return name => { c.save(); D[name](); c.restore(); c.restore(); };
};

// side: 0 dưới, 1 trái, 2 trên, 3 phải, -1 góc. Chữ luôn quay về phía người chơi.
export function tileCanvas(i, side) {
  const t = TILES[i], S = 170, cv = document.createElement('canvas');
  const flat = side === 1 || side === 3, w = side < 0 || flat ? 1.5 : 1, h = side < 0 || !flat ? 1.5 : 1;
  cv.width = w * S; cv.height = h * S;
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  c.fillStyle = side < 0 ? { go: '#ffd9e1', jail: '#d9d1f7', pot: '#ffe8c4', tojail: '#ffefad' }[t.k] : { love: '#ffe1e9', luck: '#e8f8d6', tax: '#dcf5e8' }[t.k] || '#fffaf0';
  c.fillRect(0, 0, W, H);
  const band = 26, x0 = side === 3 && t.price && t.k !== 'tax' ? band : 0;
  const x1 = side === 1 && t.price && t.k !== 'tax' ? W - band : W, top = side === 0 && t.price && t.k !== 'tax' ? band : 0;
  const bottom = side === 2 && t.price && t.k !== 'tax' ? H - band : H;
  if (t.price && t.k !== 'tax') {
    c.fillStyle = t.k === 'land' ? GROUPS[t.g] : '#8a8fa8';
    if (side === 0) c.fillRect(0, 0, W, band); if (side === 2) c.fillRect(0, H - band, W, band);
    if (side === 1) c.fillRect(W - band, 0, band, H); if (side === 3) c.fillRect(0, 0, band, H);
  }
  const mid = (x0 + x1) / 2, art = side < 0 ? 128 : flat ? 78 : 96;
  const words = side < 0 || flat || t.name.length < 9 ? [t.name] : t.name.split(' ').reduce((a, x) => {
    const n = a.length - 1; if (n >= 0 && (a[n] + ' ' + x).length < 9) a[n] += ' ' + x; else a.push(x); return a; }, []);
  let fs = side < 0 ? 36 : 32;
  const font = () => { c.font = `800 ${fs}px "Baloo 2", system-ui, sans-serif`; };
  for (font(); words.some(x => c.measureText(x).width > x1 - x0 - 10); font()) fs--;
  const lh = fs * .92, price = t.price ? 26 : 0, tot = art + words.length * lh + price;
  let y = top + (bottom - top - tot) / 2;
  c.save(); c.translate(mid - art / 2, y); c.scale(art / 100, art / 100); ART(c)(t.art); c.restore();
  y += art; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK;
  words.forEach(x => { c.fillText(x, mid, y + lh / 2 + 3); y += lh; });
  if (price) { c.font = '700 25px "Baloo 2", system-ui, sans-serif'; c.fillStyle = '#8a5a6c'; c.fillText(t.price, mid, y + 14); }
  c.strokeStyle = '#3a234022'; c.lineWidth = 4; c.strokeRect(0, 0, W, H);
  return cv;
}
export function artUrl(i) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 200;
  const c = cv.getContext('2d'); c.scale(2, 2); ART(c)(TILES[i].art); return cv.toDataURL();
}
export function pipCanvas(n) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const c = cv.getContext('2d'), P = [32, 64, 96];
  c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 128); c.fillStyle = n === 1 ? '#ff4f6d' : INK;
  const at = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n];
  at.forEach(k => { c.beginPath(); c.arc(P[k % 3], P[Math.floor(k / 3)], n === 1 ? 20 : 13, 0, 7); c.fill(); });
  return cv;
}
// Mặt sau lá bài, chữ hướng về người chơi
export function cardCanvas(deck, name) {
  const cv = document.createElement('canvas'); cv.width = 300; cv.height = 400;
  const c = cv.getContext('2d'), [bg, soft] = deck === 'luck' ? ['#2c9c58', '#e8f8d6'] : ['#e2365a', '#ffe1e9'];
  c.fillStyle = '#fff'; c.fillRect(0, 0, 300, 400); c.fillStyle = bg; c.beginPath(); c.roundRect(14, 14, 272, 372, 26); c.fill();
  c.fillStyle = soft; c.beginPath(); c.arc(150, 156, 100, 0, 7); c.fill();
  c.save(); c.translate(80, 86); c.scale(1.4, 1.4); ART(c)(deck === 'luck' ? 'clover' : 'letter'); c.restore();
  c.fillStyle = '#fff'; c.font = '800 62px "Baloo 2", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, 150, 326);
  return cv;
}
