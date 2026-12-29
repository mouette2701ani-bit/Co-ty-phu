import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { randomInt, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { newGame, act } from './public/engine.js';
import { AVATARS, EMOTES, HUMAN } from './public/board.js';
import { MAPS } from './public/maps.js';
import { cleanLook } from './public/wardrobe.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain' };
const ROOM_TTL = 12 * 3600e3, MAX_ROOMS = 500;
// Ảnh và ghi âm chỉ nằm trong RAM của phòng, không ghi ra đĩa
const MEDIA = /^data:(image\/jpeg|audio\/(?:webm|mp4|ogg|mpeg)(?:;codecs=[\w.,-]+)?);base64,[A-Za-z0-9+/]+={0,2}$/;
const MEDIA_ONE = 700e3, MEDIA_ROOM = 5e6, MEDIA_ALL = 120e6;
const rooms = new Map();
const rng = () => randomInt(2 ** 32) / 2 ** 32;

const server = http.createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(req.url.split('?')[0]);
    if (url === '/ping.json') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"online":true}'); }
    const file = path.join(ROOT, url === '/' ? 'index.html' : url);
    if (!file.startsWith(ROOT + path.sep)) throw 0;
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': (MIME[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8', 'cache-control': 'no-cache' });
    res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
});

const wss = new WebSocketServer({ server, maxPayload: 800e3 });
const send = (ws, m) => ws?.readyState === 1 && ws.send(JSON.stringify(m));
const cast = (r, m) => r.seats.forEach(x => send(x.ws, m));
// Không gửi thứ tự bài chưa bóc cho người chơi, chỉ gửi số lá còn lại
const view = s => s && { ...s, decks: Object.fromEntries(Object.entries(s.decks).map(([k, d]) => [k, d.map(() => 0)])) };
const clean = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

function newCode() {
  const abc = 'ABCDEFGHKMNPQRSTUVWXYZ';
  let c;
  do c = Array.from({ length: 5 }, () => abc[randomInt(abc.length)]).join(''); while (rooms.has(c));
  return c;
}
function info(r, only) {
  r.seats.forEach((x, i) => (only === undefined || only === i) && send(x.ws, {
    t: 'room', code: r.code, token: x.token, seat: i, s: view(r.s), chat: r.chat,
    players: r.seats.map(y => ({ name: y.name, av: y.av, look: y.look, on: y.ws?.readyState === 1 })),
  }));
}
function sit(ws, r, m) {
  let av = Number.isInteger(m.av) && (AVATARS[m.av] || m.av === HUMAN) ? m.av : 0;
  const look = av === HUMAN ? cleanLook(m.look) : undefined;
  if (av !== HUMAN && r.seats.some(x => x.av === av)) av = (av + 1) % AVATARS.length;
  r.seats.push({ ws, token: randomUUID(), name: clean(m.name, 14) || AVATARS[av] || (look.g ? 'Bạn nữ' : 'Bạn nam'), av, look });
  ws.room = r; ws.seat = r.seats.length - 1;
}

const weigh = list => list.reduce((n, x) => n + (x.data?.length ?? 0), 0);
function media(ws, r, data) {
  if (typeof data !== 'string' || data.length > MEDIA_ONE || !MEDIA.test(data)) throw new Error('Tệp không hợp lệ hoặc quá lớn.');
  if (Date.now() - (ws.sentMedia ?? 0) < 1500) throw new Error('Từ từ thôi, gửi từng cái một nhé.');
  ws.sentMedia = Date.now();
  let total = 0; for (const x of rooms.values()) total += weigh(x.chat);
  if (total + data.length > MEDIA_ALL) throw new Error('Server đang đầy, chưa gửi được ảnh hay ghi âm.');
  const msg = { p: ws.seat, kind: data.startsWith('data:image') ? 'photo' : 'voice', data };
  r.chat.push({ ...msg });
  for (const x of r.chat) { if (weigh(r.chat) <= MEDIA_ROOM) break; delete x.data; }
  if (r.chat.length > 80) r.chat.shift();
  cast(r, { t: 'say', ...msg });
}

function handle(ws, m) {
  if (m.t === 'ping') return send(ws, { t: 'pong' });
  const r = ws.room;
  if (!r) {
    if (m.t === 'create') {
      if (rooms.size >= MAX_ROOMS) throw new Error('Server đang đầy, thử lại sau nhé.');
      const room = { code: newCode(), seats: [], chat: [], s: null, rounds: [15, 25, 0].includes(m.rounds) ? m.rounds : 25, map: typeof m.map === 'string' && Object.hasOwn(MAPS, m.map) ? m.map : 'vn', at: Date.now() };
      rooms.set(room.code, room); sit(ws, room, m); return info(room);
    }
    const room = rooms.get(clean(m.code, 8).toUpperCase());
    if (m.t === 'rejoin') {
      const i = room ? room.seats.findIndex(x => x.token === m.token) : -1;
      if (i < 0) return send(ws, { t: 'gone' });
      const old = room.seats[i].ws;
      if (old && old !== ws) { old.room = null; send(old, { t: 'replaced' }); old.close(); }
      room.seats[i].ws = ws; ws.room = room; ws.seat = i; info(room, i); return send(room.seats[1 - i]?.ws, { t: 'peer', p: i, on: true });
    }
    if (m.t === 'join') {
      if (!room) throw new Error('Không tìm thấy phòng này. Kiểm tra lại mã nhé.');
      if (room.seats.length > 1) throw new Error('Phòng đã đủ hai người.');
      sit(ws, room, m); room.s = newGame(room.seats, room.rounds, rng, room.map); return info(room);
    }
    throw new Error('Bạn chưa vào phòng.');
  }
  r.at = Date.now();
  if (m.t === 'act' && r.s) {
    if (m.a?.t === 'rematch') {
      if (r.s.phase !== 'over') throw new Error('Ván chưa kết thúc.');
      r.s = newGame(r.seats, r.rounds, rng, r.map); return cast(r, { t: 'up', s: view(r.s), ev: [{ t: 'new' }] });
    }
    const s = structuredClone(r.s), ev = act(s, ws.seat, m.a ?? {}, rng);
    r.s = s; cast(r, { t: 'up', s: view(s), ev });
  } else if (m.t === 'emote' && EMOTES[m.i]) {
    if (Date.now() - (ws.tossed ?? 0) < 120) return;
    ws.tossed = Date.now(); cast(r, { t: 'emote', p: ws.seat, i: m.i });
  }
  else if (m.t === 'media') media(ws, r, m.data);
  else if (m.t === 'say') { const text = clean(m.text, 160); if (!text) return; r.chat.push({ p: ws.seat, text }); if (r.chat.length > 80) r.chat.shift(); cast(r, { t: 'say', p: ws.seat, text }); }
}

wss.on('connection', ws => {
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    try { handle(ws, m); } catch (e) { send(ws, { t: 'err', msg: e.message }); }
  });
  ws.on('close', () => {
    const r = ws.room;
    if (r && r.seats[ws.seat].ws === ws) { r.seats[ws.seat].ws = null; cast(r, { t: 'peer', p: ws.seat, on: false }); }
  });
});
setInterval(() => {
  wss.clients.forEach(ws => { if (!ws.alive) return ws.terminate(); ws.alive = false; ws.ping(); });
  for (const [c, r] of rooms) if (Date.now() - r.at > ROOM_TTL && !r.seats.some(x => x.ws)) rooms.delete(c);
}, 30e3);

const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`Cờ Tỷ Phú Tình Yêu: http://localhost:${port}`));
