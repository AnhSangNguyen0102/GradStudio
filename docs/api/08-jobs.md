# 08 · Staff Jobs (`/api/jobs`)

Quản lý danh sách công việc được giao cho nhân viên studio (makeup, chụp ảnh, chỉnh sửa ảnh) và cập nhật tiến độ công việc (bước **G8**).

- **Base path:** `/api`
- **Xác thực:** `Authorization: Bearer <token>` (bắt buộc).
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
| `GET` | `/api/jobs` | `staff`, `admin` | Lấy danh sách công việc được giao |
| `GET` | `/api/jobs/:id` | `staff`, `admin` | Xem chi tiết một công việc |
| `PATCH` | `/api/jobs/:id` | `staff`, `admin` | Cập nhật trạng thái hoặc ghi chú công việc |

---

## 1. `GET /api/jobs`

- **Ai được gọi:**
  - `staff`: chỉ trả về các công việc được giao cho chính nhân viên đang đăng nhập (`mai`, `tuan`).
  - `admin`: trả về tất cả công việc.
- **Query parameters:**
  - `status` (string, optional): `"Chờ thực hiện"` | `"Đang thực hiện"` | `"Đã xong"`.
  - `bookingId` (string, optional): lọc theo mã booking.
  - `staffId` (string, optional, chỉ `admin` dùng): lọc theo nhân viên.
- **Success (`200 OK`):** Trả về `{ "jobs": [...] }`. Ở `MOCK_MODE=empty`, `jobs` là `[]`.
- **Errors:** `401 UNAUTHENTICATED`, `403 FORBIDDEN` (nếu `customer` gọi).

### Ví dụ 1a — Nhân viên Mai xem danh sách việc của mình

```http
GET /api/jobs
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "jobs": [
    {
      "id": "job-1022-makeup",
      "bookingId": "GS-1022",
      "bookingStatus": "Đã đặt lịch",
      "customerName": "Nguyễn Thùy Linh",
      "packageName": "Gói Tốt nghiệp Premium",
      "taskType": "makeup",
      "title": "Makeup tốt nghiệp — Nguyễn Thùy Linh",
      "staffId": "u-mai",
      "staffName": "Mai",
      "date": "2026-10-28",
      "startTime": "13:00",
      "endTime": "14:00",
      "location": "Phòng trang điểm 1",
      "notes": "Có mặt sớm 10 phút để chuẩn bị",
      "status": "Chờ thực hiện",
      "selectedPhotoCount": 2,
      "previewPhotoCount": 4,
      "updatedAt": "…"
    },
    …
  ]
}
```

### Ví dụ 1b — Khách hàng gọi endpoint công việc nhân viên (`403`)

```http
GET /api/jobs
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN",
    "message": "Chỉ nhân viên hoặc quản lý mới xem được danh sách công việc."
  }
}
```

---

## 2. `GET /api/jobs/:id`

- **Ai được gọi:** `staff` (chỉ việc của mình) hoặc `admin`.
- **Path parameters:** `id` (string, required).
- **Success (`200 OK`):** `{ "job": { ... } }`.
- **Errors:** `401 UNAUTHENTICATED`, `403 FORBIDDEN` (nhân viên xem việc của người khác), `404 NOT_FOUND`.

### Ví dụ 2a — Xem chi tiết một công việc

```http
GET /api/jobs/job-1022-makeup
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "job": {
    "id": "job-1022-makeup",
    "bookingId": "GS-1022",
    "bookingStatus": "Đã đặt lịch",
    "customerName": "Nguyễn Thùy Linh",
    "packageName": "Gói Tốt nghiệp Premium",
    "taskType": "makeup",
    "title": "Makeup tốt nghiệp — Nguyễn Thùy Linh",
    "staffId": "u-mai",
    "staffName": "Mai",
    "date": "2026-10-28",
    "startTime": "13:00",
    "endTime": "14:00",
    "location": "Phòng trang điểm 1",
    "notes": "Có mặt sớm 10 phút để chuẩn bị",
    "status": "Chờ thực hiện",
    "selectedPhotoCount": 2,
    "previewPhotoCount": 4,
    "updatedAt": "…"
  }
}
```

### Ví dụ 2b — Nhân viên Tuấn xem việc của Mai (`403`)

```http
GET /api/jobs/job-1022-makeup
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không được phân công công việc này."
  }
}
```

---

## 3. `PATCH /api/jobs/:id`

Cập nhật trạng thái thực hiện công việc và ghi chú tiến độ.

- **Ai được gọi:** `staff` (chỉ việc được giao cho mình) hoặc `admin`.
- **Path parameters:** `id` (string, required).
- **Request body (`application/json`):**
  - `status` (string, required): một trong `"Chờ thực hiện"`, `"Đang thực hiện"`, `"Đã xong"`.
  - `notes` (string, optional, max 500 chars): ghi chú cập nhật.
- **Success (`200 OK`):** Trả về `{ "job": { ... } }` sau khi cập nhật.
- **Errors:**
  - `400 VALIDATION_ERROR`: `status` không thuộc danh sách hợp lệ hoặc `notes` vượt quá 500 ký tự (`error.fields`).
  - `401 UNAUTHENTICATED`
  - `403 FORBIDDEN`: nhân viên cập nhật việc của người khác hoặc không phải `staff`/`admin`.
  - `404 NOT_FOUND`: không tìm thấy công việc.
  - `409 CONFLICT`: booking gắn với công việc chưa ở trạng thái `Đã đặt lịch` (VD còn `Chờ cọc 30%`) hoặc đã `Hoàn thành`.

### Ví dụ 3a — Nhân viên Mai cập nhật công việc thành `Đang thực hiện`

```http
PATCH /api/jobs/job-1022-makeup
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{
  "status": "Đang thực hiện",
  "notes": "Đã đón khách tại phòng trang điểm."
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "job": {
    "id": "job-1022-makeup",
    "bookingId": "GS-1022",
    "bookingStatus": "Đã đặt lịch",
    "customerName": "Nguyễn Thùy Linh",
    "packageName": "Gói Tốt nghiệp Premium",
    "taskType": "makeup",
    "title": "Makeup tốt nghiệp — Nguyễn Thùy Linh",
    "staffId": "u-mai",
    "staffName": "Mai",
    "date": "2026-10-28",
    "startTime": "13:00",
    "endTime": "14:00",
    "location": "Phòng trang điểm 1",
    "notes": "Đã đón khách tại phòng trang điểm.",
    "status": "Đang thực hiện",
    "selectedPhotoCount": 2,
    "previewPhotoCount": 4,
    "updatedAt": "…"
  }
}
```

### Ví dụ 3b — Trạng thái không hợp lệ (`400`)

```http
PATCH /api/jobs/job-1022-makeup
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{
  "status": "Xong rồi"
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Thông tin cập nhật công việc không hợp lệ.",
    "fields": {
      "status": "Trạng thái phải là: Chờ thực hiện, Đang thực hiện hoặc Đã xong."
    }
  }
}
```

### Ví dụ 3c — Công việc không tồn tại (`404`)

```http
PATCH /api/jobs/job-missing
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{
  "status": "Đã xong"
}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "error": {
    "code": "NOT_FOUND",
    "message": "Không tìm thấy công việc job-missing."
  }
}
```

---

## Changes
- 2026-12-01: Initial contract for PA#3 staff assigned jobs (G8).
- 2026-12-01: Aligned `401` error code to `UNAUTHENTICATED` per `docs/api/README.md`.
