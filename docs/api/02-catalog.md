# 02 — Studio Catalog (`/api/services`, `/api/packages`, `/api/extras`, `/api/samples`, `/api/reviews`)

See [README.md](./README.md) for the base path (`/api`), shared error shape, status codes, and mock modes.

All catalog endpoints are **public** (no `Authorization` header required). Under `MOCK_MODE=empty`, every list field in a response returns `[]`; single-object lookups (`GET /api/packages/{id}`) still return the object if found. Under `MOCK_MODE=error`, all catalog endpoints return `500 SERVER_ERROR`.

---

## `GET /api/services`

Return the 3 studio photography services: **Kỷ yếu lớp** (from `350.000đ` per person), **Tốt nghiệp** (from `1.800.000đ` per booking), and **Chân dung/CV** (from `690.000đ` per booking).

- **Who may call:** public.
- **Path / query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `services`: array of service objects:
    - `id` (string) — slug identifier (e.g. `"srv-ky-yeu"`, `"srv-tot-nghiep"`, `"srv-chan-dung"`).
    - `name` (string) — Vietnamese display name.
    - `shortDescription` (string) — Vietnamese summary.
    - `fromPrice` (integer) — starting price in VND (`350000`, `1800000`, `690000`).
    - `priceUnit` (`"per_person"` | `"per_booking"`).
    - `packageIds` (string[]) — IDs of packages under this service (`[]` in `MOCK_MODE=empty`).
- **Error responses:**
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Example

```http
GET /api/services
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "services": [
    {
      "id": "srv-ky-yeu",
      "name": "Kỷ yếu lớp",
      "shortDescription": "Chụp tập thể lớp và nhóm nhỏ tại trường hoặc studio, đầy đủ áo cử nhân và phụ kiện.",
      "fromPrice": 350000,
      "priceUnit": "per_person",
      "packageIds": ["pkg-ky-yeu-co-ban", "pkg-ky-yeu-lop-tron-goi"]
    },
    {
      "id": "srv-tot-nghiep",
      "name": "Tốt nghiệp",
      "shortDescription": "Chụp studio cá nhân hoặc cùng người thân, kiểm tra khung giờ trống và chọn ảnh trực tiếp.",
      "fromPrice": 1800000,
      "priceUnit": "per_booking",
      "packageIds": ["pkg-tot-nghiep-premium"]
    },
    {
      "id": "srv-chan-dung",
      "name": "Chân dung/CV",
      "shortDescription": "Ảnh chân dung chuyên nghiệp cho hồ sơ xin việc, học bổng và portfolio cá nhân.",
      "fromPrice": 690000,
      "priceUnit": "per_booking",
      "packageIds": ["pkg-chan-dung-cv"]
    }
  ]
}
```

---

## `GET /api/packages`

Return the list of photography packages, optionally filtered by `serviceId`. Must include **Gói Tốt nghiệp Premium** (`120` minutes, `30` edited photos, `1800000` VND, `isPopular: true`).

- **Who may call:** public.
- **Query parameters:**
  - `serviceId` (string, optional) — must match `^[a-z0-9-]{2,64}$`. If provided with an invalid format, returns `400 VALIDATION_ERROR`. If valid format but no packages match, returns `200` with `{"packages": []}`.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `packages`: array of package objects (`[]` in `MOCK_MODE=empty`):
    - `id` (string)
    - `serviceId` (string)
    - `name` (string)
    - `durationMinutes` (integer)
    - `editedPhotos` (integer)
    - `price` (integer, VND)
    - `includes` (string[]) — Vietnamese bullet items included in the package.
    - `isPopular` (boolean)
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `serviceId` format (`fields.serviceId`).
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK (list packages for a service)

```http
GET /api/packages?serviceId=srv-tot-nghiep
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "packages": [
    {
      "id": "pkg-tot-nghiep-premium",
      "serviceId": "srv-tot-nghiep",
      "name": "Gói Tốt nghiệp Premium",
      "durationMinutes": 120,
      "editedPhotos": 30,
      "price": 1800000,
      "includes": [
        "2 giờ chụp studio cá nhân hoặc cùng người thân",
        "Hỗ trợ áo cử nhân và phụ kiện chụp ảnh",
        "30 ảnh chỉnh sửa tỉ mỉ và toàn bộ ảnh gốc"
      ],
      "isPopular": true
    }
  ]
}
```

#### 400 VALIDATION_ERROR (invalid `serviceId` format)

```http
GET /api/packages?serviceId=invalid!id
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Tham số truy vấn không hợp lệ", "fields": {"serviceId": "Mã dịch vụ chỉ được chứa chữ thường, số và dấu gạch ngang"}}}
```

---

## `GET /api/packages/{id}`

Return full details of a single package by ID.

- **Who may call:** public.
- **Path parameters:**
  - `id` (string, required) — package identifier (e.g. `pkg-tot-nghiep-premium`).
- **Query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `package`: single package object `{id, serviceId, name, durationMinutes, editedPhotos, price, includes, isPopular}`.
- **Error responses:**
  - `404` `NOT_FOUND` — no package exists with the given `id`.
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK

```http
GET /api/packages/pkg-tot-nghiep-premium
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "package": {
    "id": "pkg-tot-nghiep-premium",
    "serviceId": "srv-tot-nghiep",
    "name": "Gói Tốt nghiệp Premium",
    "durationMinutes": 120,
    "editedPhotos": 30,
    "price": 1800000,
    "includes": [
      "2 giờ chụp studio cá nhân hoặc cùng người thân",
      "Hỗ trợ áo cử nhân và phụ kiện chụp ảnh",
      "30 ảnh chỉnh sửa tỉ mỉ và toàn bộ ảnh gốc"
    ],
    "isPopular": true
  }
}
```

#### 404 NOT_FOUND

```http
GET /api/packages/pkg-khong-ton-tai
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy gói chụp"}}
```

---

## `GET /api/extras`

Return add-on services (make-up, costume rental, etc.).

- **Who may call:** public.
- **Path / query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `extras`: array of `{id, name, price}` (`price` is integer VND; `[]` in `MOCK_MODE=empty`).
- **Error responses:**
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Example

```http
GET /api/extras
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "extras": [
    {"id": "ext-makeup", "name": "Makeup & làm tóc", "price": 350000},
    {"id": "ext-costume", "name": "Thuê áo cử nhân / lễ phục thêm", "price": 150000},
    {"id": "ext-print", "name": "In ảnh ép gỗ 20×30 cm", "price": 200000}
  ]
}
```

---

## `GET /api/samples`

Return illustrated/non-real-person studio sample images, optionally filtered by `serviceId`.

- **Who may call:** public.
- **Query parameters:**
  - `serviceId` (string, optional) — must match `^[a-z0-9-]{2,64}$`. If provided with an invalid format, returns `400 VALIDATION_ERROR`.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `samples`: array of sample objects (`[]` in `MOCK_MODE=empty`):
    - `id` (string)
    - `serviceId` (string)
    - `url` (string) — relative illustration/sample path (no real-person photographs).
    - `alt` (string) — descriptive Vietnamese alt text.
    - `credit` (`{author, site, sourceUrl}`) — attribution metadata.
- **Error responses:**
  - `400` `VALIDATION_ERROR` — invalid `serviceId` format (`fields.serviceId`).
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Examples

#### 200 OK

```http
GET /api/samples?serviceId=srv-tot-nghiep
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "samples": [
    {
      "id": "smp-tot-nghiep-01",
      "serviceId": "srv-tot-nghiep",
      "url": "/assets/samples/tot-nghiep-01.svg",
      "alt": "Minh họa bố cục chụp tốt nghiệp với mũ cử nhân và bảng màu ấm",
      "credit": {
        "author": "GradStudio Illustration",
        "site": "GradStudio",
        "sourceUrl": "/samples/tot-nghiep-01"
      }
    }
  ]
}
```

#### 400 VALIDATION_ERROR

```http
GET /api/samples?serviceId=bad%20id!
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION_ERROR", "message": "Tham số truy vấn không hợp lệ", "fields": {"serviceId": "Mã dịch vụ chỉ được chứa chữ thường, số và dấu gạch ngang"}}}
```

---

## `GET /api/reviews`

Return customer reviews. Reviews use initials (`authorInitials`) only and never include photos of real people.

- **Who may call:** public.
- **Path / query parameters:** none.
- **Request body:** none.
- **Success response (`200 OK`):**
  - `reviews`: array of review objects (`[]` in `MOCK_MODE=empty`):
    - `id` (string)
    - `authorInitials` (string, e.g. `"NL"`)
    - `authorName` (string)
    - `rating` (integer, `1`–`5`)
    - `text` (string)
    - `serviceId` (string)
    - `date` (string, `YYYY-MM-DD`)
- **Error responses:**
  - `500` `SERVER_ERROR` — when `MOCK_MODE=error`.

### Example

```http
GET /api/reviews
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reviews": [
    {
      "id": "rev-01",
      "authorInitials": "BN",
      "authorName": "Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)",
      "rating": 5,
      "text": "Studio sắp lịch rõ ràng cho cả lớp, kiểm tra trùng giờ rất kỹ và giao ảnh đúng hẹn.",
      "serviceId": "srv-ky-yeu",
      "date": "2026-10-12"
    },
    {
      "id": "rev-02",
      "authorInitials": "TL",
      "authorName": "Nguyễn Thùy Linh",
      "rating": 5,
      "text": "Gói Tốt nghiệp Premium rất vừa ý, chị Mai makeup nhẹ nhàng và anh Tuấn hướng dẫn tạo dáng nhiệt tình.",
      "serviceId": "srv-tot-nghiep",
      "date": "2026-10-18"
    }
  ]
}
```

## Changes

- 2026-12-01: Initial catalog contract — services, packages, extras, samples, reviews (f0fa689). Why: G1 public catalogue.
- 2026-12-02: Catalog data moved from `mock/server.mjs` into `mock/data/catalog.json` (35e675d). No request or response change. Why: all initial story data lives in `mock/data/`.
- 2026-12-02: Six reviews added to the mock data, `rev-03`..`rev-08` (f31382f, Prompt S16). Initials only, same fields as `GET /api/reviews`; no contract change. Why: the home page review carousel needs more than two reviews.
