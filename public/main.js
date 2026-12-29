import { TILES, CARDS, AVATARS, HUMAN, EMOTES, GROUPS, DECKS, QUICK, LEVELS as LV } from './board.js';
import { MAPS, place, cardText } from './maps.js';
import { DEFAULT, cleanLook } from './wardrobe.js';
import { closet } from './closet.js';
import { photo, voice, audioUrl } from './media.js';
import { newGame, act, botMove, actor, other, rent, rentAt, houseCost, maxLevel, loan, redeem, worth, owned, hasPair, BAIL, SKIP } from './engine.js';
import { createScene } from './scene.js';
import { artUrl } from './art.js';
import { sfx, soundOn, toggleSound } from './sound.js';

const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const xu = n => n.toLocaleString('vi-VN') + ' xu';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const dlg = $('dlg');
let world, arts = [], artMap;
let map = 'vn'; // phòng chơi theo quốc gia
const nameOf = i => place(map, i).name;
const face = n => world.face(n);
function setMap(m) { map = MAPS[m] ? m : 'vn'; world.setMap(map); if (artMap !== map) { artMap = map; arts = TILES.map((_, i) => artUrl(place(map, i).art)); } }
let mode = null, s = null, seat = 0, busy = false, queue = [], names = [], ws, session = null, sent = false, epoch = 0, botTimer, dlgKind = '', log = [];

const me = () => (mode === 'hot' ? (s ? actor(s) : 0) : seat);
const nm = p => names[p]?.name ?? '';
const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };

// ---------- Hộp thoại ----------
function open(kind, html, on = {}) {
  dlgKind = kind; dlg.innerHTML = `<div class="${kind === 'card' ? 'card' : ''}">${html}</div>`;
  dlg.onclick = e => {
    if (e.target === dlg) return kind !== 'over' && close();
    const b = e.target.closest('[data-do]'); if (!b) return;
    const [k, ...r] = b.dataset.do.split(':'); k === 'close' ? close() : on[k]?.(...r);
  };
  if (!dlg.open) dlg.showModal();
}
const close = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener('close', () => { dlgKind = ''; });
dlg.addEventListener('cancel', e => { if (dlgKind === 'over') e.preventDefault(); });
const CLOSE = '<button data-do="close">Đóng</button>';

// ---------- Hiển thị ----------
function fly(p, cls, text, dy = 0) {
  const d = document.createElement('div'), [x, y] = world.screen(p); d.className = cls; d.textContent = text;
  d.style.left = Math.max(80, Math.min(innerWidth - 80, x)) + 'px'; d.style.top = Math.max(120, y - dy) + 'px';
  $('fly').append(d); setTimeout(() => d.remove(), cls === 'bubble' ? 4500 : 1700);
}
function flyPhoto(p, data) { fly(p, 'bubble', ''); const g = new Image(); g.alt = ''; g.src = data; $('fly').lastElementChild.append(g); }
function bars(money) {
  [0, 1].forEach(p => {
    const el = $('p' + p), n = names[p]; if (!n) return;
    el.className = 'who' + (s && s.phase !== 'over' && actor(s) === p ? ' on' : '') + (n.on === false ? ' off' : '');
    el.innerHTML = `<img alt="" src="${face(n)}"><b>${esc(n.name)}</b><span>${money[p].toLocaleString('vi-VN')}</span>`;
  });
}
function peers() {
  const lost = mode === 'net' ? names.findIndex((n, p) => p !== seat && n.on === false) : -1;
  const down = mode === 'net' && ws?.readyState !== 1;
  $('net').hidden = !down && !(lost >= 0); $('net').textContent = down ? 'Mất mạng, đang kết nối lại…' : lost >= 0 ? `${nm(lost)} đang mất kết nối, chờ một chút nhé` : '';
}
function layout() { if (!$('hud').hidden) {
  const c = $('chat'), open = !c.hidden, foot = document.querySelector('footer').offsetHeight + 4;
  world.pad(78, open && !wide() ? Math.max(foot, c.offsetHeight + 4) : foot, open && wide() ? 320 : 0);
} }

function render() {
  if (!s || busy) return;
  bars(s.players.map(p => p.money)); peers();
  $('round').textContent = s.rounds ? `Vòng ${s.round}/${s.rounds}` : `Vòng ${s.round}`;
  TILES.forEach((_, i) => world.setProp(i, s.props[i]));
  world.active(s.phase === 'over' ? -1 : actor(s)); world.focus(null); world.mark(s.phase === 'over' ? null : s.players[s.turn].pos);
  const m = me(), A = actor(s), P = s.players[m], here = { ...TILES[s.players[s.turn].pos], name: nameOf(s.players[s.turn].pos) }, who = nm(A), mine = A === m;
  let say = '', b = [];
  const B = (label, a, cls = '', off = false) => b.push([label, a, cls, off]);
  if (s.phase === 'over') { say = 'Ván chơi đã kết thúc.'; B('Xem kết quả', result, 'big'); }
  else if (s.trade) {
    if (mine) { say = `${nm(s.trade.from)} muốn trao đổi với ${mode === 'hot' ? who : 'bạn'}`; B('Xem đề nghị', showOffer, 'big'); }
    else { say = `Đang chờ ${who} trả lời đề nghị…`; B('Rút lại đề nghị', { t: 'cancel' }); }
  } else if (s.phase === 'dare') {
    const raw = CARDS.love[s.dare], c = { ...raw, text: cardText(map, raw) }, judge = mode === 'bot' && s.turn === seat ? other(seat) : m;
    if (mode !== 'net' || m !== s.turn) {
      say = mode === 'bot' && s.turn !== seat ? `${nm(s.turn)} đang làm thử thách: ${c.text}` : `${nm(s.turn)}: ${c.text}`;
      const j = mode === 'bot' && s.turn !== seat ? seat : judge;
      B(`Đạt! +${c.dare}`, [{ t: 'dareOk' }, j], 'big'); B('Chưa đạt', [{ t: 'dareNo' }, j]);
      if (mode === 'bot' && s.turn === seat) { if (c.cap) B(c.cap === 'photo' ? 'Chụp ảnh' : 'Ghi âm', () => capture(c.cap)); B(`Bỏ qua −${SKIP}`, [{ t: 'skip' }, seat]); }
    } else { say = c.text + ` ${nm(other(m))} sẽ chấm cho bạn.`; if (c.cap) B(c.cap === 'photo' ? 'Chụp ảnh' : 'Ghi âm', () => capture(c.cap), 'big'); B(`Bỏ qua, tặng ${SKIP} xu`, { t: 'skip' }); }
  } else if (s.phase === 'debt') {
    const need = -s.players[A].money;
    if (mine) { say = `${mode === 'net' || mode === 'bot' ? 'Bạn' : who} thiếu ${xu(need)}. Bán nhà hoặc cầm cố để trả nhé.`; B('Xoay tiền', lands, 'big'); if (mode === 'hot' && s.players[other(A)].money >= need) B('Người ấy cứu', [{ t: 'rescue' }, other(A)], 'sun'); B('Chịu thua', { t: 'giveup' }); }
    else { say = `${who} đang thiếu ${xu(need)}.`; if (P.money >= need) B(`Giải cứu −${need}`, { t: 'rescue' }, 'sun'); }
  } else if (!mine) say = s.phase === 'draw' ? `${who} đang bóc bài ${DECKS[here.k]}…` : `Tới lượt ${who}…`;
  else if (s.phase === 'draw') { say = `Chạm vào tụ bài ${DECKS[here.k]} trên bàn để bóc một lá!`; B(`Bóc bài ${DECKS[here.k]}`, { t: 'draw' }, 'big'); }
  else if (s.phase === 'roll') {
    if (P.jail) { say = `${nm(m)} đang bị giận. Gieo đôi để ra, hoặc làm hoà.`; B('Gieo', { t: 'roll' }, 'big'); B(`Quà làm hoà −${BAIL}`, { t: 'bail' }, 'sun', P.money < BAIL); if (P.free) B('Dùng vé', { t: 'bail', free: 1 }, 'sun'); }
    else { say = s.dbl ? 'Gieo đôi! Bạn được đi thêm lần nữa.' : mode === 'hot' ? `Tới lượt ${who}!` : 'Tới lượt bạn!'; B('Gieo xúc xắc', { t: 'roll' }, 'big'); }
  } else if (s.phase === 'buy') { say = `${here.name} chưa có chủ. Mua không?`; B(`Mua ${here.price} xu`, { t: 'buy' }, 'big', P.money < here.price); B('Xem', () => tile(s.players[s.turn].pos)); B('Bỏ qua', { t: 'pass' }); }
  else { say = `${here.name}. Xây nhà, trao đổi, hoặc kết thúc lượt.`; B('Kết thúc lượt', { t: 'end' }, 'big'); }
  $('say').textContent = say;
  $('acts').replaceChildren(...b.map(([label, a, cls, off]) => {
    const k = document.createElement('button'); k.textContent = label; k.className = cls; k.disabled = off;
    k.onclick = () => (typeof a === 'function' ? a() : Array.isArray(a) ? play(...a) : play(a)); return k;
  }));
  $('b-trade').disabled = !mine || !['roll', 'end'].includes(s.phase) || !!s.trade;
  layout();
  world.setPiles({ luck: s.decks.luck.length, love: s.decks.love.length }); world.deck(s.phase === 'draw' && !s.trade ? here.k : null);
  if (dlgKind === 'lands') lands();
  if (s.trade && mine && !(mode === 'bot') && dlgKind !== 'offer') showOffer(); else if (!s.trade && dlgKind === 'offer') close();
  clearTimeout(botTimer);
  if (mode === 'bot' && A === other(seat) && s.phase !== 'dare' && s.phase !== 'over') botTimer = setTimeout(() => play(botMove(s, A), A), 850);
}

// ---------- Diễn hoạt ----------
function note(t) { log.push(t); if (log.length > 60) log.shift(); if (!$('history').hidden) drawLog(); }
async function animate(e, id) {
  const pay = async () => {
    const { from, to, amt, why } = e;
    if (to === null && why.startsWith('Mua') || amt === 0) return;
    if (why === 'Quà tặng') { emote(from, 4); await world.wait(700); }
    if (e.fine) await world.cannon(from, { aim: sfx.fuse, fire: sfx.fire, hit() { sfx.boom(); fly(from, 'minus', '−' + amt); } });
    else if (from !== null) fly(from, 'minus', '−' + amt);
    if (from !== null) { note(`${nm(from)} trả ${amt} xu (${why})`); }
    if (to !== null && to !== 'pot') { fly(to, 'plus', '+' + amt, from === null ? 0 : 34); if (from === null) note(`${nm(to)} nhận ${amt} xu (${why})`); }
    if (from === null) sfx.coin(); else if (!e.fine) sfx.lose(); $('say').textContent = `${why}: ${xu(amt)}`;
    if (why === 'Quà tặng' || why.startsWith('Giải cứu') || why.startsWith('Hoàn thành')) { world.burst(to, 20); sfx.love(); }
    await world.wait(750);
  };
  switch (e.t) {
    case 'roll': sfx.dice(); world.focus(null); await world.roll(e.d); $('say').textContent = `${nm(e.p)} gieo được ${e.d[0] + e.d[1]}`; note(`${nm(e.p)} gieo ${e.d.join(' + ')}`); await world.wait(380); break;
    case 'move': world.mark(null); await world.walk(e.p, e.path, sfx.hop); await world.wait(260); break;
    case 'jump': e.jail ? sfx.sad() : sfx.love(); $('say').textContent = e.jail ? `${nm(e.p)} bị đưa vào Góc Giận Dỗi!` : `${nm(e.p)} được kéo lại gần!`; await world.jump(e.p, e.to); if (e.hug) world.burst(e.p); note(e.jail ? `${nm(e.p)} vào Góc Giận Dỗi` : `${nm(e.p)} được kéo tới ${nameOf(e.to)}`); await world.wait(400); break;
    case 'pay': await pay(); break;
    case 'card': {
      const raw = CARDS[e.deck][e.i], c = { ...raw, text: cardText(map, raw) }; sfx.hop(); $('say').textContent = `${nm(e.p)} bóc bài ${DECKS[e.deck]}…`; const put = await world.draw(e.deck); put?.(); if (id !== epoch) return; sfx.card(); note(`${nm(e.p)} bóc ${DECKS[e.deck]}: ${c.text}`);
      let done; const seen = new Promise(r => { done = r; });
      open('card', `<img alt="" src="${arts[TILES.findIndex(t => t.k === e.deck)]}"><h2>${DECKS[e.deck]}</h2><p>${esc(c.text)}</p>${c.dare ? `<div>Làm được: +${c.dare} xu</div>` : ''}<button class="big" data-do="ok">Đã xem</button>`, { ok: close });
      dlg.addEventListener('close', done, { once: true });
      await Promise.race([seen, new Promise(r => setTimeout(r, c.dare ? 7000 : 4500))]);
      if (id === epoch && dlgKind === 'card') close(); break;
    }
    case 'give': emote(e.p, 4); await world.wait(750); world.setProp(e.i, { o: e.to, lv: e.lv, m: e.m }, true); world.burst(e.to, 16); $('say').textContent = `${nm(e.p)} tặng ${nameOf(e.i)} cho ${nm(e.to)}!`; note(`${nm(e.p)} sang tên ${nameOf(e.i)} cho ${nm(e.to)}`); await world.wait(900); break;
    case 'own': world.setProp(e.i, { o: e.p, lv: 0, m: 0 }, true); fly(e.p, 'minus', '−' + TILES[e.i].price); sfx.build(); world.burst(e.p, 6); note(`${nm(e.p)} mua ${nameOf(e.i)}`); await world.wait(600); break;
    case 'build': world.setProp(e.i, { o: e.p, lv: e.lv, m: 0 }, true); if (!e.down) { sfx.build(); if (e.lv === 4) world.burst(-1, 24); note(`${nm(e.p)} xây ${LV[e.lv].toLowerCase()} ở ${nameOf(e.i)}`); } await world.wait(350); break;
    case 'stay': $('say').textContent = 'Chưa ra được, vẫn còn bị giận!'; await world.wait(700); break;
    case 'freed': world.burst(e.p); sfx.love(); note(`${nm(e.p)} đã làm hoà`); await world.wait(400); break;
    case 'dareNo': toast('Chưa đạt, lần sau cố lên nhé!'); await world.wait(400); break;
    case 'trade': toast(e.ok ? 'Trao đổi thành công!' : 'Lời đề nghị không thành.'); if (e.ok) { sfx.coin(); note('Hai bạn đã trao đổi'); } break;
    case 'turn': if (mode !== 'net' || e.p === seat) sfx.turn(); break;
    case 'over': if (e.winner >= 0) { const L = other(e.winner); $('say').textContent = e.why === 'giveup' ? `${nm(L)} đầu hàng! B-52 đang tới…` : `${nm(L)} thua cuộc! B-52 đang tới…`; note(`${nm(L)} thua cuộc`); await world.airstrike(L, { fly: sfx.plane, boom: sfx.boom }); } sfx.win(); if (e.winner >= 0) world.burst(e.winner, 30); break;
    case 'new': close(); log = []; break;
  }
}
async function pump() {
  if (busy) return; busy = true; const id = epoch;
  while (queue.length && id === epoch) {
    const u = queue.shift(); $('acts').replaceChildren(); $('b-trade').disabled = true;
    for (const e of u.ev) { await animate(e, id); if (id !== epoch) return; if (e.money) bars(e.money); }
    s = u.s; if (u.ev[0]?.t === 'new') world.setPlayers(s.players);
  }
  if (id !== epoch) return;
  busy = false; sent = false; render(); if (s.phase === 'over' && dlgKind !== 'over') result();
}
function begin(state) { epoch++; busy = false; queue = []; sent = false; s = state; close(); names = names.length ? names : s.players; setMap(s.map); world.setPlayers(s.players); $('lobby').hidden = true; $('hud').hidden = false; world.idle(false); unread = 0; badge(); chat(wide()); render(); if (s.phase === 'over') result(); }
function play(a, p = me()) {
  if (busy || sent) return;
  if (mode === 'net') { if (ws?.readyState !== 1) return toast('Đang kết nối lại, chờ chút nhé.'); sent = true; return tx({ t: 'act', a }); }
  try {
    const n = structuredClone(s), ev = act(n, p, a); queue.push({ s: n, ev }); store.set('ctp-local', { mode, s: n }); pump();
  } catch (e) { toast(e.message); }
}

// ---------- Bảng thông tin ----------
function tile(i) {
  const t = { ...TILES[i], name: nameOf(i) }, d = s?.props[i];
  const info = { go: 'Mỗi lần đi qua hoặc dừng ở đây, nhận 200 xu.', jail: 'Ghé chơi thì không sao. Bị đưa vào đây thì phải gieo đôi, tặng quà làm hoà 50 xu hoặc dùng Vé Làm Hoà.', pot: `Tiền phạt và tiền trà sữa dồn vào đây. Ai dừng lại sẽ nhận hết. Đang có ${xu(s?.pot ?? 0)}.`, tojail: 'Nói lỡ lời rồi! Đi thẳng vào Góc Giận Dỗi.', tax: 'Đóng 100 xu tiền trà sữa vào Quỹ Hẹn Hò.', love: 'Dừng ở đây thì bóc một lá trong tụ bài Khí Vận: có quà và có cả thử thách cho hai đứa.', luck: 'Dừng ở đây thì bóc một lá trong tụ bài Cơ Hội: hên xui!' }[t.k];
  let body = info ? `<p>${info}</p>` : '', acts = '';
  if (t.price && t.k !== 'tax') {
    if (d) body += `<p>Chủ nhà: <b>${esc(nm(d.o))}</b>${d.m ? ', đang cầm cố nên không thu tiền' : `, tiền thuê hiện tại ${xu(rent(s, i))}`}</p>`; else body += `<p>Chưa có chủ, giá ${xu(t.price)}</p>`;
    if (t.k === 'land') body += `<div class="rents">${LV.map((n, k) => `<div class="${d && d.lv === k ? 'now' : ''}"><span>${n}</span><span>${rentAt(i, k)}</span></div>`).join('')}</div><p>Xây mỗi cấp ${xu(houseCost(i))}. Có đủ 2 ô cùng màu: đất trống thu gấp đôi và xây được tới Lâu đài.</p>`;
    else body += '<p>Sở hữu 1, 2, 3 phương tiện thu lần lượt 50, 100, 200 xu.</p>';
    const m = me(), can = s && !busy && !s.trade && actor(s) === m && d?.o === m && s.phase !== 'dare' && s.phase !== 'over', M = can && s.players[m].money, debt = s?.phase === 'debt';
    if (can) {
      const btn = (l, a, off, c = '') => `<button class="${c}" data-do="act:${a}" ${off ? 'disabled' : ''}>${l}</button>`;
      if (t.k === 'land' && !d.m && d.lv < 4 && !debt) acts += d.lv < maxLevel(s, i) ? btn(`Xây ${LV[d.lv + 1].toLowerCase()} −${houseCost(i)}`, 'build', M < houseCost(i), 'sun') : '<p>Cần sở hữu cả cặp màu này để xây tiếp.</p>';
      if (d.lv) acts += btn(`Bán một cấp +${houseCost(i) / 2}`, 'sell'); else if (!d.m) acts += btn(`Cầm cố +${loan(i)}`, 'mortgage'); else if (!debt) acts += btn(`Chuộc lại −${redeem(i)}`, 'redeem', M < redeem(i), 'sun');
    }
  }
  if (d && d.o === me() && !busy && canGive(me())) acts += `<button data-do="gift">Sang tên cho ${esc(nm(other(me())))}</button>`;
  open('tile', `<div class="top"><img alt="" src="${arts[i]}"><h2>${t.name}</h2></div>${body}${acts}${CLOSE}`, { act: a => { close(); play({ t: a, i }); }, gift: () => giveLand(i, me()) });
}
const row = (i, extra = '', tag = 'button', attr = `data-do="tile:${i}"`) => { const t = { ...TILES[i], name: nameOf(i) }, d = s.props[i]; return `<${tag} class="prop" ${attr}><i style="background:${t.k === 'land' ? GROUPS[t.g] : '#8a8fa8'}"></i><img alt="" src="${arts[i]}"><span>${t.name}<small>${d.m ? 'Đang cầm cố' : (t.k === 'land' ? LV[d.lv] + ', ' : '') + 'thuê ' + rent(s, i)}${t.k === 'land' && hasPair(s, i) ? ', đủ cặp' : ''}</small></span>${extra}</${tag}>`; };
function lands() {
  if (!s) return; const m = me();
  const box = p => { const o = owned(s, p); return `<h3>${esc(nm(p))}: tổng tài sản ${xu(worth(s, p))}</h3><div class="list">${o.length ? o.map(i => row(i)).join('') : '<p>Chưa có mảnh đất nào.</p>'}</div>`; };
  open('lands', `<h2>Nhà đất</h2>${s.phase === 'debt' ? '<p>Chạm vào một ô để bán nhà hoặc cầm cố.</p>' : ''}${box(m)}${box(other(m))}${CLOSE}`, { tile: i => tile(+i) });
}
function trade() {
  const m = me(), o = other(m), side = (p, k) => { const L = owned(s, p).filter(i => !s.props[i].lv); return `<div class="list"><h3>${k === 'give' ? 'Bạn đưa' : esc(nm(o)) + ' đưa'}</h3>${L.map(i => row(i, `<input type="checkbox" id="${k}-${i}" data-side="${k}" value="${i}">`, 'label', `for="${k}-${i}"`)).join('') || '<p>Không có đất trống để đổi.</p>'}<label for="${k}-m">Thêm tiền (có ${xu(s.players[p].money)})</label><input id="${k}-m" type="number" inputmode="numeric" min="0" max="${s.players[p].money}" step="10" value="0"></div>`; };
  open('trade', `<h2>Trao đổi với ${esc(nm(o))}</h2><div class="sides">${side(m, 'give')}${side(o, 'get')}</div><button class="big" data-do="send">Gửi đề nghị</button>${CLOSE}`, {
    send() {
      const g = k => ({ tiles: [...dlg.querySelectorAll(`[data-side=${k}]:checked`)].map(x => +x.value), money: Math.floor(+$(k + '-m').value || 0) });
      const a = { t: 'offer', give: g('give'), get: g('get') };
      try { act(structuredClone(s), m, a); } catch (e) { return toast(e.message); }
      close(); play(a, m);
    },
  });
}
// ---------- Tặng quà ----------
const canGive = p => s && s.phase !== 'over' && !s.trade && s.players[p].money >= 0;
function give(a, p) { if (busy || sent) return toast('Chờ một chút rồi tặng nhé.'); close(); play(a, p); if (mode === 'bot') later(() => heard(other(seat), 'Quà cho máy thật hả? Cảm ơn nha!')); }
function gift() {
  const m = me(), o = other(m), M = s.players[m].money, L = owned(s, m);
  if (!canGive(m)) return toast(s.trade ? 'Trả lời xong lời đề nghị trao đổi đã nhé.' : s.phase === 'over' ? 'Ván đã kết thúc.' : 'Hãy trả nợ trước rồi mới tặng quà nhé.');
  open('gift', `<h2>${mode === 'hot' ? esc(nm(m)) + ' tặng' : 'Tặng'} ${esc(nm(o))}</h2><h3>Tặng tiền (đang có ${xu(M)})</h3><div id="amts">${[50, 100, 200, 500].map(n => `<button data-do="amt:${n}" ${n > M ? 'disabled' : ''}>${n}</button>`).join('')}</div><form class="row" id="giftform"><input id="giftamt" type="number" inputmode="numeric" min="1" max="${M}" step="1" placeholder="Số khác" aria-label="Số tiền muốn tặng"><button class="big">Tặng tiền</button></form><h3>Sang tên nhà đất</h3><div class="list">${L.map(i => row(i, '', 'button', `data-do="land:${i}"`)).join('') || '<p>Chưa có mảnh đất nào để tặng.</p>'}</div>${CLOSE}`, {
    amt: n => { $('giftamt').value = n; $('giftamt').focus(); }, land: i => giveLand(+i, m),
  });
  $('giftform').onsubmit = e => { e.preventDefault(); const amt = Number($('giftamt').value); if (!Number.isInteger(amt) || amt < 1) return toast('Nhập số tiền muốn tặng nhé.'); if (amt > s.players[m].money) return toast('Bạn không đủ tiền để tặng.'); give({ t: 'giftMoney', amt }, m); };
}
function giveLand(i, m) {
  const d = s.props[i], t = { name: nameOf(i) }, o = other(m);
  open('giveland', `<div class="top"><img alt="" src="${arts[i]}"><h2>Sang tên ${t.name} cho ${esc(nm(o))}?</h2></div><p>${d.lv ? `${LV[d.lv]} trên đất cũng thuộc về ${esc(nm(o))}. ` : ''}${d.m ? 'Ô này đang cầm cố, người nhận phải chuộc lại mới thu tiền được. ' : ''}Tặng rồi thì không tự lấy lại được.</p><div class="row"><button class="big" data-do="yes">Tặng luôn</button><button data-do="close">Để sau</button></div>`, { yes: () => give({ t: 'giftLand', i }, m) });
}
function showOffer() {
  const { from, give, get } = s.trade, side = x => `<div class="list">${x.tiles.map(i => row(i, '', 'div', '')).join('')}${x.money ? `<b>${xu(x.money)}</b>` : ''}${!x.tiles.length && !x.money ? '<p>Không có gì, chỉ có tấm lòng.</p>' : ''}</div>`;
  open('offer', `<h2>${esc(nm(from))} đề nghị</h2><h3>Bạn nhận được</h3>${side(give)}<h3>Bạn đưa lại</h3>${side(get)}<div class="row"><button class="big" data-do="yes">Đồng ý</button><button data-do="no">Từ chối</button></div>`, { yes: () => { close(); play({ t: 'accept' }); }, no: () => { close(); play({ t: 'decline' }); } });
}
const wide = () => innerWidth >= 900;
let msgs = [], unread = 0;
function badge() { $('unread').hidden = !unread; $('unread').textContent = unread > 9 ? '9+' : unread; }
function drawMsgs() {
  const box = $('msgs'), mine = mode === 'hot' ? 0 : seat;
  box.replaceChildren(...msgs.map(msg => {
    const { p, text, kind, data } = msg, d = document.createElement('div'), i = new Image(); d.className = `m s${p}` + (p === mine ? ' mine' : ''); i.alt = nm(p); i.src = face(names[p]);
    let x = document.createElement('span');
    if (!kind) x.textContent = text; else if (!data) x.textContent = kind === 'photo' ? 'Ảnh cũ đã được dọn' : 'Ghi âm cũ đã được dọn';
    else if (kind === 'photo') { x = document.createElement('button'); x.className = 'pic'; const g = new Image(); g.alt = `Ảnh ${nm(p)} gửi`; g.onload = () => { box.scrollTop = box.scrollHeight; }; g.src = data; x.append(g); x.onclick = () => viewPhoto(data, p); }
    else { x = msg.el ??= Object.assign(document.createElement('audio'), { controls: true, preload: 'metadata', src: audioUrl(data) }); }
    d.append(i, x); return d;
  }));
  if (!msgs.length) box.innerHTML = '<p class="none">Chưa có tin nào. Mở lời trước đi!</p>';
  box.scrollTop = box.scrollHeight;
}
function drawLog() { $('history').replaceChildren(...log.slice().reverse().map(x => { const d = document.createElement('div'); d.textContent = x; return d; })); }
function tab(isLog) { $('t-msg').setAttribute('aria-pressed', !isLog); $('t-log').setAttribute('aria-pressed', isLog); $('msgs').hidden = $('quick').hidden = $('chatform').hidden = isLog; $('history').hidden = !isLog; isLog ? drawLog() : drawMsgs(); }
function chat(on = $('chat').hidden, focus = false) {
  $('chat').hidden = !on; document.body.classList.toggle('chatting', on); $('b-chat').setAttribute('aria-expanded', on);
  if (on) { unread = 0; badge(); tab(false); if (focus && wide()) $('msg').focus(); }
  layout();
}
function viewPhoto(data, p) { open('view', `<h2>Ảnh của ${esc(nm(p))}</h2><img class="whole" alt="">${CLOSE}`); dlg.querySelector('.whole').src = data; }
function capture(kind) {
  if (busy && dlg.open) return;
  const send = data => { if (mode === 'net') { if (ws?.readyState !== 1) return toast('Đang mất mạng, chưa gửi được.'); tx({ t: 'media', data }); } else { heard(me(), '', { kind: kind === 'photo' ? 'photo' : 'voice', data }); if (mode === 'bot') later(() => heard(other(seat), kind === 'photo' ? 'Xinh quá, máy lưu làm hình nền!' : 'Giọng ngọt ghê, nghe lại lần nữa nào.')); } };
  (kind === 'photo' ? photo : voice)({ open, close, dlg, send, sound: sfx.hop });
}
function heard(p, text, media) {
  msgs.push({ p, text, ...media }); if (msgs.length > 80) msgs.shift();
  if ($('chat').hidden) { if (p !== seat) { unread++; badge(); } } else drawMsgs();
  if (media?.kind === 'photo') flyPhoto(p, media.data); else fly(p, 'bubble', media ? 'Đã gửi một đoạn ghi âm' : text); sfx.card();
}
const BOT = ['Hihi, tập trung chơi đi!', 'Máy cũng quý bạn lắm.', 'Đừng dụ, máy không giảm tiền thuê đâu.', 'Ván này máy thắng chắc!', 'Để dành câu đó cho người ấy nhé.', 'Bíp bíp, tim máy rung rinh.'];
const later = f => { const id = epoch; setTimeout(() => { if (id === epoch && s) f(); }, 1100 + Math.random() * 700); };
function speak(text) {
  text = text.trim(); if (!text) return true;
  if (mode === 'net') { if (ws?.readyState !== 1) { toast('Đang kết nối lại, chờ chút nhé.'); return false; } tx({ t: 'say', text }); return true; }
  heard(me(), text); if (mode === 'bot') later(() => heard(other(seat), BOT[Math.floor(Math.random() * BOT.length)]));
  return true;
}
let tossed = 0;
function toss(i) {
  if (Date.now() - tossed < 160) return; tossed = Date.now();
  if (mode === 'net') return tx({ t: 'emote', i });
  emote(me(), i); if (mode === 'bot' && Math.random() < .6) later(() => emote(other(seat), EMOTES[i].fx === 'hit' ? 10 : Math.floor(Math.random() * 8)));
}
// Icon bay theo hình vòng cung từ người ném sang người kia
function emote(p, i) {
  const { e, fx } = EMOTES[i], [x0, y0] = world.screen(p), [x1, y1] = world.screen(other(p)), d = document.createElement('div'), id = epoch;
  d.className = 'toss'; d.textContent = e; $('fly').append(d);
  const near = Math.hypot(x1 - x0, y1 - y0) < 90, up = near ? 130 : 90 + Math.abs(x1 - x0) * .25, at = (x, y, z, r) => `translate(${x - 26}px,${y - 26}px) scale(${z}) rotate(${r}deg)`;
  const path = Array.from({ length: 13 }, (_, k) => { const u = k / 12; return { transform: at(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * up, .6 + u * .6, fx === 'hit' ? u * 540 : Math.sin(u * 9) * 18) }; });
  const end = path.at(-1).transform; sfx.hop();
  d.animate(path, { duration: 720, easing: 'linear', fill: 'forwards' }).finished.then(() => {
    if (id === epoch && s) { world.react(other(p), fx === 'hit'); if (fx === 'love') { world.burst(other(p), 10); sfx.love(); } else if (fx === 'hit') sfx.lose(); else sfx.hop(); }
    return d.animate([{ transform: end, opacity: 1 }, { transform: at(x1, y1 - 18, 1.7, 0), opacity: 1, offset: .35 }, { transform: at(x1, y1 - 34, 1.4, 0), opacity: 0 }], { duration: 750, fill: 'forwards' }).finished;
  }).finally(() => d.remove());
}
function tray(on = $('tray').hidden) { $('tray').hidden = !on; $('b-icon').setAttribute('aria-expanded', on); layout(); }
function menu() {
  open('menu', `<h2>Cách chơi</h2><p>Gieo xúc xắc đi quanh đảo, mua đất, xây nhà rồi thu tiền thuê của người ấy. Dừng ở ô Cơ Hội hoặc Khí Vận thì chạm vào tụ bài trên bàn để bóc một lá. Nhà có 4 cấp: căn nhà, nhà phố, biệt thự, lâu đài; đủ 2 ô cùng màu mới xây được hai cấp cuối. Gieo đôi được đi tiếp, ba lần đôi liên tiếp thì vào Góc Giận Dỗi.</p><p>Bấm Tặng để tặng tiền hoặc sang tên nhà đất cho người ấy bất cứ lúc nào. Người hết tiền có thể được người kia giải cứu. Bị phạt tiền thì ăn đại pháo, còn ai thua thì B-52 tới dội bom. Hết số vòng, ai nhiều tài sản hơn sẽ thắng.</p><p>Kéo để xoay bàn cờ, chụm hoặc lăn chuột để phóng to, chạm vào ô để xem giá. Trong khung chat có nút chụp ảnh và ghi âm; ảnh và ghi âm chỉ gửi cho người ấy, server giữ tạm trong lúc phòng còn mở.</p><button data-do="sound">Âm thanh: ${soundOn() ? 'đang bật' : 'đang tắt'}</button>${s?.phase !== 'over' ? '<button data-do="yield">Đầu hàng</button>' : ''}<button data-do="quit">Rời ván chơi</button>${CLOSE}`, {
    sound() { toggleSound(); menu(); },
    yield() { const p = me(); open('yield', `<h2>${mode === 'hot' ? esc(nm(p)) + ' đầu hàng' : 'Đầu hàng'}?</h2><p>Ván kết thúc ngay, ${esc(nm(other(p)))} thắng, và B-52 sẽ tới thăm.</p><div class="row"><button class="big" data-do="yes">Đầu hàng</button><button data-do="close">Đánh tiếp</button></div>`, { yes() { if (busy || sent) return toast('Chờ một chút nhé.'); close(); play({ t: 'giveup' }, p); } }); },
    quit() { open('quit', `<h2>Rời ván này?</h2><p>${mode === 'net' ? 'Bạn sẽ không vào lại được phòng này.' : 'Ván đang chơi sẽ bị xoá.'}</p><div class="row"><button class="big" data-do="yes">Rời ván</button><button data-do="close">Ở lại</button></div>`, { yes: leave }); },
  });
}
function result() {
  const w = s.winner, W = [0, 1].map(p => worth(s, p));
  open('over', `<div class="card" style="display:grid;gap:12px">${w >= 0 ? `<img alt="" src="${face(s.players[w])}" style="background:var(--sun)">` : ''}<h2>${w < 0 ? 'Hoà nhau, đúng là trời sinh một cặp!' : esc(nm(w)) + ' là tỷ phú!'}</h2><p>${w < 0 ? 'Cùng đi trà sữa thôi.' : `${esc(nm(other(w)))} nợ ${esc(nm(w))} một điều ước.`}</p></div><div class="rents">${[0, 1].map(p => `<div class="${p === w ? 'now' : ''}"><span>${esc(nm(p))}</span><span>${xu(W[p])}</span></div>`).join('')}</div><button class="big" data-do="again">Chơi ván nữa</button><button data-do="leave">Về màn hình chính</button>`, {
    again() { close(); mode === 'net' ? play({ t: 'rematch' }) : local(mode, s.players); }, leave,
  });
}

// ---------- Vào ván ----------
function leave() {
  epoch++; clearTimeout(botTimer); session = null; store.set('ctp-net', null); store.set('ctp-local', null); mode = null;
  if (ws) { ws.onclose = null; ws.close(); ws = null; }
  s = null; names = []; queue = []; busy = false; log = []; msgs = []; close(); chat(false); tray(false); world.deck(null); $('hud').hidden = true; $('waiting').hidden = true; $('start').hidden = $('lobby').hidden = false; setMap(prefs().map); lobbyCast(); TILES.forEach((_, i) => world.setProp(i)); world.mark(null); world.focus(null); world.active(-1); world.pad(20, 20); world.idle(true);
}
let looks = { m: { ...DEFAULT.m }, f: { ...DEFAULT.f } };
const prefs = () => ({ av: document.querySelector('[name=av]:checked')?.value ?? 'm', map: document.querySelector('[name=map]:checked')?.value ?? 'vn' });
const who = v => (looks[v] ? { av: HUMAN, look: looks[v] } : { av: +v });
const lobbyCast = () => { const { av } = prefs(); world.setPlayers([who(av), who(av === 'f' ? 'm' : 'f')]); };
const picked = () => { const p = prefs(), name = $('name').value.trim(); store.set('ctp-me', { name, ...p, looks }); return { ...who(p.av), name: name || (looks[p.av] ? (p.av === 'f' ? 'Bạn nữ' : 'Bạn nam') : AVATARS[p.av]) }; };
function local(m, players) {
  const a = picked(), av = a.av === 0 ? 1 : 0, girl = prefs().av !== 'f', mate = a.av === HUMAN ? { ...who(girl ? 'f' : 'm'), name: girl ? 'Bạn nữ' : 'Bạn nam' } : { av, name: AVATARS[av] };
  mode = m; seat = 0; names = []; log = []; msgs = [];
  const st = newGame(players ?? [a, { ...mate, name: m === 'bot' ? (a.av === HUMAN ? 'Máy' : `Máy ${mate.name}`) : mate.name }], +$('rounds').value, Math.random, prefs().map);
  store.set('ctp-local', { mode, s: st }); TILES.forEach((_, i) => world.setProp(i)); begin(st);
}
const tx = m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
let tries = 0;
function connect(first) {
  const w = ws = new WebSocket(location.href.replace(/^http/, 'ws').split(/[?#]/)[0]); mode = 'net';
  w.onopen = () => { tries = 0; tx(first); };
  w.onmessage = e => { if (w === ws) receive(JSON.parse(e.data)); };
  w.onclose = () => {
    if (w !== ws) return; sent = false; peers();
    if (session) setTimeout(() => { if (session && w === ws) connect({ t: 'rejoin', ...session }); }, Math.min(8000, 700 * 2 ** tries++));
    else { ws = null; toast('Không kết nối được tới server.'); }
  };
}
setInterval(() => tx({ t: 'ping' }), 25000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tx({ t: 'ping' }); });
function receive(m) {
  if (m.t === 'room') {
    session = { code: m.code, token: m.token }; store.set('ctp-net', session); seat = m.seat; names = m.players; msgs = m.chat ?? [];
    try { history.replaceState(null, '', location.pathname + '?room=' + m.code); } catch {}
    if (m.s) return begin(m.s);
    $('start').hidden = true; $('waiting').hidden = false; $('roomcode').textContent = m.code; $('link').value = location.origin + location.pathname + '?room=' + m.code;
  } else if (m.t === 'up') { queue.push(m); pump(); }
  else if (m.t === 'peer') { if (names[m.p]) names[m.p].on = m.on; if (s) { bars(s.players.map(p => p.money)); peers(); } }
  else if (m.t === 'emote') { if (s) emote(m.p, m.i); }
  else if (m.t === 'say') heard(m.p, m.text, m.kind && { kind: m.kind, data: m.data });
  else if (m.t === 'gone') { toast('Phòng cũ đã đóng.'); leave(); history.replaceState(null, '', location.pathname); invite(); }
  else if (m.t === 'replaced') { session = null; toast('Ván này đang mở ở một tab khác.'); }
  else if (m.t === 'err') { sent = false; toast(m.msg); if (!session) { ws.onclose = null; ws.close(); ws = null; } }
}
function invite() {
  const code = new URLSearchParams(location.search).get('room')?.slice(0, 5).toUpperCase();
  $('invited').hidden = !code; $('joinrow').hidden = $('maps').hidden = !!code; $('go').textContent = code ? 'Vào chơi ngay' : 'Tạo phòng chơi online';
  if (code) $('invited').textContent = `Bạn được mời vào phòng ${code}`; return code;
}
async function boot() {
  try { await Promise.race([Promise.all([document.fonts.load('800 30px "Baloo 2"', 'Đảo ế'), document.fonts.load('700 30px "Baloo 2"', 'Đảo ế')]), new Promise(r => setTimeout(r, 3000))]); } catch {}
  try { world = createScene($('board')); } catch (e) { console.error(e); $('boot').textContent = 'Trình duyệt này chưa bật đồ hoạ 3D (WebGL). Hãy thử Chrome, Safari hoặc Edge bản mới.'; return; }
  const mine = store.get('ctp-me') ?? {}; $('name').value = mine.name ?? '';
  if (mine.looks) looks = { m: { ...cleanLook(mine.looks.m), g: 0 }, f: { ...cleanLook({ ...mine.looks.f, g: 1 }), g: 1 } };
  const picks = ['m', 'f', ...AVATARS.map((_, i) => String(i))], first = picks.includes(String(mine.av)) ? String(mine.av) : 'm', label = v => (v === 'm' ? 'Nam' : v === 'f' ? 'Nữ' : AVATARS[v]);
  $('avatars').insertAdjacentHTML('beforeend', picks.map(v => `<label for="av${v}"><input type="radio" name="av" id="av${v}" value="${v}" ${v === first ? 'checked' : ''}><img alt="" src="${face(who(v))}">${label(v)}</label>`).join(''));
  $('maps').insertAdjacentHTML('beforeend', Object.entries(MAPS).map(([k, m]) => `<label for="map-${k}"><input type="radio" name="map" id="map-${k}" value="${k}" ${k === (MAPS[mine.map] ? mine.map : 'vn') ? 'checked' : ''}><img alt="" src="${artUrl(m.art)}">${m.name}</label>`).join(''));
  const cast = () => { $('dress').hidden = !looks[prefs().av]; lobbyCast(); };
  $('avatars').onchange = cast; $('maps').onchange = () => setMap(prefs().map);
  $('dress').onclick = () => { const g = prefs().av; closet({ open, dlg, world, look: { ...looks[g] }, done(l) { looks[g] = l; $('av' + g).nextElementSibling.src = face(who(g)); picked(); lobbyCast(); } }); };
  setMap(prefs().map); cast();
  world.pad(20, 20); world.onTile(i => { if (s) tile(i); });
  $('b-land').onclick = lands; $('b-trade').onclick = trade; $('b-gift').onclick = gift; $('b-chat').onclick = () => chat(undefined, true); $('b-icon').onclick = () => tray();
  $('chatx').onclick = () => chat(false); $('t-msg').onclick = () => tab(false); $('t-log').onclick = () => tab(true); $('b-photo').onclick = () => capture('photo'); $('b-voice').onclick = () => capture('voice');
  $('chatform').onsubmit = e => { e.preventDefault(); if (speak($('msg').value)) $('msg').value = ''; };
  $('tray').innerHTML = EMOTES.map((x, i) => `<button aria-label="Ném ${x.e}" data-i="${i}">${x.e}</button>`).join(''); $('tray').onclick = e => { const b = e.target.closest('[data-i]'); if (b && s) toss(+b.dataset.i); };
  $('quick').innerHTML = QUICK.map(q => `<button type="button">${q}</button>`).join(''); $('quick').onclick = e => { if (e.target.closest('button')) speak(e.target.textContent); };
  world.onDeck(k => { if (!s || busy) return; const at = TILES[s.players[s.turn].pos].k; if (s.phase === 'draw' && actor(s) === me() && at === k) play({ t: 'draw' }); else toast(`Tụ bài ${DECKS[k]}: dừng ở ô ${DECKS[k]} mới được bóc.`); });
  if (window.visualViewport) visualViewport.addEventListener('resize', () => document.documentElement.style.setProperty('--kb', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px')); $('b-menu').onclick = menu;
  $('hot').onclick = () => local('hot'); $('bot').onclick = () => local('bot'); $('leave').onclick = () => { leave(); history.replaceState(null, '', location.pathname); invite(); };
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText($('link').value); toast('Đã sao chép link!'); } catch { $('link').select(); toast('Hãy giữ vào link để sao chép.'); } };
  $('start').onsubmit = e => { e.preventDefault(); if ($('online').hidden) return local('hot'); if (ws) return; const code = invite(); connect(code ? { t: 'join', code, ...picked(), name: $('name').value } : { t: 'create', map: prefs().map, rounds: +$('rounds').value, ...picked(), name: $('name').value }); };
  $('join').onclick = () => { const code = $('code').value.trim(); if (!code) return toast('Nhập mã phòng trước nhé.'); if (!ws) connect({ t: 'join', code, ...picked(), name: $('name').value }); };
  addEventListener('resize', layout);
  let net = false; try { net = (await (await fetch('ping.json')).json()).online === true; } catch {}
  $('online').hidden = !net; $('offline').hidden = net; $('boot').hidden = true; $('start').hidden = false;
  const room = net && invite(), old = store.get('ctp-net'), saved = store.get('ctp-local');
  if (net && old && (!room || room === old.code)) { session = old; connect({ t: 'rejoin', ...old }); }
  else if (!room && saved?.s?.phase && saved.s.phase !== 'over') { mode = saved.mode; begin(saved.s); }
}
boot();
