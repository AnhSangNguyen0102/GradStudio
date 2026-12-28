# GradStudio harness

## 2. The gates

All gates run on demand from the repository root and automatically in GitHub Actions CI (`.github/workflows/ci.yml`) on every push and every pull request into `dev` or `main`. No pre-commit hook is configured.

| Gate         | What it checks                                                                                                                     | Tool                                                                                                | Command (from root)             | Where it runs                                                     | Commit that added it                                                                                                                                                                  | Red run / commit → green fix                                                                                                                                                                                                                                                                                                                                                   |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Formatter    | Consistent code and Markdown formatting (LF endings, single quotes, 100-char width via `.prettierrc`, `.prettierignore`)           | Prettier (`prettier@3.10.1`)                                                                        | `npm run format:check`          | Local, CI (`.github/workflows/ci.yml`)                            | `feac88b` (config & script, 2026-11-14); `e72f08b` (added to CI, 2026-11-14); `4e970ed` (added `endOfLine: "lf"` and `.gitattributes`, 2026-12-02)                                    | PA#3 CI run #12 (`636c778`, 2026-12-01, unformatted contracts 06/08/09) → green in `500693f`; PA#4 CI run #62 (`ab132a8`, 2026-12-17, unformatted PA#4 files) → green in `07507e3`                                                                                                                                                                                             |
| Linter       | JS/JSX bugs, React hook rules (warnings fail via `--deny-warnings`), and unused variables across `client/`, `mock/`, and `server/` | `oxlint@1.93.0` (`client/`) + ESLint (`eslint@10.15.0`, `eslint.config.js` for `mock/` & `server/`) | `npm run lint`                  | Local, CI (`.github/workflows/ci.yml`)                            | `feac88b` (oxlint & ESLint, 2026-11-14); `e72f08b` (CI, 2026-11-14); `a5d2c33` (re-added `server/` & removed `eslint-disable`, 2026-12-26); `71ae58b` (`--deny-warnings`, 2026-12-26) | PA#5 CI run #73 (push) & #74 (PR) on `00de1e7` (after `71ae58b` enabled `oxlint --deny-warnings`, failing on 3 `react(set-state-in-effect)` warnings in `StaffJobsPage.jsx:48`, `MyBookingsPage.jsx:92`, `BookingGalleryPage.jsx:119`) → green in CI run #75 & #76 (`05b2e17`, fixed in `38e8674` without disabling any rule)                                                  |
| Server tests | Contract behavior, business rules R1–R9, and security flaws S1–S5 via real HTTP requests against PostgreSQL 17                     | Vitest (`vitest@4.1.12`) + Supertest (`supertest@7.3.2`) + `postgres:17`                            | `npm test --prefix server`      | Local, CI (`.github/workflows/ci.yml` with `postgres:17` service) | `153373b` (Vitest + Supertest in `server/`, 2026-12-16); `10c9a2f` (added to CI with `postgres:17`, 2026-12-26)                                                                       | PA#5 CI run #82 on `36d9c11` (2026-12-27, red test for preferred date in the past, S-5) → green in CI run #83 & #84 (`c820331`, fixed in `6bd08df`). Locally during PA#4, every rule's test-first commit also ran red before its fix commit (e.g. S2 `6f321a5` → `069327d`, S3 `17b7628` → `f444786`, R4 concurrency `fb57776` → `530e97f`, R9 timezone `63db162` → `eebf693`) |
| Client build | Production bundle compiles cleanly with Vite (syntax, imports, asset resolution)                                                   | Vite (`vite@8.3.8`)                                                                                 | `npm run build --prefix client` | Local, CI (`.github/workflows/ci.yml`)                            | `feac88b` (Vite build script, 2026-11-14); `e72f08b` (added to CI, 2026-11-14)                                                                                                        | Has not gone red on CI yet. The three gates required by the rubric (Formatter, Linter, Server tests) have all failed on CI and been fixed; Client build is an extra bundle check in CI whose syntax/import issues are caught earlier by local builds and the linter.                                                                                                           |

### CI workflow changes and gate relaxations (disclosed)

- **CI trigger broadened (`8f4b041`, 2026-12-26):** `.github/workflows/ci.yml` originally ran `push:` only on `dev` and `main` (`e72f08b`). Commit `8f4b041` removed the branch filter under `push:` so CI runs the exact same commands on every push to any branch.
- **Two lint/CI relaxations in `fe892d0` (`2026-12-02`, `chore: remove old server/ and point scripts and CI to mock/`):**
  1. **Added `ignoreRestSiblings: true` (and `^_` ignore patterns) to `no-unused-vars` in `eslint.config.js`:** Needed so object rest destructuring (such as stripping `password` before returning a user object in `mock/server.mjs`) does not trigger false positives, and so intentionally unused `_`-prefixed parameters are allowed without disable comments. This same `argsIgnorePattern: '^_'` later allowed removing the only `eslint-disable-next-line no-unused-vars` in `server/src/middleware/errors.js` by renaming `next` to `_next` while keeping Express's required 4-parameter error middleware signature (`a5d2c33`).
  2. **Removed `server/` from `eslint.config.js`, root `package.json`'s `lint` script, and `.github/workflows/ci.yml`:** In PA#3, the team deleted the early placeholder `server/` folder and switched to the standalone Node `mock/server.mjs`, so linting and CI were pointed at `mock/` instead. When the real Express `server/` was created in PA#4 (`153373b`), `server/` was not re-wired into root lint and CI until PA#5: `10c9a2f` (H-2) restored `npm test --prefix server` in CI against `postgres:17`, and `a5d2c33` (H-3) restored `server/**/*.{js,mjs}` in `eslint.config.js` and `eslint mock server` in root `package.json`.
- **Generated output ignored (`0dc00e0`, 2026-12-02):** Added `client/dist/**` (and `dist`) to `eslint.config.js` ignores, `.prettierignore`, and `client/.oxlintrc.json` so built Vite bundles are not linted or reformatted as source code.
- **No rules disabled to go green:** There are zero `eslint-disable` or `oxlint-disable` comments in `client/src/`, `server/src/`, `server/test/`, or `mock/`, and zero `.skip`/`.only` tests.

## 3. How to run them

Prerequisites: **Node.js 22** (CI uses `node-version: 22`; grading runs in `node:22-slim`) and **PostgreSQL 17** (`postgres:17`).

### Setup from a fresh copy

Run from the repository root:

```sh
npm ci
npm ci --prefix client
npm ci --ignore-scripts --prefix server
```

Start an empty local PostgreSQL 17 database (for example with Docker):

```sh
docker run -d --name gradstudio-pg \
  -e POSTGRES_USER=gradstudio \
  -e POSTGRES_PASSWORD=gradstudio-local \
  -e POSTGRES_DB=gradstudio_test \
  -p 5432:5432 \
  postgres:17
```

Copy `server/.env.example` to `server/.env`:

```sh
cp server/.env.example server/.env
```

Variables in `server/.env.example` for running the gates:

- `DATABASE_URL` — set to the empty PostgreSQL 17 database (e.g. `postgres://gradstudio:gradstudio-local@localhost:5432/gradstudio_test`). Tests create the schema and seed what they need automatically.
- `JWT_SECRET` — set to any long random non-empty string (required by S2; the server refuses to start if unset or empty).
- `CORS_ORIGIN` (`http://localhost:4173`) and `APP_NOW` (`2026-10-23T14:00`) — keep the defaults from `server/.env.example`.
- `UPLOAD_DIR`, `SMTP_*`, and `VNP_*` — keep the placeholders from `server/.env.example` for the offline gate suite (tests use temporary directories, local SMTP test servers, and test-only VNPay keys; real sandbox credentials live only in `marking.env` outside the repository).

### Gate commands

Every gate runs from the repository root, using the exact same commands as `CLAUDE.md` and `.github/workflows/ci.yml`:

| Gate         | Command (from root)             |
| ------------ | ------------------------------- |
| Formatter    | `npm run format:check`          |
| Linter       | `npm run lint`                  |
| Server tests | `npm test --prefix server`      |
| Client build | `npm run build --prefix client` |

Run all four in order:

```sh
npm run format:check
npm run lint
npm test --prefix server
npm run build --prefix client
```

### CI Actions page

[GitHub Actions — GradStudio](https://github.com/AnhSangNguyen0102/GradStudio/actions)

## 7. What we would change

On our next project, the first gate we would set up is CI running the full test suite and strict linting (`--deny-warnings`) on every branch push from day one. In GradStudio, CI initially triggered on `push` only for `dev` and `main` (`e72f08b`), dropped `server/` from ESLint and CI during PA#3 (`fe892d0`), and let `oxlint` warnings pass silently until PA#5 (`8f4b041`, `10c9a2f`, `a5d2c33`, `71ae58b`). Because of that, feature branches only received automatic formatting checks on CI while three `react(set-state-in-effect)` warnings sat unnoticed across PA#3–PA#4 (`38e8674`), and backend bugs such as the R4 concurrency race (`530e97f`) and the UTC `APP_NOW` reminder bug (`eebf693`) surfaced only when someone ran tests manually or during a container audit. Running both tests and zero-warning linting automatically on every push from the very first commit catches assistant mistakes on the exact commit that introduces them instead of letting them compound across milestones.
