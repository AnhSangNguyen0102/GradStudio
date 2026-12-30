# Workflow rules: Git, brief.md and AI-LOG.md

Mandatory, like `CLAUDE.md`, which links here. Moved out of it in PA#5 to keep that file short.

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
5. Append ONE entry at the end of AI-LOG.md, under the heading of the current milestone, now `## PA#5` (create the heading once if it is missing; never edit or reorder entries above it):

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
