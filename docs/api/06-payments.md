# 06 — Payments (`/api/payments`)

See [README.md](./README.md) for the base path (`/api`), bearer token format (`token-<userId>`), shared error shape, status codes, and mock modes.

Covers PA#3 main-flow steps **G7** (pay 30% deposit via internal test payment gateway route) and **G9** (pay remaining 70% via the same gateway flow).

## Payment `phase` & `status`

- `phase`: `"deposit"` (30% of `totalPrice`) | `"remainder"` (70% of `totalPrice`).
- `status`: `"pending"` | `"succeeded"` | `"failed"`.
- **Gateway redirect flow:** `POST /api/payments` returns `gatewayUrl` as an internal app route (`/test-payment/{id}` in PA#3; swapped to a real sandbox gateway URL in PA#4). On completion, `POST /api/payments/{id}/complete` returns `redirectUrl` back to `returnPath` with query params `?payment=succeeded|failed&paymentId={id}`.

---

## `GET /api/payments`

List payment transactions (steps **G7**, **G9**, **G10**). Customers see only payments for their own bookings; Admin sees all payments.

- **Who may call:** `customer`, `admin`.
- **Query parameters:**
  - `bookingId` (string, optional) — filter by booking code (e.g. `GS-1023`).
- **Request body:** none.
- **Success response (`200 OK`):**
  - `payments`: array of payment objects (`[]` in `MOCK_MODE=empty`).
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not `customer` or `admin`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Example

```http
GET /api/payments?bookingId=GS-1023
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "payments": [
    {
      "id": "…",
      "bookingId": "GS-1023",
      "phase": "deposit",
      "amount": 207000,
      "status": "succeeded",
      "gatewayUrl": "…",
      "failureReason": null,
      "createdAt": "…",
      "completedAt": "…"
    },
    …
  ]
}
```

---

## `POST /api/payments`

Create a payment session for a booking's 30% deposit (`deposit`) or 70% remainder (`remainder`). The server computes `amount` from the booking and returns `gatewayUrl` (`/test-payment/{id}`).

- **Who may call:** `customer` (owner of `bookingId`).
- **Path / query parameters:** none.
- **Request body (`application/json`):**

| Field        | Type   | Required | Limits / rules                                                                    |
| ------------ | ------ | -------- | --------------------------------------------------------------------------------- |
| `bookingId`  | string | yes      | Non-empty booking code (e.g. `GS-1024`)                                           |
| `phase`      | string | yes      | `"deposit"` or `"remainder"`                                                      |
| `returnPath` | string | no       | Max 200 chars; must be an internal app path starting with `/` and not `//`        |

- **Business rules:**
  - `phase: "deposit"` requires booking `status === "PENDING_DEPOSIT"` and `paymentStatus === "UNPAID"`.
  - `phase: "remainder"` requires booking `status === "BOOKED"` and `paymentStatus === "DEPOSIT_PAID"`.
- **Success response (`201 Created`):**
  - `payment`: created payment session with `status: "pending"` and `gatewayUrl`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing/invalid `bookingId`, `phase`, or external `returnPath` (`fields`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not `customer` or does not own `bookingId`.
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `INVALID_STATUS` — booking status or payment status does not allow this payment phase.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 201 Created (Linh creates deposit payment session for GS-1024)

```http
POST /api/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "bookingId": "GS-1024",
  "phase": "deposit",
  "returnPath": "/lich-chup-cua-toi"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "payment": {
    "id": "pay-1024-deposit-1",
    "bookingId": "GS-1024",
    "phase": "deposit",
    "amount": 540000,
    "status": "pending",
    "gatewayUrl": "/test-payment/pay-1024-deposit-1",
    "returnPath": "/lich-chup-cua-toi",
    "createdAt": "…"
  }
}
```

#### 400 VALIDATION_ERROR

```http
POST /api/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "bookingId": "",
  "phase": "full",
  "returnPath": "https://evil.example"
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Thông tin thanh toán chưa hợp lệ",
    "fields": {
      "bookingId": "Vui lòng chọn booking cần thanh toán",
      "phase": "Loại thanh toán phải là deposit hoặc remainder",
      "returnPath": "Đường dẫn quay về phải là đường dẫn nội bộ bắt đầu bằng /"
    }
  }
}
```

#### 404 NOT_FOUND

```http
POST /api/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "bookingId": "GS-9999",
  "phase": "deposit"
}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "error": {
    "code": "NOT_FOUND",
    "message": "Không tìm thấy booking GS-9999"
  }
}
```

---

## `GET /api/payments/{id}`

Return details of one payment session so `/test-payment/{id}` renders on direct navigation or reload, and so the return screen can display the payment result.

- **Who may call:** `customer` (owner only), `admin`.
- **Path parameters:**
  - `id` (string, required) — payment ID.
- **Query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `payment`: payment object with `bookingStatus`, `paymentStatus`, `packageName`, `failureReason`.
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller does not own this payment's booking.
  - `404` `NOT_FOUND` — payment does not exist.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK

```http
GET /api/payments/pay-1024-deposit-1
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "payment": {
    "id": "pay-1024-deposit-1",
    "bookingId": "GS-1024",
    "packageName": "Gói Tốt nghiệp Premium",
    "phase": "deposit",
    "amount": 540000,
    "status": "pending",
    "bookingStatus": "PENDING_DEPOSIT",
    "paymentStatus": "UNPAID",
    "failureReason": null,
    "returnPath": "/lich-chup-cua-toi",
    "createdAt": "…",
    "completedAt": null
  }
}
```

#### 404 NOT_FOUND

```http
GET /api/payments/pay-does-not-exist
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "error": {
    "code": "NOT_FOUND",
    "message": "Không tìm thấy phiên thanh toán pay-does-not-exist"
  }
}
```

---

## `POST /api/payments/{id}/complete`

Submit the simulated payment outcome from `/test-payment/{id}`:

- If `outcome === "failed"`: payment becomes `"failed"` with `failureReason`; booking remains `PENDING_DEPOSIT` / `UNPAID` (for `deposit`) or `DEPOSIT_PAID` (for `remainder`).
- If `outcome === "succeeded"` and `phase === "deposit"`: server re-checks staff/room clashes for the booking's segments; if free, booking moves to `BOOKED` (`Đã đặt lịch`) with `paymentStatus: "DEPOSIT_PAID"` and creates a reminder.
- If `outcome === "succeeded"` and `phase === "remainder"`: booking `paymentStatus` moves to `"FULLY_PAID"`.

- **Who may call:** `customer` (owner only).
- **Path parameters:**
  - `id` (string, required) — payment ID.
- **Request body (`application/json`):**

| Field     | Type   | Required | Limits / rules                                                              |
| --------- | ------ | -------- | --------------------------------------------------------------------------- |
| `outcome` | string | yes      | `"succeeded"` or `"failed"`                                                 |
| `reason`  | string | no       | Max 200 chars; used when `outcome === "failed"` (defaults to Vietnamese msg) |

- **Success response (`200 OK`):**
  - `payment`, `bookingStatus`, `paymentStatus`, and `redirectUrl`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `outcome` or `reason` > 200 chars (`fields`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller does not own this payment.
  - `404` `NOT_FOUND` — payment does not exist.
  - `409` `INVALID_STATUS` / `SLOT_CONFLICT` — payment already completed, or resource clash detected when confirming deposit.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Simulated failed deposit — GS-1024 stays `PENDING_DEPOSIT`)

```http
POST /api/payments/pay-1024-deposit-1/complete
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "outcome": "failed",
  "reason": "Thẻ thử nghiệm không đủ số dư."
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "payment": {
    "id": "pay-1024-deposit-1",
    "bookingId": "GS-1024",
    "phase": "deposit",
    "amount": 540000,
    "status": "failed",
    "failureReason": "Thẻ thử nghiệm không đủ số dư.",
    "completedAt": "…"
  },
  "bookingStatus": "PENDING_DEPOSIT",
  "paymentStatus": "UNPAID",
  "redirectUrl": "/lich-chup-cua-toi?payment=failed&paymentId=pay-1024-deposit-1"
}
```

#### 201 Created + 200 OK (Retry deposit & succeed — GS-1024 becomes `BOOKED`)

```http
POST /api/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "bookingId": "GS-1024",
  "phase": "deposit",
  "returnPath": "/lich-chup-cua-toi"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "payment": {
    "id": "pay-1024-deposit-2",
    "bookingId": "GS-1024",
    "phase": "deposit",
    "amount": 540000,
    "status": "pending",
    "gatewayUrl": "/test-payment/pay-1024-deposit-2",
    "returnPath": "/lich-chup-cua-toi",
    "createdAt": "…"
  }
}
```

```http
POST /api/payments/pay-1024-deposit-2/complete
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "outcome": "succeeded"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "payment": {
    "id": "pay-1024-deposit-2",
    "bookingId": "GS-1024",
    "phase": "deposit",
    "amount": 540000,
    "status": "succeeded",
    "failureReason": null,
    "completedAt": "…"
  },
  "bookingStatus": "BOOKED",
  "paymentStatus": "DEPOSIT_PAID",
  "redirectUrl": "/lich-chup-cua-toi?payment=succeeded&paymentId=pay-1024-deposit-2"
}
```

#### 409 INVALID_STATUS (Completing an already finalized payment)

```http
POST /api/payments/pay-1024-deposit-2/complete
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "outcome": "succeeded"
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "INVALID_STATUS",
    "message": "Phiên thanh toán này đã được xử lý trước đó"
  }
}
```

## Changes

- 2026-12-01: Initial contract for PA#3 payment flows (`06-payments.md`).
- 2026-12-01: Aligned `GS-1023`/`GS-1024` IDs, `PENDING_DEPOSIT`/`BOOKED`/`DEPOSIT_PAID` codes, `401 UNAUTHENTICATED`, and `409 INVALID_STATUS` with `README.md` and `05-bookings.md`.
