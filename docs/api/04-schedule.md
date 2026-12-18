# 04 — Studio Schedule & Clash Check (`/api/schedule`)

See [README.md](./README.md) for the base path (`/api`), bearer token format (`token-<userId>`), shared error shape, status codes, and mock modes.

Covers PA#3 main-flow steps **G5** (admin views staff/room schedule, checks clashes with clear text explanations and alternative free slots) and **G10** (admin re-checks clashes before rescheduling an existing booking).

**Business rule:** Two time ranges overlap when `a.start < b.end && b.start < a.end`. Only segments of bookings in `BOOKED` (`Đã đặt lịch`) and staff busy blocks hold a slot; bookings in `PENDING_DEPOSIT` (`Chờ cọc 30%`) do **not** hold a slot.

---

## `GET /api/schedule`

Return the studio's daily resource calendar: opening hours for that weekday (aligned with `10-admin.md`), staff list, room list, and busy/booked blocks for `date`.

- **Who may call:** `admin` only.
- **Query parameters:**
  - `date` (string, required) — `"YYYY-MM-DD"`, e.g. `2026-10-24`.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `date` (string)
  - `openingHours` (`{open, close}`) — opening hours for that date's weekday (Saturday default `08:00`–`18:00`).
  - `staff` — array of `{id, name, specialty, specialtyLabel}` (`[]` in `MOCK_MODE=empty`).
  - `rooms` — array of `{id, name}` (`[]` in `MOCK_MODE=empty`).
  - `blocks` — array of held booking segments and staff busy blocks (`[]` in `MOCK_MODE=empty`).
- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing or invalid `date` format (`fields.date`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not `admin`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Admin loads schedule for Saturday 24/10/2026)

```http
GET /api/schedule?date=2026-10-24
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "date": "2026-10-24",
  "openingHours": {
    "open": "08:00",
    "close": "18:00"
  },
  "staff": [
    {
      "id": "u-mai",
      "name": "Mai",
      "specialty": "MAKEUP",
      "specialtyLabel": "Trang điểm"
    },
    {
      "id": "u-tuan",
      "name": "Tuấn",
      "specialty": "PHOTOGRAPHER",
      "specialtyLabel": "Nhiếp ảnh"
    },
    …
  ],
  "rooms": [
    {
      "id": "room-b",
      "name": "Phòng B"
    },
    …
  ],
  "blocks": [
    {
      "id": "blk-mai-morning",
      "resourceType": "staff",
      "resourceId": "u-mai",
      "resourceName": "Mai",
      "date": "2026-10-24",
      "startTime": "08:00",
      "endTime": "12:00",
      "kind": "BUSY",
      "bookingId": null,
      "label": "Mai bận lịch trang điểm ngoại cảnh (08:00–12:00)"
    },
    …
  ]
}
```

#### 400 VALIDATION_ERROR (Invalid date format)

```http
GET /api/schedule?date=24-10-2026
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Ngày cần xem lịch chưa hợp lệ", "fields": {"date": "Ngày phải theo định dạng YYYY-MM-DD"}}}
```

#### 403 FORBIDDEN (Customer attempts to view studio resource schedule)

```http
GET /api/schedule?date=2026-10-24
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ quản lý studio mới có quyền xem lịch tài nguyên"}}
```

---

## `POST /api/schedule/check`

Check whether a proposed date, staff members, and room have any clash, and return plain Vietnamese explanations plus suggested free time slots (steps **G5**, **G10**).

- **Who may call:** `admin` only.
- **Path / query parameters:** none.
- **Request body (`application/json`):**

| Field                  | Type         | Required | Limits / rules                                                  |
| ---------------------- | ------------ | -------- | --------------------------------------------------------------- |
| `date`                 | string       | yes      | `"YYYY-MM-DD"`                                                  |
| `segments`             | array        | yes      | 1–5 segment objects                                             |
| `segments[].type`      | string       | yes      | `"MAKEUP"` or `"SHOOT"`                                         |
| `segments[].startTime` | string       | yes      | `"HH:MM"` 24-hour                                               |
| `segments[].endTime`   | string       | yes      | `"HH:MM"` 24-hour; strictly after `startTime`                   |
| `segments[].staffId`   | string       | yes      | Staff user ID (`u-mai`, `u-tuan`)                               |
| `segments[].roomId`    | string\|null | no       | Required when `type` is `"SHOOT"` (e.g. `"room-b"`)             |
| `excludeBookingId`     | string\|null | no       | Booking ID to ignore when rescheduling that booking in step G10 |

- **Success response (`200 OK`):**
  - `hasClash` (boolean)
  - `summary` (string) — clear Vietnamese sentence shown on screen (never relying on colour alone).
  - `conflicts` (array) — empty when `!hasClash`; each item explains the resource, requested range, busy range, and Vietnamese `reason`.
  - `suggestions` (array) — alternative free slots with human-readable `label`, `date`, and ready-to-apply `segments` when `hasClash` is `true`; empty when `!hasClash`.
    - Up to 3 slots with the same staff, rooms and lengths, moved within the day's opening hours (that day first, then the following days), earliest first. No suggested segment overlaps the studio lunch break **12:00–13:00** (`docs/DECISIONS.md`), so for the 09:00 example the first suggestion is make-up 13:00–14:00 with Mai and shoot 14:00–16:00 with Tuấn in Phòng B. The lunch break only shapes suggestions: a time the Admin sends over lunch is checked like any other.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `date`, empty `segments`, or `endTime <= startTime` (`fields`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not `admin`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Clash at 09:00 because Mai is busy 08:00–12:00)

```http
POST /api/schedule/check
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
    },
    {
      "type": "SHOOT",
      "startTime": "10:00",
      "endTime": "12:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ],
  "excludeBookingId": null
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "hasClash": true,
  "summary": "Trùng lịch lúc 09:00 ngày 24/10/2026: chuyên viên trang điểm Mai bận 08:00–12:00.",
  "conflicts": [
    {
      "resourceType": "staff",
      "resourceId": "u-mai",
      "resourceName": "Mai",
      "requestedStart": "09:00",
      "requestedEnd": "10:00",
      "busyStart": "08:00",
      "busyEnd": "12:00",
      "reason": "Chuyên viên trang điểm Mai bận từ 08:00 đến 12:00."
    }
  ],
  "suggestions": [
    {
      "label": "Trang điểm 13:00–14:00 (Mai) · Chụp 14:00–16:00 (Tuấn · Phòng B)",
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
      ]
    },
    …
  ]
}
```

#### 200 OK (Afternoon slot 13:00–16:00 is free)

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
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
  "excludeBookingId": null
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "hasClash": false,
  "summary": "Khung giờ trống, đủ nhân sự và phòng chụp.",
  "conflicts": [],
  "suggestions": []
}
```

#### 400 VALIDATION_ERROR (End time before start time)

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
  "segments": [
    {
      "type": "SHOOT",
      "startTime": "16:00",
      "endTime": "14:00",
      "staffId": "u-tuan",
      "roomId": "room-b"
    }
  ]
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Thông tin kiểm tra trùng lịch chưa hợp lệ", "fields": {"segments": "Giờ kết thúc phải sau giờ bắt đầu"}}}
```

## Changes

- 2026-12-01: Initial schedule and clash-check contract (bb4e068). Why: G5 clash check for time, people and room.
- 2026-12-18: `suggestions` described: up to 3, same people/rooms/lengths, within opening hours, never over the 12:00–13:00 lunch break. Why: the brief's 09:00 example must offer 13:00–14:00 first (team decision in `docs/DECISIONS.md`).
