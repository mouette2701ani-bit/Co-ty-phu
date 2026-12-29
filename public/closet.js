// Tủ đồ: thử từng món ngay trên nhân vật.
import { ITEMS, EYES, SKIN, HAIRC, CLOTH, randomLook } from './wardrobe.js';
import { HUMAN } from './board.js';

const TABS = { set: 'Trọn bộ', hat: 'Mũ', top: 'Áo', pants: 'Quần', skirt: 'Váy', shoe: 'Giày', acc: 'Trang sức', hair: 'Tóc & mặt' };
const COLOR = { hat: 'hatc', top: 'topc', pants: 'botc', skirt: 'botc', shoe: 'shoec', hair: 'hairc' };
const NAMES = ['trắng', 'đen', 'đỏ', 'hồng', 'cam', 'vàng', 'xanh lá', 'xanh trời', 'xanh đậm', 'tím'];
export function closet({ open, dlg, world, look, done }) {
  let tab = 'set';
  open('closet', `<div class="wear"><div id="host"></div><div><h2>Tủ đồ của ${look.g ? 'bạn nữ' : 'bạn nam'}</h2><div class="col"><button data-do="mix">Phối ngẫu nhiên</button><button class="big" data-do="close">Mặc bộ này</button></div></div></div><div id="ctabs">${Object.entries(TABS).map(([k, n]) => `<button data-do="tab:${k}">${n}</button>`).join('')}</div><div id="cbody"></div>`, {
    tab(k) { tab = k; draw(); }, mix() { look = randomLook(look.g); draw(); },
    pick(k, v) { v = +v; if (k === 'acc') look.acc ^= 1 << v; else look[k] = v; if ((k === 'top' || k === 'bot') && look.set) look.set = 0; draw(); },
  });
  const swatch = (k, list, title) => `<div class="sw" role="group" aria-label="${title}"><span>${title}</span>${list.map((c, i) => `<button data-do="pick:${k}:${i}" aria-label="${title} ${list === CLOTH ? NAMES[i] : i + 1}" aria-pressed="${look[k] === i}" style="background:${c}"></button>`).join('')}</div>`;
  function draw() {
    world.preview(dlg.querySelector('#host'), { av: HUMAN, look });
    dlg.querySelectorAll('#ctabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.do === 'tab:' + tab));
    const k = tab === 'pants' || tab === 'skirt' ? 'bot' : tab, ids = ITEMS[k].map((_, i) => i).filter(i => (tab === 'pants' ? i < 3 : tab === 'skirt' ? i > 2 : true));
    const view = { hat: 'head', hair: 'head', shoe: 'feet' }[tab];
    const items = ids.map(i => {
      const on = k === 'acc' ? !!(look.acc >> i & 1) : look[k] === i && !(k === 'bot' && look.set) && !(k === 'top' && look.set);
      const l = { ...look, [k]: k === 'acc' ? 1 << i : i }; if (k === 'top' || k === 'bot') l.set = 0;
      return `<button class="item" data-do="pick:${k}:${i}" aria-pressed="${on}"><img alt="" src="${world.face({ av: HUMAN, look: l }, view)}">${ITEMS[k][i]}</button>`;
    }).join('');
    dlg.querySelector('#cbody').innerHTML = (COLOR[tab] ? swatch(COLOR[tab], tab === 'hair' ? HAIRC : CLOTH, tab === 'hair' ? 'Màu tóc' : 'Màu') : '') + (tab === 'hair' ? swatch('skin', SKIN, 'Màu da') + swatch('eye', EYES, 'Màu mắt') : '') + (tab === 'set' ? swatch('topc', CLOTH, 'Màu chính') + swatch('botc', CLOTH, 'Màu phụ') : '') + `<div class="items">${items}</div>`;
  }
  dlg.addEventListener('close', () => { world.preview(null); done(look); }, { once: true }); draw();
}
