# FRONTEND.md — GradStudio (PA#3)

## 1. Team

| Họ tên            | MSSV     | Vai trò                                                                           |
| ----------------- | -------- | --------------------------------------------------------------------------------- |
| Lê Hoàng Hiếu     | 24120048 | Hợp đồng & Mock data chat/schedule/bookings; Giao diện G3–G6, G10                 |
| Lê Nguyễn Gia Huy | 24120061 | Hợp đồng 06–09, Mock server & data thanh toán/nhắc lịch/jobs/ảnh; Giao diện G7–G9 |
| Nguyễn Anh Sang   | 24120131 | Khung repo, hợp đồng 01/02/10, Design system; Giao diện G1–G2, G11                |

## 2. How to run it

Mở 2 terminal từ thư mục gốc repository:

```sh
# Terminal 1 — bật mock server (chọn normal | slow | error | empty)
node mock/server.mjs
# hoặc: MOCK_MODE=slow node mock/server.mjs

# Terminal 2 — chạy React dev server
cd client
npm ci
npm run dev
```

Để build và xem bản preview giống khi chấm bài:

```sh
cd client
npm run build
npx vite preview
```

Cả `npm run dev` và `npx vite preview` đều forward `/api` sang `http://localhost:3001` qua `client/vite.config.js`.

## 3. Demo accounts

| Name in examples | Role         | Display name                                              | Email                        | Password          | User ID        |
| ---------------- | ------------ | --------------------------------------------------------- | ---------------------------- | ----------------- | -------------- |
| `linh`           | `customer`   | Nguyễn Thùy Linh                                          | `linh@gradstudio.test`       | `linh-demo`       | `u-linh`       |
| `ngoc`           | `customer`   | Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp) | `ngoc@gradstudio.test`       | `ngoc-demo`       | `u-ngoc`       |
| `thao`           | `admin`      | Thảo                                                      | `thao@gradstudio.test`       | `thao-demo`       | `u-thao`       |
| `mai`            | `staff`      | Mai                                                       | `mai@gradstudio.test`        | `mai-demo`        | `u-mai`        |
| `tuan`           | `staff`      | Tuấn                                                      | `tuan@gradstudio.test`       | `tuan-demo`       | `u-tuan`       |
| `superadmin`     | `superadmin` | Superadmin                                                | `superadmin@gradstudio.test` | `superadmin-demo` | `u-superadmin` |

## 4. Routes

| Route                              | Role                         | Steps                                                           | Endpoints called                                                                                                                                                                   | Notes                                                                                                   |
| ---------------------------------- | ---------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `/`                                | public                       | G1 (shell)                                                      | —                                                                                                                                                                                  | Trang chủ giới thiệu & điều hướng theo vai trò                                                          |
| `/login`                           | public                       | G2                                                              | `POST /api/auth/login`                                                                                                                                                             | Đăng nhập và quay lại `?next=` nội bộ an toàn                                                           |
| `/styleguide`                      | public                       | —                                                               | —                                                                                                                                                                                  | Bảng màu & component mẫu theo `tokens.css`                                                              |
| `/lich-chup-cua-toi`               | `customer`                   | G7                                                              | `GET /api/bookings`, `GET /api/reminders`, `POST /api/payments`, `GET /api/payments/{id}`, `PATCH /api/reminders/{id}/read`                                                        | Lọc `?status=`, thanh toán cọc 30%, xem & đánh dấu đã đọc nhắc lịch                                     |
| `/test-payment/pay-1023-deposit-1` | `customer`                   | G7, G9 (after creating payment / `pay-1024-deposit-1` after G7) | `GET /api/payments/{id}`, `POST /api/payments/{id}/complete`                                                                                                                       | Cổng thanh toán thử; mở mã không tồn tại hiện thông báo lỗi `404` và nút quay lại                       |
| `/nhan-vien`                       | `staff`, `admin`             | G8                                                              | `GET /api/jobs`, `PATCH /api/jobs/{id}`, `POST /api/bookings/{bookingId}/photos`                                                                                                   | Xem lịch việc (khi nào, ở đâu, làm gì), cập nhật trạng thái, tải ảnh preview (`<= 5 MB`, JPEG/PNG/WebP) |
| `/bookings/GS-1023/gallery`        | `customer`, `staff`, `admin` | G8, G9                                                          | `GET /api/bookings/{bookingId}/photos`, `PUT /api/bookings/{bookingId}/photos/selection`, `POST /api/payments`, `GET /api/payments/{id}`, `POST /api/bookings/{bookingId}/receive` | Chọn ảnh trong giới hạn gói, thanh toán 70% còn lại, bấm `Nhận ảnh` → `Hoàn thành` (`COMPLETED`)        |

## 5. Product owner decisions

Xem [docs/DECISIONS.md](./docs/DECISIONS.md) (chưa có câu trả lời bổ sung nào từ product owner; ở chỗ brief để mở cho G7/G9 như thông báo thanh toán thất bại và quy trình test payment gateway, nhóm hiển thị banner lỗi rõ ràng kèm lý do từ API và giữ booking ở `Chờ cọc 30%`).

## 6. Libraries

- `react-router-dom` (`BrowserRouter`) — điều hướng SPA nhiều màn hình và đọc query string (`?status=`, `?next=`, `?payment=`).
- CSS thuần với [client/src/styles/tokens.css](./client/src/styles/tokens.css) — giữ đúng phong cách scrapbook / film-journal và bảng màu đạt chuẩn WCAG từ PA#2, không dùng thư viện CSS.
- Không dùng thư viện form ngoài — kiểm tra hợp lệ theo contract bằng hàm thuần và component `Field` gắn `aria-describedby`.

## 7. Not done

- Các màn hình thuộc phần của thành viên khác (`G1` trang chủ catalog, `G3`–`G6` chat & tạo booking, `G10` quản lý booking & gắn link giao ảnh, `G11` tài khoản & cài đặt Superadmin) đang được Sang và Hiếu hoàn thiện trên các nhánh riêng.
