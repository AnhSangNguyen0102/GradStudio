# 08 — Staff Jobs (`/api/jobs`)

See [README.md](./README.md) for the base path (`/api`), JWT bearer authentication (`Authorization: Bearer <token>`), shared error shape, and status codes.

Covers main-flow step **G8** and rule **S4**: studio staff (`mai`, `tuan`, `staff3`) view only their own assigned work (when, where, what they do) and update job progress; Admin sees and manages all jobs.

_(Handoff note for Sang's story seed: standalone per-file examples below use seeded job `job-1023-shoot` on `GS-1023` assigned to `u-tuan`, and test S4 denial with `staff3` (`u-staff3`).)_

## Job `status` codes

| Code          | Vietnamese display label | Meaning                          |
| ------------- | ------------------------ | -------------------------------- |
| `PENDING`     | `Chờ thực hiện`          | Assigned work not started yet    |
| `IN_PROGRESS` | `Đang thực hiện`         | Staff is currently working on it |
| `DONE`        | `Đã xong`                | Assigned task is finished        |

---

## `GET /api/jobs`

List assigned jobs. Staff see only their own assigned jobs; Admin sees all jobs.

- **Who may call:** `staff`, `admin`.
- **Query parameters:**
  - `status` (string, optional) — allow-listed: `PENDING`, `IN_PROGRESS`, or `DONE` (S1).
  - `bookingId` (string, optional) — filter by booking code (`^[A-Za-z0-9-]{2,32}$`, S1).
  - `staffId` (string, optional, `admin` only) — filter by staff user ID (`^[A-Za-z0-9-]{2,64}$`, S1).
- **Request body:** none.
- **Success response (`200 OK`):**
  - `jobs`: array of job objects.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `status`, `bookingId`, or `staffId` filter (`fields`).
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — caller is not `staff` or `admin`.

### Examples

#### 200 OK (Staff Tuấn views his assigned jobs)

```http
GET /api/jobs
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "jobs": [
    {
      "id": "job-1023-shoot",
      "bookingId": "GS-1023",
      "bookingStatus": "BOOKED",
      "customerName": "Nguyễn Thùy Linh",
      "packageName": "Gói Chân dung / CV",
      "taskType": "SHOOT",
      "title": "Chụp Chân dung/CV — Nguyễn Thùy Linh",
      "staffId": "u-tuan",
      "staffName": "Tuấn",
      "date": "2026-10-25",
      "startTime": "09:00",
      "endTime": "10:00",
      "location": "Phòng B",
      "notes": "…",
      "status": "DONE",
      "selectedPhotoCount": 2,
      "previewPhotoCount": 3,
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
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — job is assigned to another staff member (S4).
  - `404` `NOT_FOUND` — job does not exist.

### Examples

#### 200 OK (Tuấn loads his seeded job on GS-1023)

```http
GET /api/jobs/job-1023-shoot
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "job": {
    "id": "job-1023-shoot",
    "bookingId": "GS-1023",
    "bookingStatus": "BOOKED",
    "customerName": "Nguyễn Thùy Linh",
    "packageName": "Gói Chân dung / CV",
    "taskType": "SHOOT",
    "title": "Chụp Chân dung/CV — Nguyễn Thùy Linh",
    "staffId": "u-tuan",
    "staffName": "Tuấn",
    "date": "2026-10-25",
    "startTime": "09:00",
    "endTime": "10:00",
    "location": "Phòng B",
    "notes": "…",
    "status": "DONE",
    "selectedPhotoCount": 2,
    "previewPhotoCount": 3,
    "updatedAt": "…"
  }
}
```

#### 403 FORBIDDEN (S4 — unassigned `staff3` tries to open Tuấn's job)

```http
GET /api/jobs/job-1023-shoot
Authorization: Bearer {{token:staff3}}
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

| Field    | Type   | Required | Limits / rules                            |
| -------- | ------ | -------- | ----------------------------------------- |
| `status` | string | yes      | `"PENDING"`, `"IN_PROGRESS"`, or `"DONE"` |
| `notes`  | string | no       | Max 500 characters                        |

- **Business rules:**
  - Booking must be in `BOOKED` status; returns `409 INVALID_STATUS` if the booking is `PENDING_DEPOSIT`, `COMPLETED`, or `CANCELLED`.
- **Success response (`200 OK`):**
  - `job`: updated job object.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `status` or `notes` > 500 chars (`fields`).
  - `401` `UNAUTHENTICATED` — missing or invalid JWT.
  - `403` `FORBIDDEN` — job assigned to someone else, or caller is not `staff`/`admin` (S4).
  - `404` `NOT_FOUND` — job does not exist.
  - `409` `INVALID_STATUS` — linked booking is not `BOOKED`.

### Examples

#### 200 OK (Tuấn updates progress note on `job-1023-shoot`, keeping it `DONE`)

```http
PATCH /api/jobs/job-1023-shoot
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{
  "status": "DONE",
  "notes": "Đã chụp xong và tải ảnh preview lên gallery cho khách chọn."
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "job": {
    "id": "job-1023-shoot",
    "bookingId": "GS-1023",
    "bookingStatus": "BOOKED",
    "customerName": "Nguyễn Thùy Linh",
    "packageName": "Gói Chân dung / CV",
    "taskType": "SHOOT",
    "title": "Chụp Chân dung/CV — Nguyễn Thùy Linh",
    "staffId": "u-tuan",
    "staffName": "Tuấn",
    "date": "2026-10-25",
    "startTime": "09:00",
    "endTime": "10:00",
    "location": "Phòng B",
    "notes": "Đã chụp xong và tải ảnh preview lên gallery cho khách chọn.",
    "status": "DONE",
    "selectedPhotoCount": 2,
    "previewPhotoCount": 3,
    "updatedAt": "…"
  }
}
```

#### 400 VALIDATION_ERROR

```http
PATCH /api/jobs/job-1023-shoot
Authorization: Bearer {{token:tuan}}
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
Authorization: Bearer {{token:tuan}}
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
- 2026-12-17: PA#4 update — switched examples from `job-1024-makeup` (which only exists after a live VNPay deposit) to seeded `job-1023-shoot` (`u-tuan` on `GS-1023`) and `staff3` for S4 denial so `08-jobs.md` runs standalone on a fresh seed as well as sequentially; added S1 filter validation note for `bookingId` and `staffId`.
