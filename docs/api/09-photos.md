# 09 — Preview Photos & Delivery (`/api/bookings/{bookingId}/photos`, `/receive`)

See [README.md](./README.md) for the base path (`/api`), JWT bearer authentication (`Authorization: Bearer <token>`), shared error shape, and status codes.

Covers main-flow steps **G8** (staff upload low-res preview photos to a booking) and **G9** (customer opens the booking's gallery, selects up to `maxSelectable` photos, pays the remaining 70%, and presses `Nhận ảnh` once `finalFileUrl` is available), enforcing **R5**, **R6**, **S4**, and **S5**.

## Preview upload limits & security (S5)

- Allowed formats verified by **magic bytes** (first bytes of the file, never trusting file extension or declared `Content-Type`):
  - JPEG (`FF D8 FF`) → served as `image/jpeg`
  - PNG (`89 50 4E 47 0D 0A 1A 0A`) → served as `image/png`
  - WebP (`RIFF....WEBP`) → served as `image/webp`
- Max file size: **5 MB** (`5242880` bytes) per file. Refused files are never left stored on disk.
- Stored under a server-generated random filename inside `UPLOAD_DIR` (outside `server/src/`); client filenames such as `../../index.js` are never used as disk paths.
- Optional `caption`: max **120** characters.
- Preview image files are served only through the authenticated `GET /api/bookings/{bookingId}/photos/{photoId}/file` endpoint with `Content-Type: image/...` and `X-Content-Type-Options: nosniff` (never served as HTML, never exposed publicly without auth — S4 & S5).

_(Handoff note for Sang's story seed: standalone per-file examples below assume seeded booking `GS-1023` owned by `u-linh` and assigned to `u-tuan` with seeded preview photos `ph-1023-1`..`ph-1023-3`. Because `GS-1023` starts without `finalFileUrl` on a fresh seed, the `/receive` section first sets `finalFileUrl` via `PATCH /api/bookings/GS-1023/delivery-link` as `thao` so `09-photos.md` passes both standalone on a fresh seed and sequentially after `05-bookings.md`.)_

---

## `GET /api/bookings/{bookingId}/photos`

Return gallery summary and preview photos for a booking (steps **G8**, **G9**).

- **Who may call:** `customer` (owner only), `staff` (assigned to a segment of this booking only), `admin`.
- **Path parameters:**
  - `bookingId` (string, required) — booking code (e.g. `GS-1023`, `GS-1024`).
- **Query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `bookingId`, `bookingStatus` (`PENDING_DEPOSIT` | `BOOKED` | `COMPLETED` | `CANCELLED`), `paymentStatus` (`UNPAID` | `DEPOSIT_PAID` | `FULLY_PAID`), `packageName`, `maxSelectable` (integer from package `editedPhotos`, e.g. `30`), `selectedCount`, `selectionLocked`, `remainingAmount`, `finalFileUrl`, `finalFileNote`, and `photos` (each item's `url` points to `/api/bookings/{bookingId}/photos/{photoId}/file`).
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — caller does not own or is not assigned to `bookingId` (S4).
  - `404` `NOT_FOUND` — booking does not exist.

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
  "finalFileUrl": …,
  "finalFileNote": …,
  "photos": [
    {
      "id": "ph-1023-1",
      "bookingId": "GS-1023",
      "url": "/api/bookings/GS-1023/photos/ph-1023-1/file",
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

Upload a preview photo to a booking (step **G8**, rules **S4**, **S5**).

- **Who may call:** `staff` (assigned to this booking) or `admin`.
- **Path parameters:**
  - `bookingId` (string, required) — booking code.
- **Request body (`multipart/form-data`):**
  - `file` (file, required) — real JPEG, PNG, or WebP verified by magic bytes, max `5 MB` (`5242880` bytes).
  - `caption` (string, optional) — max `120` chars.
- **Business rules:**
  - Booking must be in `BOOKED` status; returns `409 INVALID_STATUS` if `PENDING_DEPOSIT`, `COMPLETED`, or `CANCELLED`.
  - Files exceeding 5 MB or failing magic-byte verification are rejected with `400 VALIDATION_ERROR` and never kept in `UPLOAD_DIR`.
- **Success response (`201 Created`):**
  - `photo`: created preview photo metadata with protected `url`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing `file`, invalid magic bytes / unsupported file type, file > 5 MB, or `caption` > 120 chars (`fields`).
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — `customer` or unassigned `staff` (S4).
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `INVALID_STATUS` — booking is not `BOOKED`.

### Examples

#### 201 Created (Staff Tuấn uploads preview photo to seeded GS-1023)

```sh
curl -i -X POST http://localhost:3001/api/bookings/GS-1023/photos \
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
    "bookingId": "GS-1023",
    "url": "…",
    "filename": "preview-new.png",
    "caption": "Chụp chân dung sân vườn",
    "selected": false,
    "uploadedBy": "Tuấn",
    "createdAt": "…"
  }
}
```

#### 400 VALIDATION_ERROR (Wrong file type / magic bytes)

```sh
curl -i -X POST http://localhost:3001/api/bookings/GS-1023/photos \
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
curl -i -X POST http://localhost:3001/api/bookings/GS-1023/photos \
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

## `GET /api/bookings/{bookingId}/photos/{photoId}/file`

Stream a stored preview image file to an authorized caller (rules **S4**, **S5**).

- **Who may call:** `customer` (owner of `bookingId`), `staff` (assigned to `bookingId`), or `admin`.
- **Path parameters:**
  - `bookingId` (string, required) — booking code.
  - `photoId` (string, required) — preview photo ID belonging to `bookingId`.
- **Query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - Raw image bytes with `Content-Type: image/jpeg`, `image/png`, or `image/webp` and `X-Content-Type-Options: nosniff`.
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or invalid JWT (S4).
  - `403` `FORBIDDEN` — caller does not own or is not assigned to `bookingId` (S4).
  - `404` `NOT_FOUND` — booking or photo does not exist.

### Examples

#### 200 OK (Owner Linh opens preview image `ph-1023-1` of `GS-1023`)

```http
GET /api/bookings/GS-1023/photos/ph-1023-1/file
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: image/webp
```

#### 401 UNAUTHENTICATED (S4 — anonymous caller cannot open preview file)

```http
GET /api/bookings/GS-1023/photos/ph-1023-1/file
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Vui lòng đăng nhập để xem ảnh preview"
  }
}
```

#### 403 FORBIDDEN (S4 — `customer2` cannot open Linh's preview file)

```http
GET /api/bookings/GS-1023/photos/ph-1023-1/file
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không có quyền xem ảnh của booking này"
  }
}
```

---

## `PUT /api/bookings/{bookingId}/photos/selection`

Save the customer's chosen preview photos for editing (step **G9**, rule **R5**).

- **Who may call:** `customer` (owner only).
- **Path parameters:**
  - `bookingId` (string, required) — booking code.
- **Request body (`application/json`):**

| Field      | Type     | Required | Limits / rules                                                 |
| ---------- | -------- | -------- | -------------------------------------------------------------- |
| `photoIds` | string[] | yes      | 1 to `maxSelectable` unique photo IDs belonging to `bookingId` |

- **Business rules:**
  - Booking must be `BOOKED` and not `selectionLocked`.
  - Only preview photos belonging to `bookingId` may be selected, never exceeding `packages.edited_photos` (R5).
- **Success response (`200 OK`):**
  - `{ "bookingId", "selectedCount", "maxSelectable", "selectedPhotoIds" }`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — empty list, exceeds `maxSelectable`, duplicate IDs, or IDs not in `bookingId` (`fields.photoIds`).
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — caller does not own `bookingId` (S4, R5).
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `INVALID_STATUS` — booking is not `BOOKED`.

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

Confirm receipt of the final edited photos (`Nhận ảnh`), transitioning the booking status to `COMPLETED` (`Hoàn thành`) (step **G9**, rule **R6**).

- **Who may call:** `customer` (owner only).
- **Path parameters:**
  - `bookingId` (string, required) — booking code.
- **Query parameters:** none.
- **Request body:** `{}` or empty.
- **Business rules:**
  - Requires `paymentStatus === "FULLY_PAID"` (returns `409 REMAINDER_UNPAID` otherwise).
  - Requires `finalFileUrl` to be present (returns `409 FINAL_FILE_NOT_READY` otherwise).
  - Booking must be `BOOKED` — returns `409 INVALID_STATUS` if `PENDING_DEPOSIT`, `COMPLETED`, or `CANCELLED`.
- **Success response (`200 OK`):**
  - `booking`: `{ "id", "status": "COMPLETED", "paymentStatus": "FULLY_PAID", "finalFileUrl", "receivedAt" }`.
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — caller does not own `bookingId` (S4).
  - `404` `NOT_FOUND` — booking does not exist.
  - `409` `REMAINDER_UNPAID` / `FINAL_FILE_NOT_READY` / `INVALID_STATUS`.

### Examples

#### Setup (Admin Thảo ensures final delivery link is attached on GS-1023 for standalone runs)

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

#### 409 INVALID_STATUS (R6 — receiving an already-completed booking is refused)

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
    "code": "INVALID_STATUS",
    "message": "Booking này đã hoàn thành trước đó"
  }
}
```

## Changes

- 2026-12-01: Initial contract for PA#3 preview upload, gallery selection, and delivery receipt (`09-photos.md`).
- 2026-12-01: Aligned `GS-1023`/`GS-1024` states, `BOOKED`/`COMPLETED`/`FULLY_PAID` codes, `401 UNAUTHENTICATED`, and `finalFileUrl` from `05-bookings.md` with `README.md` and `05-bookings.md`.
- 2026-12-17: PA#4 update — added authenticated `GET /api/bookings/{bookingId}/photos/{photoId}/file` endpoint and S5 magic-byte / `UPLOAD_DIR` / `X-Content-Type-Options: nosniff` rules; switched upload examples from `GS-1024` to seeded `GS-1023`, added setup `PATCH /api/bookings/GS-1023/delivery-link` before `/receive`, and used post-receive `409 INVALID_STATUS` so `09-photos.md` runs standalone on a fresh seed as well as sequentially.
