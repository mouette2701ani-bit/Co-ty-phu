import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import WebSocket from 'ws';
import { actor, botMove } from '../public/engine.js';

test('hai người chơi hết một ván qua mạng, có rớt mạng giữa chừng', async t => {
  const port = 20000 + Math.floor(Math.random() * 20000);
  const srv = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT: port } });
  t.after(() => srv.kill()); await once(srv.stdout, 'data');
  const open = async first => {
    const ws = new WebSocket(`ws://localhost:${port}`), box = [], wait = [];
    ws.on('message', d => { const m = JSON.parse(d); const i = wait.findIndex(w => w.t === m.t); i < 0 ? box.push(m) : wait.splice(i, 1)[0].ok(m); });
    await once(ws, 'open'); ws.send(JSON.stringify(first));
    return { ws, tx: m => ws.send(JSON.stringify(m)), next: k => { const i = box.findIndex(m => m.t === k); return i >= 0 ? Promise.resolve(box.splice(i, 1)[0]) : new Promise(ok => wait.push({ t: k, ok })); } };
  };
  const a = await open({ t: 'create', name: 'A', av: 6, look: { g: 1, hat: 4 }, rounds: 15, map: 'ru' }), ra = await a.next('room');
  let b = await open({ t: 'join', code: ra.code.toLowerCase(), name: 'B', av: 0 }); const rb = await b.next('room');
  let s = (await a.next('room')).s;
  assert.equal(rb.players[0].look.hat, 4); assert.equal(s.map, 'ru'); assert.equal(s.players[0].look.g, 1);
  const c = await open({ t: 'join', code: ra.code, name: 'C' }); assert.match((await c.next('err')).msg, /đủ hai/); c.ws.close();
  [a, b][1 - s.turn].tx({ t: 'act', a: { t: 'roll' } }); assert.match((await [a, b][1 - s.turn].next('err')).msg, /lượt/);
  a.ws.send('rác'); a.ws.send('null'); a.tx({ t: 'act' }); await a.next('err').catch(() => {});
  a.tx({ t: 'say', text: '  chào   em ' }); assert.equal((await b.next('say')).text, 'chào em');
  b.tx({ t: 'emote', i: 10 }); assert.deepEqual(await a.next('emote'), { t: 'emote', p: 1, i: 10 });
  const img = 'data:image/jpeg;base64,' + 'A'.repeat(90000); a.tx({ t: 'media', data: img }); const got = await b.next('say'); assert.equal(got.data, img); assert.equal(got.kind, 'photo');
  for (const data of ['data:text/html;base64,AAAA', 'data:image/svg+xml;base64,AAAA', 'data:image/jpeg;base64,"onerror=', 5]) { b.tx({ t: 'media', data }); assert.match((await b.next('err')).msg, /không hợp lệ/); }
  b.tx({ t: 'media', data: 'data:audio/webm;codecs=opus;base64,AAAA' }); assert.equal((await b.next('say')).kind, 'voice');
  for (let n = 0; s.phase !== 'over'; n++) {
    assert.ok(n < 3000);
    if (n === 20) { b.ws.terminate(); b = await open({ t: 'rejoin', code: ra.code, token: rb.token }); const r = await b.next('room'); assert.deepEqual(r.s, s); assert.equal(r.chat[0].text, 'chào em'); assert.equal(r.chat[1].data, img); assert.equal((await a.next('peer')).on, false); assert.equal((await a.next('peer')).on, true); }
    const p = actor(s); [a, b][p].tx({ t: 'act', a: s.phase === 'dare' ? { t: 'dareOk' } : botMove(s, p) });
    const [x, y] = await Promise.all([a.next('up'), b.next('up')]); assert.deepEqual(x, y); s = x.s; assert.ok(Object.values(s.decks).flat().every(v => v === 0), 'lộ bài');
  }
  a.tx({ t: 'act', a: { t: 'rematch' } }); assert.equal((await b.next('up')).s.round, 1);
  a.ws.close(); b.ws.close();
  assert.equal((await fetch(`http://localhost:${port}/..%2fserver.js`)).status, 404);
});
