# SELF_ASSESSMENT_REPORT – PA#5 GradStudio (Harness and AI dossier)

Owner: Sang. Earlier reports: [PA#3](docs/pa3/SELF_ASSESSMENT_REPORT.md), [PA#4](docs/pa4/SELF_ASSESSMENT_REPORT.md).

| Họ tên            | MSSV     |
| ----------------- | -------- |
| Lê Hoàng Hiếu     | 24120048 |
| Lê Nguyễn Gia Huy | 24120061 |
| Nguyễn Anh Sang   | 24120131 |

File name to hand in: `24120048-24120061-24120131_91.zip` (the total below).

## Scores (the 6 criteria of the PA#5 rubric)

| #   | Criterion                            | Max     | Claimed | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --- | ------------------------------------ | ------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The rules file and how it changed    | 15      | 14      | `CLAUDE.md`: 598 words with the stack, the commands of `HARNESS.md` section 3, the conventions and 20 NEVER lines. `HARNESS.md` section 4 has one row for each of its 15 commits, from `b026d21` (10 November) to `0bb8258` (28 December). Four lines come from incidents of section 5: `d15d486` (5.1), `a5881f5` (5.3), `55aff01` (5.4), `af4baff` (5.5)                                                                                          |
| 2   | Gates that run and can fail          | 25      | 24      | `HARNESS.md` sections 2 and 3; output of the four commands on a fresh copy in `checks/gates-final.txt`. CI runs the same commands on every push (`8f4b041`, `10c9a2f`). Red then green: formatter run 62 (`ab132a8` → `07507e3`), linter run 73 (`00de1e7` → `38e8674`), server tests run 82 (`36d9c11` → `6bd08df`). `checks/ci-runs.png` shows runs of PA#3, PA#4 and PA#5. The two times lint was relaxed (`fe892d0`) are explained in section 2 |
| 3   | Self-review: what the harness caught | 25      | 23      | `HARNESS.md` section 5: five incidents from PA#2, PA#3 and PA#4, each with the check, the fix and the rule. Caught by an automatic check: 5.1 (`run_checks.py`, fix `1996755`) and 5.3 (test of R4, `fb57776` → `530e97f`). Caught by a person: 5.2 (`bfed233`), 5.4 (`08ac007`), 5.5 (`eebf693`)                                                                                                                                                   |
| 4   | `AI-LOG.md` for the whole project    | 20      | 17      | One file from PA#2 to PA#5, with entries of all three members, changed on 18 different days between 10 November and 29 December before this report. A `diff` with the `AI-LOG.md` of the PA#4 zip shows no line removed or changed. Corrections are new dated entries: Prompts H23 and S42                                                                                                                                                          |
| 5   | Human gates                          | 10      | 9       | `HARNESS.md` section 6: database, reminder e-mails, VNPay, the sandbox keys, the zip and the merge into `main`, each with who and where. Kept from the assistant: `git push`, under Rejected in Prompt H9. Branch protection: the `Tool: none` entry S-2 (`953623a`). The two VNPay keys we use appear in no commit, and no `.env` was ever committed                                                                                               |
| 6   | Commit history of the harness        | 5       | 4       | Since PA#5 began, each rule and each gate change is its own commit, such as `8f4b041`, `10c9a2f`, `a5d2c33`, `71ae58b` and the four rules of criterion 1. Earlier commits mix several parts, see below                                                                                                                                                                                                                                              |
|     | **Total**                            | **100** | **91**  |                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

## What we did not manage

- Until PA#5, CI ran neither the server tests nor lint on `server/`, and lint warnings did not fail it. The server tests went red on CI for the first time on 27 December.
- The client build has never gone red on CI. There is no pre-commit hook.
- `feac88b`, `0dc672f` and `7cbb00c` each change several parts of the harness at once. We left the history as it is. Most of the harness commits of PA#5 are from 26 to 30 December.
- Twelve entries of `AI-LOG.md` from 14 November to 10 December still have an empty "By hand" line. Only one entry is `Tool: none`.
- The prompt that started S-4 and S-6 was missing from `brief.md` until Hiếu's review of PR 42 (Prompt S42).
- Date fields use the browser's own format, so they can show the month first. Hiếu found this hard to type in on 29 December (Prompt H30). Not fixed; the dates are saved correctly.
- Hiếu's full walk through G1–G11 with two live VNPay sandbox payments (Prompt H30) was made on `abbf8da`, before the tag `final`.
- The `reason` of a move and the `notes` of a new booking are checked but not stored.
