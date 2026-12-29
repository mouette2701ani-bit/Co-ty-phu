// Tủ đồ cho nhân vật người. Mỗi món là một số thứ tự, nên gửi qua mạng rất nhẹ.
export const SKIN = ['#ffe0c7', '#f8cda6', '#e3ab7c', '#b87a4e', '#7d4f33'];
export const HAIRC = ['#2b1d24', '#5a3425', '#9b5a2e', '#e9b75a', '#c9466b', '#8d93b8'];
export const EYES = ['#7b5a4a', '#3f7f9e', '#c0444f', '#6d8a3c', '#d98a2b', '#8a7fa8'];
export const CLOTH = ['#ffffff', '#33303f', '#e0364a', '#ff8fb5', '#ff9838', '#ffd23f', '#3fae6a', '#55b8ef', '#2f4a9e', '#8a5cd6', '#a9e3cf', '#cdb8f2', '#f6e3c5', '#8a5a3a', '#8f1f3c', '#a3a8b5'];
export const ITEMS = {
  hair: ['Tóc ngắn', 'Vuốt dựng', 'Tóc xoăn', 'Tóc dài', 'Đuôi ngựa', 'Hai búi', 'Bob mái bằng', 'Hai bím tết', 'Búi cao', 'Sóng dài'],
  hat: ['Không mũ', 'Nón lá', 'Mũ lưỡi trai', 'Mũ len', 'Mũ cao bồi', 'Mũ lông Nga', 'Vương miện', 'Nơ to', 'Tai mèo', 'Táo xanh', 'Dâu tây', 'Cam đào', 'Gà mầm lá', 'Gấu trúc phi công', 'Trùm cam gấu', 'Trùm dâu', 'Trùm lê', 'Dưa hấu', 'Mũ beret', 'Vòng hoa', 'Tai thỏ', 'Tai nghe', 'Khăn vấn', 'Trùm ếch', 'Mũ cói nơ', 'Mũ phù thuỷ'],
  set: ['Tự phối đồ', 'Áo dài', 'Hán phục', 'Kimono', 'Cao bồi', 'Trang phục Nga', 'Đồ cưới', 'Bé gấu', 'Bé dâu', 'Bé lê', 'Bé cam', 'Bé đốm', 'Đi phượt', 'Công chúa', 'Hoàng tử', 'Hanbok', 'Áo tứ thân', 'Thuỷ thủ', 'Phi hành gia', 'Siêu nhân', 'Khủng long', 'Ông già Noel'],
  top: ['Áo thun', 'Sơ mi', 'Hoodie', 'Áo khoác', 'Len sọc', 'Áo bèo', 'Áo polo', 'Gile len', 'Áo da biker', 'Blazer', 'Áo phao', 'Cổ thuỷ thủ', 'Áo bóng chày', 'Áo nơ to', 'Áo choàng'],
  bot: ['Quần dài', 'Quần short', 'Quần ống rộng', 'Váy xoè', 'Váy xếp ly', 'Váy dài', 'Jean xắn gấu', 'Quần túi hộp', 'Quần thể thao', 'Quần yếm', 'Váy tutu', 'Váy tầng bèo', 'Váy phồng', 'Váy đuôi cá', 'Váy yếm', 'Váy cài cúc'],
  shoe: ['Sneaker', 'Bốt', 'Cao gót', 'Dép', 'Cổ cao', 'Mary Jane', 'Bốt lông', 'Đế bánh mì', 'Ba lê nơ', 'Dép bông thỏ', 'Ủng đi mưa', 'Giày patin', 'Giày cánh'],
  acc: ['Kính tròn', 'Kính râm', 'Dây chuyền', 'Hoa tai', 'Vòng tay', 'Túi chéo', 'Kính trái tim', 'Ngọc trai', 'Mặt dây tim', 'Khăn quàng', 'Khuyên tròn', 'Đồng hồ', 'Cánh thiên thần', 'Balo gấu', 'Nơ cổ', 'Kẹp tóc sao', 'Túi trái tim', 'Găng len'],
  pat: ['Trơn', 'Chấm bi', 'Kẻ ngang', 'Caro', 'Hoa nhí', 'Trái tim', 'Ngôi sao', 'Da báo'],
};
// Món cùng nhóm chỉ đeo được một; phần còn lại đeo cùng lúc thoải mái
export const ONE = [[0, 1, 6], [2, 7, 8, 9, 14], [3, 10], [4, 11], [5, 16], [12, 13]];
export const isPants = i => i < 3 || (i > 5 && i < 10);
const n = k => ITEMS[k].length, C = CLOTH.length;
const MAX = { g: 2, skin: SKIN.length, hair: n('hair'), hairc: HAIRC.length, eye: EYES.length, hat: n('hat'), hatc: C, set: n('set'), top: n('top'), topc: C, pat: n('pat'), patc: C, bot: n('bot'), botc: C, patb: n('pat'), patbc: C, shoe: n('shoe'), shoec: C, acc: 2 ** n('acc') };
export const DEFAULT = {
  m: { g: 0, skin: 0, hair: 0, hairc: 0, eye: 1, hat: 13, hatc: 2, set: 12, top: 0, topc: 0, pat: 0, patc: 4, bot: 1, botc: 8, patb: 0, patbc: 0, shoe: 0, shoec: 1, acc: 52 },
  f: { g: 1, skin: 0, hair: 5, hairc: 1, eye: 2, hat: 10, hatc: 2, set: 11, top: 5, topc: 4, pat: 0, patc: 0, bot: 3, botc: 3, patb: 0, patbc: 0, shoe: 0, shoec: 3, acc: 20 },
};
export function cleanLook(l) {
  const base = l?.g === 1 ? DEFAULT.f : DEFAULT.m;
  return Object.fromEntries(Object.keys(MAX).map(k => [k, Number.isInteger(l?.[k]) && l[k] >= 0 && l[k] < MAX[k] ? l[k] : base[k]]));
}
const any = m => Math.floor(Math.random() * m);
export function randomLook(g) {
  const l = Object.fromEntries(Object.entries(MAX).map(([k, m]) => [k, any(m)])); l.g = g; l.acc = 0;
  if (Math.random() < .6) l.set = 0; if (Math.random() < .5) l.pat = 0; if (Math.random() < .5) l.patb = 0;
  if (!g && !isPants(l.bot)) l.bot = [0, 1, 2, 6, 7, 8, 9][any(7)];
  for (const o of ONE) if (Math.random() < .45) l.acc |= 1 << o[any(o.length)];
  if (g && Math.random() < .3) l.acc |= 1 << 15; return cleanLook(l);
}
