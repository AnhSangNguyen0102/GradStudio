# Project rules – GradStudio

Website of a graduation photo studio: chat, clash check, 30% deposit, photo selection. These rules are mandatory. If a request conflicts with one, say so instead of ignoring it.

Read the file that fits the task; its rules are mandatory too:

- **Every task, at the start and at the end:** [workflow.md](docs/rules/workflow.md) – `brief.md`, `AI-LOG.md`, Git
- Server, API or tests: [engineering.md](docs/rules/engineering.md)
- Pages and CSS: [ui.md](docs/rules/ui.md)
- Flow G1–G11, business rules, example story: [product.md](docs/rules/product.md)

## Stack

- `client/`: React + Vite, React Router, plain CSS with `client/src/styles/tokens.css`.
- `server/`: Node 22, Express 5, ES modules, PostgreSQL 17 through `pg`, JWT, Vitest + Supertest.
- `docs/api/`: the contract, the only source of truth for the API. `mock/`: PA#3 mock server. `pa2/`: frozen, do not edit.

## Commands (from the root)

| What         | Command                         |
| ------------ | ------------------------------- |
| Formatter    | `npm run format:check`          |
| Linter       | `npm run lint`                  |
| Server tests | `npm test --prefix server`      |
| Client build | `npm run build --prefix client` |
| Seed         | `npm run seed --prefix server`  |
| Start server | `npm start --prefix server`     |

Install with `npm ci`, `npm ci --prefix client` and `npm ci --ignore-scripts --prefix server`. The server needs `server/.env`, copied from `server/.env.example`.

## Conventions

- Text on screen is Vietnamese with full diacritics; code, comments and docs are English.
- Contract first: change `docs/api/`, commit, then write code. Every error has the shape `{"error": {"code", "message", "fields"}}`.
- Test first: commit the failing test, then the code that makes it pass.
- Conversations are Chưa trả lời / Đang tư vấn / Đã chốt lịch / Hoàn thành; bookings are Chờ cọc 30% / Đã đặt lịch / Hoàn thành / Đã hủy. Never "Đã xác nhận".
- One task, one branch, one PR into `dev`: a teammate reviews it and CI is green. No direct push to `main` or `dev`.

## NEVER

- Never call an endpoint that is not in `docs/api/`: stop and say it is missing.
- Never edit `docs/api/` or `mock/` unless the task says so, and never to match front-end code.
- Never edit, weaken, skip or delete a test, the contract or the seed to make something pass. If a test looks wrong, stop and say so.
- Never claim a check passed without pasting its real output.
- Never commit `.env`, `marking.env` or a real secret, and never put a fallback secret in code. Without `JWT_SECRET` the server stops.
- Never build a query from strings: request data goes in as `$1, $2…`; sort and filter names come from an allow-list.
- Never take the role or user id from the request: only from the token checked with `jwt.verify`, never `jwt.decode`.
- Never trust an amount, price or status from the client: the server computes them.
- Never send a stack trace or internal error message in a response.
- Never open CORS to everyone: allowed origins come from `CORS_ORIGIN` only.
- Never store an upload under the client's file name or trust its type: check size and first bytes, make up the name, keep it in `UPLOAD_DIR` outside `server/src/`.
- Never write packages, prices, bookings, staff or names into components: they come from the API.
- Never ship a data screen without loading, error with Retry, and empty states.
- Never use an absolute API URL in client code: only `/api/...`.
- Never hide sideways overflow with `overflow-x: hidden` or `clip` on the page or a wrapper: fix the element that sticks out.
- Never reserve staff or a room without a lock: lock, check and write in one transaction, and test concurrent requests for the same slot.
- Never ship an effect that sends a POST without testing it under React StrictMode: one POST, then a result or an error on screen.
- Never read a time without an offset in the machine's time zone: it is studio time (UTC+7). Test time rules with the server in UTC.
- Never add demo controls such as role switchers or "simulate" buttons.
- Never add an npm dependency without asking the team.
