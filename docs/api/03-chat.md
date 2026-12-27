# 03 — Chat & Booking Requests (`/api/conversations`)

See [README.md](./README.md) for the base path (`/api`), bearer token format (`token-<userId>`), shared error shape, status codes, and mock modes.

Covers PA#3 main-flow steps **G3** (customer asks or sends a booking request), **G4** (admin views conversations by status and replies), **G5** (admin proposes a shoot time in chat), and **G6** (customer accepts or declines the proposed time before booking creation).

## Conversation status codes

Matches `client/src/components/StatusBadge.jsx` and the exact status labels in the brief:

| Code         | Vietnamese display label | Meaning                                                                  |
| ------------ | ------------------------ | ------------------------------------------------------------------------ |
| `UNANSWERED` | `Chưa trả lời`           | Customer started a chat or booking request; Admin has not replied yet    |
| `CONSULTING` | `Đang tư vấn`            | Admin is advising or has proposed a time waiting for customer decision   |
| `AGREED`     | `Đã chốt lịch`           | Customer accepted the latest proposed time; Admin can now create booking |
| `DONE`       | `Hoàn thành`             | Linked booking has completed                                             |

## Seeded records assumed by examples

- `conv-linh-01`: Customer `u-linh` (Nguyễn Thùy Linh), status `UNANSWERED`, asking about `2026-10-24` at `09:00` (`srv-tot-nghiep` / `Tốt nghiệp cá nhân`, extra `ext-makeup`).
- `conv-ngoc-01`: Customer `u-ngoc` (`Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)`), status `CONSULTING`, no accepted proposal yet.

---

## `GET /api/conversations`

List conversations. Customers see only their own conversations; Admin sees all conversations, optionally filtered by `status`.

- **Who may call:** `customer`, `admin`.
- **Query parameters:**
  - `status` (string, optional) — one of `UNANSWERED`, `CONSULTING`, `AGREED`, `DONE`. Invalid value returns `400 VALIDATION_ERROR` with `fields.status`.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `conversations`: array of conversation summaries (`[]` in `MOCK_MODE=empty`).
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `status` query value (`fields.status`).
  - `401` `UNAUTHENTICATED` — missing or unknown `Authorization: Bearer <token>`.
  - `403` `FORBIDDEN` — caller is not `customer` or `admin` (e.g. `staff`, `superadmin`).
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Admin lists all conversations)

```http
GET /api/conversations
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "conversations": [
    {
      "id": "conv-linh-01",
      "customerId": "u-linh",
      "customerName": "Nguyễn Thùy Linh",
      "serviceId": "srv-tot-nghiep",
      "shootType": "Tốt nghiệp cá nhân",
      "preferredDate": "2026-10-24",
      "preferredTime": "09:00",
      "extraIds": ["ext-makeup"],
      "extras": [{"id": "ext-makeup", "name": "Makeup & làm tóc"}],
      "status": "UNANSWERED",
      "lastMessagePreview": "Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?",
      "bookingId": null,
      "updatedAt": "…"
    },
    …
  ]
}
```

#### 401 UNAUTHENTICATED

```http
GET /api/conversations
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "UNAUTHENTICATED", "message": "Vui lòng đăng nhập để tiếp tục"}}
```

#### 403 FORBIDDEN (Staff cannot access studio chat list)

```http
GET /api/conversations
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền xem danh sách hội thoại"}}
```

---

## `POST /api/conversations`

Start a new chat or send a booking request with shoot type, preferred date and time, and extras (step **G3**).

- **Who may call:** `customer` only.
- **Path / query parameters:** none.
- **Request body (`application/json`):**

| Field           | Type     | Required | Limits / rules                                                                          |
| --------------- | -------- | -------- | --------------------------------------------------------------------------------------- |
| `serviceId`     | string   | yes      | Valid service ID from `02-catalog.md` (`srv-ky-yeu`, `srv-tot-nghiep`, `srv-chan-dung`) |
| `shootType`     | string   | yes      | 2–100 characters (e.g. `"Tốt nghiệp cá nhân"`, `"Kỷ yếu lớp"`, `"Chân dung/CV"`)        |
| `preferredDate` | string   | yes      | `"YYYY-MM-DD"`, a real date, today or later in studio time (UTC+7)                      |
| `preferredTime` | string   | yes      | `"HH:MM"` 24-hour (`00:00`–`23:59`)                                                     |
| `extraIds`      | string[] | no       | Default `[]`; max 10 IDs from `GET /api/extras` (e.g. `["ext-makeup"]`)                 |
| `message`       | string   | yes      | Trimmed 1–1000 characters                                                               |

- **Success response (`201 Created`):**
  - `conversation`: created conversation detail with initial `status: "UNANSWERED"`, `canCreateBooking: false`, `createBookingBlockedReason`, and `messages` containing the initial message.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — missing or invalid fields (`fields` maps each invalid field to a Vietnamese message).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — non-customer attempts to create a customer booking request.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 201 Created (Customer sends a booking request)

```http
POST /api/conversations
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "serviceId": "srv-chan-dung",
  "shootType": "Chân dung/CV",
  "preferredDate": "2026-10-28",
  "preferredTime": "10:00",
  "extraIds": ["ext-costume"],
  "message": "Mình muốn hỏi lịch chụp chân dung CV ngày 28/10 lúc 10:00 có thuê thêm trang phục không?"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "conversation": {
    "id": "…",
    "customerId": "u-linh",
    "customerName": "Nguyễn Thùy Linh",
    "serviceId": "srv-chan-dung",
    "shootType": "Chân dung/CV",
    "preferredDate": "2026-10-28",
    "preferredTime": "10:00",
    "extraIds": ["ext-costume"],
    "extras": [{"id": "ext-costume", "name": "Thuê áo cử nhân / lễ phục thêm"}],
    "status": "UNANSWERED",
    "canCreateBooking": false,
    "createBookingBlockedReason": "Khách hàng chưa đồng ý khung giờ đề xuất",
    "bookingId": null,
    "latestProposal": null,
    "messages": [
      {
        "id": "…",
        "senderId": "u-linh",
        "senderName": "Nguyễn Thùy Linh",
        "senderRole": "customer",
        "type": "TEXT",
        "content": "Mình muốn hỏi lịch chụp chân dung CV ngày 28/10 lúc 10:00 có thuê thêm trang phục không?",
        "proposalId": null,
        "createdAt": "…"
      }
    ],
    "createdAt": "…",
    "updatedAt": "…"
  }
}
```

#### 400 VALIDATION_ERROR

```http
POST /api/conversations
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "serviceId": "",
  "shootType": "",
  "preferredDate": "24-10-2026",
  "preferredTime": "",
  "extraIds": [],
  "message": ""
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Thông tin yêu cầu đặt lịch chưa hợp lệ",
    "fields": {
      "serviceId": "Vui lòng chọn dịch vụ chụp",
      "shootType": "Vui lòng nhập loại chụp",
      "preferredDate": "Ngày chụp phải theo định dạng YYYY-MM-DD",
      "preferredTime": "Vui lòng chọn khung giờ mong muốn",
      "message": "Vui lòng nhập nội dung câu hỏi hoặc ghi chú"
    }
  }
}
```

---

#### 400 VALIDATION_ERROR (The preferred date has passed)

A date in the right format that is before today in studio time gets its own message, not the format one.

```http
POST /api/conversations
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "serviceId": "srv-chan-dung",
  "shootType": "Chân dung/CV",
  "preferredDate": "2026-10-01",
  "preferredTime": "10:00",
  "message": "Mình muốn hỏi lịch chụp chân dung CV."
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Thông tin yêu cầu đặt lịch chưa hợp lệ",
    "fields": {
      "preferredDate": "Ngày chụp đã qua, vui lòng chọn từ hôm nay trở đi"
    }
  }
}
```

## `GET /api/conversations/{id}`

Return full conversation detail including messages, the latest time proposal, and whether `Tạo booking` is unlocked (steps **G3**, **G4**, **G6**).

- **Who may call:** `customer` (owner only), `admin` (all).
- **Path parameters:**
  - `id` (string, required) — conversation ID (e.g. `conv-linh-01`).
- **Query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `conversation`: full conversation object (`messages` is `[]` in `MOCK_MODE=empty`).
- **Error responses:**
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — customer tries to open another customer's conversation, or disallowed role.
  - `404` `NOT_FOUND` — conversation does not exist.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (Admin opens Linh's conversation)

```http
GET /api/conversations/conv-linh-01
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "conversation": {
    "id": "conv-linh-01",
    "customerId": "u-linh",
    "customerName": "Nguyễn Thùy Linh",
    "serviceId": "srv-tot-nghiep",
    "shootType": "Tốt nghiệp cá nhân",
    "preferredDate": "2026-10-24",
    "preferredTime": "09:00",
    "extraIds": ["ext-makeup"],
    "extras": [{"id": "ext-makeup", "name": "Makeup & làm tóc"}],
    "status": "UNANSWERED",
    "canCreateBooking": false,
    "createBookingBlockedReason": "Khách hàng chưa đồng ý khung giờ đề xuất",
    "bookingId": null,
    "latestProposal": null,
    "messages": [
      {
        "id": "msg-linh-01",
        "senderId": "u-linh",
        "senderName": "Nguyễn Thùy Linh",
        "senderRole": "customer",
        "type": "TEXT",
        "content": "Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?",
        "proposalId": null,
        "createdAt": "…"
      },
      …
    ],
    "createdAt": "…",
    "updatedAt": "…"
  }
}
```

#### 403 FORBIDDEN (Customer attempts to open another customer's conversation)

```http
GET /api/conversations/conv-ngoc-01
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền xem hội thoại này"}}
```

#### 404 NOT_FOUND

```http
GET /api/conversations/conv-khong-ton-tai
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy hội thoại"}}
```

---

## `POST /api/conversations/{id}/messages`

Send a text message in a conversation (steps **G3**, **G4**). When `admin` replies to an `UNANSWERED` conversation, its status transitions to `CONSULTING`.

- **Who may call:** `customer` (owner only), `admin`.
- **Path parameters:**
  - `id` (string, required) — conversation ID.
- **Request body (`application/json`):**

| Field     | Type   | Required | Limits / rules            |
| --------- | ------ | -------- | ------------------------- |
| `content` | string | yes      | Trimmed 1–1000 characters |

- **Success response (`201 Created`):**
  - `message`: created message object.
  - `conversationStatus`: updated status (`UNANSWERED` | `CONSULTING` | `AGREED` | `DONE`).
- **Error responses:**
  - `400` `VALIDATION_ERROR` — blank or overlong `content` (`fields.content`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not allowed to post in this conversation.
  - `404` `NOT_FOUND` — conversation does not exist.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 201 Created (Admin Thảo replies to Linh)

```http
POST /api/conversations/conv-linh-01/messages
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "content": "Chào Linh, studio đang kiểm tra lịch chuyên viên Mai và phòng chụp cho khung 09:00 ngày 24/10 nhé."
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "message": {
    "id": "…",
    "senderId": "u-thao",
    "senderName": "Thảo",
    "senderRole": "admin",
    "type": "TEXT",
    "content": "Chào Linh, studio đang kiểm tra lịch chuyên viên Mai và phòng chụp cho khung 09:00 ngày 24/10 nhé.",
    "proposalId": null,
    "createdAt": "…"
  },
  "conversationStatus": "CONSULTING"
}
```

#### 400 VALIDATION_ERROR (Empty content)

```http
POST /api/conversations/conv-linh-01/messages
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"content": "   "}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Nội dung tin nhắn chưa hợp lệ", "fields": {"content": "Nội dung tin nhắn không được để trống"}}}
```

---

## `POST /api/conversations/{id}/proposals`

Admin proposes a shoot time (with make-up and shoot segments, assigned staff, room, and package pricing) in the conversation (step **G5**). Does **not** unlock `Tạo booking` until the customer accepts.

- **Who may call:** `admin` only.
- **Path parameters:**
  - `id` (string, required) — conversation ID.
- **Request body (`application/json`):**

| Field                  | Type         | Required | Limits / rules                                                        |
| ---------------------- | ------------ | -------- | --------------------------------------------------------------------- |
| `packageId`            | string       | yes      | Valid package ID from `02-catalog.md` (e.g. `pkg-tot-nghiep-premium`) |
| `shootType`            | string       | yes      | 2–100 characters                                                      |
| `extraIds`             | string[]     | no       | Default `[]`; IDs from `GET /api/extras`                              |
| `date`                 | string       | yes      | `"YYYY-MM-DD"`                                                        |
| `segments`             | array        | yes      | 1–5 segment objects                                                   |
| `segments[].type`      | string       | yes      | `"MAKEUP"` or `"SHOOT"`                                               |
| `segments[].startTime` | string       | yes      | `"HH:MM"` 24-hour                                                     |
| `segments[].endTime`   | string       | yes      | `"HH:MM"` 24-hour; must be strictly after `startTime`                 |
| `segments[].staffId`   | string       | yes      | Staff user ID from `01-auth.md` (`u-mai`, `u-tuan`)                   |
| `segments[].roomId`    | string\|null | no       | Required when `type` is `"SHOOT"` (e.g. `"room-b"`)                   |
| `note`                 | string       | no       | Max 500 characters; explains clash or details in chat                 |

- **Success response (`201 Created`):**
  - `proposal`: created proposal with `status: "PENDING"` and computed pricing (`totalPrice`, `depositAmount`, `remainingAmount`).
  - `message`: appended `PROPOSAL` chat message.
  - `conversationStatus`: `"CONSULTING"`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid package, date, or time segments (`fields`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — caller is not `admin`.
  - `404` `NOT_FOUND` — conversation or package does not exist.
  - `409` `CONFLICT` — conversation already has a created booking.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 201 Created (Admin Thảo proposes 13:00–14:00 makeup & 14:00–16:00 shoot)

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

#### 403 FORBIDDEN (Customer attempts to create a studio proposal)

```http
POST /api/conversations/conv-linh-01/proposals
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "packageId": "pkg-tot-nghiep-premium",
  "shootType": "Tốt nghiệp cá nhân",
  "extraIds": ["ext-makeup"],
  "date": "2026-10-24",
  "segments": [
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

{"error": {"code": "FORBIDDEN", "message": "Chỉ quản lý studio mới có quyền đề xuất khung giờ"}}
```

---

## `PATCH /api/conversations/{id}/proposals/{proposalId}`

Customer accepts or declines a proposed time in chat (step **G6**).

- **Who may call:** `customer` (owner of the conversation only).
- **Path parameters:**
  - `id` (string, required) — conversation ID.
  - `proposalId` (string, required) — proposal ID.
- **Request body (`application/json`):**

| Field      | Type   | Required | Limits / rules                        |
| ---------- | ------ | -------- | ------------------------------------- |
| `decision` | string | yes      | `"ACCEPTED"` or `"DECLINED"`          |
| `note`     | string | no       | Max 500 characters (optional comment) |

- **Side effects:**
  - `ACCEPTED`: proposal status → `ACCEPTED`, conversation status → `AGREED` (`Đã chốt lịch`), `canCreateBooking` → `true`, `createBookingBlockedReason` → `null`. Accepting a time does **not** hold the slot yet; the slot is held only after the 30% deposit succeeds (step G7).
  - `DECLINED`: proposal status → `DECLINED`, conversation status stays `CONSULTING`, `canCreateBooking` stays `false`.
- **Success response (`200 OK`):**
  - `proposal`, `message`, `conversationStatus`, `canCreateBooking`, `createBookingBlockedReason`.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `decision` (`fields.decision`).
  - `401` `UNAUTHENTICATED` — missing or unknown token.
  - `403` `FORBIDDEN` — admin or another customer attempts to respond.
  - `404` `NOT_FOUND` — conversation or proposal does not exist.
  - `409` `INVALID_STATUS` — proposal was already responded to.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 403 FORBIDDEN (Admin attempts to accept on customer's behalf)

```http
PATCH /api/conversations/conv-linh-01/proposals/prop-linh-01
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"decision": "ACCEPTED"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ khách hàng của hội thoại mới có thể đồng ý hoặc từ chối khung giờ"}}
```

#### 400 VALIDATION_ERROR (Invalid decision value)

```http
PATCH /api/conversations/conv-linh-01/proposals/prop-linh-01
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision": "MAYBE"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Lựa chọn phản hồi chưa hợp lệ", "fields": {"decision": "Giá trị chỉ chấp nhận ACCEPTED hoặc DECLINED"}}}
```

#### 200 OK (Customer Linh accepts the 13:00–16:00 proposal)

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

## Changes

- 2026-12-01: Initial chat and booking-request contract — conversations, messages, proposals (740a8b9). Why: G3–G6.
- 2026-12-27: `POST /api/conversations` refuses a `preferredDate` before today (studio time) with its own message. Why: `0004-03-21` was refused with a message about the format although the format is right (Prompt H22), and a customer cannot book a day that has passed.
