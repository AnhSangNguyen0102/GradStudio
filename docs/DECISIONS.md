# DECISIONS.md

Scope or behaviour decisions we rely on. The brief says to cite a product-owner answer in the repository when we rely on it. Add a row only for a real answer; do not invent citations.

## Product-owner answers (post "GradStudio — questions for the product owners", #WAD2431)

| Date       | Our question | Answer (short) | Link to the Facebook comment | Where we used it |
| ---------- | ------------ | -------------- | ---------------------------- | ---------------- |
| (none yet) |              |                |                              |                  |

## Team decisions (made where the brief leaves room)

| Date       | Decision                                                                     | Reason                                                                                               |
| ---------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 2026-11-10 | PA#2 is built as static HTML/CSS (no React, no build step)                   | Marked with JavaScript off; fewer things that can break                                              |
| 2026-12-02 | Cancelled booking status uses code `CANCELLED` and Vietnamese label "Đã hủy" | Needed by G10 booking cancellation in `docs/api/05-bookings.md` (`StatusBadge.jsx`) beyond the brief |
