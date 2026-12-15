# brief.md – PA#3 prompts

## Prompt S0 — 2026-11-30 21:50

Task: audit this repository against the PA#3 requirements. READ ONLY: do not create, edit, delete or commit anything.

Read docs/pa3-rubric.md (the PA#3 rubric), brief.md (GradStudio brief), CLAUDE.md, README.md, client/ and any other top-level folders.

Report, as a checklist with "OK / MISSING / WRONG" and the file or line as evidence:

1. Git: current branch, whether feat/design-tokens is merged into dev, list of local and remote branches.
2. client/: Vite + React present? React Router installed? Which routes exist? Does client/src/styles/tokens.css and client/src/components/ (Button, Field, StatusBadge, Card, Badge) exist?
3. client/vite.config.js: does /api proxy go to http://localhost:3001 in BOTH server.proxy and preview.proxy?
4. .gitignore: is dist/ ignored? (PA#3 requires client/dist to be committed.)
5. Is there a mock/ folder, mock/server.mjs, mock/data/? Is there docs/api/?
6. CLAUDE.md: does it still describe the old plan (Express on port 3000, Supabase, VNPay, Cloudinary)? List every rule that conflicts with PA#3.
7. Files the rubric requires at submission (FRONTEND.md, brief.md for PA#3, AI-LOG.md with a "## PA#3" heading, SELF_ASSESSMENT_REPORT.md): which exist, which are missing.
8. Anything in client/src that writes main-flow data directly into components (hard-coded packages, bookings, names).

End with a short prioritised list of what must change before front-end work starts. Do not fix anything.

## Prompt S1 — 2026-11-30 22:04

Task: rewrite the project rules file CLAUDE.md for PA#3. Read docs/pa3-rubric.md first. Edit ONLY CLAUDE.md and AI-LOG.md.

Keep from the current CLAUDE.md: the example story, the exact status names, the design and accessibility rules (360/768/1280, no sideways scroll, 44px tap targets, one `<h1>`, landmarks, visible labels, icon + text for status), the spacing scale, the AI-LOG format, the git workflow.

Replace everything about the old plan (Express on port 3000, Supabase, VNPay, Cloudinary, node-cron) with the PA#3 stack and rules:

- Stack: React + Vite in client/, React Router with BrowserRouter, plain CSS using client/src/styles/tokens.css, no form library, no CSS framework. No new npm dependency without asking the team first.
- API: docs/api/ is the contract and the only source of truth. Base path /api, header "Authorization: Bearer <token>".
- Mock: mock/server.mjs, Node built-in modules only, port 3001 (PORT env), MOCK_MODE = normal | slow | error | empty, data in mock/data/.
- The client calls only relative paths (/api/...). Vite proxies /api to http://localhost:3001 in server.proxy and preview.proxy.

Add a "NEVER" list that every assistant on the team must follow:

- Never call an endpoint that is not in docs/api/. If one is missing, STOP and say so; do not invent it.
- Never edit docs/api/ or mock/ unless the task explicitly says so. Never change the contract or the mock to match front-end code.
- Never write main-flow data (packages, prices, conversations, bookings, staff, photos, names) into components: it all comes from the API.
- Never ship a data screen without loading, error-with-Retry, and empty states.
- Never use absolute URLs like http://localhost:3001 in client code.
- Never add demo controls (role switchers, "simulate" buttons). Changing role = sign out and sign in.
- Never claim a check passed without pasting its real output.

Add a "How done is checked" section: walk steps G1–G11 with the demo accounts; restart the mock in normal, slow, error and empty modes and reopen each data screen; open every route directly after sign-in and after a reload; check 360, 768 and 1280 px; run contract-check against a fresh mock; W3C checker on rendered HTML of main screens.

Add a short "PA#3 deliverables" list (client/dist committed, mock/, docs/api/, FRONTEND.md, brief.md, AI-LOG.md "## PA#3", SELF_ASSESSMENT_REPORT.md).

Replace the old "## AI-LOG protocol" section of CLAUDE.md with the "AI-LOG and brief protocol" section that I paste at the end of this message, word for word.

Reset brief.md for PA#3: replace its whole content with the heading "# brief.md – PA#3 prompts" (the PA#2 version stays in git history). Then, following the new protocol, add:

- "## Prompt S0" with the audit request from earlier in this conversation, word for word if you can see it; otherwise write "(person to paste Prompt S0)".
- "## Prompt S1" with this request, word for word.

In AI-LOG.md: add a "## PA#3" heading at the end (keep every PA#2 entry above it untouched), then log Prompt S0 and Prompt S1 under it using the new entry format.

Commit: "docs: update CLAUDE.md rules for PA#3 (React + contract + mock)". Show me the full new CLAUDE.md.

## AI-LOG and brief protocol (automatic – do this in EVERY task, without being asked)

Prompt prefixes: S = Sang, H = Hiếu, U = Huy. Ask the person who they are if you do not know.

At the START of every task:

1. Append the person's request WORD FOR WORD to the end of brief.md, under
   `## Prompt <prefix><n> — <YYYY-MM-DD HH:MM>` (n = that person's last number + 1).
   Do not summarise, translate or fix it. A follow-up inside the same task goes under the same prompt as `Follow-up:`.
2. Run `git status`. If there are uncommitted changes you did not make, STOP and ask the person to commit them first, so your work is its own diff.
3. Note the starting commit: `git rev-parse --short HEAD`.

At the END of every task, BEFORE your final reply:

4. Run `git diff --stat <start>` and `git diff <start> -- docs/api mock`.
   If docs/api/ or mock/ changed and the task did not explicitly ask for it, revert those changes and record it under Rejected.
5. Append ONE entry at the end of AI-LOG.md, under the `## PA#3` heading (create the heading once if it is missing; never edit or reorder entries above it):

```md
### <YYYY-MM-DD> — Prompt <prefix><n> — <steps G…> — <short title>

Tool: <tool and model>
Asked for: <one sentence; full text in brief.md Prompt <prefix><n>>
Commits: <short hashes of the commits made in this task>
Checks run: <each check and its REAL result, e.g. "MOCK_MODE=empty on /khach/lich-chup: EmptyState shown", "git diff -- docs/api mock: empty">
Kept: <what was delivered as written>
Changed: <what was wrong, WHICH CHECK caught it (mock mode, mock request log, route opened directly, git diff -- docs/api mock, width, contract-check), and what was done>
Rejected: <what was thrown away and why>
By hand: (person to fill in)
```

Rules for the log:

- Changed/Rejected must be specific enough to find in the commits. Write "none" only when nothing went wrong, and then the "Checks run" line must list what was checked.
- If the person rejects or corrects your output during the conversation, log it under Changed or Rejected with their reason.
- Never write a check as passed unless you ran it in this session and saw its output. Never guess what the person did by hand.
- Commit brief.md and AI-LOG.md together with the task's last commit.

## Prompt S2 — 2026-11-30 22:22

Review of your CLAUDE.md found three mistakes. Fix them in CLAUDE.md only (plus brief.md and AI-LOG.md per the protocol):

1. Error shape: the team contract uses "fields", not "details". Replace the error-shape line with:
   One error shape for the whole API: {"error": {"code": "...", "message": "...", "fields": {"<field>": "<message>"}}}. "fields" appears only on 400 VALIDATION_ERROR, one Vietnamese message per invalid field; "message" is Vietnamese and safe to show.
2. Contract file names are numbered, because examples are sent in alphabetical order: 01-auth.md, 02-catalog.md, 03-chat.md, 04-schedule.md, 05-bookings.md, 06-payments.md, 07-reminders.md, 08-jobs.md, 09-photos.md, 10-admin.md. Replace "docs/api/auth.md, docs/api/bookings.md..." with this list.
3. The preview command is wrong: vite has no --prefix option. Use: "cd client; npm run build; npx vite preview".

Also open the "AI-LOG and brief protocol" section and make sure the entry template is a fenced md code block with each field on its own line:

### <YYYY-MM-DD> — Prompt <prefix><n> — <steps G…> — <short title>

Tool / Asked for / Commits / Checks run / Kept / Changed / Rejected / By hand
If it is broken or merged into one line, restore it exactly as in my previous message.

Show me the diff of CLAUDE.md. Commit: "docs: fix error shape, contract file names and preview command in CLAUDE.md".

Follow-up:

Follow-up to Prompt S2: your AI-LOG entry for Prompt S2 says "Changed: none", which is wrong. This task existed because your Prompt S1 output had three mistakes. Rewrite ONLY the Changed and Commits lines of the Prompt S2 entry (do not touch any other entry):

Changed: Prompt S1 wrote three mistakes into CLAUDE.md. (1) The error shape used "details", which conflicts with the team contract's per-field "fields" (needed for 400 field messages on forms). (2) Contract files were listed as auth.md / bookings.md instead of the numbered 01-auth.md … 10-admin.md that the grader's alphabetical example order needs. (3) The preview command "npx vite preview --prefix client" is invalid (vite has no --prefix). Caught by Sang reading the new CLAUDE.md against Prompt 2 and the vite CLI; fixed in commit bfed233.
Commits: bfed233

Add "Follow-up:" with this message under Prompt S2 in brief.md. Commit: "docs: correct AI-LOG entry for Prompt S2".

## Prompt S3 — 2026-12-01 09:17

Task: write docs/api/README.md, the entry point of the API contract for PA#3. Read docs/pa3-rubric.md section "The contract". Create ONLY docs/api/README.md and update AI-LOG.md.

It must contain:

1. Base path: /api. All requests and answers are JSON (Content-Type: application/json), except preview photo upload (multipart/form-data).
2. Authentication: POST /api/auth/login returns a token. Every other protected request sends "Authorization: Bearer <token>". Tokens have the form "token-<userId>" (for example token-u-linh) so they survive a mock restart. Roles: customer, admin, staff, superadmin.
3. One error shape for the whole API:
   {"error": {"code": "VALIDATION_ERROR", "message": "Thông tin chưa hợp lệ", "fields": {"email": "Email không đúng định dạng"}}}
   "fields" appears only on 400 VALIDATION_ERROR, one Vietnamese message per invalid field. "message" is Vietnamese and safe to show to users.
4. Status codes used: 200, 201, 204, 400 (VALIDATION_ERROR), 401 (UNAUTHENTICATED: missing/unknown token), 403 (FORBIDDEN: wrong role or not your data), 404 (NOT_FOUND), 409 (CONFLICT, with a specific code such as SLOT_CONFLICT, PROPOSAL_NOT_ACCEPTED, INVALID_STATUS), 500 (SERVER_ERROR, used by MOCK_MODE=error).
5. Mock modes (normal, slow, error, empty) and what each does, copied from the rubric.
6. How examples are written: request block then answer block, both fenced as http; "Authorization: Bearer {{token:linh}}" with names from the Demo accounts table in FRONTEND.md; "…" means "anything". Files are sent in alphabetical order to a fresh mock, so they are numbered.
7. The file list, in order, with owner:
   01-auth.md (Sang), 02-catalog.md (Sang), 03-chat.md (Hiếu), 04-schedule.md (Hiếu), 05-bookings.md (Hiếu), 06-payments.md (Huy), 07-reminders.md (Huy), 08-jobs.md (Huy), 09-photos.md (Huy), 10-admin.md (Sang).
8. An endpoint table with columns: Method | Path | Roles | File. Fill ONLY the rows for 01-auth, 02-catalog and 10-admin:
   - POST /api/auth/login (public), GET /api/auth/me (all signed-in), POST /api/auth/logout (all signed-in)
   - GET /api/services, GET /api/packages, GET /api/packages/{id}, GET /api/extras, GET /api/samples, GET /api/reviews (all public)
   - GET /api/admin/accounts, POST /api/admin/accounts (superadmin); GET /api/settings (all signed-in), PUT /api/settings (superadmin)
     Leave a clearly marked placeholder row for each teammate file ("TODO Hiếu: 03-chat.md …").
9. A "## Changes" section at the end (empty for now).

Commit: "docs(api): add contract README with auth, error shape and endpoint table".

## Prompt S4 — 2026-12-01 09:23

Task: write docs/api/01-auth.md following docs/api/README.md exactly. Create ONLY that file, add the auth rows' file names to the README table if needed, and update AI-LOG.md.

Demo accounts (use exactly these; they will be copied into FRONTEND.md):
| name in examples | role | email | password | user id |
| linh | customer | linh@gradstudio.test | linh-demo | u-linh |
| thao | admin | thao@gradstudio.test | thao-demo | u-thao |
| mai | staff | mai@gradstudio.test | mai-demo | u-mai |
| tuan | staff | tuan@gradstudio.test | tuan-demo | u-tuan |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo | u-superadmin |
User display names: Nguyễn Thùy Linh, Thảo, Mai, Tuấn, Superadmin.

Endpoints:

1. POST /api/auth/login – public. Body: email (string, required, email format, max 120), password (string, required, 6–64 chars). 200: {"token": "token-u-linh", "user": {"id", "name", "email", "role"}}. 400 VALIDATION_ERROR with fields. 401 INVALID_CREDENTIALS ("Email hoặc mật khẩu không đúng").
2. GET /api/auth/me – any signed-in role. 200: {"user": {...}}. 401.
3. POST /api/auth/logout – any signed-in role. 204 no body. 401.

For each endpoint: who may call it, parameters, body fields with type/required/limits, success answer, every error answer, and at least one example (request + answer, both fenced as http). Include one 400 example and one 401 example for login. Use "Authorization: Bearer {{token:linh}}" in protected examples.

Add "## Changes" (empty). Commit: "docs(api): add auth contract".

## Prompt S5 — 2026-12-01 09:30

Task: write docs/api/02-catalog.md and docs/api/10-admin.md following docs/api/README.md. Create ONLY these two files, fill their rows in the README endpoint table, update AI-LOG.md.

02-catalog.md (all public, no token):

- GET /api/services – the 3 services: Kỷ yếu lớp (from 350.000đ per person), Tốt nghiệp (from 1.800.000đ), Chân dung/CV (from 690.000đ); each with id, name, shortDescription, fromPrice (integer VND), priceUnit ("per_person" | "per_booking"), packageIds.
- GET /api/packages?serviceId= – list. A package: id, serviceId, name, durationMinutes, editedPhotos, price (integer VND), includes (string[]), isPopular (boolean). Must include "Gói Tốt nghiệp Premium": 120 minutes, 30 edited photos, 1800000, isPopular true.
- GET /api/packages/{id} – one package; 404 NOT_FOUND.
- GET /api/extras – make-up, costume rental, etc.: id, name, price.
- GET /api/samples?serviceId= – sample photos: id, serviceId, url, alt, credit {author, site, sourceUrl}.
- GET /api/reviews – id, authorInitials, authorName, rating (1–5), text, serviceId, date. Reviews use initials only, never a real person's photo.
- 400 when a query parameter is invalid (unknown serviceId format). Lists may be empty ([]) in MOCK_MODE=empty.

10-admin.md:

- GET /api/admin/accounts?role=admin|staff – superadmin only. List of {id, name, email, role, isActive}. 401, 403.
- POST /api/admin/accounts – superadmin only. Body: name (string, required, 2–80), email (required, email, max 120, unique), role (required, "admin" | "staff"), password (required, 8–64). 201 with the account (no password). 400 with fields, 401, 403, 409 EMAIL_TAKEN.
- GET /api/settings – any signed-in role. {"openingHours": [{"weekday": 1-7, "isClosed": boolean, "open": "08:00", "close": "18:00"}], "reminderHoursBefore": 24}.
- PUT /api/settings – superadmin only. Same body. Rules: close after open when not closed; reminderHoursBefore integer 1–72. 200 with saved settings; 400 with fields (e.g. "openingHours.2.close"), 401, 403.

Each endpoint: roles, params, body fields with limits, success, every error, at least one http example pair. Add "## Changes". Commit each file separately: "docs(api): add catalog contract", "docs(api): add admin accounts and settings contract".

## Prompt H1 — 2026-12-01 18:24

(Note: the original prompt was written in Vietnamese and translated to English here.)

I just merged Sang's contract branch into dev. Please read through all the conventions in those files carefully and write the complete 3 API contract files for my part: docs/api/03-chat.md, docs/api/04-schedule.md, and docs/api/05-bookings.md covering steps G3, G4, G5, G6, and G10, and fill in the matching endpoints in the docs/api/README.md table to replace my 3 TODO rows. Make sure error codes, account/package/extra IDs, JSON wrapper style, and the example story (Linh, Thảo, Mai busy 08:00-12:00, Tuấn, Phòng B, GS-1024) all match, and leave GS-1024 in Chờ cọc 30% so Huy's 06-09 contracts can continue from there. Update brief.md and AI-LOG.md following the protocol in CLAUDE.md, and when you're done report any open questions or things I should pay attention to. Do not commit yet so I can review first.

## Prompt U1 — 2026-12-01 21:20

(Note: the original requests were written in Vietnamese for Huy's contract task and translated/grouped cleanly here.)

Original Vietnamese requests:

- "viết 4 file hợp đồng" (role assignment: `06-payments.md`, `07-reminders.md`, `08-jobs.md`, `09-photos.md` covering G7–G9: test payment gateway, customer reminders with email status, staff jobs, preview upload limits, gallery selection up to package limit 30, 70% remainder payment, and Nhận ảnh)
- Shared `docs/api/README.md` and merged `origin/dev` conventions (`01-auth.md`–`05-bookings.md`, `10-admin.md`, `CLAUDE.md`)

Task summary: Write Huy's four API contract files (`docs/api/06-payments.md`, `docs/api/07-reminders.md`, `docs/api/08-jobs.md`, `docs/api/09-photos.md`) following `docs/api/README.md` and `05-bookings.md`, replace the four `TODO Huy:` rows in `docs/api/README.md`, align error shape (`400 VALIDATION_ERROR` with `fields`, `401 UNAUTHENTICATED`, `409` status codes), enum status codes (`PENDING_DEPOSIT`, `BOOKED`, `COMPLETED`, `UNPAID`, `DEPOSIT_PAID`, `FULLY_PAID`, `PENDING`, `IN_PROGRESS`, `DONE`), upload limits (`image/jpeg`, `image/png`, `image/webp`, max `5 MB`), and seeded/created bookings (`GS-1023`, `GS-1024`) so `contract-check.mjs` executes top-to-bottom after `05-bookings.md`. Commit contracts before any `mock/` or `client/` code.

## Prompt H2 — 2026-12-01 23:11

(Note: the original prompt was written in Vietnamese and translated to English here.)

Check the latest merged commits on dev to see what teammates have finished and what I can work on next. Since all ten API contracts are now merged, go ahead and build my assigned mock data files (conversations, staff busy schedule, clash-check results, and seeded bookings) in mock/data/ so they match docs/api/03-chat.md, 04-schedule.md, 05-bookings.md, and Huy's 06-09 contracts without overlapping with Sang's or Huy's mock files. Do not commit yet so I can review first.

## Prompt U2 — 2026-12-02 08:58

(Note: the original request was written in Vietnamese and translated to English here.)

PR #10 (`06-09` contracts) and PR #11 (Hiếu's `mock/data/`) are merged into `dev`. Build Huy's assigned mock deliverables on a new branch from `origin/dev`: `mock/server.mjs` (Node built-in modules only, `PORT` 3001 default, 4 `MOCK_MODE`s `normal`/`slow`/`error`/`empty`, reading `Authorization: Bearer token-<userId>`, one-line request log, answering all endpoints in `docs/api/01-auth.md`–`10-admin.md`) and Huy's `mock/data/` files (`payments.json`, `reminders.json`, `jobs.json`, `photos.json`) without modifying Hiếu's seeded data files or `docs/api/`. Verify with `contract-check.mjs` and all 4 mock modes.

## Prompt U3 — 2026-12-02 09:51

(Note: the original request was written in Vietnamese and translated to English here.)

Build Huy's assigned React front-end screens in `client/` for steps G7–G9 (`Lịch chụp của tôi` with 30% deposit payment and customer reminders, `/test-payment/:paymentId` test payment gateway route, `/nhan-vien` staff assigned jobs and preview photo upload with client-side MIME/5 MB validation, `/bookings/:bookingId/gallery` photo selection up to package limit, 70% remainder payment, and `Nhận ảnh`), update `client/vite.config.js` (`/api` proxy to `http://localhost:3001` for both `server` and `preview`), add shared `AuthContext` + `ProtectedRoute` + `/login` shell so G7–G9 run end-to-end, and document Huy's G7–G9 section in `FRONTEND.md`. Do not modify `docs/api/` or `mock/`. Verify with `oxlint`, `format:check`, `vite build`, `contract-check.mjs`, and Playwright E2E across `360`/`768`/`1280` px and all 4 mock modes.

Follow-up: Port the PA#2 Screen 3 scrapbook layout (`pa2/lich-chup-cua-toi.html` & `pa2/assets/css/screen3.css` — 2-column spread with week calendar, vertical timeline, layered kraft/lined backing sheets, postage stamp, paperclip, status washi tape, polaroids, and enclosed pricing box) into `MyBookingsPage` while keeping all data dynamic from the API and 0 sideways scroll at 360/768/1280 px.

Follow-up 2: Restyle the shared `AppShell` header (`.site-header` warm cream background `rgb(246, 238, 222)`, `Playfair Display` `.logo`, centered `.main-nav` with bottom-underlined `.nav-link.active`, brown `.avatar-circle` + `.user-name`, and `<details>` mobile dropdown menu with `>= 44px` tap targets) to match PA#2 `pa2/assets/css/style.css`.

Follow-up 3: Restore shared utility classes (`.filter-tabs`, `.filter-tab`, `.page-intro__*`, `.booking-card__code`, `.booking-card__badges`, `.meta-item__*`, `.status-chip*`) in `client/src/styles/base.css` so `StaffJobsPage` (G8), `BookingGalleryPage` (G9), and `TestPaymentPage` keep their filter pill styling without coupling to `MyBookingsPage.css`, and ensure the gallery back link meets the `>= 44px` tap-target height.

## Prompt S7 — 2026-12-02 09:32

Read the project rules file (CLAUDE.md / rules) and the API contract files 01–10 first.

Context: Huy's mock server was just merged into dev (commit 9fa501a, mock/server.mjs + mock/data/). We are on branch fix/mock-data-split.

Task:

1. Check mock/server.mjs for data that is hard-coded instead of loaded from mock/data/. At minimum, accounts, catalog and settings must move into mock/data/accounts.json, mock/data/catalog.json and mock/data/settings.json, loaded the same way as the existing data files. Report anything else that is hard-coded. Do not change any response shape.
2. Start the mock server and exercise all 4 modes: normal, slow, error, empty. For each mode, list the endpoints you called and what came back.
3. Run contract-check against the freshly started mock and report the result. If something fails, fix the mock (not the contracts), unless the contract itself is clearly wrong — then stop and tell me.
4. Run npm run lint and npm run format:check and fix any issues in files you touched.
5. Give me a short summary: what changed, what was verified, anything still open.
   Commit with Conventional Commits messages and append an AI-LOG.md entry following the protocol in the rules file.

Follow-up:

1. S (Sang).
2. Yes — create and check out fix/mock-data-split from dev (693912e).
3. contract-check.mjs is in the course starter, outside this repo: D:\Web\ia5-starter\tools\contract-check.mjs
   Read its header/usage first and tell me how it expects to be run (arguments, base URL, which docs folder it reads). Then run it from there against the freshly started mock (port 3001) using this repo's docs/api/. Do not copy it into the repo unless I ask. Do not modify it.
   FRONTEND.md does not exist yet — that is expected, it is a later task. Ignore it for now.

## Prompt S8 — 2026-12-02 10:05

Read the project rules file (CLAUDE.md) first. I am S (Sang). We are on branch chore/pa3-config, just created from dev (e21c27b). Log this prompt in brief.md and AI-LOG.md as required by CLAUDE.md.

Make these config fixes, one commit each (Conventional Commits):

1. client/vite.config.js: change the dev proxy target from port 3000 to 3001 (the mock server), and add an identical preview.proxy so `vite preview` also reaches /api.
2. .gitignore: stop ignoring dist/ so client/dist/ can be committed (keep node_modules etc. ignored).
3. Delete the old server/ folder (Express, port 3000). Update the root package.json dev/lint scripts that still point to it so they run the client and the mock instead. Also update .github/workflows (CI currently has "Install (root, client, server)" and "Server tests" steps) so CI still passes without server/. Search the repo for any other reference to server/ or port 3000 and fix it.
4. docs/DECISIONS.md: record the decision on the cancelled booking status — code CANCELLED, display text "Đã hủy" — as already used in contract 05-bookings.md. Follow the existing entry format.
5. Line endings: add a .gitattributes with `* text=auto eol=lf` (plus binary rules for images/fonts), set "endOfLine": "lf" in .prettierrc if not already set, then renormalize the repo (git add --renormalize .) in its own commit. After this, npm run format:check must pass on Windows as well.
6. Create a minimal FRONTEND.md containing only the team section and the "Demo accounts" table (same accounts as in docs/api/01-auth.md and mock/data/accounts.json, in the exact table format contract-check.mjs expects — read D:\Web\ia5-starter\tools\contract-check.mjs to confirm). Mark the other sections as TODO. Do not modify contract-check.mjs.

After the changes:

- Start the mock fresh and run `node D:\Web\ia5-starter\tools\contract-check.mjs --base http://localhost:3001 --repo .` directly on this repo; it must report 88/88.
- Run the dev script, npm run lint and npm run format:check; show me they all pass.
- Do not touch anything outside this list. Give me a short summary (commits, what was verified, anything still open) and append the AI-LOG.md entry.

Follow-up:

Small follow-up on branch chore/pa3-config:
client/dist/ is no longer git-ignored, so oxlint now scans the built bundle (952 warnings). Make every lint and format tool ignore build output while keeping dist/ committable:

- oxlint: add an ignore for dist (client/.oxlintrc.json ignorePatterns or --ignore-pattern in the client lint script).
- eslint (root eslint.config.js) and Prettier (.prettierignore): make sure client/dist/** is ignored too.
  Then run npm run lint (expect 0 warnings from dist) and npm run format:check, commit as `chore: ignore client/dist in lint and format tools`, and add a one-line note to the existing S8 AI-LOG entry.

## Prompt S9 — 2026-12-02 10:33

Read the project rules file (CLAUDE.md), the API contract files 01–10 in docs/api (especially 01-auth.md), FRONTEND.md, docs/DECISIONS.md, and the existing design tokens, components and Styleguide page in client/src. I am S (Sang). We are on branch feat/pa3-shared, just created from dev (391e940). Log this prompt in brief.md and AI-LOG.md as required by CLAUDE.md.

Task: build the shared React foundation. FIRST show me a short plan — files to create, and a routing table (path, screen G1–G11, page component, allowed roles, protected or not) — and wait for my OK before writing any code.

Requirements:

1. src/api/client.js: a single fetch wrapper using relative paths under /api, attaching `Authorization: Bearer <token>` when logged in, parsing the error format defined in the contracts, and turning 401 into a logout + redirect to login.
2. AuthContext + useAuth() hook: login, logout, current user and role, token persisted so a page reload keeps the session.
3. ProtectedRoute: if not logged in, redirect to /login and return to the original URL after login; if logged in with the wrong role, block access (redirect or 403 page — follow CLAUDE.md if it says which).
4. Reusable state blocks: <Loading />, <ErrorState onRetry /> with a "Thử lại" button, <EmptyState />. Use the existing design tokens, no inline styles.
5. Router with all routes for G1–G11 (placeholder pages are fine for now), so every route can be opened directly and survives reload (also with `vite preview`).
6. Replace the current Home page (design-system showcase with inline styles) with an empty G1 placeholder; keep the Styleguide at its own route.

After implementing: verify with npm run dev against the mock in normal and error mode, test direct URL + reload for a protected route (logged out, logged in, wrong role), run npm run lint and npm run format:check, then commit (Conventional Commits, small commits) and append the AI-LOG.md entry. Do not touch docs/api or mock/.

Follow-up:

Plan is approved with these changes:

1. Do not use one shared /bookings/:id page for three roles — different teammates own them and it would cause merge conflicts. Use role-specific routes instead:
   - /lich-chup-cua-toi/:code — customer booking detail (G7)
   - /staff/jobs/:jobId — staff job detail, status update, preview upload (G8)
   - /admin/bookings/:code — admin booking detail, reschedule/cancel, photo link (G10)
     Use the booking code (e.g. GS-1024) as the param wherever the contracts identify bookings by code.
2. Create one placeholder component file per page, grouped by role (e.g. pages/public/, pages/customer/, pages/admin/, pages/staff/, pages/superadmin/), each rendering its own <h1> and a short "Đang xây dựng – G#" note. App.jsx imports them all now, so teammates later only edit their own page files, never App.jsx.
3. Payment routes must match the contract exactly: take the test gateway path from gatewayUrl and the return path from returnPath in docs/api/06-payments.md / the mock responses. Do not invent /test-payment/:id if the contract uses a different path.
4. Mark /chat as G3 + G6 (customer accepts/rejects proposals there) and /admin/tu-van as G4, G5, G6.
5. Use the exact role values from docs/api/01-auth.md in allowed-roles checks and landing paths.
6. Add the final routing table (path, G#, page file, roles, owner: Sang G1/G2/G11, Hiếu G3–G6/G10, Huy G7–G9) to FRONTEND.md section "4. Routes" so the team can see who owns which file.

Go ahead and implement with these changes, then run the verification steps from my prompt.

## Prompt S10 — 2026-12-02 10:59

Read CLAUDE.md, FRONTEND.md (sections 3 and 4), docs/DECISIONS.md, the API contracts 01-auth.md, 02-catalog.md, 10-admin.md and any settings contract, the PA#2 static pages in pa2/ (index.html and its CSS), and the shared foundation in client/src. I am S (Sang). Log this prompt in brief.md and AI-LOG.md as required by CLAUDE.md.

Task on branch feat/pa3-sang-screens: replace my placeholder pages with real screens (only my files from FRONTEND.md section 4, plus new CSS/components inside pages/public and pages/superadmin):

- G1 / and /packages/:id (guest): real home page with services, packages, extras, samples and reviews from the catalog API; package detail page. Reuse the scrapbook look from the PA#2 index.html where it fits, using the existing design tokens. No photos of real people.
- G2 /login: review the existing LoginPage against the contract and the brief (field labels, validation messages, API error display, role-based landing, return to the original URL, logout from AppShell) and finish anything missing.
- G11 /superadmin/accounts and /superadmin/settings: list / create / update admin accounts and edit system settings (opening hours, reminder hours) as defined in the contracts, with field-level validation errors from the API.
- AppShell: remove the "Styleguide" link from the main navigation for all roles (keep the /styleguide route reachable by URL only). This is the only shared-file change allowed.

Rules for every screen:

- Data only through src/api, never hard-coded.
- Every data screen handles loading, error (with "Thử lại") and empty states using the shared StateBlocks.
- Texts and status names exactly as in the contracts.
- No sideways scroll at 360 / 768 / 1280 px; one <h1> per page; every input has a label; no inline styles.
  One screen per commit (Conventional Commits). After each screen, test it against the mock in all 4 modes (normal, slow, error, empty) and tell me the result. Run npm run lint and npm run format:check before finishing. Do not touch docs/api or mock/. Append the AI-LOG.md entry at the end.

Follow-up:

The current G1 HomePage does not match our PA#2 design. Port it faithfully instead of re-designing it.

1. First, read pa2/index.html and all CSS, font and image files it uses. Give me a short list of the visual differences between pa2/index.html and the current HomePage (layout per section, hero collage, fonts, paper texture/grain, washi tape, polaroids, torn edges, handwritten labels, header/menu, footer). Wait for my OK.
2. Then port pa2/index.html to React section by section, keeping the same structure, class names where possible, the same CSS effects and the same visual order. Only change what React/data requires:
   - Copy the PA#2 images, illustrations and self-hosted fonts (Playfair Display with Vietnamese subset, Caveat) into the client (client/public/assets/... or src/assets), so the same paths work; no photos of real people.
   - Replace hard-coded services/packages/extras/samples/reviews with data from the catalog API, rendered into the same PA#2 markup. Keep loading/error/empty states using the shared StateBlocks, styled to fit the scrapbook look.
   - Keep the photo-slot wrappers with fixed aspect-ratio from PA#2.
3. Fonts and paper background are site-wide in PA#2: put the @font-face rules and base tokens in the global stylesheet (not inside HomePage.css) so every page gets them. You may restyle AppShell header/footer to match the PA#2 header, but keep its role-based links, user name and logout button working, and keep the no-JS-free mobile menu accessible.
4. Check at 360 / 768 / 1280 px: no sideways scroll, one <h1>, labels on inputs, no inline styles. Compare side by side with pa2/index.html opened in the browser and tell me what is still different.
   Run npm run lint and npm run format:check, commit (Conventional Commits) and update the S10 AI-LOG entry.

## Prompt H3 — 2026-12-02 12:09

(Note: the original prompt was written in Vietnamese and translated to English here.)

I have installed the client dependencies with npm ci --prefix client. Let's start Phase 1 of my React screens: implement the customer chat and booking request page at /chat (client/src/pages/customer/CustomerChatPage.jsx) covering steps G3 (send booking request with shoot type, preferred date and time, extras, and message; view and reply in conversations) and G6 (review the studio's proposed schedule in chat and accept or decline it). Follow the API contracts (02-catalog.md and 03-chat.md), design tokens, accessibility rules, and all 4 mock modes, and leave the work ready for my review before committing.

## Prompt H4 — 2026-12-02 13:07

(Note: the original prompt was written in Vietnamese and translated to English here.)

Proceed to Phase 2 of my React screens: implement the admin consultation, scheduling, and booking creation page at /admin/tu-van (client/src/pages/admin/AdminChatPage.jsx) covering steps G4 (conversation list with status filters, full wrapping of long customer names, open and reply), G5 (daily resource schedule for staff and rooms, clash check explaining conflicts and suggesting free slots in words and icons rather than colour alone, and proposing shoot times in chat), and G6 (keep the "Tạo booking" button disabled with a visible reason until the customer agrees, then create a booking linked to the conversation in status Chờ cọc 30%). Follow contracts 02-catalog.md, 03-chat.md, 04-schedule.md, and 05-bookings.md, design tokens, accessibility rules, and all 4 mock modes, and leave the changes ready for my review before committing.

Follow-up:

(Note: the original follow-up was written in Vietnamese and translated to English here.)

When previewing with npm run dev the page felt laggy at full width; skip the shared body SVG paper texture in base.css so we do not touch shared styles, and go ahead and apply the performance optimizations inside my chat pages as long as everything stays correct.

## Prompt H5 — 2026-12-02 13:40

(Note: the original prompt was written in Vietnamese and translated to English here.)

Combine Phase 3 and the final verification pass into one review batch: implement the admin bookings list at /admin/bookings (client/src/pages/admin/AdminBookingsPage.jsx) and booking detail page at /admin/bookings/:code (client/src/pages/admin/AdminBookingDetailPage.jsx) for step G10 (list bookings with booking status and payment status, filters, reschedule with schedule clash re-check, cancel booking with reason, and attach final edited photo delivery link), then run full end-to-end verification across all four of my screens (G3-G6 and G10) covering all 4 mock modes, direct URLs + F5 reload, role protection, 360/768/1280 px viewports, rendered HTML5 validity, lint, format, and build, leaving the work uncommitted for my review.

## Prompt H6 — 2026-12-02 14:06

(Note: the original prompt was written in Vietnamese and translated to English here.)

I want to double-check accessibility across my four screens by running an automated script (like Playwright's accessibility snapshot, or using Docker/local Chromium if needed) that outputs the accessibility trees to text files so I can inspect them. After reading through the generated accessibility report files and manually checking responsiveness across different viewport widths on each screen, please record this accessibility check task in brief.md and AI-LOG.md and update my By hand lines across Prompt H1 to H6 to accurately reflect what I reviewed myself (skimming notes and documents for contracts/mock data, and running the dev server to inspect each UI screen and its responsiveness myself, including reporting the lag on /admin/tu-van).

## Prompt S11 — 2026-12-02 15:25

Giao diện dự án (G1, g2, G11) của pa3 hiện tại bị sai khác so với giao diện của pa2. Hãy điều chỉnh lại cho đúng với pa2.

Follow-up:

Cách A

Follow-up:

Đồng ý, làm đi

## Prompt S12 — 2026-12-02 15:46

kéo hai cái branch của 2 đồng đội tôi từ gihub về và merge vào code hiện tại. chỉnh sửa các xung đột,...

## Prompt S13 — 2026-12-02 16:03

1. Bỏ hiển thị dịch vụ kèm theo trên homepage.
2. Điều chỉnh lại mục 4 cho phù hợp, mục 4 này đang bị lỗi hiển thị (kích thước,....)

Follow-up:

Bỏ và làm tiếp

## Prompt S14 — 2026-12-02 16:12

Lấy các ảnh phù hợp và đưa vào dự án thay thế các mục còn trống trong các khung ảnh. Chọn ảnh phù hợp(tôi cho phép được dùng ảnh từ internet)

## Prompt S15 — 2026-12-02 16:40

ảnh chữ L bên kia là gì mà khong thay thế vậy

Follow-up:

Thay bằng ảnh

## Prompt S16 — 2026-12-02 16:50

thiết kế lại mục 3 và 4 giống như bản mẫu(ảnh được cung cấp) và mục đánh giá thì thêm nhiều đánh giá hơn và sẽ chuyển động sang ngang (2 đánh giá trên màn hình) lướt ngang

## Prompt S17 — 2026-12-02 17:05

tại phần 1 này, nhấn chọn được mục xem chi tiết, nhưng lại hiển thị biểu tượng "hình tròn đỏ gạch chéo)

## Prompt S18 — 2026-12-02 17:15

thiết kế lại giống một đoạn chat tự nhiên như hình ảnh được cung cấp

## Prompt S19 — 2026-12-02 17:15

Read CLAUDE.md, FRONTEND.md, docs/api/ (all files), brief.md, AI-LOG.md and the PA#3 rubric I paste below. I am S (Sang). The deadline is TODAY 22:00, so this is an audit only: DO NOT change any code. Log this prompt in brief.md and AI-LOG.md.

Audit the project on dev against the rubric and write checks/PA3-STATUS.md:

1. Steps G1–G11: for each step, Done / Partial / Missing, with the route and file, and what exactly does not work. Also check the open remote branches (git branch -r, origin/feat/*) and say which unmerged branch contains work for which step.
2. Run it like the graders: npm run build --prefix client, start node mock/server.mjs fresh, npx vite preview (in client/). Sign in through the /login screen as linh, thao, mai, tuan, superadmin; open every route in FRONTEND.md section 4 directly (and after reload) at 360 / 768 / 1280 px. Report blank screens, horizontal scroll, tap targets under 44 px at 360 px, missing <h1>, skipped heading levels, inputs without labels.
3. Restart the mock in slow, error and empty modes and open the data screens: report any screen with no loading state, no error+Retry, an error instead of an empty message, or repeated requests in the mock log.
4. Forms (sign-in, chat message, booking request, clash check, booking form, preview upload, photo choice, booking change, file link, admin account, settings): visible labels, per-field messages tied with aria-describedby, API 400 field errors shown on fields, values kept after error, no double submit, upload type/size check from the contract.
5. Contract & mock: run D:\Web\ia5-starter\tools\contract-check.mjs --base http://localhost:3001 --repo . on a fresh mock; compare the mock request log during your walk with the README endpoint table (any request not in the contract); check every docs/api file has a "## Changes" section; check with git log that each docs/api file was committed before the first client code that calls it.
6. Fix-these list from the brief: demo controls, links to #, photos of real people, chat box covering content at 360 px, cut-off labels, clash shown by colour only, the "giữ lịch" early promise, status names, one story (Linh, Thảo, Mai, Tuấn, Phòng B, GS-1024, 1.800.000đ / 540.000đ / 1.260.000đ).
7. Hand-in files: FRONTEND.md sections 1–7 as the rubric lists them; CLAUDE.md updated for React and the contract with a never list; brief.md; AI-LOG.md has a "## PA#3" heading; SELF_ASSESSMENT_REPORT.md exists; git log authors (user.name/email) per member.
   End with: an estimated score per rubric criterion (1–9) with a one-line reason, and a PRIORITIZED fix list (most points for least time first), each item with the file, the owner (Sang G1/G2/G11 + shared, Hiếu G3–G6/G10, Huy G7–G9) and an estimate in minutes. Commit only checks/PA3-STATUS.md and the logs.

Extra checks for this audit:

- mock/data/catalog.json changed in a recent commit: show the commit, who made it and why; check whether docs/api examples still pass and whether a "## Changes" line exists for it.
- There are now two API layers: client/src/api/client.js and client/src/lib/api.js. List which pages use which. Report any request that does not send Authorization: Bearer from the AuthContext token, does not use relative /api paths, or does not handle 401 the same way.
- There are now two state components: StateBlocks and StatePanel. Report which pages use which and whether both give loading / error with Retry / empty.
- AppShell was changed by a teammate: check role-based links, sign-out, mobile menu and 44 px tap targets at 360 px.
- client/dist is already committed: it must be rebuilt after the last change before hand-in (just note it).
  <paste the full text of the PA#3 rubric here>

Follow-up:

1. The full rubric is in D:\Web\PA3-rubric.md (outside the repo). Read it from there; do not copy it into the repo.
2. Audit the code at dev a90ffa0. I have already created branch chore/pa3-status from dev (a90ffa0) — check it out and work there (switch to chore/pa3-status-2 if that is the branch name I give you). Commit only checks/PA3-STATUS.md, brief.md and AI-LOG.md on that branch; I will merge it.
3. Leave .claude/ untracked and do not commit it. (We will add it to .gitignore later.)
   The deadline is 22:00 today: keep the audit to what the rubric scores, and put the prioritized fix list (points per minute, owner, file) at the top of the report.

## Prompt H7 — 2026-12-02 16:48

(Note: the original prompt was written in Vietnamese and translated to English here.)

After pulling the newly merged dev branch (PR #19 with teammates' UI screens and the PA#2 theme updates), pick the highest-priority remaining task for my part and complete it first: fix the broken post-merge G6-to-G7 handoff link in client/src/pages/customer/CustomerChatPage.jsx (which pointed to the unbuilt /lich-chup-cua-toi/:code placeholder instead of /lich-chup-cua-toi) and re-verify all four of my screens (G3-G6, G10) across 360/768/1280 px, mock modes, and W3C HTML5 validation on the merged codebase, leaving changes uncommitted for my review.

## Prompt H8 — 2026-12-02 17:01

(Note: the original prompt was written in Vietnamese and translated to English here.)

Proceed to complete the final remaining item for my part on the same branch (fix/pa3-hieu-g6-link): update FRONTEND.md for steps G3-G6 and G10 by listing all API endpoints called by my four screens (/chat, /admin/tu-van, /admin/bookings, and /admin/bookings/GS-1023 with real fresh-mock booking IDs and notes matching Huy's G7-G9 section), leaving changes uncommitted for my review.

## Prompt H9 — 2026-12-02 17:17

(Note: the original prompt was written in Vietnamese and translated to English here.)

I just ran git fetch and my PR branch has merge conflicts with origin/dev. Please inspect what changed on origin/dev, pull/merge origin/dev into my branch to resolve all conflicts cleanly (without running git push), and log this merge task in brief.md and AI-LOG.md.

## Prompt H10 — 2026-12-02 18:14

(Note: the original prompt was written in Vietnamese and translated to English here.)

After merging the previous PR into dev and fetching origin/dev, fix item P5 from checks/PA3-STATUS.md for my admin forms on a new branch: link the schedule segment inputs in AdminChatPage.jsx (`seg-*`) and AdminBookingDetailPage.jsx (`rseg-*`) to their segments validation error blocks via aria-describedby, prevent DeliveryLinkFormCard (and RescheduleFormCard) from remounting and clearing inline success messages after save, verify the fixes, and log the task in brief.md and AI-LOG.md.

## Prompt S20 — 2026-12-02 20:10

Read CLAUDE.md, docs/api (bookings, payments, reminders, jobs, photos), docs/DECISIONS.md, FRONTEND.md section 4 and checks/PA3-STATUS.md items P1 and P3. I am S (Sang), doing Huy's P1/P3 because of the 22:00 deadline — say so in the AI-LOG entry. Do not edit docs/api/ or mock/. Time limit: about 25 minutes.

P1 (do first, own commit): in client/src/pages/customer/MyBookingsPage.jsx remove the wording "Đã xác nhận" (brief Fix these: status names); use only Chờ cọc 30% (may show as "Đã thống nhất lịch · Chờ cọc 30%"), Đã đặt lịch, Hoàn thành, Đã hủy; CANCELLED bookings must show "Đã hủy" instead of falling through to Đã đặt lịch; add CANCELLED to FILTER_OPTIONS.

P3 (one commit per page): replace the placeholders on /lich-chup-cua-toi/:code (CustomerBookingDetailPage.jsx) and /staff/jobs/:jobId (StaffJobDetailPage.jsx) with real screens by REUSING the existing booking card from MyBookingsPage and job card from StaffJobsPage (extract them into components in the same folders, no copy-paste). Booking detail: package, agreed times, price, 30% deposit, remainder, status, payment action, reminders with e-mail status. Job detail: when, where, what, status update, preview upload. 404 → a clear message with a link back. Loading / error with Retry / empty with the shared state components.
If P3 cannot be finished cleanly, STOP after P1 and tell me — I will remove the two routes instead.

Check: /lich-chup-cua-toi and /lich-chup-cua-toi/GS-1023 as linh, /staff/jobs and a seeded job id as tuan — directly and after reload, at 360/768/1280, in normal, error and empty modes. Run npm run lint and npm run format:check. git diff dev -- docs/api mock must be empty. Log it under ## PA#3.

## Prompt S21 — 2026-12-02 20:41

Read D:\Web\PA3-rubric.md ("What FRONTEND.md must contain" and criterion 7), checks/PA3-STATUS.md, FRONTEND.md, docs/api/, docs/DECISIONS.md, CLAUDE.md and the page code in client/src. I am S (Sang). Deadline 22:00 — max 15 minutes. One commit each:

1. FRONTEND.md section 4 Routes: one row per route with the path as the browser shows it using ids the mock starts with (/packages/pkg-tot-nghiep-premium, /lich-chup-cua-toi/GS-1023, /admin/bookings/GS-1023, /bookings/GS-1023/gallery, /staff/jobs/job-1023-shoot, /test-payment/<id> marked "after G7"), the role, steps G1–G11 and the endpoints each page calls (read them from the code). Keep the owner column.
2. FRONTEND.md sections 2 (node mock/server.mjs with PORT/MOCK_MODE; in client/: npm ci, npm run dev; npm run build, npx vite preview), 5 (product owner decisions from DECISIONS.md with links — "link: TODO" if missing, never invent URLs), 6 (libraries from client/package.json, one line why each). Leave section 7 as is.
3. "## Changes" at the end of every docs/api/*.md that lacks it; add lines for 35e675d (accounts/catalog/settings moved into mock/data, no response change) in the related files and f31382f (six reviews rev-03..rev-08, Prompt S16, initials only) in 02-catalog.md. Change nothing else in docs/api/.
4. CLAUDE.md: check against rubric criterion 7 (stack, never list, how done is checked); add only what is missing.
5. .gitignore: add .claude/.
   Do not edit client/ code or mock/. Commit and log it under ## PA#3.

## Prompt S22 — 2026-12-02 20:49

(The rubric text pasted with this prompt is the PA#3 rubric in D:\Web\PA3-rubric.md; it is not repeated here.)

đây là nội dung pa3 yêu cầu. hãy kiểm tra dự án hiện tại và bổ sung hoàn tất các mục còn thiếu/chưa hoàn thiện. Đảm bảo mức điểm tối thiểu đạt được là 90.

## Prompt S23 — 2026-12-02 21:14

Hỗ trợ điền các nội dung này vào AI-LOG giúp tôi

Prompt S0 — Audit repository against PA#3 requirementsBy hand: Read the 8-item audit checklist and used it to prioritize the PA#3 setup tasks.Prompt S1 — Update CLAUDE.md rules for PA#3By hand: Read the updated CLAUDE.md against Prompt 2 and the vite CLI, which caught the three issues fixed in Prompt S2.Prompt S2 — Fix error shape, contract file list and preview command in CLAUDE.mdBy hand: Caught the three mistakes in CLAUDE.md myself (details vs fields, numbered contract files, invalid vite --prefix flag) and verified commit bfed233.Prompt S3 — Write docs/api/README.md contract entry pointBy hand: Reviewed docs/api/README.md (auth, error shape, mock modes, and endpoint table) before committing.Prompt S4 — Write docs/api/01-auth.md auth contractBy hand: Checked the 5 demo accounts and 3 auth endpoints in docs/api/01-auth.md against README.md before committing.Prompt S5 — Write docs/api/02-catalog.md and docs/api/10-admin.mdBy hand: Skimmed 02-catalog.md and 10-admin.md to verify package prices, illustration-only sample paths, and opening hours before committing.Prompt U1 — Write API contracts 06-payments, 07-reminders, 08-jobs, 09-photos (Huy)By hand: Reviewed the aligned contracts (06–09) and README.md rows against origin/dev before opening the PR.Prompt U2 (2026-12-01) — Revert brief.md back to origin/dev state (Huy)By hand: Decided to revert brief.md to origin/dev to record Prompt U1 cleanly; verified git diff.Prompt U3 (2026-12-01) — Record Prompt U1 cleanly in brief.md (Huy)By hand: Reviewed the cleaned-up Prompt U1 entry in brief.md before committing.Prompt U4 — Escape literal `<h1>` in brief.md for Markdown preview (Huy)By hand: Spotted the broken heading size in VS Code Markdown Preview and confirmed the fix after wrapping `<h1>` in backticks.Prompt U5 — Format contracts 06, 08, 09 with Prettier for CI (Huy)By hand: Checked the GitHub Actions CI failure log and verified CI passed after pushing the formatted files.Prompt U2 (2026-12-02) — Build mock/server.mjs and mock/data (Huy)By hand: Reviewed the contract-check.mjs results (88/88 PASS) and mock mode outputs before committing and opening the PR.Prompt U3 (2026-12-02) — Build React UI for G7–G9, auth/proxy shell, and FRONTEND.md (Huy)By hand: Opened the G7–G9 screens in the browser to inspect the layout and flows before approving the commit.Prompt S6 — Check current PA#3 progressBy hand: Reviewed the progress and branch status reports; decided not to push chore/progress-log-s6 yet.Prompt U3 (Follow-up) — Port PA#2 scrapbook design into MyBookingsPage (Huy)By hand: Compared /lich-chup-cua-toi in the browser against PA#2 Screen 3 to verify the scrapbook layout and dynamic data.Prompt U3 (Follow-up 2) — Restyle AppShell header to match PA#2 (Huy)By hand: Checked the restyled header in the browser at desktop and mobile widths against PA#2.Prompt U3 (Follow-up 3) — Restore shared filter-tab and status styles in base.css (Huy)By hand: Spotted the unstyled filter buttons on /nhan-vien in the browser, shared a screenshot with the assistant, and verified the fix.Prompt S8 — Fix PA#3 Vite proxy, gitignore, CI, decisions, LF line endings, and minimal FRONTEND.mdBy hand: Reviewed the config commits on chore/pa3-config and confirmed npm run dev, npm run lint, and contract-check.mjs passed.Prompt S10 — Implement Sang's public and superadmin screensBy hand: Opened /, /packages/pkg-tot-nghiep-premium, /login, /superadmin/accounts, and /superadmin/settings in the browser to check the UI and forms.Prompt S11 — Restore the PA#2 look on home, sign-in and superadmin screensBy hand: Chose option A to commit the earlier brief.md follow-up first, then compared the rebuilt home, login, and superadmin screens in the browser against PA#2 screenshots.Prompt S12 — Merge Hiếu's and Huy's branches into feat/pa3-sang-screensBy hand: Reviewed the merge conflict resolution (keeping shared PR #17 files and moving Huy's pages into the role directories) and checked the merged app in the browser.Prompt S13 — Remove extras from the home page and fix the samples sectionBy hand: Spotted the broken "Minh họa mẫu" layout on / in the browser, approved reverting the accidental gradstudio dependency in client/package.json, and verified the fixed polaroid grid.Prompt S14 — Fill the empty image framesBy hand: Approved switching from Unsplash to Wikimedia Commons, reviewed the proposed image list before download, and checked the rendered images on /.Prompt S15 — Photo in the hero collage centre frameBy hand: Chose option 2 (photo in the centre frame with "L" kept as a corner tag) and checked the updated hero collage on /.Prompt S16 — Redesign samples and reviews, review carouselBy hand: Provided the mock-up for sections 03 and 04, then checked the redesigned polaroids and review carousel on / in the browser.Prompt S17 — Pointer cursor on "Xem chi tiết"By hand: Spotted the not-allowed cursor when hovering "Xem chi tiết" on / in the browser and verified it changed to a pointer cursor after the fix.Prompt S18 — Customer chat as a natural chat windowBy hand: Provided the chat mock-up and visually checked the redesigned /chat window in the browser.Prompt S19 — Pre-submission audit on dev (a90ffa0) against PA#3 rubricBy hand: Read checks/PA3-STATUS.md and used the prioritized P0–P7 list to assign and complete the remaining pre-submission fixes.Prompt S21 — FRONTEND.md routes/run/decisions/libraries, contract Changes, .gitignoreBy hand: Reviewed the updated FRONTEND.md sections, docs/api/ Changes entries, and .gitignore diff before committing.Prompt S22 — Pre-hand-in check against the PA#3 rubric, last fixes and self-assessment
By hand: Reviewed SELF_ASSESSMENT_REPORT.md and AI-LOG.md, and filled in the remaining By hand: lines before final hand-in.

## Prompt S24 — 2026-12-10 20:11

Kiểm tra và khởi động dự án, tiến độ hiện tại

Follow-up: Sửa lỗi cuộn ngang

Follow-up: (a PowerShell session pasted without other words: the whole FRONTEND.md section 2 block run at once in one terminal; the output is not repeated here. Errors: `EADDRINUSE :::3001`, `MOCK_MODE=slow` and `PORT=3001` not recognized, `npm ci` EPERM on the rolldown binding, `'vite' is not recognized`.)

Follow-up: Có, sửa đi

Follow-up: (screenshot of the home page: "Không thể tải danh mục studio" in section 01) và mất mục 3

## Prompt S25 — 2026-12-10 20:41

(Four mock-up images attached: hero and header; "01 Dịch vụ" cards, sent twice; "04 Đánh giá" with the call-to-action band and footer.)

Điều chỉnh lại giao diện như hình ảnh được cung cấp

Follow-up: (mock-up image attached: "02 Quy trình" and "03 Thư viện ảnh") chỉnh thêm hai mục này nữa
