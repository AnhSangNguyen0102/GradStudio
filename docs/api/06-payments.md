# 06 · Payments (`/api/payments`)

Quản lý luồng thanh toán cọc 30% (bước **G7**) và thanh toán phần còn lại 70% (bước **G9**) qua cổng thanh toán thử nghiệm nội bộ (*test payment gateway*).

- **Base path:** `/api`
- **Xác thực:** `Authorization: Bearer <token>` (bắt buộc trên mọi endpoint trong tài liệu này).
- **Error shape chung:**
  ```json
  {
    "error": {
      "code": "STRING_CODE",
      "message": "Mô tả lỗi dễ hiểu bằng tiếng Việt",
      "fields": {
        "fieldName": "Thông báo lỗi cụ thể cho trường (có ở lỗi 400)"
      }
    }
  }
  ```

---

## Bảng endpoint

| Method | Path | Roles | Mô tả |
|---|---|---|---|
| `GET` | `/api/payments` | `customer`, `admin` | Lấy danh sách giao dịch thanh toán |
| `POST` | `/api/payments` | `customer` | Tạo phiên thanh toán (cọc 30% hoặc 70% còn lại) |
| `GET` | `/api/payments/:id` | `customer`, `admin` | Lấy chi tiết một phiên thanh toán |
| `POST` | `/api/payments/:id/complete` | `customer` | Ghi nhận kết quả từ cổng thanh toán thử (`succeeded` / `failed`) |

---

## 1. `GET /api/payments`

- **Ai được gọi:** `customer` (chỉ thấy thanh toán thuộc booking của mình), `admin` (thấy tất cả).
- **Query parameters:**
  - `bookingId` (string, optional): lọc theo mã booking (VD `GS-1023`).
- **Success (`200 OK`):** Trả về `{ "payments": [...] }`. Ở `MOCK_MODE=empty`, `payments` là `[]`.
- **Errors:** `401 UNAUTHENTICATED`, `403 FORBIDDEN` (nếu `staff` gọi).

```http
GET /api/payments?bookingId=GS-1022
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "payments": [
    {
      "id": "…",
      "bookingId": "GS-1022",
      "phase": "deposit",
      "amount": 540000,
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

## 2. `POST /api/payments`

Tạo phiên thanh toán cho đợt cọc 30% (`deposit`) hoặc thanh toán phần còn lại 70% (`remainder`). Server tính `amount` dựa trên giá của booking và trả về `gatewayUrl` là route nội bộ của ứng dụng (VD `/test-payment/:id`) để FE chuyển hướng như cổng thanh toán thật.

- **Ai được gọi:** `customer` (chủ sở hữu booking).
- **Request body (`application/json`):**
  - `bookingId` (string, required, non-empty): mã booking (VD `"GS-1023"`).
  - `phase` (string, required): `"deposit"` hoặc `"remainder"`.
  - `returnPath` (string, optional, max 200 chars): đường dẫn nội bộ để quay về sau thanh toán; nếu truyền phải bắt đầu bằng `/` và không bắt đầu bằng `//` (mặc định `"/lich-chup-cua-toi"`).
- **Success (`201 Created`):** Trả về đối tượng `payment` vừa tạo với `status: "pending"` và `gatewayUrl`.
- **Errors:**
  - `400 VALIDATION_ERROR`: thiếu hoặc sai định dạng `bookingId`, `phase`, hoặc `returnPath` trỏ ra ngoài ứng dụng (`fields` nêu lỗi từng trường).
  - `401 UNAUTHENTICATED`: thiếu hoặc sai token.
  - `403 FORBIDDEN`: tài khoản không phải `customer` hoặc booking thuộc khách hàng khác.
  - `404 NOT_FOUND`: không tìm thấy booking.
  - `409 CONFLICT`:
    - `DEPOSIT_ALREADY_PAID` / `INVALID_BOOKING_STATUS`: gọi `deposit` khi booking không ở trạng thái `Chờ cọc 30%`.
    - `REMAINDER_NOT_READY`: gọi `remainder` khi booking chưa `Đã đặt lịch` hoặc đã thanh toán đủ 70%.

### Ví dụ 2a — Tạo phiên thanh toán cọc 30% thành công

```http
POST /api/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "bookingId": "GS-1023",
  "phase": "deposit",
  "returnPath": "/lich-chup-cua-toi"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "payment": {
    "id": "pay-1023-deposit-1",
    "bookingId": "GS-1023",
    "phase": "deposit",
    "amount": 207000,
    "status": "pending",
    "gatewayUrl": "/test-payment/pay-1023-deposit-1",
    "returnPath": "/lich-chup-cua-toi",
    "createdAt": "…"
  }
}
```

### Ví dụ 2b — Lỗi validation (`400`)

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
    "message": "Thông tin thanh toán không hợp lệ.",
    "fields": {
      "bookingId": "Vui lòng chọn booking cần thanh toán.",
      "phase": "Loại thanh toán phải là deposit hoặc remainder.",
      "returnPath": "Đường dẫn quay về phải là đường dẫn nội bộ bắt đầu bằng /."
    }
  }
}
```

### Ví dụ 2c — Booking không tồn tại (`404`)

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
    "message": "Không tìm thấy booking GS-9999."
  }
}
```

---

## 3. `GET /api/payments/:id`

Lấy chi tiết phiên thanh toán để hiển thị trang **Test payment gateway** (kể cả khi mở trực tiếp URL `/test-payment/:id` hoặc tải lại trang) và để đọc kết quả khi quay lại ứng dụng.

- **Ai được gọi:** `customer` (chủ sở hữu) hoặc `admin`.
- **Path parameters:** `id` (string, required) — mã phiên thanh toán.
- **Success (`200 OK`):** Trả về `{ "payment": { ... } }`.
- **Errors:** `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### Ví dụ 3a — Lấy phiên thanh toán hợp lệ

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
    "packageName": "Gói Chân dung/CV",
    "phase": "deposit",
    "amount": 207000,
    "status": "pending",
    "bookingStatus": "Chờ cọc 30%",
    "failureReason": null,
    "returnPath": "/lich-chup-cua-toi",
    "createdAt": "…",
    "completedAt": null
  }
}
```

### Ví dụ 3b — Không tìm thấy phiên thanh toán (`404`)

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
    "message": "Không tìm thấy phiên thanh toán pay-does-not-exist."
  }
}
```

---

## 4. `POST /api/payments/:id/complete`

Xử lý kết quả thanh toán từ cổng thanh toán thử:
- Nếu `outcome = "failed"`: phiên thanh toán chuyển sang `"failed"`, lưu `failureReason`; trạng thái booking **không đổi** (vẫn là `Chờ cọc 30%` đối với cọc).
- Nếu `outcome = "succeeded"` và `phase = "deposit"`: hệ thống kiểm tra lại lịch nhân sự/phòng trước khi giữ chỗ; nếu hợp lệ thì chuyển booking sang `Đã đặt lịch` và đánh dấu `depositPaid = true`.
- Nếu `outcome = "succeeded"` và `phase = "remainder"`: đánh dấu `remainderPaid = true`.

- **Ai được gọi:** `customer` (chủ sở hữu).
- **Path parameters:** `id` (string, required).
- **Request body (`application/json`):**
  - `outcome` (string, required): `"succeeded"` hoặc `"failed"`.
  - `reason` (string, optional, max 200 chars): lý do khi thất bại (mặc định `"Thanh toán thử thất bại: giao dịch bị từ chối."`).
- **Success (`200 OK`):** Trả về `payment`, `bookingStatus`, và `redirectUrl` để quay về màn hình trước đó kèm tham số kết quả.
- **Errors:**
  - `400 VALIDATION_ERROR`: `outcome` không hợp lệ hoặc `reason` quá 200 ký tự.
  - `401 UNAUTHENTICATED`: thiếu/sai token.
  - `403 FORBIDDEN`: không phải chủ sở hữu booking.
  - `404 NOT_FOUND`: không tìm thấy phiên thanh toán.
  - `409 CONFLICT`: phiên thanh toán đã xử lý trước đó (`PAYMENT_ALREADY_COMPLETED`), hoặc trùng lịch tài nguyên khi xác nhận cọc (`RESOURCE_CLASH`, booking giữ nguyên `Chờ cọc 30%`).

### Ví dụ 4a — Thanh toán cọc thất bại (giữ `Chờ cọc 30%`)

```http
POST /api/payments/pay-1023-deposit-1/complete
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
    "id": "pay-1023-deposit-1",
    "bookingId": "GS-1023",
    "phase": "deposit",
    "amount": 207000,
    "status": "failed",
    "failureReason": "Thẻ thử nghiệm không đủ số dư.",
    "completedAt": "…"
  },
  "bookingStatus": "Chờ cọc 30%",
  "redirectUrl": "/lich-chup-cua-toi?payment=failed&paymentId=pay-1023-deposit-1"
}
```

### Ví dụ 4b — Tạo lại phiên cọc và thanh toán thành công (`Đã đặt lịch`)

```http
POST /api/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "bookingId": "GS-1023",
  "phase": "deposit",
  "returnPath": "/lich-chup-cua-toi"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "payment": {
    "id": "pay-1023-deposit-2",
    "bookingId": "GS-1023",
    "phase": "deposit",
    "amount": 207000,
    "status": "pending",
    "gatewayUrl": "/test-payment/pay-1023-deposit-2",
    "returnPath": "/lich-chup-cua-toi",
    "createdAt": "…"
  }
}
```

```http
POST /api/payments/pay-1023-deposit-2/complete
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
    "id": "pay-1023-deposit-2",
    "bookingId": "GS-1023",
    "phase": "deposit",
    "amount": 207000,
    "status": "succeeded",
    "failureReason": null,
    "completedAt": "…"
  },
  "bookingStatus": "Đã đặt lịch",
  "redirectUrl": "/lich-chup-cua-toi?payment=succeeded&paymentId=pay-1023-deposit-2"
}
```

### Ví dụ 4c — Thanh toán lại một phiên đã hoàn tất (`409`)

```http
POST /api/payments/pay-1023-deposit-2/complete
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
    "code": "PAYMENT_ALREADY_COMPLETED",
    "message": "Phiên thanh toán này đã được xử lý trước đó."
  }
}
```

---

## Changes
- 2026-12-01: Initial contract for PA#3 payment flows (G7 deposit, G9 remainder, test payment gateway).
- 2026-12-01: Aligned `401` error code to `UNAUTHENTICATED` per `docs/api/README.md`.
