# GradStudio harness

## 5. Self-review

### 5.1 PA#2 — A 360 px screen needed 370 px

We asked for a sticky header. The assistant changed the body to `overflow-x: clip` to keep it sticky (`7556b82`). That hid content at the right edge. On the home page, the chat input left too little room for the send button, and two stickers extended past the viewport.

`run_checks.py` measured a `scrollWidth` of 370 px at 360 px and flagged the sticky header on all three pages. The 11 November “Final responsive pass” in [AI-LOG.md](AI-LOG.md) records both failures. In `1996755` we removed the clipping, let the header scroll, gave the input `min-width: 0` and moved the stickers inside the card on phones.

**Rule to restore.** Fix the element that overflows. Never mask it with `overflow-x: hidden` or `clip` on the page or a wrapper. We added this rule in `965ecfd` and lost it when we replaced `CLAUDE.md` in `3e993c7`.

### 5.2 PA#3 — The rules gave the assistant the wrong API contract

The assistant’s rewrite of `CLAUDE.md` (`0dc672f`) kept `error.details` and pointed to `auth.md` and `bookings.md`. Sang caught both discrepancies while reviewing the rules against the team’s contract. [Prompt S2](docs/pa3/brief.md) records his corrections. Formatting had passed on the earlier draft (Prompt S1).

**Rule corrected in `bfed233`.** Use `error.fields` only for `400 VALIDATION_ERROR` and follow the numbered contract files, including `01-auth.md` and `05-bookings.md`. Correcting the example in place removed the source of the bad guidance.

### 5.3 PA#4 — Five deposits secured the same slot

The assistant’s payment code (`0259ad2`, Prompt H17) locked each payment and booking separately. Different bookings could all read the same staff and room as free before any transaction wrote its reservation.

The [R4 concurrency test](server/test/06-payments-concurrent.test.js) in `fb57776` sent five signed returns together. Prompt S33 records five HTTP 200 responses. The test expected one 200, four 409 responses with `SLOT_CONFLICT`, and one booking holding the resources. A later run on the same revision passed (S35). The failure depended on how the transactions overlapped.

**Fix.** In `530e97f` we locked `busy_blocks` in `SHARE ROW EXCLUSIVE` mode before checking availability inside the transaction.

**Proposed rule.** Lock shared resources before checking and reserving them in one transaction. Test concurrent requests for the same staff and room.

### 5.4 PA#4 — VNPay verification succeeded but the page kept loading

Hiếu paid the 30% deposit for GS-1021. The booking showed “Đã đặt lịch” while the return page still showed “Đang xác thực…” (Prompt H21). A Chrome check against Vite dev showed one successful POST and no redirect. In the assistant’s component (`27d8d44`), React StrictMode cleanup made the first effect ignore the response. On replay, `submittedRef` prevented the next effect from handling it.

We kept the browser check as a [regression test](client/test/payment-return.test.mjs) in `e57ac19`. Seven of nine cases failed against the original component in StrictMode. In `08ac007` we shared the verification promise so the active effect could handle the result. H21 records all nine cases passing in both dev and preview with simulated responses.

**Proposed rule.** Test payment effects under StrictMode. For each valid return, verify one POST and a redirect or visible error after replay.

### 5.5 PA#4 — A 17:00 reminder went out at 14:00

The assistant passed `APP_NOW` directly to `new Date()` (`f462459`, Prompt U9). In the UTC container used for the PA#4 review (Prompt S35), `2026-10-23T14:00` became 21:00 in Vietnam. The job treated a 17:00 reminder as overdue and sent it three hours early.

Two branches reproduced R9. Sang checked [reminder status](server/test/07-reminders-timezone.test.js) under UTC and New York time (`63db162`) and fixed parsing in `eebf693`. Hiếu’s [SMTP test](server/test/07-reminders.test.js) in `d442401` received one message at 14:00 instead of zero (H20). Merge `ce8d7af` kept both tests and Hiếu’s fix from `9745359`. It applies `+07:00` to date-times without a zone and preserves explicit offsets.

**Proposed rule.** Read offset-free `APP_NOW` date-times as studio time (UTC+7). Preserve explicit offsets and `Z`. Test reminder delivery with the server in UTC.
