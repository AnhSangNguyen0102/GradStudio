# SELF_ASSESSMENT_REPORT – PA#4 GradStudio (Express back end)

Owner: Sang. The PA#3 report is in `docs/pa3/SELF_ASSESSMENT_REPORT.md`.

| Họ tên            | MSSV     |
| ----------------- | -------- |
| Lê Hoàng Hiếu     | 24120048 |
| Lê Nguyễn Gia Huy | 24120061 |
| Nguyễn Anh Sang   | 24120131 |

File name to hand in: `24120048-24120061-24120131_90.zip` (the total below), with `marking.env` beside it, not inside.

## Scores (the 10 criteria of the PA#4 rubric)

Every claimed mark needs evidence: a file, a test, a check in `BACKEND.md` or a commit. A claim with no evidence counts as not done.

| #   | Criterion                      | Max     | Claimed | Evidence                                                                                                                                                                                                                                                                                                                                                          |
| --- | ------------------------------ | ------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The contract, served           | 15      | 13      | `node scripts/contract-check.mjs` on a fresh seed per file: 81 of the 82 examples in `docs/api/` get their status and fields; the one that fails is in the list below. 374 requests with a missing, wrong-type or out-of-limit field or broken JSON: no 500, and each invalid field of the contract got a 400. Changes are listed under `## Changes` in each file |
| 2   | The rules R1–R9                | 15      | 14      | `BACKEND.md` section 5, checks R1–R8 (all pass on the running server); tests named `R1 …` to `R9 …` in `server/test/03` to `09`, `05-bookings-changes`, `06-payments-concurrent`, `11-story-seed`                                                                                                                                                                 |
| 3   | The whole flow on the real API | 10      | 9       | G1–G11 walked on `client/dist/` and the real server on 2026-12-21, gateway result signed with a test key (`AI-LOG.md`, Prompt S33); data kept after a restart; another `JWT_SECRET` leads to sign-in with a message; live VNPay sandbox payment recorded in `AI-LOG.md` (commit ab132a8)                                                                          |
| 4   | Structure, database and seed   | 5       | 5       | `server/src/{routes,middleware,data,db}`, `server/src/config.js`, `server/src/db/schema.sql`; test `Seed gives the same story on an empty and on an already-seeded database`                                                                                                                                                                                      |
| 5   | Sign-in, JWT and roles         | 10      | 10      | `server/test/01-auth.test.js`; every protected endpoint answered 401 to no token, another secret, `alg: none`, an expired and an edited token; `BACKEND.md` section 7                                                                                                                                                                                             |
| 6   | The five security flaws S1–S5  | 15      | 14      | `BACKEND.md` section 5, checks S1–S5; `server/test/s2-config.test.js`, `s3-cors.test.js`, `09-photos.test.js` (S5), tests named `S1 …` and `S4 …` in every resource file                                                                                                                                                                                          |
| 7   | Tests                          | 10      | 9       | 99 tests pass in `node:22-slim` with 1 CPU, 1 GB and no outside network (83 s); the first committed version of every test file passes on the final code; red commits come first, e.g. 53ff4f9 before f35bb03, 4ff766e before 0de0573, fb57776 before 530e97f                                                                                                      |
| 8   | The brief and the rules file   | 5       | 4       | `brief.md` (exact prompts), `CLAUDE.md` (server stack, tests first, NEVER list, how done is checked). The order “test first, red” and some constraints are in `CLAUDE.md` rather than in the prompts                                                                                                                                                              |
| 9   | `AI-LOG.md`                    | 10      | 8       | Entries under `## PA#4`; mistakes and the check that caught them under Changed, e.g. Prompts S31 and S33                                                                                                                                                                                                                                                          |
| 10  | Commit history                 | 5       | 4       | Contract, red test and code in separate commits (4e9d88d, e29a2a7, 239cc1b); some commits hold several rules, e.g. 0259ad2 (R4, R6, R8) and f35bb03 (R1, R2)                                                                                                                                                                                                      |
|     | **Total**                      | **100** | **90**  |                                                                                                                                                                                                                                                                                                                                                                   |

## What we did not manage

- `docs/api/05-bookings.md`, the example that creates `GS-1024`: on a fresh seed it answers 409 instead of 201, because the file does not first send the proposal and Linh's agreement (both are in `03-chat.md`). The rule (R2) is right; the example lacks its setup.
- The VNPay sandbox was not reached in the last walk (no sandbox credentials on that machine): the signed results came from a test key. The live payment was made earlier by Hiếu.
- The `reason` of a move and the `notes` of a new booking are checked but not stored.
- The link to the product owner's Classroom comment (`BACKEND.md` section 9) and some "By hand" lines in `AI-LOG.md` are still open.
