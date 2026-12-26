# Cờ Tỷ Phú Tình Yêu

Cờ tỷ phú 3D cho hai người, chủ đề du lịch Việt Nam. Một người tạo phòng, gửi link, người kia bấm vào là chơi.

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

## Sửa cho riêng hai đứa

- `public/board.js`: địa danh, giá, tụ bài Cơ Hội và Khí Vận, thử thách, icon ném nhau, câu chat nhanh. Giữ 28 ô, mỗi màu 2 ô, để `npm test` vẫn qua.
- `public/engine.js`: luật chơi (tiền ban đầu, tiền qua Xuất Phát, tiền thuê).
- `public/scene.js`: nhân vật, nhà cửa, hòn đảo. `public/art.js`: hình trên từng ô.

## Kiểm thử

```bash
npm test
```
