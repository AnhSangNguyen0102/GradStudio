# 05 — Bookings (`/api/bookings`)

See [README.md](./README.md) for the base path (`/api`), bearer token format (`token-<userId>`), shared error shape, status codes, and mock modes.

Covers PA#3 main-flow steps **G6** (admin creates a booking linked to an agreed conversation) and **G10** (admin views bookings with payment status, reschedules with clash re-check, cancels a booking, and adds the final photo file link). The read endpoints (`GET /api/bookings` and `GET /api/bookings/{id}`) are shared with customer screens (**G7**, **G9**) and staff screens (**G8**).

## Status codes

### Booking `status` (matches `client/src/components/StatusBadge.jsx`)

| Code              | Vietnamese display label | Meaning                                                                    |
| ----------------- | ------------------------ | -------------------------------------------------------------------------- |
| `PENDING_DEPOSIT` | `Chờ cọc 30%`            | Created after customer agreed in chat; does **not** hold the slot yet      |
| `BOOKED`          | `Đã đặt lịch`            | 30% deposit succeeded and resources were re-checked; slot is held          |
| `COMPLETED`       | `Hoàn thành`             | 70% remainder paid, final file link added, and customer pressed `Nhận ảnh` |
| `CANCELLED`       | `Đã hủy`                 | Cancelled by Admin; held slots and staff assignments are released          |

### Booking `paymentStatus`

| Code           | Vietnamese display label | Meaning                                           |
| -------------- | ------------------------ | ------------------------------------------------- |
| `UNPAID`       | `Chưa cọc`               | Neither deposit nor remainder has been paid       |
| `DEPOSIT_PAID` | `Đã cọc 30%`             | 30% deposit paid; 70% remainder still unpaid      |
| `FULLY_PAID`   | `Đã thanh toán 100%`     | Both 30% deposit and 70% remainder have been paid |

## Seeded bookings assumed by examples

- `GS-1023`: Pre-existing `BOOKED` booking owned by `u-linh` (assigned to `u-tuan` in `room-b`, `pkg-chan-dung-cv`, `paymentStatus: "FULLY_PAID"`). Exists on a freshly started mock so direct routes such as `/bookings/GS-1023` open cleanly for `linh`, `tuan`, and `thao`; also used for G10 reschedule and delivery-link examples.
- `GS-1022`: Pre-existing `BOOKED` booking owned by `u-ngoc` (`Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)`, `pkg-ky-yeu-lop-tron-goi`). Used to verify `403 FORBIDDEN` ownership checks and G10 cancellation.
- `GS-1024`: Created by `POST /api/bookings` from `conv-linh-01` (agreed in `03-chat.md`) and intentionally left untouched in `PENDING_DEPOSIT` so `06-payments.md` → `09-photos.md` can walk it through deposit payment, reminders, staff jobs, gallery selection, 70% payment, and `Nhận ảnh`.

---

## `GET /api/bookings`

List bookings with their status and payment status (steps **G7**, **G10**). Customers see only their own bookings; Admin sees all bookings.

- **Who may call:** `customer`, `admin`.
- **Query parameters:**
  - `status` (string, optional) — `PENDING_DEPOSIT`, `BOOKED`, `COMPLETED`, or `CANCELLED`.
  - `paymentStatus` (string, optional) — `UNPAID`, `DEPOSIT_PAID`, or `FULLY_PAID`.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `bookings`: array of booking objects (`[]` in `MOCK_MODE=empty`).
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `status` or `paymentStatus` filter (`fields`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not `customer` or `admin`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Example

```http
GET /api/bookings
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "bookings": [
    {
      "id": "GS-1023",
      "conversationId": "conv-linh-prev",
      "customerId": "u-linh",
      "customerName": "Nguyễn Thùy Linh",
      "serviceId": "srv-chan-dung",
      "packageId": "pkg-chan-dung-cv",
      "packageName": "Gói Chân dung / CV",
      "editedPhotos": 10,
      "shootType": "Chân dung/CV",
      "extraIds": [],
      "extras": [],
      "date": "2026-10-25",
      "segments": [
        {
          "type": "SHOOT",
          "startTime": "09:00",
          "endTime": "10:00",
          "staffId": "u-tuan",
          "staffName": "Tuấn",
          "roomId": "room-b",
          "roomName": "Phòng B"
        }
      ],
      "totalPrice": 690000,
      "depositAmount": 207000,
      "remainingAmount": 483000,
      "status": "BOOKED",
      "paymentStatus": "FULLY_PAID",
      "finalFileUrl": null,
      "finalFileNote": null,
      "cancelReason": null,
      "createdAt": "…",
      "updatedAt": "…"
    },
    …
  ]
}
```

---

## `GET /api/bookings/{id}`

Return details of a single booking (steps **G7**, **G8**, **G9**, **G10**).

- **Who may call:** `customer` (owner only), `staff` (assigned to a segment only), `admin` (all).
- **Path parameters:**
  - `id` (string, required) — booking code (e.g. `GS-1023`, `GS-1024`).
- **Query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `booking`: single booking object.
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller does not own or is not assigned to this booking.
  - `404` `NOT_FOUND` — booking does not exist.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Customer Linh loads seeded booking GS-1023)

```http
GET /api/bookings/GS-1023
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "id": "GS-1023",
    "conversationId": "conv-linh-prev",
    "customerId": "u-linh",
    "customerName": "Nguyễn Thùy Linh",
    "serviceId": "srv-chan-dung",
    "packageId": "pkg-chan-dung-cv",
    "packageName": "Gói Chân dung / CV",
    "editedPhotos": 10,
    "shootType": "Chân dung/CV",
    "extraIds": [],
    "extras": [],
    "date": "2026-10-25",
    "segments": [
      {
        "type": "SHOOT",
        "startTime": "09:00",
        "endTime": "10:00",
        "staffId": "u-tuan",
        "staffName": "Tuấn",
        "roomId": "room-b",
        "roomName": "Phòng B"
      }
    ],
    "totalPrice": 690000,
    "depositAmount": 207000,
    "remainingAmount": 483000,
    "status": "BOOKED",
    "paymentStatus": "FULLY_PAID",
    "finalFileUrl": null,
    "finalFileNote": null,
    "cancelReason": null,
    "createdAt": "…",
    "updatedAt": "…"
  }
}
```

#### 403 FORBIDDEN (Customer attempts to open another customer's booking)

```http
GET /api/bookings/GS-1022
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền xem lịch chụp này"}}
```

#### 404 NOT_FOUND

```http
GET /api/bookings/GS-9999
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy lịch chụp GS-9999"}}
```

---

## `POST /api/bookings`

Create a booking linked to an agreed conversation (step **G6**).

- **Who may call:** `admin` only.
- **Path / query parameters:** none.
- **Request body (`application/json`):**

| Field            | Type     | Required | Limits / rules                                                        |
| ---------------- | -------- | -------- | --------------------------------------------------------------------- |
| `conversationId` | string   | yes      | ID of a conversation whose status is `AGREED`                         |
| `packageId`      | string   | yes      | Valid package ID from `02-catalog.md` (e.g. `pkg-tot-nghiep-premium`) |
| `shootType`      | string   | yes      | 2–100 characters                                                      |
| `extraIds`       | string[] | no       | Default `[]`; IDs from `GET /api/extras`                              |
| `date`           | string   | yes      | `"YYYY-MM-DD"`                                                        |
| `segments`       | array    | yes      | 1–5 segment objects (same schema as `04-schedule.md`)                 |
| `notes`          | string   | no       | Max 500 characters                                                    |

- **Business rules:**
  - Returns `409 PROPOSAL_NOT_ACCEPTED` if the customer has not accepted a time proposal in `conversationId`.
  - Returns `409 CONFLICT` if a booking already exists for `conversationId`.
  - New booking starts with `status: "PENDING_DEPOSIT"` (`Chờ cọc 30%`) and `paymentStatus: "UNPAID"`; it does **not** hold the slot until deposit succeeds.
- **Success response (`201 Created`):**
  - `booking`: created booking object.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing or invalid fields (`fields`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — non-admin attempts to create a booking.
  - `404` `NOT_FOUND` — `conversationId` or `packageId` does not exist.
  - `409` `PROPOSAL_NOT_ACCEPTED` / `CONFLICT` — conversation not yet agreed or already has a booking.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 409 PROPOSAL_NOT_ACCEPTED (Customer has not agreed yet)

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-ngoc-01",
  "packageId": "pkg-ky-yeu-lop-tron-goi",
  "shootType": "Kỷ yếu lớp",
  "extraIds": [],
  "date": "2026-10-26",
  "segments": [
    {
      "type": "SHOOT",
      "startTime": "08:00",
      "endTime": "11:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "PROPOSAL_NOT_ACCEPTED", "message": "Không thể tạo booking vì khách hàng chưa đồng ý khung giờ đề xuất trong hội thoại"}}
```

#### 403 FORBIDDEN (Customer attempts to create a booking directly)

```http
POST /api/bookings
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": ["ext-makeup"],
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

#### Setup for the next example (Admin Thảo proposes a time, Linh agrees; see `03-chat.md`)

```http
POST /api/conversations/conv-linh-01/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": ["ext-makeup"],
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
  "note": "09:00 bị trùng vì Mai bận 08:00–12:00. Studio đề xuất trang điểm 13:00–14:00 với Mai và chụp 14:00–16:00 với Tuấn tại Phòng B."
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "proposal": {
    "id": "prop-linh-01",
    "conversationId": "conv-linh-01",
    "packageId": "pkg-tot-nghiep-premium",
    "packageName": "Gói Tốt nghiệp Premium",
    "shootType": "Tốt nghiệp cá nhân",
    "extraIds": ["ext-makeup"],
    "extras": [{"id": "ext-makeup", "name": "Makeup & làm tóc"}],
    "date": "2026-10-24",
    "segments": [
      {
        "type": "MAKEUP",
        "startTime": "13:00",
        "endTime": "14:00",
        "staffId": "u-mai",
        "staffName": "Mai",
        "roomId": null,
        "roomName": null
      },
      {
        "type": "SHOOT",
        "startTime": "14:00",
        "endTime": "16:00",
        "staffId": "u-tuan",
        "staffName": "Tuấn",
        "roomId": "room-b",
        "roomName": "Phòng B"
      }
    ],
    "totalPrice": 1800000,
    "depositAmount": 540000,
    "remainingAmount": 1260000,
    "note": "09:00 bị trùng vì Mai bận 08:00–12:00. Studio đề xuất trang điểm 13:00–14:00 với Mai và chụp 14:00–16:00 với Tuấn tại Phòng B.",
    "status": "PENDING",
    "respondedAt": null,
    "createdAt": "…"
  },
  "message": {
    "id": "…",
    "senderId": "u-thao",
    "senderName": "Thảo",
    "senderRole": "admin",
    "type": "PROPOSAL",
    "content": "09:00 bị trùng vì Mai bận 08:00–12:00. Studio đề xuất trang điểm 13:00–14:00 với Mai và chụp 14:00–16:00 với Tuấn tại Phòng B.",
    "proposalId": "prop-linh-01",
    "createdAt": "…"
  },
  "conversationStatus": "CONSULTING"
}
```

```http
PATCH /api/conversations/conv-linh-01/proposals/prop-linh-01
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "decision": "ACCEPTED",
  "note": "Mình đồng ý khung giờ 13:00 trang điểm và 14:00 chụp nhé!"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "proposal": {
    "id": "prop-linh-01",
    "conversationId": "conv-linh-01",
    "status": "ACCEPTED",
    "respondedAt": "…",
    …
  },
  "message": {
    "id": "…",
    "senderId": "u-linh",
    "senderName": "Nguyễn Thùy Linh",
    "senderRole": "customer",
    "type": "PROPOSAL_RESPONSE",
    "content": "Mình đồng ý khung giờ 13:00 trang điểm và 14:00 chụp nhé!",
    "proposalId": "prop-linh-01",
    "createdAt": "…"
  },
  "conversationStatus": "AGREED",
  "canCreateBooking": true,
  "createBookingBlockedReason": null
}
```

#### 201 Created (Admin Thảo creates booking GS-1024 after Linh agreed)

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": ["ext-makeup"],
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
  "notes": "Khách chọn trang điểm nhẹ tông tự nhiên."
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "booking": {
    "id": "GS-1024",
    "conversationId": "conv-linh-01",
    "customerId": "u-linh",
    "customerName": "Nguyễn Thùy Linh",
    "serviceId": "srv-tot-nghiep",
    "packageId": "pkg-tot-nghiep-premium",
    "packageName": "Gói Tốt nghiệp Premium",
    "editedPhotos": 30,
    "shootType": "Tốt nghiệp cá nhân",
    "extraIds": ["ext-makeup"],
    "extras": [{"id": "ext-makeup", "name": "Makeup & làm tóc"}],
    "date": "2026-10-24",
    "segments": [
      {
        "type": "MAKEUP",
        "startTime": "13:00",
        "endTime": "14:00",
        "staffId": "u-mai",
        "staffName": "Mai",
        "roomId": null,
        "roomName": null
      },
      {
        "type": "SHOOT",
        "startTime": "14:00",
        "endTime": "16:00",
        "staffId": "u-tuan",
        "staffName": "Tuấn",
        "roomId": "room-b",
        "roomName": "Phòng B"
      }
    ],
    "totalPrice": 1800000,
    "depositAmount": 540000,
    "remainingAmount": 1260000,
    "status": "PENDING_DEPOSIT",
    "paymentStatus": "UNPAID",
    "finalFileUrl": null,
    "finalFileNote": null,
    "cancelReason": null,
    "createdAt": "…",
    "updatedAt": "…"
  }
}
```

---

## `PATCH /api/bookings/{id}/reschedule`

Change a booking's date/time after re-checking staff and room availability (step **G10**).

- **Who may call:** `admin` only.
- **Path parameters:**
  - `id` (string, required) — booking code.
- **Request body (`application/json`):**

| Field      | Type   | Required | Limits / rules                                        |
| ---------- | ------ | -------- | ----------------------------------------------------- |
| `date`     | string | yes      | `"YYYY-MM-DD"`                                        |
| `segments` | array  | yes      | 1–5 segment objects (same schema as `04-schedule.md`) |
| `reason`   | string | yes      | Trimmed 3–500 characters                              |

- **Business rules:**
  - Re-checks resources at the new time (excluding this booking's own current segments). On a clash, returns `409 SLOT_CONFLICT` with the reason in Vietnamese (the UI calls `POST /api/schedule/check` first to show detailed conflicts and suggestions).
  - Returns `409 INVALID_STATUS` if the booking is already `COMPLETED` or `CANCELLED`.
  - Updates linked staff job times when successful; a segment given to another staff member moves the job to them.
  - Moves the booking's reminder (`07-reminders.md`) to the new time and text. It waits to be sent (`"Chờ gửi"`) even if the e-mail for the old time already went out.
- **Success response (`200 OK`):**
  - `booking`: updated booking object.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `date`, `segments`, or `reason` (`fields`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not `admin`.
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `SLOT_CONFLICT` / `INVALID_STATUS` — new slot clashes or booking cannot be modified.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 409 SLOT_CONFLICT (Clashes with Mai's 08:00–12:00 busy block)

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
  "reason": "Khách xin dời sang sáng thứ Bảy."
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "SLOT_CONFLICT", "message": "Không thể đổi lịch: chuyên viên trang điểm Mai bận 08:00–12:00 ngày 24/10/2026"}}
```

#### 200 OK (Admin Thảo reschedules GS-1023 to a free slot)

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
  "reason": "Khách bận buổi sáng nên dời sang 14:00 cùng ngày."
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "id": "GS-1023",
    "date": "2026-10-25",
    "segments": [
      {
        "type": "SHOOT",
        "startTime": "14:00",
        "endTime": "15:00",
        "staffId": "u-tuan",
        "staffName": "Tuấn",
        "roomId": "room-b",
        "roomName": "Phòng B"
      }
    ],
    "status": "BOOKED",
    "updatedAt": "…",
    …
  }
}
```

---

## `PATCH /api/bookings/{id}/cancel`

Cancel a booking, release held slots, and cancel linked staff jobs (step **G10**).

- **Who may call:** `admin` only.
- **Path parameters:**
  - `id` (string, required) — booking code.
- **Request body (`application/json`):**

| Field    | Type   | Required | Limits / rules           |
| -------- | ------ | -------- | ------------------------ |
| `reason` | string | yes      | Trimmed 5–500 characters |

- **Business rules:**
  - The people and the room are free again immediately.
  - Linked staff jobs stay listed with `bookingStatus: "CANCELLED"` and can no longer be updated (`409 INVALID_STATUS` in `08-jobs.md`).
- **Success response (`200 OK`):**
  - `booking`: updated booking object with `status: "CANCELLED"` and `cancelReason`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing or too-short `reason` (`fields.reason`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not `admin`.
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `INVALID_STATUS` — booking is already `COMPLETED` or `CANCELLED`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 400 VALIDATION_ERROR (Empty cancellation reason)

```http
PATCH /api/bookings/GS-1022/cancel
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"reason": ""}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Lý do hủy lịch chưa hợp lệ", "fields": {"reason": "Lý do hủy phải từ 5 đến 500 ký tự"}}}
```

#### 200 OK (Admin Thảo cancels seeded booking GS-1022)

```http
PATCH /api/bookings/GS-1022/cancel
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"reason": "Khách báo hoãn lịch chụp do trùng lịch thi học kỳ."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "id": "GS-1022",
    "status": "CANCELLED",
    "cancelReason": "Khách báo hoãn lịch chụp do trùng lịch thi học kỳ.",
    "updatedAt": "…",
    …
  }
}
```

---

## `PATCH /api/bookings/{id}/delivery-link`

Attach the final edited photo delivery link so the customer can press `Nhận ảnh` in step G9 (step **G10**).

- **Who may call:** `admin` only.
- **Path parameters:**
  - `id` (string, required) — booking code.
- **Request body (`application/json`):**

| Field           | Type   | Required | Limits / rules                           |
| --------------- | ------ | -------- | ---------------------------------------- |
| `finalFileUrl`  | string | yes      | Valid `https://` URL, max 500 characters |
| `finalFileNote` | string | no       | Max 500 characters                       |

- **Business rules:**
  - Allowed when booking is in `BOOKED` status. Returns `409 INVALID_STATUS` if `PENDING_DEPOSIT` or `CANCELLED`.
- **Success response (`200 OK`):**
  - `booking`: updated booking object containing `finalFileUrl` and `finalFileNote`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `finalFileUrl` (`fields.finalFileUrl`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not `admin`.
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `INVALID_STATUS` — booking is `PENDING_DEPOSIT` or `CANCELLED`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 400 VALIDATION_ERROR (Invalid URL)

```http
PATCH /api/bookings/GS-1023/delivery-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "finalFileUrl": "not-a-valid-url",
  "finalFileNote": "Gửi bạn link ảnh."
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Đường dẫn nhận ảnh chưa hợp lệ", "fields": {"finalFileUrl": "Link file ảnh phải bắt đầu bằng https://"}}}
```

#### 200 OK (Admin Thảo adds final file link to GS-1023)

```http
PATCH /api/bookings/GS-1023/delivery-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "finalFileUrl": "https://files.gradstudio.test/deliveries/GS-1023-final.zip",
  "finalFileNote": "Đủ 10 ảnh chỉnh sửa độ phân giải cao. Link lưu trữ trong 30 ngày."
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "id": "GS-1023",
    "status": "BOOKED",
    "paymentStatus": "FULLY_PAID",
    "finalFileUrl": "https://files.gradstudio.test/deliveries/GS-1023-final.zip",
    "finalFileNote": "Đủ 10 ảnh chỉnh sửa độ phân giải cao. Link lưu trữ trong 30 ngày.",
    "updatedAt": "…",
    …
  }
}
```

## Changes

- 2026-12-01: Initial bookings contract — create, list, detail, reschedule, cancel, delivery link (9ed650c). Why: G6, G7, G10.
- 2026-12-21: Reschedule also moves the booking's reminder and reassigns jobs; cancel says what happens to slots and jobs. No request or response field changed. Why: R7 with R4/R9, the reminder must name the right time.
- 2026-12-21: The GS-1024 example first sends the proposal and Linh's agreement. No endpoint, field or rule changed. Why: examples are sent file by file on a fresh seed, where GS-1024 can only be created after the customer agrees (R2).
