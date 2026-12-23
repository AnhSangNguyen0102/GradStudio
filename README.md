# GradStudio

Đồ án cuối kỳ CSC13008 · CQ2024/31 · HK1 2026–27.
Website studio ảnh tốt nghiệp & chân dung: tư vấn qua chat, kiểm tra trùng lịch nhân sự/tài nguyên, đặt cọc 30%, chọn ảnh và nhận file trong cùng một booking.

## Thành viên

| Họ tên            | MSSV     | Vai trò chính                                           |
| ----------------- | -------- | ------------------------------------------------------- |
| Lê Hoàng Hiếu     | 24120048 | Màn 2 – Tư vấn & xử lý trùng lịch (`admin-tu-van.html`) |
| Lê Nguyễn Gia Huy | 24120061 | Màn 3 – Lịch chụp của tôi (`lich-chup-cua-toi.html`)    |
| Nguyễn Anh Sang   | 24120131 | Khung repo, Màn 1 (`index.html`), CSS dùng chung        |

## Cấu trúc thư mục

```
/server      API Express (PA#4), test trong server/test
/client      React + Vite (PA#3), bản build trong client/dist
/docs/api    Hợp đồng API
/docs        PLAN.md, DECISIONS.md, hồ sơ PA#3 (docs/pa3) và phân công PA#4 (docs/pa4)
/mock        Server giả của PA#3, chỉ dùng khi làm front end
/pa2         Các trang tĩnh PA#2 (giữ nguyên)
BACKEND.md   Tài liệu PA#4: cách chạy, tài khoản demo, luật và cách kiểm tra
```

## Cách chạy

Cần Node.js 22 và PostgreSQL 17. Chi tiết và tài khoản demo: `BACKEND.md` mục 2 và 3.

```sh
cd server
npm ci --ignore-scripts
cp .env.example .env   # sửa DATABASE_URL và JWT_SECRET
npm run seed
npm start
```

Mở giao diện tại http://localhost:4173 (cửa sổ dòng lệnh thứ hai):

```sh
cd client
npm ci
npx vite preview
```

## Quy ước làm việc

- Nhánh `main` luôn chạy được; không push trực tiếp lên `main`.
- Mỗi việc một nhánh: `feat/man-1-dich-vu`, `fix/chat-che-noi-dung`...
- Mở Pull Request, ít nhất 1 bạn khác review rồi mới merge.
- Commit rõ nghĩa, ví dụ: `feat: thêm trang Lịch chụp của tôi`.
- Mỗi việc là một Issue, gán người phụ trách và milestone (PA#2, PA#3...).
- Khi dựa vào quyết định của product owner, ghi link bài Facebook vào `docs/DECISIONS.md`.

## Câu chuyện mẫu (dùng thống nhất trên mọi trang)

Linh, tốt nghiệp cá nhân, thứ Bảy 24/10/2026. Makeup 13:00–14:00 với Mai, chụp 14:00–16:00 với Tuấn ở Phòng B (09:00 trùng vì Mai bận 08:00–12:00). Booking GS-1024, Gói Tốt nghiệp Premium (2 giờ, 30 ảnh chỉnh), 1.800.000đ, cọc 540.000đ, còn lại 1.260.000đ. Admin: Thảo.
