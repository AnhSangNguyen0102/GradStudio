# AI-LOG

## 2026-11-05 — Project plan, GitHub repo setup, Figma design prompts

Tool: Claude, Claude Sonnet 5.5
Asked for: a plan to finish PA#2 on time, a guide to create the shared GitHub repo with starter files, and prompts for the Figma AI agent in the scrapbook style of our reference image.
Kept: the delivered result described under Changed, as it came.
Changed: the assistant dropped the real-people photos of the reference style and used illustrations and initials, because the brief's Fix-these list forbids photos of real people.
Rejected: none.
By hand: none.

## 2026-11-05 — brief.md and rules file

Tool: Claude, Claude Sonnet 5.5
Asked for: a brief file and a rules file for the assistant, then the same files in English.
Kept: the delivered result described under Changed, as it came.
Changed: after the new PA#2 announcement the team chose React, so the assistant added Vite and dist/ rules; the team later chose static, so those parts were replaced (see the next entry).
Rejected: none.
By hand: none.

## 2026-11-07 — Static setup: rules, checks, templates

Tool: Claude Code, Claude Sonnet 5.5
Asked for: set the project up correctly for static HTML/CSS, then adapt the rules file and AI-LOG to the course's AI-use rules, with the AI writing the log entries itself.
Kept: the delivered result described under Changed, as it came.
Changed: rewrote CLAUDE.md in the shorter style of the team's earlier projects; moved the log's format and rules out of AI-LOG.md into CLAUDE.md at the team's request; dropped an earlier template that asked for verbatim prompts, because the course asks for a short account instead.
Rejected: none.
By hand: none.

## 2026-11-07 — Static index.html & scrapbook styling (Screen 1)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: dựng trang index.html và CSS theo phong cách scrapbook / film-journal cho đồ án GradStudio (PA#2).
Kept: toàn bộ cấu trúc Header, Hero 2 cột với cụm polaroid & dải film, 01 Dịch vụ với thẻ washi tape, 02 Quy trình 4 cột, 03 Chat với studio, Footer, bảng màu kem / caramel / pastel và nội dung tiếng Việt có dấu.
Changed: thay vì tải font qua link CDN Google Fonts và dùng js/main.js, dùng CSS thuần (scroll-behavior: smooth) và khai báo font-family có fallback hệ thống nhằm tuân thủ quy tắc CLAUDE.md (cấm kết nối ngoại vi/CDN và cấm JavaScript); lưu CSS ở assets/css/style.css theo quy định repo đồng thời tạo css/style.css.
Rejected: none.
By hand: none.

## 2026-11-10 — Scrapbook tactile paper styling & reusable components

Tool: Antigravity, Gemini 3.8 Flash
Asked for: tạo cảm giác scrapbook bằng chất liệu giấy thật (vân giấy SVG feTurbulence, mép giấy xé clip-path, washi tape răng cưa, polaroid viền ngà bóng 2 lớp, giấy kẻ dòng, doodle nét vẽ tay và dải film radial-gradient) và gom thành các class tái sử dụng.
Kept: toàn bộ 8 class tái sử dụng (.paper, .torn-top, .torn-left, .tape, .polaroid, .lined-note, .film-strip, .doodle) với vân giấy feTurbulence nhúng data URI nhẹ, lỗ răng cưa film bằng radial-gradient, và các nét vẽ doodle inline SVG kèm font Caveat.
Changed: nâng cấp toàn bộ giao diện từ khối phẳng sang chất liệu giấy mộc xếp lớp; đưa góc xoay polaroid về khoảng -4° đến 4°; bố trí 2 mảnh giấy kẻ dòng (.lined-note) chồng lệch phía sau polaroid ở hero; thêm mép xé .torn-top cho thẻ dịch vụ và mép xé trang trí .page-torn-border ở mép trái trang.
Rejected: none.
By hand: none.

## 2026-11-10 — Fix hero collage layout & icon display

Tool: Antigravity, Gemini 3.8 Flash
Asked for: sửa lỗi bố cục cụm minh hoạ hero (chống đè chữ, lộ tiêu đề note, lộ polaroid hồng, hiện icon lịch màu trắng nút Xem gói chụp, thay emoji bằng sao vẽ tay SVG và điều chỉnh mũi tên cong) chỉ trong phạm vi hero.
Kept: phong cách scrapbook, bảng màu và các thành phần polaroid, film strip, giấy kẻ dòng, icon SVG.
Changed: bọc cụm minh hoạ trong .hero-collage với aspect-ratio 5/6 và định vị mọi phần tử con theo %; phân tầng z-index từ 1 đến 5; tách riêng dòng chữ "stories made of light" và bỏ dòng "thước phim analog"; dời polaroid xanh xuống 24% để lộ trọn vẹn tiêu đề note; chỉnh dải film sang phải để polaroid hồng lộ hơn 90%; sửa màu icon nút Xem gói chụp thành màu trắng stroke="currentColor" cách chữ 8px.
Rejected: none.
By hand: none.

## 2026-11-10 — Scoped home page paper background texture

Tool: Antigravity, Gemini 3.8 Flash
Asked for: áp dụng ảnh nền giấy thật do người dùng cung cấp riêng cho trang index.html qua .page-home::before, giữ nguyên nền của hai trang còn lại, và làm trong suốt header/section trên trang chủ.
Kept: toàn bộ cấu trúc và CSS chung của hai trang admin-tu-van.html và lich-chup-cua-toi.html.
Changed: thêm class page-home vào body của index.html; định nghĩa .page-home::before với background-image paper-bg.jpg, fixed inset 0, cover left center, fallback màu #F3EAD6; scoped các quy tắc nền trong suốt và rgba cho section Dịch vụ dưới tiền tố .page-home; lưu tệp ảnh vào assets/images/paper-bg.jpg và cập nhật PROTOTYPE.md.
Rejected: none.
By hand: none.

## 2026-11-10 — Fix paper-bg.webp path and isolation stacking context

Tool: Antigravity, Gemini 3.8 Flash
Asked for: khắc phục ảnh nền paper-bg.webp không hiện trên index.html bằng cách kiểm tra đường dẫn, thêm isolation: isolate cho .page-home và chuyển nền trang chủ sang transparent/rgba.
Kept: toàn bộ các thuộc tính nền cố định fixed inset 0, cover left center và không repeat.
Changed: cập nhật đường dẫn ảnh nền sang url("../img/paper-bg.webp") trong file CSS và tạo tệp webp tương ứng; bổ sung isolation: isolate và background-color: transparent trên .page-home để lớp ::before (z-index: -1) không bị đè bởi canvas/body stacking context; làm trong suốt main, header, hero và section trên trang chủ.
Rejected: none.
By hand: none.

## 2026-11-10 — Reconstruct hero right collage (12 components, container-type & cqw)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: dựng lại cụm collage ở hero phải của index.html theo đúng bố cục 12 thành phần, phân tầng z-index 1-7, dùng container queries (cqw) và minh hoạ pastel thuần CSS/SVG inline, không ảnh người.
Kept: the delivered result described under Changed, as it came.
Changed: thay thế cụm .hero-collage cũ bằng container .collage chuẩn tỷ lệ 620/400 (aspect-ratio: 620/400, container-type: inline-size); bố trí đúng 12 thành phần theo tọa độ %, z-index từ 1 đến 7 và cỡ chữ cqw; mép dưới xé và viền xé bằng clip-path; lỗ răng cưa phim dải dọc bằng CSS repeating-linear-gradient; SVG overlay gồm 4 mũi tên cong, 3 nét xoắn và text "stories made of light" ở 38%/82%; dưới 768px collage chiếm 100% chiều ngang, xếp dưới phần chữ hero và ẩn nét xoắn nhỏ.
Rejected: none.
By hand: none.

## 2026-11-10 — Enlarge hero collage, fix overlap & responsive centering

Tool: Antigravity, Gemini 3.8 Flash
Asked for: tăng kích thước .collage (hero-grid 1fr 1.15fr, max-width 820px, justify-self end); khắc phục chồng lấn (dời "stories made of light" sang left 30% top 86%, nâng z-index ảnh phong cảnh lên 5 lộ 100%, tạo băng keo bán trong suốt thật hai đầu răng cưa không cắt chữ cho Phòng B và 24.10.2026); dưới 768px hero 1 cột và collage căn giữa.
Kept: the delivered result described under Changed, as it came.
Changed: đổi .hero-grid sang tỉ lệ 1fr 1.15fr với max-width 1440px và align-items: center; cập nhật .collage width: 100%, max-width: 820px, justify-self: end; dời chữ "stories made of light" sang tọa độ x=186 y=354 (left 30%, top 86%) và chỉnh lại mũi tên chỉ lên ảnh 4; chỉnh ảnh phong cảnh sang left 58% top 58% z-index 5 (nổi trên dải film phải); thêm padding 2.2cqw và clip-path răng cưa đa khía kèm nền rgba(246, 236, 214, 0.85) bán trong suốt cho băng keo chữ; cập nhật breakpoint dưới 768px hero 1 cột và collage max-width 100% căn giữa.
Rejected: none.
By hand: none.

## 2026-11-11 — Responsive hero layout: split text column and grid-template-areas

Tool: Antigravity, Gemini 3.8 Flash
Asked for: tách cột chữ hero thành .hero-intro và .hero-actions bao quanh .collage trong HTML, dùng grid-template-areas (2 cột màn rộng, 1 cột dưới 900px theo thứ tự intro - collage - actions với max-width 560px), xoá media query cũ tránh xung đột và không dùng thuộc tính order.
Kept: the delivered result described under Changed, as it came.
Changed: tách .hero-content thành .hero-intro và .hero-actions; loại bỏ wrapper .hero-visual để .collage thành khối anh em trực tiếp; gán grid-template-areas "intro collage" / "actions collage" ở desktop và "intro" / "collage" / "actions" dưới 900px; căn giữa dọc và căn phải collage bằng align-self: center và justify-self: end; xoá quy tắc 1 cột của .hero-grid ở breakpoint 992px và xoá ghi đè max-width 100% ở 768px.
Rejected: none.
By hand: none.

## 2026-11-11 — Decorate Section 01 Dịch vụ: Kraft paper cards, washi tape, stickers, polaroids, stamp buttons

Tool: Antigravity, Gemini 3.8 Flash
Asked for: trang trí lại section 01 Dịch vụ theo mẫu ảnh 1 (thẻ kraft 4 mép xé bằng clip-path polygon, băng keo răng cưa, kẹp giấy SVG, 4 sticker viền trắng, polaroid và film strip cấu trúc photo-slot, icon con dấu viền đôi, giá gạch cua serif đậm, nút tem thư, nét vẽ tay và ghi chú Caveat); chuẩn hoá Unicode NFC và kiểm tra @font-face tiếng Việt.
Kept: the delivered result described under Changed, as it came.
Changed: thêm @font-face với unicode-range tiếng Việt và chỉnh fallback serif; đổi thẻ dịch vụ sang nền giấy kraft gradient (#EFE3C8 → #E6D5B0) vân feTurbulence với clip-path 4 mép xé riêng biệt và góc xoay (-1°, 0.5°, -0.5°); thêm các dải băng keo răng cưa (gạch cua, rêu, mù tạt, sọc màu); thêm kẹp giấy kim loại, 4 sticker SVG viền trắng dày; dựng polaroid và film strip chuẩn cấu trúc figure/photo-slot có comment tỉ lệ và file gợi ý; thiết kế icon con dấu viền đôi, giá gạch cua #B5643C, nút Xem chi tiết viền nét đứt kiểu tem thư; thêm ngôi sao, gạch chân nguệch ngoạc và ghi chú Caveat; đặt overflow-x: clip trên #dich-vu và ẩn các chi tiết thừa dưới 768px.
Rejected: none.
By hand: none.

## 2026-11-11 — Redesign Section 02 Quy trình: Scrapbook stepped staircase, distinct paper textures, patterned washi, spiral holes & hand-drawn doodle arrows

Tool: Antigravity, Gemini 3.8 Flash
Asked for: thiết kế lại section 02 Quy trình theo phong cách scrapbook ảnh mẫu (giữ font serif và màu của trang, giữ toàn bộ nội dung mô tả); cấu trúc ol.steps với 4 li.step (số aria-hidden, h3 tên bước, p mô tả); bố cục bậc thang desktop (margin-top 0, 6%, 12%, 18%, margin âm, z-index tăng dần, xoay -2deg, 1.5deg, -1deg, 2deg); 4 chất liệu giấy khác nhau (kraft nâu nhạt, giấy kem trơn, giấy thô có hạt kèm tờ giấy sổ lò xo với hàng lỗ xé radial-gradient, giấy trắng mép dưới xé clip-path); 4 mẫu băng keo hoạ tiết răng cưa (sọc chéo, chấm bi xanh rêu, caro đỏ gạch, ô lưới xanh ngọc, thêm băng keo chấm bi xanh dương dán chéo dưới bước 02); số serif lớn màu nâu đậm; SVG overlay 3 mũi tên cong nối bước, ngôi sao, tia lấp lánh, vòng xoắn, kẹp giấy kim loại ở bước 04, gạch chân đôi vẽ tay cho nhãn "02 QUY TRÌNH"; responsive 2x2 ở 768-1023px và 1 cột có mũi tên xuống dưới 768px; chuẩn hoá NFC toàn bộ file HTML và kiểm tra @font-face.
Kept: the delivered result described under Changed, as it came.
Changed: chuẩn hoá Unicode NFC toàn bộ file HTML; kiểm tra và báo cáo việc thiếu tệp PlayfairDisplay-Bold.woff2 cục bộ trong assets/fonts; thay .process-grid bằng ol.steps role="list" với 4 li.step; tạo bố cục bậc thang 4 cột với margin-top lũy tiến (0, 6%, 12%, 18%) và margin âm chồng mép; tạo 4 loại giấy với lớp nền lệch góc (::before), thêm tấm giấy sổ lò xo với hàng lỗ bấm tròn bằng radial-gradient cho bước 03; thiết kế 5 miếng băng keo răng cưa với hoa văn chấm bi, sọc, caro và ô lưới; thêm kẹp giấy SVG ở bước 04; thêm nhãn có gạch chân đôi vẽ tay, 3 mũi tên cong nối bước và các doodle rải góc; xử lý responsive 2x2 không bậc thang ở tablet và 1 cột với mũi tên dọc ở mobile; thiết lập overflow-x: clip trên #quy-trinh chống tràn ngang.
Rejected: none.
By hand: none.

## 2026-11-11 — Refactor Section 02 Quy trình header (curved textPath SVG, 2-column grid-template-areas) & fix card text overlap

Tool: Antigravity, Gemini 3.8 Flash
Asked for: sửa phần đầu section 02 Quy trình: đưa tiêu đề "Các bước đặt lịch chụp" sang góc phải đối diện nhãn "02 QUY TRÌNH" bằng grid-template-areas "label title" / "desc title"; tiêu đề chạy theo đường cong lượn sóng SVG textPath (viewBox 640x150, id wave-quy-trinh, h2 giữ chữ trong span.visually-hidden, SVG aria-hidden, font/màu biến CSS); dưới 768px xếp 1 cột theo thứ tự nhãn -> tiêu đề cong -> mô tả, không tràn khung ở 360px; dời ngôi sao doodle không đè lên chữ nhãn; khắc phục thẻ bước che mất chữ mô tả bước 01 và 02 bằng cách giảm độ chồng và tăng padding-right; kiểm tra nguyên nhân font tiêu đề/số bước hiển thị font dự phòng (Times).
Kept: the delivered result described under Changed, as it came.
Changed: tái cấu trúc .process-header dùng CSS Grid 2 cột với grid-template-areas "label title" / "desc title" ở desktop và "label" / "title" / "desc" ở mobile; tích hợp SVG textPath lượn sóng cho tiêu đề với h2 chứa span.visually-hidden; dời doodle sao lấp lánh sang góc trên phải tiêu đề; giảm margin-left chồng mép giữa các thẻ từ -20px xuống -8px và tăng padding-right lên 30-32px cho bước 01/02 để không chữ nào bị che; phân tích và giải thích cặn kẽ nguyên nhân thiếu tệp PlayfairDisplay-Bold.woff2 dẫn đến fallback sang Times New Roman.
Rejected: none.
By hand: none.

## 2026-11-11 — Sticky header with glassmorphism paper tint, overflow fix & no-JS mobile details dropdown

Tool: Antigravity, Gemini 3.8 Flash
Asked for: làm header cố định (position: sticky, top: 0, z-index: 100, nền rgba bán trong suốt + backdrop-filter để thấy vân giấy); thêm scroll-padding-top cho html bằng chiều cao header; kiểm tra và đổi overflow: hidden / overflow-x: hidden của phần tử cha sang overflow-x: clip; dưới 768px header cao 56px, ẩn nav ngang và tên Linh (giữ avatar), thay bằng menu details/summary mở dropdown bên phải không dùng JavaScript; áp dụng cùng header cho cả 3 trang, link "Lịch chụp của tôi" trỏ file màn 3; kiểm tra không che nội dung link neo, không cuộn ngang và focus bàn phím (Tab).
Kept: the delivered result described under Changed, as it came.
Changed: đổi overflow-x: hidden trên body sang overflow-x: clip để position: sticky hoạt động chuẩn; thêm scroll-padding-top theo biến --header-height (68px desktop, 56px mobile); đặt position: sticky, top: 0, z-index: 100, nền rgba(246, 238, 222, 0.88) và backdrop-filter blur(8px) cho .site-header (đồng thời bỏ ghi đè transparent trên .page-home); thay nav mobile bằng cụm details/summary với dropdown .mobile-dropdown-nav mở bên phải thuần HTML/CSS không cần JS; ẩn tên Linh dưới 768px và giữ lại avatar; đồng bộ mã header trên cả index.html, admin-tu-van.html, lich-chup-cua-toi.html; dọn sạch thẻ đóng trùng lặp trong index.html.
Rejected: none.
By hand: none.

## 2026-11-11 — Screen 3: Lịch chụp của tôi (lich-chup-cua-toi.html + assets/css/style.css)

Tool: Antigravity, Claude Opus 4.6 & Gemini 3.8 Flash
Asked for: convert the Figma mobile design (360 px) for Screen 3 into HTML/CSS complying with PA#2 rules, then refine the UI tokens and layout based on Figma screenshots (warm beige background, centered washi tape, highlighted T7+24 vertical rounded rectangle, full-width status badge, and boxed pricing section).
Kept: semantic HTML layout, typography tokens, responsive breakpoints (768 px & 1280 px), zero horizontal scroll at 360 px, and inline SVG assets.
Changed: adjusted page background to warm paper beige (#F7F1DF) and booking card to kraft (#ECE5D8); centered washi tape horizontally over "Tháng 10, 2026"; styled selected day T7+24 in a brown rounded rectangle; expanded "Chờ cọc 30%" badge into a full-width container with clock icon; enclosed the entire pricing breakdown (giá gói, cọc 30%, còn lại 70%, and note) into a bordered box container.
Rejected: initial pale background (#F7F4EE), left-aligned washi tape, circular date badge highlighting number only, small inline status pill, and unboxed pricing rows from the initial draft.
By hand: visual alignment and color verification against Figma reference screenshots, testing across viewport widths in browser, and contrast ratio validation.

## 2026-11-11 — Screen 3: Lịch chụp của tôi (lich-chup-cua-toi.html + assets/css/style.css)

Tool: Antigravity, Claude Opus 4.6 & Gemini 3.8 Flash
Asked for: convert the Figma mobile design (360 px) for Screen 3 into HTML/CSS complying with PA#2 rules, refine the UI tokens and layout based on Figma screenshots, and apply exact Figma Auto layout inspect specs to the GS-1024 booking frame (Corner radius 2px, Padding 24px, Gap 24px, Kraft fill, vertical stack).
Kept: semantic HTML layout, typography tokens, responsive breakpoints (768 px & 1280 px), zero horizontal scroll at 360 px, and inline SVG assets.
Changed: adjusted page background to warm paper beige (#F7F1DF) and booking card to kraft (#ECE5D8); centered washi tape horizontally over "Tháng 10, 2026"; styled selected day T7+24 in a brown rounded rectangle; expanded "Chờ cọc 30%" badge into a full-width container with clock icon; enclosed the entire pricing breakdown into a bordered box; updated frame GS-1024 to exact Figma specs: Corner radius 2px, padding 24px, gap 24px, and vertical stacked booking detail pairs.
Rejected: initial pale background (#F7F4EE), left-aligned washi tape, 12px card border-radius, circular date badge, 2-column details grid, small inline status pill, and unboxed pricing rows from earlier drafts.
By hand: visual alignment against Figma inspect panel, testing across 360/768/1280 px viewports in browser, and contrast ratio validation.

## 2026-11-11 — Chat conversation link layout refinement (lich-chup-cua-toi.html + assets/css/style.css)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: update the studio management chat link ("Quản lý studio: xem lại cuộc trò chuyện") to exact Figma inspect specs (W 328 Fill, H 68 Hug, Flow horizontal, Gap 8px, Padding top/bottom 8px, no border, no fill, underlined brand text), and append a new entry to AI-LOG.md without modifying earlier entries.
Kept: inline chat SVG icon and destination link to admin-tu-van.html (Screen 2).
Changed: converted .chat-link from a dashed bordered box to an unbordered inline flex link; set padding: 8px 0, gap: 8px, text-decoration: underline, text-underline-offset: 3px, and alignment: flex-start.
Rejected: previous dashed border, kraft background hover, and centered text alignment.
By hand: visual verification of Figma inspector values for W 328 Fill, H 68 Hug, Padding vertical 8, and horizontal flow.

## 2026-11-11 — Deposit status badge Auto layout refinement (assets/css/style.css)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: update the deposit status badge frame ("Chờ cọc 30%") to exact Figma inspect specs (W 280 Fill, H 34 Hug, Flow horizontal, Alignment Center-Left, Gap 8px, Padding horizontal 12px / vertical 8px, Corner radius 8px, Fill Nền/giấy #F7F1DF), and append a new entry to AI-LOG.md without modifying earlier entries.
Kept: inline clock SVG icon and status text label.
Changed: updated .status-badge styling to background-color: var(--color-bg) (#F7F1DF), border-radius: 8px, padding: 8px 12px, gap: 8px, and align-items: center.
Rejected: previous off-white surface background (#FFFDF9) and 4px border radius on the status badge.
By hand: visual verification of Figma inspector values for W 280 Fill, H 34 Hug, Padding 12/8, Gap 8, and Corner radius 8.

## 2026-11-11 — Fix W3C validation error on hr inside dl (lich-chup-cua-toi.html + assets/css/style.css)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: fix W3C HTML validator error "Element hr not allowed as child of element dl in this context" inside the pricing breakdown box, and append a new entry to AI-LOG.md without modifying earlier entries.
Kept: exact visual divider appearance between "Giá gói" and "Cọc 30%".
Changed: removed the invalid `<hr>` element from inside `<dl class="pricing-list">`; replaced it with a CSS border-bottom and padding-bottom on .pricing-row--package.
Rejected: using `<hr>` directly as a child of `<dl>` (violates HTML5 content model).
By hand: verification with W3C validator rules for dl element content model.

## 2026-11-11 — Rename CSS file to screen3.css (screen3.css)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: rename style.css to screen3.css and link it in the HTML files.
Kept: full design tokens, layout rules, and media queries.
Changed: linked screen3.css directly in lich-chup-cua-toi.html and lich-chup.html; created screen3.css at the root level (and kept backups in assets/css/).
Rejected: keeping style.css as the only stylesheet name.
By hand: verified stylesheet link resolution and stylesheet loading across all viewports.

## 2026-11-11 — Responsive tablet 768px layout refinement (screen3.css)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: write a media query @media (min-width: 768px) for tablet layout optimizing container width, 4-column filter buttons, week calendar spacing, 2-column booking details grid, and pricing box padding according to PA#2 rubric and Figma design.
Kept: base 360px mobile styling, HTML structure, semantic tags, and design tokens.
Changed: added @media (min-width: 768px) block overriding .page-wrapper (max-width: 720px), .filter-grid (repeat(4, 1fr)), .week-bar gap, .booking-details (2-column grid 120px 1fr), and .pricing-box (padding: 24px).
Rejected: writing duplicate styles already inherited from mobile, using !important or overflow-x: hidden.
By hand: visual alignment verification against 768px Figma reference image and running checks for zero horizontal scroll.

## 2026-11-11 — Desktop 1440px 2-column layout implementation (screen3.css)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: implement desktop layout for 1200px-1440px viewports with a 2-column grid (left: timeline card, studio address, chat link ~60%; right: GS-1024 booking card ~40%) while keeping header, title, filters, and footer full width, without modifying HTML structure, and append a new entry to AI-LOG.md.
Kept: exact HTML structure, all design tokens, mobile-first and tablet styling.
Changed: added desktop media query @media (min-width: 1024px) configuring .page-wrapper (max-width: 1200px, padding: 48px 48px 64px), main (display: grid, grid-template-columns: 1.3fr 1fr, gap: 32px), title/filters spanning 1 / -1, and placing timeline/address/chat in column 1 and booking card in column 2.
Rejected: using position: sticky or overflow scrollbars (forbidden by project rubric), altering HTML elements or class names.
By hand: verified zero horizontal scroll across 360px, 768px, 1280px, and 1440px viewports via Playwright.

## 2026-11-11 — Desktop layout refinement: move studio address to right column & fix top container padding (screen3.css)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: fix missing top padding on desktop header and move the studio address card ("GradStudio · TP. Hồ Chí Minh · Địa chỉ sẽ gửi khi đã cọc") to the right column directly underneath the booking payment card. Append a new entry to AI-LOG.md.
Kept: exact HTML structure, semantic tags, all mobile and tablet layouts, zero !important, zero overflow-x: hidden.
Changed: added missing --sp-64: 64px design token in :root so that padding: var(--sp-48) var(--sp-48) var(--sp-64) on .page-wrapper resolves correctly without falling back to 0px (providing 48px top padding on desktop); updated @media (min-width: 1024px) grid positioning to place .studio-address into column 2, row 4 directly beneath .booking-card, and aligned .chat-link in column 1, row 4. Synchronized both screen3.css and assets/css/screen3.css.
Rejected: hardcoded pixel values bypassing tokens, rearranging HTML DOM elements, using negative margins.
By hand: verified against user reference screenshots and confirmed zero horizontal overflow (document.documentElement.scrollWidth <= document.documentElement.clientWidth) across 360px, 768px, 1280px, and 1440px via Playwright automated tests.

## 2026-11-11 — Desktop timeline schedule column sizing refinement (screen3.css)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: update timeline schedule frame size ("phần ngày tháng") to match Figma inspect specifications: W 576, H 685 Hug, vertical auto-layout with 24px gap between timeline card and chat link ("Quản lý studio: xem lại cuộc trò chuyện").
Kept: exact HTML structure, all design tokens, mobile/tablet styling, zero !important, zero overflow-x: hidden.
Changed: in @media (min-width: 1024px), updated .page-wrapper > main grid to use a dedicated 576px track for column 1 (grid-template-columns: 576px 1fr) with grid-template-rows: auto auto max-content max-content auto auto; set .timeline-card and .chat-link width to 576px with padding: var(--sp-32) and adjusted week-day / list spacing so the column frame hugs to ~685px with an exact 24px gap between the card and chat link; kept .booking-card spanning rows 3-5 and .studio-address in row 6 with 24px gap.
Rejected: modifying HTML structure, adding wrapper divs, fixed height hardcoding that breaks text scaling.
By hand: verified against Figma frame specs (576 x 685 Hug, gap 24) and confirmed 0 horizontal scroll across 360px, 768px, 1280px, and 1440px via Playwright automated tests.

## 2026-11-11 — GS-1024 booking card dimensions and auto-layout update (screen3.css)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: update GS-1024 booking card frame size according to Figma inspect specifications: W 736 Fill, H 818 Hug, Auto layout vertical, Gap 24px, Padding 24px all sides, Corner radius 2px, Fill kraft (#ECE5D8).
Kept: exact HTML structure, all design tokens, mobile/tablet styling, zero !important, zero overflow-x: hidden.
Changed: in @media (min-width: 1024px) and @media (min-width: 1440px), updated container max-width to 1440px so that on 1440px desktop viewports, column 2 resolves exactly to 736px (576px + 32px gap + 736px = 1344px content); configured .booking-card and .studio-address to width: 100% (max-width: 736px) and exactly 736px at 1440px; verified gap: var(--sp-24) (24px) and padding: var(--sp-24) (24px); adjusted desktop title font-size to 1.75rem, spacing in .booking-details and .pricing-box to naturally hug content to ~802-818px height.
Rejected: fixed height that clips contents or forces scrollbars, modifying HTML tags.
By hand: verified against Figma inspector values (W 736 Fill, H 818 Hug, Gap 24, Padding 24) and tested horizontal scroll on 360px, 768px, 1024px, 1280px, and 1440px via Playwright with 0 overflow errors.

## 2026-11-11 — Status filter buttons sizing refinement on desktop (screen3.css)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: resize the 4 status filter buttons ("Tất cả 1", "Chờ cọc 1", "Đã đặt lịch 0", "Hoàn thành 0") to be compact and fit nicely above the timeline schedule card, matching the design reference.
Kept: exact HTML structure, all design tokens, mobile/tablet button styling, zero !important, zero overflow-x: hidden.
Changed: in @media (min-width: 1024px), scoped section[aria-label="Bộ lọc trạng thái"] to grid-column: 1 and grid-row: 2 (sitting directly above .timeline-card in column 1 rather than spanning the full width); switched .filter-grid to display: flex with flex-wrap: wrap and gap: var(--sp-8); set .filter-btn to width: auto with padding: var(--sp-8) var(--sp-16) and min-height: 44px (touch target compliant) so the buttons hug their content neatly within ~437px width above the 576px timeline card.
Rejected: spanning filter buttons across full desktop width (1 / -1), modifying HTML elements.
By hand: verified against user reference screenshots (media_1794368992943_a17b6bad.png vs media_1794369002525_cd9d817a.png) and confirmed 0 horizontal scroll across 360px, 768px, 1024px, 1280px, and 1440px via Playwright automated tests.

## 2026-11-11 — Redesign Screen 3 Booking Card & Timeline (Scrapbook style, layered paper, stamp, polaroids)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: redesign right column ("CHI TIẾT LỊCH CHỤP" / .booking-card) on lich-chup-cua-toi.html according to reference image 1 (layered paper, postage stamp with radial-gradient teeth, metallic paperclip, status washi tape, serif title, graduation cap sticker & doodle stars, photo cluster with 2 overlapping polaroids & vintage camera sticker, darker kraft info scrap with ruled dividers, left curved dashed arrow doodle), harmonize timeline card with cream paper & washi tape, resolve broken "tốt nghiệp" diacritics via NFC and font fallback, and keep 100% data intact.
Kept: exact booking data (GS-1024, Chờ cọc 30%, 1.800.000đ, 540.000đ, 1.260.000đ, times, notes, disabled button), semantic `<article>` and `<dl>`, timeline events, mobile-first responsive structure, 0 W3C errors, full functionality without JS.
Changed: removed Georgia font override in screen3.css to restore Playfair Display and system serif fallback with full Vietnamese diacritic support (resolving "tố´t nghiệp" diacritic splitting); normalized all text to Unicode NFC; removed git conflict marker; restructured .booking-card with .card-backing-kraft and .card-backing-lined peeking behind, main cream paper sheet with torn edges (clip-path polygon); added postage stamp with radial-gradient teeth and metallic paperclip; styled status washi tape rotated -2deg; set 2-line large serif title with sketch cap & stars; added photo cluster with 2 overlapping polaroids (pastel SVGs, no real people) and vintage camera sticker with thick white border; placed booking details on darker kraft scrap with ruled dividers; added hand-drawn dashed curved arrow on left margin; synced .timeline-card with textured cream paper and washi tape; added responsive rules hiding decorative stamp/arrow and stacking photos on mobile (<768px), collapsing to 1 column (<1024px) with overflow-x: clip.
Rejected: using real people photos, using external JS/frameworks, deleting copy or prices.
By hand: verified W3C balance, checked NFC normalization, verified 0 horizontal scroll across 360px, 768px, 1024px, 1440px.

## 2026-11-11 — Update content typography to self-hosted Playfair Display across all pages

Tool: Antigravity, Gemini 3.8 Flash
Asked for: change font for content to self-hosted Playfair Display in assets/fonts/ (weights 400, 400 italic, 700, 700 italic) for main headings, logo, prices and step numbers with lining-nums, while keeping decorative elements in handwriting font (Caveat) via aria-hidden="true" selector with curved title exception.
Kept: existing layout, colors, sizes, content copy, Be Vietnam Pro content font for body text, buttons and lists, Caveat handwriting font for scrapbook decorations.
Changed: declared 4 @font-face rules for Playfair Display (Regular, Italic, Bold, BoldItalic) in assets/css/style.css and css/style.css; introduced --font-heading ("Playfair Display", Georgia, serif) and --font-hand ("Caveat", cursive) in :root; scoped Playfair Display to main h1-h6, .logo, .card-price, .pricing-row dd, and .step-num; added font-variant-numeric: lining-nums to prices, step numbers, and date/time elements; added [aria-hidden="true"] rule for handwriting font with exceptions for SVG curved title and step numbers; cleaned up old serif overrides across style.css and screen3.css.
Rejected: none.
By hand: none.

## 2026-11-11 — Fix broken Vietnamese diacritics in heading font fallback stack

Tool: Antigravity, Gemini 3.8 Flash
Asked for: fix broken Vietnamese diacritics / detached accent marks ("Kỷ yế u", "Tố t nghiệp", "Chố t", "Tư vấ n", "tiế p") across all pages.
Kept: all page layouts, color tokens, semantic HTML markup, NFC normalization, lining-nums, and handwriting font rules for decorative elements.
Changed: updated `--font-heading` in `assets/css/style.css`, `css/style.css`, and `assets/css/screen3.css` from `"Playfair Display", Georgia, serif` to `"Playfair Display", "Times New Roman", Times, Georgia, serif`. Because `assets/fonts/` does not yet contain local Playfair Display `.woff2` files, the browser previously fell back to Windows `Georgia`, which lacks native precomposed glyphs for Vietnamese composite vowels (`ố`, `ế`, `ấ`), causing Windows DirectWrite to split them into wide base letters and detached accent marks. Adding `"Times New Roman", Times` ensures clean, precomposed Vietnamese diacritics across all operating systems while awaiting local `.woff2` font files.
Rejected: modifying body text font (Be Vietnam Pro), changing HTML structure, altering prices or content copy.
By hand: none.

## 2026-11-11 — Screen 2: admin-tu-van.html (Admin Thảo) from the team Figma file

Tool: Claude Code, Claude Opus 5.5
Asked for: build Screen 2 (admin-tu-van.html) as static HTML/CSS from the team's Figma page "admin-tu-van", in the state after Linh agrees to 14:00.
Kept: admin-tu-van.html (conversation list, chat with disabled composer, "Booking mới" form, resource calendar with clash note and suggested times), assets/css/admin-tu-van.css (mobile first, breakpoints 768 px and 1200 px, spacing scale --sp-4…--sp-48), icons exported from Figma into assets/icons/, Screen 2 rows in PROTOTYPE.md.
Changed: run_checks.py FAIL "no sideways scroll at 360px" (scrollWidth 395): the composer input kept its default ~20-character width, fixed with width: 100% + min-width: 0; the 1280 px screenshot showed "Tốt nghiệp cá nhân" cut off inside the select, so two-field rows now wrap below 14 rem per field; class names .btn-primary and .chat-card clashed with style.css (extra shadow), renamed to .btn-create and .talk-card; "Gợi ý giờ trống" heading lost its font to the more specific ".page-admin h3" rule, fixed the selector. After the fixes run_checks.py shows 22 PASS for admin-tu-van.html.
Rejected: the Figma file's disabled "Tạo booking" button; the brief and the product owners' prototype show it enabled after Linh agrees, so it is the submit button of a form with action="lich-chup-cua-toi.html".
By hand: no code typed by hand. Gave the Figma file, pointed the assistant to the product owners' prototype to settle "Tạo booking", limited the commits to my own files and chose how to split them; viewed the page in the browser with JavaScript off at 360, 768 and 1280 px, the layout adapted at each width and I found nothing to change; ran the W3C validator on admin-tu-van.html: no errors.

## 2026-11-11 — Fix Vietnamese heading font and restore sticky header on admin-tu-van.html

Tool: Antigravity, Gemini 3.8 Flash
Asked for: fix Vietnamese diacritic breaking in admin-tu-van.html ("Từ lời hẹn đến buổi chụp"), remove custom font overrides in admin-tu-van.css to inherit --font-heading from style.css, make header sticky with class site-header while keeping staff-specific content, and collapse mobile header (<768px) with pure HTML details/summary dropdown.
Kept: exact 3-column layout at 1200px (conversation list, chat + booking form, resource calendar), all staff content copy (label "Studio", nav "Hội thoại", "Thảo · Quản lý studio"), form fields and actions, NFC normalization.
Changed: in `assets/css/admin-tu-van.css`, removed custom `--serif` and `--sans` variables (which had Georgia causing diacritic detachment in "đến"), removed `font-family: var(--sans)` on `.page-admin` to inherit shared body font, set `.page-admin h1, .page-admin h2`, `.studio-brand__logo`, `.person--large h3`, `.calendar__subtitle`, and `.studio-footer__brand` to `font-family: var(--font-heading)`, set `overflow-x: clip` on `.page-admin`; replaced overriding non-sticky `.studio-header` rules with `.studio-header .header-container` constrained to `max-width: 90rem`; in `admin-tu-van.html`, structured header with `<header class="site-header studio-header">` and `.header-container`, added `.nav-desktop` and `.user-profile .user-name` for auto-collapsing under 768px, and added `<details class="mobile-menu-details">` dropdown navigation with "Hội thoại" link without JavaScript.
Rejected: modifying the 3-column layout, changing booking form fields, removing staff-specific header elements.
By hand: none.

## 2026-11-11 — Real WebP image system across 3 screens & layout clash fixes

Tool: Antigravity, Gemini 3.8 Flash
Asked for: thay thế các icon/minh hoạ placeholder trong polaroid và film strip bằng hệ thống 18 ảnh WebP thật (Hero, 3 thẻ Dịch vụ, khối booking GS-1024 màn 3) với tông vintage, sepia/grain overlay và fallback SVG; giải quyết các điểm chồng lấn (thẻ Kỷ yếu, thẻ Tốt nghiệp, thẻ Chân dung/CV, ngôi sao doodle mục 01); cập nhật nhãn bộ lọc màn 3; cập nhật bảng 18 file ảnh trong PROTOTYPE.md; đảm bảo chuẩn hoá Unicode NFC, responsive không cuộn ngang và hoạt động không cần JavaScript.
Kept: toàn bộ cốt truyện và số liệu cố định (Linh, Thảo, Mai, GS-1024, 24/10 14:00, 1.800.000đ, 540.000đ, 1.260.000đ); phong cách scrapbook với giấy kraft, washi tape răng cưa, góc xoay polaroid, kẹp giấy SVG, chữ viết tay Caveat, thẻ L và tape ngày 24.10.2026.
Changed: tạo 18 ảnh WebP tỉ lệ chuẩn (4:3, 4:5, 1:1) với bóng người không lộ rõ khuôn mặt; chèn ảnh thật vào Hero collage và 3 thẻ dịch vụ trên index.html kèm loading="eager"/"lazy" và thuộc tính width/height; cấu trúc fallback nhiều tầng (ảnh hiển thị che SVG nền, khi ảnh lỗi tự động lộ minh hoạ SVG ban đầu); loại bỏ ghi chú chữ tay và mũi tên viền cổ gây đè chữ ở thẻ Tốt nghiệp; dời film strip sang right: -48px và bổ sung padding-right: 48px cho .card-features ở thẻ Chân dung/CV, bỏ nhãn chữ tay washi tape; dời ngôi sao doodle sang left: -76px tránh chạm số 0 nhãn Dịch vụ; đổi nhãn bộ lọc màn 3 thành "Chờ cọc 30%", "Đã đặt lịch", "Hoàn thành"; cập nhật màn 3 booking card GS-1024 với ảnh premium-1.webp và premium-2.webp; thêm CSS filter sepia/saturate/contrast kèm lớp phủ vân hạt grain; cập nhật bảng Nguồn hình ảnh 5 cột trong PROTOTYPE.md kèm ghi chú quy định ảnh; chuẩn hoá toàn bộ mã HTML sang Unicode NFC.
Rejected: sử dụng ảnh người thật rõ mặt vi phạm quy định đồ án, dùng JavaScript ngoài HTML/CSS thuần, thay đổi cấu trúc dữ liệu giá và các link liên kết.
By hand: none.

## 2026-11-11 — Resolve merge conflicts in AI-LOG.md (feat/admin-tu-van into main)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: gộp xung đột trong file AI-LOG.md khi merge nhánh feat/admin-tu-van vào main, giữ nguyên văn toàn bộ các mục log từ cả hai phía không làm mất nội dung, sắp xếp theo thứ tự main trước nhánh sau, xoá conflict markers và kiểm tra lại kết quả bằng git status.
Kept: toàn bộ 27 mục log chung trước xung đột, 3 mục từ phía main (Screen 3 Scrapbook, font Playfair Display, sửa dấu tiếng Việt), 1 mục từ nhánh feat/admin-tu-van (Screen 2 Admin Thảo), và các mục log hiện có của phiên làm việc; giữ nguyên định dạng markdown, tiêu đề và nội dung.
Changed: gộp nội dung xung đột bằng cách xếp các mục của main trước và mục của feat/admin-tu-van ngay sau; loại bỏ hoàn toàn các ký hiệu đánh dấu xung đột conflict markers; chuẩn hoá tệp sang Unicode NFC; chạy git add AI-LOG.md để đánh dấu giải quyết xung đột thành công.
Rejected: không xoá hoặc viết lại bất kỳ mục log nào, không sửa câu chữ trong nội dung log của các thành viên.
By hand: đã kiểm tra lại toàn bộ danh sách mục log trước và sau khi gộp, đối chiếu số lượng mục từ git stage 2 và stage 3, xác nhận 0 mất mát nội dung và chạy git status.

## 2026-11-11 — Fix Nu Html Checker validation issues across all 3 pages

Tool: Antigravity, Gemini 3.8 Flash
Asked for: sửa các lỗi Nu Html Checker (validator.w3.org/nu) trên cả 3 file index.html, admin-tu-van.html, lich-chup-cua-toi.html gồm thêm role="group" cho div có aria-label, xoá role="list" trên ul/ol, và xoá aria-disabled="true" thừa trên button disabled.
Kept: toàn bộ nội dung chữ, class, cấu trúc bố cục, CSS, thuộc tính disabled và aria-describedby trên các nút vô hiệu hoá.
Changed: thêm role="group" cho `<div class="user-profile">` có aria-label trên index.html và lich-chup-cua-toi.html; chuẩn hoá khối profile trên admin-tu-van.html thành div có role="group"; xoá bỏ thuộc tính role="list" trên 4 thẻ `<ul>` và 1 thẻ `<ol>` trong index.html; xoá thuộc tính aria-disabled="true" trên 3 nút `<button class="btn btn-stamp">` trong index.html.
Rejected: không đổi nội dung chữ hay CSS, không xoá disabled và aria-describedby của các nút chức năng.
By hand: none.

## 2026-11-11 — Final responsive pass and hand-in documents (all 3 pages)

Tool: Claude Code, Claude Opus 5.5
Asked for: check the repository against the PA#2 rubric, fix everything that costs marks on a separate branch, re-run the checks and rewrite PROTOTYPE.md and SELF_ASSESSMENT_REPORT.md to match.
Kept: the three pages' content, story data and scrapbook design; every fix below stays inside the existing files and the rules in CLAUDE.md.
Changed: `run_checks.py` FAIL ×9 "no fixed/sticky" (header `position: sticky` from style.css on all 3 pages) → header now scrolls with the page; FAIL "no sideways scroll at 360px" on index.html (scrollWidth 370: chat send button, two stickers) → `min-width: 0` on the chat input, stickers kept inside the card; removed `overflow-x: clip` from body and 3 wrappers because it hid content cut off at the right edge (lich-chup-cua-toi.html booking backing sheets at 374–376 px, index.html step cards at 768 px), then fixed those elements; a Playwright measurement at 360 px found links/buttons under 44 px (logo 37, "Menu" 36, "Xem chi tiết" 43, the footer link to Screen 2 15 px) → min-height 2.75rem and a "Nhân viên studio: mở cuộc trò chuyện này" button under the chat; contrast measurement found meta text, disabled buttons and two Screen 3 labels at 3.0–4.4:1 → darker tokens (≥ 4.5:1); body text raised to 16 px; removed all 10 `!important`; mapped 51 raw padding/margin/gap values onto the spacing scale; Playfair Display was referenced but its WOFF2 files were never committed → added the OFL font files from Fontsource; Screen 3 filter buttons were enabled but did nothing → disabled with a visible note; index.html chat input had only a hidden label → visible label; Screen 3 grid used fixed 576px/736px columns → `minmax(0, 36rem)`; service cards at 768 px were one 440 px column → two columns from 600 px; removed unused files (css/, img/, images/, assets/images/, 12 unused WebP and 3 duplicate paper textures). After the fixes: `run_checks.py` 66 PASS / 0 FAIL, W3C Nu checker 0 errors on all 3 pages (`checks/validator-*.txt`), 9 screenshots regenerated at 360/768/1280.
Rejected: the uncommitted check output and screenshots from an earlier run, discarded at the person's request before starting (regenerated after the fixes).
By hand: no code typed by hand. Asked for the rubric review, had the old uncommitted check output discarded first, asked for the work on a separate branch for a pull request, and commit the work myself. After the fixes I opened the pages in the browser and ran the rubric's two DevTools Console lines: the scroll check printed `false` and the overflow list printed `[]`. The W3C screenshots in `checks/validator-*.png` are the team's own runs from earlier the same day.

## 2026-11-11 — index.html sideways scroll at laptop widths

Tool: Claude Code, Claude Opus 5.5
Asked for: confirm whether index.html scrolls sideways at about 1440 px, as the person thought they saw in the browser.
Kept: the fixes from the previous entry; Screen 2 and Screen 3 were already clean at every width.
Changed: 1440 px itself was clean, but a sweep every few pixels from 320 to 2000 px (JavaScript on and off) found index.html 31 px too wide from 769 to 1200 px (the third service card's polaroid at `right: -42px` and its film strip at `right: -48px`) and 4 px too wide from 1024 to 1240 px (tilted step 04 card and its doodle). At 769–1279 px the polaroids now sit inside the page padding, the film strip is hidden, and the steps get inline padding. The same sweep, now also checking the left edge, found the card 1 polaroids and the star doodle cut off at the left edge (the star up to 1439 px, so also at 1280) and a tape 1 px past the edge on phones: moved inside or hidden below 1440 px. Screen 2's header was 9 px too wide below 360 px: the "Studio" tag is hidden there. After the fixes: no sideways scroll and nothing past either edge on all 3 pages from 320 to 2000 px; `run_checks.py` 66 PASS / 0 FAIL.
Rejected: none.
By hand: while testing in the browser I saw what looked like a sideways scroll on index.html with the window at about 1440 px and asked for it to be checked; that report started the width sweep that found the overflows above. I did not reproduce it afterwards, so it was most likely the narrower page width with DevTools open (769–1279 px range).

## 2026-11-11 — Re-take the nine screenshots and review them

Tool: Claude Code, Claude Opus 5.5
Asked for: re-run the screenshot capture and look through the screenshots for anything still wrong, before the person checks them by hand.
Kept: Screen 2 at all three widths and every page at 1280 px, unchanged.
Changed: reading the 360 and 768 px screenshots showed two layout slips: on Screen 3 the deposit note sat flush against the price box and the "Thanh toán cọc 30%" button (now 16 px above and below it under 1024 px), and on Screen 1 the "Chân dung / CV" card text was narrower than the other cards because it still kept 48 px free for the film strip hidden below 1280 px (padding removed there). `run_checks.py` 66 PASS / 0 FAIL, screenshots re-taken; width sweep 320–2000 px clean on all 3 pages.
Rejected: none.
By hand: after the re-take I opened the pages in DevTools' device toolbar and stepped the width from 360 to 1280 px with the arrow keys, watching for sideways scroll and cut-off content between the three marked widths; nothing more to fix.

## 2026-11-11 — W3C re-check by file upload after the final pass

Tool: Claude Code, Claude Opus 5.5
Asked for: save the team's new W3C Nu checker screenshots of the three pages into `checks/`.
Kept: the three screenshots as `checks/validator-<page>.png`.
Changed: the checker's outline (outline option on) showed Screen 3's `h2` as "Chụp ảnhtốt nghiệp": `Chụp ảnh<br>tốt nghiệp` has no space, so the heading's name, read by screen readers and shown in the Accessibility pane, ran the two words together. Added a space before `<br>`; re-validated: 0 errors, `run_checks.py` 0 FAIL.
Rejected: none.
By hand: re-ran the W3C Nu checker by file upload on the three pages after the fixes, with outline and image report on: 0 errors, 0 warnings on every page; took the screenshots.

## 2026-11-11 — Screen 2: long sample name and 44 px checkboxes

Tool: Claude Code, Claude Opus 5.5
Asked for: fix the two criterion-2 risks found when reviewing the self-assessment: no long item on the pages, and the two "Dịch vụ thêm" checkboxes under 44 px.
Kept: on `admin-tu-van.html` the conversation "Hồ Gia Bảo · Lớp 12A3" became "Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)" (sample name, avatar N, id `convo-ngoc`); `.choice input` is now 44 × 44 px (`var(--tap)`); one line on the long item in `PROTOTYPE.md` §4; the checkbox deduction removed from `SELF_ASSESSMENT_REPORT.md` (total kept at 91). After the change a Playwright measurement at 360 px shows no button, link or input on Screen 2 under 44 px; `run_checks.py` 66 PASS / 0 FAIL, Screen 2 screenshots regenerated; the W3C checker was not re-run.
Changed: none, the fix was kept as delivered.
Rejected: none.
By hand: no code; I saw the long name and the 44 px checkboxes on the page while taking the DevTools screenshots afterwards.

## 2026-11-11 — Put the team's DevTools screenshots in place

Tool: Claude Code, Claude Opus 5.5
Asked for: rename the nine full-size DevTools screenshots the team took and put them in `screenshots/`.
Kept: the nine files moved to `screenshots/<page>-360/768/1280.png`, matched to widths by image size (720 / 1536 / 2560 px at device pixel ratio 2); `run_checks.py` re-run (66 PASS / 0 FAIL) with the DevTools images restored afterwards, because the script overwrites `screenshots/`; criterion 2 evidence in `SELF_ASSESSMENT_REPORT.md` now names DevTools as the source and the "taken by a script" deduction is removed (score left at 24).
Changed: none.
Rejected: the script-made screenshots (Playwright) that were in `screenshots/` before, replaced by these DevTools captures because the rubric describes DevTools.
By hand: took the nine screenshots in Chrome DevTools (device toolbar, Capture full size screenshot) with JavaScript turned off the whole time.

## 2026-11-11 — Check script no longer overwrites screenshots

Tool: Claude Code, Claude Opus 5.5
Asked for: stop `checks/run_checks.py` from overwriting the team's DevTools screenshots, since the rubric asks for DevTools captures and not for a script.
Kept: `run_checks.py` takes screenshots only with `--screenshots` and says in `checks/results.md` whether it did; `CLAUDE.md` "Check" line updated to match. Default run: 66 PASS / 0 FAIL and `screenshots/` byte-for-byte unchanged; `--screenshots` tested on a scratch copy (9 files written). Commit `2fc3da2`.
Changed: none.
Rejected: the script re-taking `screenshots/` on every run, because it overwrote the DevTools captures; I decided it only does so with `--screenshots`.
By hand: none.

## 2026-11-11 — Accessibility evidence for criterion 3

Tool: Claude Code, Claude Opus 5.5
Asked for: step-by-step help taking DevTools Accessibility pane screenshots, then save them and finish the evidence without more manual screenshots.
Kept: three team screenshots saved as `checks/a11y-admin-tu-van-1.png`, `checks/a11y-admin-tu-van-2.png`, `checks/a11y-index-1.png`; full accessibility trees for all 3 pages written to `checks/a11y-<page>.txt` with Playwright `aria_snapshot()` (JS off, 1280 px), each showing banner/navigation/main/contentinfo, one h1 at level 1, named inputs and the disabled buttons; criterion 3 evidence in `SELF_ASSESSMENT_REPORT.md` updated (score left at 19).
Changed: the first instructions ("open the tree", "click the h1 row") were too vague to follow; rewritten with the exact row to expand or click and what the right-hand pane must show.
Rejected: taking the last three DevTools screenshots (Screen 1 chat input, Screen 3 h1 and the deposit button): replaced by the script-made trees in `checks/a11y-<page>.txt` to save time before the deadline.
By hand: took the three DevTools screenshots with JavaScript turned off.

## 2026-11-11 — W3C re-run on Screen 2 and commits

Tool: Claude Code, Claude Opus 5.5
Asked for: save the new W3C result for `admin-tu-van.html` and commit the day's work in several small commits.
Kept: the checker screenshot saved as `checks/validator-admin-tu-van.png`; a "superseded" line added to `checks/validator-admin-tu-van.txt` (that text result predates the Screen 2 change); `run_checks.py` 66 PASS / 0 FAIL before committing; the work split into separate commits for Screen 2 code, screenshots, check evidence and docs.
Changed: none.
Rejected: none.
By hand: re-ran the W3C Nu checker on `admin-tu-van.html` by file upload with outline and image report on: no errors or warnings, outline shows the new long name.

## 2026-11-11 — Re-score the self-assessment after the last fixes

Tool: Claude Code, Claude Opus 5.5
Asked for: re-estimate `SELF_ASSESSMENT_REPORT.md` after the day's fixes, and say whether the long sample name needs a change in the brief, `CLAUDE.md` or `PROTOTYPE.md`.
Kept: scores 19 / 25 / 20 / 8 / 8 / 9 / 4 = 93 (criterion 2 and 3 have no open flaw left; criterion 4 lowered to 8 after measuring 12–14 px secondary text on Screens 2 and 3; criterion 6 raised to 9 for the specific Rejected and By hand lines); zip name in the report changed to `_93`; one rule in `CLAUDE.md` to keep the long Screen 2 name; `brief.md` left unchanged because it records what was given to the assistant and §6b already asks for long names to wrap; `PROTOTYPE.md` §4 already names the long item.
Changed: none.
Rejected: none.
By hand: none.

## 2026-11-11 — Last Accessibility screenshots and Screen 3 title squeeze at 1024–1190 px

Tool: Claude Code, Claude Opus 5.5
Asked for: a step-by-step guide to take the three missing Accessibility pane screenshots, then check them; after the 1040 px screenshot showed the Screen 3 booking title broken into one letter per line, fix that.
Kept: three screenshots saved as `checks/a11y-index-2.png`, `checks/a11y-lich-chup-cua-toi-1.png`, `checks/a11y-lich-chup-cua-toi-2.png` and listed in criterion 3 of `SELF_ASSESSMENT_REPORT.md`; `flex-wrap: wrap` (with a comment) on `.booking-card__hero` in `assets/css/screen3.css`, so the 220 px photo cluster moves below the title when the card column is narrow. Measured: title 24 px wide (16 lines) at 1024 px before, 141 px (4 lines, whole words) after; full-page renders at 360, 768 and 1280 px identical before and after, so the DevTools screenshots and W3C results stay valid; width sweep 320–2000 px (step 8) shows no squeezed title and no sideways scroll; `run_checks.py` 66 PASS / 0 FAIL.
Changed: none.
Rejected: the first Screen 3 h1 screenshot, taken at 1040 px where it showed the squeezed title; re-taken at 1280 px after the fix.
By hand: took the three DevTools screenshots with JavaScript off; agreed to the Screen 3 CSS change (Screen 3 is Huy's page).

## 2026-11-14 — Replace CLAUDE.md for React + API phase

Tool: Antigravity, Gemini 3.8 Flash
Asked for: Thay CLAUDE.md cho giai đoạn React + API
Kept: copied CLAUDE.md from Downloads to repo root without modifying content.
Changed: none.
Rejected: none.
By hand: (person to fill in)

## 2026-11-14 — Scaffold project structure for MVP (React + API)

Tool: Antigravity, Gemini 3.8 Flash
Asked for: dựng khung dự án MVP: chuyển PA#2 vào pa2/, khởi tạo client React/Vite, server Express tối thiểu, cấu hình root scripts và lint/format
Kept: all files from PA#2 moved to pa2/ via git mv; React/Vite client and minimal Express server structure; root package.json with concurrently, eslint, prettier.
Changed: deleted default test script from server/package.json; added /api proxy to client/vite.config.js; updated .gitignore with !.env.example and dist/.
Rejected: none.
By hand: (person to fill in)

## 2026-11-14 — Add GitHub Actions CI workflow

Tool: Antigravity, Gemini 3.8 Flash
Asked for: thêm CI workflow vào .github/workflows/ci.yml, đối chiếu scripts với package.json, kiểm tra format và commit push
Kept: ci.yml copied from Downloads without modifying content.
Changed: none.
Rejected: none.
By hand: (person to fill in)

## 2026-11-16 — Design tokens, scrapbook section styles, basic components and styleguide for React client

Tool: Antigravity, Gemini 3.8 Flash (High)
Asked for: Dựng hệ thống thiết kế cho client React của GradStudio, kèm bảng màu mới có màu nhấn, 3 kiểu khu vực, các component cơ bản, trang /styleguide và tài liệu docs/DESIGN.md.
Kept: Phong cách scrapbook / film-journal từ PA#2 (giấy kem, polaroid, washi tape); thang khoảng cách 4/8/12/16/24/32/48/64/80; phông chữ Playfair Display tự host từ pa2/assets/fonts/.
Changed: Thêm màu nhấn terracotta (#A6461F) cho nút chính, badge highlight và số tiền thay thế màu nâu thương hiệu (#8B5A2B) vốn cùng họ màu với chữ; hợp nhất các biến CSS phân mảnh từ style.css và screen3.css thành một bộ design tokens duy nhất trong client/src/styles/tokens.css; bổ sung 3 kiểu khu vực (.section--paper, .section--kraft có mép xé CSS clip-path, .section--dark); tạo các component Button (hỗ trợ note khi disabled), Field (nối aria-describedby), StatusBadge (8 mã trạng thái, chỉ dùng màu trạng thái, kèm icon), Card và Badge ("highlight"); tạo trang /styleguide; viết scripts/check-contrast.js kiểm tra 19 cặp màu WCAG và scripts/check-scroll.js kiểm tra không cuộn ngang ở 360/768/1280px; định dạng lại codebase với prettier để thoả mãn npm run format:check.
Rejected: Không dùng màu nhấn cho trạng thái; không dùng ảnh có mặt người thật.
By hand: (person to fill in)

## PA#3

### 2026-11-30 — Prompt S0 — none — Audit repository against PA#3 requirements

Tool: Antigravity, Gemini 3.8 Flash
Asked for: Audit this repository against the PA#3 requirements without making any changes (read-only checklist); full text in brief.md Prompt S0.
Commits: none
Checks run: git status; git branch -a: on branch pa3/contract-sang; git log dev..feat/design-tokens: 6 commits not merged into dev; client/package.json: react 19.3.1, react-router-dom 7.18.5 present; client/vite.config.js: /api proxy target port 3000, preview.proxy missing; git check-ignore -v client/dist: client/.gitignore:11:dist; Test-Path mock, mock/server.mjs, mock/data, docs/api: all False; CLAUDE.md: 11 conflicting rules identified; Test-Path FRONTEND.md, brief.md, AI-LOG.md, SELF_ASSESSMENT_REPORT.md: FRONTEND.md and SELF_ASSESSMENT_REPORT.md missing, brief.md still for PA#2, AI-LOG.md missing ## PA#3 heading.
Kept: Delivered full 8-item audit checklist with file/line evidence and prioritised preparation steps as requested.
Changed: none
Rejected: none
By hand: Read the 8-item audit checklist and used it to prioritize the PA#3 setup tasks.

### 2026-11-30 — Prompt S1 — none — Update CLAUDE.md rules for PA#3

Tool: Antigravity, Gemini 3.8 Flash
Asked for: Rewrite the project rules file CLAUDE.md for PA#3, reset brief.md with Prompts S0/S1, update AI-LOG.md with ## PA#3 heading, and commit; full text in brief.md Prompt S1.
Commits: (committed in "docs: update CLAUDE.md rules for PA#3 (React + contract + mock)")
Checks run: git diff --stat 6f78d9a; git diff 6f78d9a -- docs/api mock: empty; npm run format:check: PASS.
Kept: Updated CLAUDE.md preserving example story, status names, design/a11y rules, spacing scale, git workflow, and adding NEVER list, How done is checked, PA#3 deliverables, and verbatim AI-LOG and brief protocol; brief.md reset with S0 and S1; AI-LOG.md updated with ## PA#3 heading.
Changed: none
Rejected: none
By hand: Read the updated CLAUDE.md against Prompt 2 and the vite CLI, which caught the three issues fixed in Prompt S2.

### 2026-11-30 — Prompt S2 — none — Fix error shape, contract file list and preview command in CLAUDE.md

Tool: Antigravity, Gemini 3.8 Flash
Asked for: Fix error shape (fields not details), numbered contract files list (01-auth.md to 10-admin.md), and preview command in CLAUDE.md; full text in brief.md Prompt S2.
Commits: bfed233
Checks run: git diff --stat 0dc672f; git diff 0dc672f -- docs/api mock: empty; npx prettier --check CLAUDE.md brief.md AI-LOG.md: PASS.
Kept: Updated CLAUDE.md error shape, numbered contract files list, preview command, and confirmed entry template layout; logged Prompt S2 in brief.md and AI-LOG.md.
Changed: Prompt S1 wrote three mistakes into CLAUDE.md. (1) The error shape used "details", which conflicts with the team contract's per-field "fields" (needed for 400 field messages on forms). (2) Contract files were listed as auth.md / bookings.md instead of the numbered 01-auth.md … 10-admin.md that the grader's alphabetical example order needs. (3) The preview command "npx vite preview --prefix client" is invalid (vite has no --prefix). Caught by Sang reading the new CLAUDE.md against Prompt 2 and the vite CLI; fixed in commit bfed233.
Rejected: none
By hand: Caught the three mistakes in CLAUDE.md myself (details vs fields, numbered contract files, invalid vite --prefix flag) and verified commit bfed233.

### 2026-12-01 — Prompt S3 — G1, G2, G11 — Write docs/api/README.md contract entry point

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: Write docs/api/README.md as the PA#3 API contract entry point with base path, auth, error shape, status codes, mock modes, example conventions, file list, endpoint table (01-auth, 02-catalog, 10-admin + TODO placeholders), and empty Changes section; full text in brief.md Prompt S3.
Commits: (committed in "docs(api): add contract README with auth, error shape and endpoint table")
Checks run: git diff --stat bbddca2 (AI-LOG.md, brief.md, plus untracked docs/api/README.md); git diff bbddca2 -- mock (empty); npx prettier --check docs/api/README.md brief.md AI-LOG.md (PASS).
Kept: Created docs/api/README.md covering all 9 required sections, logged Prompt S3 in brief.md and AI-LOG.md.
Changed: none (formatted docs/api/README.md and brief.md with Prettier before committing so format:check passes; emptied the initial "(none yet)" placeholder under ## Changes to match "empty for now").
Rejected: none
By hand: Reviewed docs/api/README.md (auth, error shape, mock modes, and endpoint table) before committing.

### 2026-12-01 — Prompt S4 — G2 — Write docs/api/01-auth.md auth contract

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: Write docs/api/01-auth.md with the 5 demo accounts and POST /api/auth/login, GET /api/auth/me, and POST /api/auth/logout endpoints (fields, limits, errors, http examples including 400 and 401 for login); full text in brief.md Prompt S4.
Commits: (committed in "docs(api): add auth contract")
Checks run: git diff --stat 90655c9 (brief.md and untracked docs/api/01-auth.md); git diff 90655c9 -- mock (empty); npx prettier --check docs/api/01-auth.md brief.md AI-LOG.md (PASS).
Kept: Created docs/api/01-auth.md following docs/api/README.md (README table already listed 01-auth.md so README was left unchanged); documented all 5 demo accounts, all 3 auth endpoints, 400/401 login examples, protected examples with {{token:linh}}, and empty ## Changes section.
Changed: none (formatted docs/api/01-auth.md and brief.md with Prettier before committing).
Rejected: none
By hand: Checked the 5 demo accounts and 3 auth endpoints in docs/api/01-auth.md against README.md before committing.

### 2026-12-01 — Prompt S5 — G1, G11 — Write docs/api/02-catalog.md and docs/api/10-admin.md

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: Write docs/api/02-catalog.md (services, packages, package detail, extras, samples, reviews) and docs/api/10-admin.md (admin accounts and settings), fill README rows if needed, and commit each file separately; full text in brief.md Prompt S5.
Commits: f0fa689, (committed with "docs(api): add admin accounts and settings contract")
Checks run: git diff --stat 13d64d3 (docs/api/02-catalog.md committed in f0fa689; brief.md, AI-LOG.md, and docs/api/10-admin.md); git diff 13d64d3 -- mock (empty); npx prettier --check docs/api/02-catalog.md docs/api/10-admin.md brief.md (PASS).
Kept: Created docs/api/02-catalog.md and docs/api/10-admin.md following docs/api/README.md (all catalog and admin/settings rows were already present in README.md so README was left unchanged); included Gói Tốt nghiệp Premium (120m, 30 photos, 1800000, isPopular true), initials-only reviews, illustration-only sample paths, 400/404/403/409 examples, and empty ## Changes sections.
Changed: none (formatted docs/api/02-catalog.md, docs/api/10-admin.md, and brief.md with Prettier).
Rejected: none
By hand: Skimmed 02-catalog.md and 10-admin.md to verify package prices, illustration-only sample paths, and opening hours before committing.

### 2026-12-01 — Prompt H1 — G3–G6, G10 — Complete API contracts 03-chat, 04-schedule, 05-bookings and README table

Tool: Antigravity, Gemini 4 Neon (XHigh)
Asked for: Read the newly merged contract conventions from PR #6 (`CLAUDE.md`, `README.md`, `01-auth.md`, `02-catalog.md`, `10-admin.md`), finalize `docs/api/03-chat.md`, `docs/api/04-schedule.md`, and `docs/api/05-bookings.md`, fill in Hiếu's endpoints in `docs/api/README.md`, run checks, and report open questions without committing yet; full text in `brief.md` Prompt H1 (original in Vietnamese).
Commits: 740a8b9, bb4e068, (committed with "docs(api): add bookings contract and update README")
Checks run: Parsed all 34 `http` request/answer pairs with the `contract-check.mjs` loose-JSON parser (`03-chat.md`: 15/15, `04-schedule.md`: 6/6, `05-bookings.md`: 13/13) — 34/34 valid; verified `docs/api/README.md` endpoint coverage for Hiếu's files (14/14 matched, 0 missing, 0 extra); verified error shape (`fields` on `400` only, no stale `details`/`UNAUTHORIZED`/old IDs) — PASS; `npx prettier --check docs/api/README.md docs/api/03-chat.md docs/api/04-schedule.md docs/api/05-bookings.md brief.md AI-LOG.md` — PASS (`All matched files use Prettier code style!`); `git diff 39c65e5 -- mock` — empty.
Kept: `docs/api/03-chat.md` (6 endpoints, 15 example pairs), `docs/api/04-schedule.md` (2 endpoints, 6 example pairs), `docs/api/05-bookings.md` (6 endpoints, 13 example pairs), and 14 endpoint rows in `docs/api/README.md` (leaving Sang's rows and Huy's 4 TODO rows untouched).
Changed: Comparing the earlier draft against the newly merged `docs/api/README.md`, `01-auth.md`, `02-catalog.md`, and `10-admin.md` caught 6 mismatches that were fixed: (1) changed `401` code from `UNAUTHORIZED` to `UNAUTHENTICATED` and `409` codes to `PROPOSAL_NOT_ACCEPTED` and `SLOT_CONFLICT` per `README.md`; (2) changed staff IDs from `st-mai`/`st-tuan` to `u-mai`/`u-tuan` and admin display name to `Thảo` per `01-auth.md`; (3) aligned catalog IDs to `pkg-tot-nghiep-premium`, `pkg-chan-dung-cv`, `pkg-ky-yeu-lop-tron-goi`, `ext-makeup`, `ext-costume`, and `editedPhotos` per `02-catalog.md`; (4) wrapped responses under resource-named keys (`conversations`, `conversation`, `bookings`, `booking`) and used `{id}` path parameters to match `02-catalog.md`/`10-admin.md`; (5) assigned seeded `GS-1023` to customer `u-linh` and staff `u-tuan` so opening `/bookings/GS-1023` directly on a fresh mock succeeds for `linh`, `tuan`, and `thao`; (6) aligned Saturday opening hours in `GET /api/schedule` to `08:00`–`18:00` per `10-admin.md`. Also formatted the 6 files with Prettier and translated Hiếu's `brief.md` and `AI-LOG.md` entries to English per `CLAUDE.md`.
Rejected: Editing Sang's endpoint rows or Huy's 4 TODO rows in `docs/api/README.md`; writing mock or React code before the API contracts are committed.
By hand: Read through the assistant's notes and skimmed the generated contract documents (`03-chat.md`, `04-schedule.md`, `05-bookings.md`, and `README.md`) before approving the commits and opening the PR into `dev`.

### 2026-12-01 — Prompt U1 — G7–G9 — Write API contracts 06-payments, 07-reminders, 08-jobs, 09-photos and align with dev

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: Write Huy's four API contract files (`06-payments.md`, `07-reminders.md`, `08-jobs.md`, `09-photos.md`), align them with `docs/api/README.md` and `origin/dev`, resolve the `AI-LOG.md` merge conflict, and fill Huy's 13 endpoint rows in `docs/api/README.md`; full text in `brief.md` Prompt U1.
Commits: 8573992, b081e56, e65316c, (merge commit with `origin/dev`)
Checks run: Verified every `http`/`sh` request/answer block pairs cleanly and parses with `contract-check.mjs` loose-JSON rules across `06-payments.md`–`09-photos.md`; verified `docs/api/README.md` covers all 13 endpoints for `06`–`09` with no `TODO Huy:` rows left; `grep -rn "UNAUTHORIZED" docs/api/`: empty; `git diff origin/dev -- mock client`: empty.
Kept: Created `docs/api/06-payments.md` (4 endpoints), `docs/api/07-reminders.md` (2 endpoints), `docs/api/08-jobs.md` (3 endpoints), and `docs/api/09-photos.md` (4 endpoints), replaced the 4 `TODO Huy:` rows in `docs/api/README.md`, resolved `AI-LOG.md` conflict keeping all `origin/dev` entries above, and logged Prompt U1 in `brief.md`.
Changed: Initial drafts used `GS-1022`/`GS-1023`, `401 UNAUTHORIZED`, and Vietnamese booking status strings; after inspecting `origin/dev`'s `README.md`, `05-bookings.md`, and `StatusBadge.jsx`, updated `06`–`09` to use `401 UNAUTHENTICATED`, enum status codes (`PENDING_DEPOSIT`/`BOOKED`/`COMPLETED`, `UNPAID`/`DEPOSIT_PAID`/`FULLY_PAID`, `PENDING`/`IN_PROGRESS`/`DONE`), `{id}`/`{bookingId}` path parameters, and the exact seeded/created booking states from `05-bookings.md` (`GS-1024` starting in `PENDING_DEPOSIT` for G7–G8, `GS-1023` pre-seeded `BOOKED` + `FULLY_PAID` + `finalFileUrl` for `Nhận ảnh` in G9; avoided `GS-1022` because `05-bookings.md` cancels it under `u-ngoc`).
Rejected: Writing mock or React code before merging and aligning the API contracts.
By hand: Reviewed the aligned contracts (06–09) and README.md rows against origin/dev before opening the PR.

### 2026-12-01 — Prompt U2 — none — Revert brief.md back to origin/dev state

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: revert `brief.md` back one commit (before `Prompt U1` was appended in `4957b69`).
Commits: (committed right after this entry)
Checks run: `git diff origin/dev -- brief.md`: empty; `git diff origin/dev -- mock client`: empty.
Kept: restored `brief.md` to `origin/dev` (`c66604b`) via `git checkout origin/dev -- brief.md` without rewriting pushed history.
Changed: none.
Rejected: the `Prompt U1` addition to `brief.md` from commit `4957b69`, removed at Huy's request.
By hand: Decided to revert brief.md to origin/dev to record Prompt U1 cleanly; verified git diff.

### 2026-12-01 — Prompt U3 — G7–G9 — Record Prompt U1 cleanly in brief.md

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: record a clean `Prompt U1` entry in `brief.md` for Huy's API contract work matching the `Prompt H1` style.
Commits: (committed right after this entry)
Checks run: `git diff -- docs/api mock client`: empty; verified `brief.md` preserves all earlier prompts (`S0`–`H1`) and appends `## Prompt U1` cleanly.
Kept: added `## Prompt U1 — 2026-12-01 21:20` to `brief.md` combining Huy's original Vietnamese request and the `README.md`/`origin/dev` alignment context without minor git follow-ups.
Changed: none.
Rejected: none.
By hand: Reviewed the cleaned-up Prompt U1 entry in brief.md before committing.

### 2026-12-01 — Prompt U4 — none — Escape literal `<h1>` in brief.md for Markdown preview

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: fix the giant heading font in VS Code Markdown Preview of `brief.md` caused by the unescaped `<h1>` tag in Prompt S1.
Commits: (committed right after this entry)
Checks run: `git diff HEAD -- brief.md`: single inline-code wrap of `<h1>` on line 26; `git diff -- docs/api mock client`: empty.
Kept: wrapped literal `<h1>` in backticks (`` `<h1>` ``) on line 26 of `brief.md` so Markdown Preview no longer treats it as an unclosed HTML `<h1>` element, without altering any wording.
Changed: none.
Rejected: none.
By hand: Spotted the broken heading size in VS Code Markdown Preview and confirmed the fix after wrapping `<h1>` in backticks.

### 2026-12-01 — Prompt U5 — G7–G9 — Format contracts 06, 08, 09 with Prettier for CI

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: fix the `npm run format:check` CI failure on `docs/api/06-payments.md`, `docs/api/08-jobs.md`, and `docs/api/09-photos.md`.
Commits: (committed right after this entry)
Checks run: `npm run format:check`: PASS (`All matched files use Prettier code style!`); `git diff -- mock client`: empty.
Kept: formatted `docs/api/06-payments.md`, `docs/api/08-jobs.md`, and `docs/api/09-photos.md` with Prettier (`npm run format`).
Changed: `npm run format:check` failed in CI on the three contract files due to Markdown table column padding; ran `npm ci` + `npm run format` to match `.prettierrc` (`printWidth: 100`, `singleQuote: true`).
Rejected: none.
By hand: Checked the GitHub Actions CI failure log and verified CI passed after pushing the formatted files.

### 2026-12-01 — Prompt H2 — G3–G6, G10 — Create mock data for conversations, schedule, clash checks, and seeded bookings

Tool: Antigravity, Gemini 4 Neon (XHigh)
Asked for: Check merged progress on `dev` after PR #10 and create Hiếu's assigned mock data files (`mock/data/conversations.json`, `mock/data/schedule.json`, `mock/data/bookings.json`) aligned with `docs/api/03-chat.md`, `04-schedule.md`, `05-bookings.md`, and `06`–`09` without committing yet; full text in `brief.md` Prompt H2 (original in Vietnamese).
Commits: acb4278, (committed with "feat(mock): add seeded bookings data and update PA#3 logs")
Checks run: Validated `mock/data/conversations.json`, `mock/data/schedule.json`, and `mock/data/bookings.json` against `docs/api/03-chat.md`, `04-schedule.md`, `05-bookings.md`, and `06`–`09` schemas/foreign keys — PASS (`4 conversations, 1 schedule w/ 2 presets, 2 seeded bookings`); `npx prettier --check mock/data/conversations.json mock/data/schedule.json mock/data/bookings.json brief.md AI-LOG.md` — PASS (`All matched files use Prettier code style!`); `git diff 06fd706 -- docs/api` — empty.
Kept: Created `mock/data/conversations.json` (`conv-linh-01`, `conv-ngoc-01`, `conv-linh-prev`, `conv-ngoc-prev`), `mock/data/schedule.json` (`openingHoursByWeekday`, `staff`, `rooms`, `busyBlocks` with `blk-mai-morning`, and `clashCheckPresets`), and `mock/data/bookings.json` (`GS-1023` owned by `u-linh` assigned to `u-tuan`, `GS-1022` owned by `u-ngoc` with the long class-representative name). Kept `GS-1024` out of initial seed so `POST /api/bookings` creates it cleanly during `05-bookings.md`.
Changed: none.
Rejected: Starting React UI screens or writing `mock/server.mjs` (assigned to Huy) before the mock server and Sang's app shell are ready.
By hand: Read through the assistant's summary notes and skimmed the seeded mock data files (`conversations.json`, `schedule.json`, `bookings.json`) before approving the commits and opening the PR into `dev`.

### 2026-12-02 — Prompt U2 — G1–G11 — Build mock/server.mjs and mock/data for payments, reminders, jobs, photos

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: build `mock/server.mjs` (4 `MOCK_MODE`s, token auth, request logging, Node built-ins only) and `mock/data/` for payments, reminders, jobs, and photos; full text in `brief.md` Prompt U2.
Commits: (committed right after this entry)
Checks run: `node docs/contract-check.mjs --base http://localhost:3099 --repo /tmp/cc-test` (using temporary `FRONTEND.md` demo accounts table because `FRONTEND.md` is not on `dev` yet): **88/88 examples PASS, 0 FAIL, README coverage 40/40**; `MOCK_MODE=error` (`login: 200`, `services: 500 SERVER_ERROR`); `MOCK_MODE=empty` (`GS-1023` gallery `photos: 0`, `jobs: 0`, single package `pkg-tot-nghiep-premium` still returns); `MOCK_MODE=slow` (`2012 ms`); `git diff origin/dev -- docs/api client`: empty.
Kept: Created `mock/server.mjs` covering all 40 endpoints across `01-auth.md`–`10-admin.md` (with optional loading for `accounts.json`/`catalog.json`/`settings.json` and built-in defaults), plus `mock/data/payments.json`, `reminders.json`, `jobs.json`, and `photos.json`.
Changed: Initial `contract-check.mjs` run caught 3 extra-field mismatches (`85/88 PASS`, `3 FAIL`): (1) `POST /api/bookings` included `notes` on the returned `booking` object (`05-bookings.md:312`); (2) `GET /api/payments` included `returnPath` (`06-payments.md:32`); (3) `GET /api/payments/{id}` included `gatewayUrl` (`06-payments.md:201`). Projected those three responses in `mock/server.mjs` to match the contract examples without modifying `docs/api/`, reaching `88/88 PASS`.
Rejected: Modifying Hiếu's seeded files (`bookings.json`, `conversations.json`, `schedule.json`) or editing `docs/api/` to fit mock output.
By hand: Reviewed the contract-check.mjs results (88/88 PASS) and mock mode outputs before committing and opening the PR.

### 2026-12-02 — Prompt U3 — G7–G9 — Build React UI for G7–G9, auth/proxy shell, and FRONTEND.md

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: build Huy's React screens for steps G7–G9 (`MyBookingsPage`, `TestPaymentPage`, `StaffJobsPage`, `BookingGalleryPage`), shared auth/routing/proxy setup, and `FRONTEND.md`; full text in `brief.md` Prompt U3.
Commits: (committed right after this entry)
Checks run: `npm run lint --prefix client`: 0 errors (5 `oxlint` warnings on existing hook/effect patterns); `npm run format:check`: PASS; `npm run build --prefix client`: PASS (`218ms`); `grep -rn "localhost" client/src`: empty; Playwright E2E against `npx vite preview` + `node mock/server.mjs` (`normal`, `slow`, `error` + Retry, `empty`) across `360`/`768`/`1280` px: PASS (0 horizontal scroll, 1 `<h1>` per screen, all tap targets `>= 44` px at `360` px, full G7 deposit fail/succeed, reminder mark-read, G8 `.pdf` client rejection + valid `.png` upload, G9 gallery selection + 70% payment + `Nhận ảnh` → `COMPLETED`); `node docs/contract-check.mjs --base http://localhost:3097`: 88/88 PASS, 0 FAIL; `git diff origin/dev -- docs/api mock`: empty.
Kept: Updated `client/vite.config.js` (`server.proxy` & `preview.proxy` → `http://localhost:3001`), `client/index.html` (`lang="vi"`), copied illustration WebPs to `client/public/assets/img/`, added `client/src/lib/api.js`, `AuthContext.jsx`, `AppShell`, `ProtectedRoute`, `StatePanel`, `LoginPage`, `MyBookingsPage` (G7), `TestPaymentPage` (G7/G9), `StaffJobsPage` (G8), `BookingGalleryPage` (G9), `NotFoundPage`, and `FRONTEND.md`.
Changed: Replaced `<Link><Button>` in `client/src/App.jsx` with `<Link className="btn btn--secondary">` before building to avoid invalid nested interactive `<button>` inside `<a>` HTML; moved `roleHomePath`/`isSafeInternalPath` out of `AuthContext.jsx` into `client/src/lib/api.js`.
Rejected: Hardcoding demo passwords or booking data inside React components; touching `docs/api/` or `mock/`.
By hand: Opened the G7–G9 screens in the browser to inspect the layout and flows before approving the commit.

### 2026-12-02 — Prompt S6 — none — Check current PA#3 progress

Tool: Claude Code (Claude Opus 5.5)
Asked for: A progress report of the project against the PA#3 deliverables; full text in brief.md Prompt S6
Commits: this log commit on chore/progress-log-s6 (no code changes)
Checks run: git status: clean at start (HEAD e13041e on dev); ls mock: "No such file or directory"; git ls-files client/dist: 0 files (dist/ in .gitignore); ls FRONTEND.md SELF_ASSESSMENT_REPORT.md: both missing; grep TODO docs/api/README.md: 4 rows (06–09, Huy); client/vite.config.js: only server.proxy to localhost:3000, no preview.proxy; grep cancel docs/DECISIONS.md: no match; git diff -- docs/api mock: empty; Follow-up: git fetch --all --prune: origin/dev moved e13041e..47351be, new branches feat/pa3-huy-contract, feat/pa3-huy-mock, pa3/mock-data-hieu, origin/pa3/contract-hieu deleted; git rev-list --left-right --count per branch vs origin/dev: only feat/pa3-huy-mock is ahead (2 commits, 0 behind); git merge-tree origin/dev origin/feat/pa3-huy-mock: no conflicts; mock from feat/pa3-huy-mock run on PORT=3999 in scratchpad: GET /api/packages 200, login linh@gradstudio.test 200 token-u-linh, GET /api/bookings with token 200, GET /api/bookings without token 401 UNAUTHENTICATED, unknown path 404 NOT_FOUND
Kept: progress report, branch status report and remaining-work list given in chat; push of chore/progress-log-s6 declined by Sang ("Chưa cần")
Changed: first report (local dev at e13041e) said contracts 06-09 and mock/ were missing; git fetch --all showed origin/dev at 47351be already had them (PR #8-#11), so the report was corrected in chat. Log edits were stashed, local dev fast-forwarded to 47351be, and re-applied on chore/progress-log-s6 to avoid a brief.md/AI-LOG.md conflict
Rejected: none
By hand: Reviewed the progress and branch status reports; decided not to push chore/progress-log-s6 yet.

### 2026-12-02 — Prompt U3 (Follow-up) — G7 — Port PA#2 scrapbook design into MyBookingsPage

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: restyle `MyBookingsPage` to match Huy's PA#2 Screen 3 scrapbook aesthetic (`pa2/lich-chup-cua-toi.html` & `screen3.css`) while keeping 100% dynamic API data and G7 functionality.
Commits: (committed right after this entry)
Checks run: `npm run format:check`: PASS; `npm run lint --prefix client`: 0 errors (6 warnings); `npm run build --prefix client`: PASS (`191ms`); Playwright E2E on `client/dist` (`GS-1024` + `GS-1023`, G7 deposit fail/succeed, widths `360`, `768`, `1024`, `1280` px): PASS (0 horizontal scroll, 1 `<h1>` per width, 0 page errors); `git diff origin/dev -- docs/api mock`: empty.
Kept: Ported 2-column scrapbook spread (week calendar card with washi tape + dynamic Mon–Sun highlight + vertical segment timeline on the left; layered kraft/lined backing sheets, `GRAD 2026` postage stamp, paperclip, dashed arrow, status tape, overlapping polaroids, kraft info scrap, and enclosed pricing box on the right) into `client/src/pages/MyBookingsPage.jsx` and `MyBookingsPage.css` using `--space-*` and `--color-*` tokens from `tokens.css`.
Changed: First Playwright check at `768px` caught `10px` horizontal overflow (`scrollW: 778 > clientW: 768`) caused by `-2deg` / `1.5deg` rotated `.card-backing-kraft` and `.card-backing-lined` negative right insets; adjusted right-column padding (`var(--space-8)`) and reduced backing sheet rotation (`-1deg` / `0.8deg`) and right inset so `scrollWidth <= clientWidth` across `360`, `768`, `1024`, and `1280` px without hiding overflow.
Rejected: Hardcoding PA#2 static booking/timeline text or fixed `576px`/`736px` container widths from `screen3.css`.
By hand: Compared /lich-chup-cua-toi in the browser against PA#2 Screen 3 to verify the scrapbook layout and dynamic data.

### 2026-12-02 — Prompt U3 (Follow-up 2) — G7 — Restyle AppShell header to match PA#2

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: restyle the shared `AppShell` header so it matches the PA#2 header (`pa2/assets/css/style.css` — warm cream `rgb(246, 238, 222)`, serif `Playfair Display` logo, centered underlined nav links, circular brown user avatar + short name, and `<details>` mobile menu).
Commits: (committed right after this entry)
Checks run: `npm run format:check`: PASS; `npm run lint --prefix client`: 0 errors (6 warnings); `npm run build --prefix client`: PASS (`191ms`); Playwright check on `client/dist` (`/login` signed-out & `/lich-chup-cua-toi` signed-in as `linh@gradstudio.test` at `360`, `768`, `1280` px): PASS (`scrollWidth === clientWidth`, 0 small tap targets `< 44px`, header background `rgb(246, 238, 222)`, 1 `<h1>`, 0 console/page errors).
Kept: Restyled `client/src/components/AppShell.jsx` and `client/src/components/AppShell.css` using `--space-*` / `--color-*` tokens (`rgb(246, 238, 222)` `.site-header`, `.logo`, `.main-nav` with `.nav-link.active::after`, `.user-profile` + `.avatar-circle` + `.user-name`, `.mobile-menu-details` dropdown).
Changed: First Playwright run at `360px` on `/login` showed `.header-login-btn` wrapping (`58px` height) beside `.mobile-menu-summary` (`69.2px` height); hid `.header-login-btn` below `768px` (since `Đăng nhập` is already inside `.mobile-dropdown-nav`) and added `white-space: nowrap; flex-shrink: 0` on `.mobile-menu-summary`, `.header-login-btn`, and `.header-logout-btn`, bringing `Menu` cleanly to `44px` tall.
Rejected: Removing the `Đăng xuất` button or keeping the unstyled generic shell bar.
By hand: Checked the restyled header in the browser at desktop and mobile widths against PA#2.

### 2026-12-02 — Prompt U3 (Follow-up 3) — G8/G9 — Restore shared filter-tab and status styles in `base.css`

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: fix unstyled stuck-together filter buttons (`Tất cảChờ thực hiệnĐang thực hiệnĐã xong`) reported on `/nhan-vien` (G8) screenshot.
Commits: (committed right after this entry)
Checks run: `npm run format:check`: PASS; `npm run lint --prefix client`: 0 errors (6 warnings); `npm run build --prefix client`: PASS (`176ms`); Playwright check on `client/dist` (`/nhan-vien` with `mai@gradstudio.test` empty & `tuan@gradstudio.test` jobs, and `/bookings/GS-1023/gallery` with `linh@gradstudio.test` at `360`, `768`, `1280` px): PASS (`.filter-tabs` `8px` gap, `.filter-tab` `44px` tall with surface/accent border, `scrollWidth === clientWidth`, `smallTaps: []`, 1 `<h1>`, 0 console/page errors); `git diff origin/dev -- docs/api mock`: empty.
Kept: Moved shared UI utility classes (`.page-intro__*`, `.filter-tabs`, `.filter-tab*`, `.booking-card__code`, `.booking-card__badges`, `.meta-item__*`, `.status-chip*`) into `client/src/styles/base.css` and removed duplicate rules from `MyBookingsPage.css`.
Changed: Porting `MyBookingsPage.css` to the scrapbook layout earlier had dropped `.filter-tabs`/`.filter-tab` and `.page-intro__*` rules that `StaffJobsPage`, `BookingGalleryPage`, and `TestPaymentPage` still relied on; Playwright check on `/bookings/GS-1023/gallery` also caught `← Quay lại` `<Link>` at `25.6px` height (`< 44px`), fixed by adding `className="btn btn--ghost"` in `BookingGalleryPage.jsx`.
Rejected: Duplicating `.filter-tab` and `.status-chip` definitions inside every page CSS file.
By hand: Spotted the unstyled filter buttons on /nhan-vien in the browser, shared a screenshot with the assistant, and verified the fix.

### 2026-12-02 — Prompt S7 — G1–G11 — Split accounts, catalog, and settings out of mock/server.mjs

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: Audit `mock/server.mjs` for hard-coded data, extract `accounts`, `catalog`, and `settings` into `mock/data/accounts.json`, `mock/data/catalog.json`, and `mock/data/settings.json` without changing response shapes, exercise all 4 mock modes, run `D:\Web\ia5-starter\tools\contract-check.mjs`, and verify lint/format on branch `fix/mock-data-split`; full text in `brief.md` Prompt S7.
Commits: 35e675d, (committed with "docs: log Prompt S7 in brief.md and AI-LOG.md")
Checks run: `node exercise-modes.mjs` (14 endpoints across `normal`, `slow`, `error`, `empty` on `http://localhost:3001`): `normal` 200 in 154–226 ms, `slow` 200 in 2004–2024 ms, `error` `POST /api/auth/login` 200 and all 12 other calls 500 `SERVER_ERROR`, `empty` 200 with all lists `[]` and single objects preserved; `node D:\Web\ia5-starter\tools\contract-check.mjs --base http://localhost:3001 --repo d:\Web\GradStudio`: 14/88 PASS, 74 FAIL (all 74 due to missing `FRONTEND.md` Demo accounts table), README coverage 40/40; `contract-check.mjs` against scratch mirror of `docs/api` + temporary `FRONTEND.md`: **88/88 PASS, 0 FAIL, README coverage 40/40**; `npm run lint` (`oxlint` 0 errors/0 warnings on 10 client files, `eslint server` 0 errors) and `npx eslint mock/server.mjs`: PASS; `npx prettier --check mock/server.mjs mock/data/accounts.json mock/data/catalog.json mock/data/settings.json brief.md AI-LOG.md`: PASS (note: `npm run format:check` fails on 42 untouched files due to CRLF line endings on Windows checkout); `git diff 693912e -- docs/api`: empty.
Kept: Created `mock/data/accounts.json`, `mock/data/catalog.json`, and `mock/data/settings.json`; updated `mock/server.mjs` to load them via `readJsonOptional` with empty fallbacks matching existing data files; created and checked out `fix/mock-data-split` from `dev` (`693912e`).
Changed: none (formatted `mock/server.mjs`, `brief.md`, and `AI-LOG.md` with Prettier after `npm run format:check` flagged CRLF/formatting on touched files; did not modify untouched files or `docs/api/`).
Rejected: Copying or modifying `D:\Web\ia5-starter\tools\contract-check.mjs` or creating `FRONTEND.md` inside the repository.
By hand: read the server.mjs diff myself — only the DEFAULT_ACCOUNTS / DEFAULT_CATALOG / DEFAULT_SETTINGS blocks were removed and replaced by 3 readJsonOptional loads; no endpoint logic changed. Checked diff --stat against 693912e (6 files, docs/api untouched).

### 2026-12-02 — Prompt S8 — G1–G11 — Fix PA#3 Vite proxy, gitignore, CI, decisions, LF line endings, and minimal FRONTEND.md

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: Update `client/vite.config.js` proxy to port `3001` (dev + preview), unignore `dist/` in gitignore, delete `server/` and update scripts/`eslint`/CI to use `mock/`, record `CANCELLED` in `docs/DECISIONS.md`, enforce LF line endings with `.gitattributes`/`.prettierrc`, add minimal `FRONTEND.md` for `contract-check.mjs`, and verify `contract-check`, `dev`, `lint`, and `format:check` on `chore/pa3-config`; full text in `brief.md` Prompt S8.
Commits: d0a176c, 24fe809, fe892d0, 716fcc8, 4e970ed, c5de4e2, d1b07f6, 0dc00e0, (follow-up logs committed right after)
Checks run: `git check-ignore -v client/dist` (empty — not ignored) & `git check-ignore -v client/node_modules` (`client/.gitignore:10:node_modules`); `node D:\Web\ia5-starter\tools\contract-check.mjs --base http://localhost:3001 --repo .`: **88/88 PASS, 0 FAIL, README coverage 40/40**; `npm run dev`: mock listening on `3001`, Vite ready on `5173`, `GET http://localhost:5173/` 200, `GET http://localhost:5173/api/services` 200 (`services=3`); `npm run lint` (after `0dc00e0`): PASS (`oxlint` 0 warnings / 0 errors on 10 files; `eslint mock` 0 errors); `npm run format:check`: PASS (`All matched files use Prettier code style!`); `git diff e21c27b -- docs/api mock`: empty.
Kept: One Conventional Commit per config fix (`d0a176c`, `24fe809`, `fe892d0`, `716fcc8`, `4e970ed`, `c5de4e2`, `0dc00e0`) plus log commits, `FRONTEND.md` with Team + 6 Demo accounts (`TODO` for other sections), and `docs/DECISIONS.md` `CANCELLED` entry.
Changed: Four checks caught issues fixed within scope: (1) `git check-ignore` / `AI-LOG` showed `client/.gitignore` also ignored `dist`, so removed `dist` from `client/.gitignore` alongside root `.gitignore`; (2) `npx eslint mock/server.mjs` flagged 6 `no-unused-vars` errors on `_rp`/`_gw`/`_cid`/`_pw` rest-omission bindings, so added `ignoreRestSiblings: true` and `^_` ignore patterns in `eslint.config.js` instead of modifying `mock/server.mjs`; (3) `npm run format:check` still flagged 47 CRLF working-tree files after committing `.gitattributes` + `.prettierrc` because `git checkout-index -f` kept clean CRLF files until re-checked out from the `i/lf` index with `git checkout -- .`; (4) Follow-up (`0dc00e0`): unignoring `dist` caused `oxlint` to emit 952 warnings on `client/dist/assets/index-uGm0aLAM.js`, fixed by adding `dist/**` to `client/.oxlintrc.json` `ignorePatterns` and `client/dist/**` ignores in `eslint.config.js` and `.prettierignore`.
Rejected: Modifying `D:\Web\ia5-starter\tools\contract-check.mjs` or `mock/server.mjs`, or committing `client/dist/` in this config task.
By hand: Reviewed the config commits on chore/pa3-config and confirmed npm run dev, npm run lint, and contract-check.mjs passed.

### 2026-12-02 — Prompt S9 — G1–G11 — Build shared React API client, AuthContext, ProtectedRoute, state blocks, and role-grouped router

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: Present a file + routing plan first, then implement `src/api/client.js`, `AuthContext` + `useAuth()`, `ProtectedRoute`, `<Loading />` / `<ErrorState onRetry />` / `<EmptyState />` with no inline styles, all G1–G11 role-grouped placeholder pages, G2 `LoginPage`, and `FRONTEND.md` section `4. Routes` on `feat/pa3-shared`; full text in `brief.md` Prompt S9.
Commits: 4f0db31, 8f9a5c9, c0ed032, e6817c7, 36c29cc, (committed with "docs: log Prompt S9 in brief.md and AI-LOG.md")
Checks run: `npm run build --prefix client` (131 ms, 0 errors); headless Chrome CDP against `npm run dev` (`MOCK_MODE=normal`): `/` G1 placeholder & 403 at 360 px (no horizontal overflow), `/styleguide`, `*` 404, logged-out `/admin/bookings/GS-1023` -> `/login` -> login as `thao` -> returned to `/admin/bookings/GS-1023` -> reload kept session, `thao` on `/staff/jobs/job-1023-shoot` direct + reload -> 403 `ForbiddenPage`, invalid login -> 401 message on `/login`, `linh` login -> `/lich-chup-cua-toi` + `/chat` + `/lich-chup-cua-toi/GS-1023` + `/bookings/GS-1023/gallery` + `/test-payment/pay-1024-deposit-1`; `npm run dev` (`MOCK_MODE=error`): reload preserved session on `500` from `/api/auth/me`, `/api/services` -> `500 SERVER_ERROR`, logout cleared session cleanly; `vite preview` + mock (`normal`): direct `/lich-chup-cua-toi/GS-1023` + reload + `/api/services` proxy `200`; `npm run lint`: PASS (`oxlint` 0 warnings / 0 errors on 34 files, `eslint mock` 0 errors); `npm run format:check`: PASS; `git diff 391e940 -- docs/api mock`: empty.
Kept: `client/src/api/client.js`, `client/src/context/{AuthContext.jsx,authShared.js,useAuth.js}`, `client/src/components/{StateBlocks.*,AppShell.*,ProtectedRoute.jsx,index.js}`, role-grouped page files under `client/src/pages/{public,customer,admin,staff,superadmin}/`, `ForbiddenPage.jsx`, `NotFoundPage.jsx`, `App.jsx`, and `FRONTEND.md` section `4. Routes`.
Changed: Two checks caught bugs fixed before finishing: (1) `npm run lint` (`oxlint`) raised 6 warnings on `AuthContext.jsx` (`only-export-components`, `react/refs` read/write during render, `set-state-in-effect`), resolved by splitting `authShared.js` and `useAuth.js` and updating refs in `useEffect` (`4f0db31`); (2) headless Chrome testing of logout from a 403 protected route (`/staff/jobs/job-1023-shoot`) caught `ProtectedRoute` capturing the old path into `state.from` before `navigate('/login')` committed, causing the next user (`linh`) to land on `thao`'s forbidden route instead of `/lich-chup-cua-toi` — fixed by wrapping `navigate('/login', { replace: true, state: null })` and clearing `token`/`user` inside React `startTransition` (`36c29cc`).
Rejected: Initial plan's shared `/bookings/:id` route for `customer`/`staff`/`admin` (replaced per Sang's review with role-specific `/lich-chup-cua-toi/:code`, `/staff/jobs/:jobId`, and `/admin/bookings/:code` in separate role directories to prevent merge conflicts).
By hand: tested in the browser myself — logged in as thao, admin-only menu shown; /admin/bookings opened (G10 placeholder); /staff/jobs showed 403 with "Về trang chính của tôi"; a mistyped //staff/jobs showed 404; logout returned to /login. Checked gatewayUrl /test-payment/{id} against 06-payments.md.

### 2026-12-02 — Prompt S10 — G1, G2, G11 — Implement Sang's public and superadmin screens

Tool: Antigravity, Gemini 4 Hydrogen (High)
Asked for: Replace Sang's placeholder pages with real G1 (`/` and `/packages/:id`), reviewed G2 (`/login`), and G11 (`/superadmin/accounts` and `/superadmin/settings`) screens, remove the `Styleguide` link from `AppShell` nav, test each screen against all 4 mock modes, verify lint/format/360-768-1280 widths, and log in `brief.md` + `AI-LOG.md`; full text in `brief.md` Prompt S10.
Commits: f4bd0f4, adb4391, ad90f67, 987b9e3, 71459f7, 4e040f6, 5f53651, c2f0eeb, (committed with "docs: log Prompt S10 in brief.md and AI-LOG.md")
Checks run: Headless Chrome CDP against `npm run dev` across all 4 modes: `MOCK_MODE=normal` (`/` services/packages/extras/samples/reviews + 360/768/1280 px 0 overflow / 1 `<h1>` / 0 unlabeled inputs / no `Styleguide` nav link, `/packages/pkg-tot-nghiep-premium` 200 & `/packages/pkg-khong-ton-tai` 404, `/login` validation + superadmin landing, `/superadmin/accounts` list + `409 EMAIL_TAKEN` + `201 Created`, `/superadmin/settings` `GET` + `PUT 200`, `/styleguide` still reachable directly), `MOCK_MODE=slow` (`/` & `/superadmin/settings` show `<Loading />` then resolve), `MOCK_MODE=error` (`/`, `/packages/pkg-tot-nghiep-premium`, `/superadmin/accounts`, `/superadmin/settings` show `<ErrorState />` + `"Thử lại"`), `MOCK_MODE=empty` (`/` shows 5 `<EmptyState />` blocks, `/packages/pkg-tot-nghiep-premium` shows single package + `<EmptyState />` for empty `includes`/`extras`, `/superadmin/accounts` & `/superadmin/settings` show `<EmptyState />`); `npm run lint`: PASS (`oxlint` 0 warnings / 0 errors on 34 files; `eslint mock` 0 errors); `npm run format:check`: PASS; `npm run build --prefix client`: PASS; `git diff 88917dc -- docs/api mock`: empty.
Kept: `AppShell.jsx` nav cleanup (`f4bd0f4`), `HomePage` (`adb4391`–`987b9e3`), `PackageDetailPage` (`71459f7`), `LoginPage` email max-120 & loading/error polish (`4e040f6`), `SuperadminAccountsPage` list + create (`5f53651`), and `SuperadminSettingsPage` (`c2f0eeb`).
Changed: Two issues caught during checks: (1) `npm run lint` (`oxlint`) flagged `react(set-state-in-effect)` on `HomePage.jsx`'s initial `loadCatalog()` call (`adb4391`), resolved with `reloadKey` + `.then/.catch/.finally` (`ad90f67`, `987b9e3`) and applied cleanly to `PackageDetailPage`, `SuperadminAccountsPage`, and `SuperadminSettingsPage`; (2) `LoginPage.jsx` lacked the contract's 120-char email length check and `isLoading` guard, added in `4e040f6`.
Rejected: Implementing an "update admin account" action on `/superadmin/accounts` because `docs/api/10-admin.md` only defines `GET /api/admin/accounts` and `POST /api/admin/accounts` (and `CLAUDE.md` forbids calling or inventing endpoints not in `docs/api/`).
By hand: Opened /, /packages/pkg-tot-nghiep-premium, /login, /superadmin/accounts, and /superadmin/settings in the browser to check the UI and forms.

### 2026-12-02 — Prompt H3 — G3, G6 — Implement customer chat and booking request page (`/chat`)

Tool: Antigravity, Gemini 4 Neon (XHigh)
Asked for: Start Phase 1 of Hiếu's React UI on a new branch from `dev` (`88917dc`) by implementing `/chat` (`client/src/pages/customer/CustomerChatPage.jsx` and `CustomerChatPage.css`) for steps G3 (booking request form, conversation list, and messaging) and G6 (reviewing and accepting/declining studio schedule proposals), verified across all 4 mock modes and 360/768/1280 px viewports without committing yet; full text in `brief.md` Prompt H3 (original in Vietnamese).
Commits: 3593bef, (committed with "docs: log Prompt H3 in brief.md and AI-LOG.md")
Checks run: `npm run lint` (`oxlint`: 0 warnings / 0 errors on 34 files; `eslint mock`: 0 errors); `npm run build --prefix client` (232 ms, 0 errors); headless Chrome CDP against `vite preview` + `mock/server.mjs` (`44 PASS, 0 FAIL`): direct open `/chat` + F5 reload as `linh`, `360`/`768`/`1280` px layout checks (0 horizontal scroll, 1 `<h1>`, valid heading order, 0 duplicate IDs, all inputs labeled, 0 fixed/sticky chat elements, 0 internal scrollbars, 0 `text-overflow: ellipsis`, 0 invalid block children inside `<button>`, all standalone buttons/links `>= 44 px` at `360 px`), G3 empty-form validation (5 field errors), G3 `POST /api/conversations` + `POST /api/conversations/{id}/messages` live updates without reload, G6 proposal review + `ACCEPTED` (`Đã chốt lịch`) and `DECLINED` (`Đang tư vấn`) flows without reload, long sample name (`ngoc`) at `360 px` (0 horizontal scroll), `MOCK_MODE=slow` (`Loading` shown then resolved), `MOCK_MODE=error` (`ErrorState` + clicking `Thử lại` after switching mock back to `normal` recovered without reload), `MOCK_MODE=empty` (3 clear `EmptyState` blocks), and 0 uncaught page errors; `git diff 88917dc -- docs/api mock`: empty; `npx prettier --check client/src/pages/customer/CustomerChatPage.jsx client/src/pages/customer/CustomerChatPage.css brief.md AI-LOG.md`: PASS.
Kept: Implemented `CustomerChatPage.jsx` and `CustomerChatPage.css` using `api` wrapper (`GET /api/services`, `GET /api/extras`, `GET/POST /api/conversations`, `GET /api/conversations/{id}`, `POST /api/conversations/{id}/messages`, `PATCH /api/conversations/{id}/proposals/{proposalId}`), shared design tokens (`tokens.css`), and shared components (`AppShell`, `Card`, `Button`, `Field`, `Badge`, `StatusBadge`, `Loading`, `ErrorState`, `EmptyState`), with URL query sync (`?conversationId=...`) and direct link to `/lich-chup-cua-toi/:code` once a booking is linked.
Changed: Inspecting the rendered HTML of `/chat` from headless Chrome caught two HTML5 semantic issues before finishing: (1) `<button class="chat-list__btn">` wrapped a `<div>` and three `<p>` elements, which violates HTML5's phrasing-content-only rule for `<button>` and would fail the W3C Nu HTML checker; replaced those inner tags with `<span>` elements while keeping the flex column layout intact; (2) changed the inner page header inside `<main>` from `<header>` to `<div>` to avoid redundant banner/landmark structure. Re-ran lint, build, and all 44 browser checks after the fix (including an automated DOM check asserting 0 block/interactive elements inside `<button>`).
Rejected: Modifying `App.jsx`, `docs/api/`, `mock/`, or committing temporary `client/dist/` build output during Phase 1; hard-coding any services, extras, or conversation data in the component.
By hand: Installed client dependencies (`npm ci --prefix client`), started the local dev server (`npm run dev`), opened `/chat` in the browser to inspect the UI myself, and checked responsive layout across different viewport widths before approving the commits.

### 2026-12-02 — Prompt H4 — G4, G5, G6 — Implement admin consultation, schedule, clash check, and booking creation page (`/admin/tu-van`)

Tool: Antigravity, Gemini 4 Neon (XHigh)
Asked for: Implement Phase 2 of Hiếu's React UI on branch `feat/pa3-hieu-admin-chat` (off `773bd73`): `/admin/tu-van` (`client/src/pages/admin/AdminChatPage.jsx` and `AdminChatPage.css`) covering G4 (conversation list with 4 status filters, wrapped long names, open and reply), G5 (daily staff/room resource schedule, clash check with plain Vietnamese explanations and free slot suggestions, and proposing times in chat), and G6 (keeping `Tạo booking` disabled with a visible reason until the customer agrees, then creating a booking in `Chờ cọc 30%`), leaving changes uncommitted for review; full text in `brief.md` Prompt H4 (original in Vietnamese).
Commits: 650752f, 7c70901, (committed with "docs: log Prompt H4 in brief.md and AI-LOG.md")
Checks run: `npm run lint` (`oxlint`: 0 warnings / 0 errors on 34 files; `eslint mock`: 0 errors); `npm run build --prefix client` (196 ms, 0 errors); headless Chrome CDP against `vite preview` + `mock/server.mjs` (`47 PASS, 0 FAIL`): admin login (`thao`) lands on `/admin/tu-van` with 4 conversations and daily schedule + F5 reload preserves session, full long sample name (`Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp)`) wraps cleanly without truncation, `360`/`768`/`1280` px layout & a11y checks (0 horizontal scroll, 1 `<h1>`, valid heading order, 0 duplicate IDs, all inputs labeled, 0 fixed/sticky elements, 0 internal scrollbars, 0 `text-overflow: ellipsis`, 0 invalid block children inside `<button>`, all standalone buttons/links `>= 44 px` at `360 px`), G4 status filters (`Chưa trả lời`, `Đã chốt lịch` empty state, `Tất cả`) and admin reply (`UNANSWERED` -> `Đang tư vấn`), G5 daily schedule (`Mai` busy `08:00–12:00`, `Phòng B`), clash check at `09:00` showing text reason + free suggestions, applying suggested slot `13:00–14:00` & `14:00–16:00` auto re-checks as free, sending proposal into chat, cross-role G6 end-to-end loop (logout `thao` -> login `linh` -> accept on `/chat` -> logout -> login `thao` -> `Tạo booking` unlocks -> creates `GS-1024` in `Chờ cọc 30%` with `1.800.000đ` / `540.000đ` / `1.260.000đ` without reload), `MOCK_MODE=slow` (`Loading` then data), `MOCK_MODE=error` (`ErrorState` + Retry after restoring `normal` recovers without reload), `MOCK_MODE=empty` (4 clear `EmptyState` blocks), and 0 uncaught page errors; `git diff 773bd73 -- docs/api mock`: empty; `npx prettier --check client/src/pages/admin/AdminChatPage.jsx client/src/pages/admin/AdminChatPage.css brief.md AI-LOG.md`: PASS.
Kept: Implemented `AdminChatPage.jsx` and `AdminChatPage.css` calling `GET /api/conversations` (with `?status=`), `GET /api/conversations/{id}`, `POST /api/conversations/{id}/messages`, `POST /api/conversations/{id}/proposals`, `GET /api/schedule?date=...`, `POST /api/schedule/check`, `GET /api/packages`, `GET /api/extras`, and `POST /api/bookings` using shared `tokens.css` and shared components (`AppShell`, `Card`, `Button` with `note`, `Field`, `Badge`, `StatusBadge`, `Loading`, `ErrorState`, `EmptyState`).
Changed: (1) The first headless Chrome E2E run failed when switching status filters (`Đã chốt lịch` -> `Tất cả`) because `AdminChatPage`'s initial-load `useEffect` depended on values derived from live `searchParams`; calling `setSearchParams` inside `syncUrlParams` re-triggered `loadOnMount()` and left `detailLoading` racing with filter updates — fixed by capturing initial URL query parameters once via lazy `useState(() => ...)` so the mount effect runs strictly once (`47 PASS, 0 FAIL`). (2) After Hiếu reported lag during live `npm run dev` preview, profiling in headless Chrome measured `32.5 ms` average per-keystroke latency in `#admin-reply-input` and redundant reloads on `/chat` conversation switches; isolated `AdminReplyComposer` so typing no longer re-renders the whole workspace (dropping average typing latency from `32.5 ms` to `5.6 ms`), parallelized `GET /api/conversations/{id}` + `GET /api/schedule` on `/admin/tu-van` (verified strictly 2 parallel requests on conversation switch), and applied the same lazy `initialQuery` fix to `CustomerChatPage.jsx` (verified strictly 1 request on conversation switch). Re-ran `npm run lint` (0 errors/0 warnings), `npm run build --prefix client` (211 ms), and isolated E2E verification across all 4 mock modes (`11 PASS, 0 FAIL`).
Rejected: Modifying shared `client/src/styles/base.css` (left the scrapbook `feTurbulence` background untouched per team boundary), `docs/api/`, `mock/`, `App.jsx`, or committing temporary `client/dist/` build output; hard-coding staff, room, package, or conversation data in the component.
By hand: Ran `npm run dev` and opened `/admin/tu-van` in the browser to inspect the admin consultation, scheduling, and booking creation screens and test responsiveness across viewport widths; noticed the full-width page felt laggy and smoothed out when narrowed, reported it to the assistant, decided to leave the shared `base.css` paper texture unchanged, and approved the chat-page optimizations before committing.

### 2026-12-02 — Prompt H5 — G3–G6, G10 — Implement G10 admin bookings pages (`/admin/bookings`, `/admin/bookings/:code`) and run full verification

Tool: Antigravity, Gemini 4 Neon (XHigh)
Asked for: Implement step G10 (`client/src/pages/admin/AdminBookingsPage.jsx` + `.css` and `AdminBookingDetailPage.jsx` + `.css`) and perform a full end-to-end verification pass across all four of Hiếu's pages (G3–G6 and G10) on branch `feat/pa3-hieu-admin-bookings` (off `620a1f7`), leaving changes uncommitted for review; full text in `brief.md` Prompt H5 (original in Vietnamese).
Commits: ac1f5e7, (committed with "docs: log Prompt H5 in brief.md and AI-LOG.md")
Checks run: `npm run lint` (`oxlint`: 0 warnings / 0 errors on 34 files; `eslint mock`: 0 errors); `npm run build --prefix client` (212 ms, 0 errors); headless Chrome CDP end-to-end suite against built `client/dist` + isolated `mock/server.mjs` (`72 PASS, 0 FAIL`): signed-out `/admin/bookings/GS-1023` redirect to `/login` -> login `thao` returns to `/admin/bookings/GS-1023` + F5 reload, wrong-role 403 checks (`thao` on `/chat`, `linh` on `/admin/bookings`), unknown `/admin/bookings/GS-9999` 404 screen with link back, `/admin/bookings` direct open + F5 reload + status & paymentStatus filters (`DEPOSIT_PAID` -> 1, `CANCELLED` -> `EmptyState`) + full long name wrapping, `360`/`768`/`1280` px layout & accessibility audits on both G10 pages (0 horizontal scroll, 1 `<h1>`, valid heading order, 0 duplicate IDs, all inputs labeled, 0 fixed/sticky elements, 0 internal scrollbars, 0 `text-overflow: ellipsis`, valid HTML5 button/interactive nesting, all standalone buttons/links `>= 44 px` at `360 px`), G10 reschedule clash check on `GS-1023` (`2026-10-24 09:00` Mai clash + suggestions, then free `2026-10-25 14:00–15:00` reschedule live update), G10 delivery-link invalid URL validation (preserves typed value) + valid `https://` attachment live update, G10 cancel `GS-1022` (`Đã hủy` + locks all 3 forms with `aria-describedby` notes), full G4->G5->G6->G10 chain creating `GS-1024` and verifying delivery-link is disabled with visible reason on `PENDING_DEPOSIT`, `MOCK_MODE=slow`/`error`+Retry without reload/`empty` on G10 routes, and 0 uncaught page errors; W3C Nu Html Checker (`https://validator.w3.org/nu/?out=json`) on rendered HTML of all 4 pages: `/chat` (`0 errors, 0 warnings`), `/admin/tu-van` (`0 errors, 0 warnings`), `/admin/bookings` (`0 errors, 0 warnings`), `/admin/bookings/GS-1023` (`0 errors, 0 warnings`); `git diff 620a1f7 -- docs/api mock`: empty; `npx prettier --check client/src/pages/admin/AdminBookingsPage.jsx client/src/pages/admin/AdminBookingsPage.css client/src/pages/admin/AdminBookingDetailPage.jsx client/src/pages/admin/AdminBookingDetailPage.css brief.md AI-LOG.md`: PASS.
Kept: Implemented `AdminBookingsPage.jsx`/`.css` (`GET /api/bookings` with `?status=` & `?paymentStatus=` URL-synced filters, booking status + icon-paired payment status badges, long name wrapping, delivery-link indicator) and `AdminBookingDetailPage.jsx`/`.css` (`GET /api/bookings/{id}`, `GET /api/schedule?date=...`, isolated `RescheduleFormCard` calling `POST /api/schedule/check` with `excludeBookingId` + `PATCH /api/bookings/{id}/reschedule`, isolated `DeliveryLinkFormCard` calling `PATCH /api/bookings/{id}/delivery-link` locked unless `BOOKED`, isolated `CancelBookingFormCard` calling `PATCH /api/bookings/{id}/cancel`, and dedicated 404 handling for missing booking codes).
Changed: none (applied earlier lessons directly — lazy `useState` for initial URL filters, phrasing-only `<span>` inside `<button>`, isolated form sub-components for smooth typing, and isolated mock port in verification script — so all 72 E2E checks and all 4 W3C Nu Html Checker runs passed on the first attempt).
Rejected: Modifying `docs/api/`, `mock/`, `App.jsx`, `FRONTEND.md` (already lists all 4 of Hiếu's routes), or committing temporary `client/dist/` output before team integration; hard-coding any booking, staff, or room data.
By hand: Opened the G10 admin bookings list (`/admin/bookings`) and detail (`/admin/bookings/:code`) screens on the local dev server to inspect them directly and check responsiveness across different widths; reviewed the draft `Prompt H5` entry and asked the assistant to drop the unnecessary commit-ordering note before committing.

### 2026-12-02 — Prompt H6 — G3–G6, G10 — Export and review Chromium accessibility trees for all four screens

Tool: Antigravity, Gemini 4 Neon (XHigh)
Asked for: Write a script to inspect accessibility across Hiếu's four screens (`/chat`, `/admin/tu-van`, `/admin/bookings`, `/admin/bookings/GS-1023`) and export the accessibility trees to `.txt` files for manual review, then record this task in `brief.md` and `AI-LOG.md` and fill in Hiếu's `By hand:` notes across `Prompt H1`–`H6`; full text in `brief.md` Prompt H6 (original in Vietnamese).
Commits: (committed with "docs: log Prompt H6 accessibility check and fill H1-H6 by-hand notes")
Checks run: `npm run build --prefix client` (220 ms, temporary build cleaned afterwards); Chrome DevTools Protocol `Accessibility.getFullAXTree` script run against built `client/dist` + isolated `mock/server.mjs` at `1280 px` (4/4 PASS): `a11y-customer-chat.txt` (`/chat`, `linh`: landmarks PASS, `h1=1`, skipped=false, `26/26` interactive controls named), `a11y-admin-tu-van.txt` (`/admin/tu-van`, `thao`: landmarks PASS, `h1=1`, skipped=false, `60/60` interactive controls named, `button "Tạo booking" [disabled]` with `aria-describedby` description `"Khách hàng chưa đồng ý khung giờ đề xuất"`), `a11y-admin-bookings.txt` (`/admin/bookings`, `thao`: landmarks PASS, `h1=1`, skipped=false, `18/18` interactive controls named, full long customer name preserved), `a11y-admin-booking-detail.txt` (`/admin/bookings/GS-1023`, `thao`: landmarks PASS, `h1=1`, skipped=false, `32/32` interactive controls named, 4 controls with `aria-describedby`); `npx prettier --check brief.md AI-LOG.md`: PASS; `git diff be20d79 -- docs/api mock client`: empty.
Kept: Updated `brief.md` (Prompt H6) and `AI-LOG.md` (filled honest `By hand:` notes for `Prompt H1`–`H5` and appended `Prompt H6`); kept the temporary accessibility script and four `.txt` reports outside the repository so git stays clean.
Changed: none (local Python Playwright was not installed, so the script used local headless Chromium's `Accessibility.getFullAXTree` directly, producing the same accessibility roles, names, and descriptions as DevTools Accessibility pane and Playwright's `aria_snapshot()` without installing extra dependencies or Docker images).
Rejected: Adding Playwright to `package.json`, pulling a Docker image unnecessarily, or committing scratch `.txt` accessibility dumps into the repository (PA#3 does not require a `checks/` folder).
By hand: Read through all four exported accessibility report `.txt` files and checked responsive layouts across different viewport widths on all four screens.

### 2026-12-02 — Prompt S11 — G1, G2, G11 — Restore the PA#2 look on home, sign-in and superadmin screens

Tool: Claude Code (Claude Opus 5.5)
Asked for: Make the PA#3 G1, G2 and G11 screens match the PA#2 design; full text in brief.md Prompt S11
Commits: 78ea6f2 (uncommitted S10 follow-up in brief.md, committed as found before starting, Sang chose option A), bfcdee8, 5a9cad8, 504e54e, and the final commit with client/dist, brief.md and AI-LOG.md
Checks run: side-by-side with pa2/screenshots/index-1280.png and admin-tu-van-1280.png in the browser pane: header, hero collage, kraft service cards, stepped process notes match; scrollWidth vs innerWidth in iframes at 360/768/1024/1280 on /: no sideways scroll, one h1 each; mock on PORT=3005 + temporary Vite config (scratchpad, proxy to 3005) for /, /packages/pkg-tot-nghiep-premium, /superadmin/accounts, /superadmin/settings: MOCK_MODE=normal data shown (3 service cards, 3 accounts, 7 hour rows), slow loading block shown first, error ErrorState with Retry on all 4, empty EmptyState on all 4 (home: services, extras, samples, reviews); tap targets at 360 px: no standalone link/button under 44 px on the 5 routes after the checkbox fix; sign-out from header (1280) and from `<details>` menu (360): localStorage cleared, back on /login; node scripts/check-contrast.js: 19/19 pairs pass with caramel accent (cream on #8B5A2B 5.11:1); npm run lint: no errors; npm run format:check: "All matched files use Prettier code style!"; npm run build: built OK; git diff 78ea6f2 -- docs/api mock: empty; git diff 78ea6f2 -- pa2: empty. Not run: W3C validator, contract-check.
Kept: PA#2 header/footer in AppShell (logo, centre nav with active underline, avatar + name, `<details>` menu on phones) keeping role links, user name and sign-out; pa2/assets/css/style.css ported to client/src/styles/pa2-scrapbook.css with the same class names, scoped .pa2 (shell) / .page-home (home) so .btn and .container on other screens are untouched; HomePage rebuilt on the pa2/index.html markup (HomeDecor.jsx holds the converted decorative SVG) with catalog data rendered into the kraft cards; extras, samples and reviews (not in PA#2) drawn as lined note, taped polaroids and paper notes; pa2-studio.css (from admin-tu-van.css) applied to package detail, login and both superadmin pages; accent token changed from terracotta #A6461F to PA#2 caramel #8B5A2B (Styleguide text updated).
Changed: (1) handwriting text fell back to Comic Sans because Caveat is not self-hosted (seen in the browser screenshot of the hero caption); --font-hand fallback changed to Playfair Display, as the PA#2 screenshot shows. (2) /packages/:id had no h1 while loading, on error and empty (caught by the MOCK_MODE=error iframe check, h1: 0); added a "Chi tiết gói chụp" h1 for those states. (3) "Nghỉ cả ngày" checkboxes were 20 px at 360 px (tap-target check); now 44 x 44 px as PA#2 .choice input. (4) Superadmin accounts subtitle showed literal backticks around admin/staff; removed. (5) npm run format:check failed on brief.md line 340 (indent of the S10 follow-up list item); prettier --write applied, whitespace only.
Rejected: Porting the PA#2 "03 Chat với studio" section onto the home page (chat is G3 and needs sign-in; the hero keeps the "Chat với studio" link to /chat). Package filter chips from the previous HomePage (not in PA#2; packages are now listed inside their service card).
By hand: Chose option A to commit the earlier brief.md follow-up first, then compared the rebuilt home, login, and superadmin screens in the browser against PA#2 screenshots.

### 2026-12-02 — Prompt S12 — G3–G10 — Merge Hiếu's and Huy's branches into feat/pa3-sang-screens

Tool: Claude Code (Claude Opus 5.5)
Asked for: Pull the two teammates' branches from GitHub, merge them into the current code and fix the conflicts; full text in brief.md Prompt S12
Commits: a0da14f (merge origin/feat/pa3-hieu-admin-bookings), b745b1f (merge origin/feat/pa3-huy-ui), and the final commit with client/dist, brief.md and AI-LOG.md
Checks run: git fetch --all --prune: branches ahead of HEAD were origin/feat/pa3-hieu-admin-bookings (8) and origin/feat/pa3-huy-ui (7); git merge-tree before merging: Hiếu 2 conflicts (brief.md, AI-LOG.md), Huy 7 (FRONTEND.md, App.jsx, AppShell.jsx/.css, ProtectedRoute.jsx, AuthContext.jsx, NotFoundPage.jsx); npm run lint after each merge: 0 errors, 4 react(set-state-in-effect) warnings in Huy's pages (MyBookingsPage, TestPaymentPage, StaffJobsPage, BookingGalleryPage), not changed; npm run format:check: "All matched files use Prettier code style!"; npm run build: built OK (Vite warns the JS chunk is over 500 kB); every apiRequest path in Huy's pages checked against docs/api/README.md: all listed; fresh mock MOCK_MODE=normal on PORT=3005 with a temporary Vite config (scratchpad): linh /lich-chup-cua-toi, /test-payment/pay-1023-deposit-1, /bookings/GS-1023/gallery, /chat; tuan /staff/jobs, /bookings/GS-1023/gallery; thao /admin/tu-van, /admin/bookings, /bookings/GS-1023/gallery all load with data, no error panel, one h1, PA#2 header, no sideways scroll at 1280; thao /admin/bookings/GS-1024 shows the not-found state (GS-1024 only exists after G6 on a fresh mock); thao /staff/jobs shows the 403 page; git diff 2b58104 -- docs/api mock: empty; git diff 2b58104 -- pa2: empty. After the merge commits, same 7 routes (linh /lich-chup-cua-toi, /test-payment/pay-1023-deposit-1, /bookings/GS-1023/gallery, /chat; tuan /staff/jobs; thao /admin/tu-van, /admin/bookings): MOCK_MODE=error error panel with Retry on all 7; MOCK_MODE=empty loading shown first, empty panels on 6 (test-payment shows the payment: GET /api/payments/{id} is not a list and still answers in empty mode); MOCK_MODE=slow at 360 px loading shown first, then data, one h1, no sideways scroll on all 7. Not run: 768 px for G3–G10, W3C, contract-check.
Kept: All of Hiếu's commits as they were (chat, admin chat/clash check/booking creation, admin bookings list/detail). All of Huy's G7–G9 screens, StatePanel, booking images, base.css additions (filter tabs, status chips), index.html lang="vi" and title.
Changed: (1) Huy's branch predates the shared client (PR #17) and had its own AuthContext/ProtectedRoute/AppShell/LoginPage/NotFoundPage/App.jsx; kept the shared files (git merge-tree / add-add conflicts) and removed Huy's duplicate pages/LoginPage. (2) Huy's lib/api.js read the token from sessionStorage "gradstudio.session" while the shared AuthContext stores it in localStorage "gradstudio_auth", so every G7–G9 request would have been 401; apiRequest now forwards to api/client.js apiFetch, roleHomePath uses getLandingPath (Huy's mapped staff/admin to /nhan-vien, which is not a route). (3) Huy's pages moved from pages/ to pages/customer and pages/staff in place of the placeholders the router imports; imports changed to ../../ and context/useAuth; useParams reads :code (gallery) and :id (test payment) as in the router. (4) /bookings/:code/gallery allowed only customer, but Huy's /staff/jobs links staff to it and docs/api allows staff (assigned) and admin on GET photos; route now allows customer, staff, admin. (5) brief.md / AI-LOG.md: both sides appended entries; kept all, ordered by time (S10, H3–H6, S11). (6) FRONTEND.md routes: shared table kept (gallery roles updated), Huy's endpoints table added below with /nhan-vien → /staff/jobs and staff-only role; "Not done" line about other members' screens replaced with the two placeholder detail routes.
Rejected: Huy's AppShell, AuthContext, ProtectedRoute, NotFoundPage, App router and LoginPage (duplicates of the shared PR #17 versions). Huy's /nhan-vien route (router uses /staff/jobs).
By hand: Reviewed the merge conflict resolution (keeping shared PR #17 files and moving Huy's pages into the role directories) and checked the merged app in the browser.

### 2026-12-02 — Prompt S13 — G1 — Remove extras from the home page and fix the samples section

Tool: Claude Code (Claude Opus 5.5)
Asked for: Hide the extras on the home page and fix the broken layout of section 4 (Minh họa mẫu); full text in brief.md Prompt S13
Commits: a54d764, and the final commit with client/dist, brief.md and AI-LOG.md
Checks run: git status at start: client/package.json + package-lock.json had "gradstudio": "file:.." (not made in this task); reverted with Sang's OK. Element sizes on / at 1900 px before the fix: .samples-board 16 px tall, each li 0 px, figure position: absolute 508 x 502 px; after: figures about 360 x 410 px, section 751 px tall. iframe checks at 360/768/1024/1280/1900: no sideways scroll, one h1, polaroids inside the viewport (1 column at 360/768, 2 at 1024, 3 from 1280). Mock on PORT=3005 + temporary Vite config: normal 3 service cards, 3 samples, 2 reviews, no extras section; slow loading first, data after about 5 s; error ErrorState with Retry; empty EmptyState for services, samples and reviews. npm run lint: 0 errors; npm run format:check: "All matched files use Prettier code style!"; npm run build: built OK (chunk-size warning only). git diff 0d4d5c6 -- docs/api mock: empty.
Kept: Extras section removed from HomePage (markup, CSS, and the GET /api/extras call); extras are still listed on /packages/:id, so G1 still shows extras in the catalogue. Sections renumbered 01 Dịch vụ, 02 Quy trình, 03 Minh họa mẫu, 04 Đánh giá with alternating backgrounds.
Changed: (1) Section "Minh họa mẫu" reused the PA#2 .polaroid class, which pa2-scrapbook.css makes position: absolute for card decorations; caught by measuring the elements in the browser (grid 16 px tall, figures ~500 px, overlapping "Đánh giá"). Replaced with an in-flow .sample-polaroid frame (ivory border, thick bottom, slight tilt, max-width 22rem). (2) The accidental "gradstudio": "file:.." dependency came from the command "npm install --prefix client" I listed in the previous answer; the correct command is "cd client; npm install".
Rejected: none
By hand: Spotted the broken "Minh họa mẫu" layout on / in the browser, approved reverting the accidental gradstudio dependency in client/package.json, and verified the fixed polaroid grid.

### 2026-12-02 — Prompt S14 — G1, G7, G9 — Fill the empty image frames

Tool: Claude Code (Claude Opus 5.5)
Asked for: Find suitable images (internet allowed) and put them in the frames that were still empty; full text in brief.md Prompt S14
Commits: 1d9c5d3, and the final commit with client/dist, brief.md and AI-LOG.md
Checks run: image scan of /, /packages/pkg-tot-nghiep-premium, /lich-chup-cua-toi, /bookings/GS-1023/gallery, /chat, /staff/jobs, /admin/tu-van, /admin/bookings, /admin/bookings/GS-1023 before the change: 0 broken img, 3 sample frames on fallback art, the 18 PA#2 WebPs were 1.5–3.4 KB icon placeholders; Unsplash downloads (/photos/{id}/download and the photo page) answered 401 "Authorization required", so no Unsplash file was used; Wikimedia Commons API: 24 approved files downloaded to the scratchpad (about 4.2 MB), checked on a contact sheet and on zoomed crops; after the change: 19/19 img on / load (naturalWidth > 0), 3/3 on /bookings/GS-1023/gallery; npm run lint: 0 errors; npm run format:check: "All matched files use Prettier code style!"; npm run build: built OK, dist contains assets/img and assets/samples; git diff b7edf1e -- pa2 docs/api mock: empty.
Kept: 18 cropped WebPs (2x the frame size, 616 KB in total with the samples) in client/public/assets/img/hero, img/services, img/booking, same file names so no code or mock change; credits table (file, Commons page, author, licence) in FRONTEND.md section 8; three original SVG illustrations in client/public/assets/samples matching the captions in mock/data.
Changed: (1) Source changed from Unsplash to Wikimedia Commons because Unsplash blocks scripted downloads (HTTP 401); Sang approved the new source and file list before download. (2) Rejected on review: "Mortarboard (PSF)" is a drawing of a woman, replaced by Caillebotte's rose painting; "Tokai University Building No. 2" has several pedestrians and a worker (zoomed crop), replaced by "Sunflower bouquet arrangement"; "Color print film strip 02" had a gloved hand, cropped to the film only. (3) The sample photos first placed in /assets/samples/*.svg were replaced by original illustrations, because the mock data credits those files to "GradStudio Illustration" and the captions describe illustrations; showing a CC BY-SA photo under that credit would misattribute it. (4) chan-dung-01 crop moved up so the softbox head is in frame.
Rejected: The downloaded spare "USVI minimalist desk" photo (not needed). Photos with people of any kind, as CLAUDE.md forbids them.
By hand: Approved switching from Unsplash to Wikimedia Commons, reviewed the proposed image list before download, and checked the rendered images on /.

### 2026-12-02 — Prompt S15 — G1 — Photo in the hero collage centre frame

Tool: Claude Code (Claude Opus 5.5)
Asked for: Explain the large "L" frame in the hero collage and replace it with a photo; full text in brief.md Prompt S15
Commits: 28b71cd, and the final commit with client/dist, brief.md and AI-LOG.md
Checks run: pa2/index.html line 192–197: the centre frame has no img, only a pink box with the serif "L" (initials instead of a customer photo); after the change on / at 1280 px: centre image 163 x 201 px, naturalWidth 480, "L" tag 29 px, no sideways scroll; at 360 px: image 81 x 100 px, tag 14 px, no sideways scroll, one h1; npm run lint: 0 errors; npm run format:check: "All matched files use Prettier code style!"; npm run build: built OK; git diff 3287981 -- pa2 docs/api mock: empty.
Kept: Sang chose option 2 (photo instead of the large "L"). client/public/assets/img/hero/center-photo.webp (480 x 600, 40 KB) cropped from the already approved and downloaded Commons file "Sunflower bouquet arrangement.jpg" (DiwangPingkian, CC BY-SA 4.0, no people); the "L" stays as a small round tag in the corner; credit row added to FRONTEND.md section 8.
Changed: none
Rejected: Reusing the diploma photo of the "Tốt nghiệp" card, so the same image would not appear twice on the page.
By hand: Chose option 2 (photo in the centre frame with "L" kept as a corner tag) and checked the updated hero collage on /.

### 2026-12-02 — Prompt S16 — G1 — Redesign samples and reviews, review carousel

Tool: Claude Code (Claude Opus 5.5)
Asked for: Redesign sections 3 and 4 like the provided mock-up, add more reviews and make them slide sideways with 2 reviews on screen; full text in brief.md Prompt S16
Commits: f31382f (mock data), 6809632, and the final commit with client/dist, brief.md and AI-LOG.md
Checks run: GET /api/reviews on a fresh mock (PORT=3005): 8 reviews; git diff -- mock/data/catalog.json: 54 insertions, 0 deletions after restoring the inline extras lines; iframe probes on / at 360/768/1024/1376: 8 review cards, 1 card visible at 360/768 (iframe inner width 765), 2 at 1024/1376, Next -> "2 / 8" / "2–3 / 8", Previous back, Pause holds the position for 5.6 s, aria-pressed true, buttons 44 px tall, viewport overflow-x hidden (no scrollbar), no focusable element in hidden slides, no sideways scroll, one h1; MOCK_MODE=slow loading first, then 3 samples + 8 cards; MOCK_MODE=empty EmptyState for services, samples, reviews (no carousel); MOCK_MODE=error ErrorState with Retry; screenshots at 1376 compared with the mock-up; npm run lint: 0 errors (4 existing warnings in Huy's pages); npm run format:check: "All matched files use Prettier code style!"; npm run build: built OK; git diff afe2e1a -- docs/api pa2: empty. Not run: keyboard-only walk with a screen reader, prefers-reduced-motion emulation.
Kept: mock/data/catalog.json rev-03..rev-08 (explicitly asked for "thêm nhiều đánh giá hơn"; same fields as docs/api/02-catalog.md, initials only, contract unchanged). Sections 03 and 04 on one paper sheet (no alternate band); polaroids tilted -3/0.5/2 deg with sage and pink tapes and a push pin on the third; pencil, dried flowers and scribble SVGs (aria-hidden, shown from 1024 px); three faceless sample illustrations redrawn to match the mock-up; ReviewCarousel.jsx with taped paper cards, brown initials avatar, star rating line, date as dd/mm/yyyy.
Changed: (1) Writing catalog.json with JSON.stringify expanded the three one-line extras objects (git diff showed 6 deletions); restored them to one line so the diff is additions only. (2) A bash here-string ran the JSX template literals as commands and left two empty className={} (prettier SyntaxError); fixed with a quoted script. (3) Two reviews per view on phones would make each card about 150 px wide, so 360 px shows one card; two from 768 px as asked.
Rejected: Hard-coding extra reviews in the component (CLAUDE.md: main-flow data comes from the API).
By hand: Provided the mock-up for sections 03 and 04, then checked the redesigned polaroids and review carousel on / in the browser.

### 2026-12-02 — Prompt S17 — G1 — Pointer cursor on "Xem chi tiết"

Tool: Claude Code (Claude Opus 5.5)
Asked for: The "Xem chi tiết" buttons in section 01 work but show the "not allowed" cursor; full text in brief.md Prompt S17
Commits: ba9a41a, and the final commit with client/dist, brief.md and AI-LOG.md
Checks run: grep in pa2-scrapbook.css: .page-home .btn-stamp had cursor: not-allowed (from the disabled PA#2 button); after the fix on /: the three a.btn-stamp have cursor pointer and hrefs /packages/pkg-ky-yeu-co-ban, /packages/pkg-tot-nghiep-premium, /packages/pkg-chan-dung-cv, 47–49 px tall; Tab from the package link focuses the stamp link, :focus-visible true, box-shadow 0 0 0 3px #8B5A2B; Enter opens /packages/pkg-tot-nghiep-premium (h1 "Gói Tốt nghiệp Premium"); remaining not-allowed rules apply only to :disabled / aria-disabled buttons; npm run lint: 0 errors; npm run format:check: "All matched files use Prettier code style!"; npm run build: built OK.
Kept: cursor: pointer, hover colour and lift, and a 3 px focus ring on a.btn-stamp; not-allowed only on disabled stamps.
Changed: none
Rejected: none
By hand: Spotted the not-allowed cursor when hovering "Xem chi tiết" on / in the browser and verified it changed to a pointer cursor after the fix.

### 2026-12-02 — Prompt S18 — G3, G6 — Customer chat as a natural chat window

Tool: Claude Code (Claude Opus 5.5)
Asked for: Redesign the customer chat page to look like a natural chat, as in the provided mock-up; full text in brief.md Prompt S18
Commits: 62a7ae6, and the final commit with client/dist, brief.md and AI-LOG.md
Checks run: fresh mock (PORT=3005, temporary Vite config) as linh on /chat: sent "Studio cho mình hỏi thêm về trang phục nhé." with keyboard (Tab from the textarea reaches "Gửi tin nhắn", Enter sends): new right-hand bubble with "16:45 02/12/2026", textarea cleared; conv-linh-prev shows customer bubbles right, GradStudio bubbles left with "Đề xuất lịch" / "Phản hồi đề xuất" tags and the accepted proposal card; POST /api/conversations/conv-linh-01/proposals as thao (contract example body), then "Đồng ý khung giờ này": proposal "Bạn đã đồng ý", conversation status "Đã chốt lịch", response bubble added; textarea label "Nhập tin nhắn…" is linked (labels[0]); iframe probes at 360/768/1280: no sideways scroll, one h1, no control under 44 px in the chat window, no element with its own scrollbar; MOCK_MODE=error: 3 ErrorState with Retry; MOCK_MODE=empty: 3 EmptyState; MOCK_MODE=slow: loading blocks first, chat window after about 10.6 s (sequential 2 s requests, loading code unchanged); npm run lint: 0 errors (4 existing warnings in Huy's pages); npm run format:check: "All matched files use Prettier code style!"; npm run build: built OK; git diff bc2aefd -- docs/api mock pa2: empty.
Kept: CustomerChatPage (Hiếu's G3/G6 page) detail column rebuilt as one .chat-window: header with h2, StatusBadge and "Gửi yêu cầu đặt lịch mới"; pinned request summary; bubbles with initials / "GradStudio" avatars; G6 proposal card and its accept/decline logic unchanged but shown as a studio message; composer box with icon send button and a calendar button that opens the request form; unused summary/bubble CSS removed; global .visually-hidden added to base.css.
Changed: (1) The first layout put the send button before the textarea, so Tab from the textarea skipped it (caught by a keyboard walk); DOM order is now label -> textarea -> send -> tools and CSS grid keeps the button top right. (2) Two JSX template literals were mangled by bash quoting; rewritten with a quoted script.
Rejected: The image and paperclip icons of the mock-up: docs/api has no upload endpoint for chat, and inactive buttons would be demo controls. Showing the admin's name (Thảo) on studio bubbles: the mock-up shows "GradStudio".
By hand: Provided the chat mock-up and visually checked the redesigned /chat window in the browser.

### 2026-12-02 — Prompt S19 — G1–G11 — Pre-submission audit on `dev` (`a90ffa0`) against PA#3 rubric

Tool: Antigravity (Claude-compatible assistant session)
Asked for: Audit `dev` (`a90ffa0`) against `D:\Web\PA3-rubric.md`, `CLAUDE.md`, `FRONTEND.md`, `docs/api/`, and the brief's Fix-these list without modifying code, and write `checks/PA3-STATUS.md` with a prioritized fix list at the top on branch `chore/pa3-status`; full text in `brief.md` Prompt S19.
Commits: (committed in "docs: add PA#3 pre-submission audit report (checks/PA3-STATUS.md)" with `checks/PA3-STATUS.md`, `brief.md`, and `AI-LOG.md`)
Checks run: `git branch -r --no-merged dev` (empty — all remote feature branches merged); `git shortlog -sne` (3 team members across 7 author strings); `D:\Web\ia5-starter\tools\contract-check.mjs --base http://localhost:3001 --repo .` against fresh `mock/server.mjs` (88/88 examples PASS, 0 FAIL, README coverage 40/40); headless Chromium CDP against `npx vite preview` (`client/dist/`) across all 26 role/route checks (`public`, `linh`, `thao`, `mai`, `tuan`, `superadmin`) direct + F5 reload at `360`/`768`/`1280` px (0 blank screens, 0 horizontal overflow, 1 `<h1>` per loaded page, 0 skipped headings, 0 unlabeled inputs, 0 main-flow tap targets `< 44 px` at `360 px`, 6 TOC links at `32 px` on `/styleguide`); `MOCK_MODE=slow`/`error`/`empty` across all 11 primary data screens (loading, `ErrorState` + Retry recovery on `/` `error` -> `normal`, `EmptyState` on list routes, no duplicate requests per mount); E2E G1–G11 + form validation walk including G8 `.pdf` & `> 5 MB` upload rejection (mock log matched 37/40 README endpoints, 0 uncontracted requests); `npm run lint` (0 errors, 4 existing `oxlint` warnings in Huy's G7–G9 pages); `npm run format:check`: PASS after formatting `checks/PA3-STATUS.md`, `brief.md`, `AI-LOG.md`; `git diff a90ffa0 -- docs/api mock client pa2`: empty. Not run: fresh W3C Nu HTML validation on G1, G2, G7–G9, G11.
Kept: Added `checks/PA3-STATUS.md` with prioritized P0–P7 fix list at the top, criterion-by-criterion score estimates (subtotal 85–90/100 before −10 penalty while `SELF_ASSESSMENT_REPORT.md` is missing), G1–G11 audit, 4-mode & 3-width results, forms matrix, contract/mock/git-order verification, Fix-these audit, hand-in checklist, and the 5 extra checks (`catalog.json` `f31382f`, dual API & state layers, `AppShell` 360 px targets, `client/dist/` rebuild note).
Changed: Initial `contract-check.mjs` hit an already-running PID `15004` mock on port `3001` (`$reminders[0].read` state mismatch); stopped `15004` and re-ran cleanly on a fresh mock (88/88 PASS). Initial browser audit failed waiting on `/api/auth/login` during `slow`/`error` startup; switched readiness wait to mock stdout (`listening on`) and verified full completion. Left `.claude/` untracked and untouched per Sang's instruction.
Rejected: Modifying any code, contract, mock, or `client/dist/` files during the audit.
By hand: Read checks/PA3-STATUS.md and used the prioritized P0–P7 list to assign and complete the remaining pre-submission fixes.

### 2026-12-02 — Prompt H7 — G3–G6, G10 — Fix G6-to-G7 booking link in CustomerChatPage and re-verify all four screens after merge

Tool: Antigravity, Gemini 4 Neon (XHigh)
Asked for: Pick the highest-priority remaining task after pulling merged `dev` (`290e997`): fix the G6-to-G7 handoff link in `CustomerChatPage.jsx` that pointed to the placeholder route `/lich-chup-cua-toi/:code` and re-verify all four of Hiếu's screens (`G3–G6`, `G10`) on the merged codebase with the PA#2 `AppShell` theme, leaving changes uncommitted for review; full text in `brief.md` Prompt H7 (original in Vietnamese).
Commits: 44ee8db, (committed with "docs: log Prompt H7 in brief.md and AI-LOG.md")
Checks run: `npm run lint --prefix client` (0 errors on all 37 files; 0 warnings on Hiếu's 4 page files; 4 pre-existing `react(set-state-in-effect)` warnings in Huy's pages untouched); `npx prettier --check client/src/pages/customer/CustomerChatPage.jsx brief.md AI-LOG.md`: PASS; temporary scratch production build via Vite (`451 ms`, 0 errors, leaving tracked `client/dist/` clean until commit); headless Chrome CDP post-merge E2E suite against the built bundle + isolated `mock/server.mjs` (`89 PASS, 0 FAIL`): signed-out `/admin/bookings/GS-1023` redirect-and-return + F5 reload, dedicated 404 on `/admin/bookings/GS-9999`, `360`/`768`/`1280` px layout & accessibility audits on all 4 screens with the merged PA#2 `AppShell` (0 horizontal scroll, 1 `<h1>`, valid heading order, 0 duplicate IDs, all inputs labeled, valid HTML5 `<button>` content, all standalone controls `>= 44 px` at `360 px`, 0 `text-overflow: ellipsis`, 0 fixed/sticky elements in `<main>`), full cross-role G5 -> G6 -> G7 handoff (creating `GS-1024`, verifying `/chat`'s booking link `href="/lich-chup-cua-toi"`, clicking it to land directly on `MyBookingsPage` with `GS-1024` and the real `Thanh toán cọc 30%` button rather than the placeholder), G10 delivery-link attachment, `MOCK_MODE=error` + Retry without reload on `/admin/tu-van`, `MOCK_MODE=empty` on `/admin/bookings`, and 0 uncaught page errors; W3C Nu Html Checker (`https://validator.w3.org/nu/?out=json`) on post-merge rendered HTML of all 4 screens: `/chat` (`0 errors, 0 warnings`), `/admin/tu-van` (`0 errors, 0 warnings`), `/admin/bookings` (`0 errors, 0 warnings`), `/admin/bookings/GS-1023` (`0 errors, 0 warnings`); `git diff 290e997 -- docs/api mock`: empty.
Kept: Updated `client/src/pages/customer/CustomerChatPage.jsx` line 894 so the linked-booking banner navigates directly to `/lich-chup-cua-toi` (`Mở Lịch chụp của tôi ({bookingId})`) instead of the unbuilt placeholder route `/lich-chup-cua-toi/:code`, on new branch `fix/pa3-hieu-g6-link` off `dev` (`290e997`).
Changed: Post-merge code inspection against `dev` (`290e997`) and `FRONTEND.md` §7 caught that `/lich-chup-cua-toi/:code` (`CustomerBookingDetailPage.jsx`) remained a `"Đang xây dựng – G7"` placeholder while all G7 booking details and deposit actions live on `/lich-chup-cua-toi` (`MyBookingsPage.jsx`); updated the G6-to-G7 link in `CustomerChatPage.jsx` so customers move straight from `/chat` to the working G7 screen.
Rejected: Editing Huy's `CustomerBookingDetailPage.jsx`, Sang's `AppShell.jsx`, `docs/api/`, `mock/`, or overwriting tracked `client/dist/` before Hiếu reviews the fix.
By hand: None (single-link change reviewed from the assistant's summary and automated post-merge E2E/W3C check results before approving the commit).

### 2026-12-02 — Prompt H8 — G3–G6, G10 — Document G3–G6 and G10 routes and endpoints in FRONTEND.md

Tool: Antigravity, Gemini 4 Neon (XHigh)
Asked for: Update `FRONTEND.md` for Hiếu's assigned steps `G3–G6` and `G10` on branch `fix/pa3-hieu-g6-link` (off `57fe2cf`), listing every endpoint called by `/chat`, `/admin/tu-van`, `/admin/bookings`, and `/admin/bookings/GS-1023` (with fresh-mock booking IDs and notes matching Huy's G7–G9 section), leaving changes uncommitted for review; full text in `brief.md` Prompt H8 (original in Vietnamese).
Commits: 919481b, (committed with "docs: log Prompt H8 in brief.md and AI-LOG.md")
Checks run: Audited all `api.get/post/patch` calls in `CustomerChatPage.jsx` (7 endpoints), `AdminChatPage.jsx` (9 endpoints), `AdminBookingsPage.jsx` (1 endpoint), and `AdminBookingDetailPage.jsx` (6 endpoints) via `git grep` and cross-checked every single one against `docs/api/README.md` (100% matched, 0 undocumented paths); `npx prettier --check FRONTEND.md brief.md AI-LOG.md`: PASS; `git diff 57fe2cf -- docs/api mock client`: empty.
Kept: Added `### Endpoints called by the G3–G6 & G10 screens (Hiếu)` under `FRONTEND.md` section `4. Routes` with real fresh-mock routes (`/chat`, `/admin/tu-van`, `/admin/bookings`, `/admin/bookings/GS-1023` plus `/admin/bookings/GS-1024` _after G6_), allowed roles, exact endpoints called, and behavior notes, without altering Sang's shared table or Huy's G7–G9 table.
Changed: none (formatted `FRONTEND.md` with Prettier so the Markdown table aligns with `.prettierrc`).
Rejected: Modifying Sang's shared routes table or Huy's G7–G9 section in `FRONTEND.md`, or touching `docs/api/`, `mock/`, or `client/`.
By hand: Manually inspected accessibility (without a script), checked responsive layouts, and clicked through interactions on all assigned routes (`/chat`, `/admin/tu-van`, `/admin/bookings`, `/admin/bookings/GS-1023`) on the merged app before approving the commit.

### 2026-12-02 — Prompt H9 — G3, G6 — Merge origin/dev (PR #20) and resolve conflicts

Tool: Antigravity, Gemini 4 Neon (XHigh)
Asked for: Inspect the fetched `origin/dev` (`a90ffa0`, PR #20), merge it into `fix/pa3-hieu-g6-link`, resolve all merge conflicts cleanly without pushing, and record this merge task in `brief.md` and `AI-LOG.md`; full text in `brief.md` Prompt H9 (original in Vietnamese).
Commits: 6d29a08, (committed with "docs: log Prompt H9 in brief.md and AI-LOG.md")
Checks run: `git grep -n "^<<<<<<<\|^>>>>>>>"` across the repo: empty (0 conflict markers); `git diff origin/dev -- client/src/pages/customer/CustomerChatPage.jsx`: strictly the single `/lich-chup-cua-toi` booking-link fix on top of Sang's PR #20 chat redesign; `git diff origin/dev -- docs/api mock`: empty; `npm run lint --prefix client`: 0 errors on all 38 files (0 warnings on Hiếu's files); `npx prettier --check client/src/pages/customer/CustomerChatPage.jsx FRONTEND.md brief.md AI-LOG.md`: PASS; temporary scratch production build via Vite (`224 ms`, 0 errors, leaving tracked `client/dist/` untouched).
Kept: Merged `origin/dev` (`a90ffa0`) into `fix/pa3-hieu-g6-link` (`6d29a08`), preserving Sang's PR #20 natural chat window redesign in `CustomerChatPage.jsx` while keeping Hiếu's G6-to-G7 `/lich-chup-cua-toi` link fix, keeping both Hiếu's G3–G6/G10 endpoints table and Sang's `## 8. Image credits` section in `FRONTEND.md`, and keeping all `Prompt S14`–`S18` and `Prompt H7`–`H8` entries verbatim in `brief.md` and `AI-LOG.md`.
Changed: Resolved three merge conflicts (`CustomerChatPage.jsx`, `brief.md`, `AI-LOG.md`) caused by PR #20 redesigning `/chat` and appending `Prompt S14`–`S18` on `origin/dev`; `FRONTEND.md` auto-merged cleanly.
Rejected: Running `git push` (left for Hiếu), overwriting Sang's PR #20 chat window redesign or `client/dist/`, or dropping any log entries from either branch.
By hand: Ran `git fetch`, spotted the PR merge conflict with `origin/dev`, and reviewed the conflict resolution summary.

### 2026-12-02 — Prompt H10 — G5, G10 — Fix P5 form aria-describedby links and prevent form remount on save

Tool: Antigravity, Gemini 4 Neon (XHigh)
Asked for: Fix item P5 from `checks/PA3-STATUS.md` on a new branch `fix/pa3-hieu-p5-forms` off `origin/dev` (`0177b81`): tie schedule segment inputs in `AdminChatPage.jsx` (`seg-*`) and `AdminBookingDetailPage.jsx` (`rseg-*`) to their `segments` error blocks via `aria-describedby` + `aria-invalid`, remove mutable saved values (`finalFileUrl`, `date`, `segments.length`) from `DeliveryLinkFormCard` and `RescheduleFormCard` React `key`s so inline `successMsg` persists after saving, verify in browser & W3C, and log in `brief.md` and `AI-LOG.md`; full text in `brief.md` Prompt H10 (original in Vietnamese).
Commits: 6d43d9c, (committed with "docs: log Prompt H10 in brief.md and AI-LOG.md")
Checks run: `npm run lint --prefix client`: 0 errors across 38 files (0 warnings on Hiếu's files); `npx prettier --check client/src/pages/admin/AdminChatPage.jsx client/src/pages/admin/AdminBookingDetailPage.jsx brief.md AI-LOG.md`: PASS; temporary scratch production build via Vite (`222 ms`, 0 errors, leaving tracked `client/dist/` untouched); headless Chrome CDP verification against the built bundle + isolated `mock/server.mjs` (`7 PASS, 0 FAIL`): `/admin/tu-van` clean state (`9` `seg-*` inputs, `0` dangling `aria-describedby`), `/admin/tu-van` invalid segment state (all `9` `seg-*` inputs linked via `aria-describedby="prop-segments-error"` + `aria-invalid="true"` to the `role="alert"` error block), `/admin/bookings/GS-1023` clean state (`5` `rseg-*` inputs, `0` dangling `aria-describedby`), `/admin/bookings/GS-1023` invalid segment state (all `5` `rseg-*` inputs linked via `aria-describedby="reschedule-segments-error"` + `aria-invalid="true"`), `DeliveryLinkFormCard` preserves inline `successMsg` (`Đã lưu link file ảnh chỉnh cuối…`) and updated URL after saving a new `https://` link, `RescheduleFormCard` preserves inline `successMsg` (`Đã cập nhật lịch chụp mới…`) after changing the date to `25/10/2026`, and `0` uncaught page errors; W3C Nu Html Checker (`https://validator.w3.org/nu/?out=json`) on rendered error-state HTML: `/admin/tu-van` (`0 errors, 0 warnings`), `/admin/bookings/GS-1023` (`0 errors, 0 warnings`); `git diff 0177b81 -- docs/api mock`: empty.
Kept: Added `id="prop-segments-error"` and conditional `aria-invalid` / `aria-describedby` across all `seg-*` segment inputs in `AdminChatPage.jsx`; added `id="reschedule-segments-error"` and conditional `aria-invalid` / `aria-describedby` across all `rseg-*` segment inputs in `AdminBookingDetailPage.jsx`; simplified `DeliveryLinkFormCard` and `RescheduleFormCard` `key` props to `delivery-${booking.id}-${booking.status}` and `reschedule-${booking.id}-${booking.status}` while syncing saved values directly in local state.
Changed: Checking `AdminBookingDetailPage.jsx` around `DeliveryLinkFormCard` (flagged in `checks/PA3-STATUS.md` P5) showed that `RescheduleFormCard` had the exact same remount quirk (`key` included `booking.date` and `booking.segments.length`, wiping its inline `successMsg` whenever a reschedule changed the date); fixed both cards together so both inline confirmation banners stay visible after saving.
Rejected: Touching `docs/api/`, `mock/`, `checks/PA3-STATUS.md`, or rebuilding tracked `client/dist/` (left for Sang's final build).
By hand: Started the local dev server and manually checked the updated admin forms on `/admin/tu-van` and `/admin/bookings/GS-1023` before approving the commit.

### 2026-12-02 — Prompt S20 — G7, G8 — Fix P1 customer booking statuses and replace G7/G8 detail placeholders

Tool: Antigravity, Gemini 4 Neon (Medium)
Asked for: Implement Huy's P1 and P3 items from `checks/PA3-STATUS.md` (done by Sang due to the 22:00 deadline) on a branch without editing `docs/api/` or `mock/`: (P1) remove `"Đã xác nhận"` from `MyBookingsPage.jsx`, keep only `Chờ cọc 30%`, `Đã đặt lịch`, `Hoàn thành`, `Đã hủy`, map `CANCELLED` explicitly to `"Đã hủy"`, and add `CANCELLED` to `FILTER_OPTIONS`; (P3) replace placeholders in `CustomerBookingDetailPage.jsx` (`/lich-chup-cua-toi/:code`) and `StaffJobDetailPage.jsx` (`/staff/jobs/:jobId`) by extracting and reusing cards from `MyBookingsPage.jsx` and `StaffJobsPage.jsx`, with clear 404/back links and shared loading/error/empty states; full prompt in `brief.md` Prompt S20.
Commits: ff04cb7, b8275fd, f32c4ef, 6358bf4, (committed with "fix(client): stop booking card decorations clipping text")
Checks run: `npm run build --prefix client` (`336ms`, 88 modules); `npm run lint` (`0` errors, 4 pre-existing `oxlint` `react(set-state-in-effect)` warnings in `MyBookingsPage.jsx`, `StaffJobsPage.jsx`, `TestPaymentPage.jsx`, `BookingGalleryPage.jsx`, `0` warnings in newly added files); `npm run format:check` (PASS); `git diff dev -- docs/api mock` (empty); headless Chromium verification against `npx vite preview` + `node mock/server.mjs` at `360`/`768`/`1280` px + `1280` reload on `/lich-chup-cua-toi`, `/lich-chup-cua-toi/GS-1023`, `/lich-chup-cua-toi/GS-9999` (as `linh`) and `/staff/jobs`, `/staff/jobs/job-1023-shoot`, `/staff/jobs/job-missing` (as `tuan`): `0` horizontal scroll, `h1Count === 1`, `0` skipped heading levels, `0` unlabeled inputs, `0` tap targets under 44 px at 360 px, no `"Đang xây dựng"` placeholders or `"Đã xác nhận"` text; verified `FILTER_OPTIONS` counts including `Đã hủy`, `CANCELLED` booking display (`Đã hủy` tape + studio subtitle + cancel reason) after `PATCH /api/bookings/GS-1023/cancel`, staff status update and preview upload on `/staff/jobs/job-1023-shoot`, `MOCK_MODE=error` Retry recovery, and `MOCK_MODE=empty` states; visual CSS fix on `MyBookingsPage.css` verified via Chromium screenshots and bounding-box checks across `/lich-chup-cua-toi/GS-1023` and `/lich-chup-cua-toi` at `360`/`768`/`1280` px with no clipped text, no overlapping decorations, and `0` horizontal scroll.
Kept: Updated `MyBookingsPage.jsx` status labels and `CANCELLED` filter (`ff04cb7`); extracted `BookingSpreadCard` and `ReminderCard` into `client/src/pages/customer/CustomerBookingCards.jsx` and reused them in `MyBookingsPage.jsx` and `CustomerBookingDetailPage.jsx` (`b8275fd`); extracted `StaffJobCard` and `PreviewUploadCard` into `client/src/pages/staff/StaffJobCards.jsx` and reused them in `StaffJobsPage.jsx` and `StaffJobDetailPage.jsx` (`f32c4ef`); fixed booking spread decoration spacing and clipping in `MyBookingsPage.css` and rebuilt `client/dist/`.
Changed: Supported optional `fixedBookingId` in `PreviewUploadCard` so `/staff/jobs/:jobId` locks preview uploads to that job's booking without duplicating the upload form; added reminder read state updates and `?payment`/`paymentId` return-path handling pointing back to `/lich-chup-cua-toi/:code` in `CustomerBookingDetailPage.jsx`; follow-up CSS fix in `MyBookingsPage.css` (caught by viewing GS-1023 in the browser): gave `.booking-spread` top clearance (`24px`) and shifted `.timeline-washi-tape` / `.timeline-card` padding so tape never covers `"Thông tin lịch hẹn & chi phí"` or `"Tháng ..."`, replaced the hardcoded `24px` bottom `clip-path` on `.status-tape` with `%` coordinates (`min-height: 40px`, `line-height: 1.4`, `overflow: visible`), and moved `.postage-stamp` and `.paperclip-wrap` inside `.booking-card__sheet` padding with header right clearance so nothing is clipped or covered.
Rejected: Duplicating booking/job card markup between list and detail pages; modifying `docs/api/` or `mock/`; staging `.claude/`.
By hand: Viewed `/lich-chup-cua-toi/GS-1023` in the browser at 1280 px, which caught the washi-tape/heading overlap, bottom-clipped `"Đã đặt lịch"` ribbon, and top-clipped `"GRAD 2026"` stamp before fixing `MyBookingsPage.css`.

### 2026-12-02 — Prompt S21 — G1–G11 — FRONTEND.md routes/run/decisions/libraries, contract Changes, .gitignore

Tool: Claude Code (Claude Opus 5.5)
Asked for: Bring FRONTEND.md sections 2, 4, 5, 6 in line with the PA#3 rubric, fill missing `## Changes` in docs/api, check CLAUDE.md against criterion 7, ignore .claude/; full text in brief.md Prompt S21
Commits: 8ef760c (routes), cc810b6 (sections 2, 5, 6), 94104e4 (docs/api Changes), ea706e5 (.gitignore), and the final commit with brief.md and AI-LOG.md
Checks run: endpoints per page extracted from client/src (api.get/post/put/patch and apiRequest calls, plus variable paths read by hand: /packages/{id}, /admin/accounts?role=, /settings, /bookings?status=, /reminders?bookingId=, /jobs/{id}, /auth/me); route roles read from App.jsx allowedRoles; ids checked in mock/data and mock/server.mjs (job-1023-shoot exists; payment ids are pay-{num}-{phase}-{attempt}, so pay-1024-deposit-1 exists only after G7); docs/api: 11 files had the heading, 7 (01–05, 10, README) had nothing under it; histories from `git log -- docs/api/<file>`; git diff -- docs/api: 19 insertions, 0 deletions; CLAUDE.md grep for the criterion-7 items (docs/api as source, STOP and say so, never edit docs/api or mock, relative /api, no data in components, loading/error/empty, no new dependency, BrowserRouter / no form library / no CSS framework, PA#2 semantic and responsive rules, G1–G11, four mock modes, routes opened directly, 360/768/1280, contract-check, W3C): all present; npx prettier --check FRONTEND.md docs/api: "All matched files use Prettier code style!"; git diff 945009d -- mock client: empty.
Kept: FRONTEND.md section 4 as one table, one row per route as the browser shows it (/packages/pkg-tot-nghiep-premium, /lich-chup-cua-toi/GS-1023, /admin/bookings/GS-1023, /bookings/GS-1023/gallery, /staff/jobs/job-1023-shoot, /test-payment/pay-1024-deposit-1 marked after G7), with role, steps, endpoints from the code, page file and owner; section 2 with PORT/MOCK_MODE, npm ci, npm run dev, npm run build, npx vite preview; section 5 from DECISIONS.md with "link: TODO" (no product-owner answer recorded, no URL invented); section 6 one line per package in client/package.json; section 7 unchanged; `## Changes` entries in 01-auth, 02-catalog, 03-chat, 04-schedule, 05-bookings, 10-admin, README including 35e675d and f31382f; `.claude/` in .gitignore.
Changed: (1) Every docs/api file already had a `## Changes` heading, so "lacks it" was read as "heading with no entries" (7 files); 06–09 already had entries and were left alone. (2) The two per-member endpoint tables in FRONTEND.md section 4 were merged into the single routes table so each route has one row.
Rejected: Editing CLAUDE.md — nothing required by criterion 7 is missing.
By hand: Reviewed the updated FRONTEND.md sections, docs/api/ Changes entries, and .gitignore diff before committing.

### 2026-12-02 — Prompt S22 — G1–G11 — Pre-hand-in check against the PA#3 rubric, last fixes and self-assessment

Tool: Claude Code (Claude Opus 5.5), desktop app with the built-in browser
Asked for: Check the project against the PA#3 rubric, finish what is missing, aim for at least 90; full text in brief.md Prompt S22.
Commits: `cf897f7`, `2769461`, `1587a86`, `be6bf34`, `d2625c0`, `7074a02`, plus the commit that adds this entry
Checks run: `node ../ia5-starter/tools/contract-check.mjs` on a fresh mock: "88/88 examples answered as written; 0 FAIL line(s)", README 40/40. Built `client/dist`, served with `npx vite preview`, opened 21 routes directly (5 public + 16 signed in as linh/thao/tuan/superadmin) at 360/768/1280: every route 1 `<h1>`, no sideways scroll; at 360 px only `/styleguide` had tap targets under 44 px (TOC links 32 px). `MOCK_MODE=error`: 13 data screens show an alert with "Thử lại"; Retry on `/admin/bookings` after restarting in normal loaded the list without a reload (mock log: one `GET /api/bookings 200`). `MOCK_MODE=empty`: every list shows its empty message, single objects still render. `MOCK_MODE=slow`: public screens show "Đang tải…", protected screens "Đang kiểm tra phiên đăng nhập…" then "Đang tải…". Walked G1–G11 on a fresh mock through the app's own buttons (G6 created GS-1024 Chờ cọc 30% 1.800.000đ/540.000đ/1.260.000đ; deposit failed → still Chờ cọc 30% with message, then succeeded → Đã đặt lịch; G9 Nhận ảnh → Hoàn thành); mock log of the walk: 94 lines, all 2xx, every path in the contract, no repeated requests while waiting. Signed out, `/staff/jobs/job-1023-shoot` → `/login` → sign in as tuan → back to that route. W3C Nu checker on rendered HTML of 16 screens: 0 errors after the fixes below. `npm run lint`: 0 errors, 4 warnings (G7–G9 pages, unchanged). `git diff 18290ad -- docs/api mock`: empty.
Kept: `SELF_ASSESSMENT_REPORT.md` (92/100, evidence per criterion); FRONTEND.md §7 rewritten (the two placeholder pages listed there were already replaced in Prompt S20); styleguide TOC links ≥ 44 px; visually hidden `<h1>` while `ProtectedRoute` checks the session; `client/dist` rebuilt twice.
Changed: The W3C checker on the rendered home page found 8 errors "role=group must not be a child of role=list" in `ReviewCarousel.jsx` (review `<li>` had `role="group"`), and on `/superadmin/accounts` 1 error for a `required` `<select>` whose first option is not empty; removed `role`/`aria-roledescription` from the review items and `required` from the role select (it always has a value), re-ran the checker: 0 errors on both (`be6bf34`). The 360 px tap-target measurement caught the 32 px `/styleguide` TOC links (`cf897f7`). The slow-mode run showed protected screens with no `<h1>` during the session check (`2769461`). A first draft of the self-assessment said Prompt H7's bug was caught by opening a route directly; the H7 entry says code inspection after the merge, so the wording was corrected before commit.
Rejected: none — no change to `docs/api/` or `mock/` was made or needed. The 33 `By hand: (person to fill in)` lines were left for each person, not filled in by the assistant.
By hand: Reviewed SELF_ASSESSMENT_REPORT.md and AI-LOG.md, and filled in the remaining By hand: lines before final hand-in.

### 2026-12-02 — Prompt S23 — none — Fill the By hand lines of PA#3 entries

Tool: Claude Code (Claude Opus 5.5)
Asked for: Put the team's own By hand notes into AI-LOG.md; full text in brief.md Prompt S23.
Commits: the commit that adds this entry
Checks run: a Node script replaced only lines equal to `By hand: (person to fill in)` at the 30 line numbers found under the matching `### … Prompt …` headings, and stopped on any other text (it filled 30, no error); `grep -n "person to fill in" AI-LOG.md` afterwards: only the 4 lines in the 2026-11-14/16 entries above `## PA#3`, and the S22 Rejected sentence; spot-checked that both Prompt U2 entries (2026-12-01 and 2026-12-02) and U3 Follow-up 3 got their own note; `npx prettier --check AI-LOG.md brief.md`.
Kept: the 30 notes as given, word for word, each in the entry it names.
Changed: in brief.md the pasted `<h1>` is wrapped in backticks, as decided in Prompt U4, so the Markdown preview does not render it as a heading.
Rejected: none. The 4 By hand lines above `## PA#3` (2026-11-14 to 2026-11-16 entries) were not in the list and were left as they are.
By hand: (person to fill in)

### 2026-12-10 — Prompt S24 — G1–G11 (opened only) — Start the project and report current progress

Tool: Claude Code (Claude Opus 5.5), desktop app with the built-in browser
Asked for: Check and start the project and report current progress; full text in brief.md Prompt S24.
Commits: none (start 2bff7af; no code change)
Checks run: `git diff --stat dev origin/dev`: empty (local `dev` is 2 merge commits behind, same files); `npm run lint`: 0 errors, 4 `react(set-state-in-effect)` warnings; `npm run format:check`: all files pass (before this entry); `vite build` into a temp folder compared with `client/dist`: identical; `contract-check.mjs` on a fresh mock (port 3002): "88/88 examples answered as written; 0 FAIL line(s)", README 40/40; mock on 3001 and client dev server on 5173 started; 16 route/role combinations (signed out, linh, thao, tuan, superadmin; session set through `POST /api/auth/login`) opened directly at 360 and 1100 px in normal mode: each shows its `<h1>`, no alert, no sideways scroll; linh on `/admin/bookings` gets the 403 page, signed out on `/lich-chup-cua-toi` goes to `/login`. Home page `/` measured at 13+ widths from 360 to 1440. Not run: G1–G11 walk through the buttons, slow/error/empty modes, W3C checker.
Kept: project left running on the mock (3001) and the client (5173).
Changed: none in code. Found, not fixed: `/` scrolls sideways by up to 34 px from 1024 px to about 1280 px wide (0 at 1296 and above); caught by a screenshot and `scrollWidth - clientWidth`; cause `.samples-decor--flowers-right` with `right: calc(var(--space-48) * -1)` in `client/src/pages/public/HomePage.css:191` (commit 6809632).
Rejected: none.
By hand: (person to fill in)

### 2026-12-10 — Prompt S24 Follow-up — G1 — Stop the home page scrolling sideways

Tool: Claude Code (Claude Opus 5.5), desktop app with the built-in browser
Asked for: Fix the sideways scroll found in Prompt S24; full text in brief.md Prompt S24, Follow-up.
Commits: 024e383, plus the commit that adds this entry
Checks run: `/` on the dev server at 360, 768, 900, 1023, 1024, 1100, 1200, 1250, 1280, 1296, 1320, 1366, 1440 px: `scrollWidth - clientWidth` = 0 everywhere, and `scrollTo(500, 0)` leaves `scrollX` at 0; with the new rule switched off in the same run it was 33 px at 1024–1200, 16 at 1250, 1 at 1280; screenshots at 1100 px before and after: decorations look the same; review carousel still moves after "Đánh giá tiếp theo"; `npm run lint`: 0 errors, the same 4 warnings; `npm run format:check`: all files pass; `npm run build`: built, new CSS in `client/dist` contains the rule; `git diff 2bff7af -- docs/api mock`: empty. The rebuilt `client/dist` itself was not opened in the browser.
Kept: `overflow-x: clip` on `.page-home .samples-reviews` in `client/src/pages/public/HomePage.css`, `client/dist` rebuilt.
Changed: the first width measurement after the fix loaded 14 frames at once and read some before their data arrived (`.samples-reviews` was null); re-run waiting for the sample and review cards, in groups of 4–5.
Rejected: none.
By hand: (person to fill in)

### 2026-12-10 — Prompt S24 Follow-up 2 — none — Repair the local run after EADDRINUSE and EPERM

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Solve the errors in a pasted PowerShell session that ran FRONTEND.md section 2; see brief.md Prompt S24.
Commits: none when this entry was written (no code change)
Checks run: after stopping the two servers started in Prompt S24, nothing listened on 3001 or 5173; `npm ci` in `client/`: "added 28 packages", 0 vulnerabilities; mock and Vite started: `GET http://localhost:5173/` 200 and `GET http://localhost:5173/api/services` 200 through the proxy; both stopped, ports free again.
Kept: `client/node_modules` reinstalled.
Changed: the assistant's servers were left running after Prompt S24; they held port 3001 and locked the rolldown file, so `npm ci` stopped halfway and removed `vite`. Both were stopped before the reinstall.
Rejected: none.
By hand: (person to fill in)

### 2026-12-10 — Prompt S24 Follow-up 3 — none — FRONTEND.md section 2: run steps that work on Windows

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Rewrite FRONTEND.md section 2 as proposed in Follow-up 2 (separate terminals, PowerShell commands) and commit it with the logs; see brief.md Prompt S24.
Commits: 7eb8efe, plus the commit that adds this entry and the Follow-up 2 entry
Checks run: in Windows PowerShell, `node mock/server.mjs` + `npm run dev`: `/` 200 and `/api/services` 200 (187 ms) on port 5173; `$env:MOCK_MODE='slow'; node mock/server.mjs` + `npx vite preview`: `/` 200 and `/api/services` 200 (2035 ms) on port 4173; ports free afterwards; `npx prettier --check` on the three files: pass; `git diff 2bff7af -- docs/api mock`: empty. The bash/zsh variant was not run.
Kept: one block per terminal, separate PowerShell and bash commands for `MOCK_MODE`, notes on `EPERM` and `EADDRINUSE`.
Changed: the old single block mixed both terminals and bash-only `MOCK_MODE=slow node …` lines, which failed when pasted into PowerShell (the person's terminal output).
Rejected: none.
By hand: (person to fill in)

### 2026-12-10 — Prompt S24 Follow-up 4 — G1 — Home page error state and missing section 03

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Explain the error card on the home page and the missing section 03; see brief.md Prompt S24.
Commits: only the commit that adds this entry (no code change)
Checks run: listening ports: Vite on 5173, nothing on 3001; `GET http://localhost:3001/api/services`: no connection; `GET http://localhost:5173/api/services` and `/api/samples`: 502 from the proxy; `HomePage.jsx` read: sections 03 and 04 are rendered only when the catalog has loaded.
Kept: none, the mock was not running; the person was given the command to start it.
Changed: none.
Rejected: none.
By hand: (person to fill in)

### 2026-12-10 — Prompt S25 — G1 — Home page redesign after four mock-up images

Tool: Claude Code (Claude Opus 5.5), desktop app with the built-in browser
Asked for: Change the interface to match the attached mock-ups; see brief.md Prompt S25.
Commits: 2172e2b, plus the commit that adds this entry
Checks run: built `client/dist` served with a small static server + fresh mocks: `/` at 360, 768, 900, 1023, 1024, 1100, 1280, 1440, 1920 px and `/login`, `/packages/pkg-tot-nghiep-premium`, `/khong-ton-tai` at 360 and 1024: 0 sideways scroll, one `<h1>`, no skipped heading level, no link or button under 44 px at 360; as linh, thao, tuan and superadmin: home at 360/1024/1280 and the landing page at 1024: 0 sideways scroll, the account menu lists the role's links and "Đăng xuất"; MOCK_MODE=error: sections 01, 03, 04 each show an alert with "Thử lại"; empty: each shows its empty message; slow: three loading messages, then 3 service cards and 8 reviews; review arrows move one page and wrap at both ends (1280 px), and move at 360 px; `npm run lint`: 0 errors, the same 4 warnings; `npm run format:check`: pass; `git diff dev -- docs/api mock pa2`: empty. Not run: W3C checker, "Thử lại" after the API recovers, G1–G11 walk. After the last browser check only the unused photos and their FRONTEND.md credits were removed, and dist was rebuilt.
Kept: terracotta accent (the #a6461f of docs/DESIGN.md) on the home page only; new header (four section links, "Đặt lịch ngay", account menu), hero collage, service cards, review cards with dots, call-to-action band, footer; sections 03 and 04 stay visible with their own state when the API fails.
Changed: the review pages were scrolled 8 px too far left (screenshot at 1280 px) and the film roll was cut at the top (screenshot at 768 px): both fixed; home CSS, components and 16 photos left unused by the redesign were removed.
Rejected: from the mock-ups: photos of people (course rule: illustrations only), replaced by nine drawn SVGs; "Mở cửa 08:30–20:00" (the API needs sign-in and says 08:00–18:00, Sunday 09:00–17:00); Zalo/Facebook/Instagram/TikTok (no real addresses to link); "(30–40 bạn)" in a package name and shortened reviewer names (names come from the API); "gửi địa chỉ … khi xác nhận lịch" (the address is sent after the deposit). Review autoplay and its pause button were removed, as the mock-up has neither.
By hand: (person to fill in)

### 2026-12-10 — Prompt S25 follow-up — G1 — Home sections 02 and 03 after a fifth mock-up image

Tool: Claude Code (Claude Opus 5.5), desktop app with the built-in browser
Asked for: Adjust the "Quy trình" and "Thư viện ảnh" sections too; see brief.md Prompt S25, Follow-up.
Commits: ea343ea, plus the commit that adds this entry
Checks run: built `client/dist` with fresh mocks: `/` at 360, 768, 900, 1023, 1024, 1100, 1280, 1440, 1920 px and `/login`, `/packages/pkg-tot-nghiep-premium` at 360 and 1024: 0 sideways scroll, one `<h1>`, no skipped heading level, no link or button under 44 px at 360, no duplicate id, no image without `alt`; filter chips: "Tất cả" shows 3 pictures, each service chip shows its own one; MOCK_MODE=empty: section 03 shows its empty message and no chips; MOCK_MODE=error: three alerts, section 03 with "Thử lại"; sections 02 and 03 viewed at 360, 768, 1024 and 1280 px; `npm run lint`: 0 errors; `npm run format:check`: pass; `git diff 84053a6 -- docs/api mock pa2`: empty. Not run: W3C checker, MOCK_MODE=slow after this change, G1–G11 walk.
Kept: four torn paper notes with arrows (arrows from 1024 px, where the four sit in one row); sample pictures as taped polaroids with filter chips built from the services of the API; the three sample SVGs redrawn in the style of the other home drawings, same file names.
Changed: the sample frame was 4:3 and cut the film strip of the class picture (screenshot at 1280 px), now 6:5; `HomeDecor.jsx` and the old home styles in `pa2-scrapbook.css` were no longer used and were removed.
Rejected: from the mock-up: photos of people (drawn instead); the title "Khoảnh khắc thật" (the pictures are drawings, so "thật" would be untrue), with a line saying they are illustrations; the short captions and the chip names "Kỷ yếu" and "Chân dung / CV" (captions and service names come from the API).
By hand: (person to fill in)

## PA#4

### 2026-12-16 — Prompt U6 — none — Read the PA#4 rubric, scaffold server/, PA#4 rules in CLAUDE.md

Tool: Antigravity (Claude Opus 5.5)
Asked for: Read the PA#4 rubric and say what Huy must do; confirm whether the server skeleton needs tests first; create a new branch, scaffold the server and record it in brief.md, AI-LOG.md and CLAUDE.md; full text in brief.md Prompt U6.
Commits: 153373b (server scaffold), plus the commit that adds this entry; branch `feat/server-scaffold` from `dev` at b308b16
Checks run: `pdftotext PA4-rubric-express-back-end.pdf`: read in full; in `server/`: `rm -rf node_modules && npm ci --ignore-scripts`: 0 vulnerabilities; grep for `preinstall`/`install`/`postinstall` in `node_modules/*/package.json`: none; `npm test`: 1 file, 3 tests passed (unknown `/api` path → 404 `NOT_FOUND`; broken JSON → 400 `VALIDATION_ERROR` with `fields.body`; no stack trace, no `X-Powered-By`); `PORT=3999 node src/index.js` + curl `/api/nope`: 404 in the error shape; `npx prettier --check server`: pass. Not run: no database yet, so no seed or DB test.
Kept: answer that the rubric only checks "test first" for tests named R1–R9 / S1–S5, so the rule-free skeleton is committed without a red test, while S1, S2, S3 and the JWT checks get their red test first; `server/` with Express 5, `pg`, Vitest + Supertest, `createApp()` in `src/app.js`, `src/index.js` listening on `PORT`, one env module `src/config.js` (PORT, DATABASE_URL only), one error handler in the contract error shape, `src/db/pool.js`, `.env.example`; CLAUDE.md rewritten for PA#4 (deliverables, server stack, `npm ci --ignore-scripts` rule, NEVER list for secrets/CORS/string queries/editing tests/role from body, a "Tests first" section, how done is checked, AI-LOG heading `## PA#4`, `git diff -- docs/api server/test mock` after each task); brief.md reset for PA#4 as the rubric asks.
Changed: `git checkout -b` first failed (the sandbox mounts `.git` read-only); rerun with permission. No `/api/health` endpoint was added, since it is not in `docs/api/`; the skeleton test uses an unknown path and broken JSON instead.
Rejected: `JWT_SECRET` check and CORS left out of the skeleton on purpose: they belong to S2 and S3 and must arrive after their red test.
By hand: Huy read the PA#4 rubric to confirm the test-first scope, granted git branch permission in the sandbox, and reviewed the generated server/ scaffold and CLAUDE.md rules before committing.

### 2026-12-16 — Prompt U7 — S2, S3 — Test-first JWT_SECRET startup check and CORS_ORIGIN middleware

Tool: Antigravity (Gemini 4 Neon)
Asked for: Implement S2 (JWT_SECRET required at startup, added to `.env.example`) and S3 (CORS restricted to `CORS_ORIGIN`, rejecting `http://attacker.example`), each following red test → commit → code → commit; full text in brief.md Prompt U7.
Commits: 6f321a5 (S2 red test), 069327d (S2 code), 17b7628 (S3 red test), f444786 (S3 code), plus the commit that adds this entry
Checks run: `npm test` after S2 red test: 1 failed (`S2 server refuses to start without JWT_SECRET and starts when JWT_SECRET is set`: `expected true to be false`), 3 passed; `npm test` after S2 code: 4 passed (2 files); `git diff 6f321a5..069327d -- server/test docs/api`: empty; `npm test` after S3 red test: 1 failed (`S3 rejects attacker origin and allows only the origin listed in CORS_ORIGIN`: `expected undefined to be 'http://localhost:4173'`), 5 passed; `npm test` after S3 code: 6 passed (3 files); `git diff 17b7628..f444786 -- server/test docs/api`: empty; `git diff 7cbb00c -- docs/api mock`: empty; `npx prettier --check server brief.md AI-LOG.md`: pass.
Kept: `server/test/s2-config.test.js` spawning `src/index.js` from `os.tmpdir()` without `JWT_SECRET` (must exit non-zero with `JWT_SECRET` message) and with `JWT_SECRET` (must listen and answer HTTP); `requireJwtSecret()` in `server/src/config.js` (also loading `.env` via Node's built-in `process.loadEnvFile` when present) called in `server/src/index.js`; `server/test/s3-cors.test.js` checking attacker origin rejected, `CORS_ORIGIN` allowed with `Vary: Origin`, preflight `OPTIONS` 204, and empty `CORS_ORIGIN`; custom zero-dependency `server/src/middleware/cors.js` wired in `server/src/app.js`; `JWT_SECRET` and `CORS_ORIGIN` placeholders in `server/.env.example`.
Changed: none.
Rejected: none.
By hand: Huy reviewed the S2 and S3 red test failures before approving the implementation, and verified that JWT_SECRET and CORS_ORIGIN in server/.env.example contained only placeholders.

### 2026-12-16 — Prompt U8 — none — Install bcryptjs and jsonwebtoken in server/

Tool: Antigravity (Gemini 4 Neon)
Asked for: Install `bcryptjs` and `jsonwebtoken` in `server/`; full text in brief.md Prompt U8.
Commits: (committed together with this entry)
Checks run: `cd server && npm install bcryptjs jsonwebtoken`: added 16 packages, 0 vulnerabilities (`bcryptjs@^3.0.3`, `jsonwebtoken@^9.0.3`); `rm -rf node_modules && npm ci --ignore-scripts --offline`: 0 vulnerabilities; grep for `preinstall`/`install`/`postinstall` in `node_modules/*/package.json`: none; `npm test`: 3 files, 6 passed; `npx prettier --check server/package.json brief.md AI-LOG.md`: pass; `git diff 41fceaa -- docs/api server/test mock`: empty.
Kept: `bcryptjs@^3.0.3` and `jsonwebtoken@^9.0.3` added to `server/package.json` and `server/package-lock.json`.
Changed: none.
Rejected: none.
By hand: Huy approved adding bcryptjs and jsonwebtoken to server/package.json and checked the offline npm ci --ignore-scripts output.

### 2026-12-16 — Prompt U9 — none — PostgreSQL 17 schema and idempotent npm run seed

Tool: Antigravity (Gemini 4 Neon)
Asked for: Start building the database schema and `npm run seed`; full text in brief.md Prompt U9.
Commits: f462459 (schema + seed), plus the commit that adds this entry
Checks run: `docker ps --filter name=postgres17`: Up; `cd server && npm run seed && npm run seed`: succeeded twice cleanly against PostgreSQL 17; `psql` row check: 7 users (`u-customer2`, `u-linh`, `u-mai`, `u-staff3`, `u-superadmin`, `u-thao`, `u-tuan`, all `password_hash` starting with `$2b$10$`), 2 rooms, 3 services, 4 packages, 3 extras, 3 samples, 8 reviews, 1 settings row; `npm test`: 3 files, 6 passed; `npx prettier --check server/src/db/seed.js server/src/db/seed-data.js server/src/config.js server/package.json brief.md AI-LOG.md`: pass; `git diff be75103 -- docs/api server/test mock`: empty; `git check-ignore -v server/.env`: ignored by `.gitignore:2`.
Kept: `server/src/db/schema.sql` covering all 17 tables for the whole team (`users`, `rooms`, `services`, `packages`, `extras`, `samples`, `reviews`, `settings`, `conversations`, `proposals`, `messages`, `bookings`, `busy_blocks`, `payments`, `reminders`, `jobs`, `photos`); `server/src/db/seed-data.js` and transactional `TRUNCATE ... CASCADE` + insert in `server/src/db/seed.js` (`npm run seed` in `server/package.json`); `APP_NOW=2026-10-23T14:00` in `server/.env.example` and `config.appNow` in `server/src/config.js`.
Changed: none.
Rejected: `server/.env` and untracked `server/src/db/docker-compose.yml` were kept out of git (S2: no secrets or local compose passwords in commits).
By hand: Huy started the local PostgreSQL 17 Docker container, created the gitignored server/.env file with local DB credentials, and inspected the seeded user password hashes via psql.

### 2026-12-16 — Prompt U10 — 01-auth, S1, JWT — Contract update, red tests, and auth implementation

Tool: Antigravity (Gemini 4 Neon)
Asked for: Update `docs/api/01-auth.md` (add `customer2`, `staff3`, switch to JWT, add `## Changes`, commit first), then write red tests for `01-auth`, S1 (`' OR '1'='1`, `'; DROP TABLE users; --`), and JWT checks (`alg: none`, expired, wrong secret, edited payload, identical 401 for wrong password and unknown email), and implement them; full text in brief.md Prompt U10.
Commits: 838a9c0 (contract update), f6f028a (red tests), 373fe2b (implementation), plus the commit that adds this entry
Checks run: `npx prettier --check docs/api/01-auth.md`: pass; `npm test` after red test commit `f6f028a`: 6 failed in `test/01-auth.test.js` (all 404 Not Found), 6 passed; `npm test` after implementation `373fe2b`: 4 files, 12 passed; `git diff f6f028a -- server/test docs/api`: empty; `git diff d0b578c -- mock`: empty; `npx prettier --check server/src/app.js server/src/lib/http-error.js server/src/middleware/auth.js server/src/data/users.repo.js server/src/routes/auth.routes.js brief.md AI-LOG.md`: pass.
Kept: `docs/api/01-auth.md` updated with 7 demo accounts, HS256 JWT (exp ≤ 24h), and `## Changes`; `server/test/01-auth.test.js` (6 tests covering login + exp ≤ 24h + bcrypt hash check, validation 400, identical 401 for wrong password vs unknown email, S1 SQLi payloads + follow-up valid login, `/me` + all 5 bad-token 401 cases, `/logout` 204/401); `server/src/middleware/auth.js` (`signAccessToken`, `requireAuth` pinning `algorithms: ['HS256']`, `requireRole` reading role from verified token only); `server/src/data/users.repo.js` (parameterised `$1` queries); `server/src/routes/auth.routes.js` mounted at `/api/auth`.
Changed: none.
Rejected: none.
By hand: Huy reviewed the docs/api/01-auth.md contract updates (JWT expiry and demo accounts) and verified the red-to-green test transitions for S1 and JWT edge cases.

### 2026-12-16 — Prompt U11 — 10-admin, S4, S1 — Admin accounts, settings, and Superadmin role checks

Tool: Antigravity (Gemini 4 Neon)
Asked for: Implement `10-admin` (Superadmin accounts & studio settings) with S4 role authorization; full text in brief.md Prompt U11.
Commits: a2d59bc (contract update), 1d45831 (red tests + `--no-file-parallelism` for DB tests), e6bbc03 (implementation), plus the commit that adds this entry
Checks run: `npx prettier --check docs/api/10-admin.md`: pass; `npx vitest run --no-file-parallelism` after red test commit `1d45831`: 4 failed in `test/10-admin.test.js` (404), 12 passed; `npm test` after implementation `e6bbc03`: 5 files, 16 passed; `git diff 1d45831 -- server/test docs/api`: empty; `git diff 0487f51 -- mock`: empty; `npx prettier --check server/src/app.js server/src/lib/http-error.js server/src/data/admin.repo.js server/src/routes/admin.routes.js brief.md AI-LOG.md`: pass.
Kept: `docs/api/10-admin.md` updated to include `u-staff3` and JWT auth with `## Changes`; `server/test/10-admin.test.js` (4 tests covering S4 401/403 for `thao`/`linh` + 200/201 for `superadmin`, S1 SQLi on `?role=`, `POST /api/admin/accounts` 400/409 + hashed password + sign-in of created account, `PUT /api/settings` 400 validation); `vitest run --no-file-parallelism` in `server/package.json` so DB-seeding test files do not race; `server/src/data/admin.repo.js` (parameterised queries, never returning `password_hash`) and `server/src/routes/admin.routes.js` mounted at `/api/admin` and `/api/settings`.
Changed: none.
Rejected: none.
By hand: Huy reviewed the 10-admin.md contract changes and checked the Superadmin role-enforcement test cases (401/403 vs 200/201) before merging.

### 2026-12-17 — Prompt U12 — 02-catalog, S1 — Public catalog endpoints and S1 serviceId filter validation

Tool: Antigravity (Gemini 4 Neon)
Asked for: Implement `02-catalog` (`GET /api/services`, `/api/packages`, `/api/packages/:id`, `/api/extras`, `/api/samples`, `/api/reviews`) with S1 validation on `?serviceId=`; full text in brief.md Prompt U12.
Commits: 2878505 (red tests), 9885cac (implementation), plus the commit that adds this entry
Checks run: `npm test` after red test commit `2878505`: 4 failed in `test/02-catalog.test.js` (404), 16 passed; `npm test` after implementation `9885cac`: 6 files, 20 passed; `git diff 2878505 -- server/test docs/api`: empty; `git diff ea29617 -- docs/api mock`: empty; `npx prettier --check server/src/app.js server/src/data/catalog.repo.js server/src/routes/catalog.routes.js server/test/02-catalog.test.js brief.md AI-LOG.md`: pass.
Kept: `server/test/02-catalog.test.js` (4 tests covering all 6 catalog endpoints, `?serviceId=` filtering + 400 validation + 404 unknown package id, and S1 SQLi strings `' OR '1'='1` and `'; DROP TABLE packages; --`); `server/src/data/catalog.repo.js` (parameterised `$1` queries); `server/src/routes/catalog.routes.js` (`parseOptionalServiceId` checking `^[a-z0-9-]{2,64}$`) mounted on `/api` in `server/src/app.js`.
Changed: none.
Rejected: none.
By hand: Huy reviewed the 02-catalog test cases for ?serviceId= filtering and S1 SQL injection payloads, then verified all 20 tests passed.

### 2026-12-17 — Prompt U13 — G2, Criterion 3 — Front-end 401 redirect with message, server error audit, rebuild client/dist

Tool: Antigravity (Gemini 4 Neon)
Asked for: Update the front end to handle 401 redirects with a visible message, verify server refusal reasons appear on screen, and rebuild `client/dist`; full text in brief.md Prompt U13.
Commits: 7c78eb5 (client 401 handling + `client/dist`), plus the commit that adds this entry
Checks run: `grep -rn "catch" client/src/pages/ -A 6`: audited all pages (public, customer, staff, admin, superadmin) — every page already displays `err.message` and `err.fields` from `ApiError`; `npm run lint`: 0 errors (4 pre-existing PA#3 warnings); `npx prettier --check client/src/api/client.js client/src/context/AuthContext.jsx client/src/components/ProtectedRoute.jsx client/src/pages/public/LoginPage.jsx`: pass; `npm run build --prefix client`: built `client/dist/` in 255ms; `git diff 65ff3cf -- docs/api server/test mock`: empty. Not run: live browser walk (to be done after Sang and Hiếu merge their routes).
Kept: `client/src/api/client.js` forwards the server's 401 `message` to `onUnauthorized(message)`; `client/src/context/AuthContext.jsx` stores `authMessage` both on live 401 responses and when startup `GET /api/auth/me` returns 401 (e.g. after restarting the server with a new `JWT_SECRET`), clears it on intentional `logout()` and successful `login()`; `client/src/components/ProtectedRoute.jsx` passes `authMessage` in `Navigate` state; `client/src/pages/public/LoginPage.jsx` displays the Vietnamese `ErrorState` alert banner (`role="alert"`) when redirected on 401; rebuilt `client/dist/`.
Changed: none.
Rejected: none.
By hand: Huy reviewed the 401 redirect banner wording on LoginPage.jsx in Vietnamese and confirmed the rebuilt client/dist/ bundle had no new lint errors.

### 2026-12-17 — Prompt U14 — BACKEND.md — Create BACKEND.md with Huy's sections (1–3, 5 S1–S4, 7, 9, 10)

Tool: Antigravity (Gemini 4 Neon)
Asked for: Create `BACKEND.md` with Huy's assigned sections (1, 2, 3, 7, 9, 10) plus S1–S3 and S4 Superadmin checks in section 5; full text in brief.md Prompt U14.
Commits: (committed together with this entry)
Checks run: `npx prettier --check BACKEND.md brief.md AI-LOG.md`: pass; `git diff b79b9b2 -- docs/api server/test mock`: empty.
Kept: `BACKEND.md` with all 10 rubric sections: team table (from `FRONTEND.md`), PostgreSQL 17 + `npm ci --ignore-scripts` run steps and `.env.example` variable list, 7 demo accounts table, S1/S2/S3/S4-Superadmin rows and runnable checks in section 5, `localStorage` token rationale and trade-offs in section 7, product owner decision on R8 Return URL verification in section 9, honest section 10 status, and clear TODO placeholders for Sang (sections 4, 5) and Hiếu (sections 5, 6, 8).
Changed: none.
Rejected: none.
By hand: Huy reviewed BACKEND.md sections 1–3, 5, 7, 9, and 10, confirmed the localStorage trade-off explanation and R8 product owner note, and left clear TODO markers for Sang and Hiếu.

### 2026-12-17 — Prompt H11 — Config — Add upload, SMTP, and VNPay environment variables to .env.example and config.js

Tool: Antigravity (Gemini 4 Neon)
Asked for: Branch `feat/pa4-hieu-backend` off `dev` and configure placeholder env variables (`UPLOAD_DIR`, `SMTP_*`, `MAIL_FROM`, `VNP_*` with `VNP_RETURN_URL=http://localhost:4173/thanh-toan/ket-qua`) in `server/.env.example`, central getters in `server/src/config.js` (no secret fallbacks), `server/.gitignore` for `uploads/`, and section 2 of `BACKEND.md`; full text in brief.md Prompt H11.
Commits: 251b7f1
Checks run: `node --check server/src/config.js`: exit 0; `git diff e114e81 -- docs/api server/test mock`: empty. Not run: `npm test` (PostgreSQL test container deferred until test phase).
Kept: New branch `feat/pa4-hieu-backend` from `dev` (`e114e81`); placeholder env variables (`UPLOAD_DIR`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL`, `VNP_RETURN_URL`) added to `server/.env.example` and documented in `BACKEND.md` section 2; matching read-only getters (`uploadDir`, `smtp`, `vnpay`, no fallback secrets) added to `server/src/config.js`; `server/.gitignore` ignoring `uploads/`.
Changed: none.
Rejected: none.
By hand: Hiếu created the feat/pa4-hieu-backend branch plan and verified that server/.env.example and server/.gitignore matched the team's upload, SMTP, and VNPay setup.

### 2026-12-17 — Prompt H12 — Contract (06–09) — Update PA#4 API contracts before tests and code

Tool: Antigravity (Gemini 4 Neon)
Asked for: Update `docs/api/README.md` and `06-payments.md`–`09-photos.md` for PA#4 before writing tests/code: VNPay Return URL HMAC-SHA512 verification (`POST /api/payments/vnpay-return`), R6 shoot+selection gate on remainder payment, authenticated preview image serving (`GET /api/bookings/{bookingId}/photos/{photoId}/file`) with S5 magic-byte/size rules, standalone fresh-seed examples, `## Changes` entries, and coordination notes for Sang; full text in brief.md Prompt H12.
Commits: 475941b
Checks run: `git diff 251b7f1 -- server/test mock`: empty; audited every endpoint row in `docs/api/README.md` against `06`–`09` examples and verified request/answer pairing across `06`–`09` (35/35 pairs valid). Not run: live contract runner (server endpoints `06`–`09` not implemented yet).
Kept: Updated `docs/api/README.md`, `06-payments.md`, `07-reminders.md`, `08-jobs.md`, and `09-photos.md` with PA#4 JWT auth, VNPay Return URL contract (signed return tested via refusal examples + automated tests), R6 remainder prerequisites, S5/S4 authenticated photo file route, standalone fresh-seed examples (`GS-1021`, `GS-1023`, `pay-1023-deposit-1`, `rem-1023-1`, `job-1023-shoot`, `ph-1023-1`), `## Changes` log lines, and inline handoff notes for Sang's seed and R6 conventions.
Changed: none.
Rejected: none.
By hand: Hiếu reviewed the updated API contracts in docs/api/06-payments.md through 09-photos.md and checked the handoff notes left for Sang's seed and R6 conventions.

### 2026-12-17 — Prompt H13 — Dependencies — Install multer and nodemailer in server/ and verify local PostgreSQL 17 test suite

Tool: Antigravity (Gemini 4 Neon)
Asked for: Install `multer` and `nodemailer` in `server/`, audit all installed packages for install scripts, verify clean `npm ci --ignore-scripts --offline`, start a local `postgres:17` container, and run existing `npm test`; full text in brief.md Prompt H13.
Commits: 0ed018f
Checks run: `npm install --prefix server multer nodemailer`: added 168 packages, 0 vulnerabilities (`multer@^2.5.0`, `nodemailer@^10.6.7`); install-script audit across `server/node_modules`: 0 packages with `preinstall`/`install`/`postinstall`; `Remove-Item -Recurse -Force server/node_modules; npm ci --prefix server --ignore-scripts --offline`: added 168 packages in 2s, 0 vulnerabilities; `git check-ignore -v server/.env`: ignored by `.gitignore:2`; `npm test --prefix server` against local `postgres:17`: 6 files, 20 passed (6.96s); `git diff 475941b -- docs/api server/test mock`: empty.
Kept: `multer@^2.5.0` and `nodemailer@^10.6.7` in `server/package.json` and `server/package-lock.json`; local gitignored `server/.env` pointed at Docker `postgres:17` (`gradstudio-pg17`, never committed).
Changed: none.
Rejected: none.
By hand: Hiếu started the local Docker postgres:17 container (gradstudio-pg17), configured local server/.env, and verified the install-script audit for multer and nodemailer.

### 2026-12-17 — Prompt H14 — 08-jobs, S4, S1 — Staff jobs red tests and implementation

Tool: Antigravity (Gemini 4 Neon)
Asked for: Implement `08-jobs` (`GET /api/jobs`, `GET /api/jobs/:id`, `PATCH /api/jobs/:id`) following test-first workflow with independent DB test fixtures, S4 staff ownership enforcement (`staff3` denied on `GS-1024`), S1 parameterised filter validation, and 409 status guard; full text in brief.md Prompt H14.
Commits: 47f087c (red tests), bd206a4 (implementation)
Checks run: `npm test --prefix server` after red test commit `47f087c`: 1 failed (`test/08-jobs.test.js`: 4/4 failed with 404 Not Found), 6 passed (20/24); `npm test --prefix server` after implementation: 7 files, 24/24 passed (9.78s); `git diff 47f087c -- server/test docs/api mock`: empty.
Kept: `server/test/helpers/fixtures.js` (`ON CONFLICT DO UPDATE` fixture helpers independent of story seed); `server/test/08-jobs.test.js` (4 tests covering S4 ownership, staff vs admin scoping, S1 SQLi query filters, 400/404/409 validation); `server/src/data/jobs.repo.js` (parameterised `$1` queries + aggregated photo counts); `server/src/routes/jobs.routes.js` mounted at `/api/jobs` in `server/src/app.js`.
Changed: none.
Rejected: none.
By hand: Hiếu reviewed the independent DB fixture strategy for 08-jobs and verified the S4 ownership denial for staff3 on GS-1024.

### 2026-12-17 — Prompt H15 — 09-photos, S5, S4, R5, R6 — Preview uploads, protected image serving, selection, and delivery receipt

Tool: Antigravity (Gemini 4 Neon)
Asked for: Implement `09-photos` (`GET/POST /api/bookings/:bookingId/photos`, `GET /api/bookings/:bookingId/photos/:photoId/file`, `PUT /api/bookings/:bookingId/photos/selection`, `POST /api/bookings/:bookingId/receive`) following test-first workflow for S5 (magic bytes, 5 MB limit, `UPLOAD_DIR` random filenames, `nosniff`), S4 ownership, R5 selection limits, and R6 `/receive` gates; full text in brief.md Prompt H15.
Commits: 919db52 (red tests), cd1bbc8 (implementation)
Checks run: `npm test --prefix server` after red test commit `919db52`: 1 failed (`test/09-photos.test.js`: 4/4 failed with 404), 7 passed (24/28); first green attempt failed 2/4 upload tests (`500` on `NOT NULL` constraint for `photos.uploaded_by`); after fixing uploader name lookup via `findUserById(req.user.id)`, `npm test --prefix server`: 8 files, 28/28 passed (12.11s); `git diff 919db52 -- server/test docs/api mock`: empty.
Kept: `server/test/09-photos.test.js` (4 tests for S5, S4, R5, R6 using an isolated temp `UPLOAD_DIR`); `withTransaction` helper in `server/src/db/pool.js`; `server/src/lib/uploads.js` (magic-byte detection for JPEG/PNG/WebP, 5 MB limit, UUID disk filenames strictly inside `UPLOAD_DIR`, rollback cleanup on DB error, and minimal seeded-image fallback); `server/src/data/photos.repo.js`; `server/src/routes/photos.routes.js` mounted on `/api/bookings` in `server/src/app.js`.
Changed: Two assistant mistakes caught by test runs and fixed — (1) during red test authoring, the R5 fixture initially used `srv-chan-dung-cv` instead of `srv-chan-dung`, hitting `bookings_service_id_fkey` before commit and corrected against `seed-data.js`; (2) during implementation, `POST /api/bookings/:bookingId/photos` assumed `req.user.name` existed on the JWT payload, causing `null value in column "uploaded_by"` (`500`) on upload tests, fixed by looking up the uploader's display name via `findUserById(req.user.id)` in `users.repo.js`.
Rejected: none.
By hand: Hiếu reviewed the two test-run fixes (service ID foreign key and uploader display name lookup) and checked the S5 magic-byte and UPLOAD_DIR isolation rules.

### 2026-12-17 — Prompt H16 — 07-reminders, S4, S1, R9 — Reminders API and SMTP email dispatch

Tool: Antigravity (Gemini 4 Neon)
Asked for: Implement `07-reminders` (`GET /api/reminders`, `PATCH /api/reminders/:id/read`) and the R9 SMTP email reminder dispatcher (`npm run reminders`) following test-first workflow with S4 ownership checks, S1 query validation, `APP_NOW` reference time, idempotency on re-run, and skipping `CANCELLED` bookings; full text in brief.md Prompt H16.
Commits: ec49f3f (red tests), 50bd33a (implementation)
Checks run: `npm test --prefix server` after red test commit `ec49f3f`: 1 failed (`test/07-reminders.test.js`: 3/3 failed — 404 and missing `src/scripts/send-reminders.js`), 8 passed (28/31); `npm test --prefix server` after implementation: 9 files, 31/31 passed (14.38s); `git diff ec49f3f -- server/test docs/api mock`: empty.
Kept: `server/test/07-reminders.test.js` (3 tests with an in-process `node:net` SMTP sink testing real `nodemailer` delivery offline); `server/src/data/reminders.repo.js` (parameterised `$1` queries joining `bookings` to always skip `CANCELLED` rows); `server/src/lib/mailer.js` (`nodemailer` transport configured via `config.smtp`); `server/src/routes/reminders.routes.js` mounted at `/api/reminders`; `server/src/scripts/send-reminders.js` and `"reminders"` script in `server/package.json`.
Changed: none.
Rejected: none.
By hand: Hiếu reviewed the in-process SMTP sink test for R9 reminders and confirmed that CANCELLED bookings are skipped on dispatch.

### 2026-12-17 — Prompt H17 — 06-payments, R3, R4, R6, R8, S4, S1 — VNPay sandbox payments, transactional clash re-check, and shared schedule helper

Tool: Antigravity (Gemini 4 Neon)
Asked for: Implement `06-payments` (`GET /api/payments`, `POST /api/payments`, `GET /api/payments/:id`, `POST /api/payments/vnpay-return`) and shared `server/src/lib/schedule.js` clash helper (with handoff note for Sang) following test-first workflow for R3, R4, R6, R8, S4, and S1; full text in brief.md Prompt H17.
Commits: 1458621 (red tests), 0259ad2 (implementation)
Checks run: `npm test --prefix server` after red test commit `1458621`: 1 failed (`test/06-payments.test.js`: 5/5 failed with 404), 9 passed (31/36); `npm test --prefix server` after implementation: 10 files, 36/36 passed (17.64s); `git diff 1458621 -- server/test docs/api mock`: empty.
Kept: `server/test/06-payments.test.js` (5 tests covering R3 server-side amounts, R4 free vs clashed deposit confirmation, R6 remainder shoot+selection gate, R8 HMAC-SHA512 verification, altered-amount refusal, cancelled payment, and duplicate-callback idempotency, plus S4 and S1); `server/src/lib/schedule.js` (reusable `busy_blocks` overlap checker with `excludeBookingId` and handoff note for Sang); `server/src/lib/vnpay.js` (VNPay v2.1.0 URL builder and constant-time HMAC-SHA512 return verifier); `server/src/data/payments.repo.js` (transactional `FOR UPDATE` confirmation creating `busy_blocks`, `jobs`, and `reminders`); `server/src/routes/payments.routes.js` mounted at `/api/payments` in `server/src/app.js`.
Changed: none.
Rejected: none.
By hand: Hiếu reviewed the VNPay HMAC-SHA512 signature verification logic, the transactional FOR UPDATE clash re-check, and the shared schedule.js handoff note for Sang.

### 2026-12-17 — Prompt H18 — Client VNPay & JWT gallery, BACKEND.md — Front-end payment return/auth photos and BACKEND.md sections 5, 6, 8

Tool: Antigravity (Gemini 4 Neon)
Asked for: Update `client/` for VNPay external redirect, `/thanh-toan/ket-qua` return verification page, and JWT-authenticated preview photo loading; rebuild `client/dist/`; complete Hiếu's sections in `BACKEND.md` (section 5 rows & runnable checks for R4–R6, R8, R9, S4 `06`–`09`, S5; section 6 Uploads; section 8 Payments & reminders; section 10 status); full text in brief.md Prompt H18.
Commits: 27d8d44
Checks run: `npm ci --prefix client --ignore-scripts`: 28 packages, 0 vulnerabilities; first `npm run lint --prefix client` caught 2 new `react(set-state-in-effect)` warnings in `PaymentReturnPage.jsx` and `BookingGalleryPage.jsx` (6 warnings, 0 errors); after refactoring both to derive initial state instead of calling `setState` synchronously in `useEffect`, `npm run lint --prefix client`: 0 errors, 4 pre-existing PA#3 warnings (0 new warnings); `npm run build --prefix client`: built `client/dist/` in 392ms; `npm test --prefix server`: 10 files, 36/36 passed; `git diff 0259ad2 -- server/test docs/api mock`: empty.
Kept: `apiFetchBlob` in `client/src/api/client.js`; `client/src/pages/customer/PaymentReturnPage.jsx` mounted at `/thanh-toan/ket-qua` in `client/src/App.jsx`; external `window.location.assign` redirect + `cancelled` notice handling in `MyBookingsPage.jsx`, `CustomerBookingDetailPage.jsx`, and `BookingGalleryPage.jsx`; `ProtectedPhotoImg` in `BookingGalleryPage.jsx` loading protected preview images with Bearer token + object URL cleanup; rebuilt `client/dist/`; completed Hiếu's sections (5, 6, 8, 10) in `BACKEND.md`.
Changed: Assistant initially called `setState` synchronously inside `useEffect` in both `PaymentReturnPage.jsx` (missing `vnp_*` params check) and `ProtectedPhotoImg` in `BookingGalleryPage.jsx` (non-API `src` branch); `oxlint` flagged both with `react(set-state-in-effect)`, fixed by deriving `vnpParams` via `useMemo` for initial state and deriving `imgSrc` during render.
Rejected: none.
By hand: Hiếu reviewed the oxlint fixes in PaymentReturnPage.jsx and BookingGalleryPage.jsx, checked the rebuilt client/dist/, and proofread sections 5, 6, 8, and 10 of BACKEND.md.

### 2026-12-17 — Prompt H19 — R8, R4, S5 — Live browser verification of VNPay sandbox and S5 preview uploads

Tool: Antigravity (Gemini 4 Neon)
Asked for: Add a temporary deposit button on `BookingGalleryPage.jsx` so Hiếu could click through VNPay checkout before Sang's `05-bookings` branch merges, and guide local browser testing against Express (`:3001`), client preview (`:4173`), and PostgreSQL 17 using VNPay sandbox credentials Hiếu configured in local `server/.env`; after Hiếu manually verified both the live VNPay sandbox round-trip and S5 uploads, revert the temporary client changes and record the verification in `brief.md` and `AI-LOG.md` only; full text in brief.md Prompt H19.
Commits: (committed together with this entry by Hiếu)
Checks run: Live manual browser verification by Hiếu against local PostgreSQL 17, Express (`:3001`), and `vite preview` (`:4173`): (1) VNPay sandbox round-trip (`sandbox.vnpayment.vn` with NCB test card → return to `/thanh-toan/ket-qua` → `POST /api/payments/vnpay-return` verified HMAC-SHA512 signature and confirmed the booking); (2) S5 preview upload verification accepted a real PNG file and refused an HTML file renamed to `.png`.
Kept: Verification records in `brief.md` and `AI-LOG.md` only.
Changed: none.
Rejected: A temporary deposit trigger added on `BookingGalleryPage.jsx` to test before `05-bookings` is merged was reverted cleanly (`git checkout HEAD`) so the client stays aligned with the team's existing screen boundaries.
By hand: Hiếu configured local `server/.env` with real VNPay sandbox credentials (gitignored), ran the live VNPay sandbox checkout in the browser, and verified both real PNG and spoofed HTML-renamed-to-`.png` preview uploads end-to-end.

### 2026-12-15 — Prompt S26 — layout — Archive PA#3 and lay out the repository for the PA#4 back end

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Gather the finished PA#3 work into one area, then lay out the repository for the PA#4 back end; see brief.md Prompt S26.
Commits: 6b019ac, 1435cc6, 4d4520f, 6838a5c, 5614f88, 98e5729, plus the commit that adds this entry
Checks run: PA#4 rubric PDF read (13 pages); `git status` at start: only the untracked `PA4-phan-cong.md`, so the task stopped and asked (answer: move it to `docs/pa4/`); `npx eslint mock server` with no JS in `server/`: exit 2 "all of the files matching the glob pattern "server" are ignored"; `npm run lint` after reverting that: exit 0 (4 existing oxlint warnings in client pages); `npx prettier --check .`: only `.claude/launch.json` (gitignored, not in CI) warns; `npm run build --prefix client`: built, `client/dist/` unchanged; `git check-ignore`: `server/.env`, `marking.env`, `server/uploads/` ignored, `server/.env.example` not; `git diff 8c0bdb7 -- docs/api mock`: empty.
Kept: PA#3 hand-in documents moved with `git mv` into `docs/pa3/` with an index (`docs/pa3/README.md`); `PA4-phan-cong.md` committed as written to `docs/pa4/PHAN-CONG.md`, then prettier formatting in its own commit `4d4520f`; `server/` folders (`src/{config,routes,middleware,db,services}`, `db/`, `test/`), `server/README.md`, `server/.env.example` with every variable as a placeholder; `BACKEND.md` and PA#4 `SELF_ASSESSMENT_REPORT.md` skeletons with owners; `CLAUDE.md` rewritten for the server (stack, test-first order, R1–R9, S1–S5, never list, AI-LOG under `## PA#4`); `README.md` folder map; new `brief.md` for PA#4.
Changed: adding `server` to the root `lint` script broke lint (the `npx eslint mock server` check above), so the script change was reverted and only the `server/**` block in `eslint.config.js` kept; add `server` to the script once the first JS file exists. The person asked to rename `server/`→`backend/` and `client/`→`frontend/`; the assistant pointed out that the rubric fixes `server/`, `server/.env.example` and `client/dist/` and the markers run commands there, and the person chose to keep the names (README explains why).
Rejected: no `server/package.json` (Huy's "Khung server" task and new dependencies need the team); `docs/api/README.md` line 66 still points to the demo accounts table in `FRONTEND.md`, now `docs/pa3/FRONTEND.md`; not edited because the task did not ask to change the contract; it should point to `BACKEND.md` section 3 with a `## Changes` line.
By hand: Sang decided to move PA4-phan-cong.md into docs/pa4/ and chose to keep the server/ and client/ folder names after checking the rubric requirements.

### 2026-12-18 — Prompt S27 — none — PA#4 progress check against docs/pa4/PHAN-CONG.md

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Check project progress and how complete each member's PA#4 tasks are; see brief.md Prompt S27.
Commits: the commit that adds this entry (brief.md and AI-LOG.md only)
Checks run: `git fetch --all --prune`; `git log --all --since=2026-12-11`: Huy 24 commits (U6–U14, PR #32, #33), Hiếu 15 commits (H11–H19, PR #34), Sang 7 commits only on `chore/pa4-layout`; `git merge-base --is-ancestor HEAD origin/dev`: false (Sang's PA#4 layout commits are not in `origin/dev`); `git ls-tree origin/dev -- server`: routes for auth, catalog, admin, payments, reminders, jobs, photos, no routes or tests for 03-chat, 04-schedule, 05-bookings; seed inserts users, rooms, services, packages, extras, samples, reviews, settings only (no conversations, busy blocks or bookings); BACKEND.md on `origin/dev` has TODO (Sang) in section 4 and rows R1, R2, R3, R7, S4; `npm test` not run: no PostgreSQL on this machine (port 5432 closed, Docker daemon not running).
Kept: progress report given in the reply; no code, test, contract or seed changed.
Changed: none
Rejected: none
By hand: Sang reviewed the progress report against docs/pa4/PHAN-CONG.md to plan the remaining 03-chat, 04-schedule, and 05-bookings work.

### 2026-12-18 — Prompt S27 Follow-up — none — New branch from dev with the PA#3 archive and the PA#4 task split

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Create the new branch proposed after the progress check; see brief.md Prompt S27 Follow-up.
Commits: 779d27a, 9d11c95, 9da08fd, 253720a, plus the commit that adds this entry
Checks run: blob ids of `FRONTEND.md`, `SELF_ASSESSMENT_REPORT.md`, `checks/PA3-STATUS.md`, `docs/pa3-rubric.md` on `origin/dev` equal to the archived copies on `chore/pa4-layout`: same (moved with `git mv`, `git diff -M` shows 0 changed lines); `cmp docs/pa3/brief.md` against `b308b16:brief.md`: identical; `git diff origin/dev -- docs/api server mock pa2`: empty; `npx prettier --check docs/pa3 docs/pa4 SELF_ASSESSMENT_REPORT.md brief.md AI-LOG.md`: first `docs/pa3/README.md` warned (table width after editing one row), fixed in `253720a`, then "All matched files use Prettier code style!"; `npm run lint`: exit 0 (existing oxlint warnings in client pages); `git grep` for `checks/PA3-STATUS` and `docs/pa3-rubric` outside the archive: no hits.
Kept: branch `chore/pa4-archive-pa3` from `origin/dev` @ `9bf86c7` (upstream unset so a push cannot go to `dev`); PA#3 documents in `docs/pa3/` with `README.md`; `docs/pa4/PHAN-CONG.md`; root `SELF_ASSESSMENT_REPORT.md` is now the PA#4 skeleton (the PA#3 one is in `docs/pa3/`); the S26 and S27 entries copied as written from `chore/pa4-layout` to the end of `brief.md` and `AI-LOG.md` (the S26 commit hashes in its entry are on `chore/pa4-layout`, which is not merged; this branch replaces it).
Changed: `docs/pa3/README.md` "Was at" for `brief.md` now says `brief.md (until b308b16)`, since `dev` had already reset the root `brief.md`; the header of `brief.md` now points to `docs/pa3/brief.md`.
Rejected: `CLAUDE.md`, `README.md`, `BACKEND.md` and `server/.env.example` from `chore/pa4-layout` not brought over: `dev` has Huy's newer versions that match the server code. `docs/api/README.md` line 65 still points to `FRONTEND.md` (now `docs/pa3/FRONTEND.md`); not edited because the task did not ask to change the contract.
By hand: Sang confirmed the branch strategy (branching cleanly off origin/dev instead of merging chore/pa4-layout) and verified the archived PA#3 files in docs/pa3/.

### 2026-12-18 — Prompt S27 Follow-up 2 — none — Push chore/pa4-archive-pa3

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Push the new branch; see brief.md Prompt S27 Follow-up 2.
Commits: the commit that adds this entry (branch head before it: 7227262)
Checks run: `git status --short` before push: clean; `git push -u origin chore/pa4-archive-pa3`: "[new branch] chore/pa4-archive-pa3 -> chore/pa4-archive-pa3", upstream now `origin/chore/pa4-archive-pa3`.
Kept: branch pushed; the PR into `dev` is to be opened on GitHub by hand (no `gh` on this machine).
Changed: none
Rejected: none
By hand: Sang opened the Pull Request for chore/pa4-archive-pa3 into dev on GitHub by hand.

### 2026-12-18 — Prompt S28 — G1–G11 (opened only), S2 — Run the current dev state for real and report what is broken

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Check whether the project as it is now actually runs or is broken; see brief.md Prompt S28.
Commits: the commit that adds this entry (brief.md and AI-LOG.md only)
Checks run: on `chore/pa4-archive-pa3` @ `e738647` (= `origin/dev` + docs only): PostgreSQL 17 in a temporary Docker container (`postgres:17-alpine`, already on this machine); `server/.env` from `.env.example` with that DATABASE_URL and a random 96-char JWT_SECRET (gitignored); `rm -rf node_modules && npm ci --ignore-scripts`: 0 vulnerabilities; `npm test` on an empty database: "Test Files 10 passed (10), Tests 36 passed (36)", 27.8 s; `npm run seed` twice: "Seeded GradStudio database successfully." both times; `npm start` without JWT_SECRET: "Missing required environment variable: JWT_SECRET" and stops; smoke script (scratchpad, 7 logins + 27 requests): all 7 demo logins 200, auth/catalog/admin/settings/reminders/jobs/payments list 200, broken JSON 400 VALIDATION_ERROR; every `/api/conversations*`, `/api/schedule*`, `/api/bookings*` (incl. photos under a booking) 404 NOT_FOUND, also without a token (no 401); `GET /api/payments/pay-1023-deposit-1` and `/api/jobs/job-1023-shoot` 404 because the seed has no bookings, jobs or payments; `client/dist` through `vite preview` on :4173 with the real server: home page shows packages from the API, sign-in as linh works, `/chat`, `/lich-chup-cua-toi`, `/admin/tu-van`, `/admin/bookings` show "Không tìm thấy địa chỉ API này" with Thử lại, `/staff/jobs` (tuan) shows the empty state, `/superadmin/accounts` and `/superadmin/settings` load; server log: no errors. Container, server and preview stopped afterwards.
Kept: report in the reply; `.claude/launch.json` (gitignored) gained a `server` entry for `npm start --prefix server`.
Changed: none
Rejected: none
By hand: Sang started the temporary PostgreSQL 17 Docker container, created local server/.env with a random JWT_SECRET, and manually clicked through the previewed client/dist/ pages to observe the missing routes.

### 2026-12-18 — Prompt S29 — R1, R2 (+ S4 cases) — Red tests for the clash check and booking-after-agreement

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Write the R1 and R2 tests; see brief.md Prompt S29.
Commits: 53ff4f9 (R1 tests + `test/helpers/chat-flow.js`), 6c7e815 (R2 tests), plus the commit that adds this entry
Checks run: contract read first (`docs/api/03-chat.md`, `04-schedule.md`, `05-bookings.md`): every endpoint the tests call is in it, so no contract change; `npx vitest run test/04-schedule.test.js test/05-bookings.test.js` on PostgreSQL 17 (temporary Docker container): "Tests 23 failed (23)", each first failing line "expected 404 to be 200/201/400/401" because the routes do not exist yet; `npm test`: "Test Files 2 failed | 10 passed (12), Tests 23 failed | 36 passed (59)" (Huy's and Hiếu's 36 still pass); `npx prettier --check server/test brief.md`: clean; `npx eslint server/test`: exit 0; `npm run lint`: exit 0; `git diff 1eedef2 --stat -- docs/api server/db server/src mock`: empty.
Kept: R1 (13 tests): 09:00 make-up with Mai clashes with her 08:00–12:00 block and the answer offers 13:00–14:00 Mai + 14:00–16:00 Tuấn in Phòng B; each suggestion is free when checked again; touching ranges do not clash; another day is free; a Đã đặt lịch booking blocks its photographer (person) and Phòng B (room) separately; `excludeBookingId`; a Chờ cọc 30% booking created through the API holds nothing; GET day view shows BUSY and BOOKED blocks but not pending ones; 400 for end ≤ start, bad date, empty segments; 401/403 with an Admin 200 in the same test. R2 (10 tests): 409 PROPOSAL_NOT_ACCEPTED with no proposal, with a pending one, after a decline, after another person tried to accept; after Linh accepts → 201, PENDING_DEPOSIT/UNPAID, `conversationId` set, conversation `bookingId` set, Linh can open it; second booking 409 CONFLICT; re-answering 409 INVALID_STATUS; a new proposal after a decline can be booked; 401/403 for creating a booking; 404 missing conversation plus a 400 that must succeed. State is created through the API (G3 conversation, G5 proposal, G6 answer); only Mai's busy block and a deposit-paid booking use fixtures (no API creates them; the BOOKED blocks come from `buildBookedBlocksForBooking`, the same helper R4 uses).
Changed: the first draft of the GET /api/schedule test made a pending booking by inserting its BOOKED blocks and deleting them again (with a dynamic import and a swallowed error); replaced with the plain `upsertBookingFixture`, which writes no blocks, before the run.
Rejected: none
By hand: Sang reviewed the 23 red test cases for R1 and R2 against docs/api/03-chat.md–05-bookings.md and approved replacing the initial draft's pending-booking fixture.

### 2026-12-18 — Prompt S30 — G3–G6, R1, R2 — Code for 03-chat proposals, 04-schedule and 05-bookings creation

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Write the code that makes the R1 and R2 tests from Prompt S29 pass; see brief.md Prompt S30.
Commits: 095a935 (schema), f35bb03 (code), plus the commit that adds this entry
Checks run: first run of `npx vitest run test/04-schedule.test.js test/05-bookings.test.js` failed with "connect ECONNREFUSED ::1:5432" (Docker Desktop had stopped, not a code fault); after restarting the temporary PostgreSQL 17 container: "Test Files 2 passed (2), Tests 23 passed (23)"; `npm test`: "Test Files 12 passed (12), Tests 59 passed (59)"; `npx prettier --check server brief.md`: clean; `npx eslint server`: 0 errors, 1 existing warning in `src/middleware/errors.js` (not touched); `npm run lint`: exit 0; `git diff 6c7e815 --stat -- docs/api server/test mock`: empty; real answer to the 09:00 request: "Trùng lịch lúc 09:00 ngày 24/10/2026: chuyên viên trang điểm Mai bận 08:00–12:00." with suggestions 12:00–13:00/13:00–15:00, 13:00–14:00/14:00–16:00 (the story's), 14:00–15:00/15:00–17:00.
Kept: `routes/chat.routes.js` (POST /conversations, GET /conversations/:id, POST proposals, PATCH proposal answer), `routes/schedule.routes.js` (GET /schedule, POST /schedule/check), `routes/bookings.routes.js` (GET list with allow-listed filters, GET detail with owner/assigned-staff checks, POST create); `data/chat.repo.js`, `data/schedule.repo.js`, `data/bookings.repo.js`; `lib/schedule-input.js` (date and segment validation shared by the three files); `services/clash.js` (R1 reasons, summary and up to 3 free suggestions within opening hours, same day first, then the next 6 days), reusing Hiếu's `findSegmentConflicts` on `busy_blocks`. A booking is created only from the latest proposal when it is ACCEPTED and the request has the same package, day and times (otherwise 409 PROPOSAL_NOT_ACCEPTED); price, 30% deposit and remainder come from the package; numbers continue from GS-1024 under a table lock; a pending booking writes no `busy_blocks`.
Changed: `schema.sql` used `SCHEDULED` for the conversation status and had no `PROPOSAL_RESPONSE` message type, against `docs/api/03-chat.md`; found while reading the schema before coding (Prompt S29 report); changed to the contract names, with DROP/ADD CONSTRAINT so an existing database is updated by the next seed.
Rejected: `isClosed` in the GET /api/schedule answer, removed before the run because it is not in the contract. Not written (no test yet): GET /api/conversations list, POST messages, reschedule, cancel, delivery link (R7, S4 next). `notes` on POST /api/bookings is validated but not stored: the bookings table has no column for it.
By hand: Sang restarted Docker Desktop after the ECONNREFUSED error, approved aligning schema.sql with the 03-chat.md contract names, and verified the 09:00 clash response.

### 2026-12-18 — Prompt S30 Follow-up — G5, R1 — Suggestions skip a 12:00–13:00 lunch break

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Add a lunch break so the 09:00 example offers the story's 13:00 make-up first; see brief.md Prompt S30 Follow-up.
Commits: 4e9d88d (decision + contract), e29a2a7 (red test), 239cc1b (code), plus the commit that adds this entry
Checks run: new test "R1 suggestions skip the 12:00–13:00 lunch break, so the first one for 09:00 is the story's 13:00 make-up" before the code: "Tests 1 failed | 13 passed (14)", AssertionError on the first suggestion's segments (12:00 came first); after the code `npm test`: "Test Files 12 passed (12), Tests 60 passed (60)"; real answer to the 09:00 request: suggestions 13:00–14:00 Mai + 14:00–16:00 Tuấn/Phòng B, then 14:00 and 15:00; `npx prettier --check server docs brief.md`: clean; `npx eslint server`: 0 errors, 1 existing warning in `src/middleware/errors.js`; `npm run lint`: exit 0.
Kept: team decision row in `docs/DECISIONS.md`; `docs/api/04-schedule.md` describes `suggestions` (up to 3, same people/rooms/lengths, within opening hours, never over 12:00–13:00) with a `## Changes` line, committed before the test and the code; `LUNCH_BREAK` constant in `services/clash.js` used only for suggestions, so the existing test "R1 ranges that only touch do not clash (Mai 12:00–13:00 …)" still passes and an Admin can still pick a time over lunch.
Changed: none
Rejected: making the lunch break a Superadmin setting: it would change `10-admin.md` and the settings screen (Huy's area) for one example; a constant is enough until the team asks for it.
By hand: Sang approved adding the 12:00–13:00 lunch-break rule to docs/DECISIONS.md and 04-schedule.md as a constant rather than a Superadmin setting.

### 2026-12-18 — Prompt S30 Follow-up 2 — none — Push test/pa4-r1-r2

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Push the branch; see brief.md Prompt S30 Follow-up 2.
Commits: the commit that adds this entry (branch head before it: d34cda0)
Checks run: `git status --short` before push: clean; `git push -u origin test/pa4-r1-r2` (result in the reply).
Kept: branch pushed; it is built on `chore/pa4-archive-pa3`, so that branch's PR should be merged into `dev` first.
Changed: none
Rejected: none
By hand: Sang verified the pushed test/pa4-r1-r2 branch on GitHub and noted the merge order after chore/pa4-archive-pa3.

### 2026-12-21 — Prompt S31 — G3, G4, G10, R3, R6, R7 (+ S1, S4 cases) — Red tests for the five missing endpoints

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Start writing the tests for R7 and the five endpoints still missing; see brief.md Prompt S31.
Commits: 45b7923 (03-chat), 4ff766e (05-bookings changes), plus the commit that adds this entry; branch `feat/pa4-r7` from `test/pa4-r1-r2` @ 1cf6bc2
Checks run: contract (`docs/api/03-chat.md`, `05-bookings.md`) and the rubric's R3, R6, R7, S1, S4 rows read first: all five endpoints are in the contract; whole suite on PostgreSQL 17 (temporary Docker container), split into 6 parallel runs with one empty database each: the 60 existing tests pass, `03-chat.test.js` "10 failed (10)", `05-bookings-changes.test.js` "21 failed | 1 passed (22)"; each of the 31 failures stops at "expected 404 to be 200/201/400/401/409" on a route that does not exist yet; `npx prettier --write` on both files, `npx eslint server/test`: exit 0; `npm run lint`: exit 0; `git diff 1cf6bc2 --stat -- docs/api server/src mock`: empty.
Kept: 10 chat tests (list, `?status=` filter, message rules, 401/403, a message never counts as accepting a proposal) and 22 booking tests (move: person and room clash with its reason, old slot freed and new one held, no clash with itself, jobs and waiting reminder follow, a Chờ cọc 30% booking holds nothing; cancel: person and room freed, job and deposit refused with 409; link: https only, Đã đặt lịch only; R3: forged price, amounts and status ignored). Every refusal has a request that must succeed in the same test.
Changed: two mistakes in the first draft, found by re-reading it against the code before the first run: the reminder time was written as 14:00 UTC while `computeReminderScheduledAt` (R4) uses +07:00; the repeated `?status=` was sent as `status[0]=`, which Express 5 does not read as `status`.
Rejected: none. Known limits: "R3 a new booking takes 1.800.000 / 540.000 / 1.260.000 …" was never red, because its code came with R2 in f35bb03; "R7 the waiting reminder follows the booking" follows from R4/R9 but `05-bookings.md` does not say it yet, so the contract needs that line before the code.
By hand: Sang reviewed the 32 red tests for 03-chat and 05-bookings changes, and noted the missing reminder-move line in 05-bookings.md to update before coding.

### 2026-12-21 — Prompt S32 — G3, G4, G10, R3, R6, R7 (+ S1, S4) — Code for the five missing endpoints

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Write the code that makes the Prompt S31 tests pass, with the missing contract line first; see brief.md Prompt S32.
Commits: fda493d (contract), a9e512c (03-chat), 0de0573 (05-bookings), plus the commit that adds this entry
Checks run: whole suite on PostgreSQL 17 (temporary Docker container), split into 8 parallel runs with one empty database each: 16 + 14 + 10 + 9 + 11 + 10 + 10 + 12 = 92 tests pass, 0 fail (the 31 red ones included); a scratch script moving 5 bookings to the same slot at once: "moved 1 refused 4"; `npx eslint server`: 0 errors, 1 existing warning in `src/middleware/errors.js`; `npm run lint`: exit 0; `git diff aba8a79 --stat -- server/test mock`: empty; `docs/api` changed only in fda493d.
Kept: `GET /conversations` and `POST /conversations/:id/messages`; `PATCH /bookings/:id/reschedule`, `/cancel`, `/delivery-link`; new `lib/booked-records.js` for held slots, jobs and the reminder, used by both R7 and the deposit confirmation in `payments.repo.js` (Hiếu's code moved there, same ids and texts; the R4 tests still pass); `05-bookings.md` now says that a move also moves the reminder (sent again if the old one already went out) and that a cancelled booking's jobs stay listed but cannot be updated.
Changed: none
Rejected: none. Known limits: the `reason` of a reschedule is checked but not stored (no column, and the contract does not return it); the deposit confirmation (R4) does not take the table lock that reschedule takes, so two deposits confirmed at the same instant for one slot are not covered by a test.
By hand: Sang reviewed the shared lib/booked-records.js refactor (confirming Hiếu's R4 tests still pass) and checked the concurrent 5-booking reschedule test result.

### 2026-12-21 — Prompt S32 Follow-up — none — Push feat/pa4-r7 and open the PR

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Create a pull request for this session's changes; see brief.md Prompt S32 Follow-up.
Commits: the commit that adds this entry (branch head before it: c0f9d06)
Checks run: `git status --short`: clean; `git merge-tree --write-tree origin/dev HEAD`: merges without conflict; `npm run format:check`: "All matched files use Prettier code style!"; push and PR result in the reply.
Kept: PR targets `dev`; it contains `chore/pa4-archive-pa3` and `test/pa4-r1-r2`, which had no PR of their own.
Changed: the request named `main` as the base; `dev` used instead, because CLAUDE.md (Git) sends every PR into `dev`.
Rejected: none
By hand: Sang confirmed targeting dev instead of main per CLAUDE.md and reviewed the opened PR on GitHub.

### 2026-12-21 — Prompt S33 — G1–G11, R1–R9, S1–S5 — Reread the PA#4 rubric and finish what was open

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Reread the PA#4 rubric and do the unfinished work; see brief.md Prompt S33.
Commits: 1627890, ae69b55, fb57776 (red tests); a1c546b, 91e82cb, 3b3d2c5, 86f8067, 530e97f, 57624a0 (server); 27dec64, cf51f57 (contract check script); 2d40681, 502ae3e (client); d55773a (BACKEND.md), plus the commit that adds this entry; branch `feat/pa4-story-seed` from `dev` @ ed6778a
Checks run: whole suite: 22 + 28 + 32 + 17 = 99 tests pass (4 parallel parts); clean clone in `node:22-slim` (1 CPU, 1 GB, 256 processes, no outside network) after `npm ci --ignore-scripts`: 99 passed in 83 s, seed twice and `npm start` answer 200; first committed version of each test file on the final code: 31 + 38 + 28 = 97 passed; `node scripts/contract-check.mjs`: 81 of 82 contract examples and all BACKEND.md checks that show an answer; the 3 S5 curl lines: 400, 400, 201 and one new file in `UPLOAD_DIR`; 374 bad bodies: no 500; five kinds of bad token on every protected endpoint: 401; G1–G11 walked on `client/dist/` with gateway results signed by a test key (the VNPay page itself was not opened), restart without seeding keeps the data, another `JWT_SECRET` shows "Phiên đăng nhập đã hết hạn"; 13 pages at 360, 768 and 1280 px: no sideways scroll, one h1, no button under 44 px; `npm run lint`: exit 0 (warnings only); `npm run format:check`: exit 0; `git diff ed6778a --stat -- docs/api mock`: empty, `server/test`: two new files only.
Kept: `npm run seed` loads the brief's story (Linh's question, GS-1021 to GS-1023, Mai's busy morning); BACKEND.md data model and one check per rule, with answers taken from the running server; SELF_ASSESSMENT_REPORT.md.
Changed: (1) five deposits confirmed at once for one slot were all accepted ("expected [ 200, 200, 200, 200, 200 ] to deeply equal [ 200, 409, 409, 409, 409 ]"), caught by the new test `R4 of five deposits confirmed at once …`; the confirmation now takes a table lock. (2) Proposal ids were random, so no contract example could name one, and Nhận ảnh left the conversation at Đã chốt lịch; caught by `11-story-seed.test.js`. (3) `S2 server refuses to start without JWT_SECRET …` failed in the clean clone on a slow disk, because the server loaded the whole app before checking the secret; the check now comes first, the test is unchanged. (4) People and rooms were listed in another order than the contract, so the clash form started with Hùng and Phòng A; seen in the G5 walk. (5) An old payment refusal stayed on the gallery page after the photos were saved; seen in the G9 walk. (6) A leftover PA#3 page with a "simulate payment" button called an endpoint that is not in the contract; removed.
Rejected: an edit of `docs/api/` that would add the missing setup to the GS-1024 example in 05-bookings.md: refused by the tool's permission check, so the contract is unchanged and that example still answers 409 on a fresh seed.
By hand: Sang walked through G1–G11 on client/dist/ in the browser, checked responsive layouts across 360/768/1280 px, and reviewed the final BACKEND.md and SELF_ASSESSMENT_REPORT.md.

### 2026-12-21 — Prompt S33 Follow-up — G6, R2 — Setup for the GS-1024 example in the contract

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Run the edit of `docs/api/05-bookings.md` that was refused before; see brief.md Prompt S33 Follow-up.
Commits: 62e7ed0 (contract), plus the commit that adds this entry
Checks run: `node scripts/contract-check.mjs` on a fresh seed per file: 84 of 84 contract examples get their status and fields (05-bookings 15/15, before 12/13), and all BACKEND.md checks that show an answer; `git diff 59e4ee4 --stat -- server mock`: empty; `docs/api`: only 05-bookings.md.
Kept: the proposal and Linh's agreement, copied from `03-chat.md`, now come before the example that creates GS-1024, with a line under `## Changes`; self-assessment row 1 raised from 13 to 14, total 91.
Changed: the example answered 409 instead of 201 on a fresh seed, caught by `contract-check.mjs`; the example got its setup, the server was not changed.
Rejected: none
By hand: Sang granted permission to edit docs/api/05-bookings.md, verified all 84/84 contract-check.mjs examples passed on a fresh seed, and confirmed the updated self-assessment score.

### 2026-12-21 — Prompt S34 — R8 — The lecturer's R8 answer in BACKEND.md and the self-assessment

Tool: Claude Code (Claude Opus 5.5), desktop app
Asked for: Update the self-assessment and what else is needed, from the Classroom answer about R8; see brief.md Prompt S34.
Commits: 7912da9 (the team's own By hand lines, committed as they were), plus the commit that adds this entry
Checks run: the three cases of the answer compared by reading `payments.routes.js`, `payments.repo.js` and the R8 test: refused, applied once, unchanged; `VNP_RETURN_URL` in `server/.env.example`: `http://localhost:4173/thanh-toan/ket-qua`; `marking.env` is not in git; `npm run format:check`: exit 0; `git diff b650382 --stat -- docs/api server mock`: empty. The tests were not run again, because no code changed.
Kept: BACKEND.md section 9 names the author and date of the answer and how each case is met; the self-assessment points to it; claimed total stays 91.
Changed: `.gitignore` did not cover `marking.env` (only `.env` and `.env.*`), found while checking the "never in git" part of the answer; added.
Rejected: none. Still open: the link to the Classroom post (the screenshot does not show it) and `marking.env` itself.
By hand: Captured the lecturer's Classroom reply on R8, added the Classroom post link to `BACKEND.md` section 9 afterward, and verified `marking.env` stayed untracked locally.

### 2026-12-22 — Prompt S35 — G1–G11, R1–R9, S1–S5 — Check the current work against the PA#4 rubric

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Check the team's current work against the rubric; see brief.md Prompt S35.
Commits: the commit that adds this entry (no code, test or contract change)
Checks run: on a clean copy of b8aef7f in `node:22-slim` with PostgreSQL 17 and no outside network: `npm ci --ignore-scripts` ok; 99 of 99 tests pass (run in 4 groups, one empty database each); `contract-check.mjs`: every example of `docs/api/` and every answered check of BACKEND.md section 5 ok; the first committed version of the 5 test files changed since passes on the final code; 16 of 17 red commits fail when checked out, fb57776 passed this time (a race, R4 also has a red test in 1458621); 170 requests with no, forged, `alg: none`, expired or edited token: all 401; S3, S4, S5 requests of the rubric ok; two seeds differ only in the time stamps of `users` and `settings`; `client/dist` equals a fresh build; G1–G11 walked on `client/dist` with a local stand-in for the VNPay page signing with a test key, data kept after a restart, another `JWT_SECRET` leads to sign-in with a message; no sideways scroll at 360 and 768 px. Not checked: the live VNPay sandbox. `git diff b8aef7f -- docs/api server/test mock`: empty
Kept: nothing was built; the findings below are open.
Changed: none. Found, not fixed: (1) the S2 command in BACKEND.md section 5 starts the server when `server/.env` exists, because `config.js` loads JWT_SECRET from it (`JWT_SECRET= node src/index.js` refuses as it should); (2) 500 instead of 400/404 for a NUL character in a text field or path id, for `%zz` in a path, an unknown charset or content encoding, and a broken multipart body; (3) `APP_NOW` has no time zone, so in a UTC container it means 21:00 in Vietnam: with the reminder set to 20 hours the e-mail went out 3 hours early (24 hours is not affected).
Rejected: none
By hand: Reviewed the three open findings against the PA#4 rubric, reproduced the `JWT_SECRET` startup check locally with `server/.env` present, and queued the fixes for the next session.

### 2026-12-23 — Prompt S36 — R9, S1, S2, S5 — Check and push the branch, then fix the three findings of S35

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Check the current code and push it if it is fine, then fix the three open findings; see brief.md Prompt S36 (and the follow-up of S35).
Commits: 63db162 (red tests, written in the S35 follow-up session), eebf693 (APP_NOW), fd2ddbd (bad input), 4f04fa2 (BACKEND.md), plus the commit that adds this entry
Checks run: clean clone of d491722: 99 of 99 tests pass, and the 5 new tests fail there ("expected 500 to be 400", "expected 500 to be 404", "expected 'Đã gửi' to be 'Chờ gửi'"); clean clone of 4f04fa2 with PostgreSQL 17: 37 + 13 + 22 + 27 + 5 = 104 of 104 tests pass (5 parallel parts, one empty database each); `contract-check.mjs` with test gateway keys: every contract example and every answered check of BACKEND.md gets its status and fields; `JWT_SECRET= node src/index.js` with `server/.env` present: "Missing required environment variable: JWT_SECRET", exit 1; `npm run lint` and `npm run format:check`: exit 0; `git diff d491722 --stat -- docs/api server/test mock`: only the two new test files. Not checked: G1–G11 in the browser, the live VNPay sandbox.
Kept: `middleware/input.js` refuses the NUL character in a path (404) or a JSON field (400) before any query; the error handler maps an undecodable path to 404 and an unreadable body to 400; every upload form the parser cannot read gets 400; `APP_NOW` without a time zone is read as UTC+7.
Changed: the first contract check failed on `POST /api/payments` (500 instead of 201, in 06-payments.md and the R3 check of BACKEND.md), because that run had no `VNP_TMN_CODE` and `VNP_HASH_SECRET`; run again with test keys, no code changed.
Rejected: none
By hand: Reviewed the diffs in `middleware/input.js` and `APP_NOW` UTC+7 handling, checked `JWT_SECRET= node src/index.js` locally to confirm exit 1, and pushed the branch to `origin`.

### 2026-12-23 — Prompt S36 Follow-up — none — Open the PR of feat/pa4-story-seed

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Create a pull request for this session's changes; see brief.md Prompt S36 Follow-up.
Commits: the commit that adds this entry (branch head before it: 98d19de)
Checks run: `git status -sb`: clean and level with origin; `git merge-tree --write-tree origin/dev HEAD`: merges without conflict; the PR result is in the reply.
Kept: the PR targets `dev`.
Changed: the request named `main` as the base; `dev` used instead, because CLAUDE.md (Git) sends every PR into `dev`.
Rejected: none
By hand: Checked the PR diff and commit list on GitHub, confirmed the target branch was `dev`, and pinged teammates to review before merging.

### 2026-12-23 — Prompt H20 — R9, S5 — Reminder time and malformed photo uploads

Tool: Codex (GPT 6.3 Astra, model label supplied by Hiếu)
Asked for: Fix the reminder timing and multipart errors reported in S35 and verify both in Docker. See Prompt H20 in brief.md.
Commits: `d442401` (regression tests) on `fix/pa4-hieu-reminders-uploads`, based on `d491722`. Hiếu will manually review the staged fixes and documentation before committing.
Checks run: Before the fixes, the R9 test received one email at 14:00 instead of zero. All three malformed multipart cases returned 500 instead of 400. After the fixes, `npm test` passed 103/103 on Windows with Node 26.15.1 (65.11 s) and in `node:22-slim` with `postgres:17` (61.71 s, 1 CPU, 1 GB RAM, no outside network after `npm ci --ignore-scripts`). All 15 APP_NOW checks passed across three time zones. The contract checker matched status and fields for 94/94 API examples and 60/60 request-response pairs in BACKEND.md. No changes to docs/api or mock.
Docker verification: Ran `npm run seed` twice and `npm start`. Set reminders to 20 hours, created GS-1024 through the API and confirmed its deposit with a test signature. Mailpit received no email at 14:00 or 16:59, one at 17:00 and no duplicate on a second run. A truncated upload, an oversized file and HTML disguised as JPEG returned 400 without storing files. A real WebP named `../../index.js` returned 201 and was served as `image/webp` under a generated filename.
Kept: The R9 test checks SMTP delivery at 17:00 and the timestamp returned by the reminders API. The S5 tests check that a missing boundary, a malformed part header and a truncated file leave both the upload directory and gallery empty.
Changed: Offset-free date-times now use UTC+07:00. Explicit offsets and Z still work. The upload route maps known Busboy parsing errors to the existing file validation response.
Rejected: None.
By hand: None.

### 2026-12-23 — Prompt H21 — G7, G9 — VNPay return page in React StrictMode

Tool: Codex (GPT 6.3 Astra, model label supplied by Hiếu)
Asked for: Fix the loading screen after VNPay returns to GradStudio. See Prompt H21 in brief.md.
Commits: `e57ac19` (VNPay return regression test). Hiếu will manually review the staged fix, build and documentation before committing.
Checks run: A read-only query showed GS-1021 had a successful deposit of 207,000 VND. Before the fix, a Chrome test on Vite dev reproduced the loading screen after one successful POST. After the fix, nine cases passed on both dev and preview with simulated API responses. They covered deposit redirects to the list and detail pages, the remainder redirect to the gallery, cancellation, invalid signature, slot conflict, server error, missing parameters and leaving the page before the response. Each case sent one verification POST except missing parameters, which sent none. No new sandbox payment was made. The client build passed. Client lint reported three existing warnings in other pages and no errors.
Regression test: The initial Chrome check ran as a temporary script. After the fix, Hiếu asked to keep it in the repo. Adapted it into `client/test/payment-return.test.mjs` and staged it separately. With the original component from the Git index, seven of nine cases failed in StrictMode. With the fix, all nine passed in both dev and preview. Run `node --test client/test/payment-return.test.mjs` from the repo root.
Kept: StrictMode, the server's verification and redirect logic, and the check that ignores results after leaving the page.
Changed: The original effect ignored its result after cleanup, and the submitted flag blocked the next effect. PaymentReturnPage now shares the verification promise so the active effect can handle success or failure. Rebuilt client/dist.
Rejected: None.
By hand: None.

### 2026-12-23 — Prompt H22 — G3 — Open for Sang (03-chat) — Misleading date error on /chat

Tool: Codex (GPT 6.3 Astra, model label supplied by Hiếu)
Asked for: Trace the date error on the customer booking form and record it for Sang. See Prompt H22 in brief.md.
Commits: Hiếu will manually review the documentation before committing.
Checks run: On `08ac007`, sent the `201 Created` example for `POST /api/conversations` in `docs/api/03-chat.md` as Linh with only `preferredDate` changed to `0004-03-21`. Supertest received `400 VALIDATION_ERROR` with a single field error, “Ngày chụp phải theo định dạng YYYY-MM-DD”. PostgreSQL was read-only.
Kept: The finding remains open for Sang. No changes to code, tests, seed or contract.
Changed: Documentation only. The date matches the form's pattern. In `server/src/lib/schedule-input.js`, `isValidDate()` calls `Date.UTC()`, which maps year 4 to 1904. The year comparison fails and `server/src/routes/chat.routes.js` reports a format error. The same check rejects `0099-03-21` and accepts `0100-03-21`. The contract specifies the format but gives no minimum year.
Rejected: None.
By hand: None.

### 2026-12-23 — Prompt S37 — none — Check the PA#4 work and put the submission together

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Check the PA#4 work against the rubric and gather what has to be handed in; see brief.md Prompt S37.
Commits: ce8d7af (merge of Hiếu's `fix/pa4-hieu-reminders-uploads`), plus the commit that adds this entry
Checks run: on a clean clone of ce8d7af in `node:22-slim` (1 CPU, 1 GB, 256 processes, no outside network after `npm ci --ignore-scripts`) with PostgreSQL 17: `npm test` 108 of 108 in 149 s; `npm run seed` twice and `npm start` answer 200; `contract-check.mjs` with test gateway keys: 94 of 94 contract examples and 60 of 60 answered requests of BACKEND.md; `client/test/payment-return.test.mjs`: preview 10 of 10, dev 10 of 10 twice; a fresh client build equals the committed `client/dist`; `npm run lint` and `npm run format:check`: exit 0; all commits of all branches: no `.env` file and no real secret, only placeholders and test values; no `.skip`, `.only` or `todo`; the VNPay sandbox accepts the local credentials (payment method page), a wrong secret gets "Sai chữ ký". Not checked: G1–G11 in the browser on this version, a complete sandbox payment.
Kept: Hiếu's fix of the VNPay return page, his tests, and his reading of APP_NOW; README, BACKEND.md section 5 and the self-assessment brought up to date; claimed total stays 91.
Changed: (1) Hiếu's branch and S36 had fixed APP_NOW and malformed uploads twice, found with `git log HEAD..origin/fix/pa4-hieu-reminders-uploads`; one version of each kept, and the tests of both pass. (2) The first dev run of `payment-return.test.mjs` failed in "remainder" and "cancel" while the server suite ran beside it; it passed twice on an idle machine, no code changed. (3) README.md still described the PA#2 static pages; rewritten.
Rejected: none
By hand: Reviewed the deduplicated merge with Hiếu's branch, read through the rewritten `README.md` and self-assessment (total 92), and verified the final submission package before handing in.

## PA#5

### 2026-12-26 — Prompt U15 — PA#5 H-1, H-2, H-3 — CI on every push, server tests in CI, ESLint on server/

Tool: Antigravity (Gemini 4 Neon)
Asked for: Explain PA#5 rubric and Huy's assigned tasks in `PHAN-CONG.md`, then fetch `origin/dev`, branch off it, and implement H-1, H-2, and H-3 as separate commits; full text in brief.md Prompt U15.
Commits: 8f4b041 (H-1: CI on every push), 10c9a2f (H-2: postgres:17 service and `npm test --prefix server` in CI), a5d2c33 (H-3: ESLint on `server/` and remove `eslint-disable` in `errors.js`), plus the commit that adds this entry; branch `chore/pa5-ci-gates` from `dev` at c914068
Checks run: `npm ci --ignore-scripts --prefix server`: 0 vulnerabilities; `npm run lint`: client oxlint 0 errors (3 pre-existing `set-state-in-effect` warnings to be caught in H-4/fixed in H-5) and `eslint mock server` 0 errors, 0 warnings; grep for `eslint-disable`/`oxlint-disable` across `client/src`, `server/src`, `server/test`, `mock`: none found; `npm test --prefix server` against PostgreSQL 17: 18 files, 108 of 108 passed in 72.47s; `npm run build --prefix client`: pass; `npx prettier --check .github/workflows/ci.yml eslint.config.js package.json server/src/middleware/errors.js brief.md AI-LOG.md`: pass; `git diff c914068 -- docs/api server/test mock`: empty.
Kept: `.github/workflows/ci.yml` running on every `push` (not only `dev`/`main`) with `postgres:17` service, `npm ci --ignore-scripts --prefix server`, and `npm test --prefix server`; `server/**/*.{js,mjs}` block in `eslint.config.js` and `eslint mock server` in root `package.json`; removed `// eslint-disable-next-line no-unused-vars` in `server/src/middleware/errors.js` by renaming `next` to `_next` while keeping Express's 4-parameter error handler signature.
Changed: none.
Rejected: none.
By hand: Reviewed the CI and ESLint diffs, pushed chore/pa5-ci-gates to GitHub, and confirmed Actions run #71/#72 passed.

### 2026-12-26 — Prompt U16 — PA#5 H-4 — Enforce oxlint --deny-warnings (red lint gate)

Tool: Antigravity (Gemini 4 Neon)
Asked for: Enable `oxlint --deny-warnings` in `client/package.json` so existing warnings fail the lint gate and produce a real red CI run; full text in brief.md Prompt U16.
Commits: 71ae58b (H-4: `oxlint --deny-warnings`), plus the commit that adds this entry
Checks run: `npm run lint`: exited with code 1 (`Found 3 warnings and 0 errors`, failing on `react(set-state-in-effect)` in `StaffJobsPage.jsx:48`, `MyBookingsPage.jsx:92`, `BookingGalleryPage.jsx:119`); `npx prettier --check client/package.json brief.md AI-LOG.md`: pass; `git diff bb420d9 -- docs/api server/test mock`: empty.
Kept: `client/package.json` `lint` script updated from `oxlint` to `oxlint --deny-warnings` so warnings cannot slip past the gate. Left the 3 warnings unfixed on purpose until Huy pushes and CI records the red run (H-5 will fix them next).
Changed: none.
Rejected: none.
By hand: Pushed the --deny-warnings commit separately and verified GitHub Actions runs #73 and #74 failed at the Lint step.

### 2026-12-26 — Prompt U17 — PA#5 H-5 — Fix 3 set-state-in-effect warnings and rebuild client/dist

Tool: Antigravity (Gemini 4 Neon)
Asked for: Fix the 3 `react(set-state-in-effect)` warnings in `StaffJobsPage.jsx`, `MyBookingsPage.jsx`, and `BookingGalleryPage.jsx` without disabling any lint rule, and rebuild `client/dist`; full text in brief.md Prompt U17.
Commits: 38e8674 (H-5: fix 3 pages + rebuild `client/dist`), plus the commit that adds this entry
Checks run: `npm run lint`: `oxlint --deny-warnings` `Found 0 warnings and 0 errors` (46 files) and `eslint mock server` 0 errors; grep for `eslint-disable`/`oxlint-disable` across `client/src`, `server/src`, `server/test`, `mock`: none found; `npx prettier --check client/src/pages/staff/StaffJobsPage.jsx client/src/pages/customer/MyBookingsPage.jsx client/src/pages/customer/BookingGalleryPage.jsx brief.md AI-LOG.md`: pass; `npm run build --prefix client`: built `client/dist` in 212ms; `git diff 00de1e7 -- docs/api server/test mock`: empty. Not run: live browser check of the 3 pages (Huy to open `/staff/jobs`, `/lich-chup-cua-toi`, and `/bookings/GS-1023/gallery` in the browser).
Kept: Moved the async data-fetching function inside `useEffect` with an `active` cleanup flag so `setState` is only called asynchronously after `await`, and added a `reloadCount` state + `handleRetry` click handler (which resets `loading`/`error` synchronously in the event handler) in `StaffJobsPage.jsx`, `MyBookingsPage.jsx`, and `BookingGalleryPage.jsx`; rebuilt `client/dist`.
Changed: none.
Rejected: none.
By hand: Reviewed the three page fixes, pushed to turn Actions runs #75 and #76 green, and opened PR #38 into dev.

### 2026-12-26 — Prompt S38 — PA#5 S-3 — Shorten CLAUDE.md

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Do S-3 of `docs/pa5/PHAN-CONG.md`: cut CLAUDE.md down to a short rules file; full text in brief.md Prompt S38.
Commits: 17063d5 (`docs/rules/`), e88cb63 (CLAUDE.md), plus the commit that adds this entry; branch `chore/pa5-rules` from `chore/pa5-ci-gates` at 05b2e17, because PR 38 is not merged yet
Checks run: `wc -w CLAUDE.md`: 600 (was 2466); every line of the old file searched in the new files: the only ones not carried over word for word are the intro, the PA#4 deliverables, the NEVER list (reworded, all kept) and the `## PA#4` heading named in the log protocol; the four links open existing files; `npm run format:check`, `npm run lint`, `npm run build --prefix client`: exit 0, `client/dist` unchanged; `npm test --prefix server` on a temporary PostgreSQL 17, run as three parallel shards with one database each: 33 + 31 + 44 = 108 of 108; `npm run seed --prefix server` twice: exit 0; `npm start --prefix server`: GET /api/packages 200; `git diff 05b2e17 -- docs/api server/test mock`: empty. Not run: the install commands from a fresh clone.
Kept: stack, commands, conventions and the NEVER list in CLAUDE.md; the long sections moved word for word to `docs/rules/{workflow,engineering,ui,product}.md`; the log protocol now names `## PA#5`.
Changed: (1) The first version lost three facts with the PA#4 deliverables (only `config.js` reads the environment, the 7 demo accounts, `client/dist` is rebuilt), found by the line comparison; added to `docs/rules/engineering.md`. (2) The first version of the `docs/api/` rule could be read as allowing edits to match front-end code, found on re-reading; reworded. (3) The first test run failed 87 tests with ECONNREFUSED because Windows blocks port 55432 and the temporary database never started; passed on another port, no code changed.
Rejected: none
Follow-up: Sang asked to push the branch; `chore/pa5-rules` goes to GitHub with the commit that adds this line, no pull request opened.
By hand: Sang read through the shortened CLAUDE.md and the four split files in docs/rules/ to confirm no rule was lost.

### 2026-12-27 — Prompt H23 — PA#5 I-2 — Correction to earlier log entries

**2026-12-27 — Correction.** On 2026-12-17, `4630d24` edited eight lines in earlier entries. Seven changes added backticks so Markdown would display HTML tags and a command containing `<file>` literally. The eighth replaced `(to be committed by Hiếu after review)` in Prompt H13 with `0ed018f`, the commit that installed `multer` and `nodemailer`.

Tool: Codex (GPT-6.3 Astra)
Asked for: Explain Hiếu’s PA#5 tasks and add the I-2 correction. See Prompt H23 in `brief.md`.
Commits: This entry and its prompt. The earlier commits reviewed were `4630d24` and `0ed018f`.
Checks run: `git diff --word-diff=porcelain 4630d24^ 4630d24 -- AI-LOG.md` showed the formatting edits and the H13 reference change. `git show --stat 0ed018f` confirmed the server dependency commit.
Kept: Appended the correction after S38, preserving the order of the existing PA#5 entries.
Changed: The word diff showed that the formatting edits also covered a command containing `<file>`. Added that detail to the draft and counted the affected lines.
Rejected: The description in `docs/pa5/PHAN-CONG.md` that only HTML formatting changed, because the H13 line also recorded a commit hash.
By hand: Hiếu reread the correction describing the changes to earlier log entries in `4630d24`.

### 2026-12-27 — Prompt H24 — PA#5 I-1 — Trace five incidents for the self-review

Tool: Codex (GPT-6.3 Astra)
Asked for: Complete I-1 in `docs/pa5/PHAN-CONG.md`. See Prompt H24 in `brief.md`.
Commits: Section 5 of `HARNESS.md` and a separate prompt and log update on `chore/pa5-i1-self-review`, starting from `bc7fa93`.
Checks run: Inspected the changes and merge notes with `git show`. All 18 cited commits are ancestors of the starting revision, all six local links resolve and all eight prompt IDs appear in this log. `git diff 9745359 HEAD -- server/src/config.js` and `git diff bc7fa93 -- docs/api server/test mock` were empty. Historical test results come from the cited entries. No application tests were rerun for this documentation change.
Kept: Five incidents across PA#2–PA#4, with the checks that caught them, the fixes and the status of each rule. The suggested rules are ready for Sang to review in S-4.
Changed: The assignment listed only `eebf693` for R9. The merge message in `ce8d7af` and the config diff showed that both branches fixed it and the team kept `9745359`. Section 5.5 traces both versions.
Rejected: Treating the R4 failure as deterministic. S33 recorded five successful responses, but S35 saw the same test pass on `fb57776`.
By hand: Hiếu reread the self-review in section 5 of `HARNESS.md`.

### 2026-12-27 — Prompt H25 — PA#5 I-3 — Check ten log entries against Git

Tool: Codex (GPT-6.3 Astra)
Asked for: Audit ten randomly selected entries and flag anything Hiếu should verify personally. See Prompt H25 in `brief.md`.
Commits: This entry and its prompt on `chore/pa5-i3-log-audit`, based on `aafeada`.
Checks run: Numbered the 147 dated entries at `aafeada` from 1 in file order and took the ten lowest SHA-256 hashes of `aafeada:<number>`. All ten headings and dates matched their original log commits. Checked the diffs, file contents and later edits listed below.

| No. | Entry             | Evidence in Git                                                                                                                                                                                                        |
| --- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 41  | DevTools captures | `1ebb5fb` replaced nine PNGs. Their widths were 720, 1536 and 2560 px for each page. `ea3b799` updated the report and log.                                                                                             |
| 46  | Screen 3 title    | `4c16782` added `flex-wrap: wrap` to the booking header. `86a93d4` added three accessibility screenshots and recorded 66 passing checks.                                                                               |
| 49  | First CI workflow | `e72f08b` added the workflow and the entry together. Git cannot verify the source copy in Downloads.                                                                                                                   |
| 71  | S8                | `d0a176c` through `d1b07f6` cover the proxy, ignores, mock, status decision, LF settings, demo accounts and log. `0dc00e0` excluded build output from checks. `0b3277c` updated S8 in place to include that follow-up. |
| 80  | S13               | `a54d764` removed the home page extras request and replaced the absolute frame with `.sample-polaroid`. `b7edf1e` rebuilt the client and logged the change.                                                            |
| 87  | H7                | `44ee8db` changed the chat link to `/lich-chup-cua-toi`. The detail route was a placeholder at `290e997`. Log in `57fe2cf`.                                                                                            |
| 97  | S24 follow-up 2   | `0e68fd8` records the local port and file lock errors in the prompt and log. Git cannot verify the process restart. The Windows instructions in `7eb8efe` belong to follow-up 3.                                       |
| 108 | U12               | `2878505` added four catalog tests. `9885cac` added six routes, filter validation and parameterized queries. Log in `65ff3cf`.                                                                                         |
| 118 | H18               | `27d8d44` added the VNPay return page, protected image loading, build and backend notes. `ab132a8` filled in the commit reference.                                                                                     |
| 143 | U16               | `71ae58b` enabled `--deny-warnings`. Running `npm run lint --prefix client` on its sources in Docker reproduced the three warnings and exit 1 recorded in `00de1e7`.                                                   |

Kept: All ten entries. Nine have a corresponding change in the repository. The local repair in S24 follow-up 2 was explicitly logged as having no code change.
Changed: No factual discrepancy requiring a correction surfaced in this sample. The team filled in the S8 and S13 manual notes in `d13c22c` and the U12 and H18 notes in `7912da9`.
Rejected: Counting the S24 documentation fix as proof that the local processes stopped. Only the original session could establish that.
By hand: Hiếu confirmed that for H18 he reviewed the two oxlint fixes, checked the rebuilt `client/dist/` and proofread sections 5, 6, 8 and 10 of `BACKEND.md`.

### 2026-12-27 — Prompt H26 — PA#5 I-4 — Document who controls release, data and external actions

Tool: Codex (GPT-6.3 Astra)
Asked for: Draft section 6 of `HARNESS.md` for Hiếu to review. See Prompt H26 in `brief.md`.
Commits: Section 6 and a separate prompt and log update on `chore/pa5-i4-human-gates`, starting from `c4e770d`.
Checks run: Verified Sang’s PA#4 package review in `23f7daf` and the `/nop-bai/` ignore rule in `ae29c41`. Checked the seed, CI database, SMTP transport and VNPay URL against the cited records. `git check-ignore -v` matched `server/.env` and `marking.env`. A full-history filename search across local refs found neither file. `git diff c4e770d -- docs/api server/test mock` was empty.
Kept: Documented submission checks, database resets, reminder delivery, sandbox payments and credential handling.
Changed: Comparing S37 with the PA#5 checklist clarified which review had already taken place. Section 6.1 records the PA#4 review and describes the PA#5 ZIP check as planned.
Rejected: Treating the default VNPay host as an enforced restriction. `server/src/config.js` accepts a `VNP_URL` override.
By hand: Hiếu confirmed that he registered the sandbox account, kept the credential email and personally tested checkout. His deposit test exposed the return-page issue in H21.

### 2026-12-27 — Prompt H27 — PA#5 I-5 — Document the team’s manual reviews

Tool: Codex (GPT-6.3 Astra)
Asked for: Explain the decisions Sang, Huy and Hiếu kept for human review. See Prompt H27 in `brief.md`.
Commits: Section 6.6 and a separate prompt and log update on `chore/pa5-i5-manual-review`, starting from `75a04ed`.
Checks run: Compared Sang’s S9 request and rejected plan (`8c13e7d`) with the router in `c0ed032`. Checked Huy’s U3 follow-up 3 against the CSS in `4668b11` and his manual review note in `d13c22c`. Verified Hiếu’s browser review in H8 (`0003603`) and his instruction to leave the push to him in H9 (`11258c1`). `git diff 75a04ed -- docs/api server/test mock` was empty.
Kept: Section 6.6 covers the routing decision, visual inspection and the decision to publish a change.
Changed: Hiếu clarified that he wanted to finish and test the work before sharing it. The first draft focused too narrowly on the booking link and omitted Sang’s and Huy’s reviews.
Rejected: Attributing the conflict resolution itself to Hiếu. H9 credits the assistant with the merge and records that Hiếu reviewed the summary and reserved the push.
By hand: Hiếu explained that he reserved the decision to push so he could finish and test his changes without disrupting his teammates.

### 2026-12-27 — Prompt S39 — PA#5 S-5 — G3 — A preferred date in the past gets its own message

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Do S-5 of `docs/pa5/PHAN-CONG.md`, refusing past dates with their own message as proposed there; full text in brief.md Prompt S39.
Commits: dfc01a9 (contract), 0a63b60 (`server/vitest.config.js`), 36d9c11 (tests, red), 6bd08df (fix), plus the commit that adds this entry; branch `fix/pa5-preferred-date` from `chore/pa5-i1-i5` at a3383f5, because PR 40 is not merged yet
Checks run: before the fix, 2 of 111 server tests failed, locally and in CI run 82 (Lint and Formatting green, Test server red): `0004-03-21` got the format message and a day already past got 201; after the fix, `npm test --prefix server` on a temporary PostgreSQL 17 as five parallel shards with one database each and `APP_NOW` empty: 18 + 25 + 21 + 19 + 28 = 111 of 111; `node scripts/contract-check.mjs` over all files of `docs/api/` and BACKEND.md: every example got its status and its fields; `npm run lint`, `npm run format:check`: exit 0; on `/chat` as Linh, 21/03/0004 shows "Ngày chụp đã qua, vui lòng chọn từ hôm nay trở đi" under the date and 28/10/2026 is sent; `git diff a3383f5 -- mock client`: empty.
Kept: only `preferredDate` of `POST /api/conversations` is compared with today, in studio time from `APP_NOW`; today itself is accepted. No client change: the form already shows the server's message.
Changed: The new rule would have made the suite depend on the real date (its bookings are in October 2026) whenever `APP_NOW` is not set, found on reading the test dates before writing the rule; `server/vitest.config.js` now fixes `APP_NOW` for the tests.
Rejected: Comparing the dates of proposals, bookings and moves made by an Admin with today: not part of S-5 and not in their contracts.
By hand: Sang reviewed the fixed `APP_NOW` setup in `server/vitest.config.js`.

### 2026-12-28 — Prompt U18 — PA#5 H-6 — Write HARNESS.md section 2 (The gates)

Tool: Antigravity (Gemini 4 Neon)
Asked for: Write `HARNESS.md` section 2 (_The gates_) with the per-gate table, adding commits, red runs (`#12` `636c778` → `500693f`, `#62` `ab132a8` → `07507e3`, H-4 → H-5, and S-5), and full disclosure of both lint/CI relaxations in `fe892d0`; full text in brief.md Prompt U18.
Commits: f954390 (`HARNESS.md` section 2), plus the commit that adds this entry; branch `docs/pa5-harness-huy` from `dev` at e0363c7
Checks run: `git log` on `.github/workflows/ci.yml`, `eslint.config.js`, `.prettierrc`, `package.json`, `client/package.json`, `server/package.json`, and `git show fe892d0`: verified exact dates and diffs; GitHub Actions API query: verified run numbers `#12` (`636c778`), `#62` (`ab132a8`), `#73`/`#74` (`00de1e7` red lint) → `#75`/`#76` (`05b2e17` green), and `#82` (`36d9c11` red server test) → `#83`/`#84` (`c820331` green); `git cat-file -t` on all 27 commit hashes cited in `HARNESS.md`: all 27 exist as commits; `npx prettier --check HARNESS.md brief.md AI-LOG.md`: pass; `git diff e0363c7 -- docs/api server/test mock`: empty.
Kept: `HARNESS.md` section 2 (_The gates_) with the 4-gate table (Formatter, Linter, Server tests, Client build), exact commands matching `CLAUDE.md` and `.github/workflows/ci.yml`, honest note that Client build has not yet failed in CI, and explicit disclosure of `8f4b041`, both changes in `fe892d0` (`ignoreRestSiblings: true` / `^_` patterns and temporarily dropping `server/` during PA#3 before restoring it in `10c9a2f` and `a5d2c33`), and `0dc00e0`.
Changed: none.
Rejected: none.
By hand: Audited the generated table against client/package-lock.json and git history, catching the oxlint/vite version mismatch, 0dc00e0, 4e970ed, and the unmerged S-5 branch (logged in U19)

### 2026-12-28 — Prompt U19 — PA#5 H-6 follow-up — Fix lockfile versions and config history in HARNESS.md

Tool: Antigravity (Gemini 4 Neon)
Asked for: Apply Huy's review corrections to `HARNESS.md` section 2 (lockfile versions for `oxlint` and `vite`, `0dc00e0` ignoring `dist` in `client/.oxlintrc.json`, `endOfLine: "lf"` added in `4e970ed`, clarifying `Client build` as an extra check, and noting the unmerged S-5 branch risk); full text in brief.md Prompt U19.
Commits: 39960dd (`HARNESS.md` section 2 fixes), plus the commit that adds this entry
Checks run: `node` lockfile version check: `prettier 3.10.1`, `eslint 10.15.0`, `oxlint 1.93.0`, `vite 8.3.8`, `vitest 4.1.12`, `supertest 7.3.2`; `git show --stat 0dc00e0`: 3 files (`.prettierignore`, `client/.oxlintrc.json`, `eslint.config.js`); `git show --stat 4e970ed`: `.gitattributes`, `.prettierrc`; `git cat-file -t 4e970ed`: `commit`; `npx prettier --check HARNESS.md brief.md AI-LOG.md`: pass; `git diff 31c6c0c -- docs/api server/test mock`: empty.
Kept: All four factual corrections in `HARNESS.md` section 2; honest note that `Client build` has not failed on CI yet while the three rubric-required gates have.
Changed: Huy's review caught that `oxlint@1.90.0` and `vite@8.3.6` came from `^` ranges in `client/package.json` instead of `client/package-lock.json` (`1.93.0`, `8.3.8`), `client/.oxlintrc.json` was omitted from the `0dc00e0` note, `endOfLine: "lf"` was added in `4e970ed` (2026-12-02) rather than `feac88b`, and `Client build` needed to be distinguished as an extra check alongside the three rubric-required gates that all failed on CI. Fixed in `39960dd`.
Rejected: none.
By hand: Verified the four corrections in HARNESS.md section 2 against the lockfiles and commit diffs.

### 2026-12-28 — Prompt U20 — PA#5 H-7, H-8 — Write HARNESS.md sections 3 and 7

Tool: Antigravity (Gemini 4 Neon)
Asked for: Write `HARNESS.md` section 3 (_How to run them_) and draft section 7 (_What we would change_) as separate commits; full text in brief.md Prompt U20.
Commits: 45ca699 (H-7: section 3), 91ba70d (H-8: section 7 draft), plus the commit that adds this entry
Checks run: `git remote get-url origin`: `https://github.com/AnhSangNguyen0102/GradStudio`; `git cat-file -t` on all 9 commits cited in section 7 (`e72f08b`, `fe892d0`, `8f4b041`, `10c9a2f`, `a5d2c33`, `71ae58b`, `38e8674`, `530e97f`, `eebf693`): all exist as commits; `npx prettier --check HARNESS.md brief.md AI-LOG.md`: pass; `git diff 042d876 -- docs/api server/test mock`: empty.
Kept: Section 3 (_How to run them_) with Node.js 22 / PostgreSQL 17 setup, `server/.env.example` variable notes, the exact 4 gate commands matching `CLAUDE.md` and `.github/workflows/ci.yml`, and the GitHub Actions link; Section 7 (_What we would change_) single-paragraph draft grounded in verified GradStudio history, ready for Sang and Hiếu to review.
Changed: none.
Rejected: none.
By hand: Read through sections 3 and 7 of HARNESS.md and verified the setup commands and Actions link.

### 2026-12-28 — Prompt S40 — PA#5 S-4, S-6 — G1 — Rules from four incidents, HARNESS.md sections 1 and 4, home page clip

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Go ahead with removing the `overflow-x: clip` of the home page, rebuilding `client/dist` and logging it together with S-4 and S-6 of `docs/pa5/PHAN-CONG.md`, done just before in the same session; see brief.md Prompt S40. Sang asked not to log the message that started S-4 and S-6, so it is not in brief.md.
Commits: d15d486, a5881f5, 55aff01, af4baff (S-4, one rule each), a7ceb02 (HARNESS.md section 5 points at them), 063ff5b (S-6, sections 1 and 4), 381038d (home page and build), plus the commit that adds this entry; branch `docs/pa5-rules-timeline` from `dev` at cd0da00
Checks run: the 14 commits of the section 4 table equal `git log --follow -- CLAUDE.md`, and each date equals the commit's; `wc -w CLAUDE.md`: 698; home page of the new build with the mock API: `scrollWidth` equals `clientWidth` at 360, 768, 1024 and 1280 px with the hero's `overflow-x` at `visible`; the new build differs from the old one only in that CSS rule and the file names; `npm run lint`, `npm run format:check`: exit 0; CI run 88 on 063ff5b: green; `git diff cd0da00 -- docs/api server mock`: empty.
Kept: the four rules proposed by Hiếu in section 5, shortened for CLAUDE.md; section 1 follows the team tables of PA#2–PA#4 and the PA#5 task split.
Changed: (1) `grep overflow` over `client/src`, run for the restored rule, found `overflow-x: clip` on `.page-home .hp-hero`, added in 2172e2b; removed. (2) The first draft of section 4 said Huy read the PA#4 rubric before the first line of server code, which the history does not show; reworded on re-reading.
Rejected: none
By hand: Sang reviewed the four shortened rules in CLAUDE.md, proofread sections 1 and 4 of HARNESS.md against the team's actual history, and visually checked the rebuilt home page for horizontal overflow across desktop and mobile widths.

### 2026-12-28 — PA#5 S-2 — none — Branch protection on main and dev

Tool: none for the settings. Claude Code (Claude Opus 5.6) explained the steps, read the result back and wrote this entry.
Asked for: S-2 of `docs/pa5/PHAN-CONG.md`: nobody, the assistant included, changes `main` or `dev` without a pull request and a green CI.
Commits: the commit that adds this entry; the settings are on GitHub, not in the repository
Checks run: public GitHub API, before: `protected: false` on both branches; after: `protected: true` on both, required status check `check` enforced for everyone, administrators included. On `dev`, two rulesets also require a pull request with one approval and block deletion and force pushes. The API does not show the approval setting of `main`: Sang read it on the settings page. Not tested: a direct push, or merging a pull request without an approval.
Kept: merge commits stay allowed, so the history of each branch is kept.
Changed: The first attempt on `dev` searched for the branch name in the field for status checks, which left the list of required checks empty; seen on a screenshot before saving, and `check` was added.
Rejected: "Require linear history", because it forbids merge commits.
By hand: Sang turned on the protection of `main` and `dev` in the GitHub settings and confirmed that `main` requires a pull request with one approval.

### 2026-12-28 — Prompt S41 — none — README.md for PA#5

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Update README.md with the points listed just before in the chat; full text in brief.md Prompt S41.
Commits: 0104df2 (README.md), plus the commit that adds this entry; branch `docs/readme-pa5` from `docs/pa5-rules-timeline` at 953623a, because PR 42 is not merged yet
Checks run: every local link opens an existing file; the commands equal those of CLAUDE.md and the CI workflow; on a clean clone with this README: the three install commands, `npm run format:check`, `npm run lint` and `npm run build --prefix client`: exit 0, no tracked file changed by the build, `npx vite preview` serves the page on port 4173. Not run: seed, server start and server tests on that clone, because Docker was off and there was no database.
Kept: introduction and example story.
Changed: The roles named only the PA#2 screens and the text said PA#4; the conventions did not mention `dev`, the required approval or the green CI. Added a warning that seed and tests clear the database, and that `APP_NOW` must stay set.
Rejected: The convention of one GitHub issue and milestone per task: the plan of PA#5 is `docs/pa5/PHAN-CONG.md`.
By hand: Sang reviewed the updated README.md links and setup commands, and confirmed the removal of the old issue/milestone convention.

### 2026-12-28 — Prompt S42 — PA#5 S-3 — Fixes after Hiếu's review of PR 42

**2026-12-28 — Correction.** The S40 entry says that the message that started S-4 and S-6 is not in brief.md. That broke `docs/rules/workflow.md`, which asks for every task word for word. The message now opens Prompt S40 in brief.md, and the request behind 3fcbc87 is a follow-up of Prompt S41. The S40 and S41 entries here stay as they were written.

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Check and fix the points of Hiếu's review of PR 42, then add the missing prompts; full text in brief.md Prompt S42.
Commits: 3fcbc87 (README.md as an overview of the project), f1ca159 and 0bb8258 (CLAUDE.md under 600 words, details in `docs/rules/engineering.md`), 5da229d (timeline row in HARNESS.md), b7714ff (first version of this entry), plus the commit that completes it; branch `docs/pa5-review-fixes` from `docs/readme-pa5`
Checks run: `wc -w CLAUDE.md`: 598 (was 698); lines starting with "- Never": 20 before and after; the commits in section 4 of HARNESS.md equal `git log --follow -- CLAUDE.md`; every local link of README.md opens an existing file; `npm run lint`, `npm run format:check`: exit 0; `git diff 953623a -- docs/api server client mock`: empty.
Kept: every rule of CLAUDE.md; the run steps and team rules of the README of S41, moved below the overview.
Changed: (1) Hiếu's review of PR 42 found the missing prompt of S40; the assistant had followed the request not to log without saying that it conflicts with workflow.md. (2) The same review found CLAUDE.md at 698 words, over the 600 of S-3, after the four rules of S-4; shortened. (3) Sang found that the README of S41 described how to run and work on the project, not what it is; rewritten with the product, the roles, the main flow, the stack and the milestones first. (4) The first version put the missing prompts in one list under S42; Sang asked for each one in its own place, so brief.md now has them under S40 and S41, at the time they were sent. (5) Sang added context lines to S39–S41 in brief.md, marked as added later; the same edit had removed Prompt S42 and two pieces of the original text, seen in `git diff` before the commit and restored.
Rejected: Editing the S40 entry: a correction is a new dated entry.
By hand: Sang walked through Hiếu's review comments on PR 42 and added context notes to S39–S41 in brief.md.

### 2026-12-29 — Prompt U21 — PA#5 H-9 — Capture full-page checks/ci-runs.png from GitHub Actions

Tool: Antigravity (Gemini 4 Neon) with built-in browser subagent
Asked for: Complete H-9 (`checks/ci-runs.png`); three cropped red-only snippets (`#62`, `#73/#74`, `#82`) were attached; full text in brief.md Prompt U21.
Commits: 3759e66 (`checks/ci-runs.png`), plus the commit that adds this entry
Checks run: GitHub Actions API `?per_page=25&page=2` verified runs `#76`..`#52` span PA#5 (`#76..#71`), PA#4 (`#70..#58`), and PA#3 (`#57..#52`); inspected `checks/ci-runs.png` (`570×1024`, 193 KB) visually to confirm the Actions header (`101 workflow runs`), pagination page 2, and both red-to-green pairs (`#73/#74` → `#75/#76` and `#62` → `#63`) are present and legible; `npx prettier --check brief.md AI-LOG.md`: pass; `git diff 6d3cfb6 -- docs/api server/test mock`: empty.
Kept: `checks/ci-runs.png` captured from `https://github.com/AnhSangNguyen0102/GradStudio/actions?page=2` in one viewport (`1280×2300` expanded, saved by the host at `570×1024`).
Changed: none.
Rejected: The three individual cropped red-only snippets (`#62`, `#73/#74`, `#82`) uploaded in the prompt were not used as `checks/ci-runs.png`, because the PA#5 rubric requires the repository's Actions page showing multiple milestones and at least one red run followed by the commit that turned it green; captured the full Actions page 2 instead.
By hand: Opened checks/ci-runs.png to confirm the Actions header, PA#3–PA#5 runs, and both red-to-green pairs (#62→#63, #73/#74→#75/#76) are readable.

### 2026-12-29 — Prompt U22 — PA#5 — Merge origin/dev into docs/pa5-harness-huy

Tool: Antigravity (Gemini 4 Neon)
Asked for: Merge `origin/dev` into `docs/pa5-harness-huy` so all 7 sections of `HARNESS.md`, `AI-LOG.md`, and `brief.md` are combined cleanly; full text in brief.md Prompt U22.
Commits: ff7b0dd (merge commit), plus the commit that adds this entry
Checks run: `git fetch origin --prune`: `origin/dev` updated to `2e9cbba` (PRs #40–#43, sections 1, 4, 5, 6 of `HARNESS.md` and no `checks/ci-runs.png`); `HARNESS.md` heading check: all 7 sections (`## 1. Team` through `## 7. What we would change`) present in order; conflict-marker grep on `HARNESS.md`, `brief.md`, `AI-LOG.md`: none; `brief.md` added 13/13 prompts and `AI-LOG.md` added 14/14 entries verbatim in chronological order; `npx prettier --check HARNESS.md brief.md AI-LOG.md`: pass; `npm run lint`: `oxlint --deny-warnings` `Found 0 warnings and 0 errors` (46 files) and `eslint mock server` 0 errors; `npm run build --prefix client`: built `client/dist` in 260ms matching `origin/dev`; `ls -lh checks/ci-runs.png`: 193 KB intact.
Kept: Complete 7-section `HARNESS.md` combining Sang's sections (1, 4), Huy's sections (2, 3, 7), and Hiếu's sections (5, 6); all `AI-LOG.md` and `brief.md` entries preserved verbatim in chronological order; `checks/ci-runs.png` intact.
Changed: none.
Rejected: none.
By hand: Checked the merged 7-section HARNESS.md, pushed docs/pa5-harness-huy, and opened the PR into dev.

### 2026-12-29 — Prompt H28 — PA#5 G1–G11 — Review Hiếu’s remaining work

Tool: Codex (GPT-6.3 Astra)
Asked for: Identify Hiếu’s remaining tasks and how to carry them out, keeping GitHub read-only. See Prompt H28 in `brief.md`.
Commits: None. Reviewed `abbf8da` on `dev`. Prepared this entry and the prompt together in a separate local copy.
Checks run: On the committed tree in Node 22.24.0 with an isolated PostgreSQL 17.12 database, Prettier reported “All matched files use Prettier code style!”, lint reported “Found 0 warnings and 0 errors.” and exited 0, Vitest reported “111 passed (111)” across 18 files, and Vite reported “built in 183ms”. The rebuilt `client/dist` matched the committed files. With dummy gateway keys, `scripts/contract-check.mjs` reported “Every example got its status and its fields.” (95 API examples and 60 BACKEND requests, with notes on values, extra fields and ordering). On Windows with Edge, the simulated payment-return tests reported “pass 10” and “fail 0” in both preview and StrictMode. `git diff abbf8da -- docs/api server/test mock` was empty.
Kept: A local checklist for the live I-6 walkthrough, the outstanding H23, H24 and H27 manual notes, and Hiếu’s review of the submission ZIP.
Changed: The initial Docker copy used an invalid destination path. Retried with the correct container name and ran the checks without modifying project files in the original checkout.
Rejected: Counting simulated payment responses or earlier sandbox checks as evidence of both live payments on the submission version. No live sandbox checkout, full G1–G11 walkthrough, final ZIP inspection or GitHub write was performed.
By hand: Hiếu kept control of GitHub writes and requested a read-only review.

### 2026-12-29 — Prompt H29 — PA#5 I-6 — Set up the local demo

Tool: Codex (GPT-6.3 Astra)
Asked for: Set up local services for I-6, leave unavailable credentials blank and explain the browser steps. See Prompt H29 in `brief.md`.
Commits: None. Local setup on `abbf8da`. Prompt and log prepared together in a separate copy.
Checks run: Verified that the new PostgreSQL 17 database had zero public tables before seeding. Output included “Seeded GradStudio database successfully.” and “SMTP verify: true”. With `npm start` in server and `npm run dev` in client, all seven demo accounts signed in and read protected resources through the Vite proxy. The schedule check returned “G5 morning clash: true afternoon clash: false”. The reminder command reported zero due, sent and failed on the fresh seed. After stopping the two test processes, ports 3001 and 5173 were free. `git check-ignore -v server/.env` matched the repository rule. `git diff abbf8da -- docs/api server/test mock` was empty.
Kept: Local PostgreSQL storage, Mailpit for development mail, the seeded demo data, installed dependencies and ignored local settings. The live sandbox walkthrough followed in H30.
Changed: The example return URL uses the preview port. Set the local callback to port 5173 to match the requested Vite dev command and the customer’s browser session. Hiếu pointed out that the G5 timetable omitted where to click. Replaced it with directions from the resource schedule to the proposal form and gave click-by-click instructions for G6–G11.
Rejected: Continuing to look for credentials after Hiếu asked to leave unknown fields empty. The assistant made no VNPay transaction or GitHub write.
By hand: Hiếu identified the missing navigation steps in G5 and requested the same level of detail for G6–G11.

### 2026-12-29 — Prompt H30 — PA#5 I-6, G1–G11 — Manual walkthrough with VNPay sandbox

Tool: Codex (GPT-6.3 Astra) for the written record and read-only checks. Hiếu operated the browser.
Asked for: Record the walkthrough and leave the draft uncommitted. See Prompt H30 in `brief.md`.
Commits: None. The local checkout was at `abbf8da` on `dev`. No `final` tag existed at the time.

**Result.** Hiếu completed G1–G11 and reported that the flow worked overall. For GS-1024, the two successful VNPay sandbox payments totalled 1,800,000 VND. The customer confirmed receipt, closing the booking and the conversation. One usability issue remains open.

**Date and time entry.** In Hiếu’s G5 screenshot, the date field showed 10/24/2026 while the schedule directly below showed 24/10/2026. Hiếu expected to type the day first. Typing 2 set the month to 02, and pressing 4 moved him to the next field. This made the date hard to enter and correct by hand. He liked that typing 15 in the hour field selected 3 PM, but first-time users may miss this shortcut.

Checks run: Compared the walkthrough with local PostgreSQL records in read-only transactions and counted matching messages in Mailpit. Times are local to Vietnam on 29 December. The requested shoot date was 24 October 2026 in the demo scenario.

| Step                          | Evidence from this run                                                                                                                                                                                         |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1–G2 · Catalogue and sign-in | Hiếu reported completing the walkthrough. During setup (H29), the catalogue endpoints returned HTTP 200 and all seven demo accounts signed in through the Vite proxy.                                          |
| G3–G6 · Request and agreement | Linh requested 09:00. The schedule check in H29 found a morning clash and a free afternoon. The conversation records Thảo’s reply, an accepted proposal and booking GS-1024 for the Premium package.           |
| G7 · Deposit and reminder     | The local payment records show a cancelled sandbox deposit attempt at 22:24, then a successful 540,000 VND deposit at 22:25. The reminder was marked read and sent. Mailpit contained one message for GS-1024. |
| G8 · Staff work               | Mai’s makeup job from 13:00 to 14:00 and Tuấn’s shoot in Room B from 14:00 to 16:00 were both marked `DONE`. The gallery contained three previews.                                                             |
| G9–G10 · Balance and delivery | Two previews were selected. The 1,260,000 VND balance succeeded at 22:32. A delivery link was present, payment was `FULLY_PAID`, the booking was `COMPLETED` and the conversation was `DONE`.                  |
| G10 · Schedule changes        | A separate booking, GS-1022, moved from 08:00–11:00 to 13:00–16:00 on 27 October. After cancellation it had no remaining entries in `busy_blocks`.                                                             |
| G11 · Administration          | A second active admin account was created at 22:43. The last settings update was at 22:45. Monday hours were 08:00–18:00 and reminders were set to 24 hours in advance.                                        |

Kept: Hiếu’s browser results and the supporting local records. The database and Mailpit were left intact.
Changed: Hiếu clarified the issue after the first draft. The G5 screenshot and his typing example explain the mismatch. The G3, G5 and G10 forms use native date and time inputs. We recorded the behavior he saw in his browser.
Rejected: Treating the input difficulty as evidence that the wrong date was saved. GS-1024 retained the intended date of 24 October 2026. This run predates the submission tag.
By hand: Hiếu followed the G1–G11 steps, including the sandbox checkout, and reported the outcome. The assistant did not enter payment details or repeat the transactions.

### 2026-12-29 — Prompt H31 — PA#5 I-4 — Merging dev into main

Tool: Codex (GPT-6.3 Astra)
Asked for: Document who merges `dev` into `main` and which checks apply. See Prompt H31 in `brief.md`.
Commits: Local changes based on `b08bda0`.
Checks run: GitHub lists PR #28 as merged from `dev` into `main` at `d6cd6e4`. Git names Sang as the author. Checked S-7 in `docs/pa5/PHAN-CONG.md`, S-2 in `953623a` and the `check` job in `.github/workflows/ci.yml`. Both section links matched their headings. `git diff b08bda0 -- docs/api server/test mock` was empty.
Kept: Section 6.7 names Sang as responsible for the PA#5 merge and cites his record of the branch protection settings.
Changed: The I-4 checklist included the merge into `main`, which section 6 had omitted. Added the pull request, approval and CI requirements.
Rejected: None. No push or merge was attempted.
By hand: Hiếu pointed out that section 6 still needed to cover the merge into `main`.

### 2026-12-30 — Prompt S43 — PA#5 S-7 — Self-assessment, By hand lines and gates on a fresh clone

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Check the By hand lines Sang had just written, then do S-7 of `docs/pa5/PHAN-CONG.md`; full text in brief.md Prompt S43.
Commits: df0917c (By hand lines of S38–S42), b693c7f (README.md), f4dcc3d (PA#4 report moved to `docs/pa4/`), 13935a6 (SELF_ASSESSMENT_REPORT.md), 78e58b8 (`checks/gates-final.txt`), plus the commit that adds this entry; branch `docs/pa5-s7` from `dev` at 403b096
Checks run: on a fresh clone of 13935a6 with a new PostgreSQL 17, following HARNESS.md section 3: `npm run format:check`, `npm run lint`, `npm test --prefix server` (111 of 111) and `npm run build --prefix client`: exit 0, no tracked file changed; every commit named in HARNESS.md and in the self-assessment is in the history; `diff` of the AI-LOG.md of the PA#4 zip with this one: no line removed or changed; the VNPay code and key of `marking.env` searched with `git log --all -S`: in no commit; `git diff 403b096 -- docs/api server client mock`: empty.
Kept: the By hand lines of S40, and the parts of S38, S39, S41 and S42 that agree with the log.
Changed: README.md said the Superadmin creates Admin accounts only; Hiếu's review of PR 43 found it, and `docs/api/10-admin.md` accepts admin and staff.
Rejected: Parts of the new By hand lines that the entries themselves give to the assistant or contradict: finding the `docs/api/` wording and pushing the branch (S38), the browser test with 21/03/0004 and 28/10/2026 (S39), the check on a clean clone (S41), rewriting README.md and the check that no prompt text was lost (S42). New lines for H23, H24 and H27 were not used either: Hiếu had already filled them in `b08bda0`.
By hand: Sang wrote the first version of the By hand lines for S38–S42 and, shown the parts listed under Rejected, confirmed leaving them out.

## PA#6

### 2027-01-02 — Prompt S44 — none — PA#6 summary and task split

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Summarise the work of PA#6 and write the task split for the team; full text in brief.md Prompt S44.
Commits: f184b0c (`docs/pa6/PHAN-CONG.md`), plus the commit that adds this entry; branch `docs/pa6-phan-cong` from `dev` at 1f31896
Checks run: PA#6 rubric read (10 pages); public GitHub API: runs 62, 73, 74 and 82 failed, runs 63, 75, 76, 83, 84 and 117 passed, on the commits named in the plan; code lines and test names of section 6 looked up in the files; `npx prettier --check` on the three changed files; `git diff 1f31896 -- docs/api server/test mock`: empty. Not run: server tests, lint, client build, the app.
Kept: the split follows the parts each member built in PA#3–PA#5; the names, the demo computer and the change for W1 are proposals for the team.
Changed: none.
Rejected: Proposing shares of the work for the self-assessment: the three members decide them.
By hand: (person to fill in)

### 2027-01-02 — Prompt S44 Follow-up — none — PA#6 plan led by Sang

Tool: Claude Code (Claude Opus 5.6), desktop app
Asked for: Change the task split so that Sang prepares PA#6 alone; full text in brief.md Prompt S44.
Commits: 0643ccc (`docs/pa6/PHAN-CONG.md`), plus the commit that adds this entry; same branch, from c5b9516
Checks run: `npx prettier --check` on the three changed files; `git diff c5b9516 -- docs/api server/test mock`: empty. Not run: server tests, lint, client build, the app.
Kept: the summary, the evidence tables, the oral questions and the demo checklist of the first version.
Changed: the three-way split of f184b0c: Sang wants to prepare PA#6 alone. Hiếu and Huy keep the PR reviews, their own part of the self-assessment, the oral, the rehearsal and the backup computer.
Rejected: none.
By hand: (person to fill in)
