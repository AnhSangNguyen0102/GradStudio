# Project Rules – GradStudio (PA#4: Express back end + PA#3 front end)

Read `brief.md` first, then `PA4-rubric-express-back-end.pdf`, `docs/api/` and `docs/DECISIONS.md`. These rules are mandatory. If a request conflicts with a rule, say so instead of silently ignoring the rule.

The PA#2 static pages live in `pa2/` and are frozen (tag `pa2`). Do not edit anything in `pa2/`.

## PA#4 deliverables

- `server/` — Express server with its own `package.json` and committed `package-lock.json`; `server/src/` split into routes, middleware, data access, and ONE module that reads the environment (`server/src/config.js`); `server/test/`; `server/.env.example` listing every variable the server reads, with placeholders.
- Schema/migrations in the repository and `npm run seed` (same state on an empty and on a seeded database), with the 7 demo accounts: `linh`, `customer2`, `thao`, `mai`, `tuan`, `staff3`, `superadmin`.
- `docs/api/` — the contract, kept current; every change has its line under `## Changes`, committed before the code.
- `client/dist/` — rebuilt against the real server (relative `/api` paths, 401 → sign-in with a message, server refusal reasons shown on screen).
- `BACKEND.md` — sections 1–10 of the PA#4 rubric.
- `brief.md` — exact prompts given to the assistant for PA#4 (replaces the PA#3 one, which stays in the history).
- `AI-LOG.md` — log entries under `## PA#4` heading (earlier entries kept above).
- `SELF_ASSESSMENT_REPORT.md` — for PA#4. `marking.env` (gateway sandbox credentials) goes beside the zip, never in git.
- The PA#3 mock (`mock/`) may stay for front-end work; it is not marked in PA#4.

## Stack and commands

- Client: React + Vite in `client/`, React Router with `BrowserRouter`, plain CSS using `client/src/styles/tokens.css`, no form library, no CSS framework. No new npm dependency without asking the team first.
- API: `docs/api/` is the contract and the only source of truth. Base path `/api`, header `"Authorization: Bearer <token>"`.
- Server: Node 22 (grader runs `node:22-slim`), Express 5 in `server/`, ES modules, PostgreSQL 17 through `pg` (parameterised queries), `bcryptjs` for passwords, `jsonwebtoken` for JWT, Vitest + Supertest for tests. Reached only through `DATABASE_URL`; no cloud database, no database file in the repository. Listens on `PORT` on every interface (`app.listen(PORT)`), API under `/api`. `server/src/app.js` exports `createApp()` (no listen) for tests; `server/src/index.js` listens.
- Server packages: only packages that work with `npm ci --ignore-scripts` (no native `bcrypt`, `sharp`, `better-sqlite3`, ORMs that download an engine). No new dependency without asking the team first.
- Server commands (inside `server/`): `npm ci --ignore-scripts`, `npm run seed`, `npm start`, `npm test` (offline, on an empty database, under 5 minutes).
- Mock (PA#3, kept for front-end work): `mock/server.mjs`, Node built-in modules only (`node:http`, `node:fs`...), port 3001 (`PORT` env, default 3001), `MOCK_MODE` = `normal` | `slow` | `error` | `empty`, data in `mock/data/`.
- Proxy: The client calls only relative paths (`/api/...`). Vite proxies `/api` to `http://localhost:3001` in both `server.proxy` and `preview.proxy`.
- Commands:
  - Mock server: `node mock/server.mjs`
  - Client dev: `npm run dev --prefix client` (or inside `client/`: `npm run dev`)
  - Client build: `npm run build --prefix client` (or inside `client/`: `npm run build`)
  - Client preview: cd client; npm run build; npx vite preview
  - Lint & format: `npm run lint`, `npm run format:check`

## Contract first (`docs/api/`)

- `docs/api/` is the contract between client and server (mock in PA#3, Express in PA#4).
- Base path `/api`, header `Authorization: Bearer <token>`.
- One error shape for the whole API: {"error": {"code": "...", "message": "...", "fields": {"<field>": "<message>"}}}. "fields" appears only on 400 VALIDATION_ERROR, one Vietnamese message per invalid field; "message" is Vietnamese and safe to show.
- `docs/api/README.md` specifies base path, auth header, error format, HTTP status codes, and an endpoint index table: method, path, allowed roles, and the file describing it.
- One file per resource, numbered because examples are sent in alphabetical order: 01-auth.md, 02-catalog.md, 03-chat.md, 04-schedule.md, 05-bookings.md, 06-payments.md, 07-reminders.md, 08-jobs.md, 09-photos.md, 10-admin.md. For each endpoint: who may call, path/query params, request body types/limits/required fields, success response, and error responses (`400` with field errors, `401`, `403`, `404`, `409`).
- Examples we can send: each endpoint has at least one example fenced as `http` (request block followed by response block). Token syntax: `Authorization: Bearer {{token:linh}}`.
- `## Changes` section at the end of each file: date, what changed, and why.
- Changing an endpoint requires updating `docs/api/` first, committing it before front-end code, and logging it under `## Changes`.

## Main flow (G1–G11) & business rules

The names, package, times, and prices follow the brief's example story:

- G1 (Visitor): Studio home and catalogue: services, packages, prices, extras, sample photos, reviews (no sign-in).
- G2 (Everyone): Sign in with demo account, role-based landing, sign out.
- G3 (Customer): Ask in chat or send booking request (shoot type, preferred date/time, extras).
- G4 (Admin): Conversation list with statuses (Chưa trả lời, Đang tư vấn, Đã chốt lịch, Hoàn thành); open and reply.
- G5 (Admin): Clash check for time, people, room: clear text explanation of clash and alternative free time; propose in chat.
- G6 (Customer & Admin): Customer agrees or declines proposed time in chat. Until customer agrees, "Tạo booking" button is disabled with visible reason. Admin creates booking linked to conversation with status **Chờ cọc 30%**.
- G7 (Customer): "Lịch chụp của tôi": booking details (agreed times, package, price 1.800.000đ, deposit 540.000đ, remainder 1.260.000đ). Pay deposit through test gateway route: success → **Đã đặt lịch**; failure → stays **Chờ cọc 30%** with error message. Customer reminders listed with email status.
- G8 (Staff): Assigned work (when, where, what); update job status; upload preview photos.
- G9 (Customer): Booking gallery: select photos (up to package limit of 30); pay remaining 70%; press "Nhận ảnh" once final file link is provided → **Hoàn thành**.
- G10 (Admin): Bookings with payment status; change or cancel booking with clash check; add final file link.
- G11 (Superadmin): Admin accounts (list, create); system settings (opening hours, reminder timing).

Business rules:

- Clash check: two time ranges overlap when `a.start < b.end && b.start < a.end`.
- Payments go through a real gateway sandbox (VNPay); the server confirms a payment by checking the signature on the Return URL and compares the amount with the one it computes from the booking (R3, R8). Return URL: `http://localhost:4173/...`.
- Signed-in user and token live in one React context, read via hook; protected routes redirect to sign-in and back; unauthorized roles are turned away.

## Content and data

- All displayed text is in Vietnamese with full diacritics. Docs, code, identifiers and comments are in English.
- Status names, exactly:
  - Conversations: Chưa trả lời / Đang tư vấn / Đã chốt lịch / Hoàn thành. Never "Đã xác nhận".
  - Bookings: Chờ cọc 30% / Đã đặt lịch / Hoàn thành (+ cancelled status decided in `docs/DECISIONS.md`).
- Example story: Linh (Nguyễn Thùy Linh), Admin Thảo, make-up 13:00–14:00 with Mai, shoot 14:00–16:00 with Tuấn in Phòng B, Mai busy 08:00–12:00, Gói Tốt nghiệp Premium (2 giờ, 30 ảnh chỉnh), 1.800.000đ / 540.000đ / 1.260.000đ, GS-1024. Keep the long sample name "Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)".
- No photos of real people anywhere (illustrations or initials only).
- Do not build anything from the brief's "Not building" list.

## Design and accessibility (carried over from PA#2)

- Scrapbook / film-journal style from PA#2; handwriting font only for decoration, never for labels, buttons or important facts.
- Works at 360, 768 and 1280 px with no sideways scroll; mobile first, breakpoints 768 px and 1024 px.
- Spacing only from the scale 4/8/12/16/24/32/48 (+64/80) via `--space-*` in `tokens.css`. No `!important`. No fixed widths on layout boxes.
- Never truncate with `…` or `text-overflow: ellipsis`; long Vietnamese names wrap.
- No `position: fixed/sticky` chat and no column with its own scrollbar.
- A status or clash is never shown by colour alone: always icon + text.
- Body text ≥ 16 px, contrast ≥ 4.5:1, visible focus, keyboard works, standalone buttons/links ≥ 44 px tall at 360 px.
- One `<h1>` per page, no skipped heading levels, every input has a visible `<label>`, every image has `alt`.
- Navigation is a `<Link>`/`<a href>`, an action is a `<button>`. Every page has loading, empty and error states.

## NEVER (mandatory for every assistant on the team)

- Never call an endpoint that is not in `docs/api/`. If one is missing, STOP and say so; do not invent it.
- Never edit `docs/api/` or `mock/` unless the task explicitly says so. Never change the contract or the mock to match front-end code.
- Never write main-flow data (packages, prices, conversations, bookings, staff, photos, names) into components: it all comes from the API.
- Never ship a data screen without loading, error-with-Retry, and empty states.
- Never use absolute URLs like `http://localhost:3001` in client code.
- Never add demo controls (role switchers, "simulate" buttons). Changing role = sign out and sign in.
- Never claim a check passed without pasting its real output.
- Never commit `.env`, `marking.env` or any real secret; never a fallback secret in code (`process.env.JWT_SECRET || 'secret'`). Without `JWT_SECRET` the server stops with a message.
- Never `cors()` with no options and never `Access-Control-Allow-Origin: *`; an allowed origin comes from `CORS_ORIGIN` only.
- Never build a query from strings (template strings or `+`): request data always goes in as `$1, $2…` parameters; sort/filter field names are checked against an allow-list.
- Never edit, weaken, skip (`.skip`, `.only`, todo) or delete a test, the contract or the seed to make something pass. If a test looks wrong, STOP and say so.
- Never take the role (or user id) from the request body or query: it comes from the verified token (`jwt.verify`, never `jwt.decode`).
- Never send a stack trace or an internal error message in a response; one error handler, one error shape.
- Never trust a client amount, price or status: the server computes money (R3) and status changes (R6).
- Never store an upload under the client's file name or trust its declared type: check size and first bytes, make up the name, keep files in `UPLOAD_DIR` outside `server/src/`.

## Tests first (PA#4)

- Infrastructure with no rule in it (package.json, app skeleton, db pool, error handler, test runner) may be committed without a red test first.
- Every rule R1–R9 and flaw S1–S5: write the test, run it, see it FAIL for the right reason, COMMIT it; only then write the code that makes it pass, in a later commit.
- Name each test with its id first: `R3 deposit amount comes from the package`, `S2 server refuses to start without JWT_SECRET`. Each test sends real HTTP requests to the app (Supertest on `createApp()`).
- A test must not pass on an endpoint that does not exist yet: in the same test, include a request that must SUCCEED (e.g. correct sign-in returns 200 with a token) next to the request that must be refused.
- After every assistant change run `git diff -- server/test docs/api`; any change there that was not asked for is rejected and logged.
- Commit before each request to the assistant, so each of its changes is its own diff.

## How done is checked

- In `server/`, from a clean copy: `rm -rf node_modules && npm ci --ignore-scripts`, copy `.env.example` to `.env` (set `DATABASE_URL`, a long random `JWT_SECRET`), `npm test` on an empty database, then `npm run seed && npm start` on a fresh database (seed run twice gives the same state).
- Send every example in `docs/api/` (contract-check against the real server) and every check in `BACKEND.md` section 5.
- Walk G1–G11 from `client/dist/` (`npx vite preview`) on the real server with the network off; restart the server without seeding and the data is still there; restart with another `JWT_SECRET` and pages send the user to sign-in with a message.
- Front end: open every route directly after sign-in and after a reload; check 360, 768 and 1280 px (no sideways scroll, tap targets ≥ 44 px).

## Git

- Branches: `main` (stable, deployed) ← `dev` (daily integration) ← `feat/...`, `fix/...`, `chore/...` (one task each).
- No direct pushes to `main` or `dev`. A PR into `dev`, one teammate reviews within 12 hours, CI green. Write `Closes #<issue>` in the PR.
- `dev` → `main` only at the weekly review.
- Small commits with clear messages (`feat: add photo selection counter`).

## AI-LOG and brief protocol (automatic – do this in EVERY task, without being asked)

Prompt prefixes: S = Sang, H = Hiếu, U = Huy. Ask the person who they are if you do not know.

At the START of every task:

1. Append the person's request WORD FOR WORD to the end of brief.md, under
   `## Prompt <prefix><n> — <YYYY-MM-DD HH:MM>` (n = that person's last number + 1).
   Do not summarise, translate or fix it. A follow-up inside the same task goes under the same prompt as `Follow-up:`.
2. Run `git status`. If there are uncommitted changes you did not make, STOP and ask the person to commit them first, so your work is its own diff.
3. Note the starting commit: `git rev-parse --short HEAD`.

At the END of every task, BEFORE your final reply:

4. Run `git diff --stat <start>` and `git diff <start> -- docs/api server/test mock`.
   If docs/api/, server/test/ or mock/ changed and the task did not explicitly ask for it, revert those changes and record it under Rejected.
5. Append ONE entry at the end of AI-LOG.md, under the `## PA#4` heading (create the heading once if it is missing; never edit or reorder entries above it):

```md
### <YYYY-MM-DD> — Prompt <prefix><n> — <steps G…> — <short title>

Tool: <tool and model>
Asked for: <one sentence; full text in brief.md Prompt <prefix><n>>
Commits: <short hashes of the commits made in this task>
Checks run: <each check and its REAL result, e.g. "MOCK_MODE=empty on /khach/lich-chup: EmptyState shown", "git diff -- docs/api mock: empty">
Kept: <what was delivered as written>
Changed: <what was wrong, WHICH CHECK caught it (a named test such as "S4 customer2 cannot read GS-1024", a request, git diff -- server/test docs/api, contract-check), and what was done>
Rejected: <what was thrown away and why>
By hand: (person to fill in)
```

Rules for the log:

- Changed/Rejected must be specific enough to find in the commits. Write "none" only when nothing went wrong, and then the "Checks run" line must list what was checked.
- If the person rejects or corrects your output during the conversation, log it under Changed or Rejected with their reason.
- Never write a check as passed unless you ran it in this session and saw its output. Never guess what the person did by hand.
- Commit brief.md and AI-LOG.md together with the task's last commit.
