# 09 · Preview Photos & Delivery (`/api/bookings/:bookingId/photos`, `/receive`)

Quản lý tải ảnh preview lên booking (bước **G8**), gallery chọn ảnh tối đa theo gói (bước **G9**), và xác nhận **Nhận ảnh** để hoàn thành booking (bước **G9**).

- **Base path:** `/api`
- **Xác thực:** `Authorization: Bearer <token>` (bắt buộc).
- **Giới hạn tệp ảnh preview (client và server cùng kiểm tra):**
  - Định dạng cho phép (`MIME type`): `image/jpeg`, `image/png`, `image/webp`.
  - Dung lượng tối đa: **5 MB** (`5242880` bytes) mỗi tệp.
  - Chú thích `caption`: tối đa **120** ký tự.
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
| `GET` | `/api/bookings/:bookingId/photos` | `customer`, `staff`, `admin` | Lấy thông tin gallery và danh sách ảnh preview của booking |
| `POST` | `/api/bookings/:bookingId/photos` | `staff`, `admin` | Tải ảnh preview lên booking (`multipart/form-data`) |
| `PUT` | `/api/bookings/:bookingId/photos/selection` | `customer` | Lưu danh sách ảnh khách hàng chọn để chỉnh sửa |
| `POST` | `/api/bookings/:bookingId/receive` | `customer` | Bấm `Nhận ảnh` khi đã trả 70% và có link file cuối → `Hoàn thành` |

---

## 1. `GET /api/bookings/:bookingId/photos`

- **Ai được gọi:**
  - `customer`: chỉ xem được booking của chính mình.
  - `staff`: chỉ xem được booking mà mình có công việc được giao.
  - `admin`: xem được mọi booking.
- **Path parameters:** `bookingId` (string, required).
- **Success (`200 OK`):**
  - Trả về thông tin booking phục vụ gallery (`bookingId`, `bookingStatus`, `packageName`, `maxSelectable` — số ảnh tối đa gói cho phép như `30`, `selectedCount`, `selectionLocked`, `remainderAmount`, `remainderPaid`, `finalFileUrl`) và mảng `photos`.
  - Ở `MOCK_MODE=empty`, `photos` là `[]` (thông tin booking bao quanh vẫn trả về đầy đủ).
- **Errors:** `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### Ví dụ 1a — Khách hàng xem gallery của booking `GS-1022`

```http
GET /api/bookings/GS-1022/photos
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "bookingId": "GS-1022",
  "bookingStatus": "Đã đặt lịch",
  "packageName": "Gói Tốt nghiệp Premium",
  "maxSelectable": 30,
  "selectedCount": 1,
  "selectionLocked": false,
  "remainderAmount": 1260000,
  "remainderPaid": false,
  "finalFileUrl": null,
  "photos": [
    {
      "id": "ph-1022-1",
      "bookingId": "GS-1022",
      "url": "…",
      "filename": "preview-01.webp",
      "caption": "Góc toàn cảnh Phòng B",
      "selected": true,
      "uploadedBy": "Tuấn",
      "createdAt": "…"
    },
    …
  ]
}
```

### Ví dụ 1b — Booking không tồn tại (`404`)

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
    "message": "Không tìm thấy booking GS-9999."
  }
}
```

---

## 2. `POST /api/bookings/:bookingId/photos`

Nhân viên (hoặc Admin) tải ảnh preview độ phân giải thấp lên booking.

- **Ai được gọi:** `staff` (được phân công vào booking) hoặc `admin`.
- **Path parameters:** `bookingId` (string, required).
- **Request body (`multipart/form-data`):**
  - `file` (file, required): ảnh `image/jpeg`, `image/png` hoặc `image/webp`, dung lượng `<= 5 MB` (`5242880` bytes).
  - `caption` (string, optional, max 120 chars): mô tả ngắn cho ảnh.
- **Success (`201 Created`):** Trả về `{ "photo": { ... } }`.
- **Errors:**
  - `400 VALIDATION_ERROR`: thiếu tệp `file`, sai định dạng (không phải JPEG/PNG/WebP), quá 5 MB, hoặc `caption` > 120 ký tự (`error.fields`).
  - `401 UNAUTHENTICATED`
  - `403 FORBIDDEN`: `customer` gọi hoặc `staff` không được giao việc trong booking này.
  - `404 NOT_FOUND`: không tìm thấy booking.
  - `409 CONFLICT`: booking chưa `Đã đặt lịch` (đang `Chờ cọc 30%`) hoặc đã `Hoàn thành`.

### Ví dụ 2a — Nhân viên Tuấn tải ảnh preview hợp lệ (`201`)

```sh
curl -i -X POST http://localhost:3001/api/bookings/GS-1022/photos \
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
    "bookingId": "GS-1022",
    "url": "…",
    "filename": "preview-new.png",
    "caption": "Chụp chân dung sân vườn",
    "selected": false,
    "uploadedBy": "Tuấn",
    "createdAt": "…"
  }
}
```

### Ví dụ 2b — Sai loại tệp (`400`)

```sh
curl -i -X POST http://localhost:3001/api/bookings/GS-1022/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:not-an-image.pdf:20KB}};type=application/pdf"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Tệp ảnh preview không hợp lệ.",
    "fields": {
      "file": "Chỉ chấp nhận tệp ảnh JPEG, PNG hoặc WebP."
    }
  }
}
```

### Ví dụ 2c — Quá dung lượng 5 MB (`400`)

```sh
curl -i -X POST http://localhost:3001/api/bookings/GS-1022/photos \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:too-big.png:6MB}};type=image/png"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Tệp ảnh preview vượt quá giới hạn dung lượng.",
    "fields": {
      "file": "Dung lượng ảnh không được vượt quá 5 MB."
    }
  }
}
```

---

## 3. `PUT /api/bookings/:bookingId/photos/selection`

Khách hàng lưu danh sách các ảnh đã chọn trong gallery để nhân viên hậu kỳ.

- **Ai được gọi:** `customer` (chủ sở hữu booking).
- **Path parameters:** `bookingId` (string, required).
- **Request body (`application/json`):**
  - `photoIds` (array of strings, required): danh sách mã ảnh được chọn; tối thiểu **1** ảnh, tối đa **`maxSelectable`** ảnh (VD `30` với *Gói Tốt nghiệp Premium*), không trùng lặp, và mọi mã ảnh phải thuộc booking này.
- **Success (`200 OK`):** Trả về `{ "bookingId", "selectedCount", "maxSelectable", "selectedPhotoIds" }`.
- **Errors:**
  - `400 VALIDATION_ERROR`: `photoIds` rỗng, vượt quá `maxSelectable`, chứa mã trùng hoặc mã không thuộc booking (`error.fields.photoIds`).
  - `401 UNAUTHENTICATED`
  - `403 FORBIDDEN`: không phải chủ sở hữu booking.
  - `404 NOT_FOUND`: không tìm thấy booking.
  - `409 CONFLICT`: booking chưa `Đã đặt lịch` hoặc đã `Hoàn thành`.

### Ví dụ 3a — Lưu danh sách ảnh đã chọn hợp lệ

```http
PUT /api/bookings/GS-1022/photos/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "photoIds": ["ph-1022-1", "ph-1022-2"]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "bookingId": "GS-1022",
  "selectedCount": 2,
  "maxSelectable": 30,
  "selectedPhotoIds": ["ph-1022-1", "ph-1022-2"]
}
```

### Ví dụ 3b — Danh sách chọn rỗng (`400`)

```http
PUT /api/bookings/GS-1022/photos/selection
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
    "message": "Danh sách ảnh chọn không hợp lệ.",
    "fields": {
      "photoIds": "Vui lòng chọn ít nhất 1 ảnh để chỉnh sửa."
    }
  }
}
```

---

## 4. `POST /api/bookings/:bookingId/receive`

Khách hàng bấm **Nhận ảnh** sau khi đã thanh toán đủ 70% còn lại và Admin đã gắn `finalFileUrl`. Trạng thái booking chuyển sang `Hoàn thành`.

- **Ai được gọi:** `customer` (chủ sở hữu booking).
- **Path parameters:** `bookingId` (string, required).
- **Request body:** rỗng hoặc `{}`.
- **Success (`200 OK`):** Trả về `{ "booking": { "id", "status": "Hoàn thành", "finalFileUrl", "receivedAt" } }`.
- **Errors:**
  - `401 UNAUTHENTICATED`
  - `403 FORBIDDEN`: không phải chủ sở hữu booking.
  - `404 NOT_FOUND`: không tìm thấy booking.
  - `409 CONFLICT`:
    - `REMAINDER_UNPAID`: khách chưa thanh toán 70% còn lại.
    - `FINAL_FILE_NOT_READY`: Admin chưa cập nhật link file ảnh hoàn chỉnh (`finalFileUrl` là `null`).
    - `ALREADY_COMPLETED`: booking đã ở trạng thái `Hoàn thành`.

### Ví dụ 4a — Chưa thanh toán 70% còn lại nên chưa thể Nhận ảnh (`409`)

```http
POST /api/bookings/GS-1022/receive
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
    "message": "Vui lòng thanh toán 70% còn lại trước khi nhận ảnh."
  }
}
```

### Ví dụ 4b — Nhận ảnh thành công trên booking đã đủ điều kiện (`GS-1021`)

```http
POST /api/bookings/GS-1021/receive
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "id": "GS-1021",
    "status": "Hoàn thành",
    "finalFileUrl": "https://drive.gradstudio.test/gs-1021-final",
    "receivedAt": "…"
  }
}
```

---

## Changes
- 2026-12-01: Initial contract for PA#3 preview upload (G8), photo gallery selection and final photo receipt (G9).
- 2026-12-01: Aligned `401` error code to `UNAUTHENTICATED` per `docs/api/README.md`.
