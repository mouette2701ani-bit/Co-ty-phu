// Tủ đồ: thử từng món ngay trên nhân vật.
import { ITEMS, ONE, isPants, EYES, SKIN, HAIRC, CLOTH, randomLook } from './wardrobe.js';
import { HUMAN } from './board.js';

const TABS = { set: 'Trọn bộ', hat: 'Mũ', top: 'Áo', pants: 'Quần', skirt: 'Váy', pat: 'Hoạ tiết', shoe: 'Giày', acc: 'Trang sức', hair: 'Tóc & mặt' };
const COLOR = { hat: 'hatc', top: 'topc', pants: 'botc', skirt: 'botc', shoe: 'shoec', hair: 'hairc' };
const NAMES = ['trắng', 'đen', 'đỏ', 'hồng', 'cam', 'vàng', 'xanh lá', 'xanh trời', 'xanh đậm', 'tím', 'bạc hà', 'oải hương', 'kem', 'nâu', 'đỏ rượu', 'xám'];
export function closet({ open, dlg, world, look, done }) {
  let tab = 'set';
  open('closet', `<div class="wear"><div id="host"></div><div><h2>Tủ đồ của ${look.g ? 'bạn nữ' : 'bạn nam'}</h2><div class="col"><button data-do="mix">Phối ngẫu nhiên</button><button class="big" data-do="close">Mặc bộ này</button></div></div></div><div id="ctabs">${Object.entries(TABS).map(([k, n]) => `<button data-do="tab:${k}">${n}</button>`).join('')}</div><div id="cbody"></div>`, {
    tab(k) { tab = k; draw(); }, mix() { look = randomLook(look.g); draw(); },
    pick(k, v) { v = +v; if (k === 'acc') { const had = look.acc >> v & 1; ONE.filter(o => o.includes(v)).forEach(o => o.forEach(i => { look.acc &= ~(1 << i); })); look.acc = had ? look.acc & ~(1 << v) : look.acc | 1 << v; } else look[k] = v; if (/^(top|bot|pat|patb)$/.test(k) && look.set) look.set = 0; draw(); },
  });
  const swatch = (k, list, title) => `<div class="sw" role="group" aria-label="${title}"><span>${title}</span>${list.map((c, i) => `<button data-do="pick:${k}:${i}" aria-label="${title} ${list === CLOTH ? NAMES[i] : i + 1}" aria-pressed="${look[k] === i}" style="background:${c}"></button>`).join('')}</div>`;
  function draw() {
    world.preview(dlg.querySelector('#host'), { av: HUMAN, look });
    dlg.querySelectorAll('#ctabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.do === 'tab:' + tab));
    const k = tab === 'pants' || tab === 'skirt' ? 'bot' : tab, ids = ITEMS[k].map((_, i) => i).filter(i => (tab === 'pants' ? isPants(i) : tab === 'skirt' ? !isPants(i) : true));
    const view = { hat: 'head', hair: 'head', shoe: 'feet', top: 'body', pants: 'body', skirt: 'body', pat: 'body' }[tab];
    const grid = (k, ids) => `<div class="items">${ids.map(i => {
      const on = k === 'acc' ? !!(look.acc >> i & 1) : look[k] === i && !(look.set && /^(top|bot|pat|patb)$/.test(k));
      const l = { ...look, [k]: k === 'acc' ? 1 << i : i }; if (/^(top|bot|pat|patb)$/.test(k)) l.set = 0; if (k === 'shoe') { l.set = 0; l.bot = 1; l.patb = 0; l.botc = look.shoec ? 0 : 7; }
      return `<button class="item" data-do="pick:${k}:${i}" aria-pressed="${on}"><img alt="" src="${world.face({ av: HUMAN, look: l }, k === 'acc' ? ([0, 1, 3, 6, 10, 15].includes(i) ? 'head' : i === 12 ? 'all' : 'body') : view)}">${ITEMS[k === 'patb' ? 'pat' : k][i]}</button>`;
    }).join('')}</div>`;
    dlg.querySelector('#cbody').innerHTML = (COLOR[tab] ? swatch(COLOR[tab], tab === 'hair' ? HAIRC : CLOTH, tab === 'hair' ? 'Màu tóc' : 'Màu') : '') + (tab === 'hair' ? swatch('skin', SKIN, 'Màu da') + swatch('eye', EYES, 'Màu mắt') : '') + (tab === 'set' ? swatch('topc', CLOTH, 'Màu chính') + swatch('botc', CLOTH, 'Màu phụ') : '') + (tab === 'pat' ? `<h3>Trên áo</h3>${swatch('patc', CLOTH, 'Màu hoạ tiết áo')}${grid('pat', ids)}<h3>Trên quần, váy</h3>${swatch('patbc', CLOTH, 'Màu hoạ tiết quần, váy')}${grid('patb', ids)}` : grid(k, ids));
  }
  dlg.addEventListener('close', () => { world.preview(null); done(look); }, { once: true }); draw();
}
