# 07 — Reminders (`/api/reminders`)

See [README.md](./README.md) for the base path (`/api`), JWT bearer authentication (`Authorization: Bearer <token>`), shared error shape, and status codes.

Covers main-flow step **G7** and rule **R9**: customer reminders listed in their account, each showing when it goes out (`scheduledAt`), its channels (`["in_app", "email"]`), and the email status reported by the API (`"Đã gửi"`, `"Chờ gửi"`, `"Gửi lỗi"`). Reminder e-mails are dispatched over SMTP (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`) via `npm run reminders` using `APP_NOW` as the reference current time; re-running never sends duplicates, and reminders for `CANCELLED` bookings are never sent.

---

## `GET /api/reminders`

List reminders for the signed-in customer (or all reminders for `admin`).

- **Who may call:** `customer` (owner only), `admin`.
- **Query parameters:**
  - `bookingId` (string, optional) — filter by booking code (e.g. `GS-1023`, `GS-1024`).
- **Request body:** none.
- **Success response (`200 OK`):**
  - `reminders`: array of reminder objects (`[]` in `MOCK_MODE=empty`).
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is `staff` or `superadmin`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Customer Linh views her reminders)

```http
GET /api/reminders
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reminders": [
    {
      "id": "rem-1023-1",
      "bookingId": "GS-1023",
      "bookingTitle": "Gói Chân dung / CV",
      "title": "Nhắc lịch chụp ngày 25/10/2026",
      "message": "Lịch chụp Chân dung/CV với Tuấn tại Phòng B bắt đầu lúc 09:00.",
      "scheduledAt": "2026-10-24T09:00:00Z",
      "channels": ["in_app", "email"],
      "emailStatus": "Đã gửi",
      "sentAt": "2026-10-24T09:00:04Z",
      "read": false
    },
    …
  ]
}
```

#### 401 UNAUTHENTICATED

```http
GET /api/reminders
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Vui lòng đăng nhập để xem nhắc lịch"
  }
}
```

#### 403 FORBIDDEN (Staff cannot read customer reminders)

```http
GET /api/reminders
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN",
    "message": "Tài khoản nhân viên không có quyền xem nhắc lịch khách hàng"
  }
}
```

---

## `PATCH /api/reminders/{id}/read`

Mark an in-app reminder as read by the customer.

- **Who may call:** `customer` (owner only).
- **Path parameters:**
  - `id` (string, required) — reminder ID.
- **Query parameters:** none.
- **Request body:** `{}` or empty.
- **Success response (`200 OK`):**
  - `reminder`: updated reminder object with `read: true`.
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — reminder belongs to another customer or wrong role.
  - `404` `NOT_FOUND` — reminder does not exist.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK

```http
PATCH /api/reminders/rem-1023-1/read
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reminder": {
    "id": "rem-1023-1",
    "bookingId": "GS-1023",
    "bookingTitle": "Gói Chân dung / CV",
    "title": "Nhắc lịch chụp ngày 25/10/2026",
    "message": "Lịch chụp Chân dung/CV với Tuấn tại Phòng B bắt đầu lúc 09:00.",
    "scheduledAt": "2026-10-24T09:00:00Z",
    "channels": ["in_app", "email"],
    "emailStatus": "Đã gửi",
    "sentAt": "2026-10-24T09:00:04Z",
    "read": true
  }
}
```

#### 404 NOT_FOUND

```http
PATCH /api/reminders/rem-not-found/read
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "error": {
    "code": "NOT_FOUND",
    "message": "Không tìm thấy nhắc lịch rem-not-found"
  }
}
```

## Changes

- 2026-12-01: Initial contract for PA#3 customer reminders (`07-reminders.md`).
- 2026-12-01: Aligned `rem-1023-1` seeded booking (`GS-1023`) and `401 UNAUTHENTICATED` with `README.md` and `05-bookings.md`.
- 2026-12-17: PA#4 update — documented JWT auth and R9 SMTP dispatch (`npm run reminders`, idempotency, skipping `CANCELLED` bookings). Existing examples already rely only on seeded `rem-1023-1` and run standalone on a fresh seed.
