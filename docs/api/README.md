# GradStudio API Contract (PA#3)

This directory is the single source of truth between the React client (`client/`) and the server (`mock/` in PA#3, Express in PA#4).

## Base path and content type

- **Base path:** `/api` (the client calls relative paths only, e.g., `/api/packages`, never `http://localhost:3001/...`).
- **Content type:** All requests and answers use JSON (`Content-Type: application/json`), except preview photo upload, which uses `multipart/form-data`.

## Authentication and roles

- `POST /api/auth/login` validates credentials and returns a signed HS256 JWT (`exp` ≤ 24h) and user object. (The PA#3 mock used `token-<userId>`; PA#4 uses JWT signed with `JWT_SECRET`.)
- Every other protected request sends the header:
  ```text
  Authorization: Bearer <token>
  ```
- **Roles:** `customer`, `admin`, `staff`, `superadmin`. Role and user ID are always read from the verified token.

## Error shape

Every error response across the entire API uses one JSON shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Thông tin chưa hợp lệ",
    "fields": {
      "email": "Email không đúng định dạng"
    }
  }
}
```

- `code` — machine-readable error code (see Status codes below).
- `message` — Vietnamese message safe to display directly to users.
- `fields` — appears **only** on `400` `VALIDATION_ERROR`, with one Vietnamese message per invalid field.

## Status codes

| Status | Error code / Meaning                                                                               | When it is returned                                                                                                                                                                  |
| ------ | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `200`  | OK                                                                                                 | Request succeeded and returns a JSON body.                                                                                                                                           |
| `201`  | Created                                                                                            | Resource created successfully.                                                                                                                                                       |
| `204`  | No Content                                                                                         | Action succeeded with no response body.                                                                                                                                              |
| `400`  | `VALIDATION_ERROR` / `INVALID_SIGNATURE`                                                           | Request body or query parameters fail validation (`fields` included on `VALIDATION_ERROR`), or a payment gateway callback signature/amount fails verification (`INVALID_SIGNATURE`). |
| `401`  | `UNAUTHENTICATED`                                                                                  | Missing or unknown `Authorization: Bearer <token>` header.                                                                                                                           |
| `403`  | `FORBIDDEN`                                                                                        | Authenticated user has the wrong role or tries to access data that is not theirs.                                                                                                    |
| `404`  | `NOT_FOUND`                                                                                        | Requested resource does not exist.                                                                                                                                                   |
| `409`  | `CONFLICT` (or a specific code such as `SLOT_CONFLICT`, `PROPOSAL_NOT_ACCEPTED`, `INVALID_STATUS`) | Request conflicts with the current resource state or schedule.                                                                                                                       |
| `500`  | `SERVER_ERROR`                                                                                     | Unexpected server error; also returned by `MOCK_MODE=error`.                                                                                                                         |

## Mock modes

The mock server (`mock/server.mjs`) supports four modes via the `MOCK_MODE` environment variable:

- `normal` — answers after about 150 ms.
- `slow` — answers after 2 s.
- `error` — answers `500` with the standard error shape (`SERVER_ERROR`) for every request except sign-in.
- `empty` — every list in an answer is `[]`, including a list inside an object; a single object (one booking, one package) still answers.

## How examples are written

- Each endpoint includes at least one example: a request block followed by an answer block, both fenced as `http`.
- Where a request needs a token, write `Authorization: Bearer {{token:linh}}`, using the account short name from the **Demo accounts** table in `FRONTEND.md`.
- `…` stands for anything: a value (`"token": "…"`), an object (`{…}`), a list (`[…]`), or additional items or fields at the end (`, …`).
- A file upload may be written as a `curl` line in a `sh` block instead.
- Contract files are sent to one freshly started mock in **alphabetical order**, each from top to bottom. Files are numbered (`01-auth.md`, `02-catalog.md`, …) so the examples execute in dependency order.

## Contract files

| Order | File              | Owner |
| ----- | ----------------- | ----- |
| 1     | `01-auth.md`      | Sang  |
| 2     | `02-catalog.md`   | Sang  |
| 3     | `03-chat.md`      | Hiếu  |
| 4     | `04-schedule.md`  | Hiếu  |
| 5     | `05-bookings.md`  | Hiếu  |
| 6     | `06-payments.md`  | Huy   |
| 7     | `07-reminders.md` | Huy   |
| 8     | `08-jobs.md`      | Huy   |
| 9     | `09-photos.md`    | Huy   |
| 10    | `10-admin.md`     | Sang  |

## Endpoints

| Method  | Path                                              | Roles                                                      | File              |
| ------- | ------------------------------------------------- | ---------------------------------------------------------- | ----------------- |
| `POST`  | `/api/auth/login`                                 | public                                                     | `01-auth.md`      |
| `GET`   | `/api/auth/me`                                    | all signed-in (`customer`, `admin`, `staff`, `superadmin`) | `01-auth.md`      |
| `POST`  | `/api/auth/logout`                                | all signed-in (`customer`, `admin`, `staff`, `superadmin`) | `01-auth.md`      |
| `GET`   | `/api/services`                                   | public                                                     | `02-catalog.md`   |
| `GET`   | `/api/packages`                                   | public                                                     | `02-catalog.md`   |
| `GET`   | `/api/packages/{id}`                              | public                                                     | `02-catalog.md`   |
| `GET`   | `/api/extras`                                     | public                                                     | `02-catalog.md`   |
| `GET`   | `/api/samples`                                    | public                                                     | `02-catalog.md`   |
| `GET`   | `/api/reviews`                                    | public                                                     | `02-catalog.md`   |
| `GET`   | `/api/conversations`                              | `customer`, `admin`                                        | `03-chat.md`      |
| `POST`  | `/api/conversations`                              | `customer`                                                 | `03-chat.md`      |
| `GET`   | `/api/conversations/{id}`                         | `customer` (owner), `admin`                                | `03-chat.md`      |
| `POST`  | `/api/conversations/{id}/messages`                | `customer` (owner), `admin`                                | `03-chat.md`      |
| `POST`  | `/api/conversations/{id}/proposals`               | `admin`                                                    | `03-chat.md`      |
| `PATCH` | `/api/conversations/{id}/proposals/{proposalId}`  | `customer` (owner)                                         | `03-chat.md`      |
| `GET`   | `/api/schedule`                                   | `admin`                                                    | `04-schedule.md`  |
| `POST`  | `/api/schedule/check`                             | `admin`                                                    | `04-schedule.md`  |
| `GET`   | `/api/bookings`                                   | `customer`, `admin`                                        | `05-bookings.md`  |
| `GET`   | `/api/bookings/{id}`                              | `customer` (owner), `staff` (assigned), `admin`            | `05-bookings.md`  |
| `POST`  | `/api/bookings`                                   | `admin`                                                    | `05-bookings.md`  |
| `PATCH` | `/api/bookings/{id}/reschedule`                   | `admin`                                                    | `05-bookings.md`  |
| `PATCH` | `/api/bookings/{id}/cancel`                       | `admin`                                                    | `05-bookings.md`  |
| `PATCH` | `/api/bookings/{id}/delivery-link`                | `admin`                                                    | `05-bookings.md`  |
| `GET`   | `/api/payments`                                   | `customer`, `admin`                                        | `06-payments.md`  |
| `POST`  | `/api/payments`                                   | `customer`                                                 | `06-payments.md`  |
| `GET`   | `/api/payments/{id}`                              | `customer` (owner), `admin`                                | `06-payments.md`  |
| `POST`  | `/api/payments/vnpay-return`                      | `customer` (owner)                                         | `06-payments.md`  |
| `GET`   | `/api/reminders`                                  | `customer` (owner), `admin`                                | `07-reminders.md` |
| `PATCH` | `/api/reminders/{id}/read`                        | `customer` (owner)                                         | `07-reminders.md` |
| `GET`   | `/api/jobs`                                       | `staff`, `admin`                                           | `08-jobs.md`      |
| `GET`   | `/api/jobs/{id}`                                  | `staff` (assigned), `admin`                                | `08-jobs.md`      |
| `PATCH` | `/api/jobs/{id}`                                  | `staff` (assigned), `admin`                                | `08-jobs.md`      |
| `GET`   | `/api/bookings/{bookingId}/photos`                | `customer` (owner), `staff` (assigned), `admin`            | `09-photos.md`    |
| `POST`  | `/api/bookings/{bookingId}/photos`                | `staff` (assigned), `admin`                                | `09-photos.md`    |
| `GET`   | `/api/bookings/{bookingId}/photos/{photoId}/file` | `customer` (owner), `staff` (assigned), `admin`            | `09-photos.md`    |
| `PUT`   | `/api/bookings/{bookingId}/photos/selection`      | `customer` (owner)                                         | `09-photos.md`    |
| `POST`  | `/api/bookings/{bookingId}/receive`               | `customer` (owner)                                         | `09-photos.md`    |
| `GET`   | `/api/admin/accounts`                             | `superadmin`                                               | `10-admin.md`     |
| `POST`  | `/api/admin/accounts`                             | `superadmin`                                               | `10-admin.md`     |
| `GET`   | `/api/settings`                                   | all signed-in (`customer`, `admin`, `staff`, `superadmin`) | `10-admin.md`     |
| `PUT`   | `/api/settings`                                   | `superadmin`                                               | `10-admin.md`     |

## Changes

- 2026-12-01: Contract entry point — base path, auth header, error shape, status codes, endpoint index (90655c9).
- 2026-12-01: Endpoint index rows for chat, schedule and bookings (9ed650c) and for payments, reminders, jobs and photos (4957b69). Why: each member added the rows for their contract files.
- 2026-12-17: PA#4 update — replaced `POST /api/payments/{id}/complete` with `POST /api/payments/vnpay-return` (VNPay sandbox Return URL signature check, R8), added `GET /api/bookings/{bookingId}/photos/{photoId}/file` (authenticated image serving, S4/S5), documented `INVALID_SIGNATURE` and JWT auth. Why: PA#4 real gateway and protected upload requirements.
