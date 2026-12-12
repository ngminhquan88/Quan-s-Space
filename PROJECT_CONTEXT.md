# Bối cảnh dự án Quan's Space

Cập nhật lần cuối ngày 12/12/2026.

## Tổng quan

Quan's Space là blog cá nhân tiếng Việt. Ghost cung cấp trang quản trị để soạn và xuất bản bài viết, quản lý thành viên và cấu hình SEO. Dự án dùng theme `moc-blog` và có ba bài viết mẫu để khởi tạo nội dung.

## Cấu trúc thư mục

```text
.
├── docker-compose.yml              # Dịch vụ Ghost và MySQL
├── .env.example                    # Mẫu cấu hình cục bộ
├── .env                            # Cấu hình cục bộ, được Git bỏ qua
├── .gitignore
├── package.json                    # Lệnh test và seed
├── README.md                       # Hướng dẫn thiết lập và vận hành
├── PROJECT_CONTEXT.md              # Bối cảnh và nhật ký tiến độ
├── docs/                           # Kiến trúc, use case, test case, so sánh và hướng dẫn
├── content/
│   ├── sample-posts.json           # Ba bài viết mẫu
│   └── themes/moc-blog/
│       ├── *.hbs                   # Bố cục và mẫu trang Ghost
│       ├── package.json            # Thông tin theme
│       ├── partials/               # Đầu trang, chân trang, thẻ bài viết
│       └── assets/                 # CSS và JavaScript của theme
├── scripts/seed.mjs                # Nhập bài viết qua Ghost Admin API
└── test/seed.test.mjs               # Kiểm thử trình nhập và dữ liệu mẫu
```

## Công nghệ sử dụng

- Ghost CMS 6 và MySQL 8.0 chạy bằng Docker Compose.
- Handlebars, CSS và JavaScript cho theme `moc-blog`.
- Node.js và npm cho kiểm thử. Lệnh seed cần Node.js 20.6 trở lên để dùng `--env-file`.

## Chức năng đã hoàn thành

- Cấu hình Compose cho Ghost, MySQL và các volume lưu dữ liệu.
- Mẫu giao diện cho trang chủ, bài viết, trang tĩnh và trang tìm kiếm. Theme có bố cục thích ứng và liên kết mở Ghost Portal.
- Logo chữ `Q.` ở đầu và chân trang, chữ `Q` trên thẻ bài thiếu ảnh. Nội dung nhận diện trong template lấy tên từ `{{@site.title}}`.
- Trình nhập ba bài viết mẫu. Trình nhập bỏ qua bài đã có cùng slug.
- Ba bài kiểm thử cho JWT của Ghost Admin API, xử lý API key sai định dạng và dữ liệu mẫu.

## Trạng thái triển khai và kiểm thử

- Ghost và MySQL đã hoạt động, theme `moc-blog` đã được kích hoạt. Lần triển khai đã xác nhận tìm kiếm với từ khóa **công nghệ**, nhập và xuất bản ba bài mẫu, chạy lại seed mà không tạo bài trùng. Lệnh seed trong `package.json` đã được cấu hình dùng `node --env-file=.env` trước lần cập nhật nhận diện.
- Sau khi khởi động lại riêng Ghost, trang chủ, `/search/`, `/about/` và bài mẫu về công nghệ trả HTTP 200. HTML xác nhận tên mới và logo `Q.` ở hai vị trí. Trang chủ và chỉ mục tìm kiếm đều có ba thẻ bài mẫu với ảnh mặc định chữ `Q`.
- CSS đang phục vụ ưu tiên Times New Roman cho nhóm serif. Trên Windows, Georgia thường thiếu 92 trong 104 ký tự tiếng Việt được kiểm tra. Times New Roman thường, đậm, nghiêng và đậm nghiêng đều có đủ 104 ký tự. Kiểm tra cũng xác nhận Segoe UI thường, đậm và Arial thường có đủ các ký tự này.
- `npm.cmd test` ngày 11/12/2026 đạt 3/3 trên Node.js 22.16.0.

## Quản lý mã nguồn

- Repository GitHub: https://github.com/ngminhquan88/Quan-s-Space, nhánh `main`.
- Commit `215e7d1` là commit khởi tạo. Chủ dự án đã đẩy các cập nhật tài liệu lên `d79cf89`, rồi `e47f60c`; kiểm tra đầu lượt ngày 12/12/2026 xác nhận `HEAD` và `origin/main` cùng ở `e47f60c`.
- Commit `91855df` chứa cập nhật Mailpit và tài liệu kiểm thử/bàn giao của lượt này; sau khi push, SHA trên `main` và `origin/main` được xác nhận trùng khớp.
- Rà soát trước khi tiếp tục: `.env` tồn tại cục bộ và bị Git bỏ qua; `database/backup.sql` bị bỏ qua, không được track; `database/schema.sql` chỉ chứa định nghĩa cấu trúc, không có câu lệnh INSERT hay mẫu nhận diện secret. Ảnh minh chứng đã kiểm tra trực quan, gồm dữ liệu QA/placeholder; không thấy thông tin xác thực hay dữ liệu thành viên thật.
- Tài liệu Ghost hiện hành xác nhận Web Analytics tự host cần Ghost 6+ theo Docker Preview và workspace Tinybird. Compose của dự án chưa có profile Analytics, dịch vụ Traffic Analytics/Tinybird hoặc định tuyến cần thiết; chỉ thêm token vào `.env` sẽ không bật tính năng.
- Docker Desktop Engine 29.7.2 hiện hoạt động; Ghost, MySQL và Mailpit của dự án đang chạy, MySQL và Mailpit healthy. Mailpit từng thoát mã 255; không tìm được nguyên nhân thoát trong log/trạng thái/event còn lưu. Compose trước đó không đặt restart policy; override hiện dùng `unless-stopped`. Chưa có workspace/token Tinybird; không có dữ liệu Analytics thực để chụp minh chứng. Trang giá Tinybird hiện công bố Free không cần thẻ (1.000 request/ngày, 10 GB), nhưng giá Developer trong cùng trang lệch nhau ($49/tháng và từ $25/tháng); không chọn gói trả phí.

## Kiểm thử backup và staging ngày 12/12/2026

- `npm.cmd test`: 3/3 đạt. Trang chủ, `/search/`, `/about/`, `/robots.txt`, `/sitemap.xml` và `/ghost/` của Ghost hiện tại trả HTTP 200.
- Tạo snapshot nhất quán bằng cách tạm dừng Ghost, dump MySQL 280.078 byte và archive nội dung 494.749 byte/44 mục. SHA-256 được tạo và xác minh. Ghost được khởi động lại; production vẫn trả HTTP 200.
- Phục hồi vào project staging mới `quans-restore-20261212`, dùng volume `quans-restore-20261212_ghost_db` và `quans-restore-20261212_ghost_content`. Số lượng bài, user và member khớp nguồn; sáu endpoint trên cổng 2369 trả 200. Các container staging đã dừng, volume được giữ nguyên. Không xóa hay ghi đè volume production.
- Backup cục bộ nằm trong `backups/restore-validation-20261212-184550/` và bị Git ignore; không đưa dump hoặc dữ liệu member lên GitHub.
- Chưa xác minh restore trên VPS. Tinybird chưa sẵn sàng nên Web Analytics tiếp tục hoãn.

## Kiểm thử Mailpit và bàn giao ngày 12/12/2026

- Mailpit override trước đó không có restart policy. `docker inspect` ghi `Exited (255)`, `OOMKilled=false`, trường Error rỗng; logs còn lại chỉ có dòng khởi động cũ và Docker events không còn sự kiện trong khoảng thời gian thoát. Do đó chưa kết luận nguyên nhân tiến trình thoát; đã đặt `restart: unless-stopped` để dịch vụ tự phục hồi sau khi Docker Engine khởi động lại.
- Mailpit hiện healthy, UI cục bộ trả 200. Trên staging đã phục hồi, Portal gửi email xác thực vào Mailpit; mở link nhận được trả HTTP 200 và member QA có trạng thái `free`. Không gửi email ra ngoài; dữ liệu QA chỉ nằm trong volume staging.
- Sau kiểm thử, các container staging được dừng; MySQL được khởi động lại healthy và member QA vẫn còn. Lần dừng trước đó kết thúc bằng exit 137 do thời gian chờ mặc định; lần dừng xác nhận sau dùng timeout 60 giây và exit 0. Các volume staging vẫn được giữ lại.
- `npm.cmd test` trong lượt này đạt 3/3. SMTP production, newsletter, Tinybird và restore trên VPS chưa được xác minh.

## Kiểm thử sau cập nhật nhận diện ngày 11/12/2026

- Khởi động Docker Desktop và dùng các container, volume hiện có. Chrome headless kiểm tra trang chủ, Tìm kiếm, About và bài mẫu công nghệ ở 320, 390, 768 và 1440 px. Cả 16 tổ hợp có menu, hai dấu `Q.` và không tràn ngang. Đã xem ảnh trang chủ ở 320 và 1440 px, xác nhận Chrome thực sự dùng Times New Roman cho tiêu đề và Segoe UI cho đoạn giới thiệu. Các đích liên kết nội bộ được kiểm tra trả 200.
- Sửa menu bị ẩn trên màn hình nhỏ, thêm trạng thái focus cho ô tìm kiếm và chuẩn hóa dấu tiếng Việt. Tìm kiếm có dấu, không dấu, Unicode dạng tách dấu, tag, truy vấn rỗng hoặc không khớp và phím tắt đã được kiểm tra trong Chrome.
- Bỏ thẻ mô tả SEO dư. HTML sau sửa có một thẻ mô tả trên trang chủ và mỗi bài mẫu. `/about/` và `/search/` chưa có thẻ mô tả. Sitemap chính, bốn sitemap con và `robots.txt` trả 200.
- Ghost Admin API tạo, sửa và đọc lại bài nháp `[QA 11/12/2026] Quan Space - draft check (edited)`. Nháp được giữ trong Admin, URL công khai trả 404. Members API trả 200 và cả ba nút Portal mở biểu mẫu email.
- `npm.cmd test` đạt 3/3. Hai lần chạy seed đều tạo 0, bỏ qua 3. Admin API xác nhận mỗi slug mẫu chỉ có một bài đã xuất bản.

## Còn cần xác minh

- Giao diện trên thiết bị thật và trình duyệt khác, logo tải lên, thao tác xuất bản và lên lịch từ trình biên tập.
- Xác thực email đăng ký đã được kiểm tra qua Mailpit trên staging. Còn cần kiểm tra SMTP production, đăng nhập lại/thành viên trong môi trường production và gửi newsletter với Mailgun khi có cấu hình.
- Thu thập dữ liệu Web Analytics sau khi cấu hình Tinybird. Compose hiện chưa cấu hình Tinybird.
- Khôi phục dữ liệu trên VPS chưa được xác minh; lần diễn tập staging cục bộ ngày 12/12 đã đạt.
- Lập chỉ mục SEO trên tên miền công khai. Nhập mô tả SEO cho About và Tìm kiếm trong Ghost Admin nếu cần thẻ mô tả riêng.

## Đợt hoàn thiện ngày 11/12/2026

- Ghost 6.82.0 và MySQL 8.0.46 sử dụng lại các volume hiện có. Cấu hình mặc định bind Ghost vào loopback. Docker Compose có override Mailpit, SMTP giao dịch và Caddy/HTTPS cho VPS.
- Chrome và Edge kiểm tra tổng cộng 40 tổ hợp trang và chiều rộng. GScan phát hiện ba lỗi theme, đã bổ sung metadata tác giả và kiểu thẻ rộng/toàn vùng nội dung, đồng thời hỗ trợ tùy chọn ẩn tiêu đề trên trang tĩnh và sửa nhãn thời lượng đọc tiếng Việt.
- Dữ liệu QA được dùng cho bài, trang, tag, ảnh, tác giả và thành viên. Scheduler ban đầu không phân giải được `localhost`. URL cấu hình `http://127.0.0.1:2368` giúp Ghost tự xuất bản bài QA khi đến lịch. Bài và trang QA được đưa về nháp. Hai lượt seed đều tạo 0, bỏ qua 3.
- Portal đã thực hiện đăng ký và nhận thư xác thực qua Mailpit, đăng xuất và đăng nhập lại bằng thư riêng. Quản lý thành viên được đối chiếu bằng Admin API. Newsletter thật và Web Analytics còn thiếu Mailgun và Tinybird tương ứng.
- About và Tìm kiếm có mô tả SEO tiếng Việt được lưu trong Ghost Admin. `/search/` phát `noindex,follow`, còn sitemap và robots.txt do Ghost quản lý. Việc lập chỉ mục công khai phụ thuộc domain và Search Console.
- Đã kiểm tra cấu hình Caddy, tạo thử SQL dump và archive nội dung. VPS, cấp chứng chỉ trên domain thật và phục hồi toàn bộ chưa được xác minh. Workspace chưa có `.git`.
- Kết quả từng ca nằm trong [bảng Test Case](docs/test-cases.md), các ảnh môi trường chính và đối chiếu nằm trong [danh sách ảnh](docs/screenshots/README.md).

## Nhật ký công việc và các file đã chỉnh sửa

| Ngày | Công việc | File đã chỉnh sửa | Kết quả |
| --- | --- | --- | --- |
| 10/12/2026 | Kiểm tra khả năng chạy dự án | `.env` | Tạo cấu hình cục bộ với hai mật khẩu ngẫu nhiên. Kiểm thử đạt 3/3. Docker chưa sẵn sàng. |
| 10/12/2026 | Ghi lại bối cảnh và tiến độ | `PROJECT_CONTEXT.md` | Ghi nhận cấu trúc, chức năng, kết quả kiểm tra và các bước tiếp theo. |
| 11/12/2026 | Cập nhật nhận diện Quan's Space, font tiếng Việt và tài liệu | `README.md`, `PROJECT_CONTEXT.md`, `content/themes/moc-blog/index.hbs`, `content/themes/moc-blog/page.hbs`, `content/themes/moc-blog/page-search.hbs`, `content/themes/moc-blog/post.hbs`, `content/themes/moc-blog/partials/header.hbs`, `content/themes/moc-blog/partials/footer.hbs`, `content/themes/moc-blog/partials/post-card.hbs`, `content/themes/moc-blog/assets/css/site.css`, `content/themes/moc-blog/package.json` | Kiểm thử đạt 3/3. Xác nhận nhận diện mới và CSS qua HTTP sau khi nạp lại Ghost. |
| 11/12/2026 | Kiểm thử Ghost cục bộ, sửa menu mobile, tìm kiếm và SEO, bổ sung tài liệu | `content/themes/moc-blog/assets/css/site.css`, `content/themes/moc-blog/assets/js/site.js`, `content/themes/moc-blog/page-search.hbs`, `content/themes/moc-blog/default.hbs`, `README.md`, `PROJECT_CONTEXT.md`, `docs/architecture.md`, `docs/use-cases.md`, `docs/test-cases.md`, `docs/ghost-comparison.md`, `docs/user-guide.md` | Chrome kiểm tra 16 tổ hợp responsive và 3 nút Portal. Admin API kiểm tra nháp. `npm.cmd test` đạt 3/3 và hai lần seed tạo 0 bài. Xác minh sitemap, metadata và xử lý thẻ mô tả trùng. Các bước thủ công còn lại nằm trong bảng kiểm thử. |
| 11/12/2026 | Giai đoạn 0. Tiếp nhận và kiểm tra dịch vụ | `PROJECT_CONTEXT.md` | Ghost 6.82.0, MySQL 8.0.46, Node 22.16.0. Workspace không có `.git`. |
| 11/12/2026 | Giai đoạn 1. Responsive, logo, GScan và font | `content/themes/moc-blog/package.json`, `content/themes/moc-blog/assets/css/site.css`, `content/themes/moc-blog/page.hbs`, `content/themes/moc-blog/post.hbs`, `content/themes/moc-blog/partials/post-card.hbs` | Chrome và Edge đạt 40 tổ hợp, logo tải lên và fallback xác minh trên QA. GScan còn 3 cảnh báo và không còn lỗi. |
| 11/12/2026 | Giai đoạn 2. Quản lý nội dung | `.env`, `.env.example`, `docker-compose.yml`, `scripts/seed.mjs`, `PROJECT_CONTEXT.md`, `docs/test-cases.md` | Xác minh bài, ảnh, tag, tác giả và trang. Scheduler dùng URL loopback dạng IP và đã tự xuất bản một bài QA khi đến hạn. |
| 11/12/2026 | Giai đoạn 3. Thành viên và email | `compose.mailpit.yml`, `compose.smtp.yml`, `.env.example`, `docs/user-guide.md` | Đăng ký, xác thực, đăng nhập lại và đăng xuất qua Portal/Mailpit. Đọc newsletter và cập nhật thành viên QA, chưa gửi newsletter thật. |
| 11/12/2026 | Giai đoạn 4. Analytics | `.env.example`, `docs/deployment.md` | Đối chiếu hướng dẫn Ghost Docker, chuẩn bị biến mẫu Tinybird. Chưa có workspace và token. |
| 11/12/2026 | Giai đoạn 5. SEO | `content/themes/moc-blog/default.hbs`, `content/themes/moc-blog/page-search.hbs` | Sửa cài đặt mô tả About và Tìm kiếm trong Ghost. Kiểm tra 11 liên kết nội bộ, metadata, sitemap và `noindex`. Chờ domain công khai để xác minh Search Console. |
| 11/12/2026 | Giai đoạn 6. Chuẩn bị VPS, bảo mật và sao lưu | `docker-compose.yml`, `compose.production.yml`, `deploy/Caddyfile`, `.env.example`, `.gitignore`, `docs/deployment.md`, `docs/security.md`, `docs/backup-restore.md` | Caddy và cấu hình Compose hợp lệ, SQL dump và archive tạo thành công. Chưa diễn tập restore toàn bộ hoặc cấp chứng chỉ thật. |
| 11/12/2026 | Giai đoạn 7. Kiểm thử hệ thống | `docs/test-cases.md` | Unit test 3/3, hai lượt seed tạo 0 bài, kiểm tra HTTP, browser và Docker log. |
| 11/12/2026 | Giai đoạn 8. Ảnh minh chứng | `docs/screenshots/README.md`, ảnh PNG được liệt kê trong file | Chụp blog, Ghost nguyên bản, Ghost Admin QA, Portal và kết quả lệnh. Không có ảnh đo lượt xem thật do thiếu Analytics. |
| 11/12/2026 | Giai đoạn 9. Tài liệu và báo cáo | `README.md`, `PROJECT_CONTEXT.md`, `docs/architecture.md`, `docs/use-cases.md`, `docs/test-cases.md`, `docs/ghost-comparison.md`, `docs/user-guide.md`, `docs/deployment.md`, `docs/security.md`, `docs/backup-restore.md`, `docs/demo-script.md`, `docs/final-checklist.md`, `docs/report-content.md` | Bổ sung sơ đồ Mermaid, hướng dẫn vận hành, kịch bản demo và nội dung báo cáo môn Mã nguồn mở. |

| 11/12/2026 | Đối chiếu lại yêu cầu bàn giao và chạy kiểm thử nhanh | `PROJECT_CONTEXT.md` | Ghost trả HTTP 200 cho 7 đường dẫn, `/search/` có `noindex,follow`. MySQL và Mailpit báo healthy, unit test đạt 3/3, seed hai lần tạo 0 và bỏ qua 3, thư mục minh chứng có 17 ảnh. Tại thời điểm đó workspace chưa có `.git`; Git được khởi tạo và đẩy lên GitHub ở lần cập nhật ngày 12/12. |
| 12/12/2026 | Hoàn tất thiết lập GitHub và đồng bộ bối cảnh (Giai đoạn 1) | `README.md`, `PROJECT_CONTEXT.md` | Xác minh `origin/main` khớp `215e7d1`; kiểm tra SQL, `.env`, backup và ảnh minh chứng. Ghi nhận kết nối Git đã hoàn tất, nhưng các cập nhật tài liệu hiện tại vẫn chưa commit/push. |
| 12/12/2026 | Đối chiếu khả năng Web Analytics (Giai đoạn 2, chờ điều kiện) | `docs/deployment.md`, `PROJECT_CONTEXT.md` | Tài liệu Ghost xác nhận Ghost 6+ cần bộ Docker Preview và Tinybird. Compose hiện tại chưa có dịch vụ/profile/định tuyến Analytics. Trang giá nêu gói Free không cần thẻ nhưng giá Developer thiếu nhất quán. Chưa có workspace/token; Analytics được tạm hoãn, không tạo dữ liệu giả. |
| 12/12/2026 | Xác nhận commit tài liệu Giai đoạn 1 đã lên GitHub | `PROJECT_CONTEXT.md`, `README.md`, `docs/deployment.md` | Xác minh commit do chủ dự án tạo `d79cf89` có trên cả `main` và `origin/main`; commit chứa cập nhật tài liệu Giai đoạn 1. |
| 12/12/2026 | Kiểm tra Docker, backup và phục hồi staging (Giai đoạn 3, hoàn tất staging) | `README.md`, `PROJECT_CONTEXT.md`, `docs/backup-restore.md`, `docs/test-cases.md` | Engine 29.7.2 hoạt động; MySQL healthy; Ghost live trả 200. Unit test 3/3. Snapshot có checksum và restore vào project/volume mới thành công; row counts khớp và sáu endpoint staging trả 200. Không xóa volume; staging đã dừng nhưng volume được giữ lại. Mailpit đang dừng, nguyên nhân chưa xác định; restore VPS còn cần kiểm tra. |
| 12/12/2026 | Hoàn tất Mailpit và kiểm tra bàn giao (`91855df`) | `compose.mailpit.yml`, `README.md`, `PROJECT_CONTEXT.md`, `docs/test-cases.md`, `docs/final-checklist.md`, `docs/deployment.md`, `docs/report-content.md` | Bổ sung restart policy `unless-stopped`; kiểm tra đăng ký Portal, email xác thực vào Mailpit và xác nhận member trên staging. `npm.cmd test` đạt 3/3. Commit đã push và SHA remote khớp; Mailpit healthy, staging dừng với volume giữ nguyên. Tinybird và VPS tiếp tục chờ điều kiện. |

## Cách cập nhật

Sau mỗi lần hoàn thành công việc trong dự án, cập nhật ngày, các mục bị ảnh hưởng và thêm một dòng nhật ký. Ghi rõ các file đã chỉnh sửa, kết quả kiểm thử hoặc xác minh, lỗi còn tồn tại và bước tiếp theo. Với công việc chỉ kiểm tra, ghi rõ không có file dự án nào được chỉnh sửa ngoài nhật ký này. Giữ lịch sử các lần cập nhật và không ghi mật khẩu hay API key vào file.