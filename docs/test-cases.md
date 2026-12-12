# Bảng kiểm thử Quan's Space

Đợt kiểm thử ngày 11/12/2026 trên Windows, Node.js 22.16.0, Chrome headless và Ghost cục bộ tại `http://localhost:2368/`. Kết quả «Đạt một phần» chỉ áp dụng cho các bước được ghi rõ trong cột kết quả.

| Mã | Thao tác và kỳ vọng | Kết quả thực tế | Trạng thái |
| --- | --- | --- | --- |
| TC-01 | Mở trang chủ, tìm kiếm, About và bài công nghệ ở 320, 390, 768, 1440 px. Menu khả dụng, không tràn ngang, hai logo `Q.` | Chrome xác nhận cả 16 tổ hợp. Đã xem ảnh trang chủ ở 320 và 1440 px. Chrome dùng Times New Roman cho tiêu đề và Segoe UI cho đoạn giới thiệu ở cả hai chiều rộng. Thiết bị thật, trình duyệt khác và logo tải lên chưa kiểm tra | Đạt một phần |
| TC-02 | Mở các liên kết nội bộ trích từ trang chủ | Các đích được kiểm tra trả 200, gồm About, Tìm kiếm, bài viết, tag và trang chủ | Đạt |
| TC-03 | Tìm `CÔNG NGHỆ`, `cong nghe`, từ khóa Unicode dạng tách dấu, `thiet ke` và từ khóa vô nghĩa | Mỗi truy vấn hợp lệ trả đúng một bài công nghệ. Từ khóa vô nghĩa trả 0. Liên kết kết quả trỏ đúng bài | Đạt |
| TC-04 | Kiểm tra `Ctrl+K`, `⌘K`, chỉ báo focus và `Escape` trên `/search/` | Chrome xác nhận hai sự kiện phím đưa focus vào ô, có viền focus, `Escape` xóa từ khóa và kết quả | Đạt |
| TC-05 | Mở Admin, tạo nháp, sửa, đọc lại và xác nhận nháp chưa công khai | `/ghost/` trả 200. Admin API tạo, cập nhật và đọc lại nháp thành công. URL nháp trả 404. Chưa thử giao diện biên tập, xuất bản bài mới hoặc lên lịch | Đạt một phần |
| TC-06 | Mở Portal từ header, banner trang chủ và cuối bài | Cả ba nút mở biểu mẫu có ô email trên Chrome. Members API trả 200 | Đạt |
| TC-07 | Gửi đăng ký từ Portal, nhận email xác thực và kiểm tra Members | Chưa gửi biểu mẫu bằng hộp thư thử nghiệm. Chưa xác minh email xác thực, đăng nhập hoặc newsletter | Chưa kiểm thử |
| TC-08 | Kiểm tra title, canonical, Open Graph, Twitter Card, JSON-LD và thẻ mô tả | Các trang HTML đã kiểm có title, canonical, metadata chia sẻ và JSON-LD. Trang chủ và cả ba bài mẫu có một thẻ mô tả mỗi trang sau sửa. About và Tìm kiếm chưa có thẻ mô tả | Đạt một phần |
| TC-09 | Kiểm tra `robots.txt`, sitemap chính và các sitemap con | Tất cả trả 200. Sitemap chính có 4 sitemap con. Sitemap bài viết chứa 3 slug mẫu trong 4 URL bài. `robots.txt` dẫn đến sitemap chính. Chưa kiểm tra lập chỉ mục công khai | Đạt cục bộ |
| TC-10 | Phát sinh lượt truy cập và kiểm tra Ghost Admin Analytics | Compose chưa cấu hình Tinybird. Kiểm tra cấu hình và HTML cục bộ chưa xác nhận việc thu thập dữ liệu | Chưa kiểm thử đầu cuối |
| TC-11 | Chạy `npm.cmd test` | 3/3 đạt. `node --check` cho JavaScript theme và `docker compose config --quiet` cũng thành công | Đạt |
| TC-12 | Chạy seed hai lần tuần tự và đối chiếu Admin API | Mỗi lần tạo 0, bỏ qua 3. Admin API xác nhận mỗi slug mẫu xuất hiện đúng một lần ở trạng thái xuất bản | Đạt |

Bài nháp kiểm thử được giữ trong Ghost Admin với tiêu đề `[QA 11/12/2026] Quan Space - draft check (edited)`. Ba bài mẫu đã tồn tại trước khi chạy seed. Đợt này không thực hiện thử nghiệm nhập lần đầu trên cơ sở dữ liệu rỗng.

## Đợt hoàn thiện ngày 11/12/2026

Windows, Node.js 22.16.0, Ghost 6.82.0, MySQL 8.0.46, Chrome 158.0.8127.108 và Edge 158.0.4370.61. Dữ liệu QA dùng tiền tố `qa-lifecycle-quans-` và địa chỉ miền `.test`. Dùng [thư mục ảnh](screenshots/README.md) để đối chiếu các ca có ảnh.

| Mã | Ca kiểm thử | Trạng thái | Kết quả |
| --- | --- | --- | --- |
| QA-01 | Responsive Chrome, 4 trang và 5 chiều rộng | PASS | 20/20 tổ hợp ở 320, 390, 768, 1024, 1440 px. Menu và logo hiển thị, không tràn ngang hoặc mất ảnh trong phép kiểm tra trình duyệt |
| QA-02 | Responsive Edge, 4 trang và 5 chiều rộng | PASS | 20/20 tổ hợp, kiểm tra cùng điều kiện |
| QA-03 | Firefox và thiết bị thật | NOT TESTED | Firefox không có ở các vị trí cài đặt đã kiểm tra. Chưa dùng thiết bị thật |
| QA-04 | Font, bàn phím, tìm kiếm và JavaScript | PASS | Cả hai trình duyệt dùng Times New Roman và Segoe UI ở trang chủ, nhận Tab vào skip link, `Ctrl+K`, `Escape`, từ khóa có dấu, không dấu, Unicode tách dấu, tag, rỗng và không khớp. Không ghi nhận ngoại lệ JavaScript chưa xử lý trong các lượt kiểm tra |
| QA-05 | Logo tải lên và fallback | PASS | Trên Ghost đối chiếu, tài khoản QA tải và cấu hình ảnh qua Admin API có phiên đăng nhập. Theme hiển thị ảnh thật và quay lại `Q.` khi bỏ logo. Integration API của hệ thống chính trả 403 khi sửa cài đặt |
| QA-06 | Nháp, sửa, xuất bản web, hủy xuất bản | PASS | Admin API đọc lại nội dung sửa. Bài xuất bản trả 200, xuất hiện trên trang chủ và chỉ mục tìm kiếm. Sau khi hủy xuất bản, URL trả 404 và bài ra khỏi cả hai danh sách |
| QA-07 | Tạo lịch và hủy lịch | PASS | Trạng thái `scheduled` được lưu, URL công khai trả 404 khi chưa đến lịch, sau đó đưa về nháp |
| QA-08 | Tác vụ xuất bản tự động đến hạn | PASS | Lượt đầu gặp `cacheableLookup ENOTFOUND localhost`. Sau khi đổi URL cục bộ sang `127.0.0.1`, Ghost tự xuất bản bài QA đã lên lịch; URL trả 200. Sau đó đưa về nháp, URL trả 404 |
| QA-09 | Tag và tác giả | PASS | Tạo, sửa và đọc lại tag QA. Đọc danh sách tác giả hiện có, gán vào bài và đối chiếu ID |
| QA-10 | Mời nhân viên mới và đổi vai trò | NOT TESTED | Quản lý tác giả trong QA-09 giới hạn ở danh sách và gán tác giả |
| QA-11 | Trang tĩnh và ảnh bài | PASS | Tạo, sửa, đăng và hủy đăng trang QA. Tải PNG qua Admin API được HTTP 201, URL ảnh trả 200 và bài nháp lưu đúng `feature_image` |
| QA-12 | Portal và SMTP cục bộ | PASS | Chrome và Edge mở được biểu mẫu từ các vị trí đã thử. Chrome gửi đăng ký, nhận email, xác thực thành viên, đăng xuất, yêu cầu email đăng nhập riêng và đăng nhập lại |
| QA-13 | Quản lý thành viên và đọc newsletter | PASS | Đọc và đổi tên thành viên QA qua Admin API. Newsletters API trả một newsletter đang hoạt động |
| QA-14 | Gửi newsletter thật | BLOCKED | Chưa có Mailgun đã cấu hình để kiểm tra gửi hàng loạt |
| QA-15 | Thu thập Web Analytics | BLOCKED | Thiếu workspace và token Tinybird, chưa có Traffic Analytics hoạt động |
| QA-16 | SEO và liên kết cục bộ | PASS | 4 trang có một description, một canonical, Open Graph, Twitter Card và JSON-LD phân tích được. `/search/` có `noindex,follow` và Ghost vẫn phát `max-image-preview:large`. 11 đường dẫn nội bộ, sitemap chính, 4 sitemap con và robots.txt trả 200 |
| QA-17 | Lập chỉ mục công khai | BLOCKED | Chưa có domain công khai và quyền Search Console |
| QA-18 | Cấu hình production | PASS | Compose hợp lệ với biến mẫu; Ghost và MySQL không xuất cổng, Caddy có 3 ánh xạ TCP/UDP. `caddy validate` báo `Valid configuration` |
| QA-19 | Bản sao lưu | PASS | Lệnh mysqldump tạo SQL 272.800 byte, tar tạo archive 403.293 byte và liệt kê được nội dung |
| QA-20 | Khôi phục đầy đủ và chứng chỉ trên VPS | NOT TESTED | Chưa chạy restore đầy đủ hoặc cấp chứng chỉ trên domain thật |
| QA-21 | Unit test, Admin API và seed | PASS | `npm.cmd test` đạt 3/3, JavaScript qua `node --check`. Seed hai lần tạo 0, bỏ qua 3. Admin API đối chiếu ba slug mẫu đã xuất bản duy nhất |
| QA-22 | GScan theme | PASS | Trước sửa có 3 lỗi. Sau sửa còn 0 lỗi và 3 cảnh báo về card assets mặc định, font tùy biến và `limit="all"` trong chỉ mục tìm kiếm |
| QA-23 | Git status | BLOCKED | Workspace hiện không có `.git`. Đã kiểm tra cấu hình `.gitignore` |
| QA-24 | Nạp lại cấu hình chạy cục bộ | PASS | Ghost chạy tại `127.0.0.1:2368`, Mailpit báo healthy ở loopback và MySQL báo healthy trong mạng Compose. Kiểm tra lại HTTP và chạy seed thành công trên URL cuối |

## Kiểm thử tiếp nối ngày 12/12/2026

| Mã | Ca kiểm thử | Trạng thái | Kết quả |
| --- | --- | --- | --- |
| QA-25 | Docker Engine và dịch vụ hiện tại | PASS | Docker Engine 29.7.2 hoạt động. Ghost, MySQL và Mailpit đang chạy; MySQL và Mailpit healthy. Mailpit từng thoát mã 255; nguyên nhân không xác định được từ log/event còn lưu. Override hiện đặt `restart: unless-stopped`. |
| QA-26 | Unit test và smoke test Ghost hiện tại | PASS | `npm.cmd test` đạt 3/3. `/`, `/search/`, `/about/`, `/robots.txt`, `/sitemap.xml` và `/ghost/` trên cổng 2368 đều trả HTTP 200. |
| QA-27 | Backup và phục hồi dữ liệu trên staging độc lập | PASS | Tạo dump SQL và archive nội dung, kiểm tra SHA-256; phục hồi vào volume mới dưới project `quans-restore-20261212`. Số lượng bài, user và member khớp nguồn trước ca email; sáu endpoint trên cổng 2369 trả HTTP 200. Khởi động lại MySQL staging xác nhận dữ liệu vẫn đọc được. Production không bị ghi đè và không có volume bị xóa. |
| QA-28 | Web Analytics với Tinybird | BLOCKED | Chưa có workspace/token Tinybird và Compose chưa tích hợp các dịch vụ Analytics. Không phát sinh hoặc ghi nhận dữ liệu Analytics giả. |
| QA-29 | Git đồng bộ sau tài liệu mới | PASS | Commit `91855df` đã được đẩy lên `origin/main`; SHA local và remote được xác nhận trùng khớp. Không dùng force push. |
| QA-30 | Gửi email xác thực qua Portal/Mailpit | PASS | Đăng ký member QA trong Ghost staging bằng địa chỉ `.test`; Mailpit nhận email xác thực. Mở link từ thư trả HTTP 200, member staging có trạng thái `free`. Không gửi email ra ngoài và không thêm member vào production. |
| QA-31 | Khởi động lại và dừng staging an toàn | PASS | MySQL staging khởi động lại healthy và giữ member QA. Dừng lại với timeout 60 giây cho exit 0; hai volume staging được giữ nguyên. |
