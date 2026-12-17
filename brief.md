# brief.md – PA#4 prompts

The PA#3 prompts are in the history (last version at commit b308b16). Every prompt below was given to an assistant that also reads `CLAUDE.md` (the project rules: server stack, tests first, the NEVER list, how done is checked).

## Prompt U6 — 2026-12-16 09:26

(PA4-phan-cong.md attached: the team's PA#4 task split.)

doc file pa4-rubric, cho biet toi can lam gi(HUY)

Follow-up: Khung sv thi vcit test truoc dung ko

Follow-up: ok, nho them vao brief, log va claud.md

Follow-up: tao nhanh moi,nho them vao brief, log va claud.md

## Prompt U7 — 2026-12-16 09:44

S2 (thiếu JWT_SECRET):
Viết test kiểm tra khi chạy server không có JWT_SECRET thì process phải thoát với mã lỗi kèm thông báo (kèm case có JWT_SECRET thì khởi động được).
Chạy npm test thấy đỏ → commit test.
Code kiểm tra JWT_SECRET trong server/src/config.js + thêm vào server/.env.example → chạy xanh → commit code.
S3 (CORS từ CORS_ORIGIN):
Viết test kiểm tra Origin: http://attacker.example không bị echo và không có *, đồng thời origin trong CORS_ORIGIN được phép → chạy đỏ → commit → code → commit.

## Prompt U8 — 2026-12-16 09:48

Cài bcryptjs + jsonwebtoken

## Prompt U9 — 2026-12-16 10:34

bắt đầu làm schema + npm run seed

## Prompt U10 — 2026-12-16 10:42

Làm 01-auth (JWT + S1): cập nhật docs/api/01-auth.md (thêm customer2, staff3 và JWT thay cho token-<userId>, ghi ## Changes, commit trước) → viết test đỏ cho 01-auth + S1 (' OR '1'='1, ; DROP TABLE users; --) + JWT (alg: none, hết hạn, sai secret, sửa payload, sai pass vs email không tồn tại trả cùng câu trả lời)

## Prompt U11 — 2026-12-16 10:59

làm 10-admin (S4 + phân quyền)

## Prompt U12 — 2026-12-17 08:55

viet 02-catalog (GET /api/services, /api/packages, /api/packages/:id, /api/extras, /api/samples, /api/reviews + S1 cho ?serviceId=),

## Prompt U13 — 2026-12-17 09:08

làm tiếp phần Front end (401 + hiện lỗi server)

## Prompt U14 — 2026-12-17 09:12

tạo luôn BACKEND.md

## Prompt H11 — 2026-12-17 14:36

Trên nền khung server Huy vừa merge vào `dev`, tách nhánh `feat/pa4-hieu-backend` và khai báo đầy đủ các biến môi trường cho phần của tôi (S5 uploads, R9 SMTP reminders, R8 VNPay sandbox với `VNP_RETURN_URL=http://localhost:4173/thanh-toan/ket-qua`) vào `server/.env.example`, nối getter đọc tập trung trong `server/src/config.js` (không fallback secret), ignore `server/uploads/`, và cập nhật danh sách biến trong `BACKEND.md` mục 2.
