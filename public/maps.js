// Các phòng chơi theo quốc gia. Giá, màu và loại ô nằm ở board.js; ở đây chỉ đổi tên, hình và màu cảnh.
import { TILES } from './board.js';

const LANDS = TILES.flatMap((t, i) => (t.k === 'land' ? [i] : []));
const RIDES = TILES.flatMap((t, i) => (t.k === 'station' ? [i] : []));
const TAX = TILES.findIndex(t => t.k === 'tax');
const split = x => { const [name, art] = x.split(':'); return { name, art }; };

// lands: 16 nơi theo giá tăng dần, cứ 2 nơi là một cặp màu
const make = (name, flag, lands, rides, tax, look) => {
  const at = {}; lands.split(', ').forEach((x, k) => { at[LANDS[k]] = split(x); }); rides.split(', ').forEach((x, k) => { at[RIDES[k]] = split(x); }); at[TAX] = split(tax);
  return { name, art: flag, at, ...look };
};
export const MAPS = {
  vn: { name: 'Việt Nam', art: 'bay', at: {}, sea: ['#4fcbd0', '#74dcdc', '#a5ecea'], sand: '#ffe0a3', rim: '#ff6f8b', grass: '#8bd36a', plaza: ['#ff9db4', '#ffd6df'], paper: '#fffaf0' },
  cn: make('Trung Hoa', 'greatwall',
    'Cáp Nhĩ Tân:snow, Thanh Đảo:beach, Tô Châu:river, Hàng Châu:pagoda, Quế Lâm:bay, Lệ Giang:lantern, Lạc Dương:flower, Khai Phong:temple, Thành Đô:panda, Trùng Khánh:hotpot, Trương Gia Giới:karst, Hoàng Sơn:mountain, Tây An:citadel, Quảng Châu:city, Bắc Kinh:greatwall, Thượng Hải:pearl',
    'Tàu Cao Tốc:bullet, Xe Đạp Đôi:bike, Thuyền Rồng:boat', 'Tiền Dimsum:dumpling',
    { sea: ['#5fc2a8', '#84d6bf', '#b5eadb'], sand: '#f7d79a', rim: '#d5322d', grass: '#a5d064', plaza: ['#d5322d', '#ffd66b'], paper: '#fff7e2' }),
  jp: make('Nhật Bản', 'fuji',
    'Sapporo:snow, Hakodate:fish, Nikko:temple, Kanazawa:fan, Nara:deer, Kobe:boat, Nagoya:jcastle, Hakone:onsen, Hiroshima:torii, Fukuoka:ramen, Okinawa:beach, Núi Phú Sĩ:fuji, Yokohama:wheel, Osaka:octopus, Kyoto:sakura, Tokyo:tokyo',
    'Tàu Shinkansen:bullet, Xe Đạp Đôi:bike, Phà Biển:boat', 'Tiền Sushi:sushi',
    { sea: ['#86bdea', '#a6d2f3', '#d0e9fb'], sand: '#fbe4ea', rim: '#ee8fab', grass: '#b4dc8c', plaza: ['#ffb7cc', '#fff1f5'], paper: '#fffafb' }),
  us: make('Mỹ', 'liberty',
    'Nashville:guitar, Texas:cowboy, Grand Canyon:canyon, Yellowstone:geyser, Seattle:needle, Boston:boat, Chicago:city, Alaska:snow, Miami:beach, Orlando:wheel, Las Vegas:casino, San Diego:sunset, Hawaii:volcano, San Francisco:gate, Los Angeles:star, New York:liberty',
    'Tàu Xuyên Bang:train, Xe Mui Trần:car, Trực Thăng:heli', 'Tiền Burger:burger',
    { sea: ['#4a9fe0', '#74b9ec', '#a9d6f7'], sand: '#f3cf94', rim: '#2b4c9b', grass: '#9ccc65', plaza: ['#e0474c', '#ffffff'], paper: '#fdfbf5' }),
  ru: make('Nga', 'onion',
    'Murmansk:aurora, Tula:samovar, Suzdal:izba, Yaroslavl:river, Kazan:citadel, Samara:sunset, Hồ Baikal:snow, Irkutsk:bear, Omsk:matryoshka, Novosibirsk:city, Kamchatka:volcano, Vladivostok:gate, Kaliningrad:fish, Sochi:beach, St. Petersburg:palace, Moskva:onion',
    'Tàu Siberia:train, Xe Trượt Tuyết:sled, Tàu Phá Băng:boat', 'Tiền Blini:blini',
    { sea: ['#9ccbe6', '#bcdff1', '#e2f3fb'], sand: '#f4f8fc', rim: '#3b5fb5', grass: '#e6f1f6', plaza: ['#c8385a', '#f7dbe2'], paper: '#fbfcff' }),
};
export const place = (map, i) => MAPS[map]?.at[i] ?? TILES[i];
export const cardText = (map, c) => c.text.replace('{to}', () => place(map, c.to).name);
