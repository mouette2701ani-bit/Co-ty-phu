// Vẽ mặt trên từng ô cờ bằng canvas 2D. Mọi hình nằm trong khung 100x100.
import { TILES, GROUPS } from './board.js';
import { MAPS, place } from './maps.js';

import { sprig } from './motif.js';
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
  Object.assign(D, {
    snow() { sky('#cfe8f7'); f('#8fb3d1', [-5, 86], [34, 26], [76, 86]); f('#fff', [22, 44], [34, 26], [47, 46], [36, 52]); b('#fff', 0, 78, 100, 30, 0); [[70, 80, 1], [86, 84, .7]].forEach(([x, y, s]) => { f('#2f8f6b', [x - 14 * s, y], [x, y - 40 * s], [x + 14 * s, y]); f('#fff', [x - 7 * s, y - 20 * s], [x, y - 40 * s], [x + 7 * s, y - 20 * s]); }); [[16, 18], [56, 14], [84, 24], [70, 36], [10, 56]].forEach(([x, y]) => o('#fff', x, y, 3)); },
    pagoda() { sky('#ffe3bf'); [[78, 40, 17], [58, 33, 15], [40, 26, 13]].forEach(([y, w, h]) => { b('#c5282a', 50 - w * .6, y, w * 1.2, h + 4, 0); f('#3f7d68', [50 - w - 4, y + 3], [50 - w * .5, y - 7], [50 + w * .5, y - 7], [50 + w + 4, y + 3]); }); f('#3f7d68', [24, 26], [50, 8], [76, 26]); o('#ffcf33', 50, 8, 4); b('#3e1f1d', 44, 82, 12, 18, 5); },
    temple() { sky('#d5efd9'); b('#e9e2d0', 8, 82, 84, 12, 2); b('#c5282a', 20, 52, 60, 30, 0); [22, 40, 56, 74].forEach(x => b('#ffcf33', x, 52, 5, 30, 0)); f('#f2b233', [6, 54], [24, 34], [76, 34], [94, 54]); f('#d98f1e', [28, 34], [38, 18], [62, 18], [72, 34]); },
    panda() { sky('#d9f2c4'); o(INK, 26, 28, 14); o(INK, 74, 28, 14); o('#fff', 50, 54, 36, 33); o(INK, 35, 52, 10, 12, .5); o(INK, 65, 52, 10, 12, -.5); o('#fff', 37, 50, 3.5); o('#fff', 63, 50, 3.5); o(INK, 50, 65, 6, 4); l(INK, 3, [43, 74], [50, 71], [57, 74]); },
    hotpot() { sky('#ffd9c9'); b('#8d8f99', 14, 50, 72, 34, 14); o('#e0362c', 50, 50, 36, 13); l('#fff3d6', 5, [50, 38], [48, 50], [52, 62]); o('#fff3d6', 66, 50, 14, 8); [[30, 48], [38, 54], [26, 54]].forEach(([x, y]) => o('#ffcf33', x, y, 4)); [36, 52, 68].forEach(x => l('#fff', 4, [x, 32], [x + 4, 22], [x, 12])); },
    karst() { sky('#cfe9ea'); [[18, 30, 20], [44, 14, 22], [72, 26, 24]].forEach(([x, y, w], i) => { b(['#8fb5a0', '#6f9f86', '#5a8b72'][i], x - w / 2, y, w, 90, 9); o('#4f9d5f', x, y + 4, w * .6, 9); }); o('#fff', 26, 78, 34, 9); o('#fff', 80, 70, 28, 8); o('#fff', 60, 92, 50, 10); },
    greatwall() { sky('#ffe2b0'); f('#7fb069', [-5, 70], [30, 40], [62, 62], [100, 30], [105, 105], [-5, 105]); f('#d8bd8f', [-5, 98], [22, 70], [52, 82], [76, 52], [90, 52], [62, 100], [30, 88], [8, 105]); b('#c9a873', 10, 40, 30, 34, 1); [10, 21, 32].forEach(x => b('#c9a873', x, 34, 8, 8, 0)); b('#5b4030', 20, 56, 10, 18, 5); b('#c9a873', 72, 24, 22, 30, 1); [72, 80, 88].forEach(x => b('#c9a873', x, 19, 6, 6, 0)); },
    pearl() { sky('#ffc4d6'); b('#c8a0d8', 6, 58, 18, 50, 2); b('#a9b8e8', 76, 48, 18, 60, 2); l('#8d7bb8', 5, [38, 98], [50, 60], [62, 98]); l('#8d7bb8', 6, [50, 90], [50, 6]); o('#e2365a', 50, 66, 15); o('#ff7fa0', 45, 61, 5); o('#e2365a', 50, 34, 10); o('#e2365a', 50, 18, 5); },
    bullet() { sky('#d2ecfb'); b('#9aa3b5', 0, 78, 100, 5, 0); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(100, 40); c.lineTo(44, 40); c.bezierCurveTo(24, 42, 8, 62, 4, 74); c.lineTo(100, 74); c.fill(); b('#2f6df6', 14, 64, 90, 5, 0); f('#33405e', [38, 46], [50, 46], [46, 56], [28, 56]); [58, 72, 86].forEach(x => b('#33405e', x, 47, 10, 9, 3)); },
    bike() { sky('#ffe0ea'); [24, 76].forEach(x => { o(INK, x, 70, 17); o('#ffe0ea', x, 70, 12); o(INK, x, 70, 2.5); }); l('#ff4f6d', 5, [24, 70], [40, 46], [70, 46], [50, 70], [24, 70]); l('#ff4f6d', 5, [40, 46], [50, 70]); l('#ff4f6d', 5, [76, 70], [68, 34], [60, 32]); b(INK, 31, 38, 18, 6, 3); heart('#ff4f6d', 48, 20, 8); },
    boat() { sky('#cbeefb'); sea(70); f('#fff', [10, 60], [90, 60], [78, 80], [22, 80]); b('#e0474c', 12, 60, 76, 6, 0); b('#fff', 28, 42, 44, 18, 3); [34, 46, 58].forEach(x => b('#55b8ef', x, 47, 8, 7, 2)); b('#ff9838', 52, 24, 12, 18, 2); b('#fff', 52, 29, 12, 5, 0); },
    dumpling() { sky('#ffe7c2'); b('#c99a5b', 12, 56, 76, 32, 8); b('#a87b40', 12, 68, 76, 5, 0); [[32, 50], [68, 50], [50, 42]].forEach(([x, y]) => { o('#fffaf0', x, y, 17, 14); [-6, 0, 6].forEach(d => l('#e0cfae', 2.5, [x + d, y - 8], [x, y - 13])); }); [38, 58].forEach(x => l('#fff', 4, [x, 22], [x + 4, 14], [x, 6])); },
    fan() { sky('#e8e0ff'); c.fillStyle = '#ff6f8b'; c.beginPath(); c.moveTo(50, 84); c.arc(50, 84, 62, Math.PI * 1.17, Math.PI * 1.83); c.fill(); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.19 + i * .103); l('#ffd3df', 2, [50, 84], [50 + Math.cos(a) * 60, 84 + Math.sin(a) * 60]); } [[34, 42], [52, 34], [70, 46]].forEach(([x, y]) => o('#ffcf33', x, y, 6)); o('#7a4a2f', 50, 84, 5); },
    deer() { sky('#dff2c8'); l('#8a5a3a', 5, [38, 30], [30, 8]); l('#8a5a3a', 4, [33, 18], [20, 14]); l('#8a5a3a', 5, [62, 30], [70, 8]); l('#8a5a3a', 4, [67, 18], [80, 14]); o('#d9985c', 20, 42, 14, 7, .3); o('#d9985c', 80, 42, 14, 7, -.3); o('#d9985c', 50, 52, 23, 27); o('#fff0dc', 50, 70, 13, 11); o(INK, 50, 65, 6, 4); o(INK, 40, 50, 3.5); o(INK, 60, 50, 3.5); [[44, 34], [54, 32], [50, 40]].forEach(([x, y]) => o('#fff0dc', x, y, 2.5)); },
    jcastle() { sky('#ffd9e3'); f('#8d8f99', [10, 98], [22, 76], [78, 76], [90, 98]); [[60, 34, 18], [42, 26, 16], [26, 18, 14]].forEach(([y, w, h]) => { b('#fff', 50 - w * .75, y, w * 1.5, h, 0); f('#33466e', [50 - w - 4, y + 2], [50 - w * .55, y - 7], [50 + w * .55, y - 7], [50 + w + 4, y + 2]); }); f('#33466e', [30, 24], [50, 8], [70, 24]); o('#ffcf33', 42, 12, 3); o('#ffcf33', 58, 12, 3); },
    onsen() { sky('#ffe2cc'); o('#8d8f99', 50, 74, 42, 20); o('#6cc7d8', 50, 72, 33, 13); [30, 50, 70].forEach(x => { c.strokeStyle = '#ff6f61'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 58); c.bezierCurveTo(x - 12, 46, x + 12, 34, x, 18); c.stroke(); }); },
    torii() { sky('#bfe6f5'); sea(74); [28, 72].forEach(x => b('#e2412f', x - 4, 30, 8, 58, 0)); f('#e2412f', [8, 22], [92, 22], [86, 34], [14, 34]); f(INK, [4, 14], [96, 14], [92, 23], [8, 23]); b('#e2412f', 18, 44, 64, 7, 0); b('#ffcf33', 45, 32, 10, 13, 1); },
    ramen() { sky('#ffe3b8'); c.fillStyle = '#d8453f'; c.beginPath(); c.arc(50, 52, 38, 0, Math.PI); c.fill(); o('#f4c069', 50, 52, 38, 13); [38, 46, 54].forEach(x => l('#fff0c4', 4, [x, 46], [x + 4, 54], [x, 60])); o('#fff', 66, 50, 9, 7); o('#ff9838', 66, 50, 4.5, 3.5); b('#3e7a4a', 24, 36, 10, 16, 1); l('#7a4a2f', 4, [60, 40], [90, 10]); l('#7a4a2f', 4, [68, 42], [96, 16]); b('#fff', 38, 86, 24, 6, 2); },
    fuji() { sky('#ffd0dc'); o('#ff6f61', 76, 26, 12); f('#5f7fc0', [-8, 92], [36, 26], [58, 26], [108, 92]); f('#fff', [26, 42], [36, 26], [58, 26], [70, 42], [60, 48], [52, 42], [44, 50], [36, 42]); b('#ff9dba', 0, 86, 100, 20, 0); [[12, 84], [30, 88], [52, 85], [74, 88], [92, 84]].forEach(([x, y]) => o('#ffc4d6', x, y, 11)); },
    octopus() { sky('#ffe9b5'); [20, 34, 50, 66, 80].forEach((x, i) => l('#e2553f', 11, [50 + (x - 50) * .5, 60], [x, 84], [x + (i < 2 ? -5 : i > 2 ? 5 : 0), 88])); o('#e2553f', 50, 42, 29, 29); o('#fff', 40, 44, 7); o('#fff', 60, 44, 7); o(INK, 41, 45, 3.5); o(INK, 59, 45, 3.5); o(INK, 50, 58, 5, 4); f('#fff', [28, 22], [72, 22], [66, 14], [34, 14]); },
    wheel() { sky('#cdb8ff'); for (let i = 0; i < 8; i++) { const a = i * .785; l('#fff', 3, [50, 46], [50 + Math.cos(a) * 34, 46 + Math.sin(a) * 34]); } c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(50, 46, 34, 0, 7); c.stroke(); l('#7a5ce0', 6, [30, 96], [50, 46], [70, 96]); for (let i = 0; i < 8; i++) { const a = i * .785; o(['#ff4f6d', '#ffcf33', '#43b96b', '#2f6df6'][i % 4], 50 + Math.cos(a) * 34, 46 + Math.sin(a) * 34, 7); } o('#ffcf33', 50, 46, 6); },
    sakura() { sky('#d8f0ff'); l('#7a4a2f', 7, [0, 84], [44, 60], [100, 50]); [[30, 36, 1], [70, 32, .9], [56, 74, .7]].forEach(([x, y, s]) => { for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; o('#ff9dba', x + Math.cos(a) * 12 * s, y + Math.sin(a) * 12 * s, 10 * s); } o('#ffe27a', x, y, 5 * s); }); },
    tokyo() { sky('#33346e'); o('#ffe9a8', 80, 20, 9); [[4, 66], [18, 76], [70, 70], [84, 60]].forEach(([x, y]) => b('#55579b', x, y, 13, 50, 1)); f('#ff5a36', [26, 98], [46, 34], [54, 34], [74, 98], [62, 98], [50, 72], [38, 98]); b('#fff', 38, 54, 24, 7, 1); b('#fff', 43, 34, 14, 6, 1); l('#ff5a36', 4, [50, 34], [50, 8]); },
    sushi() { sky('#d9f0e6'); o('#fff', 34, 66, 24, 14); f('#ff8a5c', [8, 60], [20, 44], [50, 44], [62, 60], [34, 66]); [20, 32, 44].forEach(x => l('#ffd0b8', 3, [x, 46], [x + 6, 60])); o('#2c3b34', 74, 58, 18, 17); o('#fff', 74, 54, 14, 12); o('#ff6f61', 74, 54, 6, 5); b('#7a4a2f', 8, 80, 84, 8, 2); },
    guitar() { sky('#ffe0a8'); l('#7a4a2f', 9, [52, 46], [86, 12]); o('#d9702e', 36, 66, 25, 23); o('#d9702e', 52, 50, 17, 16); o(INK, 44, 58, 8); l('#fff', 2, [32, 72], [84, 16]); b(INK, 78, 6, 16, 12, 3); },
    cowboy() { sky('#ffd2a0'); o('#ff9838', 50, 88, 40, 26); o('#8a5630', 50, 62, 44, 12); f('#8a5630', [28, 62], [32, 26], [42, 20], [50, 26], [58, 20], [68, 26], [72, 62]); b('#d8453f', 29, 52, 42, 8, 0); o('#ffcf33', 50, 56, 5); },
    canyon() { sky('#ffd9b8'); f('#d9702e', [-5, 40], [28, 34], [36, 58], [30, 105], [-5, 105]); f('#c25a26', [105, 34], [70, 30], [62, 56], [72, 105], [105, 105]); f('#f0a066', [-5, 52], [30, 46], [34, 58], [-5, 66]); f('#e08a4e', [105, 48], [68, 44], [64, 56], [105, 64]); c.strokeStyle = '#3fb3cf'; c.lineWidth = 9; c.beginPath(); c.moveTo(50, 60); c.bezierCurveTo(40, 74, 60, 84, 48, 104); c.stroke(); },
    geyser() { sky('#c9e8f7'); b('#8fbf6a', 0, 78, 100, 30, 0); o('#d9b88a', 50, 82, 28, 9); f('#fff', [44, 80], [40, 34], [60, 34], [56, 80]); [[50, 24, 17], [34, 32, 12], [66, 32, 12], [42, 44, 9], [60, 46, 9]].forEach(q => o('#fff', ...q)); f('#3f8263', [6, 80], [14, 46], [22, 80]); f('#3f8263', [78, 80], [87, 42], [96, 80]); },
    needle() { sky('#c4dcf2'); o('#fff', 20, 24, 16, 7); o('#8fb58f', 50, 98, 60, 18); f('#fff', [42, 92], [48, 36], [52, 36], [58, 92], [50, 60]); o('#e8743b', 50, 34, 25, 6); o('#fff', 50, 29, 18, 6); l('#e8743b', 3, [50, 26], [50, 6]); },
    casino() { sky('#7b2f8f'); b('#fff', 20, 20, 38, 54, 6); heart('#e0364a', 39, 46, 12); c.save(); c.translate(64, 56); c.rotate(.28); b('#fff', -19, -27, 38, 54, 6); f(INK, [0, -16], [13, 3], [0, 10], [-13, 3]); b(INK, -2.5, 4, 5, 14, 1); c.restore(); [[14, 84], [30, 88], [82, 18]].forEach(([x, y]) => o('#ffcf33', x, y, 7)); },
    volcano() { sky('#ffcba8'); sea(76); f('#7a5a5a', [4, 80], [38, 34], [62, 34], [96, 80]); f('#ff5a36', [38, 34], [62, 34], [58, 48], [54, 42], [50, 62], [45, 44], [42, 50]); [[50, 20, 12], [38, 14, 9], [62, 12, 10]].forEach(q => o('#8d7f86', ...q)); o('#ffb21e', 50, 31, 7); },
    gate() { sky('#ffd6c4'); sea(74, '#3d8fb8'); l('#d8432f', 3, [0, 40], [24, 18]); [24, 76].forEach(x => b('#d8432f', x - 4, 14, 8, 66, 0)); c.strokeStyle = '#d8432f'; c.lineWidth = 4; c.beginPath(); c.moveTo(24, 18); c.quadraticCurveTo(50, 84, 76, 18); c.stroke(); l('#d8432f', 3, [76, 18], [100, 40]); b('#d8432f', 0, 62, 100, 6, 0); [34, 42, 50, 58, 66].forEach(x => l('#d8432f', 1.5, [x, 62], [x, 48])); o('#fff', 14, 74, 20, 6); o('#fff', 88, 72, 18, 6); },
    star() { sky('#ff7a6b'); f('#ffcf33', ...Array.from({ length: 10 }, (_, i) => { const a = i * .628 - 1.57, r = i % 2 ? 17 : 38; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; })); b(INK, 40, 42, 20, 15, 3); f(INK, [60, 49], [69, 43], [69, 56]); },
    liberty() { sky('#a9d6f7'); b('#c9b99a', 30, 80, 40, 22, 2); f('#5fae98', [34, 82], [42, 46], [58, 46], [66, 82]); o('#5fae98', 50, 36, 11, 12); [-2, -1, 0, 1, 2].forEach(i => l('#5fae98', 4, [50 + i * 5, 27], [50 + i * 10, 14])); l('#5fae98', 9, [58, 50], [78, 24]); f('#ffb21e', [72, 20], [80, 2], [86, 20]); b('#4a917d', 30, 52, 14, 20, 2); o(INK, 46, 36, 1.8); o(INK, 54, 36, 1.8); },
    car() { sky('#ffe4a8'); b('#8d8f99', 0, 80, 100, 20, 0); b('#e0364a', 6, 52, 88, 24, 12); f('#bfe4f5', [36, 52], [46, 34], [52, 34], [52, 52]); b('#fff', 56, 44, 20, 10, 4); [26, 74].forEach(x => { o(INK, x, 78, 12); o('#fff', x, 78, 5); }); o('#ffe27a', 11, 60, 4); },
    heli() { sky('#c4e7fb'); l('#e8743b', 9, [58, 50], [94, 42]); o('#e8743b', 42, 54, 28, 21); o('#bfe4f5', 32, 50, 15, 13); b(INK, 40, 26, 4, 10, 0); l(INK, 4, [6, 26], [78, 26]); l(INK, 4, [22, 84], [64, 84]); l(INK, 3, [32, 74], [32, 84]); l(INK, 3, [52, 74], [52, 84]); l(INK, 3, [94, 32], [94, 52]); },
    burger() { sky('#ffd9a0'); c.fillStyle = '#e39a42'; c.beginPath(); c.arc(50, 46, 34, Math.PI, 0); c.fill(); [[36, 28], [52, 22], [64, 32]].forEach(([x, y]) => o('#fff3d6', x, y, 3, 2)); b('#5fb84f', 12, 46, 76, 8, 4); b('#e0474c', 16, 53, 68, 7, 2); b('#7a4326', 14, 59, 72, 12, 5); f('#ffcf33', [18, 59], [82, 59], [66, 69], [54, 60]); b('#e39a42', 16, 71, 68, 14, 7); },
    aurora() { sky('#22315e'); [['#5fe0b0', 10], ['#8a7bf0', 30], ['#4fc4e8', 52]].forEach(([k, x]) => { c.strokeStyle = k; c.globalAlpha = .75; c.lineWidth = 15; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 32, 24, x - 10, 40, x + 30, 68); c.stroke(); }); c.globalAlpha = 1; b('#eaf6ff', 0, 78, 100, 30, 0); f('#16254a', [70, 80], [80, 50], [90, 80]); f('#16254a', [10, 80], [18, 58], [26, 80]); },
    samovar() { sky('#ffe0d0'); o('#e0a92e', 50, 48, 24, 27); b('#c98f1c', 38, 72, 24, 8, 2); b('#c98f1c', 32, 80, 36, 8, 3); b('#c98f1c', 38, 16, 24, 8, 3); o('#c98f1c', 50, 12, 6); l('#c98f1c', 5, [26, 36], [16, 42], [26, 54]); l('#c98f1c', 5, [74, 36], [84, 42], [74, 54]); l('#c98f1c', 6, [50, 62], [50, 72]); o('#fff3c4', 42, 40, 6, 11); },
    izba() { sky('#cfe8f7'); b('#fff', 0, 82, 100, 20, 0); [48, 57, 66, 75].forEach((y, i) => b(i % 2 ? '#a56a3a' : '#8f5a30', 20, y, 60, 10, 3)); f('#3f78b8', [10, 50], [50, 14], [90, 50]); f('#fff', [36, 27], [50, 14], [64, 27]); b('#fff', 38, 54, 24, 24, 2); b('#ffd878', 42, 58, 16, 16, 1); l('#fff', 2, [50, 58], [50, 74]); },
    bear() { sky('#d2e6c8'); o('#8a5a3a', 28, 28, 13); o('#8a5a3a', 72, 28, 13); o('#8a5a3a', 50, 54, 35, 33); o('#e0bd94', 50, 66, 17, 14); o(INK, 50, 60, 7, 5); o(INK, 36, 48, 4); o(INK, 64, 48, 4); l(INK, 3, [50, 64], [50, 71]); },
    matryoshka() { sky('#fff0c4'); o('#d8344a', 50, 68, 29, 30); o('#d8344a', 50, 34, 22, 22); o('#ffe0c7', 50, 36, 15, 15); f('#5a3425', [36, 32], [50, 20], [64, 32], [50, 27]); o(INK, 44, 37, 2.2); o(INK, 56, 37, 2.2); o('#ff8fa3', 40, 42, 3); o('#ff8fa3', 60, 42, 3); o('#ffcf33', 50, 72, 16, 18); [[50, 64], [43, 74], [57, 74]].forEach(([x, y]) => o('#d8344a', x, y, 6)); },
    palace() { sky('#d6eefa'); b('#5fb8ae', 6, 46, 88, 42, 0); for (let i = 0; i < 9; i++) b('#fff', 9 + i * 10, 46, 3.5, 42, 0); for (let i = 0; i < 8; i++) { b('#ffd878', 14 + i * 10, 52, 4, 11, 1); b('#ffd878', 14 + i * 10, 70, 4, 11, 1); } b('#fff', 4, 41, 92, 6, 0); f('#fff', [34, 41], [50, 28], [66, 41]); o('#ffcf33', 50, 24, 7, 8); l('#ffcf33', 3, [50, 16], [50, 6]); },
    onion() { sky('#ffd9c4'); [[24, 48, '#3a6fd0', 11], [76, 48, '#2f8f6b', 11], [50, 26, '#e0364a', 14]].forEach(([x, y, k, r]) => { b('#d9634a', x - r * .75, y + r * .6, r * 1.5, 90, 0); b('#fff', x - r * .85, y + r * .75, r * 1.7, 4, 0); o(k, x, y, r, r); f(k, [x - r * .6, y - r * .7], [x, y - r * 1.7], [x + r * .6, y - r * .7]); l('#fff', 2.5, [x - r * .7, y + 3], [x + r * .7, y - 5]); o('#ffcf33', x, y - r * 1.8, 2.5); }); [24, 50, 76].forEach(x => b('#5b2a22', x - 4, 80, 8, 16, 4)); },
    sled() { sky('#d5e9f7'); b('#fff', 0, 80, 100, 20, 0); l('#7a4a2f', 5, [10, 80], [80, 80], [92, 68]); l('#7a4a2f', 4, [28, 80], [28, 64]); l('#7a4a2f', 4, [66, 80], [66, 64]); f('#e0364a', [16, 38], [30, 60], [82, 60], [78, 68], [20, 68]); o('#ffcf33', 46, 50, 9); o('#43b96b', 62, 50, 9); [[20, 16], [60, 20], [86, 34]].forEach(([x, y]) => o('#fff', x, y, 3)); },
    blini() { sky('#ffe3ea'); o('#fff', 50, 76, 42, 14); [70, 62, 54, 46].forEach((y, i) => o(i % 2 ? '#f4bd62' : '#e0a040', 50, y, 32, 10)); o('#e0364a', 50, 42, 16, 6); f('#e0364a', [38, 44], [36, 62], [44, 46]); [[44, 36], [54, 34], [50, 40]].forEach(([x, y]) => o('#a81f3c', x, y, 5)); },
  });
  return name => { c.save(); D[name](); c.restore(); c.restore(); };
};

// side: 0 dưới, 1 trái, 2 trên, 3 phải, -1 góc. Chữ luôn quay về phía người chơi.
export function tileCanvas(map, i, side) {
  const t = { ...TILES[i], ...place(map, i) }, S = 170, cv = document.createElement('canvas');
  const flat = side === 1 || side === 3, w = side < 0 || flat ? 1.5 : 1, h = side < 0 || !flat ? 1.5 : 1;
  cv.width = w * S; cv.height = h * S;
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  c.fillStyle = side < 0 ? { go: '#ffd9e1', jail: '#d9d1f7', pot: '#ffe8c4', tojail: '#ffefad' }[t.k] : { love: '#ffe1e9', luck: '#e8f8d6', tax: '#dcf5e8' }[t.k] || MAPS[map].paper;
  c.fillRect(0, 0, W, H);
  const band = 26, x0 = side === 3 && t.price && t.k !== 'tax' ? band : 0;
  const x1 = side === 1 && t.price && t.k !== 'tax' ? W - band : W, top = side === 0 && t.price && t.k !== 'tax' ? band : 0;
  const bottom = side === 2 && t.price && t.k !== 'tax' ? H - band : H;
  if (t.price && t.k !== 'tax') {
    c.fillStyle = t.k === 'land' ? GROUPS[t.g] : '#8a8fa8';
    if (side === 0) c.fillRect(0, 0, W, band); if (side === 2) c.fillRect(0, H - band, W, band);
    if (side === 1) c.fillRect(W - band, 0, band, H); if (side === 3) c.fillRect(0, 0, band, H);
  }
  { const r = side < 0 ? 24 : 15, q = r + 8; c.globalAlpha = .75; for (const [x, y] of [[x0 + q, top + q], [x1 - q, top + q], [x0 + q, bottom - q], [x1 - q, bottom - q]]) if (side < 0 || y < H / 2 || flat) sprig(c, map, x, y, r); c.globalAlpha = 1; }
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
export function artUrl(name) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 200;
  const c = cv.getContext('2d'); c.scale(2, 2); ART(c)(name); return cv.toDataURL();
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
