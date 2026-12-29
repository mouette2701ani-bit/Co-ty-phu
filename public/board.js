// Dữ liệu bàn cờ và các lá bài. Muốn đổi địa danh, giá, thử thách: sửa ở đây.
const land = (name, g, price, art) => ({ k: 'land', name, g, price, art });
const station = (name, art) => ({ k: 'station', name, price: 200, art });

export const GROUPS = ['#9b6a4f', '#4db6e8', '#f06ba8', '#ff9838', '#ef4b4b', '#ffcf33', '#43b96b', '#7a5ce0'];

export const TILES = [
  { k: 'go', name: 'Xuất Phát', art: 'heart' },
  land('Sa Pa', 0, 60, 'mountain'),
  { k: 'love', name: 'Khí Vận', art: 'letter' },
  land('Hà Giang', 0, 80, 'pass'),
  station('Tàu Thống Nhất', 'train'),
  land('Hạ Long', 1, 100, 'bay'),
  land('Ninh Bình', 1, 120, 'river'),
  { k: 'jail', name: 'Góc Giận Dỗi', art: 'storm' },
  land('Phong Nha', 2, 140, 'cave'),
  { k: 'luck', name: 'Cơ Hội', art: 'clover' },
  land('Huế', 2, 160, 'citadel'),
  station('Xe Máy Đôi', 'scooter'),
  land('Đà Nẵng', 3, 180, 'bridge'),
  land('Hội An', 3, 200, 'lantern'),
  { k: 'pot', name: 'Quỹ Hẹn Hò', art: 'pig' },
  land('Quy Nhơn', 4, 220, 'beach'),
  { k: 'love', name: 'Khí Vận', art: 'letter' },
  land('Nha Trang', 4, 240, 'fish'),
  station('Khinh Khí Cầu', 'balloon'),
  land('Đà Lạt', 5, 260, 'flower'),
  land('Mũi Né', 5, 280, 'dune'),
  { k: 'tojail', name: 'Lỡ Lời!', art: 'oops' },
  land('Cần Thơ', 6, 300, 'market'),
  { k: 'luck', name: 'Cơ Hội', art: 'clover' },
  land('Sài Gòn', 6, 320, 'city'),
  { k: 'tax', name: 'Tiền Trà Sữa', price: 100, art: 'tea' },
  land('Côn Đảo', 7, 350, 'turtle'),
  land('Phú Quốc', 7, 400, 'sunset'),
];

// m: tiền từ ngân hàng · x: tiền từ người kia · to: đi tới ô · back: lùi · dare: thử thách
export const CARDS = {
  luck: [
    { text: 'Trúng vé số! Nhận 150 xu.', m: 150 },
    { text: 'Tìm thấy tiền trong túi áo khoác cũ. Nhận 50 xu.', m: 50 },
    { text: 'Được thưởng cuối năm. Nhận 200 xu.', m: 200 },
    { text: 'Đi chơi quên giờ, trễ bus nên phải gọi xe. Trả 60 xu.', m: -60 },
    { text: 'Đặt nhầm vé máy bay. Trả 100 xu.', m: -100 },
    { text: 'Săn được vé 0 đồng tới {to}!', to: 27 },
    { text: 'Rủ nhau tới {to} trốn việc.', to: 19 },
    { text: 'Nhớ nhà quá, quay về Xuất Phát.', to: 0 },
    { text: 'Quên ví ở quán cà phê. Lùi lại 3 ô.', back: 3 },
    { text: 'Quên ngày kỷ niệm! Vào Góc Giận Dỗi ngay.', jail: 1 },
    { text: 'Bão về, sửa nhà: trả 30 xu cho mỗi cấp nhà.', repair: 30 },
    { text: 'Nhặt được Vé Làm Hoà: dùng để ra khỏi Góc Giận Dỗi.', free: 1 },
  ],
  love: [
    { text: 'Người ấy bao bạn đi ăn. Nhận 80 xu từ người ấy.', x: 80 },
    { text: 'Tới lượt bạn mời trà sữa. Tặng người ấy 60 xu.', x: -60 },
    { text: 'Nhớ quá! Kéo người ấy tới ngay cạnh bạn.', hug: 1 },
    { text: 'Người ấy tha lỗi trước cho bạn. Nhận một Vé Làm Hoà.', free: 1 },
    { text: 'Quỹ chung của hai đứa có lãi. Mỗi người nhận 100 xu.', both: 100 },
    { text: 'Kể ba điều bạn thích nhất ở người ấy.', dare: 120 },
    { text: 'Hát một câu tặng người ấy (bấm nút ghi âm để gửi).', dare: 150, cap: 'voice' },
    { text: 'Gửi một tấm selfie làm mặt xấu nhất có thể.', dare: 120, cap: 'photo' },
    { text: 'Kể lại lần đầu hai đứa gặp nhau, theo góc nhìn của bạn.', dare: 120 },
    { text: 'Đoán món người ấy đang thèm nhất. Đoán đúng mới tính!', dare: 100 },
    { text: 'Nói "nhớ em/nhớ anh" bằng ba giọng khác nhau.', dare: 130, cap: 'voice' },
    { text: 'Đặt một biệt danh mới cho người ấy, dùng tới hết ván.', dare: 100 },
    { text: 'Lên kế hoạch buổi hẹn tiếp theo trong 30 giây.', dare: 150 },
    { text: 'Bắt chước một thói quen dễ thương của người ấy.', dare: 120 },
  ],
};

export const AVATARS = ['Mèo', 'Thỏ', 'Gấu', 'Vịt', 'Ếch', 'Cáo'];
export const HUMAN = AVATARS.length; // av = HUMAN: nhân vật người, quần áo nằm trong look
export const LEVELS = ['Đất trống', 'Căn nhà', 'Nhà phố', 'Biệt thự', 'Lâu đài'];
export const COLORS = ['#ff4f6d', '#2f6df6'];
export const DECKS = { luck: 'Cơ Hội', love: 'Khí Vận' };
// fx: hiệu ứng khi icon chạm vào người kia
export const EMOTES = [
  { e: '❤️', fx: 'love' }, { e: '😘', fx: 'love' }, { e: '🌹', fx: 'love' }, { e: '🧋', fx: 'love' },
  { e: '🎁', fx: 'love' }, { e: '🎉', fx: 'love' }, { e: '😂', fx: 'hop' }, { e: '🥺', fx: 'hop' },
  { e: '😭', fx: 'hop' }, { e: '😡', fx: 'hit' }, { e: '🍅', fx: 'hit' }, { e: '👊', fx: 'hit' },
];
export const QUICK = ['Nhớ bạn quá', 'Tới lượt kìa!', 'Tha cho em đi', 'Hên thôi nhé', 'Trả tiền đây!', 'Yêu nhất trên đời'];
