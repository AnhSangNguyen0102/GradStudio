# 07 · Reminders (`/api/reminders`)

Quản lý danh sách nhắc lịch trong tài khoản khách hàng (bước **G7**): hiển thị thời điểm gửi (theo cấu hình trước buổi chụp, mặc định 24 giờ trước mốc sớm nhất), các kênh thông báo và trạng thái gửi e-mail mà API báo cáo.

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
| `GET` | `/api/reminders` | `customer`, `admin` | Lấy danh sách nhắc lịch của khách hàng |
| `PATCH` | `/api/reminders/:id/read` | `customer` | Đánh dấu đã đọc nhắc lịch trong tài khoản |

---

## 1. `GET /api/reminders`

- **Ai được gọi:** `customer` (chỉ nhận nhắc lịch của chính mình), `admin` (xem tất cả).
- **Query parameters:**
  - `bookingId` (string, optional): lọc theo mã booking (VD `GS-1022`).
- **Success (`200 OK`):**
  - `reminders`: danh sách nhắc lịch. Ở `MOCK_MODE=empty`, `reminders` là `[]`.
  - Mỗi phần tử gồm: `id`, `bookingId`, `bookingTitle`, `title`, `message`, `scheduledAt` (ISO datetime — thời gian nhắc lịch được gửi), `channels` (`["in_app", "email"]`), `emailStatus` (`"Đã gửi"` | `"Chờ gửi"` | `"Gửi lỗi"`), `sentAt` (`string | null`), `read` (`boolean`).
- **Errors:**
  - `401 UNAUTHENTICATED`: thiếu hoặc sai token.
  - `403 FORBIDDEN`: `staff` không có quyền truy cập nhắc lịch khách hàng.

### Ví dụ 1a — Khách hàng lấy danh sách nhắc lịch

```http
GET /api/reminders
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reminders": [
    {
      "id": "rem-1022-1",
      "bookingId": "GS-1022",
      "bookingTitle": "Chụp ảnh tốt nghiệp",
      "title": "Nhắc lịch chụp & makeup ngày 28/10/2026",
      "message": "Có mặt sớm 10 phút trước giờ makeup 13:00 với Mai tại Phòng B.",
      "scheduledAt": "2026-10-27T13:00:00Z",
      "channels": ["in_app", "email"],
      "emailStatus": "Đã gửi",
      "sentAt": "2026-10-27T13:00:05Z",
      "read": false
    },
    …
  ]
}
```

### Ví dụ 1b — Gọi không có token (`401`)

```http
GET /api/reminders
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Vui lòng đăng nhập để xem nhắc lịch."
  }
}
```

### Ví dụ 1c — Nhân viên gọi endpoint nhắc lịch khách hàng (`403`)

```http
GET /api/reminders
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN",
    "message": "Tài khoản nhân viên không có quyền xem nhắc lịch khách hàng."
  }
}
```

---

## 2. `PATCH /api/reminders/:id/read`

Đánh dấu một nhắc lịch trong tài khoản là đã đọc.

- **Ai được gọi:** `customer` (chủ sở hữu nhắc lịch).
- **Path parameters:** `id` (string, required).
- **Request body:** không yêu cầu (`{}` hoặc rỗng).
- **Success (`200 OK`):** Trả về `{ "reminder": { ... } }` với `read: true`.
- **Errors:**
  - `401 UNAUTHENTICATED`
  - `403 FORBIDDEN`: nhắc lịch thuộc khách hàng khác hoặc role không hợp lệ.
  - `404 NOT_FOUND`: không tìm thấy nhắc lịch.

### Ví dụ 2a — Đánh dấu đã đọc thành công

```http
PATCH /api/reminders/rem-1022-1/read
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reminder": {
    "id": "rem-1022-1",
    "bookingId": "GS-1022",
    "bookingTitle": "Chụp ảnh tốt nghiệp",
    "title": "Nhắc lịch chụp & makeup ngày 28/10/2026",
    "message": "Có mặt sớm 10 phút trước giờ makeup 13:00 với Mai tại Phòng B.",
    "scheduledAt": "2026-10-27T13:00:00Z",
    "channels": ["in_app", "email"],
    "emailStatus": "Đã gửi",
    "sentAt": "2026-10-27T13:00:05Z",
    "read": true
  }
}
```

### Ví dụ 2b — Nhắc lịch không tồn tại (`404`)

```http
PATCH /api/reminders/rem-not-found/read
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "error": {
    "code": "NOT_FOUND",
    "message": "Không tìm thấy nhắc lịch rem-not-found."
  }
}
```

---

## Changes
- 2026-12-01: Initial contract for PA#3 customer reminders (G7).
- 2026-12-01: Aligned `401` error code to `UNAUTHENTICATED` per `docs/api/README.md`.
