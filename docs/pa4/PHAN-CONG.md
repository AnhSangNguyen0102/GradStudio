# GradStudio – Phân công PA#4 (Back end Express)

Hạn nộp: **Thứ Tư 23/12/2026, 22:00**.
Mỗi phần việc làm theo thứ tự: hợp đồng → test (đỏ, commit) → code.

---

## Huy – Nền tảng server, đăng nhập, catalog, Superadmin

- **Khung server** (làm đầu tiên, cả nhóm chờ):
  - `server/package.json` + `package-lock.json`
  - một module đọc biến môi trường: thiếu `JWT_SECRET` thì server dừng kèm thông báo
  - kết nối DB qua `DATABASE_URL`, xử lý lỗi chung (một mẫu lỗi, không lộ stack trace)
  - kiểm tra dữ liệu đầu vào, CORS đọc từ `CORS_ORIGIN`
  - bộ test chạy bằng `npm test`
- **Cơ sở dữ liệu:** schema/migration và `npm run seed` (chạy lại nhiều lần vẫn ra cùng trạng thái), bao gồm 7 tài khoản demo (thêm `customer2`, `staff3`).
- **Đăng nhập, JWT, phân quyền:** mật khẩu hash bằng `bcryptjs`; token có `exp` ≤ 24h; trả 401 cho token sai, hết hạn, `alg: none`, payload bị sửa; vai trò chỉ đọc từ token.
- **API:** `01-auth`, `02-catalog`, `10-admin` (tài khoản Admin, cài đặt).
- **Bảo mật chung:** S1 (truy vấn có tham số), S2 (không có secret trong git, `.env.example` đủ biến), S3 (CORS), cùng phần S4 của các endpoint mình làm.
- **Front end trên API thật:** 401 đưa về đăng nhập kèm thông báo; lý do server từ chối (trùng lịch, sai bước) hiện trên màn; build lại `client/dist`.
- **Tài liệu:** file quy tắc cho AI (`CLAUDE.md`), `brief.md`, `BACKEND.md` mục 1–3, 7, 9, 10.

## Sang – Chat, trùng lịch, booking, nộp bài

- **API:** `03-chat`, `04-schedule`, `05-bookings`.
- **Luật:**
  - **R1:** kiểm tra trùng lịch theo người và phòng; Chờ cọc không giữ slot
  - **R2:** chỉ tạo booking sau khi khách đồng ý, nếu chưa thì trả 409
  - **R3:** giá, cọc 30%, phần 70% còn lại do server tính, bỏ qua số tiền client gửi lên
  - **R7:** đổi giờ phải kiểm tra trùng lại; huỷ booking thì giải phóng người và phòng
  - thêm link file cuối
- **Bảo mật:** S1 cho mọi tham số tìm kiếm, lọc, sắp xếp; S4 (kiểm tra quyền sở hữu) cho hội thoại và booking.
- **Seed:** hội thoại, lịch bận của Mai, booking của câu chuyện mẫu và của `customer2`.
- **Test:** R1, R2, R3, R7 và các ca S4 thuộc phần của mình.
- **BACKEND.md:** mục 4 (Data model) và các dòng R1, R2, R3, R7 trong mục 5.
- **Nộp bài:**
  - gom mục 5 (Rules and checks) của `BACKEND.md`
  - chạy kiểm tra cuối từ bản clone sạch
  - `SELF_ASSESSMENT_REPORT.md`
  - nén zip (có `.git`, có `client/dist`, không có `node_modules`, `server/.env` và file đã upload)
  - nộp kèm `marking.env` bên ngoài zip

## Hiếu – Thanh toán, ảnh, nhân viên, nhắc lịch

- **API:** `06-payments`, `07-reminders`, `08-jobs`, `09-photos`.
- **Luật:**
  - **R4:** cọc thành công thì kiểm tra lại người và phòng → Đã đặt lịch, phân công nhân viên, tạo nhắc lịch
  - **R5:** khách chỉ chọn trong ảnh preview của booking mình, tối đa 30
  - **R6:** các bước phải đúng thứ tự (70% → Nhận ảnh → Hoàn thành), sai thì trả 409
  - **R8:** cổng thanh toán sandbox thật; server xác nhận bằng chữ ký hoặc API của cổng; gửi lặp lại kết quả chỉ áp dụng một lần
  - **R9:** email nhắc lịch qua SMTP, chạy lại không gửi trùng, booking đã huỷ không gửi
- **Upload (S5):** giới hạn dung lượng, kiểm tra byte đầu của file, tự đặt tên file trong `UPLOAD_DIR`, trả file với content type ảnh; chỉ người có quyền mới mở được.
- **Test:** R4, R5, R6, R8, R9, S5 và các ca S4 thuộc phần của mình.
- **BACKEND.md:** mục 6 (Uploads), mục 8 (Payments and reminders) và các dòng R4–R6, R8, R9, S5 trong mục 5.
- **Tài khoản sandbox của cổng thanh toán** → soạn `marking.env` và gửi cho Sang (**không commit**).

## Cả nhóm

- Mỗi người tự sửa hợp đồng phần mình nếu cần, ghi dòng vào `## Changes`, **commit trước code**.
- Mỗi luật: **viết test trước, chạy thấy đỏ, commit**, rồi mới nhờ AI viết code. Sau mỗi lần nhờ AI, chạy `git diff -- server/test docs/api` để chắc AI không sửa test hay hợp đồng.
- Không bao giờ sửa test, hợp đồng hay seed chỉ để cho test qua.
- `AI-LOG.md` ghi dưới mục `## PA#4`, ít nhất 2 mục ghi lại lỗi AI làm sai và test nào phát hiện ra. Ký hiệu đầu số prompt giữ nguyên: S = Sang, H = Hiếu, U = Huy.
- Commit bằng tên mình (`git config user.name` / `user.email`).
- Trước khi nộp: chạy đúng như người chấm, từ một bản clone sạch (`npm ci --ignore-scripts`, `npm run seed`, `npm test`, `npm start`), tắt mạng, đi hết G1–G11.

---

## Câu hỏi cần làm rõ

### Nhóm tự chốt (càng sớm càng tốt)

1. **PostgreSQL chạy ở máy mỗi người thế nào** (Docker `postgres:17` hay cài trực tiếp)? Đề không cho dùng DB trên cloud, nên **bỏ Supabase làm DB**. => **PostgreSQL**
2. **Cổng thanh toán:** VNPay sandbox hay cổng khác? Hiếu đăng ký, đã có mã TMN và hash secret chưa?
   - ✅ **Đã được thầy trả lời** (bình luận ở Assignment PA#4, trả lời nhóm khác): **chỉ cần kiểm tra chữ ký trên Return URL là đủ cho R8**, không bắt buộc gọi API QueryDR, cũng không cần IPN/webhook.
   - Máy chấm thử 3 việc:
     - Kết quả bị sửa số tiền, sửa hoặc bỏ chữ ký phải bị từ chối. **Số tiền so với số server tự tính từ booking, không lấy từ URL.**
     - Cùng một kết quả gửi hai lần chỉ áp dụng một lần: lần hai trả thành công hoặc 409, không 500, không đổi trạng thái.
     - Thanh toán bị huỷ hoặc thất bại không thay đổi gì.
   - Return URL đặt về `http://localhost:4173` trong `.env.example`. `marking.env` nộp cạnh file zip, không để trong git.
   - Ghi link bình luận này vào `BACKEND.md` mục 8 hoặc 9.
