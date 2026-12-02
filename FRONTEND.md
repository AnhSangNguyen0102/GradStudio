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

| Path                       | Steps               | Page file                                                 | Allowed roles                | Protected | Owner |
| -------------------------- | ------------------- | --------------------------------------------------------- | ---------------------------- | --------- | ----- |
| `/`                        | G1                  | `client/src/pages/public/HomePage.jsx`                    | public                       | No        | Sang  |
| `/packages/:id`            | G1                  | `client/src/pages/public/PackageDetailPage.jsx`           | public                       | No        | Sang  |
| `/login`                   | G2                  | `client/src/pages/public/LoginPage.jsx`                   | public                       | No        | Sang  |
| `/styleguide`              | —                   | `client/src/pages/Styleguide.jsx`                         | public                       | No        | Sang  |
| `/chat`                    | G3, G6              | `client/src/pages/customer/CustomerChatPage.jsx`          | `customer`                   | Yes       | Hiếu  |
| `/lich-chup-cua-toi`       | G7                  | `client/src/pages/customer/MyBookingsPage.jsx`            | `customer`                   | Yes       | Huy   |
| `/lich-chup-cua-toi/:code` | G7                  | `client/src/pages/customer/CustomerBookingDetailPage.jsx` | `customer`                   | Yes       | Huy   |
| `/bookings/:code/gallery`  | G8, G9              | `client/src/pages/customer/BookingGalleryPage.jsx`        | `customer`, `staff`, `admin` | Yes       | Huy   |
| `/test-payment/:id`        | G7, G9 (_after G7_) | `client/src/pages/customer/TestPaymentPage.jsx`           | `customer`                   | Yes       | Huy   |
| `/admin/tu-van`            | G4, G5, G6          | `client/src/pages/admin/AdminChatPage.jsx`                | `admin`                      | Yes       | Hiếu  |
| `/admin/bookings`          | G10                 | `client/src/pages/admin/AdminBookingsPage.jsx`            | `admin`                      | Yes       | Hiếu  |
| `/admin/bookings/:code`    | G10                 | `client/src/pages/admin/AdminBookingDetailPage.jsx`       | `admin`                      | Yes       | Hiếu  |
| `/staff/jobs`              | G8                  | `client/src/pages/staff/StaffJobsPage.jsx`                | `staff`                      | Yes       | Huy   |
| `/staff/jobs/:jobId`       | G8                  | `client/src/pages/staff/StaffJobDetailPage.jsx`           | `staff`                      | Yes       | Huy   |
| `/superadmin/accounts`     | G11                 | `client/src/pages/superadmin/SuperadminAccountsPage.jsx`  | `superadmin`                 | Yes       | Sang  |
| `/superadmin/settings`     | G11                 | `client/src/pages/superadmin/SuperadminSettingsPage.jsx`  | `superadmin`                 | Yes       | Sang  |
| `*`                        | —                   | `client/src/pages/NotFoundPage.jsx`                       | public                       | No        | Sang  |

Role landing routes after sign-in: `customer` → `/lich-chup-cua-toi`, `admin` → `/admin/tu-van`, `staff` → `/staff/jobs`, `superadmin` → `/superadmin/accounts`. Signed-in users visiting a route for another role see `client/src/pages/ForbiddenPage.jsx` (403).

### Endpoints called by the G3–G6 & G10 screens (Hiếu)

| Route                     | Role       | Steps                                      | Endpoints called                                                                                                                                                                                                                                          | Notes                                                                                                                                                                                                                                                                                              |
| ------------------------- | ---------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/chat`                   | `customer` | G3, G6                                     | `GET /api/services`, `GET /api/extras`, `GET /api/conversations`, `POST /api/conversations`, `GET /api/conversations/{id}`, `POST /api/conversations/{id}/messages`, `PATCH /api/conversations/{id}/proposals/{proposalId}`                               | Gửi yêu cầu đặt lịch mới (loại chụp, ngày giờ, dịch vụ thêm, tin nhắn), mở/nhắn tin trong hội thoại (`?conversationId=`), đồng ý hoặc từ chối đề xuất giờ từ studio; sau khi có booking dẫn thẳng tới `/lich-chup-cua-toi`                                                                         |
| `/admin/tu-van`           | `admin`    | G4, G5, G6                                 | `GET /api/conversations`, `GET /api/conversations/{id}`, `POST /api/conversations/{id}/messages`, `POST /api/conversations/{id}/proposals`, `GET /api/schedule`, `POST /api/schedule/check`, `GET /api/packages`, `GET /api/extras`, `POST /api/bookings` | Danh sách hội thoại lọc 4 trạng thái (`?status=`, `?conversationId=`), hiển thị đủ tên dài; lịch nhân sự & phòng theo ngày; kiểm tra trùng lịch giải thích bằng chữ + icon & gợi ý giờ trống; nút `Tạo booking` bị khóa kèm lý do cho tới khi khách đồng ý → tạo booking `Chờ cọc 30%` (`GS-1024`) |
| `/admin/bookings`         | `admin`    | G10                                        | `GET /api/bookings`                                                                                                                                                                                                                                       | Danh sách booking kèm trạng thái booking và trạng thái thanh toán (biểu tượng + nhãn chữ), lọc qua `?status=` và `?paymentStatus=`                                                                                                                                                                 |
| `/admin/bookings/GS-1023` | `admin`    | G10 (`/admin/bookings/GS-1024` _after G6_) | `GET /api/bookings/{id}`, `GET /api/schedule`, `POST /api/schedule/check`, `PATCH /api/bookings/{id}/reschedule`, `PATCH /api/bookings/{id}/delivery-link`, `PATCH /api/bookings/{id}/cancel`                                                             | Chi tiết booking (mã chưa tồn tại như `GS-1024` trước G6 hoặc `GS-9999` hiển thị màn `404` kèm link quay lại); đổi lịch có kiểm tra trùng lịch (`excludeBookingId`), gắn link file ảnh `https://` (chỉ mở khi `Đã đặt lịch`), hủy booking kèm lý do (`Đã hủy`)                                     |

The G3–G6 & G10 pages call the API directly through the shared client `client/src/api/client.js` (relative `/api/...` paths with `Authorization: Bearer <token>` and shared `401` handling).

### Endpoints called by the G7–G9 screens (Huy)

| Route                              | Role                         | Steps                                                           | Endpoints called                                                                                                                                                                   | Notes                                                                                                   |
| ---------------------------------- | ---------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `/lich-chup-cua-toi`               | `customer`                   | G7                                                              | `GET /api/bookings`, `GET /api/reminders`, `POST /api/payments`, `GET /api/payments/{id}`, `PATCH /api/reminders/{id}/read`                                                        | Lọc `?status=`, thanh toán cọc 30%, xem & đánh dấu đã đọc nhắc lịch                                     |
| `/test-payment/pay-1023-deposit-1` | `customer`                   | G7, G9 (after creating payment / `pay-1024-deposit-1` after G7) | `GET /api/payments/{id}`, `POST /api/payments/{id}/complete`                                                                                                                       | Cổng thanh toán thử; mở mã không tồn tại hiện thông báo lỗi `404` và nút quay lại                       |
| `/staff/jobs`                      | `staff`                      | G8                                                              | `GET /api/jobs`, `PATCH /api/jobs/{id}`, `POST /api/bookings/{bookingId}/photos`                                                                                                   | Xem lịch việc (khi nào, ở đâu, làm gì), cập nhật trạng thái, tải ảnh preview (`<= 5 MB`, JPEG/PNG/WebP) |
| `/bookings/GS-1023/gallery`        | `customer`, `staff`, `admin` | G8, G9                                                          | `GET /api/bookings/{bookingId}/photos`, `PUT /api/bookings/{bookingId}/photos/selection`, `POST /api/payments`, `GET /api/payments/{id}`, `POST /api/bookings/{bookingId}/receive` | Chọn ảnh trong giới hạn gói, thanh toán 70% còn lại, bấm `Nhận ảnh` → `Hoàn thành` (`COMPLETED`)        |

The G7–G9 pages call the API through `client/src/lib/api.js`, which forwards to the shared client `client/src/api/client.js` (same token and 401 handling as the other screens).

## 5. Product owner decisions

Xem [docs/DECISIONS.md](./docs/DECISIONS.md) (chưa có câu trả lời bổ sung nào từ product owner; ở chỗ brief để mở cho G7/G9 như thông báo thanh toán thất bại và quy trình test payment gateway, nhóm hiển thị banner lỗi rõ ràng kèm lý do từ API và giữ booking ở `Chờ cọc 30%`).

## 6. Libraries

- `react-router-dom` (`BrowserRouter`) — điều hướng SPA nhiều màn hình và đọc query string (`?status=`, `?next=`, `?payment=`).
- CSS thuần với [client/src/styles/tokens.css](./client/src/styles/tokens.css) — giữ đúng phong cách scrapbook / film-journal và bảng màu đạt chuẩn WCAG từ PA#2, không dùng thư viện CSS.
- Không dùng thư viện form ngoài — kiểm tra hợp lệ theo contract bằng hàm thuần và component `Field` gắn `aria-describedby`.

## 7. Not done

- `/lich-chup-cua-toi/:code` and `/staff/jobs/:jobId` are still placeholder pages; the booking and job details are shown inside `/lich-chup-cua-toi` and `/staff/jobs`.
