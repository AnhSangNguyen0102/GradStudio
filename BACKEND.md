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
- `APP_NOW` — Reference time for the brief's October 2026 story. A value such as `2026-10-23T14:00` uses Vietnam time (UTC+07:00), even on a UTC server. An explicit offset or `Z` takes precedence. It is also the “today” before which a customer's `preferredDate` is refused; when it is empty, the real date is used.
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

The schema is `server/src/db/schema.sql`, applied by `npm run seed`. Ids are text (`u-linh`, `GS-1024`), money is whole VND, days and times of a shoot are studio time (`YYYY-MM-DD`, `HH:MM`).

| Table           | Main fields                                                                                                                                                                                         | Links                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `users`         | `name`, `email` (unique), `password_hash`, `role`, `specialty`, `is_active`                                                                                                                         | —                                                                           |
| `rooms`         | `name`                                                                                                                                                                                              | —                                                                           |
| `services`      | `name`, `from_price`, `price_unit`                                                                                                                                                                  | —                                                                           |
| `packages`      | `name`, `duration_minutes`, `edited_photos` (R5 limit), `price` (R3), `includes`                                                                                                                    | `service_id` → `services`                                                   |
| `extras`        | `name`, `price`                                                                                                                                                                                     | listed by id in `extra_ids` of the tables below                             |
| `samples`       | `url`, `alt`, `credit`                                                                                                                                                                              | `service_id` → `services`                                                   |
| `reviews`       | `author_name`, `rating`, `text`, `date`                                                                                                                                                             | `service_id` → `services`                                                   |
| `settings`      | one row: `opening_hours`, `reminder_hours_before` (R4)                                                                                                                                              | —                                                                           |
| `conversations` | `shoot_type`, `preferred_date`, `preferred_time`, `extra_ids`, `status`, `booking_id`                                                                                                               | `customer_id` → `users`, `service_id` → `services`                          |
| `proposals`     | `date`, `segments` (type, start, end, staff, room), `total_price`, `deposit_amount`, `remaining_amount`, `status`                                                                                   | `conversation_id` → `conversations`, `package_id` → `packages`              |
| `messages`      | `type` (text, proposal, answer), `content`, `created_at`                                                                                                                                            | `conversation_id`, `sender_id` → `users`, `proposal_id`                     |
| `bookings`      | `date`, `segments`, `total_price`, `deposit_amount`, `remaining_amount`, `status` (R6), `payment_status`, `final_file_url`, `cancel_reason`                                                         | `conversation_id`, `proposal_id`, `customer_id`, `service_id`, `package_id` |
| `busy_blocks`   | `resource_type` (staff or room), `resource_id`, `date`, `start_time`, `end_time`, `kind` (`BUSY`: own appointment, `BOOKED`: a booking in _Đã đặt lịch_). The only table the clash check reads (R1) | `booking_id` → `bookings`                                                   |
| `payments`      | `phase` (deposit, remainder), `amount`, `status`, `gateway_ref`, `failure_reason`                                                                                                                   | `booking_id` → `bookings`                                                   |
| `reminders`     | `title`, `message`, `scheduled_at`, `email_status`, `sent_at` (R9), `read`                                                                                                                          | `booking_id` → `bookings`, `customer_id` → `users`                          |
| `jobs`          | `task_type`, `date`, `start_time`, `end_time`, `location`, `notes`, `status`                                                                                                                        | `booking_id` → `bookings`, `staff_id` → `users`                             |
| `photos`        | `stored_filename` (made up by the server), `mime_type`, `size_bytes`, `caption`, `selected` (R5)                                                                                                    | `booking_id` → `bookings`                                                   |

How they connect: a customer opens a **conversation**; the Admin adds **proposals** to it; an accepted proposal becomes one **booking**; its confirmed deposit adds the **busy_blocks**, **jobs** and **reminder**; the staff add **photos**.

**What the seed contains** besides accounts and catalogue: Mai busy 08:00–12:00 on 2026-10-24; Linh's open question `conv-linh-01`; `GS-1023` (Linh, paid in full, shot, 3 previews, no file link yet); `GS-1022` (class 12A3, deposit paid); `GS-1021` (`customer2`, _Chờ cọc 30%_). `GS-1024` is not seeded: it is the next booking the Admin creates. The class customer `ngoc@gradstudio.test` / `ngoc-demo` is an extra account.

## 5. Rules and checks

Every check below starts on a fresh seed; where it needs another state, its first requests create it. `…` stands for anything. `node scripts/contract-check.mjs BACKEND` (with `DATABASE_URL` set to a database that may be reset) sends them all.

| Rule / Flaw                                          | Enforced in                                                                                                                                       | Proved by test                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1 — Clash check by person and room                  | `server/src/services/clash.js`, `server/src/lib/schedule.js`, `server/src/routes/schedule.routes.js`                                              | `R1 make-up with Mai at 09:00 clashes with her 08:00–12:00 busy block and offers 13:00–14:00 with Mai and 14:00–16:00 with Tuấn in Phòng B`, `R1 make-up 13:00–14:00 with Mai and shoot 14:00–16:00 with Tuấn in Phòng B is free`, `R1 a booking in Đã đặt lịch blocks its photographer and its room`, `R1 a booking in Chờ cọc 30% does not hold its people or room`                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| R2 — Booking only after customer agrees              | `server/src/data/bookings.repo.js`, `server/src/data/chat.repo.js`, `server/src/routes/bookings.routes.js`                                        | `R2 a booking before any proposal is refused with 409 and nothing is created`, `R2 after the customer agrees, the booking is created in Chờ cọc 30% and linked to the conversation`, `R2 only the conversation’s customer can agree: the Admin and another customer are refused and nothing changes`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| R3 — Server decides the money                        | `server/src/data/bookings.repo.js`, `server/src/data/chat.repo.js`, `server/src/routes/payments.routes.js`, `server/src/data/payments.repo.js`    | `R3 a new booking takes 1.800.000 / 540.000 / 1.260.000 from the package, whatever the request sends`, `R3 moving a booking ignores a price or status sent with the request`, `R3 & S4 & S1: creates signed VNPay session ignoring client amount/price, enforces ownership, and validates filters`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| R4 — Deposit holds the slot                          | `server/src/data/payments.repo.js`, `server/src/lib/schedule.js`, `server/src/routes/payments.routes.js`                                          | `R4 confirmed deposit when slots are free transitions booking to BOOKED + DEPOSIT_PAID and creates busy_blocks, jobs, and reminder`, `R4 confirmed deposit when a staff or room slot was taken in the meantime returns 409 SLOT_CONFLICT and keeps booking PENDING_DEPOSIT`, `R4 of five deposits confirmed at once for the same people and room, exactly one holds the slot`                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| R5 — Photo choice                                    | `server/src/routes/photos.routes.js`, `server/src/data/photos.repo.js`                                                                            | `R5 photo selection enforces owner-only, booking membership, uniqueness, and package editedPhotos limit`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| R6 — Steps in order                                  | `server/src/routes/payments.routes.js`, `server/src/data/payments.repo.js`, `server/src/routes/photos.routes.js`                                  | `R6 remainder 70% is refused until SHOOT job is DONE and >=1 photo is selected, then marks booking FULLY_PAID`, `R6 /receive refuses unpaid remainder or missing finalFileUrl, completes when both present, and refuses repeat`, `R6 the Admin adds the final file link to a booking in Đã đặt lịch and its customer sees it`, `R6 receiving the photos completes the booking and its conversation`                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| R7 — Changes and cancellations                       | `server/src/data/bookings.repo.js`, `server/src/lib/booked-records.js`, `server/src/routes/bookings.routes.js`                                    | `R7 moving a booking to a free time frees the old slot and holds the new one`, `R7 a clash with a person is refused with 409 and names Mai and 08:00–12:00; the booking keeps its time`, `R7 a cancelled booking frees its people and its room for somebody else`, `R7 the waiting reminder follows the booking: 24 hours before the new first milestone, naming the new day`                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| R8 — Real payment gateway                            | `server/src/lib/vnpay.js`, `server/src/routes/payments.routes.js`, `server/src/data/payments.repo.js`                                             | `R3 & S4 & S1: creates signed VNPay session ignoring client amount/price, enforces ownership, and validates filters`, `R8 refuses tampered signature and altered amount (400), leaves booking unchanged on cancelled payment, and handles duplicate callback idempotently`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| R9 — Reminder e-mails                                | `server/src/scripts/send-reminders.js`, `server/src/lib/mailer.js`, `server/src/data/reminders.repo.js`, `server/src/routes/reminders.routes.js`  | `R9 sends due reminder e-mails via SMTP using APP_NOW, prevents duplicates on re-run, and skips CANCELLED bookings`, `R9 treats APP_NOW without an offset as Vietnam time on a UTC server`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| S1 — Parameterised queries & allow-lists             | every `server/src/data/*.repo.js` (parameters), `server/src/routes/{catalog,admin,jobs,reminders,payments,chat,bookings}.routes.js` (allow-lists) | `S1 sign-in rejects SQL injection strings ...`, `S1 catalog ?serviceId= filters ...`, `S1 GET /api/admin/accounts?role= ...`, `S1 GET /api/jobs filters reject SQL injection strings ...`, `S1 GET /api/reminders?bookingId= rejects SQL injection strings ...`, `S1 ?status= rejects SQL injection strings and repeated values with 400, and the list still works`, `S1 SQL strings in the reason are kept as plain text, and in the booking id give 404`, `R3 & S4 & S1: creates signed VNPay session ...`                                                                                                                                                                                                                                                                                                                                        |
| S2 — No secret in code or git; `JWT_SECRET` required | `server/src/config.js`, `server/src/index.js`, `server/.env.example`                                                                              | `S2 server refuses to start without JWT_SECRET and starts when JWT_SECRET is set`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| S3 — CORS restricted to `CORS_ORIGIN`                | `server/src/middleware/cors.js`, `server/src/config.js`, `server/src/app.js`                                                                      | `S3 rejects attacker origin and allows only the origin listed in CORS_ORIGIN`, `S3 sends no Access-Control-Allow-Origin header when CORS_ORIGIN is empty`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| S4 — Role & ownership checks                         | `server/src/middleware/auth.js`, `server/src/routes/*.routes.js`                                                                                  | `S4 thao and linh cannot manage admin accounts or change settings (403) while superadmin can`, `S4 staff3 cannot read or update GS-1024 job while assigned staff and admin can`, `S4 ownership: anonymous (401), customer2 (403), and unassigned staff3 (403) are blocked from gallery, file, and upload`, `S4 enforces customer ownership, admin read-all, staff/superadmin 403, and owner-only mark-as-read`, `R3 & S4 & S1: creates signed VNPay session ...`, `S4 a customer lists only their own conversations; staff and Superadmin get 403, no token 401`, `S4 only the owner and the Admin can write: 401 without a token, 403 for others, nothing stored`, `S4 only the Admin moves a booking: ...`, `S4 only the Admin cancels: ...`, `S4 only the Admin adds a link: ...`, `S4 each seeded person sees only their own part of the story` |
| S5 — Safe uploads                                    | `server/src/lib/uploads.js`, `server/src/routes/photos.routes.js`                                                                                 | `S5 rejects >5 MB and spoofed HTML/PDF without storing, accepts JPEG/PNG/WebP and sanitizes ../../index.js`, `S5 rejects malformed multipart (…) without saving a photo`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

### R1 check (clash by person and room)

09:00 with Mai clashes: the answer names Mai, 08:00–12:00 and a free time.

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "09:00",
      "endTime": "10:00",
      "staffId": "u-mai",
      "roomId": null
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "hasClash": true,
  "summary": "Trùng lịch lúc 09:00 ngày 24/10/2026: chuyên viên trang điểm Mai bận 08:00–12:00.",
  "conflicts": [
    {
      "resourceName": "Mai",
      "busyStart": "08:00",
      "busyEnd": "12:00",
      "reason": "Chuyên viên trang điểm Mai bận từ 08:00 đến 12:00.",
      …
    }
  ],
  "suggestions": [
    {
      "label": "Trang điểm 13:00–14:00 (Mai)",
      "date": "2026-10-24",
      …
    },
    …
  ]
}
```

Make-up 13:00–14:00 with Mai and the shoot 14:00–16:00 with Tuấn in Phòng B are free.

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash": false, "summary": "Khung giờ trống, đủ nhân sự và phòng chụp.", "conflicts": [], …}
```

`GS-1022` is in _Đã đặt lịch_: it blocks Phòng A on Oct 27, also for another photographer.

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-27",
  "segments": [
    {
      "type": "SHOOT",
      "startTime": "10:00",
      "endTime": "11:00",
      "staffId": "u-staff3",
      "roomId": "room-a"
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash": true, "summary": "Trùng lịch lúc 10:00 ngày 27/10/2026: Phòng A đã có lịch 08:00–11:00.", …}
```

`GS-1021` is in _Chờ cọc 30%_ on Oct 28 at 09:00: it blocks nobody.

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-28",
  "segments": [
    {
      "type": "SHOOT",
      "startTime": "09:00",
      "endTime": "10:00",
      "staffId": "u-staff3",
      "roomId": "room-a"
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash": false, "summary": "Khung giờ trống, đủ nhân sự và phòng chụp.", …}
```

### R2 check (a booking only after the customer agrees)

Linh has not agreed yet: refused.

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "PROPOSAL_NOT_ACCEPTED",
    "message": "Không thể tạo booking vì khách hàng chưa đồng ý khung giờ đề xuất trong hội thoại"
  }
}
```

Thảo proposes a time; still refused while it waits for Linh.

```http
POST /api/conversations/conv-linh-01/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "proposal": {
    "id": "prop-linh-01",
    "totalPrice": 1800000,
    "depositAmount": 540000,
    "remainingAmount": 1260000,
    "status": "PENDING",
    …
  },
  "conversationStatus": "CONSULTING",
  …
}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "PROPOSAL_NOT_ACCEPTED",
    "message": "Không thể tạo booking vì khách hàng chưa đồng ý khung giờ đề xuất trong hội thoại"
  }
}
```

Linh agrees, and the booking is created, linked to the conversation.

```http
PATCH /api/conversations/conv-linh-01/proposals/prop-linh-01
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision": "ACCEPTED"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversationStatus": "AGREED", "canCreateBooking": true, …}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "booking": {
    "id": "GS-1024",
    "conversationId": "conv-linh-01",
    "totalPrice": 1800000,
    "depositAmount": 540000,
    "remainingAmount": 1260000,
    "status": "PENDING_DEPOSIT",
    "paymentStatus": "UNPAID",
    …
  }
}
```

### R3 check (the server decides the money)

State: Linh agrees to a time.

```http
POST /api/conversations/conv-linh-01/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "proposal": {
    "id": "prop-linh-01",
    "totalPrice": 1800000,
    "depositAmount": 540000,
    "remainingAmount": 1260000,
    "status": "PENDING",
    …
  },
  "conversationStatus": "CONSULTING",
  …
}
```

```http
PATCH /api/conversations/conv-linh-01/proposals/prop-linh-01
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision": "ACCEPTED"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversationStatus": "AGREED", "canCreateBooking": true, …}
```

The request sends another price: it is ignored.

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ],
  "totalPrice": 1000,
  "depositAmount": 1,
  "remainingAmount": 1
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "booking": {
    "id": "GS-1024",
    "conversationId": "conv-linh-01",
    "totalPrice": 1800000,
    "depositAmount": 540000,
    "remainingAmount": 1260000,
    "status": "PENDING_DEPOSIT",
    "paymentStatus": "UNPAID",
    …
  }
}
```

The payment request sends another amount: the session is for 540.000đ.

```http
POST /api/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"bookingId": "GS-1024", "phase": "deposit", "amount": 1000}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment": {"bookingId": "GS-1024", "phase": "deposit", "amount": 540000, "status": "pending", …}}
```

### R4 check (the deposit holds the slot, and only then)

State: `GS-1024` in _Chờ cọc 30%_.

```http
POST /api/conversations/conv-linh-01/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "proposal": {
    "id": "prop-linh-01",
    "totalPrice": 1800000,
    "depositAmount": 540000,
    "remainingAmount": 1260000,
    "status": "PENDING",
    …
  },
  "conversationStatus": "CONSULTING",
  …
}
```

```http
PATCH /api/conversations/conv-linh-01/proposals/prop-linh-01
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision": "ACCEPTED"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversationStatus": "AGREED", "canCreateBooking": true, …}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "booking": {
    "id": "GS-1024",
    "conversationId": "conv-linh-01",
    "totalPrice": 1800000,
    "depositAmount": 540000,
    "remainingAmount": 1260000,
    "status": "PENDING_DEPOSIT",
    "paymentStatus": "UNPAID",
    …
  }
}
```

Before the deposit the slot is free and Tuấn has no job on `GS-1024`.

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash": false, …}
```

```http
GET /api/jobs?bookingId=GS-1024
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"jobs": []}
```

A made-up "success" is refused and changes nothing. A confirmed deposit needs the gateway (see section 8); its two outcomes are proved by the R4 tests.

```http
POST /api/payments/vnpay-return
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "params": {
    "vnp_TxnRef": "pay-1023-deposit-1",
    "vnp_Amount": "54000000",
    "vnp_ResponseCode": "00",
    "vnp_SecureHash": "00"
  }
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "INVALID_SIGNATURE", "message": "Chữ ký hoặc số tiền thanh toán từ VNPay không hợp lệ"}}
```

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {"id": "GS-1024", "status": "PENDING_DEPOSIT", "paymentStatus": "UNPAID", …}}
```

### R5 check (photo choice)

Another customer cannot choose.

```http
PUT /api/bookings/GS-1023/photos/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"photoIds": ["ph-1023-1"]}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ khách hàng chủ booking mới được chọn ảnh chỉnh sửa"}}
```

A photo that is not one of this booking's previews is refused.

```http
PUT /api/bookings/GS-1023/photos/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["ph-1023-1", "ph-9999-1"]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Danh sách ảnh chọn chưa hợp lệ",
    "fields": {
      "photoIds": "Danh sách chứa ảnh không thuộc booking này"
    }
  }
}
```

11 photos for a package of 10 are refused (30 for Gói Tốt nghiệp Premium, from `packages.edited_photos`).

```http
PUT /api/bookings/GS-1023/photos/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "photoIds": [
    "ph-1023-1",
    "ph-1023-2",
    "ph-1023-3",
    "ph-1023-4",
    "ph-1023-5",
    "ph-1023-6",
    "ph-1023-7",
    "ph-1023-8",
    "ph-1023-9",
    "ph-1023-10",
    "ph-1023-11"
  ]
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Danh sách ảnh chọn chưa hợp lệ",
    "fields": {
      "photoIds": "Gói này chỉ cho phép chọn tối đa 10 ảnh"
    }
  }
}
```

The owner chooses from the previews.

```http
PUT /api/bookings/GS-1023/photos/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["ph-1023-1", "ph-1023-3"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId": "GS-1023", "selectedCount": 2, "maxSelectable": 10, "selectedPhotoIds": ["ph-1023-1", "ph-1023-3"]}
```

### R6 check (steps in order)

The 70% before the deposit and the shoot is refused.

```http
POST /api/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"bookingId": "GS-1021", "phase": "remainder"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "INVALID_STATUS", "message": "Booking này không ở trạng thái chờ thanh toán 70% còn lại"}}
```

No file link and no _Nhận ảnh_ for a booking in _Chờ cọc 30%_.

```http
PATCH /api/bookings/GS-1021/delivery-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"finalFileUrl": "https://files.gradstudio.test/GS-1021.zip"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "INVALID_STATUS",
    "message": "Không thể thêm link nhận ảnh vì booking GS-1021 đang ở trạng thái \"Chờ cọc 30%\""
  }
}
```

```http
POST /api/bookings/GS-1021/receive
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "INVALID_STATUS",
    "message": "Chỉ có thể xác nhận nhận ảnh khi booking đang ở trạng thái Đã đặt lịch"
  }
}
```

`GS-1023` is paid in full but has no file link yet: refused. With the link it becomes _Hoàn thành_, once.

```http
POST /api/bookings/GS-1023/receive
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "FINAL_FILE_NOT_READY",
    "message": "Studio chưa cập nhật link file ảnh hoàn chỉnh cho booking này"
  }
}
```

```http
PATCH /api/bookings/GS-1023/delivery-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"finalFileUrl": "https://files.gradstudio.test/deliveries/GS-1023-final.zip"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "id": "GS-1023",
    "status": "BOOKED",
    "finalFileUrl": "https://files.gradstudio.test/deliveries/GS-1023-final.zip",
    …
  }
}
```

```http
POST /api/bookings/GS-1023/receive
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {"id": "GS-1023", "status": "COMPLETED", "paymentStatus": "FULLY_PAID", …}}
```

```http
POST /api/bookings/GS-1023/receive
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "INVALID_STATUS", "message": "Booking này đã hoàn thành trước đó"}}
```

### R7 check (changes and cancellations)

Moving `GS-1023` onto Mai's busy morning is refused with the reason.

```http
PATCH /api/bookings/GS-1023/reschedule
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "09:00",
      "endTime": "10:00",
      "staffId": "u-mai",
      "roomId": null
    }
  ],
  "reason": "Khách xin dời lịch."
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "SLOT_CONFLICT",
    "message": "Không thể đổi lịch: chuyên viên trang điểm Mai bận 08:00–12:00 ngày 24/10/2026"
  }
}
```

Moving it to a free time works.

```http
PATCH /api/bookings/GS-1023/reschedule
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-25",
  "segments": [
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "15:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ],
  "reason": "Khách xin dời lịch."
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {"id": "GS-1023", "date": "2026-10-25", "status": "BOOKED", …}}
```

Oct 27, 08:00–11:00 is held by `GS-1022`; cancelling it frees Tuấn and Phòng A.

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-27",
  "segments": [
    {
      "type": "SHOOT",
      "startTime": "08:00",
      "endTime": "11:00",
      "staffId": "u-tuan",
      "roomId": "room-a"
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash": true, …}
```

```http
PATCH /api/bookings/GS-1022/cancel
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"reason": "Lớp hoãn lịch chụp."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {"id": "GS-1022", "status": "CANCELLED", "cancelReason": "Lớp hoãn lịch chụp.", …}}
```

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-27",
  "segments": [
    {
      "type": "SHOOT",
      "startTime": "08:00",
      "endTime": "11:00",
      "staffId": "u-tuan",
      "roomId": "room-a"
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"hasClash": false, …}
```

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

```http
GET /api/conversations?status=' OR '1'='1
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "…", "fields": {"status": "Trạng thái chỉ nhận UNANSWERED, CONSULTING, AGREED hoặc DONE"}}}
```

### S2 check

```sh
# Search git history across all branches for committed .env files or real secrets
git log --all --full-history -- "**/.env" "marking.env"

# Start server without JWT_SECRET (exits non-zero with a message naming JWT_SECRET).
# Set to empty, not unset: an unset variable would be read from server/.env.
cd server && JWT_SECRET= node src/index.js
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

### S4 check (conversations and bookings)

State: `GS-1024` belongs to Linh.

```http
POST /api/conversations/conv-linh-01/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "proposal": {
    "id": "prop-linh-01",
    "totalPrice": 1800000,
    "depositAmount": 540000,
    "remainingAmount": 1260000,
    "status": "PENDING",
    …
  },
  "conversationStatus": "CONSULTING",
  …
}
```

```http
PATCH /api/conversations/conv-linh-01/proposals/prop-linh-01
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision": "ACCEPTED"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversationStatus": "AGREED", "canCreateBooking": true, …}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "booking": {
    "id": "GS-1024",
    "conversationId": "conv-linh-01",
    "totalPrice": 1800000,
    "depositAmount": 540000,
    "remainingAmount": 1260000,
    "status": "PENDING_DEPOSIT",
    "paymentStatus": "UNPAID",
    …
  }
}
```

As `customer2`: read it, pay its deposit, choose its photos, read Linh's conversation.

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền xem lịch chụp này"}}
```

```http
POST /api/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"bookingId": "GS-1024", "phase": "deposit"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền thanh toán cho booking này"}}
```

```http
PUT /api/bookings/GS-1024/photos/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"photoIds": ["ph-1023-1"]}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ khách hàng chủ booking mới được chọn ảnh chỉnh sửa"}}
```

```http
GET /api/conversations/conv-linh-01
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền xem hội thoại này"}}
```

As `linh`: create, move or cancel a booking, add a file link.

```http
POST /api/bookings
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": [
    "ext-makeup"
  ],
  "date": "2026-10-24",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ quản lý studio mới có quyền tạo booking"}}
```

```http
PATCH /api/bookings/GS-1024/reschedule
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "date": "2026-10-25",
  "segments": [
    {
      "type": "MAKEUP",
      "startTime": "13:00",
      "endTime": "14:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "type": "SHOOT",
      "startTime": "14:00",
      "endTime": "16:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ],
  "reason": "Đổi giờ"
}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ quản lý studio mới có quyền đổi lịch"}}
```

```http
PATCH /api/bookings/GS-1024/cancel
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"reason": "Không chụp nữa"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ quản lý studio mới có quyền hủy lịch"}}
```

```http
PATCH /api/bookings/GS-1024/delivery-link
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"finalFileUrl": "https://files.gradstudio.test/x.zip"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ quản lý studio mới có quyền thêm link nhận ảnh"}}
```

As `staff3`, not assigned to it; and with no token.

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:staff3}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không được phân công lịch chụp này"}}
```

```http
GET /api/bookings/GS-1024
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "UNAUTHENTICATED", "message": "Vui lòng đăng nhập để tiếp tục"}}
```

Nothing changed, and a list holds only the caller's own bookings.

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {"id": "GS-1024", "date": "2026-10-24", "status": "PENDING_DEPOSIT", "finalFileUrl": null, …}}
```

```http
GET /api/bookings
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookings": [{"id": "GS-1021", "customerId": "u-customer2", …}]}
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

### S5 check (uploads)

```sh
# 1. An HTML page named photo.jpg and sent as image/jpeg -> 400 VALIDATION_ERROR (fields.file)
printf '<html><script>alert(1)</script></html>' > /tmp/photo.jpg
curl -i -X POST http://localhost:3001/api/bookings/GS-1023/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@/tmp/photo.jpg;type=image/jpeg"
```

```sh
# 2. 5 MB + 1 byte -> 400 VALIDATION_ERROR (fields.file)
node -e "const fs=require('fs'),b=Buffer.alloc(5242881);Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]).copy(b);fs.writeFileSync('/tmp/over5mb.png',b);"
curl -i -X POST http://localhost:3001/api/bookings/GS-1023/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@/tmp/over5mb.png;type=image/png"
```

```sh
# 3. A real JPEG named ../../index.js -> 201; the file in UPLOAD_DIR has a random UUID name,
#    and photo.url answers with Content-Type: image/jpeg
node -e "require('fs').writeFileSync('/tmp/real.jpg',Buffer.from([0xff,0xd8,0xff,0xe0,0,16,0x4a,0x46,0x49,0x46,0,1,1,0,0,1,0,1,0,0,0xff,0xd9]));"
curl -i -X POST http://localhost:3001/api/bookings/GS-1023/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@/tmp/real.jpg;filename=../../index.js;type=image/jpeg"
```

### R8 check (a forged gateway result is refused)

The signed success can only come from the VNPay sandbox: pay `GS-1024` with the test card of section 8. The success, the repeat and the cancelled payment are proved by the R8 test.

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
# After the deposit of GS-1024 is paid (section 8), with SMTP_HOST/SMTP_PORT set and APP_NOW=2026-10-23T14:00.
# Its reminder is due 24 hours before 13:00 on 24/10: one e-mail to linh@gradstudio.test. On a fresh seed
# nothing is due ("due":0).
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

| Decision                                          | Source                                                                                                                                                             | What it decided                                                                                                                                                                                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| R8 payment confirmation via Return URL signature  | Google Classroom, comments under PA#4: answer by Khánh Nguyễn Huy, 14 December 2026 _(https://classroom.google.com/c/ODg2MTU5MTU2MjQy/a/OTAzMzI3MTI1Nzg5/details)_ | A signed Return URL is enough for R8; calling QueryDR is not required. The marking tries the three cases below. The Return URL in `.env.example` points to `http://localhost:4173`, and `marking.env` is handed in beside the zip, never in git. |
| Cancelled booking status (`CANCELLED` / "Đã hủy") | `docs/DECISIONS.md`                                                                                                                                                | Used for G10 cancellations and R7 freeing of staff and room slots.                                                                                                                                                                               |

How the server meets the three R8 cases of that answer (`POST /api/payments/vnpay-return`, all three in the test `R8 refuses tampered signature and altered amount (400), …`):

| Case                                         | Answer                                                                                                                                                |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Amount changed, signature changed or removed | `400`, nothing changes. The amount is compared with the one the server computes from the booking, so a changed amount is refused even if it is signed |
| The same result sent twice                   | Applied once; the second time `200` with the same payment, no second slot, job or reminder                                                            |
| Payment cancelled or failed                  | `200` with the payment marked `cancelled` or `failed`; the booking keeps its status and stays unpaid                                                  |

## 10. Not done

- `reason` of a move (`PATCH /api/bookings/{id}/reschedule`) and `notes` of a new booking are checked but not stored or shown.
- The success path of R4, R6 and R8 needs the VNPay sandbox: without a working `marking.env` only the refusals can be shown by request. The automated tests cover it with a test key.
