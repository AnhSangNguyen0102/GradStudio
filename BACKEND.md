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

> **TODO (Sang & Hiếu):** Fill in rows for R1–R9, S4 (bookings/chat/jobs/photos), and S5 as each rule is implemented. Huy's checks (S1, S2, S3, and S4 for Superadmin endpoints) are filled below.

| Rule / Flaw                                          | Enforced in                                                                                                                                                                     | Proved by test                                                                                                                                                                                                                                                                                                              |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1 — Clash check by person and room                  | _(TODO — Sang)_                                                                                                                                                                 | _(TODO — Sang)_                                                                                                                                                                                                                                                                                                             |
| R2 — Booking only after customer agrees              | _(TODO — Sang)_                                                                                                                                                                 | _(TODO — Sang)_                                                                                                                                                                                                                                                                                                             |
| R3 — Server decides the money                        | _(TODO — Sang)_                                                                                                                                                                 | _(TODO — Sang)_                                                                                                                                                                                                                                                                                                             |
| R4 — Deposit holds the slot                          | _(TODO — Hiếu)_                                                                                                                                                                 | _(TODO — Hiếu)_                                                                                                                                                                                                                                                                                                             |
| R5 — Photo choice                                    | _(TODO — Hiếu)_                                                                                                                                                                 | _(TODO — Hiếu)_                                                                                                                                                                                                                                                                                                             |
| R6 — Steps in order                                  | _(TODO — Hiếu)_                                                                                                                                                                 | _(TODO — Hiếu)_                                                                                                                                                                                                                                                                                                             |
| R7 — Changes and cancellations                       | _(TODO — Sang)_                                                                                                                                                                 | _(TODO — Sang)_                                                                                                                                                                                                                                                                                                             |
| R8 — Real payment gateway                            | _(TODO — Hiếu)_                                                                                                                                                                 | _(TODO — Hiếu)_                                                                                                                                                                                                                                                                                                             |
| R9 — Reminder e-mails                                | _(TODO — Hiếu)_                                                                                                                                                                 | _(TODO — Hiếu)_                                                                                                                                                                                                                                                                                                             |
| S1 — Parameterised queries & allow-lists             | `server/src/data/users.repo.js`, `server/src/data/catalog.repo.js`, `server/src/data/admin.repo.js`, `server/src/routes/catalog.routes.js`, `server/src/routes/admin.routes.js` | `S1 sign-in rejects SQL injection strings (' OR '1'='1, '; DROP TABLE users; --) without 500`, `S1 catalog ?serviceId= filters reject SQL injection strings (' OR '1'='1, '; DROP TABLE packages; --) without 500`, `S1 GET /api/admin/accounts?role= rejects SQL injection strings (' OR '1'='1, '; DROP TABLE users; --)` |
| S2 — No secret in code or git; `JWT_SECRET` required | `server/src/config.js`, `server/src/index.js`, `server/.env.example`                                                                                                            | `S2 server refuses to start without JWT_SECRET and starts when JWT_SECRET is set`                                                                                                                                                                                                                                           |
| S3 — CORS restricted to `CORS_ORIGIN`                | `server/src/middleware/cors.js`, `server/src/config.js`, `server/src/app.js`                                                                                                    | `S3 rejects attacker origin and allows only the origin listed in CORS_ORIGIN`, `S3 sends no Access-Control-Allow-Origin header when CORS_ORIGIN is empty`                                                                                                                                                                   |
| S4 — Role & ownership checks                         | `server/src/middleware/auth.js`, `server/src/routes/admin.routes.js` _(+ TODO Sang & Hiếu)_                                                                                     | `S4 thao and linh cannot manage admin accounts or change settings (403) while superadmin can` _(+ TODO Sang & Hiếu)_                                                                                                                                                                                                        |
| S5 — Safe uploads                                    | _(TODO — Hiếu)_                                                                                                                                                                 | _(TODO — Hiếu)_                                                                                                                                                                                                                                                                                                             |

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

## 6. Uploads

> **TODO (Hiếu):** Document accepted MIME types/magic bytes, max file size, `UPLOAD_DIR` storage layout (outside `server/src/`), and who is allowed to open each preview photo.

## 7. Sign-in

- **Where the front end keeps the token:** In `window.localStorage` under the key `gradstudio_auth` (`{ token, user }`), managed centrally in `client/src/context/AuthContext.jsx` and attached to every relative `/api/...` request as `Authorization: Bearer <token>` by `client/src/api/client.js`.
- **Why this choice:**
  - The API contract (`docs/api/README.md`) specifies bearer-token authentication (`Authorization: Bearer <token>`) rather than cookie sessions.
  - Keeping the token in `localStorage` lets a signed-in session survive page reloads and direct URL opens across G1–G11 (e.g. opening `/lich-chup-cua-toi/GS-1024` or `/superadmin/settings` directly, or returning from the external payment gateway sandbox).
  - Trade-off acknowledged: `localStorage` is readable by same-origin scripts (unlike an `httpOnly` cookie), so the client avoids `dangerouslySetInnerHTML`, keeps JWT expiry ≤ 24 hours, and clears `gradstudio_auth` immediately on sign-out (`POST /api/auth/logout`) or any `401` response (redirecting to `/login` with a Vietnamese explanation banner).

## 8. Payments and reminders

> **TODO (Hiếu):** Document the VNPay sandbox host, test card/account, Return URL signature verification + server-computed amount check (R3/R8), idempotency on repeated results, and how reminders are sent via SMTP (`npm run reminders` or scheduler interval).

## 9. Product owner decisions

| Decision                                          | Source                                                                                                   | What it decided                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| R8 payment confirmation via Return URL signature  | Google Classroom — PA#4 assignment comment _(TODO: paste exact Classroom comment URL before submission)_ | Verifying the gateway's signature on the Return URL (and comparing the paid amount against the server-computed booking amount) is sufficient for R8; calling QueryDR or setting up IPN/webhook is not required. Return URL uses `http://localhost:4173/...` in `.env.example`, and sandbox credentials are submitted in `marking.env` outside the zip. |
| Cancelled booking status (`CANCELLED` / "Đã hủy") | `docs/DECISIONS.md`                                                                                      | Used for G10 cancellations and R7 freeing of staff and room slots.                                                                                                                                                                                                                                                                                     |

## 10. Not done

_(Status as of Huy's foundation branch `feat/server-scaffold` — update before final submission once Sang and Hiếu merge their branches.)_

- `03-chat`, `04-schedule`, `05-bookings` and rules R1, R2, R3, R7 (in progress — Sang).
- `06-payments`, `07-reminders`, `08-jobs`, `09-photos` and rules R4, R5, R6, R8, R9, S5 (in progress — Hiếu).
- Final G1–G11 end-to-end browser walk and `client/dist/` rebuild after all routes are merged.
