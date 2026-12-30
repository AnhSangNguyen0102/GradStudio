# 06 — Payments (`/api/payments`)

See [README.md](./README.md) for the base path (`/api`), JWT bearer authentication (`Authorization: Bearer <token>`), shared error shape, and status codes.

Covers main-flow steps **G7** (pay 30% deposit via VNPay sandbox) and **G9** (pay remaining 70% via VNPay sandbox), enforcing **R3**, **R4**, **R6**, **R8**, and **S4**.

## Payment `phase` & `status`

- `phase`: `"deposit"` (30% of `totalPrice`, server-computed) | `"remainder"` (70% of `totalPrice`, server-computed).
- `status`: `"pending"` | `"succeeded"` | `"failed"` | `"cancelled"`.
- **VNPay sandbox flow (PA#4, R8):**
  1. `POST /api/payments` computes `amount` on the server from the booking (ignoring any client-supplied amount/price — R3), saves a `pending` payment session, and returns a signed VNPay sandbox `gatewayUrl` (`VNP_URL` + signed query string, with `vnp_ReturnUrl = VNP_RETURN_URL`).
  2. After the customer completes or cancels payment on VNPay sandbox, VNPay redirects the browser to `VNP_RETURN_URL` (`http://localhost:4173/thanh-toan/ket-qua?vnp_...`).
  3. The front end forwards the query parameters to `POST /api/payments/vnpay-return`. The server verifies the HMAC-SHA512 `vnp_SecureHash`, checks `vnp_TmnCode` and `vnp_Amount` against the server-computed booking amount, and applies the outcome idempotently.
- **Note on contract examples & seed coordination:**
  - A valid signed VNPay Return URL can only be produced by the VNPay sandbox with `VNP_HASH_SECRET`; therefore `POST /api/payments/vnpay-return` examples below show its validation and signature-refusal responses, while full signed success/failure/clash/idempotency cases are proved by automated tests in `server/test/06-payments.test.js` and live sandbox walks.
  - _(Handoff note for Sang's story seed: standalone per-file runs assume `GS-1023` owned by `u-linh` with seeded payment `pay-1023-deposit-1`, and `GS-1021` owned by `u-customer2` in `PENDING_DEPOSIT` / `UNPAID` so `POST /api/payments` works both standalone on a fresh seed and sequentially after `05-bookings.md`. Adjust together if another seeded ID is preferred.)_

---

## `GET /api/payments`

List payment transactions (steps **G7**, **G9**, **G10**). Customers see only payments for their own bookings; Admin sees all payments.

- **Who may call:** `customer`, `admin`.
- **Query parameters:**
  - `bookingId` (string, optional) — filter by booking code (`^[A-Za-z0-9-]{2,32}$`, e.g. `GS-1023`).
- **Request body:** none.
- **Success response (`200 OK`):**
  - `payments`: array of payment objects.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `bookingId` filter format (`fields.bookingId`).
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — caller is not `customer` or `admin`.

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

Create a VNPay sandbox payment session for a booking's 30% deposit (`deposit`) or 70% remainder (`remainder`). The server computes `amount` from the booking (R3) and returns the signed VNPay `gatewayUrl`.

- **Who may call:** `customer` (owner of `bookingId`).
- **Path / query parameters:** none.
- **Request body (`application/json`):**

| Field        | Type   | Required | Limits / rules                                                             |
| ------------ | ------ | -------- | -------------------------------------------------------------------------- |
| `bookingId`  | string | yes      | Non-empty booking code (e.g. `GS-1024`)                                    |
| `phase`      | string | yes      | `"deposit"` or `"remainder"`                                               |
| `returnPath` | string | no       | Max 200 chars; must be an internal app path starting with `/` and not `//` |

- **Business rules:**
  - **R3:** Server always computes `amount` from the booking (`depositAmount` for `deposit`, `remainingAmount` for `remainder`); any `amount` or `price` field sent by the client is ignored.
  - **R4 / R6 (`deposit`):** requires booking `status === "PENDING_DEPOSIT"` and `paymentStatus === "UNPAID"`.
  - **R6 (`remainder`):** requires booking `status === "BOOKED"`, `paymentStatus === "DEPOSIT_PAID"`, the booking's `SHOOT` job marked `DONE`, **and** at least 1 preview photo selected (`photos.selected = true`). _(Handoff note for Sang: API/UI keep `bookings.status = "BOOKED"` during shoot and selection to stay compatible with `client/`; R6 checks the `SHOOT` job status and photo selection in PostgreSQL. If `bookings.status` transitions to `SHOT`/`PHOTOS_SELECTED` later, update this check together.)_
- **Success response (`201 Created`):**
  - `payment`: created payment session with `status: "pending"` and signed VNPay `gatewayUrl`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing/invalid `bookingId`, `phase`, or external `returnPath` (`fields`).
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — caller is not `customer` or does not own `bookingId` (S4).
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `INVALID_STATUS` — booking status, payment status, shoot progress, or photo selection does not allow this payment phase (R6).

### Examples

#### 201 Created (`customer2` creates deposit payment session for seeded `GS-1021`)

```http
POST /api/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{
  "bookingId": "GS-1021",
  "phase": "deposit",
  "returnPath": "/lich-chup-cua-toi"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "payment": {
    "id": "…",
    "bookingId": "GS-1021",
    "phase": "deposit",
    "amount": 207000,
    "status": "pending",
    "gatewayUrl": "…",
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

#### 403 FORBIDDEN (S4 — customer tries to pay another customer's booking)

```http
POST /api/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "bookingId": "GS-1021",
  "phase": "deposit"
}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không có quyền thanh toán cho booking này"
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

#### 409 INVALID_STATUS (Deposit requested on an already-paid booking)

```http
POST /api/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "bookingId": "GS-1023",
  "phase": "deposit"
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "INVALID_STATUS",
    "message": "Booking này không ở trạng thái chờ thanh toán cọc 30%"
  }
}
```

---

## `GET /api/payments/{id}`

Return details of one payment session so the return screen can display the payment result.

- **Who may call:** `customer` (owner only), `admin`.
- **Path parameters:**
  - `id` (string, required) — payment ID.
- **Query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `payment`: payment object with `bookingStatus`, `paymentStatus`, `packageName`, `failureReason`.
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — caller does not own this payment's booking (S4).
  - `404` `NOT_FOUND` — payment does not exist.

### Examples

#### 200 OK (Linh reads seeded payment `pay-1023-deposit-1`)

```http
GET /api/payments/pay-1023-deposit-1
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "payment": {
    "id": "pay-1023-deposit-1",
    "bookingId": "GS-1023",
    "packageName": "Gói Chân dung / CV",
    "phase": "deposit",
    "amount": 207000,
    "status": "succeeded",
    "bookingStatus": "BOOKED",
    "paymentStatus": "FULLY_PAID",
    "failureReason": null,
    "returnPath": "/lich-chup-cua-toi",
    "createdAt": "…",
    "completedAt": "…"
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

## `POST /api/payments/vnpay-return`

Verify the VNPay sandbox Return URL parameters and apply the confirmed payment outcome (rules **R3**, **R4**, **R6**, **R8**, **S4**):

- **Signature & amount verification (R8 / R3):**
  - Recomputes the HMAC-SHA512 digest of all sorted `vnp_*` parameters (excluding `vnp_SecureHash` and `vnp_SecureHashType`) using `VNP_HASH_SECRET` and compares in constant time. Missing or invalid signature returns `400 INVALID_SIGNATURE` and changes nothing.
  - Checks `vnp_TmnCode` matches `VNP_TMN_CODE` and `Number(vnp_Amount) === expectedBookingAmount * 100` (where `expectedBookingAmount` is computed on the server from the booking, never trusted from the URL). Mismatch returns `400 INVALID_SIGNATURE` and changes nothing.
- **Idempotency (R8):** If the same confirmed result is submitted again after the payment is already `succeeded`, the server returns `200 OK` with the existing result without mutating booking status, `busy_blocks`, `jobs`, or `reminders`.
- **Failed or cancelled payment (R4 / R8):** If `vnp_ResponseCode !== "00"` (or `vnp_TransactionStatus` is present and `!== "00"`), payment becomes `"cancelled"` (code `24`) or `"failed"` with `failureReason`; booking status, `paymentStatus`, slots, jobs, and reminders remain unchanged.
- **Confirmed deposit (`phase === "deposit"`, code `"00"`, R4):** Inside a transaction, re-checks staff and room clashes against `busy_blocks`.
  - If free: booking moves to `BOOKED` (`Đã đặt lịch`) with `paymentStatus: "DEPOSIT_PAID"`, inserts `busy_blocks` (`kind = "BOOKED"`), assigns staff `jobs`, and creates a `reminders` entry scheduled `settings.reminder_hours_before` hours before the earliest segment.
  - If clashed in the meantime: booking stays `PENDING_DEPOSIT` / `UNPAID`, payment is marked `failed`, and server returns `409 SLOT_CONFLICT` with the Vietnamese clash reason.
- **Confirmed remainder (`phase === "remainder"`, code `"00"`, R6):** Re-verifies shoot completion and photo selection, then updates booking `paymentStatus` to `"FULLY_PAID"`.

- **Who may call:** `customer` (owner of the payment's booking).
- **Request body (`application/json`):**

| Field    | Type   | Required | Limits / rules                                                                                                                           |
| -------- | ------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `params` | object | yes      | Map of string `vnp_*` query parameters returned by VNPay (must include `vnp_TxnRef`, `vnp_Amount`, `vnp_ResponseCode`, `vnp_SecureHash`) |

- **Success response (`200 OK`):**
  - `payment`, `bookingStatus`, `paymentStatus`, and `redirectUrl`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing/malformed `params` or required `vnp_*` fields (`fields`).
  - `400` `INVALID_SIGNATURE` — invalid/tampered `vnp_SecureHash`, wrong `vnp_TmnCode`, or altered `vnp_Amount`.
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — caller does not own this payment's booking (S4).
  - `404` `NOT_FOUND` — `vnp_TxnRef` does not match any payment session.
  - `409` `SLOT_CONFLICT` / `INVALID_STATUS` — resource clash detected when confirming deposit (R4), or booking no longer meets R6 prerequisites.

### Examples

_(As noted above, a valid signed VNPay Return URL requires `VNP_HASH_SECRET` and is produced by VNPay sandbox; the examples below exercise validation and tampered-signature refusals.)_

#### 400 VALIDATION_ERROR (Missing signature and required VNPay fields)

```http
POST /api/payments/vnpay-return
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "params": {
    "vnp_TxnRef": "pay-1023-deposit-1"
  }
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Thiếu tham số xác thực thanh toán từ VNPay",
    "fields": {
      "vnp_Amount": "Thiếu số tiền thanh toán",
      "vnp_ResponseCode": "Thiếu mã kết quả giao dịch",
      "vnp_SecureHash": "Thiếu chữ ký xác thực"
    }
  }
}
```

#### 400 INVALID_SIGNATURE (R8 — tampered signature or altered amount is refused)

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

{
  "error": {
    "code": "INVALID_SIGNATURE",
    "message": "Chữ ký hoặc số tiền thanh toán từ VNPay không hợp lệ"
  }
}
```

## Changes

- 2026-12-01: Initial contract for PA#3 payment flows (`06-payments.md`).
- 2026-12-01: Aligned `GS-1023`/`GS-1024` IDs, `PENDING_DEPOSIT`/`BOOKED`/`DEPOSIT_PAID` codes, `401 UNAUTHENTICATED`, and `409 INVALID_STATUS` with `README.md` and `05-bookings.md`.
- 2026-12-17: PA#4 update — replaced simulated `POST /api/payments/{id}/complete` with `POST /api/payments/vnpay-return` verifying VNPay Return URL HMAC-SHA512 signature and server-computed booking amount (R3, R4, R8); added R6 prerequisite on `remainder` payment (shoot job `DONE` + ≥1 photo selected); switched standalone examples to seeded `GS-1021` (`customer2`), `GS-1023`, and `pay-1023-deposit-1` so the file passes on a fresh seed, with signed gateway return shown via its refusals.
