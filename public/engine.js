// Luật chơi thuần tuý: không DOM, không mạng. Dùng chung cho server và trình duyệt.
import { TILES, CARDS } from './board.js';
import { place } from './maps.js';

export const START = 1500, SALARY = 200, BAIL = 50, MAX_LV = 4, SKIP = 50;
const N = TILES.length, JAIL = TILES.findIndex(t => t.k === 'jail');
const RENT = [0.1, 0.4, 0.9, 1.8, 3];
const r10 = n => Math.max(10, Math.round(n / 10) * 10);
const fail = m => { throw new Error(m); };

export const other = p => 1 - p;
export const houseCost = i => r10(TILES[i].price / 2);
export const loan = i => TILES[i].price / 2;
export const redeem = i => Math.ceil(TILES[i].price * 0.55);
export const hasPair = (s, i) => TILES.every((t, j) => t.g !== TILES[i].g || s.props[j]?.o === s.props[i]?.o);
export const maxLevel = (s, i) => (hasPair(s, i) ? MAX_LV : 2);
export const rentAt = (i, lv) => r10(TILES[i].price * RENT[lv]);
export function rent(s, i) {
  const d = s.props[i];
  if (!d || d.m) return 0;
  if (TILES[i].k === 'station') return 25 * 2 ** TILES.filter((t, j) => t.k === 'station' && s.props[j]?.o === d.o).length;
  return rentAt(i, d.lv) * (d.lv === 0 && hasPair(s, i) ? 2 : 1);
}
export const owned = (s, p) => Object.keys(s.props).map(Number).filter(i => s.props[i].o === p);
export const worth = (s, p) => s.players[p].money + owned(s, p).reduce((a, i) =>
  a + (s.props[i].m ? loan(i) : TILES[i].price) + s.props[i].lv * (TILES[i].k === 'land' ? houseCost(i) : 0), 0);
// Người đang được chờ hành động
export const actor = s => s.trade ? s.trade.to : s.phase === 'dare' ? other(s.turn) : s.phase === 'debt' ? s.debtor : s.turn;

export function newGame(players, rounds = 0, rng = Math.random, map = 'vn') {
  const first = rng() < 0.5 ? 0 : 1;
  return {
    players: players.map(p => ({ name: p.name, av: p.av, look: p.look, money: START, pos: 0, jail: 0, free: 0 })),
    map, turn: first, first, phase: 'roll', dbl: 0, round: 1, rounds, pot: 0, props: {}, decks: { luck: [], love: [] },
    trade: null, dare: null, debtor: null, winner: null,
  };
}

export function act(s, p, a, rng = Math.random) {
  const ev = [];
  const add = (t, x = {}) => ev.push({ t, ...x, money: s.players.map(q => q.money) });
  const P = s.players[s.turn];
  const nameOf = i => place(s.map, i).name;
  const die = () => 1 + Math.floor(rng() * 6);

  function pay(from, to, amt, why, fine) {
    if (from !== null) s.players[from].money -= amt;
    if (to === 'pot') s.pot += amt; else if (to !== null) s.players[to].money += amt;
    add('pay', { from, to, amt, why, ...(fine && { fine }) }); // fine: bị phạt, ăn đại pháo
  }
  function settle() {
    for (const q of [s.turn, other(s.turn)]) if (s.players[q].money < 0) { s.phase = 'debt'; s.debtor = q; return; }
    s.debtor = null;
    s.phase = s.dbl && !P.jail ? 'roll' : 'end';
  }
  function toJail() { P.pos = JAIL; P.jail = 1; s.dbl = 0; add('jump', { p: s.turn, to: JAIL, jail: 1 }); settle(); }
  function walk(n) {
    const path = [], dir = Math.sign(n);
    let paid = false;
    for (let k = 0; k < Math.abs(n); k++) {
      P.pos = (P.pos + dir + N) % N; path.push(P.pos);
      if (P.pos === 0 && dir > 0) paid = true;
    }
    add('move', { p: s.turn, path });
    if (paid) pay(null, s.turn, SALARY, 'Qua Xuất Phát');
    landed();
  }
  function landed() {
    const i = P.pos, t = TILES[i], d = s.props[i];
    if (t.price && t.k !== 'tax') {
      if (!d) { s.phase = 'buy'; return; }
      if (d.o !== s.turn && rent(s, i)) pay(s.turn, d.o, rent(s, i), 'Tiền thuê ' + nameOf(i), 1);
    } else if (t.k === 'tax') pay(s.turn, 'pot', t.price, nameOf(i), 1);
    else if (t.k === 'pot' && s.pot) { const n = s.pot; s.pot = 0; pay(null, s.turn, n, 'Mở Quỹ Hẹn Hò'); }
    else if (t.k === 'tojail') return toJail();
    else if (t.k === 'luck' || t.k === 'love') { s.phase = 'draw'; return; }
    settle();
  }
  function card(deck) {
    if (!s.decks[deck].length) {
      const d = CARDS[deck].map((_, i) => i);
      for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
      s.decks[deck] = d;
    }
    const i = s.decks[deck].pop(), c = CARDS[deck][i], me = s.turn;
    add('card', { p: me, deck, i });
    if (c.dare) { s.phase = 'dare'; s.dare = i; return; }
    if (c.jail) return toJail();
    if (c.back) return walk(-c.back);
    if (c.to !== undefined) return walk((c.to - P.pos + N) % N || N);
    if (c.m) c.m > 0 ? pay(null, me, c.m, 'Cơ hội') : pay(me, 'pot', -c.m, 'Cơ hội', 1);
    if (c.x) c.x > 0 ? pay(other(me), me, c.x, 'Khí vận', 1) : pay(me, other(me), -c.x, 'Khí vận', 1);
    if (c.both) { pay(null, me, c.both, 'Quỹ chung'); pay(null, other(me), c.both, 'Quỹ chung'); }
    if (c.free) P.free++;
    if (c.repair) {
      const n = owned(s, me).reduce((x, j) => x + s.props[j].lv, 0) * c.repair;
      if (n) pay(me, 'pot', n, 'Sửa nhà', 1);
    }
    if (c.hug) { const q = s.players[other(me)]; q.pos = P.pos; q.jail = 0; add('jump', { p: other(me), to: P.pos, hug: 1 }); }
    settle();
  }
  function over(winner, why) { s.phase = 'over'; s.winner = winner; s.why = why; s.trade = null; add('over', { winner, why }); }

  if (s.phase === 'over') fail('Ván đã kết thúc.');
  if (a.t === 'giveup') { over(other(p), s.players[p].money < 0 ? 'broke' : 'giveup'); return ev; }

  if (s.trade) {
    const { from, to, give, get } = s.trade;
    if (a.t === 'cancel' && p === from) { s.trade = null; add('trade', { ok: 0 }); return ev; }
    if (p !== to || !['accept', 'decline'].includes(a.t)) fail('Đang chờ trả lời lời đề nghị trao đổi.');
    s.trade = null;
    if (a.t === 'accept') {
      give.tiles.forEach(i => { s.props[i].o = to; });
      get.tiles.forEach(i => { s.props[i].o = from; });
      s.players[from].money += get.money - give.money;
      s.players[to].money += give.money - get.money;
    }
    add('trade', { ok: a.t === 'accept' ? 1 : 0 });
    return ev;
  }
  // Tặng tiền hoặc sang tên đất: ai cũng làm được, không cần tới lượt
  if (a.t === 'giftMoney' || a.t === 'giftLand') {
    const to = other(p), G = s.players[p];
    if (G.money < 0) fail('Hãy trả nợ trước rồi mới tặng quà nhé.');
    if (a.t === 'giftMoney') {
      if (!Number.isInteger(a.amt) || a.amt < 1) fail('Số tiền không hợp lệ.');
      if (a.amt > G.money) fail('Bạn không đủ tiền để tặng.');
      pay(p, to, a.amt, 'Quà tặng');
    } else {
      const d = Object.hasOwn(s.props, a.i) && s.props[a.i];
      if (!d || d.o !== p) fail('Ô này không phải của bạn.');
      d.o = to; add('give', { p, to, i: Number(a.i), lv: d.lv, m: d.m });
    }
    if (s.phase === 'debt') settle();
    return ev;
  }
  if (s.phase === 'dare') {
    const amt = CARDS.love[s.dare].dare;
    if (p === s.turn && a.t === 'skip') pay(p, other(p), SKIP, 'Bỏ thử thách', 1);
    else if (p !== s.turn && a.t === 'dareOk') pay(null, s.turn, amt, 'Hoàn thành thử thách');
    else if (p !== s.turn && a.t === 'dareNo') add('dareNo');
    else fail('Đang chờ thử thách.');
    s.dare = null; settle();
    return ev;
  }
  const debt = s.phase === 'debt';
  if (debt && p !== s.debtor) {
    if (a.t !== 'rescue') fail('Đang chờ người ấy xoay tiền.');
    const n = -s.players[s.debtor].money;
    if (s.players[p].money < n) fail('Bạn không đủ tiền để cứu.');
    pay(p, s.debtor, n, 'Giải cứu người yêu'); settle();
    return ev;
  }
  if (!debt && p !== s.turn) fail('Chưa tới lượt bạn.');

  const mine = () => { const d = Object.hasOwn(s.props, a.i) && s.props[a.i]; if (!d || d.o !== p) fail('Ô này không phải của bạn.'); return d; };
  const Q = s.players[p];
  switch (a.t) {
    case 'roll': {
      if (s.phase !== 'roll') fail('Chưa thể gieo xúc xắc.');
      const d = [die(), die()], same = d[0] === d[1];
      add('roll', { p, d });
      if (P.jail) {
        s.dbl = 0;
        if (!same && P.jail < 3) { P.jail++; add('stay', { p }); settle(); break; }
        if (!same) pay(p, 'pot', BAIL, 'Quà làm hoà');
        P.jail = 0; add('freed', { p });
      } else {
        s.dbl = same ? s.dbl + 1 : 0;
        if (s.dbl === 3) { toJail(); break; }
      }
      walk(d[0] + d[1]);
      break;
    }
    case 'bail':
      if (s.phase !== 'roll' || !P.jail) fail('Bạn đang tự do mà!');
      if (a.free) { if (!P.free) fail('Bạn không có Vé Làm Hoà.'); P.free--; }
      else { if (P.money < BAIL) fail('Không đủ tiền.'); pay(p, 'pot', BAIL, 'Quà làm hoà'); }
      P.jail = 0; add('freed', { p });
      break;
    case 'buy': {
      if (s.phase !== 'buy') fail('Không có gì để mua.');
      const i = P.pos;
      if (P.money < TILES[i].price) fail('Không đủ tiền. Thử cầm cố hoặc bán bớt nhà nhé.');
      s.props[i] = { o: p, lv: 0, m: 0 };
      pay(p, null, TILES[i].price, 'Mua ' + nameOf(i));
      add('own', { p, i }); settle();
      break;
    }
    case 'draw': if (s.phase !== 'draw') fail('Chưa được bóc bài.'); card(TILES[P.pos].k); break;
    case 'pass': if (s.phase !== 'buy') fail('Không thể bỏ qua.'); settle(); break;
    case 'build': {
      const d = mine();
      if (debt) fail('Hãy trả nợ trước đã.');
      if (TILES[a.i].k !== 'land' || d.m) fail('Không xây được ở đây.');
      if (d.lv >= maxLevel(s, a.i)) fail(d.lv >= MAX_LV ? 'Đã là lâu đài rồi.' : 'Cần đủ cặp màu để xây tiếp.');
      if (Q.money < houseCost(a.i)) fail('Không đủ tiền.');
      d.lv++; pay(p, null, houseCost(a.i), 'Xây ở ' + nameOf(a.i)); add('build', { p, i: a.i, lv: d.lv });
      break;
    }
    case 'sell': {
      const d = mine();
      if (!d.lv) fail('Không có nhà để bán.');
      d.lv--; pay(null, p, houseCost(a.i) / 2, 'Bán nhà'); add('build', { p, i: a.i, lv: d.lv, down: 1 });
      if (debt) settle();
      break;
    }
    case 'mortgage': {
      const d = mine();
      if (d.lv || d.m) fail(d.m ? 'Ô này đã cầm cố.' : 'Hãy bán hết nhà trước.');
      d.m = 1; pay(null, p, loan(a.i), 'Cầm cố ' + nameOf(a.i));
      if (debt) settle();
      break;
    }
    case 'redeem': {
      const d = mine();
      if (!d.m || debt) fail('Không chuộc được.');
      if (Q.money < redeem(a.i)) fail('Không đủ tiền.');
      d.m = 0; pay(p, null, redeem(a.i), 'Chuộc ' + nameOf(a.i));
      break;
    }
    case 'offer': {
      if (!['roll', 'end'].includes(s.phase)) fail('Chưa thể trao đổi lúc này.');
      const side = (x, q) => {
        const tiles = [...new Set(Array.isArray(x?.tiles) ? x.tiles : [])], money = x?.money ?? 0;
        if (!Number.isInteger(money) || money < 0 || money > Math.max(0, s.players[q].money)) fail('Số tiền không hợp lệ.');
        if (!tiles.every(i => Number.isInteger(i) && s.props[i]?.o === q && !s.props[i].lv)) fail('Chỉ đổi được đất chưa xây nhà.');
        return { tiles, money };
      };
      const give = side(a.give, p), get = side(a.get, other(p));
      if (!give.tiles.length && !give.money && !get.tiles.length && !get.money) fail('Lời đề nghị đang trống.');
      s.trade = { from: p, to: other(p), give, get }; add('offer', { p });
      break;
    }
    case 'end': {
      if (s.phase !== 'end') fail('Chưa thể kết thúc lượt.');
      s.turn = other(s.turn); s.dbl = 0; s.phase = 'roll';
      if (s.turn === s.first) s.round++;
      if (s.rounds && s.round > s.rounds) {
        s.round = s.rounds;
        const w = [worth(s, 0), worth(s, 1)];
        over(w[0] === w[1] ? -1 : w[0] > w[1] ? 0 : 1, 'time');
      } else add('turn', { p: s.turn });
      break;
    }
    default: fail('Hành động không hợp lệ.');
  }
  return ev;
}

// Máy chơi đơn giản, để chơi thử một mình
export function botMove(s, p) {
  const me = s.players[p], mine = owned(s, p), t = TILES[me.pos];
  if (s.trade) {
    const val = side => side.money + side.tiles.reduce((n, i) => n + TILES[i].price * (s.props[i].m ? 0.6 : 1) *
      (TILES.some((x, j) => j !== i && x.g !== undefined && x.g === TILES[i].g && s.props[j]) ? 1.6 : 1.1), 0);
    return { t: val(s.trade.give) >= val(s.trade.get) ? 'accept' : 'decline' };
  }
  if (s.phase === 'debt') {
    const free = mine.find(i => !s.props[i].lv && !s.props[i].m), built = mine.find(i => s.props[i].lv);
    return free !== undefined ? { t: 'mortgage', i: free } : built !== undefined ? { t: 'sell', i: built } : { t: 'giveup' };
  }
  if (s.phase === 'draw') return { t: 'draw' };
  if (s.phase === 'buy') return { t: me.money >= t.price + 80 ? 'buy' : 'pass' };
  if (s.phase === 'roll' && me.jail) return me.free ? { t: 'bail', free: 1 } : me.money > 400 ? { t: 'bail' } : { t: 'roll' };
  if (s.phase === 'end') {
    const up = mine.filter(i => TILES[i].k === 'land' && !s.props[i].m && s.props[i].lv < maxLevel(s, i) && me.money - houseCost(i) > 300);
    if (up.length) return { t: 'build', i: up.sort((x, y) => TILES[y].price - TILES[x].price)[0] };
    const back = mine.find(i => s.props[i].m && me.money - redeem(i) > 400);
    return back !== undefined ? { t: 'redeem', i: back } : { t: 'end' };
  }
  return { t: 'roll' };
}
