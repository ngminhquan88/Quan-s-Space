# Checklist bàn giao bài tập lớn HUMG

Phạm vi: demo môn Mã nguồn mở trên môi trường cục bộ/LAN; không yêu cầu production. Danh sách này phân biệt bằng chứng đã có, việc còn thực sự cần làm trước buổi trình bày và hạng mục production ngoài phạm vi.

## Đã có bằng chứng

- [x] Ghost 6.82.0, MySQL 8.0.46 và theme `moc-blog` hoạt động trên blog chính.
- [x] Tùy biến giao diện, trang chủ/bài viết/About, responsive, tìm kiếm tiếng Việt dấu/không dấu và điều hướng.
- [x] Quản trị nội dung, tag, lịch xuất bản và luồng seed theo slug đã được kiểm thử theo các ca ghi trong [test cases](test-cases.md).
- [x] Portal/Members và email xác thực được kiểm thử trên staging bằng Mailpit; chủ dự án đã xác nhận đăng nhập Ghost Admin và nhận email.
- [x] Chủ dự án xác nhận email Mailpit còn sau khi tắt và khởi động lại máy tính; SQLite `/data/mailpit.db` dùng Named Volume `mailpit_data` (QA-40: PASS).
- [x] Metadata SEO, canonical, sitemap, robots.txt và `noindex,follow` cho trang tìm kiếm được kiểm tra cục bộ.
- [x] Điện thoại thật truy cập Ghost qua Wi-Fi LAN thành công ngày 14/12/2026 sau khi mở TCP 2368 trên Windows Firewall; chủ dự án có ảnh minh chứng. MySQL không publish port, Mailpit UI chỉ bind loopback.
- [x] Backup mới ngày 16/12 (21 SHA-256 entries) đã restore-test thành công trên project/volume độc lập (QA-43); dữ liệu production không bị ghi vào hoặc xóa.
- [x] `npm.cmd test` đạt 3/3; ảnh minh chứng hiện có 17 PNG, cả 17 đều được liệt kê.
- [x] README, kiến trúc, use case, test case, báo cáo 5 chương, demo script, hướng dẫn và bảo mật đã được đối chiếu về trạng thái Analytics thực tế.
- [x] Tài liệu không chứa giá trị credential theo rà soát pattern; `.env` và `backups/` bị Git ignore. `.env.example` là template; match API key là dòng comment có định dạng không hợp lệ cho khóa Ghost thật. `scripts/seed.mjs` đọc khóa từ môi trường, không chứa khóa hard-code.

## Còn cần cho buổi trình bày

- [ ] Đọc và tập dượt [kịch bản demo 8 phút](demo-script.md), chuẩn bị các tab và ảnh fallback, tránh sửa/xóa dữ liệu khi demo.
- [ ] Hoàn thiện slide/bản báo cáo nộp môn theo [nội dung 5 chương](report-content.md), bổ sung tên nhóm/lớp/giảng viên và hình thức trình bày theo yêu cầu của giảng viên (thông tin này chưa có trong repository).
- [x] Ảnh Tinybird Cloud do chủ dự án cung cấp ngày 16/12 xác nhận workspace `quans_space_analytics` thuộc Organization `quans-space`, Billing Free và usage tại thời điểm chụp. CLI Enterprise mismatch vẫn cần Tinybird Support giải thích; ảnh UI không đảm bảo tuyệt đối không phát sinh phí; không nâng cấp.
- [x] Ghost Admin staging: account `Analytics Staging Tester` active/Owner (SELECT chỉ đọc); chủ dự án xác nhận đã đăng nhập thành công.
- [x] Ảnh staging ngày 16/12 xác nhận Overview, Web traffic, Newsletters, Growth và metric 30 ngày: 6 Total Views, 1 Unique Visitor, 0 Members/Subscribers, open/click rates 0%. QA-39 vẫn PARTIAL: Top Content, Sources, Devices chưa đủ bằng chứng. Tinybird requests không phải lượt xem; không tạo event giả.
- [ ] Gửi Tinybird Support bản nháp trong [đề xuất triển khai](deployment.md) để giải thích CLI `Enterprise` vs Billing Free, scope token, resource-count discrepancy và các điều kiện có thể tính phí; không yêu cầu giả định “no-charge guarantee”. Không nâng cấp.
- [x] Theo chủ dự án ngày 17/12, đã tạo `quans_space_main` riêng, chưa deploy. UI Free, usage 0 lúc kiểm tra. CLI báo Enterprise ở cả hai workspace.
- [x] QA-45 PASS theo chủ dự án trong lab Docker với backend giả. Staging đã dừng, giữ volume. Blog chính chưa bật Analytics.
- [ ] Làm rõ billing với Support, xác minh token runtime main và phạm vi quyền tối thiểu.
- [ ] Duyệt lọc URL, hạn chế định danh và retention 30 ngày. Chưa áp dụng.
- [ ] Xác minh IP LAN, đường truy cập tracker, tích hợp limiter thật và kiểm soát quota ngày.
- [ ] Duyệt downtime, cutover và rollback. QA-43 PASS, chỉ backup mới nếu dữ liệu blog thay đổi đáng kể sau 16/12.
- [x] Sáu ảnh gốc Tinybird/Analytics đã được xác minh trong `docs/screenshots/` và liên kết trong [danh sách ảnh minh chứng](screenshots/README.md).

## Ảnh Analytics do chủ dự án cung cấp

- [x] `tinybird-free-plan.png`
- [x] `tinybird-workspace-overview.png`
- [x] `analytics-staging-overview.png`
- [x] `analytics-staging-web-traffic.png`
- [x] `analytics-staging-newsletters.png`
- [x] `analytics-staging-growth.png`

Sau khi nhận file gốc, kiểm tra không chứa token/API key hoặc thông tin cá nhân không cần thiết, chép vào `docs/screenshots/` và giữ tên đã thống nhất.

## Còn thiếu bằng chứng Analytics

- [x] Ghost Admin staging có ảnh xác nhận 6 Total Views và 1 Unique Visitor trong 30 ngày; đây không phải blog chính.
- [ ] Top Content, Traffic Sources và Devices chưa có đủ bằng chứng; đối chiếu dữ liệu thật trước khi cân nhắc tối đa 3 lượt truy cập thật sau phê duyệt.
- [ ] Chụp ảnh dashboard sau kiểm tra thành công; che email/thông tin tài khoản và tuyệt đối không để lộ token/API key.
- [x] Ảnh Tinybird Billing và Workspace Overview do chủ dự án cung cấp xác nhận Free plan/organization breadcrumb; Requests không được diễn giải thành page views.

Chủ dự án xác nhận có ảnh minh chứng điện thoại thật. Ảnh `mobile.png` hiện trong repository vẫn là viewport trình duyệt; nếu cần nộp ảnh chụp thật cùng repository, hãy bổ sung đúng ảnh gốc vào thư mục minh chứng và cập nhật danh mục. Không dùng ảnh viewport để thay thế ảnh điện thoại thật.

## Ngoài phạm vi demo môn học (không phải blocker bàn giao HUMG)

- Domain, VPS, DNS, HTTPS công khai và Google Search Console.
- SMTP production/newsletter Mailgun và gửi email ra ngoài.
- Restore đầy đủ trên VPS, giám sát/backup production.
- Tích hợp Web Analytics vào Compose blog chính; chỉ xem xét sau khi Tinybird Support giải thích CLI/billing, các kiểm soát bảo mật được hoàn tất và chủ dự án duyệt cutover riêng.

Không xóa volume/database, nâng cấp Tinybird, hoặc chạy `git add`, `git commit`, `git push` như một phần của checklist này. Dùng project staging riêng; không thay đổi `blogcnhn`.
