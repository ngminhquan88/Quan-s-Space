# Ảnh minh chứng

Ảnh chụp trên hệ thống thật trong đợt QA ngày 11/12/2026. Ảnh giao diện blog chính lấy từ Quan's Space cục bộ. Ảnh Admin, Ghost nguyên bản và logo thử nghiệm dùng instance đối chiếu trên cổng 2369, với dữ liệu QA. Hai ảnh lệnh hiển thị đầu ra thực tế đã thu lại từ terminal. Danh sách ảnh QA cũ được giữ nguyên; sáu ảnh Web Analytics do chủ dự án cung cấp đã được xác nhận trong thư mục và bổ sung bên dưới.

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
| Tinybird Plan & Billing và Workspace Overview | [tinybird-free-plan.png](tinybird-free-plan.png), [tinybird-workspace-overview.png](tinybird-workspace-overview.png) |
| Ghost Analytics staging ngày 16/12/2026 | [analytics-staging-overview.png](analytics-staging-overview.png), [analytics-staging-web-traffic.png](analytics-staging-web-traffic.png), [analytics-staging-newsletters.png](analytics-staging-newsletters.png), [analytics-staging-growth.png](analytics-staging-growth.png) |

Sáu ảnh Web Analytics đã được chủ dự án cung cấp và có mặt trong thư mục. Ảnh Tinybird xác nhận Billing Free và workspace thuộc Organization `quans-space`; bốn ảnh staging ghi nhận dashboard ngày 16/12/2026 với 6 Total Views và 1 Unique Visitor trong 30 ngày. Đây là bằng chứng UI/staging tại thời điểm chụp, không phải số liệu `blogcnhn` và không bảo đảm tuyệt đối không phát sinh phí. Không chỉnh sửa ảnh gốc.

QA-39 vẫn PARTIAL: Top Content, Traffic Sources và Devices chưa có đủ bằng chứng; các ảnh staging không phải số liệu `blogcnhn`. CLI 5.0.4 từng báo `Enterprise`, chưa được Tinybird Support giải thích. Billing/Workspace screenshots là bằng chứng UI tại thời điểm chụp, không bảo đảm tuyệt đối không phát sinh phí.

Các ảnh sau vẫn còn thiếu nếu muốn báo cáo kết quả đầy đủ:

- Ghost Admin Analytics Top Content, Traffic Sources và Devices.
- Bằng chứng request tracker và event đã nhận tại Tinybird/Traffic Analytics, đã che mọi credential.

Ảnh `mobile.png` là viewport trình duyệt, không phải ảnh chụp màn hình điện thoại thật; điện thoại đã được chủ dự án xác nhận truy cập thành công, nên ảnh điện thoại chỉ là minh chứng bổ sung. Không tạo ảnh hoặc số liệu Analytics giả.
