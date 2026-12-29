let ctx, on = true;
try { on = localStorage.getItem('ctp-sound') !== '0'; } catch {}
addEventListener('pointerdown', () => { try { ctx ??= new AudioContext(); ctx.resume(); } catch {} });
const note = (f, at = 0, len = .12, type = 'triangle', vol = .12) => {
  if (!on || ctx?.state !== 'running') return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
};
const blast = (at = 0, len = .9, vol = .5, cutoff = 900) => {
  if (!on || ctx?.state !== 'running') return;
  const n = ctx.sampleRate * len | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at; s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(cutoff, t); f.frequency.exponentialRampToValueAtTime(60, t + len); g.gain.value = vol; s.connect(f).connect(g).connect(ctx.destination); s.start(t);
};
const slide = (a, b, len, type, vol, at = 0) => {
  if (!on || ctx?.state !== 'running') return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len);
  g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(vol, t + len * .45); g.gain.linearRampToValueAtTime(.001, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
};
const seq = (fs, gap, ...r) => fs.forEach((f, i) => note(f, i * gap, ...r));
export const sfx = {
  fuse: () => seq([1400, 1500, 1450, 1600], .08, .05, 'square', .02), fire: () => blast(0, .5, .45, 1400), boom: () => { blast(0, 1.1, .6, 800); note(70, 0, .5, 'sine', .3); },
  plane: () => { slide(58, 92, 4.6, 'sawtooth', .07); slide(87, 131, 4.6, 'sawtooth', .045); slide(1500, 260, 1.6, 'sine', .05, 1.2); },
  dice: () => seq([190, 240, 170, 260, 210, 320], .15, .05, 'square', .05), hop: () => note(420 + Math.random() * 120, 0, .08),
  coin: () => seq([880, 1320], .07, .16), lose: () => seq([330, 262], .12, .2), card: () => seq([523, 659, 784], .07),
  build: () => seq([392, 523, 659, 784], .08, .14, 'square', .05), sad: () => seq([392, 370, 349, 294], .17, .25),
  love: () => seq([659, 784, 988, 1319], .09, .22), win: () => seq([523, 659, 784, 1047, 784, 1047, 1319], .14, .3), turn: () => seq([587, 880], .1),
};
export const soundOn = () => on;
export function toggleSound() { on = !on; try { localStorage.setItem('ctp-sound', on ? '1' : '0'); } catch {} return on; }
