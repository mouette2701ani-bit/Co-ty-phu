let ctx, on = true;
try { on = localStorage.getItem('ctp-sound') !== '0'; } catch {}
addEventListener('pointerdown', () => { try { ctx ??= new AudioContext(); ctx.resume(); } catch {} });
const note = (f, at = 0, len = .12, type = 'triangle', vol = .12) => {
  if (!on || ctx?.state !== 'running') return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
};
const seq = (fs, gap, ...r) => fs.forEach((f, i) => note(f, i * gap, ...r));
export const sfx = {
  dice: () => seq([190, 240, 170, 260, 210, 320], .15, .05, 'square', .05), hop: () => note(420 + Math.random() * 120, 0, .08),
  coin: () => seq([880, 1320], .07, .16), lose: () => seq([330, 262], .12, .2), card: () => seq([523, 659, 784], .07),
  build: () => seq([392, 523, 659, 784], .08, .14, 'square', .05), sad: () => seq([392, 370, 349, 294], .17, .25),
  love: () => seq([659, 784, 988, 1319], .09, .22), win: () => seq([523, 659, 784, 1047, 784, 1047, 1319], .14, .3), turn: () => seq([587, 880], .1),
};
export const soundOn = () => on;
export function toggleSound() { on = !on; try { localStorage.setItem('ctp-sound', on ? '1' : '0'); } catch {} return on; }
