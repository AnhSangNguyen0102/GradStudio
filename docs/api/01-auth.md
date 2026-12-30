# 01 — Authentication (`/api/auth`)

See [README.md](./README.md) for the base path (`/api`), shared error shape, and status codes. In PA#4, `POST /api/auth/login` returns a JWT signed with `JWT_SECRET` (HS256, `exp` at most 24 hours ahead); passwords are stored hashed with `bcryptjs` and the user's role is always read from the verified token.

## Demo accounts

| Name in examples | Role         | Display name     | Email                        | Password          | User ID        |
| ---------------- | ------------ | ---------------- | ---------------------------- | ----------------- | -------------- |
| `linh`           | `customer`   | Nguyễn Thùy Linh | `linh@gradstudio.test`       | `linh-demo`       | `u-linh`       |
| `customer2`      | `customer`   | Trần Bảo Minh    | `customer2@gradstudio.test`  | `customer2-demo`  | `u-customer2`  |
| `thao`           | `admin`      | Thảo             | `thao@gradstudio.test`       | `thao-demo`       | `u-thao`       |
| `mai`            | `staff`      | Mai              | `mai@gradstudio.test`        | `mai-demo`        | `u-mai`        |
| `tuan`           | `staff`      | Tuấn             | `tuan@gradstudio.test`       | `tuan-demo`       | `u-tuan`       |
| `staff3`         | `staff`      | Hùng             | `staff3@gradstudio.test`     | `staff3-demo`     | `u-staff3`     |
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
  "token": "<jwt>",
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
  - `401` `INVALID_CREDENTIALS` — email or password does not match any account (`"Email hoặc mật khẩu không đúng"`). A wrong password and an unknown email return the exact same status, code, and message.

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

{"token": "<jwt>", "user": {"id": "u-linh", "name": "Nguyễn Thùy Linh", "email": "linh@gradstudio.test", "role": "customer"}}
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
  - `401` `UNAUTHENTICATED` — missing `Authorization` header, malformed bearer prefix, token signed with another secret, `alg: none`, expired token, or token with an edited payload.
  - `500` `SERVER_ERROR` — unexpected server error.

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

Sign out the current user. The server verifies the JWT and returns `204 No Content`; the client clears its stored user and token.

- **Who may call:** any signed-in role (`customer`, `admin`, `staff`, `superadmin`). Requires `Authorization: Bearer <token>`.
- **Path / query parameters:** none.
- **Request body:** none.
- **Success response (`204 No Content`):** empty body.
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing `Authorization` header, malformed bearer prefix, or invalid/expired JWT.
  - `500` `SERVER_ERROR` — unexpected server error.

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
- 2026-12-16: Added PA#4 demo accounts `customer2` (`u-customer2`) and `staff3` (`u-staff3`), and switched bearer tokens from PA#3 `token-<userId>` to signed JWTs (HS256, `exp` ≤ 24h) verified with `JWT_SECRET`; documented identical 401 response for wrong password and unknown email. Why: PA#4 rubric demo accounts and JWT sign-in requirements.
