# GradStudio – Phân công PA#6 (Demo cuối và vấn đáp)

- **Nộp bài:** Thứ Ba **05/01/2027, 22:00**, một bạn nộp. Nhóm tự đặt hạn: **xong lúc 18:00**.
- **Demo và vấn đáp:** Thứ Năm **07/01/2027** trên Google Meet. Nhóm của thầy Lộc từ 9:00, nhóm của thầy Quý từ 13:30. Xem giờ và link trên Classroom, vào trước ít nhất 15 phút.

**Sang phụ trách toàn bộ phần chuẩn bị.** Hiếu và Huy giữ các việc không ai làm thay được, xem mục 3.

## 1. Tóm tắt PA#6

**Nộp 3 file:**

| File                                       | Yêu cầu                                                                                                                                             |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `24120048-24120061-24120131_slides.pdf`    | Tối đa 3 slide: (1) phạm vi đã làm và quyết định của product owner; (2) sơ đồ kiến trúc; (3) phần chưa chạy. Được thêm slide 4 về quy trình dùng AI |
| `24120048-24120061-24120131_main-flow.mp4` | Quay màn hình luồng chính, tối đa 4 phút (hoặc nộp link). Chỉ dùng khi máy demo hỏng                                                                |
| `SELF_ASSESSMENT_REPORT.pdf`               | Điền mẫu của thầy rồi xuất PDF. Thiếu file này: −10                                                                                                 |

**Cách tính điểm:**

- Điểm nhóm = bản build (60) + quy trình dùng AI (40).
- Điểm mỗi người = điểm nhóm × hệ số, tối đa 100. Hệ số là số nhỏ nhất trong: 1,2; 3 × tỉ lệ đóng góp; mức trần vấn đáp (A 1,2 · B 1,0 · C 0,75 · D 0,5 · E 0).
- Tự chấm cao hơn điểm thật từ 11 điểm trở lên bị trừ 3 đến 10; thấp hơn từ 21 điểm bị trừ 3.
- Dòng nào không chỉ ra được trong buổi demo thì tính là chưa làm.

**Buổi demo, khoảng 18 phút:** `git log -1` và `git status` (30 giây) → slide (1 phút) → luồng chính và các tính năng khác (6 phút) → quy trình dùng AI (4 phút) → hỏi từng người (khoảng 2 phút mỗi bạn, **đóng trợ lý AI**).

Được sửa build tới trước giờ demo, nhưng commit demo phải được push và không còn thay đổi chưa commit.

## 2. Hiện trạng (kiểm tra ngày 02/01, `main` = `ecb5db6`)

**Đã có:** CI xanh trên `ecb5db6` ([run 117](https://github.com/AnhSangNguyen0102/GradStudio/actions/runs/52707775870)); 111/111 test server qua ngày 30/12; Hiếu đã đi hết G1–G11 với VNPay sandbox thật ngày 29/12 (Prompt H30).

**Cần xử lý:**

1. **Chưa có file nào trong 3 file phải nộp.** `SELF_ASSESSMENT_REPORT.md` ở thư mục gốc là của PA#5.
2. **Các cửa sổ cùng một profile Chrome dùng chung phiên đăng nhập**, vì token nằm trong `localStorage` (`client/src/context/AuthContext.jsx`). Muốn mỗi vai trò một cửa sổ thì phải tạo **4 profile Chrome**: Linh, Thảo, Tuấn, Superadmin.
3. **Chống sửa test (W2.3):** hiện có quy tắc và lệnh `git diff` ghi trong log, nhưng CI chưa kiểm tra. Thêm một bước CI nếu còn thời gian (S-8).
4. **Ô ngày hiện tháng trước ngày** (Prompt H30). Không mất điểm theo rubric, nhưng dễ gõ sai lúc demo. Thử đặt ngôn ngữ Chrome là Tiếng Việt; không sửa code sát giờ.
5. `docs/DECISIONS.md` chưa có câu trả lời nào của product owner. Nếu đúng là không dùng, slide 1 ghi rõ như vậy.
6. Mẫu tự chấm đang có ghi ở đầu file là **"ĐỀ XUẤT, chưa phát"**. So với bản trên Classroom trước khi điền.

## 3. Phân công

### Sang – Toàn bộ phần chuẩn bị

Làm theo thứ tự này. Chỉ S-8 được bỏ nếu thiếu thời gian.

- **S-1.** Xem Classroom: giám khảo, giờ, link Meet, và mẫu tự chấm chính thức.
- **S-2.** Chuẩn bị máy demo: PostgreSQL, Mailpit, khoá VNPay, 4 profile Chrome. Dùng `npx vite preview` ở cổng 4173, khớp với `VNP_RETURN_URL` mặc định.
- **S-3.** Đi hết F1–F11 theo mục 4, gồm một lần cọc và một lần trả 70% trên VNPay sandbox. Ghi lại điểm tự chấm từng dòng.
- **S-4.** Viết kịch bản demo 6 phút vào `docs/pa6/KICH-BAN-DEMO.md`, rồi quay video tối đa 4 phút.
- **S-5.** Làm slide. Sơ đồ gồm: React → API Express → PostgreSQL, JWT và 4 vai trò, VNPay sandbox, SMTP. Slide 3 phải khớp mục 4 của bản tự chấm. Trước đó đọc bài hỏi product owner trên Facebook: có quyết định nào đổi phạm vi thì ghi vào `docs/DECISIONS.md` kèm link.
- **S-6.** Điền bản tự chấm, mở sẵn bằng chứng W1–W4 theo mục 5, xuất PDF, xem bảng có bị vỡ không.
- **S-7.** Merge `dev` → `main`, chờ CI xanh, gửi hash của commit demo cho Hiếu và Huy, nộp bài. Đổi "current milestone" trong `docs/rules/workflow.md` sang `## PA#6`, commit riêng.
- **S-8.** _Nếu còn thời gian:_ bước CI làm đỏ PR sửa hoặc xoá test đã có, trừ khi PR ghi rõ lý do; thêm test mới vẫn được. Chưa xong vào **tối 03/01** thì bỏ.

### Hiếu và Huy – Không ai làm thay được

- **Duyệt PR** của Sang trong ngày: `main` và `dev` cần một người khác duyệt. Mỗi PR chỉ cần một bạn.
- **Viết phần mình đã làm** kèm commit cụ thể, gửi Sang trước **trưa 04/01**; đọc bản tự chấm và xác nhận đồng ý trước **trưa 05/01**.
- **Ôn vấn đáp** theo mục 6.
- **Tham gia buổi tập tối 06/01** và buổi demo 07/01: máy riêng, camera, micro, thẻ sinh viên, repo ở đúng commit demo. Vắng không có lý do được chấp nhận là 0 điểm.
- **Huy:** chạy sẵn app ở cùng commit để làm máy dự phòng.
- **Hiếu:** kể lại cho Sang việc tự đăng ký VNPay sandbox và giữ khoá (W4.2).

### Cả ba – Chốt tỉ lệ đóng góp trước tối 04/01

Lệch không quá 5 điểm so với 33,3% được tính là chia đều. Rubric không nói rõ tỉ lệ tính riêng PA#6 hay cả dự án; giám khảo đối chiếu với lịch sử commit, log và câu trả lời. Số commit hiện tại, không kể merge: Sang 195, Hiếu 74, Huy 62. Số commit không nói hết khối lượng.

## 4. Kiểm tra từng tính năng (60 điểm)

**Đủ điểm** khi chạy qua API thật, trong cửa sổ của đúng vai trò, và tải lại trang dữ liệu vẫn còn. Thiếu một phần, hoặc phải thử lại mới chạy: nửa điểm. Luật chỉ chặn ở giao diện mà API không chặn: cũng nửa điểm.

| #   | Tính năng            | Điểm | Nhớ cho giám khảo thấy                                                                                    |
| --- | -------------------- | ---- | --------------------------------------------------------------------------------------------------------- |
| F1  | Trang chủ, catalogue | 3    | Dịch vụ, giá, ảnh mẫu, đánh giá. **Dịch vụ thêm chỉ có ở trang chi tiết gói**, phải bấm vào               |
| F2  | Đăng nhập, vai trò   | 6    | 4 vai trò vào đúng trang; đăng xuất; mở trang cần đăng nhập → đăng nhập → quay lại                        |
| F3  | Hỏi studio           | 5    | Linh gửi yêu cầu có loại chụp, ngày giờ, dịch vụ thêm; thấy trong hội thoại                               |
| F4  | Hội thoại            | 4    | Danh sách có trạng thái; Thảo mở và trả lời                                                               |
| F5  | Kiểm tra trùng lịch  | 8    | 09:00 ngày 24/10: báo Mai bận 08:00–12:00, gợi ý 13:00; đề xuất giờ trong chat                            |
| F6  | Đồng ý, tạo booking  | 7    | "Tạo booking" bị khoá kèm lý do → Linh đồng ý → tạo được, Chờ cọc 30%                                     |
| F7  | Lịch chụp, đặt cọc   | 7    | Huỷ thanh toán: vẫn Chờ cọc 30% kèm thông báo; trả thành công: Đã đặt lịch; nhắc lịch và trạng thái email |
| F8  | Việc của nhân viên   | 5    | Tuấn thấy giờ, phòng, việc; tải ảnh preview; đổi trạng thái                                               |
| F9  | Chọn ảnh, hoàn thành | 6    | Chọn ảnh, trả 70%, Nhận ảnh → Hoàn thành. Giới hạn 30 ảnh: chỉ test R5 nếu bị hỏi                         |
| F10 | Quản lý booking      | 6    | Đổi lịch GS-1022 có kiểm tra trùng, huỷ booking, thêm link file cuối                                      |
| F11 | Tài khoản và cài đặt | 3    | Tạo Admin; sửa giờ mở cửa và giờ gửi nhắc lịch; tải lại vẫn còn                                           |

**Thứ tự cần nhớ:** nút trả 70% chỉ mở khi Tuấn đã chuyển việc chụp sang hoàn thành **và** Linh đã chọn ít nhất 1 ảnh. Nhận ảnh cần đã trả đủ và có link file cuối.

**Trước khi vào demo:** seed lại để GS-1024 được tạo ngay trong buổi. **Không chạy `npm test` trên database demo**: test xoá sạch dữ liệu.

## 5. Bằng chứng quy trình dùng AI (40 điểm)

Mở sẵn các tab này. Các commit và run dưới đây đã được đối chiếu với repo.

**W1 – Một thay đổi thật (16 điểm).** Đề xuất: **lỗi ngày chụp trong quá khứ (S-5 của PA#5, Prompt S39)**, vì có đủ hợp đồng, test đỏ, bản sửa và CI đỏ rồi xanh.

| Dòng     | Điểm | Mở cái gì                                                                                                                                                                                                                  |
| -------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W1.1     | 4    | S-5 trong `docs/pa5/PHAN-CONG.md` (mục tiêu, thứ tự, khi nào xong), NEVER về test trong `CLAUDE.md`. **Điểm yếu:** prompt chỉ là "Làm S-5", và S-5 chỉ nêu `schedule-input.js`, không có danh sách file được sửa           |
| W1.2     | 2    | `36d9c11` (test đỏ), rồi `git diff 36d9c11 6bd08df`                                                                                                                                                                        |
| W1.3     | 4    | CI đỏ [run 82](https://github.com/AnhSangNguyen0102/GradStudio/actions/runs/52085506790) → xanh [run 83](https://github.com/AnhSangNguyen0102/GradStudio/actions/runs/52085885617)                                         |
| W1.4     | 4    | `0a63b60`: cố định `APP_NOW` cho test để bộ test không phụ thuộc ngày thật. Rejected: không mở rộng luật sang đề xuất và booking của Admin. **Điểm yếu:** theo log, cả hai do trợ lý nêu, Sang duyệt lại; nói đúng như vậy |
| W1.5     | 2    | Mục S39 trong `AI-LOG.md`                                                                                                                                                                                                  |
| Dự phòng |      | Lỗi trang VNPay đứng mãi (H21): `e57ac19` → `08ac007`. Prompt rõ ràng hơn, nhưng không có CI và dòng Rejected để trống                                                                                                     |

**W2–W4 (24 điểm):**

| Dòng | Điểm | Mở cái gì                                                                                                                                                                                                                                                                                           |
| ---- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W2.1 | 4    | CI run của **đúng commit demo**. Có commit mới thì thay link run 117                                                                                                                                                                                                                                |
| W2.2 | 4    | Lint đỏ [run 73](https://github.com/AnhSangNguyen0102/GradStudio/actions/runs/51895582184) → sửa ở `38e8674` → xanh [run 75](https://github.com/AnhSangNguyen0102/GradStudio/actions/runs/51896142182). Ví dụ thứ hai: 5 lượt cọc cùng lúc, test đỏ `fb57776` → `530e97f` (đỏ ở máy, không phải CI) |
| W2.3 | 4    | Bước CI của S-8 nếu có; `docs/rules/workflow.md` bước 4; dòng `git diff … server/test` trong `AI-LOG.md`                                                                                                                                                                                            |
| W3.1 | 2    | `CLAUDE.md` và `docs/rules/`                                                                                                                                                                                                                                                                        |
| W3.2 | 2    | `a5881f5`: quy tắc khoá nhân viên và phòng, thêm sau sự cố 5.3 trong `HARNESS.md`                                                                                                                                                                                                                   |
| W3.3 | 2    | "Never call an endpoint that is not in `docs/api/`" (có từ `0dc672f`) → mục S10 của `AI-LOG.md`, dòng Rejected: không làm chức năng sửa tài khoản Admin vì hợp đồng không có                                                                                                                        |
| W4.1 | 2    | Mục S33 trong `AI-LOG.md`, Changed (1) → `530e97f`                                                                                                                                                                                                                                                  |
| W4.2 | 2    | `HARNESS.md` mục 6.4 và 6.5: Hiếu tự đăng ký VNPay sandbox, tự giữ khoá, tự thanh toán                                                                                                                                                                                                              |
| W4.3 | 2    | Mục `Tool: none` S-2 (`953623a`): Sang tự bật branch protection. Nói rõ vì sao tự làm                                                                                                                                                                                                               |

## 6. Ôn vấn đáp

Mỗi bạn bị hỏi về commit của mình, code của bạn khác và code do AI viết. Trả lời đủ ba ý: **code làm gì, vì sao cần, kiểm tra bằng gì**. Không biết thì nói "em chưa biết" rồi mở code tìm; vậy vẫn có điểm, đoán bừa thì không.

1. Tự xem commit của mình: `git log --author="<tên hoặc email>" --no-merges`.
2. Đọc chéo: **Sang** đọc thanh toán, ảnh (Hiếu) và đăng nhập (Huy); **Hiếu** đọc trùng lịch, booking (Sang) và đăng nhập (Huy); **Huy** đọc trùng lịch, booking (Sang) và thanh toán (Hiếu).
3. Trả lời được các câu sau mà không mở AI:

| Câu hỏi                                        | Code                                                                 | Test                                                             |
| ---------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Cọc 30% tính ở đâu?                            | `server/src/data/bookings.repo.js:160`                               | R3 trong `05-bookings-changes.test.js`                           |
| Hai lịch trùng nhau khi nào?                   | `server/src/lib/schedule.js:22`, `server/src/services/clash.js:144`  | R1 trong `04-schedule.test.js`                                   |
| Khi nào booking mới giữ chỗ? Vì sao khoá bảng? | `server/src/data/payments.repo.js:167` và `:214`                     | R4 trong `06-payments.test.js`, `06-payments-concurrent.test.js` |
| Chưa đồng ý mà vẫn gọi API tạo booking?        | `server/src/data/bookings.repo.js:104`                               | R2 trong `05-bookings.test.js`                                   |
| Sửa số tiền trên Return URL thì sao?           | `server/src/lib/vnpay.js:90`, `server/src/routes/payments.routes.js` | R8 trong `06-payments.test.js`                                   |
| Dòng nào kiểm tra vai trò?                     | `server/src/middleware/auth.js:15` và `:39`                          | `01-auth.test.js`, các ca S4                                     |
| Chọn quá 30 ảnh bị chặn ở đâu?                 | `server/src/routes/photos.routes.js:237`                             | R5 trong `09-photos.test.js`                                     |

## 7. Lịch

| Ngày     | Sang                                                | Hiếu và Huy                                            |
| -------- | --------------------------------------------------- | ------------------------------------------------------ |
| T7 02/01 | S-1, S-2                                            | Bắt đầu đọc code theo mục 6                            |
| CN 03/01 | S-3, S-4 kịch bản, S-5 nháp; S-8 nếu kịp            | Duyệt PR; viết phần mình đã làm                        |
| T2 04/01 | S-4 video, S-5 xong, S-6 nháp; merge `dev` → `main` | Gửi phần mình trước trưa; duyệt PR; cả nhóm chốt tỉ lệ |
| T3 05/01 | S-6 xong, S-7, **nộp trước 18:00**                  | Đọc và đồng ý bản tự chấm trước trưa                   |
| T4 06/01 | **Tập cả nhóm buổi tối, chạy từ máy tắt**, hỏi chéo | Tập cùng; Huy chạy thử máy dự phòng                    |
| T5 07/01 | Seed, mở sẵn app, 4 cửa sổ và các tab bằng chứng    | Vào Meet sớm 15 phút; Huy mở sẵn app trên máy dự phòng |

Từ trưa 04/01 chỉ sửa lỗi làm hỏng luồng chính. Sửa code sau khi quay video thì xem video còn đúng không; sửa sau khi nộp làm đổi điểm tự chấm thì báo giám khảo ở đầu buổi.

## 8. Checklist ngày demo

- [ ] `git status` sạch, `git log -1` đúng commit đã push, CI của commit đó xanh
- [ ] Database đã seed; server, client và Mailpit đang chạy; `APP_NOW=2026-10-23T14:00`
- [ ] 4 profile Chrome đã đăng nhập: Linh, Thảo, Tuấn, Superadmin
- [ ] Ảnh preview và thông tin thẻ test VNPay để sẵn; đóng mọi file có khoá, vì phải chia sẻ **toàn màn hình**
- [ ] Cả ba đã tắt trợ lý AI, cầm thẻ sinh viên, bật camera và micro
- [ ] Máy dự phòng chạy cùng commit (chỉ có 3 phút để chuyển máy)

## 9. Cần nhóm chốt

1. Huy làm máy dự phòng: được không? Máy Huy cần khoá VNPay; gửi riêng, không qua git.
2. Tỉ lệ đóng góp của từng người.
3. W1 dùng lỗi ngày chụp (S39) hay lỗi trang VNPay (H21)? Nếu chọn H21 thì Hiếu nên trình bày.
