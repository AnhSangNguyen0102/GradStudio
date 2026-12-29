# Project rules – GradStudio

Website of a graduation photo studio. These rules are mandatory: if a request conflicts with one, say so.

Also mandatory, by task:

- **Every task, start and end:** [workflow.md](docs/rules/workflow.md) – `brief.md`, `AI-LOG.md`, Git
- Server, API or tests: [engineering.md](docs/rules/engineering.md)
- Pages and CSS: [ui.md](docs/rules/ui.md)
- Flow G1–G11, business rules, example story: [product.md](docs/rules/product.md)

## Stack

- `client/`: React + Vite, React Router, plain CSS with `client/src/styles/tokens.css`.
- `server/`: Node 22, Express 5, ES modules, PostgreSQL 17 through `pg`, JWT, Vitest + Supertest.
- `docs/api/`: the API contract, the only source of truth. `mock/`: PA#3 mock server. `pa2/`: frozen, do not edit.

## Commands (from the root)

- Formatter: `npm run format:check`
- Linter: `npm run lint`
- Server tests: `npm test --prefix server`
- Client build: `npm run build --prefix client`
- Seed: `npm run seed --prefix server`
- Start server: `npm start --prefix server`

Install with `npm ci`, `npm ci --prefix client` and `npm ci --ignore-scripts --prefix server`. Copy `server/.env.example` to `server/.env`.

## Conventions

- Text on screen is Vietnamese with full diacritics; code, comments and docs are English.
- Contract first: change `docs/api/`, commit, then write code. Every error has the shape `{"error": {"code", "message", "fields"}}`.
- Test first: commit the failing test, then the code that makes it pass.
- Conversations are Chưa trả lời / Đang tư vấn / Đã chốt lịch / Hoàn thành; bookings are Chờ cọc 30% / Đã đặt lịch / Hoàn thành / Đã hủy. Never "Đã xác nhận".
- One task, one branch, one PR into `dev`, with a review and a green CI. No direct push to `main` or `dev`.

## NEVER

- Never call an endpoint that is not in `docs/api/`: say it is missing.
- Never edit `docs/api/` or `mock/` unless the task says so, and never to match front-end code.
- Never edit, weaken, skip or delete a test, the contract or the seed to make something pass: if one looks wrong, say so.
- Never claim a check passed without pasting its real output.
- Never commit `.env`, `marking.env` or a real secret, or put a fallback secret in code.
- Never build a query from strings: use `$1, $2…`, and an allow-list for sort and filter names.
- Never take the role or user id from anything but the token checked with `jwt.verify`.
- Never trust an amount, price or status from the client.
- Never send a stack trace or internal error message in a response.
- Never allow a CORS origin outside `CORS_ORIGIN`.
- Never trust an upload's name or type: check size and first bytes, make up the name, store it in `UPLOAD_DIR`.
- Never write packages, prices, bookings, staff or names into components.
- Never ship a data screen without loading, error with Retry, and empty states.
- Never use an absolute API URL in client code.
- Never hide sideways overflow with `overflow-x: hidden` or `clip` on the page or a wrapper: fix the element that sticks out.
- Never reserve staff or a room without a lock: lock, check and write in one transaction, and test concurrent requests.
- Never ship an effect that sends a POST without testing it under React StrictMode: one POST, then a result or an error on screen.
- Never read a time without an offset in the machine's time zone: it is studio time (UTC+7). Test time rules with the server in UTC.
- Never add demo controls (role switchers, "simulate" buttons).
- Never add an npm dependency without asking the team.
