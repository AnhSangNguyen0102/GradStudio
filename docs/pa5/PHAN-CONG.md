# GradStudio – Phân công PA#5 (Harness and AI dossier)

Hạn nộp: **Thứ Tư 30/12/2026, 22:00** (trễ dưới 2 giờ −20%, 2–24 giờ −50%). Nhóm tự đặt hạn: **zip xong lúc 18:00 ngày 30/12**.

PA#5 chấm **lịch sử repo** hơn là chấm bài viết: gate có chạy không, có từng đỏ không, điều nói trong `HARNESS.md` có tìm được trong commit không. Nơi nào tài liệu và lịch sử khác nhau thì tính theo lịch sử.

## 1. Hiện trạng (kiểm tra ngày 25/12, commit `23f7daf`)

| Tiêu chí           | Điểm | Đã có                                                                                            | Còn thiếu                                                                                                                                                                                                                                                                              |
| ------------------ | ---- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. File quy tắc    | 15   | `CLAUDE.md` có 10 commit từ PA#2 đến PA#4, có danh sách NEVER                                    | Dài khoảng 2.470 từ, đề đòi đọc trong 2 phút. Còn ghi việc của PA#4. Chưa đổi từ 16/12 dù sau đó có nhiều sự cố                                                                                                                                                                        |
| 2. Gate            | 25   | Prettier, oxlint + ESLint, 108 test server, CI có 68 lần chạy, 6 lần đỏ                          | **CI không chạy test server.** Lint bỏ qua `server/`. CI chỉ chạy với push lên `dev`/`main` và PR, đề đòi mọi push. Cả 6 lần đỏ đều ở bước Formatting: **lint và test chưa từng đỏ trên CI**. Có 3 cảnh báo oxlint nhưng lệnh vẫn thoát 0. Có một `eslint-disable` trong `errors.js:9` |
| 3. Self-review     | 25   | Nhiều sự cố có commit, đủ ba mốc PA#2, PA#3, PA#4                                                | Chưa viết `HARNESS.md`; phần lớn sự cố chưa có dòng quy tắc đi kèm                                                                                                                                                                                                                     |
| 4. `AI-LOG.md`     | 20   | Đủ PA#2–PA#4, cả ba người, lớn dần theo thời gian                                                | Chưa có mục `## PA#5`. `4630d24` (17/12) sửa mục cũ để bọc thẻ HTML, nội dung không đổi nhưng phải khai                                                                                                                                                                                |
| 5. Human gates     | 10   | Không có `.env` trong lịch sử; khoá VNPay và `JWT_SECRET` đang dùng không xuất hiện ở commit nào | Chưa có mục `Tool: none` nào. `main` và `dev` chưa bật branch protection                                                                                                                                                                                                               |
| 6. Lịch sử harness | 5    | Một số commit tách riêng tốt, như `e72f08b`                                                      | Vài commit gộp (`feac88b`, `0dc672f`, `7cbb00c`). **Không viết lại lịch sử**, chỉ làm đúng từ giờ                                                                                                                                                                                      |
| Nộp bài            |      |                                                                                                  | Chưa có `HARNESS.md`, `checks/gates-final.txt`, `checks/ci-runs.png`, tag `final`. `SELF_ASSESSMENT_REPORT.md` còn là của PA#4. Nhánh hiện tại hơn `origin/dev` 8 commit và hơn `origin/main` 115 commit                                                                               |

## 2. Phân công

### Huy – Gate và CI (tiêu chí 2; `HARNESS.md` mục 2, 3, 7)

Mỗi gạch đầu dòng là **một commit riêng**, message nói đổi gì và vì sao.

- **H-1.** CI chạy với mọi push (bỏ giới hạn nhánh ở `push`).
- **H-2.** Thêm test server vào CI: service `postgres:17`, `npm ci --ignore-scripts --prefix server`, rồi `npm test --prefix server`.
- **H-3.** Lint cả `server/`: thêm khối `server/**` vào `eslint.config.js` và thêm `server` vào script `lint` ở gốc. Bỏ `eslint-disable` ở `server/src/middleware/errors.js`, đổi `next` thành `_next` (vẫn giữ 4 tham số).
- **H-4.** Cho cảnh báo làm lint đỏ (`oxlint --deny-warnings`). **Push riêng** để có lần chạy CI đỏ.
- **H-5.** Sửa 3 cảnh báo `set-state-in-effect` ở `StaffJobsPage.jsx:48`, `MyBookingsPage.jsx:92`, `BookingGalleryPage.jsx:119`, không tắt luật. Push để CI xanh, build lại `client/dist`, mở lại ba trang để kiểm tra.
- **H-6.** Mục 2: mỗi gate một dòng gồm công cụ, lệnh, nơi chạy, commit thêm vào, lần đỏ. Đỏ sẵn có của formatter: run #62 (`ab132a8`) → xanh ở `07507e3`; run #12 (`636c778`) → `500693f`. Khai cả hai chỗ từng nới lint trong `fe892d0`, kèm lý do: thêm `ignoreRestSiblings`, và bỏ `server/` khỏi lint khi xoá server cũ.
- **H-7.** Mục 3: các dòng cài đặt từ bản clone sạch (kể cả lệnh tạo database và biến cần từ `.env.example`), link trang Actions, và đúng các lệnh CI dùng:

  | Gate         | Lệnh từ thư mục gốc             |
  | ------------ | ------------------------------- |
  | Formatter    | `npm run format:check`          |
  | Linter       | `npm run lint`                  |
  | Test         | `npm test --prefix server`      |
  | Build client | `npm run build --prefix client` |

- **H-8.** Mục 7 (gate sẽ dựng đầu tiên ở dự án sau): Huy viết nháp, cả nhóm góp ý.
- **H-9.** Chụp `checks/ci-runs.png`: chọn trang Actions có cả PA#3, PA#4 và run #62 đỏ.

### Sang – File quy tắc, lỗi ngày chụp, nộp bài (tiêu chí 1, 6; `HARNESS.md` mục 1, 4)

- **S-1.** Làm đầu tiên: PR `feat/pa4-story-seed` → `dev`, để cả nhóm tách nhánh từ `dev` mới.
- **S-2.** Tự tay bật branch protection cho `main` và `dev` trên GitHub (bắt buộc PR và CI xanh). Ghi một mục `Tool: none`, vì đây cũng là bằng chứng cho Human gates.
- **S-3.** Rút `CLAUDE.md` xuống khoảng 500–600 từ: stack, lệnh (**giống hệt** `HARNESS.md` mục 3), quy ước, NEVER. Chuyển phần dài (giao diện, câu chuyện mẫu, quy trình ghi log) sang file trong `docs/` và để lại link. Bỏ phần "PA#4 deliverables".
- **S-4.** Thêm quy tắc rút từ sự cố ở mục 3 bên dưới. **Mỗi quy tắc một commit**, message nhắc tên sự cố.
- **S-5.** Sửa lỗi Hiếu ghi ở Prompt H22: ngày `0004-03-21` đúng định dạng nhưng bị báo sai định dạng (`server/src/lib/schedule-input.js`). Thứ tự: thống nhất hành vi và ghi vào `docs/api/03-chat.md` → commit test đỏ, **push, chờ CI đỏ** → commit sửa, push, CI xanh. Đây là lần đỏ thật của gate test. Cần H-2 xong trước.
- **S-6.** Mục 1 (tên, MSSV, phần việc của từng người) và mục 4 (mỗi commit đổi `CLAUDE.md` một dòng; lấy từ `git log --follow -p -- CLAUDE.md`, đủ 10 commit cũ cộng các commit mới).
- **S-7.** `SELF_ASSESSMENT_REPORT.md` theo 6 tiêu chí PA#5 kèm "what we did not manage"; bản PA#4 chuyển vào `docs/pa4/`. Merge `dev` → `main`, gắn tag, nén zip, nộp (mục 5).

### Hiếu – Sự cố, AI-LOG, Human gates (tiêu chí 3, 4, 5; `HARNESS.md` mục 5, 6)

- **I-1.** Mục 5: viết 4–5 sự cố từ mục 3 bên dưới. Mở từng commit bằng `git show` trước khi ghi. Gửi Sang câu quy tắc cho mỗi sự cố trước tối 27/12.
- **I-2.** Mở `## PA#5` trong `AI-LOG.md`. Mục đầu tiên là một dòng đính chính có ngày: `4630d24` đã bọc thẻ HTML trong mục cũ, nội dung giữ nguyên. **Không sửa mục cũ, không sắp xếp lại thứ tự.**
- **I-3.** Chọn ngẫu nhiên 10 mục log, tìm commit tương ứng như người chấm. Mục nào không khớp thì thêm dòng đính chính mới, có ngày.
- **I-4.** Mục 6: với mỗi bước không hoàn tác được bằng một lệnh, ghi ai làm và ghi ở đâu:
  - merge/push lên `main` (Sang; branch protection)
  - seed lại hoặc xoá database
  - gửi email nhắc lịch tới địa chỉ thật (`SMTP_*`; mặc định trỏ tới localhost)
  - thanh toán VNPay, chỉ dùng sandbox (`VNP_URL`)
  - đăng ký tài khoản VNPay sandbox và giữ khoá ngoài git
- **I-5.** Nêu ít nhất một việc nhóm **không giao cho AI** và vì sao, khớp với một mục trong log. Có sẵn: Prompt H9, `Rejected: Running git push (left for Hiếu)`. Việc khác chỉ ghi `Tool: none` nếu đúng là tự làm.
- **I-6.** Đi lại G1–G11 trên bản cuối, gồm một lần cọc 30% và một lần trả 70% trên VNPay sandbox thật (S37 ghi là chưa kiểm tra).

## 3. Sự cố nên dùng cho mục Self-review

Các commit dưới đây có thật trong repo. Quy tắc in nghiêng là đề xuất, chưa có trong `CLAUDE.md`.

| Mốc  | AI làm sai gì                                                                  | Cái gì bắt được                                                            | Commit                        | Quy tắc                                                                                           |
| ---- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------- |
| PA#2 | Header `sticky`, trang tràn ngang ở 360 px và bị che bằng `overflow-x: clip`   | `run_checks.py` (tự động)                                                  | sửa `1996755`                 | Đã thêm ở `965ecfd`: "Never hide overflow…", nhưng bị mất khi thay file ở `3e993c7`. Nên thêm lại |
| PA#3 | `CLAUDE.md` ghi mẫu lỗi dùng `details` thay vì `fields`, sai tên file hợp đồng | Sang đọc đối chiếu                                                         | sửa `bfed233`                 | Chính dòng đó được sửa trong `CLAUDE.md`                                                          |
| PA#4 | 5 lượt cọc cùng lúc cho một khung giờ đều được nhận                            | Test R4 (tự động)                                                          | đỏ `fb57776` → sửa `530e97f`  | _Mọi thao tác giữ người/phòng phải khoá, và có test gửi đồng thời_                                |
| PA#4 | Trang kết quả VNPay đứng mãi ở "Đang xác thực…" trong StrictMode               | Hiếu thử trên trình duyệt, sau đó có test                                  | test `e57ac19`, sửa `08ac007` | _Effect có gọi POST phải chạy đúng khi StrictMode gọi hai lần_                                    |
| PA#4 | `APP_NOW` không có múi giờ nên lịch nhắc sai khi server chạy UTC               | Kiểm tra trước khi nộp ở Prompt S35, chạy container UTC; sau đó có test R9 | đỏ `63db162` → sửa `eebf693`  | _Giờ studio luôn là UTC+7, không dùng múi giờ của máy_                                            |
| PA#4 | File chưa format, CI đỏ                                                        | CI run #62 (tự động)                                                       | đỏ `ab132a8` → xanh `07507e3` | _Chạy đủ các lệnh gate trước khi push_                                                            |

Đề đòi ít nhất 3 sự cố, từ ít nhất 2 mốc, ít nhất 1 do gate tự động bắt. Chọn 4–5 sự cố kể thật chính xác, không cần dùng hết.

## 4. Lịch

| Ngày     | Huy                                             | Sang                                      | Hiếu                                    |
| -------- | ----------------------------------------------- | ----------------------------------------- | --------------------------------------- |
| T6 25/12 | Đọc đề                                          | **S-1** (cả nhóm chờ), S-2                | Đọc đề, I-2                             |
| T7 26/12 | **H-1, H-2** (Sang chờ H-2), H-3                | S-3                                       | I-1 nháp                                |
| CN 27/12 | H-4 đỏ → H-5 xanh                               | S-5: test đỏ → sửa xanh                   | I-1 xong, gửi câu quy tắc cho Sang; I-3 |
| T2 28/12 | H-6, H-7                                        | S-4, S-6                                  | I-4, I-5                                |
| T3 29/12 | H-8, H-9; thử mục 3 của Sang/Hiếu trên máy khác | S-7: self-assessment; **21:00 ngừng sửa** | I-6                                     |
| T4 30/12 | Chạy gate trên bản clone sạch                   | Merge `main`, tag, zip, nộp trước 18:00   | Mở zip, kiểm tra theo danh sách mục 5   |

Mỗi người đọc hết `HARNESS.md` trước khi nộp: câu hỏi PA#6 thường bắt đầu từ một commit, một sự cố hoặc một dòng quy tắc trong đó.

## 5. Nộp bài

1. Merge hết vào `dev`, rồi `dev` → `main`.
2. Clone sang thư mục mới, làm đúng `HARNESS.md` mục 3, chép kết quả từng lệnh vào `checks/gates-final.txt`, commit.
3. `git tag final`, `git push origin final`. File kết quả nằm trong chính commit được tag, nên sau khi tag phải clone lại, `git checkout final`, chạy lại và so với file. Lệch thì sửa rồi tag lại.
4. Kiểm tra zip (tên `24120048-24120061-24120131_<tổng điểm>.zip`):
   - [ ] có `.git` và tag `final`, có `client/dist`
   - [ ] có `CLAUDE.md`, `HARNESS.md`, `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md`, `checks/gates-final.txt`, `checks/ci-runs.png`, `server/.env.example`
   - [ ] **không** có `node_modules`, `server/.env`, ảnh đã upload, thư mục `nop-bai/` (đang chứa `marking.env` có khoá sandbox; để lọt khoá còn dùng được thì tiêu chí 5 về 0)
   - [ ] tổng điểm trong tên file bằng tổng trong bảng tự chấm
5. Nộp bằng tài khoản `<MSSV>@student.hcmus.edu.vn`.

## 6. Quy tắc trong tuần này

- Mỗi thay đổi ở `CLAUDE.md`, gate hoặc `AI-LOG.md` là **một commit riêng**, không gộp với tính năng. Ghi log ngay trong ngày làm, không dồn tới tối 30/12.
- CI chỉ chạy trên commit cuối của mỗi lần push, nên commit đỏ phải push riêng và chờ CI đỏ xong mới push bản sửa.
- Không làm gate xanh bằng cách xoá/skip test, nới assertion, tắt luật lint hay thêm `continue-on-error`. Đọc diff của mọi file gate sau mỗi lần nhờ AI.
- Không squash, rebase hay sửa ngày commit cũ.
- Mỗi người commit bằng tên và email của mình.

## 7. Cần chốt

1. **Bản demo PA#6:** trang 1 của đề nói PA#6 chấm bản demo lúc đó, trang 6 lại nói demo chạy đúng commit nộp ở đây. Sang hỏi lại trên Classroom; trong lúc chờ, coi `final` là bản demo.
2. **Ngày chụp quá xa (S-5):** chấp nhận mọi ngày đúng định dạng, hay từ chối ngày trong quá khứ với thông báo riêng? Đề xuất: từ chối ngày trong quá khứ, vì khách không đặt được lịch đã qua.
