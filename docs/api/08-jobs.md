# 08 — Staff Jobs (`/api/jobs`)

See [README.md](./README.md) for the base path (`/api`), bearer token format (`token-<userId>`), shared error shape, status codes, and mock modes.

Covers PA#3 main-flow step **G8**: studio staff (`mai`, `tuan`) view their assigned work (when, where, what they do) and update job progress.

## Job `status` codes

| Code          | Vietnamese display label | Meaning                         |
| ------------- | ------------------------ | ------------------------------- |
| `PENDING`     | `Chờ thực hiện`          | Assigned work not started yet   |
| `IN_PROGRESS` | `Đang thực hiện`         | Staff is currently working on it |
| `DONE`        | `Đã xong`                | Assigned task is finished       |

---

## `GET /api/jobs`

List assigned jobs. Staff (`mai`, `tuan`) see only their own assigned jobs; Admin sees all jobs.

- **Who may call:** `staff`, `admin`.
- **Query parameters:**
  - `status` (string, optional) — `PENDING`, `IN_PROGRESS`, or `DONE`.
  - `bookingId` (string, optional) — filter by booking code.
  - `staffId` (string, optional, `admin` only) — filter by staff user ID.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `jobs`: array of job objects (`[]` in `MOCK_MODE=empty`).
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `status` filter (`fields.status`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not `staff` or `admin`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Staff Mai views her assigned jobs)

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
      "id": "job-1024-makeup",
      "bookingId": "GS-1024",
      "bookingStatus": "BOOKED",
      "customerName": "Nguyễn Thùy Linh",
      "packageName": "Gói Tốt nghiệp Premium",
      "taskType": "MAKEUP",
      "title": "Makeup tốt nghiệp — Nguyễn Thùy Linh",
      "staffId": "u-mai",
      "staffName": "Mai",
      "date": "2026-10-24",
      "startTime": "13:00",
      "endTime": "14:00",
      "location": "Khu vực Makeup",
      "notes": "Khách chọn trang điểm nhẹ tông tự nhiên.",
      "status": "PENDING",
      "selectedPhotoCount": 0,
      "previewPhotoCount": 0,
      "updatedAt": "…"
    },
    …
  ]
}
```

#### 403 FORBIDDEN (Customer cannot view staff jobs)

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
    "message": "Chỉ nhân viên hoặc quản lý mới xem được danh sách công việc"
  }
}
```

---

## `GET /api/jobs/{id}`

Return details of a single assigned job.

- **Who may call:** `staff` (assigned staff only), `admin`.
- **Path parameters:**
  - `id` (string, required) — job ID.
- **Query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `job`: job object.
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — job is assigned to another staff member.
  - `404` `NOT_FOUND` — job does not exist.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Mai loads her job on GS-1024)

```http
GET /api/jobs/job-1024-makeup
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "job": {
    "id": "job-1024-makeup",
    "bookingId": "GS-1024",
    "bookingStatus": "BOOKED",
    "customerName": "Nguyễn Thùy Linh",
    "packageName": "Gói Tốt nghiệp Premium",
    "taskType": "MAKEUP",
    "title": "Makeup tốt nghiệp — Nguyễn Thùy Linh",
    "staffId": "u-mai",
    "staffName": "Mai",
    "date": "2026-10-24",
    "startTime": "13:00",
    "endTime": "14:00",
    "location": "Khu vực Makeup",
    "notes": "Khách chọn trang điểm nhẹ tông tự nhiên.",
    "status": "PENDING",
    "selectedPhotoCount": 0,
    "previewPhotoCount": 0,
    "updatedAt": "…"
  }
}
```

#### 403 FORBIDDEN (Tuấn tries to open Mai's job)

```http
GET /api/jobs/job-1024-makeup
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không được phân công công việc này"
  }
}
```

---

## `PATCH /api/jobs/{id}`

Update a job's status and optional progress notes (step **G8**).

- **Who may call:** `staff` (assigned staff only), `admin`.
- **Path parameters:**
  - `id` (string, required) — job ID.
- **Request body (`application/json`):**

| Field    | Type   | Required | Limits / rules                                  |
| -------- | ------ | -------- | ----------------------------------------------- |
| `status` | string | yes      | `"PENDING"`, `"IN_PROGRESS"`, or `"DONE"`       |
| `notes`  | string | no       | Max 500 characters                              |

- **Business rules:**
  - Booking must be in `BOOKED` status; returns `409 INVALID_STATUS` if the booking is `PENDING_DEPOSIT`, `COMPLETED`, or `CANCELLED`.
- **Success response (`200 OK`):**
  - `job`: updated job object.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `status` or `notes` > 500 chars (`fields`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — job assigned to someone else, or caller is not `staff`/`admin`.
  - `404` `NOT_FOUND` — job does not exist.
  - `409` `INVALID_STATUS` — linked booking is not `BOOKED`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Mai updates job-1024-makeup to IN_PROGRESS)

```http
PATCH /api/jobs/job-1024-makeup
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{
  "status": "IN_PROGRESS",
  "notes": "Đã đón khách tại phòng trang điểm."
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "job": {
    "id": "job-1024-makeup",
    "bookingId": "GS-1024",
    "bookingStatus": "BOOKED",
    "customerName": "Nguyễn Thùy Linh",
    "packageName": "Gói Tốt nghiệp Premium",
    "taskType": "MAKEUP",
    "title": "Makeup tốt nghiệp — Nguyễn Thùy Linh",
    "staffId": "u-mai",
    "staffName": "Mai",
    "date": "2026-10-24",
    "startTime": "13:00",
    "endTime": "14:00",
    "location": "Khu vực Makeup",
    "notes": "Đã đón khách tại phòng trang điểm.",
    "status": "IN_PROGRESS",
    "selectedPhotoCount": 0,
    "previewPhotoCount": 0,
    "updatedAt": "…"
  }
}
```

#### 400 VALIDATION_ERROR

```http
PATCH /api/jobs/job-1024-makeup
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{
  "status": "XONG_ROI"
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Thông tin cập nhật công việc chưa hợp lệ",
    "fields": {
      "status": "Trạng thái phải là PENDING, IN_PROGRESS hoặc DONE"
    }
  }
}
```

#### 404 NOT_FOUND

```http
PATCH /api/jobs/job-missing
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{
  "status": "DONE"
}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "error": {
    "code": "NOT_FOUND",
    "message": "Không tìm thấy công việc job-missing"
  }
}
```

## Changes

- 2026-12-01: Initial contract for PA#3 staff jobs (`08-jobs.md`).
- 2026-12-01: Aligned `GS-1024`, `PENDING`/`IN_PROGRESS`/`DONE` status codes, `401 UNAUTHENTICATED`, and `409 INVALID_STATUS` with `README.md` and `05-bookings.md`.
