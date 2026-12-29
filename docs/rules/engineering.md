# Engineering rules: stack, contract, tests, final check

Mandatory, like `CLAUDE.md`, which links here. Moved out of it in PA#5 to keep that file short.

## Stack and commands

- Client: React + Vite in `client/`, React Router with `BrowserRouter`, plain CSS using `client/src/styles/tokens.css`, no form library, no CSS framework. No new npm dependency without asking the team first.
- API: `docs/api/` is the contract and the only source of truth. Base path `/api`, header `"Authorization: Bearer <token>"`.
- Server: Node 22 (grader runs `node:22-slim`), Express 5 in `server/`, ES modules, PostgreSQL 17 through `pg` (parameterised queries), `bcryptjs` for passwords, `jsonwebtoken` for JWT, Vitest + Supertest for tests. Reached only through `DATABASE_URL`; no cloud database, no database file in the repository. Listens on `PORT` on every interface (`app.listen(PORT)`), API under `/api`. `server/src/app.js` exports `createApp()` (no listen) for tests; `server/src/index.js` listens.
- Server packages: only packages that work with `npm ci --ignore-scripts` (no native `bcrypt`, `sharp`, `better-sqlite3`, ORMs that download an engine). No new dependency without asking the team first.
- Only `server/src/config.js` reads the environment; `server/.env.example` lists every variable, with placeholders.
- The seed gives the same state on an empty and on a seeded database, with 7 demo accounts: `linh`, `customer2`, `thao`, `mai`, `tuan`, `staff3`, `superadmin`.
- `client/dist/` is committed: rebuild it after every change in `client/src/`.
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

## Details of the NEVER list

`CLAUDE.md` has the short form of each rule; these details belong to it.

- Secrets: no `process.env.JWT_SECRET || 'secret'`. Without `JWT_SECRET` the server stops with a message.
- CORS: never `cors()` with no options and never `Access-Control-Allow-Origin: *`.
- Queries: no template strings and no `+`; sort and filter field names are checked against an allow-list.
- Roles: never from the request body or query, and never through `jwt.decode`.
- Money and status: the server computes amounts (R3) and status changes (R6).
- Uploads: `UPLOAD_DIR` stays outside `server/src/`; the client's file name is never used.
- Locks: test concurrent requests for the same staff and room.
- Client calls: relative paths only, `/api/...`.
