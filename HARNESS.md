# GradStudio harness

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
