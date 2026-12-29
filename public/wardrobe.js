// Tủ đồ cho nhân vật người. Mỗi món là một số thứ tự, nên gửi qua mạng rất nhẹ.
export const SKIN = ['#ffe0c7', '#f8cda6', '#e3ab7c', '#b87a4e', '#7d4f33'];
export const HAIRC = ['#2b1d24', '#5a3425', '#9b5a2e', '#e9b75a', '#c9466b', '#8d93b8'];
export const EYES = ['#7b5a4a', '#3f7f9e', '#c0444f', '#6d8a3c', '#d98a2b', '#8a7fa8'];
export const CLOTH = ['#ffffff', '#33303f', '#e0364a', '#ff8fb5', '#ff9838', '#ffd23f', '#3fae6a', '#55b8ef', '#2f4a9e', '#8a5cd6'];
export const ITEMS = {
  hair: ['Tóc ngắn', 'Vuốt dựng', 'Tóc xoăn', 'Tóc dài', 'Đuôi ngựa', 'Hai búi'],
  hat: ['Không mũ', 'Nón lá', 'Mũ lưỡi trai', 'Mũ len', 'Mũ cao bồi', 'Mũ lông Nga', 'Vương miện', 'Nơ to', 'Tai mèo', 'Táo xanh', 'Dâu tây', 'Cam đào', 'Gà mầm lá', 'Gấu trúc phi công', 'Trùm cam gấu', 'Trùm dâu', 'Trùm lê', 'Dưa hấu'],
  set: ['Tự phối đồ', 'Áo dài', 'Hán phục', 'Kimono', 'Cao bồi', 'Trang phục Nga', 'Đồ cưới', 'Bé gấu', 'Bé dâu', 'Bé lê', 'Bé cam', 'Bé đốm', 'Đi phượt'],
  top: ['Áo thun', 'Sơ mi', 'Hoodie', 'Áo khoác', 'Len sọc', 'Áo bèo'],
  bot: ['Quần dài', 'Quần short', 'Quần ống rộng', 'Váy xoè', 'Váy xếp ly', 'Váy dài'],
  shoe: ['Sneaker', 'Bốt', 'Cao gót', 'Dép'],
  acc: ['Kính tròn', 'Kính râm', 'Dây chuyền', 'Hoa tai', 'Vòng tay', 'Túi chéo'],
};
const MAX = { g: 2, skin: SKIN.length, hair: 6, hairc: HAIRC.length, eye: EYES.length, hat: 18, hatc: 10, set: 13, top: 6, topc: 10, bot: 6, botc: 10, shoe: 4, shoec: 10, acc: 64 };
export const DEFAULT = {
  m: { g: 0, skin: 0, hair: 0, hairc: 0, eye: 1, hat: 13, hatc: 2, set: 12, top: 0, topc: 0, bot: 1, botc: 8, shoe: 0, shoec: 1, acc: 52 },
  f: { g: 1, skin: 0, hair: 5, hairc: 1, eye: 2, hat: 10, hatc: 2, set: 11, top: 5, topc: 4, bot: 3, botc: 3, shoe: 0, shoec: 3, acc: 20 },
};
export function cleanLook(l) {
  const base = l?.g === 1 ? DEFAULT.f : DEFAULT.m;
  return Object.fromEntries(Object.keys(MAX).map(k => [k, Number.isInteger(l?.[k]) && l[k] >= 0 && l[k] < MAX[k] ? l[k] : base[k]]));
}
export const randomLook = g => cleanLook(Object.fromEntries(Object.entries(MAX).map(([k, n]) => [k, k === 'g' ? g : k === 'set' && Math.random() < .5 ? 0 : Math.floor(Math.random() * n)])));
