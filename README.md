# GradStudio

Đồ án cuối kỳ CSC13008 · CQ2024/31 · HK1 2026–27.
Website studio ảnh tốt nghiệp & chân dung: tư vấn qua chat, kiểm tra trùng lịch nhân sự/tài nguyên, đặt cọc 30%, chọn ảnh và nhận file trong cùng một booking.

## Thành viên

| Họ tên            | MSSV     | Phần việc chính                                                                            |
| ----------------- | -------- | ------------------------------------------------------------------------------------------ |
| Lê Hoàng Hiếu     | 24120048 | Màn tư vấn và booking của Admin; thanh toán VNPay, ảnh, nhắc lịch, công việc của nhân viên |
| Lê Nguyễn Gia Huy | 24120061 | Màn lịch chụp, gallery và nhân viên; khung server, cơ sở dữ liệu, đăng nhập, CI            |
| Nguyễn Anh Sang   | 24120131 | Khung repo, trang chủ, màn Superadmin; chat, kiểm tra trùng lịch, booking, dữ liệu mẫu     |

Chi tiết theo từng mốc: [HARNESS.md](HARNESS.md) mục 1.

## Cấu trúc thư mục

```
/client      React + Vite, bản build trong client/dist
/server      API Express + PostgreSQL, test trong server/test
/docs/api    Hợp đồng API giữa client và server
/docs/rules  Quy tắc chi tiết cho từng loại việc (CLAUDE.md dẫn tới đây)
/docs        PLAN.md, DECISIONS.md, DESIGN.md, hồ sơ các mốc (docs/pa3, docs/pa4, docs/pa5)
/scripts     Script kiểm tra: hợp đồng API, độ tương phản, cuộn ngang
/mock        Server giả của PA#3, chỉ dùng khi làm front end
/pa2         Các trang tĩnh PA#2 (giữ nguyên)
```

| Tài liệu                                     | Nội dung                                                                    |
| -------------------------------------------- | --------------------------------------------------------------------------- |
| [BACKEND.md](BACKEND.md)                     | Cách chạy server, biến môi trường, tài khoản demo, luật và cách kiểm tra    |
| [CLAUDE.md](CLAUDE.md)                       | Quy tắc cho trợ lý AI                                                       |
| [HARNESS.md](HARNESS.md)                     | Các bước kiểm tra tự động, lịch sử quy tắc, sự cố và việc con người giữ lại |
| [AI-LOG.md](AI-LOG.md), [brief.md](brief.md) | Nhật ký dùng AI và nguyên văn các yêu cầu                                   |

## Cách chạy

Cần Node.js 22 và PostgreSQL 17 với một database trống. Mọi lệnh chạy từ thư mục gốc.

1. Cài đặt:

   ```sh
   npm ci
   npm ci --prefix client
   npm ci --ignore-scripts --prefix server
   ```

2. Chép `server/.env.example` thành `server/.env`, rồi sửa `DATABASE_URL` và `JWT_SECRET`. Giữ `APP_NOW=2026-10-23T14:00`: câu chuyện mẫu diễn ra tháng 10/2026, thiếu dòng này server sẽ coi các ngày đó là đã qua. Muốn thử thanh toán thì cần thêm khoá VNPay sandbox.

3. Tạo dữ liệu mẫu và chạy server:

   ```sh
   npm run seed --prefix server
   npm start --prefix server
   ```

4. Mở giao diện ở cửa sổ dòng lệnh thứ hai, rồi vào http://localhost:4173:

   ```sh
   cd client
   npx vite preview
   ```

Tài khoản demo và giải thích từng biến môi trường: [BACKEND.md](BACKEND.md) mục 2 và 3.

## Kiểm tra

| Việc         | Lệnh                            |
| ------------ | ------------------------------- |
| Định dạng    | `npm run format:check`          |
| Lint         | `npm run lint`                  |
| Test server  | `npm test --prefix server`      |
| Build client | `npm run build --prefix client` |

**Lưu ý:** test và seed xoá sạch dữ liệu trong database của `DATABASE_URL`. Chỉ dùng database để thử, và seed lại sau khi chạy test.

[CI](https://github.com/AnhSangNguyen0102/GradStudio/actions) chạy cả bốn lệnh ở mỗi lần push.

## Quy ước làm việc

- Mỗi việc một nhánh tách từ `dev`: `feat/...`, `fix/...`, `docs/...`, `chore/...`.
- Mở Pull Request vào `dev`. GitHub chỉ cho gộp khi có một bạn khác duyệt và CI xanh; `main` cũng vậy.
- Gộp bằng merge commit, không squash.
- Đổi API thì sửa `docs/api/` trước; viết test đỏ trước khi viết code.
- Commit nhỏ, rõ nghĩa, ví dụ: `feat: add photo selection counter`.
- Khi dựa vào quyết định của product owner, ghi link vào `docs/DECISIONS.md`.

## Câu chuyện mẫu

Linh, tốt nghiệp cá nhân, thứ Bảy 24/10/2026. Makeup 13:00–14:00 với Mai, chụp 14:00–16:00 với Tuấn ở Phòng B (09:00 trùng vì Mai bận 08:00–12:00). Booking GS-1024, Gói Tốt nghiệp Premium (2 giờ, 30 ảnh chỉnh), 1.800.000đ, cọc 540.000đ, còn lại 1.260.000đ. Admin: Thảo.
