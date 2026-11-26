# Lịch việc & thu chi (PWA)

Chạy thử trên máy: `npm install` rồi `npm run dev`
Build: `npm run build` (thư mục `dist`)

## Đưa lên link sống (Vercel, miễn phí)
1. Tạo repo GitHub, đẩy toàn bộ thư mục này lên.
2. Vào vercel.com, đăng nhập bằng GitHub, bấm "Add New > Project", chọn repo.
3. Giữ mặc định (Vite tự nhận), bấm Deploy. Xong sẽ có link dạng ten-app.vercel.app.

Hoặc Netlify: kéo thả thư mục `dist` (sau khi `npm run build`) vào app.netlify.com/drop.

## Cài như app
- iPhone (Safari): Chia sẻ > Thêm vào Màn hình chính.
- Android (Chrome): menu ⋮ > Cài đặt ứng dụng.
- Máy tính (Chrome/Edge): biểu tượng cài đặt ở thanh địa chỉ.

Lưu ý: dữ liệu lưu trong localStorage của từng thiết bị, chưa đồng bộ giữa điện thoại và máy tính.
