# FRONTEND.md — GradStudio (PA#3)

## 1. Team

| Họ tên            | MSSV     | Vai trò                                                                           |
| ----------------- | -------- | --------------------------------------------------------------------------------- |
| Lê Hoàng Hiếu     | 24120048 | Hợp đồng & Mock data chat/schedule/bookings; Giao diện G3–G6, G10                 |
| Lê Nguyễn Gia Huy | 24120061 | Hợp đồng 06–09, Mock server & data thanh toán/nhắc lịch/jobs/ảnh; Giao diện G7–G9 |
| Nguyễn Anh Sang   | 24120131 | Khung repo, hợp đồng 01/02/10, Design system; Giao diện G1–G2, G11                |

## 2. How to run it

Use two terminals and keep both open: each server runs until you press `Ctrl+C`. Run the blocks one at a time, each from the repository root. They work as written in PowerShell, bash and zsh unless a block says otherwise.

**Terminal 1 — mock API** on http://localhost:3001 (Node built-in modules only, no `npm install` needed):

```sh
node mock/server.mjs
```

**Terminal 2 — React client** (dev server on http://localhost:5173):

```sh
cd client
npm ci
npm run dev
```

`npm ci` is needed only the first time or after `client/package-lock.json` changes. Stop the dev server before running it: on Windows a running Vite locks files in `node_modules` and `npm ci` fails with `EPERM`.

**Build and preview the production build** (what is marked, `client/dist/`), in terminal 2 instead of the dev server, on http://localhost:4173:

```sh
cd client
npm run build
npx vite preview
```

**Other mock modes:** `MOCK_MODE` = `normal` (default) | `slow` | `error` | `empty`; `PORT` defaults to 3001. Stop the mock with `Ctrl+C`, then start it again in the mode you want.

PowerShell (the variable stays set in that terminal; set it back to `normal` afterwards):

```powershell
$env:MOCK_MODE='slow'; node mock/server.mjs
```

bash / zsh:

```sh
MOCK_MODE=slow node mock/server.mjs
```

Both `npm run dev` and `npx vite preview` proxy `/api` to `http://localhost:3001` (`server.proxy` and `preview.proxy` in `client/vite.config.js`), so the mock must be running on port 3001. The mock keeps data in memory: restart it to get the starting data back (GS-1024 does not exist until step G6).

If the mock stops with `EADDRINUSE`, another mock is already running on port 3001: use that one, or stop it first.

## 3. Demo accounts

| Name in examples | Role         | Display name                                              | Email                        | Password          | User ID        |
| ---------------- | ------------ | --------------------------------------------------------- | ---------------------------- | ----------------- | -------------- |
| `linh`           | `customer`   | Nguyễn Thùy Linh                                          | `linh@gradstudio.test`       | `linh-demo`       | `u-linh`       |
| `ngoc`           | `customer`   | Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp) | `ngoc@gradstudio.test`       | `ngoc-demo`       | `u-ngoc`       |
| `thao`           | `admin`      | Thảo                                                      | `thao@gradstudio.test`       | `thao-demo`       | `u-thao`       |
| `mai`            | `staff`      | Mai                                                       | `mai@gradstudio.test`        | `mai-demo`        | `u-mai`        |
| `tuan`           | `staff`      | Tuấn                                                      | `tuan@gradstudio.test`       | `tuan-demo`       | `u-tuan`       |
| `superadmin`     | `superadmin` | Superadmin                                                | `superadmin@gradstudio.test` | `superadmin-demo` | `u-superadmin` |

## 4. Routes

Paths are written as the browser shows them (`BrowserRouter`), with ids that exist on a freshly started mock (`node mock/server.mjs`). Endpoints are read from the page code; every page also uses `GET /api/auth/me` (session check in `AuthContext`), and the header's sign-out calls `POST /api/auth/logout`.

| Path (as opened in the browser)     | Role                         | Steps                                                                                                 | Endpoints called                                                                                                                                                                                                                                                | Page file                                                 | Owner |
| ----------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ----- |
| `/`                                 | public                       | G1                                                                                                    | `GET /api/services`, `GET /api/packages`, `GET /api/samples`, `GET /api/reviews`                                                                                                                                                                                | `client/src/pages/public/HomePage.jsx`                    | Sang  |
| `/packages/pkg-tot-nghiep-premium`  | public                       | G1                                                                                                    | `GET /api/packages/{id}`, `GET /api/extras`                                                                                                                                                                                                                     | `client/src/pages/public/PackageDetailPage.jsx`           | Sang  |
| `/login`                            | public                       | G2                                                                                                    | `POST /api/auth/login`                                                                                                                                                                                                                                          | `client/src/pages/public/LoginPage.jsx`                   | Sang  |
| `/chat`                             | `customer`                   | G3, G6                                                                                                | `GET /api/services`, `GET /api/extras`, `GET /api/conversations`, `GET /api/conversations/{id}`, `POST /api/conversations`, `POST /api/conversations/{id}/messages`, `PATCH /api/conversations/{id}/proposals/{proposalId}`                                     | `client/src/pages/customer/CustomerChatPage.jsx`          | Hiếu  |
| `/lich-chup-cua-toi`                | `customer`                   | G7                                                                                                    | `GET /api/bookings`, `GET /api/reminders`, `POST /api/payments`, `GET /api/payments/{id}`, `PATCH /api/reminders/{id}/read`                                                                                                                                     | `client/src/pages/customer/MyBookingsPage.jsx`            | Huy   |
| `/lich-chup-cua-toi/GS-1023`        | `customer`                   | G7 (`/lich-chup-cua-toi/GS-1024` after G6)                                                            | `GET /api/bookings/{id}`, `GET /api/reminders?bookingId={id}`, `POST /api/payments`, `GET /api/payments/{id}`, `PATCH /api/reminders/{id}/read`                                                                                                                 | `client/src/pages/customer/CustomerBookingDetailPage.jsx` | Huy   |
| `/test-payment/pay-1024-deposit-1`  | `customer`                   | G7, G9 — after G7 (payment created on "Thanh toán cọc 30%"); before that it shows a not-found message | `GET /api/payments/{id}`, `POST /api/payments/{id}/complete`                                                                                                                                                                                                    | `client/src/pages/customer/TestPaymentPage.jsx`           | Huy   |
| `/bookings/GS-1023/gallery`         | `customer`, `staff`, `admin` | G8, G9                                                                                                | `GET /api/bookings/{bookingId}/photos`, `PUT /api/bookings/{bookingId}/photos/selection`, `POST /api/payments`, `GET /api/payments/{id}`, `POST /api/bookings/{bookingId}/receive`                                                                              | `client/src/pages/customer/BookingGalleryPage.jsx`        | Huy   |
| `/admin/tu-van`                     | `admin`                      | G4, G5, G6                                                                                            | `GET /api/conversations`, `GET /api/conversations/{id}`, `POST /api/conversations/{id}/messages`, `POST /api/conversations/{id}/proposals`, `GET /api/schedule?date=`, `POST /api/schedule/check`, `GET /api/packages`, `GET /api/extras`, `POST /api/bookings` | `client/src/pages/admin/AdminChatPage.jsx`                | Hiếu  |
| `/admin/bookings`                   | `admin`                      | G10                                                                                                   | `GET /api/bookings` (with `?status=` / `?paymentStatus=`)                                                                                                                                                                                                       | `client/src/pages/admin/AdminBookingsPage.jsx`            | Hiếu  |
| `/admin/bookings/GS-1023`           | `admin`                      | G10 (`/admin/bookings/GS-1024` after G6)                                                              | `GET /api/bookings/{id}`, `GET /api/schedule?date=`, `POST /api/schedule/check`, `PATCH /api/bookings/{id}/reschedule`, `PATCH /api/bookings/{id}/delivery-link`, `PATCH /api/bookings/{id}/cancel`                                                             | `client/src/pages/admin/AdminBookingDetailPage.jsx`       | Hiếu  |
| `/staff/jobs`                       | `staff`                      | G8                                                                                                    | `GET /api/jobs`, `PATCH /api/jobs/{id}`, `POST /api/bookings/{bookingId}/photos`                                                                                                                                                                                | `client/src/pages/staff/StaffJobsPage.jsx`                | Huy   |
| `/staff/jobs/job-1023-shoot`        | `staff`                      | G8                                                                                                    | `GET /api/jobs/{id}`, `PATCH /api/jobs/{id}`, `POST /api/bookings/{bookingId}/photos`                                                                                                                                                                           | `client/src/pages/staff/StaffJobDetailPage.jsx`           | Huy   |
| `/superadmin/accounts`              | `superadmin`                 | G11                                                                                                   | `GET /api/admin/accounts` (`?role=admin` / `?role=staff`), `POST /api/admin/accounts`                                                                                                                                                                           | `client/src/pages/superadmin/SuperadminAccountsPage.jsx`  | Sang  |
| `/superadmin/settings`              | `superadmin`                 | G11                                                                                                   | `GET /api/settings`, `PUT /api/settings`                                                                                                                                                                                                                        | `client/src/pages/superadmin/SuperadminSettingsPage.jsx`  | Sang  |
| `/styleguide`                       | public                       | —                                                                                                     | none                                                                                                                                                                                                                                                            | `client/src/pages/Styleguide.jsx`                         | Sang  |
| `/khong-ton-tai` (any unknown path) | public                       | —                                                                                                     | none (not-found screen)                                                                                                                                                                                                                                         | `client/src/pages/NotFoundPage.jsx`                       | Sang  |

Role landing routes after sign-in: `customer` → `/lich-chup-cua-toi`, `admin` → `/admin/tu-van`, `staff` → `/staff/jobs`, `superadmin` → `/superadmin/accounts`. Signed out, a protected route goes to `/login` and back after sign-in; a signed-in user opening another role's route sees `client/src/pages/ForbiddenPage.jsx` (403).

All pages call relative `/api/...` paths through the shared client `client/src/api/client.js` (`Authorization: Bearer <token>`, shared `401` handling); the G7–G9 pages go through `client/src/lib/api.js`, which forwards to the same client.

## 5. Product owner decisions

From [docs/DECISIONS.md](./docs/DECISIONS.md). We have not received a product-owner answer yet, so there is no post to link.

| Decision                                                                               | Source                                                                                                                           | What it decided                                                                                           |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Product-owner answers (post "GradStudio — questions for the product owners", #WAD2431) | link: TODO (no answer recorded yet)                                                                                              | —                                                                                                         |
| Cancelled booking status (team decision, 2026-12-02)                                   | [docs/DECISIONS.md](./docs/DECISIONS.md#team-decisions-made-where-the-brief-leaves-room) — link: TODO (not a product-owner post) | Code `CANCELLED`, label "Đã hủy", used by G10 cancellation (`docs/api/05-bookings.md`, `StatusBadge.jsx`) |
| PA#2 built as static HTML/CSS (team decision, 2026-11-10)                              | [docs/DECISIONS.md](./docs/DECISIONS.md#team-decisions-made-where-the-brief-leaves-room) — link: TODO (not a product-owner post) | PA#2 pages stay static in `pa2/`; PA#3 is the React client                                                |

Where the brief leaves G7/G9 open (failed test payment), the client shows the API's error message in a banner and the booking stays `Chờ cọc 30%`.

## 6. Libraries

From `client/package.json`. No form library and no CSS framework.

- `react`, `react-dom` — the UI library the course asks for.
- `react-router-dom` — routing with `BrowserRouter`: one URL per screen, protected routes, reading query strings (`?status=`, `?conversationId=`, `?paymentId=`).
- `vite` — dev server with the `/api` proxy and the production build in `client/dist/`.
- `@vitejs/plugin-react` — JSX and fast refresh for Vite.
- `oxlint` — the client linter run by `npm run lint` and CI.
- `@types/react`, `@types/react-dom` — editor type hints only; not shipped in the build.
- Styling is plain CSS with design tokens in [client/src/styles/tokens.css](./client/src/styles/tokens.css) (PA#2 scrapbook look); forms use plain React state with contract-based validation and the shared `Field` component.

## 7. Not done

Every step G1–G11 worked in a walk on a freshly started mock on 2026-12-02 (Prompt S22 in `AI-LOG.md`). Known gaps:

- No product-owner answer has been recorded yet, so section 5 has no post to link (team decisions only).
- The mock ignores uploaded file bytes (allowed by the rubric): a preview upload adds a photo record, not the image itself.
- The browser tab title (`document.title`) is set only by some pages, so after moving between screens with the app's links it can keep the previous screen's title. The `<h1>` of every screen is correct.
- `npm run lint` reports 4 `react(set-state-in-effect)` warnings (0 errors) in the G7–G9 pages.

## 8. Image credits

Photos in `client/public/assets/img/hero`, `img/services` and `img/booking` come from Wikimedia Commons (no people in any of them; cropped to the frame ratio and saved as WebP). Images marked CC BY-SA are shared under the same licence after cropping. The three files in `client/public/assets/samples/` are original GradStudio SVG illustrations, matching the "GradStudio Illustration" credit in the mock data. `img/paper-bg.webp` is the PA#2 paper texture (see `pa2/PROTOTYPE.md`).

| File                                   | Source on Wikimedia Commons                                                                                                                                                                                                | Author                                                 | Licence                                                         |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------- |
| `assets/img/hero/polaroid-small.webp`  | [Bouquet of Sunflowers MET DP130800.jpg](https://commons.wikimedia.org/wiki/File:Bouquet_of_Sunflowers_MET_DP130800.jpg)                                                                                                   | Claude Monet                                           | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| `assets/img/hero/strip-left-1.webp`    | [Kodak-Max-400-35mm-Film.jpg](https://commons.wikimedia.org/wiki/File:Kodak-Max-400-35mm-Film.jpg)                                                                                                                         | Evan-Amos                                              | Public domain                                                   |
| `assets/img/hero/strip-left-2.webp`    | [Gustave Caillebotte - Bouquet de roses dans un vase de christal.jpg](https://commons.wikimedia.org/wiki/File:Gustave_Caillebotte_-_Bouquet_de_roses_dans_un_vase_de_christal.jpg)                                         | Gustave Caillebotte                                    | Public domain                                                   |
| `assets/img/hero/strip-left-3.webp`    | [Appareil photo instantané Polaroid Spirit 600 (1).jpg](<https://commons.wikimedia.org/wiki/File:Appareil_photo_instantan%C3%A9_Polaroid_Spirit_600_(1).jpg>)                                                              | Pierre André Leclercq                                  | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| `assets/img/hero/polaroid-camera.webp` | [Agfa-box-45 Vintage analog film camera Nemat Zadeh Mohammad 03.jpg](https://commons.wikimedia.org/wiki/File:Agfa-box-45_Vintage_analog_film_camera_Nemat_Zadeh_Mohammad_03.jpg)                                           | Unknown author                                         | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| `assets/img/hero/card-phong-b.webp`    | [Professionelle Produktfotografie im Fotostudio.jpg](https://commons.wikimedia.org/wiki/File:Professionelle_Produktfotografie_im_Fotostudio.jpg)                                                                           | Klaus Ohlenschläger                                    | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)  |
| `assets/img/hero/strip-right-1.webp`   | [Color print film strip 02 - positive.jpg](https://commons.wikimedia.org/wiki/File:Color_print_film_strip_02_-_positive.jpg)                                                                                               | LoMit                                                  | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0)        |
| `assets/img/hero/strip-right-2.webp`   | [Leica M6 2301050876 ecf639c427 o.jpg](https://commons.wikimedia.org/wiki/File:Leica_M6_2301050876_ecf639c427_o.jpg)                                                                                                       | Clemson                                                | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)        |
| `assets/img/hero/strip-right-3.webp`   | [A bunch of white lilies on a black table.jpg](https://commons.wikimedia.org/wiki/File:A_bunch_of_white_lilies_on_a_black_table.jpg)                                                                                       | George E. Koronaios                                    | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)  |
| `assets/img/hero/center-photo.webp`    | [Sunflower bouquet arrangement.jpg](https://commons.wikimedia.org/wiki/File:Sunflower_bouquet_arrangement.jpg)                                                                                                             | DiwangPingkian                                         | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)  |
| `assets/img/services/ky-yeu-1.webp`    | [Tokai University Isehara Campus Building No. 3.jpg](https://commons.wikimedia.org/wiki/File:Tokai_University_Isehara_Campus_Building_No._3.jpg)                                                                           | Mzaki                                                  | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| `assets/img/services/ky-yeu-2.webp`    | [Burton Hall, University of Minnesota, Minneapolis Campus, 1901.jpg](https://commons.wikimedia.org/wiki/File:Burton_Hall,_University_of_Minnesota,_Minneapolis_Campus,_1901.jpg)                                           | Unknown                                                | Public domain                                                   |
| `assets/img/services/tot-nghiep.webp`  | [Graduation diploma, graduation cap and senior ring of Robert Paul Rowan (10009396).jpg](<https://commons.wikimedia.org/wiki/File:Graduation_diploma,_graduation_cap_and_senior_ring_of_Robert_Paul_Rowan_(10009396).jpg>) | University of Texas at Arlington Photograph Collection | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0)        |
| `assets/img/services/chan-dung.webp`   | [Photo studio equipment - octabox.jpg](https://commons.wikimedia.org/wiki/File:Photo_studio_equipment_-_octabox.jpg)                                                                                                       | Dmitry Makeev                                          | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)  |
| `assets/img/services/cv-strip-1.webp`  | [Desk-laptop-notebook-pen (23958719819).jpg](<https://commons.wikimedia.org/wiki/File:Desk-laptop-notebook-pen_(23958719819).jpg>)                                                                                         | www.Pixel.la Free Stock Photos                         | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| `assets/img/services/cv-strip-2.webp`  | [Desk with notebook pens and glasses.jpg](https://commons.wikimedia.org/wiki/File:Desk_with_notebook_pens_and_glasses.jpg)                                                                                                 | Shixart1985                                            | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)        |
| `assets/img/services/cv-strip-3.webp`  | [Studio Flash.jpg](https://commons.wikimedia.org/wiki/File:Studio_Flash.jpg)                                                                                                                                               | Dmitry Makeev                                          | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)  |
| `assets/img/booking/premium-1.webp`    | [Lilies and roses.jpg](https://commons.wikimedia.org/wiki/File:Lilies_and_roses.jpg)                                                                                                                                       | Amauu Villarruel                                       | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)  |
| `assets/img/booking/premium-2.webp`    | [Clothes rack.jpg](https://commons.wikimedia.org/wiki/File:Clothes_rack.jpg)                                                                                                                                               | UNIFORM Studio                                         | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0)        |
