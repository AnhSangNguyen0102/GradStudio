# BACKEND.md — GradStudio (PA#4)

## 1. Team

| Full name         | Student ID | PA#4 responsibilities                                                                  |
| ----------------- | ---------- | -------------------------------------------------------------------------------------- |
| Lê Hoàng Hiếu     | 24120048   | Payments, reminders, jobs, photos (`06`–`09`), R4–R6, R8–R9, S5 uploads, `marking.env` |
| Lê Nguyễn Gia Huy | 24120061   | Server foundation, DB schema & seed, auth/JWT, `01`/`02`/`10`, S1–S3, front end 401    |
| Nguyễn Anh Sang   | 24120131   | Chat, schedule clash, bookings (`03`–`05`), R1–R3, R7, story seed, final packaging     |

## 2. How to run it

- **Database:** PostgreSQL 17 (`postgres:17`), reached only through `DATABASE_URL` (no cloud database, no database file in the repository).
- **Runtime:** Node.js 22 (`node:22-slim`). Every dependency installs cleanly with `npm ci --ignore-scripts`.

Run inside `server/`:

```sh
cd server
npm ci --ignore-scripts
cp .env.example .env
# Edit server/.env to set DATABASE_URL and a long random JWT_SECRET
npm run seed
npm start
```

Run the automated test suite offline against the empty database in `DATABASE_URL`:

```sh
cd server
npm test
```

Serve the rebuilt PA#3 front end against the real server (`http://localhost:4173`, proxying `/api` to `http://localhost:3001`):

```sh
cd client
npx vite preview
```

### Environment variables (`server/.env.example`)

- `PORT` — TCP port the Express server listens on across all interfaces (default `3001`).
- `DATABASE_URL` — PostgreSQL 17 connection string (`postgres://user:password@host:5432/dbname`).
- `JWT_SECRET` — Secret used to sign and verify HS256 JWTs; the server refuses to start if unset or empty (S2).
- `CORS_ORIGIN` — Comma-separated allowed origins (e.g. `http://localhost:4173`); leave empty to send no `Access-Control-Allow-Origin` header (S3).
- `APP_NOW` — Reference "today" timestamp for the brief's October 2026 example story (`2026-10-23T14:00`).
- `UPLOAD_DIR` — Directory outside `server/src/` where uploaded preview photo binaries are stored (default `./uploads`; S5).
- `SMTP_HOST` — SMTP server hostname used to send booking reminder e-mails (R9; e.g. Mailpit host).
- `SMTP_PORT` — SMTP server port (default `1025`).
- `SMTP_USER` — Optional SMTP username (empty for local Mailpit).
- `SMTP_PASS` — Optional SMTP password (empty for local Mailpit).
- `MAIL_FROM` — Sender e-mail address for booking reminders (`no-reply@gradstudio.test`).
- `VNP_TMN_CODE` — VNPay sandbox terminal/merchant code (R8; supplied via `marking.env`, placeholder only in `.env.example`).
- `VNP_HASH_SECRET` — VNPay sandbox HMAC-SHA512 secret used to sign requests and verify Return URL signatures (R8; supplied via `marking.env`).
- `VNP_URL` — VNPay sandbox payment gateway URL (`https://sandbox.vnpayment.vn/paymentv2/vpcpay.html`).
- `VNP_RETURN_URL` — Browser return URL after VNPay payment (`http://localhost:4173/thanh-toan/ket-qua`).

## 3. Demo accounts

Seeded by `npm run seed` (idempotent: running on an empty or already-seeded database produces the exact same state). Passwords are stored as `bcryptjs` hashes in `users.password_hash`; plaintext passwords are never stored in the database.

| Name in examples | Role         | Display name     | Email                        | Password          | User ID        |
| ---------------- | ------------ | ---------------- | ---------------------------- | ----------------- | -------------- |
| `linh`           | `customer`   | Nguyễn Thùy Linh | `linh@gradstudio.test`       | `linh-demo`       | `u-linh`       |
| `customer2`      | `customer`   | Trần Bảo Minh    | `customer2@gradstudio.test`  | `customer2-demo`  | `u-customer2`  |
| `thao`           | `admin`      | Thảo             | `thao@gradstudio.test`       | `thao-demo`       | `u-thao`       |
| `mai`            | `staff`      | Mai              | `mai@gradstudio.test`        | `mai-demo`        | `u-mai`        |
| `tuan`           | `staff`      | Tuấn             | `tuan@gradstudio.test`       | `tuan-demo`       | `u-tuan`       |
| `staff3`         | `staff`      | Hùng             | `staff3@gradstudio.test`     | `staff3-demo`     | `u-staff3`     |
| `superadmin`     | `superadmin` | Superadmin       | `superadmin@gradstudio.test` | `superadmin-demo` | `u-superadmin` |

## 4. Data model

> **TODO (Sang):** Document the PostgreSQL tables, main fields, and foreign-key relationships from `server/src/db/schema.sql`.

## 5. Rules and checks

> **TODO (Sang):** Fill in rows and checks for R1, R2, R3 (booking creation), R7, and S4 (`03-chat`/`05-bookings`). Huy's checks (S1–S3, S4 Superadmin) and Hiếu's checks (R4–R6, R8, R9, S4 `06`–`09`, S5) are filled below.

| Rule / Flaw                                          | Enforced in                                                                                                                                                                                                                                                                  | Proved by test                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1 — Clash check by person and room                  | `server/src/lib/schedule.js` _(+ TODO Sang)_                                                                                                                                                                                                                                 | _(TODO — Sang)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| R2 — Booking only after customer agrees              | _(TODO — Sang)_                                                                                                                                                                                                                                                              | _(TODO — Sang)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| R3 — Server decides the money                        | `server/src/routes/payments.routes.js`, `server/src/data/payments.repo.js` _(+ TODO Sang for bookings/proposals)_                                                                                                                                                            | `R3 & S4 & S1: creates signed VNPay session ignoring client amount/price, enforces ownership, and validates filters` _(+ TODO Sang)_                                                                                                                                                                                                                                                                                                                                               |
| R4 — Deposit holds the slot                          | `server/src/data/payments.repo.js`, `server/src/lib/schedule.js`, `server/src/routes/payments.routes.js`                                                                                                                                                                     | `R4 confirmed deposit when slots are free transitions booking to BOOKED + DEPOSIT_PAID and creates busy_blocks, jobs, and reminder`, `R4 confirmed deposit when a staff or room slot was taken in the meantime returns 409 SLOT_CONFLICT and keeps booking PENDING_DEPOSIT`                                                                                                                                                                                                        |
| R5 — Photo choice                                    | `server/src/routes/photos.routes.js`, `server/src/data/photos.repo.js`                                                                                                                                                                                                       | `R5 photo selection enforces owner-only, booking membership, uniqueness, and package editedPhotos limit`                                                                                                                                                                                                                                                                                                                                                                           |
| R6 — Steps in order                                  | `server/src/routes/payments.routes.js`, `server/src/data/payments.repo.js`, `server/src/routes/photos.routes.js`                                                                                                                                                             | `R6 remainder 70% is refused until SHOOT job is DONE and >=1 photo is selected, then marks booking FULLY_PAID`, `R6 /receive refuses unpaid remainder or missing finalFileUrl, completes when both present, and refuses repeat`                                                                                                                                                                                                                                                    |
| R7 — Changes and cancellations                       | _(TODO — Sang)_                                                                                                                                                                                                                                                              | _(TODO — Sang)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| R8 — Real payment gateway                            | `server/src/lib/vnpay.js`, `server/src/routes/payments.routes.js`, `server/src/data/payments.repo.js`                                                                                                                                                                        | `R3 & S4 & S1: creates signed VNPay session ignoring client amount/price, enforces ownership, and validates filters`, `R8 refuses tampered signature and altered amount (400), leaves booking unchanged on cancelled payment, and handles duplicate callback idempotently`                                                                                                                                                                                                          |
| R9 — Reminder e-mails                                | `server/src/scripts/send-reminders.js`, `server/src/lib/mailer.js`, `server/src/data/reminders.repo.js`, `server/src/routes/reminders.routes.js`                                                                                                                             | `R9 sends due reminder e-mails via SMTP using APP_NOW, prevents duplicates on re-run, and skips CANCELLED bookings`                                                                                                                                                                                                                                                                                                                                                                |
| S1 — Parameterised queries & allow-lists             | `server/src/data/{users,catalog,admin,jobs,photos,reminders,payments}.repo.js`, `server/src/routes/{catalog,admin,jobs,reminders,payments}.routes.js`                                                                                                                        | `S1 sign-in rejects SQL injection strings ...`, `S1 catalog ?serviceId= filters ...`, `S1 GET /api/admin/accounts?role= ...`, `S1 GET /api/jobs filters reject SQL injection strings ...`, `S1 GET /api/reminders?bookingId= rejects SQL injection strings ...`, `R3 & S4 & S1: creates signed VNPay session ...`                                                                                                                                                                    |
| S2 — No secret in code or git; `JWT_SECRET` required | `server/src/config.js`, `server/src/index.js`, `server/.env.example`                                                                                                                                                                                                         | `S2 server refuses to start without JWT_SECRET and starts when JWT_SECRET is set`                                                                                                                                                                                                                                                                                                                                                                                                  |
| S3 — CORS restricted to `CORS_ORIGIN`                | `server/src/middleware/cors.js`, `server/src/config.js`, `server/src/app.js`                                                                                                                                                                                                 | `S3 rejects attacker origin and allows only the origin listed in CORS_ORIGIN`, `S3 sends no Access-Control-Allow-Origin header when CORS_ORIGIN is empty`                                                                                                                                                                                                                                                                                                                         |
| S4 — Role & ownership checks                         | `server/src/middleware/auth.js`, `server/src/routes/{admin,jobs,photos,reminders,payments}.routes.js` _(+ TODO Sang)_                                                                                                                                                        | `S4 thao and linh cannot manage admin accounts or change settings (403) while superadmin can`, `S4 staff3 cannot read or update GS-1024 job while assigned staff and admin can`, `S4 ownership: anonymous (401), customer2 (403), and unassigned staff3 (403) are blocked from gallery, file, and upload`, `S4 enforces customer ownership, admin read-all, staff/superadmin 403, and owner-only mark-as-read`, `R3 & S4 & S1: creates signed VNPay session ...` _(+ TODO Sang)_ |
| S5 — Safe uploads                                    | `server/src/lib/uploads.js`, `server/src/routes/photos.routes.js`                                                                                                                                                                                                            | `S5 rejects >5 MB and spoofed HTML/PDF without storing, accepts JPEG/PNG/WebP and sanitizes ../../index.js`                                                                                                                                                                                                                                                                                                                                                                        |

### S1 check

```http
POST /api/auth/login
Content-Type: application/json

{"email": "' OR '1'='1", "password": "' OR '1'='1"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Thông tin đăng nhập chưa hợp lệ", "fields": {"email": "Email không đúng định dạng"}}}
```

```http
GET /api/packages?serviceId='; DROP TABLE packages; --
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Tham số truy vấn không hợp lệ", "fields": {"serviceId": "Mã dịch vụ chỉ được chứa chữ thường, số và dấu gạch ngang"}}}
```

### S2 check

```sh
# Search git history across all branches for committed .env files or real secrets
git log --all --full-history -- "**/.env" "marking.env"

# Start server without JWT_SECRET (exits non-zero with a message naming JWT_SECRET)
cd server && env -u JWT_SECRET node src/index.js
```

### S3 check

```http
GET /api/services
Origin: http://attacker.example
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

# Response has NO Access-Control-Allow-Origin header (neither * nor http://attacker.example).
```

### S4 check (Superadmin endpoints)

```http
POST /api/admin/accounts
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"name": "Lan", "email": "lan.admin@gradstudio.test", "role": "admin", "password": "lan-admin-demo"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền thực hiện thao tác này"}}
```

```http
PUT /api/settings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "openingHours": [
    {"weekday": 1, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 2, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 3, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 4, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 5, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 6, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 7, "isClosed": false, "open": "09:00", "close": "17:00"}
  ],
  "reminderHoursBefore": 12
}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền thực hiện thao tác này"}}
```

### S4 check (Jobs & protected preview photos)

```http
PATCH /api/jobs/job-1023-shoot
Authorization: Bearer {{token:staff3}}
Content-Type: application/json

{"status": "DONE"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không được phân công công việc này"}}
```

```http
GET /api/bookings/GS-1023/photos/ph-1023-1/file
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền xem ảnh của booking này"}}
```

### S5 check (Spoofed HTML-as-JPEG and >5 MB uploads refused without storing)

```sh
# 1. HTML renamed photo.jpg sent as image/jpeg -> 400 VALIDATION_ERROR, not written to UPLOAD_DIR
printf '<html><script>alert(1)</script></html>' > /tmp/photo.jpg
curl -i -X POST http://localhost:3001/api/bookings/GS-1023/photos \
  -H "Authorization: Bearer $TUAN_TOKEN" \
  -F "file=@/tmp/photo.jpg;type=image/jpeg"

# 2. 5 MB + 1 byte file -> 400 VALIDATION_ERROR, not written to UPLOAD_DIR
node -e "const fs=require('fs'),b=Buffer.alloc(5242881);Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]).copy(b);fs.writeFileSync('/tmp/over5mb.png',b);"
curl -i -X POST http://localhost:3001/api/bookings/GS-1023/photos \
  -H "Authorization: Bearer $TUAN_TOKEN" \
  -F "file=@/tmp/over5mb.png;type=image/png"
```

### R4 / R6 / R8 check (Tampered VNPay Return URL & premature /receive refused)

```http
POST /api/payments/vnpay-return
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "params": {
    "vnp_TmnCode": "DEMO",
    "vnp_TxnRef": "pay-1023-deposit-1",
    "vnp_Amount": "100000",
    "vnp_ResponseCode": "00",
    "vnp_TransactionStatus": "00",
    "vnp_SecureHash": "0000000000000000000000000000000000000000000000000000000000000000"
  }
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "INVALID_SIGNATURE", "message": "Chữ ký hoặc số tiền thanh toán từ VNPay không hợp lệ"}}
```

### R9 check (SMTP reminder dispatch, idempotency, skipping CANCELLED bookings)

```sh
# With Mailpit (or SMTP_HOST/SMTP_PORT in server/.env) running and APP_NOW=2026-10-23T14:00:
cd server && npm run reminders
# Re-running immediately sends 0 duplicate e-mails:
cd server && npm run reminders
```

## 6. Uploads

- **Accepted formats & magic-byte verification (S5):** `server/src/lib/uploads.js` inspects the leading magic bytes of every uploaded buffer rather than trusting the client filename or `Content-Type` header:
  - JPEG (`FF D8 FF`) → served as `image/jpeg` (`.jpg`)
  - PNG (`89 50 4E 47 0D 0A 1A 0A`) → served as `image/png` (`.png`)
  - WebP (`RIFF....WEBP`) → served as `image/webp` (`.webp`)
- **Size limit & zero-residue refusal:** `multer.memoryStorage()` enforces a strict **5 MB** (`5,242,880` bytes) cap (`limits.fileSize`). Oversized files (even 1 byte over) and files failing magic-byte checks are rejected with `400 VALIDATION_ERROR` before anything is written to disk. If the database insert fails after writing, the stored file is deleted immediately.
- **Storage layout (`UPLOAD_DIR`):** Validated images are saved inside `UPLOAD_DIR` (configured via `.env`, default `server/uploads/` — outside `server/src/` and gitignored via `server/.gitignore`) using a server-generated random UUID filename (`<uuid>.<ext>`). Client filenames such as `../../index.js` are stripped for display metadata only and are never used as disk paths.
- **Authenticated delivery (S4 & S5):** `UPLOAD_DIR` is never mounted as a static directory. Preview images are served exclusively through `GET /api/bookings/:bookingId/photos/:photoId/file`, which requires a valid JWT (`401` if anonymous) and authorizes only the booking's owner customer, a staff member assigned to that booking, or `admin` (`403` for `customer2`, `staff3`, or other roles). Responses always include `Content-Type: image/...`, `X-Content-Type-Options: nosniff`, and `Cache-Control: private, no-store`. In the front end (`BookingGalleryPage.jsx`), `ProtectedPhotoImg` fetches `/api/.../file` via `apiFetchBlob` with `Authorization: Bearer <token>` and renders an object URL cleaned up on unmount.

## 7. Sign-in

- **Where the front end keeps the token:** In `window.localStorage` under the key `gradstudio_auth` (`{ token, user }`), managed centrally in `client/src/context/AuthContext.jsx` and attached to every relative `/api/...` request as `Authorization: Bearer <token>` by `client/src/api/client.js`.
- **Why this choice:**
  - The API contract (`docs/api/README.md`) specifies bearer-token authentication (`Authorization: Bearer <token>`) rather than cookie sessions.
  - Keeping the token in `localStorage` lets a signed-in session survive page reloads and direct URL opens across G1–G11 (e.g. opening `/lich-chup-cua-toi/GS-1024` or `/superadmin/settings` directly, or returning from the external payment gateway sandbox).
  - Trade-off acknowledged: `localStorage` is readable by same-origin scripts (unlike an `httpOnly` cookie), so the client avoids `dangerouslySetInnerHTML`, keeps JWT expiry ≤ 24 hours, and clears `gradstudio_auth` immediately on sign-out (`POST /api/auth/logout`) or any `401` response (redirecting to `/login` with a Vietnamese explanation banner).

## 8. Payments and reminders

### Payment gateway — VNPay sandbox (R3, R4, R6, R8)

- **Gateway host:** `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html` (`VNP_URL` in `server/.env`).
- **Return URL:** `http://localhost:4173/thanh-toan/ket-qua` (`VNP_RETURN_URL`), handled by `client/src/pages/customer/PaymentReturnPage.jsx`.
- **Sandbox credentials:** `VNP_TMN_CODE` and `VNP_HASH_SECRET` are supplied in `marking.env` (outside git); `server/.env.example` contains placeholders only.
- **VNPay sandbox test card (NCB):**
  - Bank: `NCB`
  - Card number: `9704198526191432198`
  - Cardholder: `NGUYEN VAN A`
  - Issue date: `07/15`
  - OTP: `123456`
- **Server-side verification & state transitions:**
  1. `POST /api/payments` computes the payable amount from PostgreSQL (`bookings.deposit_amount` for `deposit`, `bookings.remaining_amount` for `remainder`) and ignores any client-supplied `amount`/`price` (**R3**). For `remainder`, it also requires the booking's `SHOOT` job to be `DONE` and at least one preview photo selected (**R6**). It signs a VNPay v2.1.0 request with HMAC-SHA512 (`server/src/lib/vnpay.js`) and returns `gatewayUrl`.
  2. After the customer pays or cancels on VNPay sandbox, the browser returns to `/thanh-toan/ket-qua?vnp_...`, which posts all `vnp_*` parameters to `POST /api/payments/vnpay-return`.
  3. The server checks ownership (**S4**), verifies `vnp_TmnCode` and `vnp_SecureHash` in constant time (`crypto.timingSafeEqual`), and verifies `Number(vnp_Amount) === expectedBookingAmount * 100` (**R3**, **R8**). Missing fields return `400 VALIDATION_ERROR`; tampered signatures or altered amounts return `400 INVALID_SIGNATURE` without modifying any record.
  4. Cancelled/failed transactions (`vnp_ResponseCode !== "00"`, e.g. `24`) mark the payment `cancelled`/`failed` and leave the booking, `busy_blocks`, `jobs`, and `reminders` untouched.
  5. Confirmed deposits run inside a PostgreSQL transaction (`FOR UPDATE`) that re-checks `busy_blocks` for staff and room clashes via `server/src/lib/schedule.js` (**R4**). If free, the booking becomes `BOOKED` + `DEPOSIT_PAID` and inserts `busy_blocks` (`kind = 'BOOKED'`), staff `jobs`, and a scheduled `reminders` row. If another booking took a slot in the meantime, the booking remains `PENDING_DEPOSIT` / `UNPAID`, the payment is marked `failed`, and the API returns `409 SLOT_CONFLICT`.
  6. **Idempotency (R8):** Submitting the same confirmed Return URL parameters more than once returns `200 OK` with the existing succeeded payment and inserts zero duplicate `busy_blocks`, `jobs`, or `reminders`.

### Booking reminder e-mails — SMTP (R9)

- **Transport & configuration:** `server/src/lib/mailer.js` uses `nodemailer` configured solely from `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `MAIL_FROM` in `server/src/config.js` (leaving `SMTP_USER`/`SMTP_PASS` empty works directly against a local Mailpit container; setting them authenticates against hosted SMTP).
- **Dispatch command:** Run `cd server && npm run reminders` (`node src/scripts/send-reminders.js`), using `APP_NOW` (e.g. `2026-10-23T14:00`) as the reference current time.
- **Rules enforced:** `findDueRemindersForDispatch` joins `reminders` with `bookings` and `users`, selects only rows where `scheduled_at <= APP_NOW`, `sent_at IS NULL`, `email_status <> 'Đã gửi'`, and `bookings.status <> 'CANCELLED'`. Each e-mail names the booking ID, shoot date/time, and studio room/location. After sending, the row is updated to `email_status = 'Đã gửi'` and `sent_at = APP_NOW`, so re-running sends no duplicates and `GET /api/reminders` reflects the same reminder and status.

## 9. Product owner decisions

| Decision                                          | Source                                                                                                   | What it decided                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| R8 payment confirmation via Return URL signature  | Google Classroom — PA#4 assignment comment _(TODO: paste exact Classroom comment URL before submission)_ | Verifying the gateway's signature on the Return URL (and comparing the paid amount against the server-computed booking amount) is sufficient for R8; calling QueryDR or setting up IPN/webhook is not required. Return URL uses `http://localhost:4173/...` in `.env.example`, and sandbox credentials are submitted in `marking.env` outside the zip. |
| Cancelled booking status (`CANCELLED` / "Đã hủy") | `docs/DECISIONS.md`                                                                                      | Used for G10 cancellations and R7 freeing of staff and room slots.                                                                                                                                                                                                                                                                                     |

## 10. Not done

_(Status on `feat/pa4-hieu-backend` — update once Sang merges `03`–`05` and the team runs the final combined browser walk.)_

- `03-chat`, `04-schedule`, `05-bookings`, rules R1, R2, R3 (booking/proposal pricing), R7, and story seed `GS-1021`/`GS-1023` (in progress — Sang).
- Final G1–G11 end-to-end browser walk and `docs/api/` contract run after all branches are merged into `dev`/`main`.
- Paste exact Google Classroom comment URL into Section 9 and assemble external `marking.env` outside the repository before submission.
