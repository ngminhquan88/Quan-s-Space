# Ảnh minh chứng

Ảnh chụp trên hệ thống thật trong đợt QA ngày 11/12/2026. Ảnh giao diện blog chính lấy từ Quan's Space cục bộ. Ảnh Admin, Ghost nguyên bản và logo thử nghiệm dùng instance đối chiếu trên cổng 2369, với dữ liệu QA. Hai ảnh lệnh hiển thị đầu ra thực tế đã thu lại từ terminal. Đã đối chiếu thư mục với danh sách: hiện có 17 PNG và cả 17 đều được liên kết bên dưới; không có ảnh hiện hữu nào bị thiếu liên kết hoặc bị tạo thêm trong lượt bàn giao.

| Hạng mục | Tệp |
| --- | --- |
| Trang chủ Ghost nguyên bản | [ghost-original-home.png](ghost-original-home.png) |
| Trang chủ Quan's Space và mobile | [home.png](home.png), [mobile.png](mobile.png) |
| Bài viết, Tìm kiếm và About | [article.png](article.png), [search.png](search.png), [about.png](about.png) |
| Admin Dashboard và trình soạn thảo | [admin-dashboard.png](admin-dashboard.png), [admin-editor.png](admin-editor.png), [admin-page-editor.png](admin-page-editor.png) |
| Tùy chọn xuất bản và lên lịch | [admin-publish.png](admin-publish.png), [admin-schedule.png](admin-schedule.png) |
| Quản lý thành viên và Ghost Portal | [admin-members.png](admin-members.png), [portal.png](portal.png) |
| SEO và logo tải lên | [admin-seo.png](admin-seo.png), [reference-custom-logo.png](reference-custom-logo.png) |
| Docker Compose và unit test | [docker.png](docker.png), [unit-test.png](unit-test.png) |

Ảnh Dashboard hiện có chỉ minh họa giao diện Admin và các mục Ghost mặc định; không phải bằng chứng Web Analytics đang thu thập Page Views. Chủ dự án báo Admin hiện có 4 Members nhưng chưa có Page Views/Unique Visitors. Billing UI được chủ dự án xác nhận Free và resource metadata đã xác minh bằng GET chỉ đọc; CLI vẫn báo `Enterprise`, Ghost/Traffic Analytics chưa khởi động và chưa có dữ liệu event thật. Vì vậy, các ảnh sau đây còn thiếu nếu Analytics được đưa vào báo cáo như kết quả đã chạy:

- Ghost Admin Analytics có Page Views, Unique Visitors và Top Pages được tạo từ lượt truy cập thật.
- Kết quả truy vấn/endpoint cho Sources và Devices, chỉ khi dữ liệu thật có các chiều này.
- Bằng chứng request tracker và event đã nhận tại Tinybird/Traffic Analytics, đã che mọi credential.

Ảnh chụp billing Free đã che thông tin tài khoản có thể bổ sung như tài liệu giải thích plan conflict, nhưng không bắt buộc và không thay thế xác minh thực tế. Ảnh `mobile.png` là viewport trình duyệt, không phải ảnh chụp màn hình điện thoại thật; điện thoại đã được chủ dự án xác nhận truy cập thành công, nên ảnh điện thoại chỉ là minh chứng bổ sung. Không tạo ảnh hoặc số liệu Analytics giả.
