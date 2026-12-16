# 10 — Admin Accounts & System Settings (`/api/admin/accounts`, `/api/settings`)

See [README.md](./README.md) for the base path (`/api`), shared error shape, and status codes, and [01-auth.md](./01-auth.md) for JWT authentication.

---

## `GET /api/admin/accounts`

List studio `admin` and `staff` accounts, optionally filtered by `role`.

- **Who may call:** `superadmin` only.
- **Query parameters:**
  - `role` (string, optional) — `"admin"` or `"staff"`. Any other value returns `400 VALIDATION_ERROR` with `fields.role`.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `accounts`: array of `{id, name, email, role, isActive}` (`[]` in `MOCK_MODE=empty`). Password is never returned.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `role` query parameter (`fields.role`).
  - `401` `UNAUTHENTICATED` — missing or unknown `Authorization: Bearer <token>`.
  - `403` `FORBIDDEN` — caller is not `superadmin`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK

```http
GET /api/admin/accounts?role=staff
Authorization: Bearer {{token:superadmin}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "accounts": [
    {
      "id": "u-mai",
      "name": "Mai",
      "email": "mai@gradstudio.test",
      "role": "staff",
      "isActive": true
    },
    {
      "id": "u-tuan",
      "name": "Tuấn",
      "email": "tuan@gradstudio.test",
      "role": "staff",
      "isActive": true
    },
    {
      "id": "u-staff3",
      "name": "Hùng",
      "email": "staff3@gradstudio.test",
      "role": "staff",
      "isActive": true
    }
  ]
}
```

#### 403 FORBIDDEN (non-superadmin)

```http
GET /api/admin/accounts
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền truy cập danh sách tài khoản quản trị"}}
```

---

## `POST /api/admin/accounts`

Create a new `admin` or `staff` account.

- **Who may call:** `superadmin` only.
- **Path / query parameters:** none.
- **Request body (`application/json`):**

| Field      | Type   | Required | Limits / rules                                 |
| ---------- | ------ | -------- | ---------------------------------------------- |
| `name`     | string | yes      | 2–80 characters                                |
| `email`    | string | yes      | Valid email format, max 120 characters, unique |
| `role`     | string | yes      | `"admin"` or `"staff"`                         |
| `password` | string | yes      | 8–64 characters                                |

- **Success response (`201 Created`):**
  - `account`: `{id, name, email, role, isActive}` (no `password` field).
- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing or out-of-range fields (`fields` contains one Vietnamese message per invalid field).
  - `401` `UNAUTHENTICATED` — missing or unknown `Authorization: Bearer <token>`.
  - `403` `FORBIDDEN` — caller is not `superadmin`.
  - `409` `EMAIL_TAKEN` — an account with this email already exists.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 201 Created

```http
POST /api/admin/accounts
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{
  "name": "Lan",
  "email": "lan.admin@gradstudio.test",
  "role": "admin",
  "password": "lan-admin-demo"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "account": {
    "id": "…",
    "name": "Lan",
    "email": "lan.admin@gradstudio.test",
    "role": "admin",
    "isActive": true
  }
}
```

#### 400 VALIDATION_ERROR

```http
POST /api/admin/accounts
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{
  "name": "A",
  "email": "sai-email",
  "role": "customer",
  "password": "123"
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Thông tin tài khoản chưa hợp lệ",
    "fields": {
      "name": "Họ tên phải từ 2 đến 80 ký tự",
      "email": "Email không đúng định dạng",
      "role": "Vai trò chỉ chấp nhận admin hoặc staff",
      "password": "Mật khẩu phải từ 8 đến 64 ký tự"
    }
  }
}
```

#### 409 EMAIL_TAKEN

```http
POST /api/admin/accounts
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{
  "name": "Thảo B",
  "email": "thao@gradstudio.test",
  "role": "admin",
  "password": "thao-demo-2"
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "EMAIL_TAKEN", "message": "Email này đã được sử dụng cho một tài khoản khác"}}
```

---

## `GET /api/settings`

Return studio opening hours and reminder lead time.

- **Who may call:** any signed-in role (`customer`, `admin`, `staff`, `superadmin`).
- **Path / query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `openingHours`: array of 7 day entries (`weekday` `1` = Monday through `7` = Sunday), each `{weekday, isClosed, open, close}` where `open` and `close` use `"HH:MM"` 24-hour format.
  - `reminderHoursBefore` (integer) — hours before a shoot when reminders go out (e.g. `24`).
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or unknown `Authorization: Bearer <token>`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Example

```http
GET /api/settings
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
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
  "reminderHoursBefore": 24
}
```

---

## `PUT /api/settings`

Update studio opening hours and reminder lead time.

- **Who may call:** `superadmin` only.
- **Path / query parameters:** none.
- **Request body (`application/json`):**

| Field                     | Type    | Required | Limits / rules                                                         |
| ------------------------- | ------- | -------- | ---------------------------------------------------------------------- |
| `openingHours`            | array   | yes      | Exactly 7 items covering `weekday` `1`–`7`                             |
| `openingHours[].weekday`  | integer | yes      | `1`–`7` (Monday = `1`, Sunday = `7`)                                   |
| `openingHours[].isClosed` | boolean | yes      | `true` if studio is closed that day                                    |
| `openingHours[].open`     | string  | yes      | `"HH:MM"` 24-hour time (`00:00`–`23:59`)                               |
| `openingHours[].close`    | string  | yes      | `"HH:MM"` 24-hour time; must be strictly after `open` when `!isClosed` |
| `reminderHoursBefore`     | integer | yes      | Integer from `1` to `72`                                               |

- **Success response (`200 OK`):** returns the saved settings object `{openingHours, reminderHoursBefore}`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `openingHours` (e.g. `fields["openingHours.2.close"]`) or `reminderHoursBefore` outside `1`–`72`.
  - `401` `UNAUTHENTICATED` — missing or unknown `Authorization: Bearer <token>`.
  - `403` `FORBIDDEN` — caller is not `superadmin`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK

```http
PUT /api/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{
  "openingHours": [
    {"weekday": 1, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 2, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 3, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 4, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 5, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 6, "isClosed": false, "open": "08:00", "close": "19:00"},
    {"weekday": 7, "isClosed": false, "open": "09:00", "close": "17:00"}
  ],
  "reminderHoursBefore": 24
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "openingHours": [
    {"weekday": 1, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 2, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 3, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 4, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 5, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 6, "isClosed": false, "open": "08:00", "close": "19:00"},
    {"weekday": 7, "isClosed": false, "open": "09:00", "close": "17:00"}
  ],
  "reminderHoursBefore": 24
}
```

#### 400 VALIDATION_ERROR

```http
PUT /api/settings
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{
  "openingHours": [
    {"weekday": 1, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 2, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 3, "isClosed": false, "open": "18:00", "close": "09:00"},
    {"weekday": 4, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 5, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 6, "isClosed": false, "open": "08:00", "close": "18:00"},
    {"weekday": 7, "isClosed": true, "open": "09:00", "close": "17:00"}
  ],
  "reminderHoursBefore": 96
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Cấu hình hệ thống chưa hợp lệ",
    "fields": {
      "openingHours.2.close": "Giờ đóng cửa phải sau giờ mở cửa",
      "reminderHoursBefore": "Thời gian nhắc lịch phải từ 1 đến 72 giờ"
    }
  }
}
```

#### 403 FORBIDDEN (non-superadmin)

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
  "reminderHoursBefore": 24
}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ Superadmin mới có quyền cập nhật cấu hình hệ thống"}}
```

## Changes

- 2026-12-01: Initial admin accounts and settings contract (620d361). Why: G11.
- 2026-12-02: Accounts and settings moved from `mock/server.mjs` into `mock/data/accounts.json` and `mock/data/settings.json` (35e675d). No request or response change. Why: all initial story data lives in `mock/data/`.
- 2026-12-16: Updated `GET /api/admin/accounts?role=staff` example to include PA#4 demo account `staff3` (`u-staff3`), and updated token reference to JWT. Why: PA#4 rubric adds `staff3` to seeded accounts and switches from PA#3 mock tokens to JWT.
