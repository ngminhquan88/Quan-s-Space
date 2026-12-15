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
- [x] Backup và restore được diễn tập trên staging độc lập, giữ nguyên volume blog chính.
- [x] `npm.cmd test` đạt 3/3; ảnh minh chứng hiện có 17 PNG, cả 17 đều được liệt kê.
- [x] README, kiến trúc, use case, test case, báo cáo 5 chương, demo script, hướng dẫn và bảo mật đã được đối chiếu về trạng thái Analytics thực tế.
- [x] Tài liệu không chứa giá trị credential theo rà soát pattern; `.env` và `backups/` bị Git ignore. `.env.example` là template; match API key là dòng comment có định dạng không hợp lệ cho khóa Ghost thật. `scripts/seed.mjs` đọc khóa từ môi trường, không chứa khóa hard-code.

## Còn cần cho buổi trình bày

- [ ] Đọc và tập dượt [kịch bản demo 8 phút](demo-script.md), chuẩn bị các tab và ảnh fallback, tránh sửa/xóa dữ liệu khi demo.
- [ ] Hoàn thiện slide/bản báo cáo nộp môn theo [nội dung 5 chương](report-content.md), bổ sung tên nhóm/lớp/giảng viên và hình thức trình bày theo yêu cầu của giảng viên (thông tin này chưa có trong repository).
- [ ] Nếu muốn trình bày Analytics như chức năng đã chạy: trước hết làm rõ mâu thuẫn plan CLI `Enterprise`/Billing UI `Free`, xác nhận không phát sinh phí và được chủ dự án cho phép; sau đó mới chạy quy trình 3–5 lượt truy cập thật. Đến lúc đó QA-39 vẫn là **NOT RUN**; không dùng dữ liệu giả.
- [ ] Nếu blocker Analytics chưa được giải quyết trước buổi nộp, giữ nguyên kết luận “chưa kiểm thử thực tế” trong báo cáo/demo; không cần tích hợp Analytics vào blog chính để hoàn thành demo cục bộ.

## Còn thiếu ảnh nếu Analytics được kiểm thử sau này

- [ ] Ghost Admin Analytics hiển thị Page Views, Unique Visitors và Top Pages từ sự kiện thật.
- [ ] Bằng chứng event ingestion và kết quả Sources/Devices nếu dữ liệu thật có các chiều đó; che credential và thông tin tài khoản.
- [ ] Ảnh Billing UI Free đã che thông tin nhận dạng chỉ là tài liệu hỗ trợ giải thích mâu thuẫn, không thay thế runtime evidence.

Chủ dự án xác nhận có ảnh minh chứng điện thoại thật. Ảnh `mobile.png` hiện trong repository vẫn là viewport trình duyệt; nếu cần nộp ảnh chụp thật cùng repository, hãy bổ sung đúng ảnh gốc vào thư mục minh chứng và cập nhật danh mục. Không dùng ảnh viewport để thay thế ảnh điện thoại thật.

## Ngoài phạm vi demo môn học (không phải blocker bàn giao HUMG)

- Domain, VPS, DNS, HTTPS công khai và Google Search Console.
- SMTP production/newsletter Mailgun và gửi email ra ngoài.
- Restore đầy đủ trên VPS, giám sát/backup production.
- Tích hợp Web Analytics vào Compose blog chính; chỉ xem xét sau khi staging có kết quả thật và được chủ dự án phê duyệt.

Không xóa volume, khởi động Analytics staging, phát sinh chi phí, hoặc chạy `git add`, `git commit`, `git push` như một phần của checklist này.
