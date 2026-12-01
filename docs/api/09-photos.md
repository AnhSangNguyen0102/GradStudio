# 09 — Preview Photos & Delivery (`/api/bookings/{bookingId}/photos`, `/receive`)

See [README.md](./README.md) for the base path (`/api`), bearer token format (`token-<userId>`), shared error shape, status codes, and mock modes.

Covers PA#3 main-flow steps **G8** (staff upload low-res preview photos to a booking) and **G9** (customer opens the booking's gallery, selects up to `maxSelectable` photos, pays the remaining 70%, and presses `Nhận ảnh` once `finalFileUrl` is available).

## Preview upload limits (enforced by both client and server)

- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`.
- Max file size: **5 MB** (`5242880` bytes) per file.
- Optional `caption`: max **120** characters.

---

## `GET /api/bookings/{bookingId}/photos`

Return gallery summary and preview photos for a booking (steps **G8**, **G9**).

- **Who may call:** `customer` (owner only), `staff` (assigned to a segment of this booking only), `admin`.
- **Path parameters:**
  - `bookingId` (string, required) — booking code (e.g. `GS-1023`, `GS-1024`).
- **Query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `bookingId`, `bookingStatus` (`PENDING_DEPOSIT` | `BOOKED` | `COMPLETED` | `CANCELLED`), `paymentStatus` (`UNPAID` | `DEPOSIT_PAID` | `FULLY_PAID`), `packageName`, `maxSelectable` (integer from package `editedPhotos`, e.g. `30`), `selectedCount`, `selectionLocked`, `remainingAmount`, `finalFileUrl`, `finalFileNote`, and `photos` (`[]` in `MOCK_MODE=empty`).
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller does not own or is not assigned to `bookingId`.
  - `404` `NOT_FOUND` — booking does not exist.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Customer Linh opens gallery for seeded booking GS-1023)

```http
GET /api/bookings/GS-1023/photos
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "bookingId": "GS-1023",
  "bookingStatus": "BOOKED",
  "paymentStatus": "FULLY_PAID",
  "packageName": "Gói Chân dung / CV",
  "maxSelectable": 10,
  "selectedCount": 2,
  "selectionLocked": false,
  "remainingAmount": 483000,
  "finalFileUrl": "https://files.gradstudio.test/deliveries/GS-1023-final.zip",
  "finalFileNote": "Đủ 10 ảnh chỉnh sửa độ phân giải cao. Link lưu trữ trong 30 ngày.",
  "photos": [
    {
      "id": "ph-1023-1",
      "bookingId": "GS-1023",
      "url": "…",
      "filename": "preview-01.webp",
      "caption": "Chân dung ánh sáng tự nhiên",
      "selected": true,
      "uploadedBy": "Tuấn",
      "createdAt": "…"
    },
    …
  ]
}
```

#### 404 NOT_FOUND

```http
GET /api/bookings/GS-9999/photos
Authorization: Bearer {{token:linh}}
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

## `POST /api/bookings/{bookingId}/photos`

Upload a preview photo to a booking (step **G8**).

- **Who may call:** `staff` (assigned to this booking) or `admin`.
- **Path parameters:**
  - `bookingId` (string, required) — booking code.
- **Request body (`multipart/form-data`):**
  - `file` (file, required) — JPEG, PNG, or WebP, max `5 MB` (`5242880` bytes).
  - `caption` (string, optional) — max `120` chars.
- **Business rules:**
  - Booking must be in `BOOKED` status; returns `409 INVALID_STATUS` if `PENDING_DEPOSIT`, `COMPLETED`, or `CANCELLED`.
- **Success response (`201 Created`):**
  - `photo`: created preview photo metadata.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing `file`, unsupported file type, file > 5 MB, or `caption` > 120 chars (`fields`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — `customer` or unassigned `staff`.
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `INVALID_STATUS` — booking is not `BOOKED`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 201 Created (Staff Tuấn uploads preview photo to GS-1024)

```sh
curl -i -X POST http://localhost:3001/api/bookings/GS-1024/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "caption=Chụp chân dung sân vườn" \
  -F "file=@{{file:preview-new.png:120KB}};type=image/png"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "photo": {
    "id": "…",
    "bookingId": "GS-1024",
    "url": "…",
    "filename": "preview-new.png",
    "caption": "Chụp chân dung sân vườn",
    "selected": false,
    "uploadedBy": "Tuấn",
    "createdAt": "…"
  }
}
```

#### 400 VALIDATION_ERROR (Wrong file type)

```sh
curl -i -X POST http://localhost:3001/api/bookings/GS-1024/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:not-an-image.pdf:20KB}};type=application/pdf"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Tệp ảnh preview chưa hợp lệ",
    "fields": {
      "file": "Chỉ chấp nhận tệp ảnh JPEG, PNG hoặc WebP"
    }
  }
}
```

#### 400 VALIDATION_ERROR (File exceeds 5 MB)

```sh
curl -i -X POST http://localhost:3001/api/bookings/GS-1024/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:too-big.png:6MB}};type=image/png"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Tệp ảnh preview vượt quá giới hạn dung lượng",
    "fields": {
      "file": "Dung lượng ảnh không được vượt quá 5 MB"
    }
  }
}
```

---

## `PUT /api/bookings/{bookingId}/photos/selection`

Save the customer's chosen preview photos for editing (step **G9**).

- **Who may call:** `customer` (owner only).
- **Path parameters:**
  - `bookingId` (string, required) — booking code.
- **Request body (`application/json`):**

| Field      | Type     | Required | Limits / rules                                                             |
| ---------- | -------- | -------- | -------------------------------------------------------------------------- |
| `photoIds` | string[] | yes      | 1 to `maxSelectable` unique photo IDs belonging to `bookingId`             |

- **Business rules:**
  - Booking must be `BOOKED` and not `selectionLocked`.
- **Success response (`200 OK`):**
  - `{ "bookingId", "selectedCount", "maxSelectable", "selectedPhotoIds" }`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — empty list, exceeds `maxSelectable`, duplicate IDs, or IDs not in `bookingId` (`fields.photoIds`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller does not own `bookingId`.
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `INVALID_STATUS` — booking is not `BOOKED`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Customer Linh saves selection on GS-1023)

```http
PUT /api/bookings/GS-1023/photos/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "photoIds": ["ph-1023-1", "ph-1023-2"]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "bookingId": "GS-1023",
  "selectedCount": 2,
  "maxSelectable": 10,
  "selectedPhotoIds": ["ph-1023-1", "ph-1023-2"]
}
```

#### 400 VALIDATION_ERROR (Empty selection)

```http
PUT /api/bookings/GS-1023/photos/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "photoIds": []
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
      "photoIds": "Vui lòng chọn ít nhất 1 ảnh để chỉnh sửa"
    }
  }
}
```

---

## `POST /api/bookings/{bookingId}/receive`

Confirm receipt of the final edited photos (`Nhận ảnh`), transitioning the booking status to `COMPLETED` (`Hoàn thành`) (step **G9**).

- **Who may call:** `customer` (owner only).
- **Path parameters:**
  - `bookingId` (string, required) — booking code.
- **Query parameters:** none.
- **Request body:** `{}` or empty.
- **Business rules:**
  - Requires `paymentStatus === "FULLY_PAID"` (returns `409 REMAINDER_UNPAID` otherwise).
  - Requires `finalFileUrl` to be present (returns `409 FINAL_FILE_NOT_READY` otherwise).
  - Booking must not already be `COMPLETED` or `CANCELLED` (returns `409 INVALID_STATUS`).
- **Success response (`200 OK`):**
  - `booking`: `{ "id", "status": "COMPLETED", "paymentStatus": "FULLY_PAID", "finalFileUrl", "receivedAt" }`.
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller does not own `bookingId`.
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `REMAINDER_UNPAID` / `FINAL_FILE_NOT_READY` / `INVALID_STATUS`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 409 REMAINDER_UNPAID (GS-1024 only has 30% deposit paid)

```http
POST /api/bookings/GS-1024/receive
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "REMAINDER_UNPAID",
    "message": "Vui lòng thanh toán 70% còn lại trước khi nhận ảnh"
  }
}
```

#### 200 OK (Linh presses Nhận ảnh on GS-1023 after 70% paid and delivery link added)

```http
POST /api/bookings/GS-1023/receive
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "id": "GS-1023",
    "status": "COMPLETED",
    "paymentStatus": "FULLY_PAID",
    "finalFileUrl": "https://files.gradstudio.test/deliveries/GS-1023-final.zip",
    "receivedAt": "…"
  }
}
```

## Changes

- 2026-12-01: Initial contract for PA#3 preview upload, gallery selection, and delivery receipt (`09-photos.md`).
- 2026-12-01: Aligned `GS-1023`/`GS-1024` states, `BOOKED`/`COMPLETED`/`FULLY_PAID` codes, `401 UNAUTHENTICATED`, and `finalFileUrl` from `05-bookings.md` with `README.md` and `05-bookings.md`.
