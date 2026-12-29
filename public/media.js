// Chụp ảnh bằng camera trước và ghi âm. Chỉ bật camera hay micro khi người chơi bấm, tắt ngay khi xong.
const LIMIT = 690e3, MAX_SEC = 30;
let stream = null, run = 0;
const stop = () => { run++; stream?.getTracks().forEach(t => t.stop()); stream = null; };
const why = e => ({ NotAllowedError: 'Bạn chưa cho phép dùng thiết bị này. Hãy bật quyền trong cài đặt trình duyệt rồi thử lại.', NotFoundError: 'Không tìm thấy thiết bị.', NotReadableError: 'Thiết bị đang được ứng dụng khác sử dụng.' }[e?.name] ?? 'Trình duyệt này không mở được thiết bị. Hãy mở game bằng địa chỉ https.');
const wait = ms => new Promise(r => setTimeout(r, ms));
const toUrl = blob => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(blob); });
async function ask(o) { stop(); const id = run; const s = await navigator.mediaDevices.getUserMedia(o); if (id !== run) { s.getTracks().forEach(t => t.stop()); return null; } return (stream = s); }

// open(kind, html, handlers) và close() là hộp thoại của game; send(data) gửi đi
export function photo({ open, close, send, dlg, sound }) {
  open('photo', `<h2>Chụp ảnh</h2><div class="shot"><video playsinline muted autoplay></video><img alt="Ảnh vừa chụp" hidden><b id="count" hidden></b></div><p class="hint">Đang mở camera trước…</p><div class="row"><button class="big" data-do="snap" disabled>Chụp</button><button class="big" data-do="send" hidden>Gửi ảnh</button><button data-do="again" hidden>Chụp lại</button><button data-do="close">Đóng</button></div>`, {
    async snap() {
      const id = run; $('[data-do=snap]').disabled = true; count.hidden = false;
      for (const n of [3, 2, 1]) { count.textContent = n; sound(); await wait(700); if (id !== run) return; }
      count.hidden = true;
      const W = video.videoWidth, H = video.videoHeight, k = Math.min(1, 720 / Math.max(W, H)), c = document.createElement('canvas'); c.width = W * k; c.height = H * k;
      const x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(video, 0, 0, c.width, c.height);
      for (const q of [.8, .6, .4]) { data = c.toDataURL('image/jpeg', q); if (data.length < LIMIT) break; }
      stop(); img.src = data; show(true);
    },
    again: () => start(), send() { const d = data; close(); send(d); },
  });
  const $ = q => dlg.querySelector(q), video = $('video'), img = $('.shot img'), count = $('#count'); let data = null;
  const show = done => { img.hidden = !done; video.hidden = done; $('[data-do=snap]').hidden = done; $('[data-do=send]').hidden = $('[data-do=again]').hidden = !done; $('.hint').textContent = done ? 'Gửi tấm này nhé?' : 'Camera đang bật. Bấm Chụp rồi có 3 giây để tạo dáng.'; };
  async function start() {
    try { const s = await ask({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 960 } } }); if (!s) return; video.srcObject = s; show(false); await video.play(); $('[data-do=snap]').disabled = false; }
    catch (e) { if (dlg.contains(video)) $('.hint').textContent = why(e); }
  }
  dlg.addEventListener('close', stop, { once: true }); start();
}

const TYPES = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'];
export function voice({ open, close, send, dlg }) {
  open('voice', `<h2>Ghi âm</h2><div class="mic"><i id="level"></i><b id="sec">0:00</b></div><p class="hint">Bấm Ghi âm rồi nói, tối đa ${MAX_SEC} giây.</p><audio controls hidden></audio><div class="row"><button class="big" data-do="rec">Ghi âm</button><button class="big" data-do="stop" hidden>Dừng</button><button class="big" data-do="send" hidden>Gửi</button><button data-do="rec" class="redo" hidden>Ghi lại</button><button data-do="close">Đóng</button></div>`, {
    rec, stop: () => { if (rec1?.state === 'recording') rec1.stop(); }, send() { const d = data; close(); send(d); },
  });
  const $ = q => dlg.querySelector(q), audio = $('audio'); let rec1 = null, data = null, url = null;
  const mode = m => { $('[data-do=rec]').hidden = m !== 'idle'; $('[data-do=stop]').hidden = m !== 'rec'; $('[data-do=send]').hidden = $('.redo').hidden = audio.hidden = m !== 'done'; dlg.querySelector('.mic').classList.toggle('live', m === 'rec'); };
  async function rec() {
    try {
      if (!window.MediaRecorder) throw 0;
      const s = await ask({ audio: { echoCancellation: true, noiseSuppression: true } }); if (!s) return; const id = run;
      const type = TYPES.find(t => MediaRecorder.isTypeSupported(t)), bits = [], r = rec1 = new MediaRecorder(s, { ...(type && { mimeType: type }), audioBitsPerSecond: 48000 });
      const ac = new AudioContext(), an = ac.createAnalyser(), buf = new Uint8Array(an.fftSize = 512); ac.createMediaStreamSource(s).connect(an);
      const t0 = Date.now(), tick = setInterval(() => { const n = (Date.now() - t0) / 1000; an.getByteTimeDomainData(buf); const v = Math.max(...buf.map(q => Math.abs(q - 128))) / 128; $('#level').style.transform = `scale(${1 + v * 1.3})`; $('#sec').textContent = `0:${String(Math.min(MAX_SEC, Math.floor(n))).padStart(2, '0')}`; if (n >= MAX_SEC && r.state === 'recording') r.stop(); }, 80);
      r.ondataavailable = e => bits.push(e.data);
      r.onstop = async () => {
        clearInterval(tick); ac.close(); if (id !== run) return; stop();
        const blob = new Blob(bits, { type: (r.mimeType || type || 'audio/webm').replace(/\s/g, '') }); data = await toUrl(blob);
        if (data.length > LIMIT) { mode('idle'); $('.hint').textContent = 'Đoạn này hơi nặng, ghi ngắn lại giúp mình nhé.'; return; }
        URL.revokeObjectURL(url); audio.src = url = URL.createObjectURL(blob); $('.hint').textContent = 'Nghe thử rồi gửi nhé.'; mode('done');
      };
      r.start(); mode('rec'); $('.hint').textContent = 'Micro đang bật, đang ghi…';
    } catch (e) { mode('idle'); if (dlg.contains(audio)) $('.hint').textContent = why(e); }
  }
  dlg.addEventListener('close', () => { stop(); URL.revokeObjectURL(url); }, { once: true });
}
// data: URL của âm thanh hay bị Safari từ chối, nên đổi sang blob
export function audioUrl(data) {
  const [head, body] = data.split(','), raw = atob(body); return URL.createObjectURL(new Blob([Uint8Array.from(raw, c => c.charCodeAt(0))], { type: head.slice(5).replace(';base64', '') }));
}
