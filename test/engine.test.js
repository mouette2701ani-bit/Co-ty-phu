import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, act, botMove, actor, rent, owned, other } from '../public/engine.js';
import { TILES } from '../public/board.js';
import { MAPS, place } from '../public/maps.js';
import { cleanLook } from '../public/wardrobe.js';

const mk = (rounds = 0) => { const s = newGame([{ name: 'A', av: 0 }, { name: 'B', av: 1 }], rounds, () => 0); return s; };
const dice = (...d) => { const q = d.map(x => (x - 1) / 6 + 0.01); return () => q.shift() ?? 0; };

test('bàn cờ có 28 ô, mỗi màu đúng 2 ô', () => {
  assert.equal(TILES.length, 28);
  for (let g = 0; g < 8; g++) assert.equal(TILES.filter(t => t.g === g).length, 2);
});
test('mua đất rồi thu tiền thuê', () => {
  const s = mk(); act(s, 0, { t: 'roll' }, dice(1, 2));
  assert.equal(s.phase, 'buy'); act(s, 0, { t: 'buy' }); act(s, 0, { t: 'end' });
  assert.equal(s.players[0].money, 1420);
  act(s, 1, { t: 'roll' }, dice(2, 1));
  assert.equal(s.players[1].money, 1490); assert.equal(s.players[0].money, 1430);
});
test('đủ cặp màu nhân đôi tiền thuê và mở lâu đài', () => {
  const s = mk(); s.props = { 26: { o: 0, lv: 0, m: 0 }, 27: { o: 0, lv: 0, m: 0 } }; s.players[0].money = 5000;
  assert.equal(rent(s, 27), 80);
  for (let k = 0; k < 4; k++) act(s, 0, { t: 'build', i: 27 });
  assert.equal(rent(s, 27), 1200); assert.throws(() => act(s, 0, { t: 'build', i: 27 }));
  s.props[26].o = 1; s.props[27].lv = 2; assert.throws(() => act(s, 0, { t: 'build', i: 27 }), /cặp màu/);
});
test('gieo đôi ba lần thì vào Góc Giận Dỗi', () => {
  const s = mk(); s.dbl = 2; act(s, 0, { t: 'roll' }, dice(4, 4));
  assert.equal(s.players[0].pos, 7); assert.equal(s.players[0].jail, 1); assert.equal(s.phase, 'end');
});
test('ra khỏi Góc Giận Dỗi nhờ gieo đôi, không được gieo thêm', () => {
  const s = mk(); s.players[0].pos = 7; s.players[0].jail = 1; act(s, 0, { t: 'roll' }, dice(2, 2));
  assert.equal(s.players[0].pos, 11); act(s, 0, { t: 'pass' }); assert.equal(s.phase, 'end');
});
test('trao đổi đất và tiền', () => {
  const s = mk(); s.props = { 1: { o: 0, lv: 0, m: 0 }, 5: { o: 1, lv: 0, m: 0 } };
  act(s, 0, { t: 'offer', give: { tiles: [1], money: 100 }, get: { tiles: [5], money: 0 } });
  assert.throws(() => act(s, 0, { t: 'roll' })); act(s, 1, { t: 'accept' });
  assert.equal(s.props[5].o, 0); assert.equal(s.props[1].o, 1); assert.equal(s.players[1].money, 1600);
  assert.throws(() => act(s, 0, { t: 'offer', give: { money: -5 }, get: {} }));
  assert.throws(() => act(s, 0, { t: 'offer', give: { tiles: [5, 1] }, get: {} }));
});
test('nợ: người yêu giải cứu hoặc chịu thua', () => {
  const s = mk(); s.props = { 27: { o: 1, lv: 4, m: 0 }, 26: { o: 1, lv: 0, m: 0 } }; s.players[0].pos = 24; s.players[0].money = 100;
  act(s, 0, { t: 'roll' }, dice(1, 2)); assert.equal(s.phase, 'debt'); assert.equal(s.debtor, 0);
  const b = structuredClone(s); act(s, 1, { t: 'rescue' }); assert.equal(s.players[0].money, 0); assert.equal(s.phase, 'end');
  act(b, 0, { t: 'giveup' }); assert.equal(b.winner, 1);
});
test('dừng ở ô bài thì phải tự bóc, bóc hết tụ thì xáo lại', () => {
  const s = mk(); act(s, 0, { t: 'roll' }, dice(1, 1)); assert.equal(s.phase, 'draw');
  assert.throws(() => act(s, 0, { t: 'end' })); assert.throws(() => act(s, 1, { t: 'draw' }));
  const ev = act(s, 0, { t: 'draw' }); assert.equal(ev[0].t, 'card'); assert.equal(ev[0].deck, 'love');
  assert.equal(s.decks.love.length, 13); assert.notEqual(s.phase, 'draw');
  const q = mk(); q.players[0].pos = 9; q.phase = 'draw'; q.decks.luck = [0];
  act(q, 0, { t: 'draw' }); assert.equal(q.players[0].money, 1650); assert.throws(() => act(q, 0, { t: 'draw' }));
  q.phase = 'draw'; act(q, 0, { t: 'draw' }); assert.equal(q.decks.luck.length, 11);
});
test('mỗi phòng chơi có đủ tên riêng cho mọi ô đất, không trùng nhau', () => {
  for (const [k, m] of Object.entries(MAPS)) {
    const names = TILES.flatMap((t, i) => (t.k === 'land' || t.k === 'station' ? [place(k, i).name] : []));
    assert.equal(new Set(names).size, 19, k); if (k !== 'vn') assert.equal(Object.keys(m.at).length, 20, k);
  }
  const s = newGame([{ name: 'A', av: 0 }, { name: 'B', av: 1 }], 0, () => 0, 'jp'); act(s, 0, { t: 'roll' }, dice(1, 2));
  assert.equal(act(s, 0, { t: 'buy' })[0].why, 'Mua Hakodate');
});
test('chỉ khoản phạt mới bị đại pháo, mua đất và tặng quà thì không', () => {
  const s = mk(); act(s, 0, { t: 'roll' }, dice(1, 2)); assert.ok(!act(s, 0, { t: 'buy' }).some(e => e.fine)); act(s, 0, { t: 'end' });
  assert.ok(act(s, 1, { t: 'roll' }, dice(1, 2)).some(e => e.fine && e.from === 1)); assert.ok(!act(s, 0, { t: 'giftMoney', amt: 5 }).some(e => e.fine));
});
test('đầu hàng bất cứ lúc nào; quần áo bậy bạ bị thay bằng mặc định', () => {
  const s = mk(); const ev = act(s, 1, { t: 'giveup' }); assert.equal(s.winner, 0); assert.equal(ev.at(-1).why, 'giveup'); assert.throws(() => act(s, 0, { t: 'giveup' }));
  const l = cleanLook({ g: 1, hat: 999, top: '<b>', acc: 63, x: 1 }); assert.equal(l.g, 1); assert.equal(l.hat, 10); assert.equal(l.top, 5); assert.equal(l.acc, 63); assert.ok(!('x' in l)); cleanLook(null);
});
test('tặng tiền và sang tên đất, kể cả khi chưa tới lượt', () => {
  const s = mk(); s.props = { 27: { o: 1, lv: 4, m: 0 }, 5: { o: 0, lv: 0, m: 1 } };
  act(s, 1, { t: 'giftMoney', amt: 300 }); assert.deepEqual(s.players.map(p => p.money), [1800, 1200]);
  act(s, 1, { t: 'giftLand', i: 27 }); assert.deepEqual(s.props[27], { o: 0, lv: 4, m: 0 });
  act(s, 0, { t: 'giftLand', i: 5 }); assert.deepEqual(s.props[5], { o: 1, lv: 0, m: 1 });
  assert.equal(s.phase, 'roll'); assert.equal(s.turn, 0);
  for (const amt of [0, -5, 1.5, 9999, '10', null, NaN]) assert.throws(() => act(s, 0, { t: 'giftMoney', amt }));
  for (const i of [5, 99, 'toString', null]) assert.throws(() => act(s, 0, { t: 'giftLand', i }));
  s.trade = { from: 0, to: 1, give: { tiles: [27], money: 0 }, get: { tiles: [], money: 0 } };
  assert.throws(() => act(s, 0, { t: 'giftLand', i: 27 }));
});
test('tặng tiền giúp người đang nợ, người nợ thì không được tặng', () => {
  const s = mk(); s.players[0].money = -100; s.phase = 'debt'; s.debtor = 0; s.props = { 1: { o: 0, lv: 0, m: 0 } };
  assert.throws(() => act(s, 0, { t: 'giftLand', i: 1 }));
  act(s, 1, { t: 'giftMoney', amt: 40 }); assert.equal(s.phase, 'debt');
  act(s, 1, { t: 'giftMoney', amt: 60 }); assert.equal(s.phase, 'end'); assert.equal(s.players[0].money, 0);
});
test('không được đi sai lượt hoặc đụng ô không hợp lệ', () => {
  const s = mk(); assert.throws(() => act(s, 1, { t: 'roll' }));
  for (const i of [-1, 99, 'toString', null, {}]) assert.throws(() => act(s, 0, { t: 'build', i }));
});
test('1000 ván máy đấu máy đều kết thúc và tiền không sai', () => {
  let broke = 0, turns = 0;
  for (let g = 0; g < 1000; g++) {
    const s = newGame([{ name: 'A', av: 0 }, { name: 'B', av: 1 }], g % 2 ? 25 : 60);
    let n = 0;
    while (s.phase !== 'over') {
      assert.ok(n++ < 5000, 'ván bị kẹt ' + s.phase);
      const p = actor(s);
      act(s, p, s.phase === 'dare' ? { t: 'dareOk' } : botMove(s, p));
      for (const q of [0, 1]) assert.ok(Number.isInteger(s.players[q].money) && (s.players[q].money >= 0 || ['debt', 'over'].includes(s.phase) || (['buy', 'dare', 'draw'].includes(s.phase) && s.players[q].money >= -50)));
      assert.ok(owned(s, 0).length + owned(s, 1).length <= 19);
    }
    if (s.why === 'broke') broke++; turns += s.round;
  }
  console.log({ broke, avgRounds: turns / 1000 });
});
