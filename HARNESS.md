# GradStudio harness

## 1. Team

| Full name         | Student ID | Parts of GradStudio                                                                                                                                                                                                                                                                       |
| ----------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lê Hoàng Hiếu     | 24120048   | PA#2: Screen 2, chat advice and clash handling. PA#3: contracts 03–05 and their mock data, screens G3–G6 and G10. PA#4: payments, reminders, jobs and photos (06–09), rules R4–R6, R8 and R9, uploads (S5), the VNPay sandbox account. PA#5: sections 5 and 6 of this file, the log audit |
| Lê Nguyễn Gia Huy | 24120061   | PA#2: Screen 3, my bookings. PA#3: contracts 06–09, the mock server, screens G7–G9. PA#4: server foundation, database schema and seed, sign-in and JWT, catalogue and accounts (01, 02, 10), S1–S3. PA#5: the gates and CI                                                                |
| Nguyễn Anh Sang   | 24120131   | PA#2: repository, Screen 1, shared CSS. PA#3: contracts 01, 02 and 10, design system, screens G1, G2 and G11. PA#4: chat, clash check and bookings (03–05), rules R1–R3 and R7, the story seed, packaging. PA#5: the rules file, sections 1 and 4 of this file, the preferred-date fix    |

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

## 4. Rules file timeline

The rules file is [CLAUDE.md](CLAUDE.md). `git log --follow -p -- CLAUDE.md` shows every change below.

| Date       | Commit    | Change                                                                                                                                                                | What made us change it                                                                                                                      |
| ---------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-10 | `b026d21` | First version in the repository, 76 lines for PA#2: static HTML and CSS only, sample story, status names, “Forbidden” list, log protocol                              | Team decision: write the rules before the first page (`AI-LOG.md`, 2026-11-07 “Static setup: rules, checks, templates”)                     |
| 2026-11-11 | `965ecfd` | Added four lines: breakpoints and no fixed widths, spacing scale, never hide overflow, 44 px buttons and 16 px text                                                   | Incident 5.1: the final responsive pass found the page 370 px wide on a 360 px screen                                                       |
| 2026-11-11 | `2fc3da2` | Changed the “Check” line: `run_checks.py` takes screenshots only with `--screenshots`                                                                                 | The script had been overwriting the screenshots taken for hand-in (`AI-LOG.md`, 2026-11-11 “Check script no longer overwrites screenshots”) |
| 2026-11-11 | `4a86f31` | Added: keep the long sample name “Tôn Nữ Hoàng Bảo Ngọc…” and let it wrap at every width                                                                              | Review of the self-assessment (`AI-LOG.md`, 2026-11-11 “Re-score the self-assessment after the last fixes”)                                 |
| 2026-11-14 | `3e993c7` | Replaced the file for a React client and an API: Express, Prisma, Supabase, contract first, security and business rules. The overflow rule of `965ecfd` was lost here | Team decision: PA#2 was handed in and the stack changed (`AI-LOG.md`, 2026-11-14 “Replace CLAUDE.md for React + API phase”)                 |
| 2026-11-14 | `feac88b` | Blank lines only, added in the commit that created the client and server folders                                                                                      | No rule changed                                                                                                                             |
| 2026-11-30 | `0dc672f` | Rewrote the file for PA#3: React, contract and mock; removed Prisma and Supabase; added the NEVER list, “How done is checked” and the `brief.md` protocol             | Audit against the PA#3 rubric (Prompts S0 and S1)                                                                                           |
| 2026-11-30 | `bfed233` | Changed three lines: `fields` instead of `details` in the error shape, numbered contract files, a preview command that works                                          | Incident 5.2 (Prompt S2)                                                                                                                    |
| 2026-12-16 | `7cbb00c` | Changed for PA#4: Express and PostgreSQL, tests first, and eight NEVER lines on secrets, CORS, SQL, tests, roles, error messages, amounts and uploads                 | Huy read the PA#4 rubric while setting up the server (Prompt U6)                                                                            |
| 2026-12-26 | `e88cb63` | Cut from 2466 to 600 words; the long sections moved to `docs/rules/` in `17063d5`; the PA#4 deliverables removed                                                      | Team decision, S-3 in `docs/pa5/PHAN-CONG.md`: too long to read in two minutes (Prompt S38)                                                 |
| 2026-12-28 | `d15d486` | Added: never hide sideways overflow, fix the element that sticks out                                                                                                  | Incident 5.1; the rule had been lost in `3e993c7`                                                                                           |
| 2026-12-28 | `a5881f5` | Added: lock staff and rooms, check and write in one transaction, test concurrent requests                                                                             | Incident 5.3                                                                                                                                |
| 2026-12-28 | `55aff01` | Added: test every effect that sends a POST under React StrictMode                                                                                                     | Incident 5.4                                                                                                                                |
| 2026-12-28 | `af4baff` | Added: a time without an offset is studio time (UTC+7)                                                                                                                | Incident 5.5                                                                                                                                |
| 2026-12-28 | `0bb8258` | Shortened from 698 to 598 words, no rule removed; details moved to `docs/rules/engineering.md`                                                                        | Hiếu’s review of PR 42: the rules added the same day had taken the file over the limit of S-3                                               |

## 5. Self-review

### 5.1 PA#2 — A 360 px screen needed 370 px

We asked for a sticky header. The assistant changed the body to `overflow-x: clip` to keep it sticky (`7556b82`). That hid content at the right edge. On the home page, the chat input left too little room for the send button, and two stickers extended past the viewport.

`run_checks.py` measured a `scrollWidth` of 370 px at 360 px and flagged the sticky header on all three pages. The 11 November “Final responsive pass” in [AI-LOG.md](AI-LOG.md) records both failures. In `1996755` we removed the clipping, let the header scroll, gave the input `min-width: 0` and moved the stickers inside the card on phones.

**Rule restored in `d15d486`.** Fix the element that overflows. Never mask it with `overflow-x: hidden` or `clip` on the page or a wrapper. We added this rule in `965ecfd` and lost it when we replaced `CLAUDE.md` in `3e993c7`.

### 5.2 PA#3 — The rules gave the assistant the wrong API contract

The assistant’s rewrite of `CLAUDE.md` (`0dc672f`) kept `error.details` and pointed to `auth.md` and `bookings.md`. Sang caught both discrepancies while reviewing the rules against the team’s contract. [Prompt S2](docs/pa3/brief.md) records his corrections. Formatting had passed on the earlier draft (Prompt S1).

**Rule corrected in `bfed233`.** Use `error.fields` only for `400 VALIDATION_ERROR` and follow the numbered contract files, including `01-auth.md` and `05-bookings.md`. Correcting the example in place removed the source of the bad guidance.

### 5.3 PA#4 — Five deposits secured the same slot

The assistant’s payment code (`0259ad2`, Prompt H17) locked each payment and booking separately. Different bookings could all read the same staff and room as free before any transaction wrote its reservation.

The [R4 concurrency test](server/test/06-payments-concurrent.test.js) in `fb57776` sent five signed returns together. Prompt S33 records five HTTP 200 responses. The test expected one 200, four 409 responses with `SLOT_CONFLICT`, and one booking holding the resources. A later run on the same revision passed (S35). The failure depended on how the transactions overlapped.

**Fix.** In `530e97f` we locked `busy_blocks` in `SHARE ROW EXCLUSIVE` mode before checking availability inside the transaction.

**Rule added in `a5881f5`.** Lock shared resources before checking and reserving them in one transaction. Test concurrent requests for the same staff and room.

### 5.4 PA#4 — VNPay verification succeeded but the page kept loading

Hiếu paid the 30% deposit for GS-1021. The booking showed “Đã đặt lịch” while the return page still showed “Đang xác thực…” (Prompt H21). A Chrome check against Vite dev showed one successful POST and no redirect. In the assistant’s component (`27d8d44`), React StrictMode cleanup made the first effect ignore the response. On replay, `submittedRef` prevented the next effect from handling it.

We kept the browser check as a [regression test](client/test/payment-return.test.mjs) in `e57ac19`. Seven of nine cases failed against the original component in StrictMode. In `08ac007` we shared the verification promise so the active effect could handle the result. H21 records all nine cases passing in both dev and preview with simulated responses.

**Rule added in `55aff01`.** Test payment effects under StrictMode. For each valid return, verify one POST and a redirect or visible error after replay.

### 5.5 PA#4 — A 17:00 reminder went out at 14:00

The assistant passed `APP_NOW` directly to `new Date()` (`f462459`, Prompt U9). In the UTC container used for the PA#4 review (Prompt S35), `2026-10-23T14:00` became 21:00 in Vietnam. The job treated a 17:00 reminder as overdue and sent it three hours early.

Two branches reproduced R9. Sang checked [reminder status](server/test/07-reminders-timezone.test.js) under UTC and New York time (`63db162`) and fixed parsing in `eebf693`. Hiếu’s [SMTP test](server/test/07-reminders.test.js) in `d442401` received one message at 14:00 instead of zero (H20). Merge `ce8d7af` kept both tests and Hiếu’s fix from `9745359`. It applies `+07:00` to date-times without a zone and preserves explicit offsets.

**Rule added in `af4baff`.** Read offset-free `APP_NOW` date-times as studio time (UTC+7). Preserve explicit offsets and `Z`. Test reminder delivery with the server in UTC.

## 6. Human gates

### 6.1 Checking the ZIP before submission

Sang checked the PA#4 package before handing it in ([Prompt S37](AI-LOG.md), `23f7daf`). He also added `/nop-bai/` to [.gitignore](.gitignore) in `ae29c41`. Zipping a folder directly can still include ignored files. Removing a credential from our local copy after submission would leave it in the copy we sent.

For PA#5, Sang will prepare and submit the ZIP. Before submission, Hiếu will open the archive and use the [submission checklist](docs/pa5/PHAN-CONG.md#5-nộp-bài) to verify that it contains `.git` with the `final` tag, `client/dist` and the required evidence. He will also check that `server/.env`, `marking.env`, `nop-bai/`, uploaded photos and `node_modules` are absent.

### 6.2 Changing the schema or clearing the database

Huy configured the local PostgreSQL 17 database for the two seed runs in [Prompt U9](AI-LOG.md) (`f462459`). Sang approved the changes to the conversation and message constraints in S30 (`095a935`). The assistant ran tests and seeds against temporary databases, including Sang’s Docker instance in S28.

Check that `DATABASE_URL` points to a disposable database before running either `npm run seed --prefix server` or `npm test --prefix server`. [The seed](server/src/db/seed.js) applies the schema and truncates tables including bookings, payments and users. [Tests also call it](server/test/02-catalog.test.js). Reseeding cannot recover the previous rows. In CI, Huy isolated the tests in a fresh PostgreSQL service with a `gradstudio_test` database (`10c9a2f`).

### 6.3 Sending reminder emails

Hiếu reviewed the local SMTP test (H16, `50bd33a`). In H20, Mailpit received one reminder at 17:00 and no duplicate on the second run. We have no record of sending reminders to real recipients.

Before `npm run reminders --prefix server`, check the SMTP destination and the recipients of [due reminders](server/src/data/reminders.repo.js). [The example configuration](server/.env.example) points to `localhost:1025`. [The mailer](server/src/lib/mailer.js) sends to the customer address. Changing `SMTP_HOST` can route messages outside the test environment, and resetting the database cannot recall them.

### 6.4 Confirming a VNPay payment

Hiếu completed a sandbox checkout with an NCB test card and verified the return to GradStudio (H19, `ab132a8`). When he later tried the 30% deposit for GS-1021, he found the stalled return page described in section 5.4 (H21, fix `08ac007`).

The [product rules](docs/rules/product.md) limit payments to the sandbox. Before entering test card details, verify that the checkout host is `sandbox.vnpayment.vn`. [The server configuration](server/src/config.js) defaults to that host, but [the payment URL builder](server/src/lib/vnpay.js) accepts a `VNP_URL` override.

### 6.5 Registering the sandbox account and keeping keys out of Git

Hiếu registered the VNPay sandbox account himself and kept the email containing the credentials (H26). He configured `VNP_TMN_CODE` and `VNP_HASH_SECRET` in his local `server/.env` (H19). Sang checked that `marking.env` stayed untracked (S34, `b8aef7f`).

[CLAUDE.md](CLAUDE.md) forbids committing either file or any real secret. The repository includes [server/.env.example](server/.env.example) with placeholders for the merchant code and signing key.

### 6.6 Decisions we kept for human review

**Sang reviewed the routing plan before coding.** In [PA#3 S9](docs/pa3/brief.md#prompt-s9--2026-12-02-1033), Sang asked the assistant to wait for approval. He rejected a shared `/bookings/:id` page because three teammates would have to edit the same file. He chose separate customer, staff and admin pages so each person could work independently. The S9 **Rejected** entry records the decision (`8c13e7d`), and `c0ed032` shows the routes.

**Huy checked whether staff could distinguish the filters.** On the staff jobs screen, “Tất cả” and “Chờ thực hiện” ran together like one label. Huy spotted this in the browser, shared a screenshot and checked the result after the assistant restored the shared styles in `base.css` (`4668b11`). The **By hand** entry for [U3, follow-up 3](AI-LOG.md#2026-12-02--prompt-u3-follow-up-3--g8g9--restore-shared-filter-tab-and-status-styles-in-basecss) records his review.

**Hiếu decided when a change was ready to push.** His practice was to finish the change, run the app and test it locally before sharing it. He avoided pushing directly to a teammate’s working branch so he would not interrupt their work. In H8 he tried the chat and booking screens himself (`0003603`). When the chat changes conflicted, he asked the assistant to resolve them locally, reviewed its summary and kept `git push` for himself. The **Rejected** line in [H9](AI-LOG.md#2026-12-02--prompt-h9--g3-g6--merge-origindev-pr-20-and-resolve-conflicts) records that limit (`11258c1`).

### 6.7 Merging `dev` into `main`

Sang is responsible for merging `dev` into `main` before tagging the PA#5 submission ([S-7](docs/pa5/PHAN-CONG.md#2-phân-công)). Git records an earlier merge by Sang in [PR #28](https://github.com/AnhSangNguyen0102/GradStudio/pull/28) (`d6cd6e4`).

On 28 December, Sang enabled branch protection on `main` and `dev`. As recorded in [S-2](AI-LOG.md#2026-12-28--pa5-s-2--none--branch-protection-on-main-and-dev) (`953623a`), GitHub blocks direct pushes to `main`. The pull request needs one approval and a passing [`check` job](.github/workflows/ci.yml). The CI requirement also applies to administrators.

## 7. What we would change

On our next project, the first gate we would set up is CI running the full test suite and strict linting (`--deny-warnings`) on every branch push from day one. In GradStudio, CI initially triggered on `push` only for `dev` and `main` (`e72f08b`), dropped `server/` from ESLint and CI during PA#3 (`fe892d0`), and let `oxlint` warnings pass silently until PA#5 (`8f4b041`, `10c9a2f`, `a5d2c33`, `71ae58b`). Because of that, feature branches only received automatic formatting checks on CI while three `react(set-state-in-effect)` warnings sat unnoticed across PA#3–PA#4 (`38e8674`), and backend bugs such as the R4 concurrency race (`530e97f`) and the UTC `APP_NOW` reminder bug (`eebf693`) surfaced only when someone ran tests manually or during a container audit. Running both tests and zero-warning linting automatically on every push from the very first commit catches assistant mistakes on the exact commit that introduces them instead of letting them compound across milestones.
