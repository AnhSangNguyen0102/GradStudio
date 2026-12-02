# 01 — Authentication (`/api/auth`)

See [README.md](./README.md) for the base path (`/api`), token format (`token-<userId>`), shared error shape, status codes, and mock modes.

## Demo accounts

| Name in examples | Role         | Display name     | Email                        | Password          | User ID        |
| ---------------- | ------------ | ---------------- | ---------------------------- | ----------------- | -------------- |
| `linh`           | `customer`   | Nguyễn Thùy Linh | `linh@gradstudio.test`       | `linh-demo`       | `u-linh`       |
| `thao`           | `admin`      | Thảo             | `thao@gradstudio.test`       | `thao-demo`       | `u-thao`       |
| `mai`            | `staff`      | Mai              | `mai@gradstudio.test`        | `mai-demo`        | `u-mai`        |
| `tuan`           | `staff`      | Tuấn             | `tuan@gradstudio.test`       | `tuan-demo`       | `u-tuan`       |
| `superadmin`     | `superadmin` | Superadmin       | `superadmin@gradstudio.test` | `superadmin-demo` | `u-superadmin` |

---

## `POST /api/auth/login`

Sign in with email and password and receive a bearer token and user profile.

- **Who may call:** public (no `Authorization` header required).
- **Path / query parameters:** none.
- **Request body (`application/json`):**

| Field      | Type   | Required | Limits / rules                    |
| ---------- | ------ | -------- | --------------------------------- |
| `email`    | string | yes      | Valid email format, max 120 chars |
| `password` | string | yes      | Length 6–64 chars                 |

- **Success response (`200 OK`):**

```json
{
  "token": "token-u-linh",
  "user": {
    "id": "u-linh",
    "name": "Nguyễn Thùy Linh",
    "email": "linh@gradstudio.test",
    "role": "customer"
  }
}
```

- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing or invalid `email` or `password`; `fields` contains one Vietnamese message per invalid field.
  - `401` `INVALID_CREDENTIALS` — email or password does not match any account (`"Email hoặc mật khẩu không đúng"`).
  - Note: under `MOCK_MODE=error`, `POST /api/auth/login` still works normally (sign-in is exempt from `MOCK_MODE=error` per the PA#3 mock rules).

### Examples

#### 200 OK (successful sign-in)

```http
POST /api/auth/login
Content-Type: application/json

{"email": "linh@gradstudio.test", "password": "linh-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token": "token-u-linh", "user": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "email": "linh@gradstudio.test", "role": "customer"}}
```

#### 400 VALIDATION_ERROR

```http
POST /api/auth/login
Content-Type: application/json

{"email": "khong-hop-le", "password": "123"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Thông tin đăng nhập chưa hợp lệ", "fields": {"email": "Email không đúng định dạng", "password": "Mật khẩu phải từ 6 đến 64 ký tự"}}}
```

#### 401 INVALID_CREDENTIALS

```http
POST /api/auth/login
Content-Type: application/json

{"email": "linh@gradstudio.test", "password": "sai-mat-khau"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "INVALID_CREDENTIALS", "message": "Email hoặc mật khẩu không đúng"}}
```

---

## `GET /api/auth/me`

Return the profile of the currently authenticated user.

- **Who may call:** any signed-in role (`customer`, `admin`, `staff`, `superadmin`). Requires `Authorization: Bearer <token>`.
- **Path / query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**

```json
{
  "user": {
    "id": "u-linh",
    "name": "Nguyễn Thùy Linh",
    "email": "linh@gradstudio.test",
    "role": "customer"
  }
}
```

- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing `Authorization` header, malformed bearer prefix, or unknown token.
  - `500` `SERVER_ERROR` — returned when `MOCK_MODE=error`.

### Example

```http
GET /api/auth/me
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"user": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "email": "linh@gradstudio.test", "role": "customer"}}
```

---

## `POST /api/auth/logout`

Sign out the current user. In PA#3, deterministic demo tokens (`token-<userId>`) remain accepted by the mock so subsequent `{{token:...}}` requests across contract files continue to work; the client clears its stored user and token from state.

- **Who may call:** any signed-in role (`customer`, `admin`, `staff`, `superadmin`). Requires `Authorization: Bearer <token>`.
- **Path / query parameters:** none.
- **Request body:** none.
- **Success response (`204 No Content`):** empty body.
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing `Authorization` header, malformed bearer prefix, or unknown token.
  - `500` `SERVER_ERROR` — returned when `MOCK_MODE=error`.

### Example

```http
POST /api/auth/logout
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 204 No Content
```

## Changes

- 2026-12-01: Initial auth contract — login, current user, logout and the demo accounts (13d64d3). Why: G2 sign-in with demo accounts.
- 2026-12-02: Demo accounts moved from `mock/server.mjs` into `mock/data/accounts.json` (35e675d). No request or response change. Why: all initial story data lives in `mock/data/`.
