# Nội dung báo cáo môn Mã nguồn mở

> Bản thảo nội dung báo cáo theo đúng cấu trúc 5 chương. Kết quả Analytics chỉ ghi như dữ liệu staging có bằng chứng do chủ dự án cung cấp; không xem là kết quả trên blog chính.

## Chương 1: Cơ sở lý thuyết

### 1.1. Phần mềm mã nguồn mở và hệ quản trị nội dung

Phần mềm mã nguồn mở cho phép nghiên cứu, sử dụng và tùy biến theo giấy phép của dự án. Hệ quản trị nội dung (CMS) cung cấp giao diện để tạo, biên tập và xuất bản nội dung mà không cần tự xây dựng toàn bộ nền tảng. Ghost là CMS tập trung vào xuất bản; hệ thống này cung cấp Ghost Admin, quản lý bài viết/trang, thành viên, Portal và các chức năng SEO cơ bản. [Ghost](https://ghost.org/) · [Ghost documentation](https://docs.ghost.org/)

### 1.2. Kiến trúc ứng dụng web và container

Quan's Space dùng Ghost làm ứng dụng, MySQL làm cơ sở dữ liệu và Docker Compose để khai báo dịch vụ, mạng và volume. Theme Handlebars render nội dung; CSS định dạng giao diện và JavaScript xử lý tương tác tìm kiếm. Tách dữ liệu vào volume giúp vòng đời container không đồng nhất với vòng đời dữ liệu, nhưng không thay thế quy trình backup.

### 1.3. Giao diện, tìm kiếm và tối ưu hóa công cụ tìm kiếm

Giao diện đáp ứng điều chỉnh theo độ rộng màn hình. Tìm kiếm phía trình duyệt sử dụng các bài đã render vào trang, chuẩn hóa dấu tiếng Việt và lọc tiêu đề, đoạn trích cùng tag. Ghost quản lý canonical, metadata chia sẻ, sitemap và robots.txt; trang kết quả tìm kiếm được đánh dấu `noindex,follow`.

### 1.4. Thành viên, email và phân tích lưu lượng

Ghost Portal và Members hỗ trợ luồng thành viên; SMTP chuyển email xác thực. Môi trường demo dùng Mailpit để nhận email cục bộ, không gửi email ra dịch vụ bên ngoài. Members/Growth phản ánh thành viên và không đồng nghĩa Page Views hoặc Unique Visitors. Web Analytics tự host của Ghost cần thành phần Traffic Analytics và Tinybird; metadata resource tồn tại không tự chứng minh event đã được thu thập.

## Chương 2: Phân tích hệ thống

### 2.1. Bối cảnh và mục tiêu

Đề tài xây dựng blog cá nhân tiếng Việt Quan's Space dựa trên CMS mã nguồn mở, tùy biến giao diện và minh họa quy trình vận hành bằng Compose. Bản rà soát dựa trên `PROJECT_CONTEXT.md`, README và tài liệu dự án; repository không có một bản đặc tả môn học độc lập để đối chiếu từng yêu cầu chấm điểm. Phạm vi demo là môi trường cục bộ/LAN, không phải production.

### 2.2. Tác nhân và yêu cầu chính

- **Độc giả:** đọc bài, tìm kiếm nội dung, đăng ký thành viên.
- **Biên tập viên:** soạn nháp, chỉnh sửa, gắn tag, xuất bản hoặc lên lịch bài.
- **Quản trị viên:** quản lý Ghost, thành viên, giao diện và SEO.
- **Người vận hành:** chạy Compose, seed nội dung mẫu, sao lưu/khôi phục và theo dõi trạng thái dịch vụ.

Yêu cầu trọng tâm là giữ khả năng xuất bản của Ghost, cung cấp trải nghiệm tiếng Việt và tìm kiếm thuận tiện, cho phép thử đăng ký email an toàn bằng Mailpit, đồng thời giữ dữ liệu trong các volume. Use case và điều kiện đã kiểm thử được ghi ở [Use Case](use-cases.md) và [Test Case](test-cases.md).

### 2.3. Kiến trúc và giới hạn

Blog chính dùng Ghost 6.82.0, MySQL 8.0.46, Docker Compose và theme `moc-blog`. Ghost/Admin giao tiếp với MySQL trong mạng Compose; `ghost_db` và `ghost_content` giữ cơ sở dữ liệu và nội dung. Mailpit lưu SQLite `/data/mailpit.db` trên Named Volume `mailpit_data`; chủ dự án xác nhận email còn sau khi tắt và khởi động lại máy tính (QA-40 PASS). LAN overlay bind Ghost tại `192.168.1.231:2368`; MySQL không publish port và Mailpit UI chỉ bind loopback. Analytics staging là project riêng, không dùng volume blog chính.

Tìm kiếm chỉ bao gồm tối đa 100 bài đã xuất bản mới nhất và hiển thị tối đa 12 kết quả. SMTP production, newsletter, domain công khai và lập chỉ mục Search Console chưa nằm trong demo được xác minh. Ảnh Tinybird Cloud do chủ dự án cung cấp ngày 16/12 xác nhận workspace staging thuộc Organization `quans-space`, Billing UI Free và một số quota/usage hiện thời; CLI `Enterprise` vẫn chưa được Tinybird Support giải thích. Bốn ảnh Ghost Analytics staging cùng ngày ghi 6 Total Views, 1 Unique Visitor, 0 Members, 0 Subscribers và tỷ lệ mở/nhấp trung bình 0% trong 30 ngày. Top Content, Traffic Sources và Devices chưa đủ bằng chứng. Đây không phải dữ liệu blog chính; sáu ảnh đã lưu trong `docs/screenshots/`. Blog chính chưa tích hợp Analytics.

## Chương 3: Xây dựng hệ thống

### 3.1. Hệ thống cũ

Mốc so sánh là Ghost CMS 6 với theme tiêu chuẩn trên instance QA độc lập. Ghost nguyên bản cung cấp trang Admin, trình biên tập, Portal, Members, metadata và sitemap. Đây là mốc chức năng của nền tảng, không phải một hệ thống cũ do nhóm tự phát triển. Ảnh đối chiếu có trong [danh sách ảnh minh chứng](screenshots/README.md).

### 3.2. Hệ thống mới

Quan's Space bổ sung theme `moc-blog` mang nhận diện blog tiếng Việt, logo chữ `Q.`, bố cục đáp ứng và trang About. Trang `/search/` tìm trong tối đa 100 bài mới nhất, hỗ trợ từ khóa tiếng Việt có dấu/không dấu, phím tắt và trạng thái rỗng/không kết quả. Script Node.js dùng Ghost Admin API để tạo ba bài mẫu còn thiếu theo slug và bỏ qua slug đã tồn tại.

Compose có biến thể Mailpit cho email QA và LAN overlay cho truy cập Wi-Fi. Các luồng nội dung, lịch xuất bản, SEO, tìm kiếm, thành viên và email đã được kiểm thử theo từng ca; kết quả không đồng nghĩa mọi chức năng production đã sẵn sàng.

Analytics staging `qspace-ghost-analytics-20261213` là project riêng, không dùng volume `blogcnhn`. Ảnh Tinybird Cloud ngày 16/12 do chủ dự án cung cấp ghi Free plan (0,25 vCPU, tối đa 1 thread/request, 1.000 requests/ngày); Billing usage 51 requests, storage 0/10 GB, LLM $0/$25 miễn phí. Workspace `quans_space_analytics` thuộc Organization `quans-space`, GCP `europe-west2`, deployment #1 Live; UI hiển thị 10 data sources, 33 endpoints, 6 materializations, 4 pipes, tổng 53 resources; 7 ngày có 78 requests, 71,32 ms vCPU time, 20,9 KB average memory, không có lỗi. Inventory API read-only trước đó từng báo 43 pipes; chênh lệch này chưa giải thích. Bốn ảnh Ghost Admin ngày 16/12 ghi Overview, Web traffic, Newsletters, Growth đã hiển thị và metric 30 ngày như trên. CLI từng báo `Enterprise`; nguyên nhân chưa rõ. Truy vấn MySQL chỉ đọc trước đó xác nhận account active/Owner; chủ dự án xác nhận đăng nhập Ghost Admin thành công. Sáu ảnh đã lưu trong `docs/screenshots/`.

Ngày 17/12, chủ dự án xác nhận đã dừng 5 container staging và giữ volume. Blog chính còn 3 container chạy. Workspace riêng `quans_space_main` chưa deploy. Billing vẫn hiển thị Free, usage 0 tại thời điểm kiểm tra, CLI báo Enterprise cho cả hai workspace. Theo kết quả chủ dự án cung cấp, QA-45 PASS trong lab Docker với backend giả. Giới hạn 10 request/phút/IP và tổng 30 request/phút chưa bảo đảm quota 1.000 request/ngày. Chưa kiểm thử tích hợp thật.

## Chương 4: So sánh kết quả với sản phẩm ban đầu

| Tiêu chí | Ghost nguyên bản | Quan's Space | Bằng chứng/giới hạn |
| --- | --- | --- | --- |
| Quản trị nội dung | Ghost Admin | Giữ nguyên, dùng để soạn, sửa, xuất bản và lên lịch | QA API/browser; một số thao tác giao diện còn chưa xác nhận |
| Giao diện | Theme tiêu chuẩn | Theme tiếng Việt `moc-blog`, nhận diện `Q.`, đáp ứng nhiều kích thước | 40 tổ hợp Chrome/Edge ở đợt QA; 16 tổ hợp Chrome ở lần kiểm tra tập trung |
| Tìm kiếm | Khả năng phụ thuộc theme | Trang tìm kiếm riêng, dấu/không dấu, bàn phím | Truy vấn thực tế đạt; chỉ lập chỉ mục 100 bài mới nhất |
| Thành viên và email | Ghost Portal/Members | Dùng Portal; email kiểm thử đến Mailpit | Đăng ký, xác thực và login được kiểm thử trên staging; Mailpit được chủ dự án xác nhận |
| SEO | Ghost metadata, canonical, sitemap | Dùng metadata Ghost; About/Search có mô tả; Search `noindex,follow` | Kiểm tra cục bộ; không có domain/Search Console công khai |
| Triển khai và dữ liệu | Phụ thuộc cách cài Ghost | Compose, MySQL, volumes, Mailpit/LAN overlay; email Mailpit còn sau khởi động lại máy tính (QA-40 PASS); backup ngày 16/12 đã restore-test trên project độc lập (QA-43 PASS) | 7 bài, 4 member, 6 email khớp nguồn; staging restore có 4 volume riêng được giữ lại. Không triển khai VPS; không xóa volume |
| Web Analytics | Tích hợp riêng Tinybird khi self-host | Chưa có trên blog chính. Ảnh staging 30 ngày ghi 6 Total Views, 1 Unique Visitor, 0 Members/Subscribers, open/click rate 0%; ảnh Tinybird UI ghi Free và workspace thuộc Organization | Top Content, Sources, Devices chưa đủ bằng chứng; CLI Enterprise/Billing Free chưa được Support giải thích; UI requests không phải page views, không đảm bảo tuyệt đối không có phí; QA-39 PARTIAL |

`npm.cmd test` đạt 3/3. Các test case chi tiết và kết quả có phạm vi cụ thể trong [bảng kiểm thử](test-cases.md). Không suy diễn từ cấu hình hoặc resource inventory thành số liệu người đọc thực tế; 4 Members được báo cáo không phải Page Views.

## Chương 5: Kết luận

Quan's Space minh họa việc mở rộng Ghost CMS bằng theme, tìm kiếm, seed dữ liệu mẫu và cấu hình Compose mà vẫn giữ Ghost làm trung tâm quản trị nội dung. Các luồng cốt lõi có bằng chứng kiểm thử, bao gồm tìm kiếm tiếng Việt, nội dung, email QA qua Mailpit (dữ liệu còn sau khi khởi động lại máy tính theo xác nhận của chủ dự án), SEO cục bộ, LAN và backup/restore staging.

Giới hạn quan trọng nhất là Web Analytics chưa được tích hợp vào blog chính. Ảnh staging do chủ dự án cung cấp ghi 6 Total Views và 1 Unique Visitor trong 30 ngày, nhưng Top Content, Traffic Sources và Devices chưa đủ bằng chứng; QA-39 PARTIAL, không PASS. Billing UI/Organization hiện có bằng chứng hình ảnh nhưng CLI Enterprise/Billing Free vẫn cần Tinybird Support giải thích. Restore backup mới đã diễn tập thành công; vẫn cần xác minh token runtime, thử limiter trên hệ thống thật, duyệt xử lý URL, định danh thành viên và đề xuất lưu 30 ngày và phê duyệt cutover. Không tuyên bố không thể phát sinh phí, không nâng cấp Tinybird.
