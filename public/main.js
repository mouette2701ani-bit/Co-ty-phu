import { TILES, CARDS, AVATARS, EMOTES, GROUPS } from './board.js';
import { newGame, act, botMove, actor, other, rent, rentAt, houseCost, maxLevel, loan, redeem, worth, owned, hasPair, BAIL, SKIP } from './engine.js';
import { createScene } from './scene.js';
import { artUrl } from './art.js';
import { sfx, soundOn, toggleSound } from './sound.js';

const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const xu = n => n.toLocaleString('vi-VN') + ' xu';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const LV = ['Đất trống', '1 nhà', '2 nhà', '3 nhà', 'Lâu đài'];
const dlg = $('dlg');
let world, faces = [], arts = [];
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
function bars(money) {
  [0, 1].forEach(p => {
    const el = $('p' + p), n = names[p]; if (!n) return;
    el.className = 'who' + (s && s.phase !== 'over' && actor(s) === p ? ' on' : '') + (n.on === false ? ' off' : '');
    el.innerHTML = `<img alt="" src="${faces[n.av]}"><b>${esc(n.name)}</b><span>${money[p].toLocaleString('vi-VN')}</span>`;
  });
}
function peers() {
  const lost = mode === 'net' ? names.findIndex((n, p) => p !== seat && n.on === false) : -1;
  const down = mode === 'net' && ws?.readyState !== 1;
  $('net').hidden = !down && !(lost >= 0); $('net').textContent = down ? 'Mất mạng, đang kết nối lại…' : lost >= 0 ? `${nm(lost)} đang mất kết nối, chờ một chút nhé` : '';
}
function layout() { if (!$('hud').hidden) world.pad(78, document.querySelector('footer').offsetHeight + 4); }

function render() {
  if (!s || busy) return;
  bars(s.players.map(p => p.money)); peers();
  $('round').textContent = s.rounds ? `Vòng ${s.round}/${s.rounds}` : `Vòng ${s.round}`;
  TILES.forEach((_, i) => world.setProp(i, s.props[i]));
  world.active(s.phase === 'over' ? -1 : actor(s)); world.focus(null); world.mark(s.phase === 'over' ? null : s.players[s.turn].pos);
  const m = me(), A = actor(s), P = s.players[m], here = TILES[s.players[s.turn].pos], who = nm(A), mine = A === m;
  let say = '', b = [];
  const B = (label, a, cls = '', off = false) => b.push([label, a, cls, off]);
  if (s.phase === 'over') { say = 'Ván chơi đã kết thúc.'; B('Xem kết quả', result, 'big'); }
  else if (s.trade) {
    if (mine) { say = `${nm(s.trade.from)} muốn trao đổi với ${mode === 'hot' ? who : 'bạn'}`; B('Xem đề nghị', showOffer, 'big'); }
    else { say = `Đang chờ ${who} trả lời đề nghị…`; B('Rút lại đề nghị', { t: 'cancel' }); }
  } else if (s.phase === 'dare') {
    const c = CARDS.love[s.dare], judge = mode === 'bot' && s.turn === seat ? other(seat) : m;
    if (mode !== 'net' || m !== s.turn) {
      say = mode === 'bot' && s.turn !== seat ? `${nm(s.turn)} đang làm thử thách: ${c.text}` : `${nm(s.turn)}: ${c.text}`;
      const j = mode === 'bot' && s.turn !== seat ? seat : judge;
      B(`Đạt! +${c.dare}`, [{ t: 'dareOk' }, j], 'big'); B('Chưa đạt', [{ t: 'dareNo' }, j]);
      if (mode === 'bot' && s.turn === seat) B(`Bỏ qua −${SKIP}`, [{ t: 'skip' }, seat]);
    } else { say = c.text + ` ${nm(other(m))} sẽ chấm cho bạn.`; B(`Bỏ qua, tặng ${SKIP} xu`, { t: 'skip' }); }
  } else if (s.phase === 'debt') {
    const need = -s.players[A].money;
    if (mine) { say = `${mode === 'net' || mode === 'bot' ? 'Bạn' : who} thiếu ${xu(need)}. Bán nhà hoặc cầm cố để trả nhé.`; B('Xoay tiền', lands, 'big'); if (mode === 'hot' && s.players[other(A)].money >= need) B('Người ấy cứu', [{ t: 'rescue' }, other(A)], 'sun'); B('Chịu thua', { t: 'giveup' }); }
    else { say = `${who} đang thiếu ${xu(need)}.`; if (P.money >= need) B(`Giải cứu −${need}`, { t: 'rescue' }, 'sun'); }
  } else if (!mine) say = `Tới lượt ${who}…`;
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
  if (dlgKind === 'lands') lands();
  if (s.trade && mine && !(mode === 'bot') && dlgKind !== 'offer') showOffer(); else if (!s.trade && dlgKind === 'offer') close();
  clearTimeout(botTimer);
  if (mode === 'bot' && A === other(seat) && s.phase !== 'dare' && s.phase !== 'over') botTimer = setTimeout(() => play(botMove(s, A), A), 850);
}

// ---------- Diễn hoạt ----------
function note(t) { log.push(t); if (log.length > 60) log.shift(); }
async function animate(e, id) {
  const pay = async () => {
    const { from, to, amt, why } = e;
    if (to === null && why.startsWith('Mua') || amt === 0) return;
    if (from !== null) { fly(from, 'minus', '−' + amt); note(`${nm(from)} trả ${amt} xu (${why})`); }
    if (to !== null && to !== 'pot') { fly(to, 'plus', '+' + amt, from === null ? 0 : 34); if (from === null) note(`${nm(to)} nhận ${amt} xu (${why})`); }
    from === null ? sfx.coin() : sfx.lose(); $('say').textContent = `${why}: ${xu(amt)}`;
    if (why.startsWith('Giải cứu') || why.startsWith('Hoàn thành')) { world.burst(to, 20); sfx.love(); }
    await world.wait(750);
  };
  switch (e.t) {
    case 'roll': sfx.dice(); world.focus(null); await world.roll(e.d); $('say').textContent = `${nm(e.p)} gieo được ${e.d[0] + e.d[1]}`; note(`${nm(e.p)} gieo ${e.d.join(' + ')}`); await world.wait(380); break;
    case 'move': world.mark(null); await world.walk(e.p, e.path, sfx.hop); await world.wait(260); break;
    case 'jump': e.jail ? sfx.sad() : sfx.love(); $('say').textContent = e.jail ? `${nm(e.p)} bị đưa vào Góc Giận Dỗi!` : `${nm(e.p)} được kéo lại gần!`; await world.jump(e.p, e.to); if (e.hug) world.burst(e.p); note(e.jail ? `${nm(e.p)} vào Góc Giận Dỗi` : `${nm(e.p)} được kéo tới ${TILES[e.to].name}`); await world.wait(400); break;
    case 'pay': await pay(); break;
    case 'card': {
      const c = CARDS[e.deck][e.i]; sfx.card(); note(`${nm(e.p)} rút thẻ: ${c.text}`);
      let done; const seen = new Promise(r => { done = r; });
      open('card', `<img alt="" src="${arts[TILES.findIndex(t => t.k === e.deck)]}"><h2>${e.deck === 'love' ? 'Thẻ Yêu Thương' : 'Thẻ Vận May'}</h2><p>${esc(c.text)}</p>${c.dare ? `<div>Làm được: +${c.dare} xu</div>` : ''}<button class="big" data-do="ok">Đã xem</button>`, { ok: close });
      dlg.addEventListener('close', done, { once: true });
      await Promise.race([seen, new Promise(r => setTimeout(r, c.dare ? 7000 : 4500))]);
      if (id === epoch && dlgKind === 'card') close(); break;
    }
    case 'own': world.setProp(e.i, { o: e.p, lv: 0, m: 0 }, true); fly(e.p, 'minus', '−' + TILES[e.i].price); sfx.build(); world.burst(e.p, 6); note(`${nm(e.p)} mua ${TILES[e.i].name}`); await world.wait(600); break;
    case 'build': world.setProp(e.i, { o: e.p, lv: e.lv, m: 0 }, true); if (!e.down) { sfx.build(); if (e.lv === 4) world.burst(-1, 24); note(`${nm(e.p)} xây ${LV[e.lv].toLowerCase()} ở ${TILES[e.i].name}`); } await world.wait(350); break;
    case 'stay': $('say').textContent = 'Chưa ra được, vẫn còn bị giận!'; await world.wait(700); break;
    case 'freed': world.burst(e.p); sfx.love(); note(`${nm(e.p)} đã làm hoà`); await world.wait(400); break;
    case 'dareNo': toast('Chưa đạt, lần sau cố lên nhé!'); await world.wait(400); break;
    case 'trade': toast(e.ok ? 'Trao đổi thành công!' : 'Lời đề nghị không thành.'); if (e.ok) { sfx.coin(); note('Hai bạn đã trao đổi'); } break;
    case 'turn': if (mode !== 'net' || e.p === seat) sfx.turn(); break;
    case 'over': sfx.win(); if (e.winner >= 0) world.burst(e.winner, 30); break;
    case 'new': close(); log = []; break;
  }
}
async function pump() {
  if (busy) return; busy = true; const id = epoch;
  while (queue.length && id === epoch) {
    const u = queue.shift(); $('acts').replaceChildren(); $('b-trade').disabled = true;
    for (const e of u.ev) { await animate(e, id); if (id !== epoch) return; if (e.money) bars(e.money); }
    s = u.s; if (u.ev[0]?.t === 'new') s.players.forEach((p, i) => world.put(i, p.pos));
  }
  if (id !== epoch) return;
  busy = false; sent = false; render(); if (s.phase === 'over' && dlgKind !== 'over') result();
}
function begin(state) { epoch++; busy = false; queue = []; sent = false; s = state; close(); names = names.length ? names : s.players; world.setPlayers(s.players); $('lobby').hidden = true; $('hud').hidden = false; world.idle(false); render(); if (s.phase === 'over') result(); }
function play(a, p = me()) {
  if (busy || sent) return;
  if (mode === 'net') { if (ws?.readyState !== 1) return toast('Đang kết nối lại, chờ chút nhé.'); sent = true; return tx({ t: 'act', a }); }
  try {
    const n = structuredClone(s), ev = act(n, p, a); queue.push({ s: n, ev }); store.set('ctp-local', { mode, s: n }); pump();
  } catch (e) { toast(e.message); }
}

// ---------- Bảng thông tin ----------
function tile(i) {
  const t = TILES[i], d = s?.props[i];
  const info = { go: 'Mỗi lần đi qua hoặc dừng ở đây, nhận 200 xu.', jail: 'Ghé chơi thì không sao. Bị đưa vào đây thì phải gieo đôi, tặng quà làm hoà 50 xu hoặc dùng Vé Làm Hoà.', pot: `Tiền phạt và tiền trà sữa dồn vào đây. Ai dừng lại sẽ nhận hết. Đang có ${xu(s?.pot ?? 0)}.`, tojail: 'Nói lỡ lời rồi! Đi thẳng vào Góc Giận Dỗi.', tax: 'Đóng 100 xu tiền trà sữa vào Quỹ Hẹn Hò.', love: 'Rút một Thẻ Yêu Thương: có quà và có cả thử thách.', luck: 'Rút một Thẻ Vận May: hên xui!' }[t.k];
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
  open('tile', `<div class="top"><img alt="" src="${arts[i]}"><h2>${t.name}</h2></div>${body}${acts}${CLOSE}`, { act: a => { close(); play({ t: a, i }); } });
}
const row = (i, extra = '', tag = 'button', attr = `data-do="tile:${i}"`) => { const t = TILES[i], d = s.props[i]; return `<${tag} class="prop" ${attr}><i style="background:${t.k === 'land' ? GROUPS[t.g] : '#8a8fa8'}"></i><img alt="" src="${arts[i]}"><span>${t.name}<small>${d.m ? 'Đang cầm cố' : (t.k === 'land' ? LV[d.lv] + ', ' : '') + 'thuê ' + rent(s, i)}${t.k === 'land' && hasPair(s, i) ? ', đủ cặp' : ''}</small></span>${extra}</${tag}>`; };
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
function showOffer() {
  const { from, give, get } = s.trade, side = x => `<div class="list">${x.tiles.map(i => row(i, '', 'div', '')).join('')}${x.money ? `<b>${xu(x.money)}</b>` : ''}${!x.tiles.length && !x.money ? '<p>Không có gì, chỉ có tấm lòng.</p>' : ''}</div>`;
  open('offer', `<h2>${esc(nm(from))} đề nghị</h2><h3>Bạn nhận được</h3>${side(give)}<h3>Bạn đưa lại</h3>${side(get)}<div class="row"><button class="big" data-do="yes">Đồng ý</button><button data-do="no">Từ chối</button></div>`, { yes: () => { close(); play({ t: 'accept' }); }, no: () => { close(); play({ t: 'decline' }); } });
}
function chat() {
  const net = mode === 'net';
  open('chat', `<h2>${net ? 'Nhắn cho ' + esc(nm(other(seat))) : 'Biểu cảm'}</h2><div class="emos">${EMOTES.map((e, i) => `<button data-do="emo:${i}">${e}</button>`).join('')}</div>${net ? '<form class="row" id="chatform"><input id="msg" maxlength="160" autocomplete="off" placeholder="Viết gì đó ngọt ngào" aria-label="Tin nhắn"><button class="big" style="flex:none">Gửi</button></form>' : ''}<h3>Nhật ký</h3><div class="log">${log.slice().reverse().map(x => `<div>${esc(x)}</div>`).join('') || 'Chưa có gì.'}</div>${CLOSE}`, { emo: i => { close(); net ? tx({ t: 'emote', i: +i }) : emote(me(), +i); } });
  if (net) $('chatform').onsubmit = e => { e.preventDefault(); const text = $('msg').value.trim(); if (text) tx({ t: 'say', text }); close(); };
}
function emote(p, i) { fly(p, 'emote', EMOTES[i]); if (i < 2) { world.burst(p, 10); sfx.love(); } else sfx.hop(); }
function menu() {
  open('menu', `<h2>Cách chơi</h2><p>Gieo xúc xắc đi quanh đảo, mua đất, xây nhà rồi thu tiền thuê của người ấy. Đủ 2 ô cùng màu thì xây được Lâu đài. Gieo đôi được đi tiếp, ba lần đôi liên tiếp thì vào Góc Giận Dỗi.</p><p>Người hết tiền có thể được người kia giải cứu. Hết số vòng, ai nhiều tài sản hơn sẽ thắng.</p><p>Kéo để xoay bàn cờ, chụm hoặc lăn chuột để phóng to, chạm vào ô để xem giá.</p><button data-do="sound">Âm thanh: ${soundOn() ? 'đang bật' : 'đang tắt'}</button><button data-do="quit">Rời ván chơi</button>${CLOSE}`, {
    sound() { toggleSound(); menu(); },
    quit() { open('quit', `<h2>Rời ván này?</h2><p>${mode === 'net' ? 'Bạn sẽ không vào lại được phòng này.' : 'Ván đang chơi sẽ bị xoá.'}</p><div class="row"><button class="big" data-do="yes">Rời ván</button><button data-do="close">Ở lại</button></div>`, { yes: leave }); },
  });
}
function result() {
  const w = s.winner, W = [0, 1].map(p => worth(s, p));
  open('over', `<div class="card" style="display:grid;gap:12px">${w >= 0 ? `<img alt="" src="${faces[s.players[w].av]}" style="background:var(--sun)">` : ''}<h2>${w < 0 ? 'Hoà nhau, đúng là trời sinh một cặp!' : esc(nm(w)) + ' là tỷ phú!'}</h2><p>${w < 0 ? 'Cùng đi trà sữa thôi.' : `${esc(nm(other(w)))} nợ ${esc(nm(w))} một điều ước.`}</p></div><div class="rents">${[0, 1].map(p => `<div class="${p === w ? 'now' : ''}"><span>${esc(nm(p))}</span><span>${xu(W[p])}</span></div>`).join('')}</div><button class="big" data-do="again">Chơi ván nữa</button><button data-do="leave">Về màn hình chính</button>`, {
    again() { close(); mode === 'net' ? play({ t: 'rematch' }) : local(mode, s.players); }, leave,
  });
}

// ---------- Vào ván ----------
function leave() {
  epoch++; clearTimeout(botTimer); session = null; store.set('ctp-net', null); store.set('ctp-local', null); mode = null;
  if (ws) { ws.onclose = null; ws.close(); ws = null; }
  s = null; names = []; queue = []; busy = false; log = []; close(); $('hud').hidden = true; $('waiting').hidden = true; $('start').hidden = $('lobby').hidden = false; world.setPlayers([{ av: 0 }, { av: 1 }]); TILES.forEach((_, i) => world.setProp(i)); world.mark(null); world.focus(null); world.active(-1); world.pad(20, 20); world.idle(true);
}
const picked = () => { const p = { name: $('name').value.trim(), av: +document.querySelector('[name=av]:checked').value }; store.set('ctp-me', p); return { ...p, name: p.name || AVATARS[p.av] }; };
function local(m, players) {
  const a = picked(), av = a.av === 0 ? 1 : 0;
  mode = m; seat = 0; names = []; log = [];
  const st = newGame(players ?? [a, { name: m === 'bot' ? `Máy ${AVATARS[av]}` : AVATARS[av], av }], +$('rounds').value);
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
    session = { code: m.code, token: m.token }; store.set('ctp-net', session); seat = m.seat; names = m.players;
    try { history.replaceState(null, '', location.pathname + '?room=' + m.code); } catch {}
    if (m.s) return begin(m.s);
    $('start').hidden = true; $('waiting').hidden = false; $('roomcode').textContent = m.code; $('link').value = location.origin + location.pathname + '?room=' + m.code;
  } else if (m.t === 'up') { queue.push(m); pump(); }
  else if (m.t === 'peer') { if (names[m.p]) names[m.p].on = m.on; if (s) { bars(s.players.map(p => p.money)); peers(); } }
  else if (m.t === 'emote') emote(m.p, m.i);
  else if (m.t === 'say') { note(`${nm(m.p)}: ${m.text}`); fly(m.p, 'bubble', m.text); sfx.card(); }
  else if (m.t === 'gone') { toast('Phòng cũ đã đóng.'); leave(); history.replaceState(null, '', location.pathname); invite(); }
  else if (m.t === 'replaced') { session = null; toast('Ván này đang mở ở một tab khác.'); }
  else if (m.t === 'err') { sent = false; toast(m.msg); if (!session) { ws.onclose = null; ws.close(); ws = null; } }
}
function invite() {
  const code = new URLSearchParams(location.search).get('room')?.slice(0, 5).toUpperCase();
  $('invited').hidden = !code; $('joinrow').hidden = !!code; $('go').textContent = code ? 'Vào chơi ngay' : 'Tạo phòng chơi online';
  if (code) $('invited').textContent = `Bạn được mời vào phòng ${code}`; return code;
}
async function boot() {
  try { await Promise.race([Promise.all([document.fonts.load('800 30px "Baloo 2"', 'Đảo ế'), document.fonts.load('700 30px "Baloo 2"', 'Đảo ế')]), new Promise(r => setTimeout(r, 3000))]); } catch {}
  try { world = createScene($('board')); faces = world.portraits(); } catch (e) { console.error(e); $('boot').textContent = 'Trình duyệt này chưa bật đồ hoạ 3D (WebGL). Hãy thử Chrome, Safari hoặc Edge bản mới.'; return; }
  arts = TILES.map((_, i) => artUrl(i));
  const mine = store.get('ctp-me') ?? { name: '', av: 0 }; $('name').value = mine.name;
  $('avatars').insertAdjacentHTML('beforeend', AVATARS.map((n, i) => `<label for="av${i}"><input type="radio" name="av" id="av${i}" value="${i}" ${i === mine.av ? 'checked' : ''}><img alt="" src="${faces[i]}">${n}</label>`).join(''));
  world.setPlayers([{ av: 0 }, { av: 1 }]); world.pad(20, 20); world.onTile(i => { if (s) tile(i); });
  $('b-land').onclick = lands; $('b-trade').onclick = trade; $('b-chat').onclick = chat; $('b-menu').onclick = menu;
  $('hot').onclick = () => local('hot'); $('bot').onclick = () => local('bot'); $('leave').onclick = () => { leave(); history.replaceState(null, '', location.pathname); invite(); };
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText($('link').value); toast('Đã sao chép link!'); } catch { $('link').select(); toast('Hãy giữ vào link để sao chép.'); } };
  $('start').onsubmit = e => { e.preventDefault(); if ($('online').hidden) return local('hot'); if (ws) return; const code = invite(); connect(code ? { t: 'join', code, ...picked(), name: $('name').value } : { t: 'create', rounds: +$('rounds').value, ...picked(), name: $('name').value }); };
  $('join').onclick = () => { const code = $('code').value.trim(); if (!code) return toast('Nhập mã phòng trước nhé.'); if (!ws) connect({ t: 'join', code, ...picked(), name: $('name').value }); };
  addEventListener('resize', layout);
  let net = false; try { net = (await (await fetch('ping.json')).json()).online === true; } catch {}
  $('online').hidden = !net; $('offline').hidden = net; $('boot').hidden = true; $('start').hidden = false;
  const room = net && invite(), old = store.get('ctp-net'), saved = store.get('ctp-local');
  if (net && old && (!room || room === old.code)) { session = old; connect({ t: 'rejoin', ...old }); }
  else if (!room && saved?.s?.phase && saved.s.phase !== 'over') { mode = saved.mode; begin(saved.s); }
}
boot();
