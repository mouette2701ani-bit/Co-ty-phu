# Cờ Tỷ Phú Tình Yêu

Cờ tỷ phú 3D cho hai người, có 5 phòng chơi: Việt Nam, Trung Hoa, Nhật Bản, Mỹ, Nga. Một người tạo phòng, gửi link, người kia bấm vào là chơi.

## Chạy trên máy

Cần Node.js 20 trở lên.

```bash
npm install
```

```bash
npm start
```

Mở http://localhost:3000. Hai máy cùng Wi-Fi: máy kia mở `http://<IP máy chạy>:3000`.

## Đưa lên mạng (Render, gói miễn phí)

1. Đẩy thư mục này lên một repository GitHub.
2. Trên render.com chọn New > Blueprint, chọn repository đó. File `render.yaml` đã cấu hình sẵn.
3. Mở địa chỉ `https://….onrender.com` được cấp, tạo phòng và gửi link.

Phòng chơi nằm trong bộ nhớ server: server khởi động lại (hoặc gói miễn phí ngủ khi không ai mở game) thì ván đang dở sẽ mất. Rớt mạng hay tải lại trang thì tự vào lại được.

Chụp ảnh và ghi âm cần địa chỉ `https` (Render có sẵn) hoặc `localhost`. Ảnh và ghi âm chỉ nằm trong RAM của server và mất khi phòng đóng.

## Sửa cho riêng hai đứa

- `public/board.js`: địa danh, giá, tụ bài Cơ Hội và Khí Vận, thử thách, icon ném nhau, câu chat nhanh. Giữ 28 ô, mỗi màu 2 ô, để `npm test` vẫn qua.
- `public/maps.js`: tên địa danh và màu sắc của từng phòng chơi. `public/places.js`: kiểu nhà, danh thắng quanh bàn cờ, thuyền và vật bay của từng nước. `public/motif.js`: hoa văn viền bàn, sân trái tim, ô cờ.
- `public/wardrobe.js`: danh sách trang phục. `public/characters.js`: hình 3D của nhân vật và quần áo.
- `public/engine.js`: luật chơi (tiền ban đầu, tiền qua Xuất Phát, tiền thuê).
- `public/scene.js`: bàn cờ, camera, đại pháo, B-52. `public/art.js`: hình trên từng ô.

## Kiểm thử

```bash
npm test
```
