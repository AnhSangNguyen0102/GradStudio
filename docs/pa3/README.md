# PA#3 archive (React + contract + mock)

PA#3 was handed in on 2026-12-02. These are the PA#3 hand-in documents, moved here on 2026-12-18 (prepared 2026-12-15 on `chore/pa4-layout`) so the repository root holds only what PA#4 asks for. They are frozen: do not edit them; write PA#4 work in the root files instead.

| File                        | What it was in PA#3                                                            | Was at                       |
| --------------------------- | ------------------------------------------------------------------------------ | ---------------------------- |
| `FRONTEND.md`               | Team, how to run, demo accounts, routes table, decisions, libraries, not done. | `FRONTEND.md`                |
| `SELF_ASSESSMENT_REPORT.md` | PA#3 self-assessment (92/100 claimed).                                         | `SELF_ASSESSMENT_REPORT.md`  |
| `brief.md`                  | Prompts S0–S25, H1–H10, U1–U5 given to the assistant, word for word.           | `brief.md` (until `b308b16`) |
| `PA3-STATUS.md`             | Pre-submission audit of `dev` @ `a90ffa0`.                                     | `checks/PA3-STATUS.md`       |
| `rubric.md`                 | The PA#3 rubric.                                                               | `docs/pa3-rubric.md`         |

## PA#3 work that stays where it is

PA#4 builds on these, so they were not moved:

- `client/` — the React front end; PA#4 points it at the real server and rebuilds `client/dist/`.
- `docs/api/` — the contract; PA#4 implements it and logs every change under `## Changes`.
- `mock/` — the Node mock server; kept for front-end work, not marked in PA#4.
- `AI-LOG.md` — the `## PA#3` entries stay above the `## PA#4` heading.
- `docs/DECISIONS.md`, `docs/DESIGN.md`, `docs/PLAN.md` — shared by every milestone.

## Commits

- Last commit before the PA#3 deadline (2026-12-02 22:00): `2bff7af` (merge of PR #27 into `dev`), merged to `main` as `d6cd6e4`.
- Home page redesign after the deadline (Prompts S24–S25): branches `fix/home-sideways-scroll` and `feat/home-redesign`.
