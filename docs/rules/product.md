# Product rules: flow, example story, content

Mandatory, like `CLAUDE.md`, which links here. Moved out of it in PA#5 to keep that file short.

## Main flow (G1–G11) & business rules

The names, package, times, and prices follow the brief's example story:

- G1 (Visitor): Studio home and catalogue: services, packages, prices, extras, sample photos, reviews (no sign-in).
- G2 (Everyone): Sign in with demo account, role-based landing, sign out.
- G3 (Customer): Ask in chat or send booking request (shoot type, preferred date/time, extras).
- G4 (Admin): Conversation list with statuses (Chưa trả lời, Đang tư vấn, Đã chốt lịch, Hoàn thành); open and reply.
- G5 (Admin): Clash check for time, people, room: clear text explanation of clash and alternative free time; propose in chat.
- G6 (Customer & Admin): Customer agrees or declines proposed time in chat. Until customer agrees, "Tạo booking" button is disabled with visible reason. Admin creates booking linked to conversation with status **Chờ cọc 30%**.
- G7 (Customer): "Lịch chụp của tôi": booking details (agreed times, package, price 1.800.000đ, deposit 540.000đ, remainder 1.260.000đ). Pay deposit through test gateway route: success → **Đã đặt lịch**; failure → stays **Chờ cọc 30%** with error message. Customer reminders listed with email status.
- G8 (Staff): Assigned work (when, where, what); update job status; upload preview photos.
- G9 (Customer): Booking gallery: select photos (up to package limit of 30); pay remaining 70%; press "Nhận ảnh" once final file link is provided → **Hoàn thành**.
- G10 (Admin): Bookings with payment status; change or cancel booking with clash check; add final file link.
- G11 (Superadmin): Admin accounts (list, create); system settings (opening hours, reminder timing).

Business rules:

- Clash check: two time ranges overlap when `a.start < b.end && b.start < a.end`.
- Payments go through a real gateway sandbox (VNPay); the server confirms a payment by checking the signature on the Return URL and compares the amount with the one it computes from the booking (R3, R8). Return URL: `http://localhost:4173/...`.
- Signed-in user and token live in one React context, read via hook; protected routes redirect to sign-in and back; unauthorized roles are turned away.

## Content and data

- All displayed text is in Vietnamese with full diacritics. Docs, code, identifiers and comments are in English.
- Status names, exactly:
  - Conversations: Chưa trả lời / Đang tư vấn / Đã chốt lịch / Hoàn thành. Never "Đã xác nhận".
  - Bookings: Chờ cọc 30% / Đã đặt lịch / Hoàn thành (+ cancelled status decided in `docs/DECISIONS.md`).
- Example story: Linh (Nguyễn Thùy Linh), Admin Thảo, make-up 13:00–14:00 with Mai, shoot 14:00–16:00 with Tuấn in Phòng B, Mai busy 08:00–12:00, Gói Tốt nghiệp Premium (2 giờ, 30 ảnh chỉnh), 1.800.000đ / 540.000đ / 1.260.000đ, GS-1024. Keep the long sample name "Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)".
- No photos of real people anywhere (illustrations or initials only).
- Do not build anything from the brief's "Not building" list.
