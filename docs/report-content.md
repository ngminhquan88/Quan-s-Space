# Nội dung kỹ thuật cho báo cáo môn Mã nguồn mở

## 1. Cơ sở lý thuyết

Ghost là CMS mã nguồn mở phục vụ xuất bản bài viết, trang và quản lý thành viên. Quan's Space sử dụng Ghost 6 với MySQL 8.0 và Docker Compose. Handlebars render HTML ở máy chủ, còn CSS và JavaScript xử lý giao diện và tìm kiếm phía trình duyệt. Admin API xác thực bằng JWT ký HMAC-SHA256. [Ghost 6](https://ghost.org/6/) · [Admin API](https://docs.ghost.org/admin-api)

## 2. Phân tích hệ thống

Độc giả đọc và tìm bài, đăng ký bằng email. Biên tập viên soạn, chỉnh, định lịch và xuất bản. Người vận hành quản lý Compose, seed, sao lưu và triển khai. [Use Case](use-cases.md) mô tả tác nhân và luồng. [Kiến trúc](architecture.md) giải thích cách lưu trữ và các tích hợp.

## 3. Xây dựng hệ thống

### 3.1. Hệ thống cũ

Mốc so sánh là Ghost CMS 6 với theme mặc định trên hệ thống QA độc lập. Ghost cung cấp Admin, Portal, metadata, sitemap và cơ chế theme. Phần mốc chỉ phản ánh tính năng Ghost nguyên bản và ảnh chụp từ môi trường đối chiếu.

### 3.2. Hệ thống mới

Quan's Space dùng theme `moc-blog`, tên lấy từ Ghost, logo mặc định `Q.`, Times New Roman và Segoe UI. Trang tìm kiếm dùng chỉ mục do Ghost render; truy vấn tiếng Việt được chuẩn hóa dấu và giới hạn hiển thị tối đa 12 kết quả. Ghost quản lý bài và người đọc. Script seed nhập ba bài mẫu theo slug và bỏ qua slug đã tồn tại. Cấu hình Compose có biến thể SMTP thử nghiệm và biến thể triển khai sau proxy HTTPS.

## 4. So sánh kết quả với sản phẩm ban đầu

| Nhóm | Ghost nguyên bản | Quan's Space |
| --- | --- | --- |
| Trải nghiệm đọc | Bố cục theo theme mặc định | Theme tiếng Việt và nhận diện Quan's Space, kiểm tra ở nhiều kích thước |
| Tìm kiếm | Tích hợp tìm kiếm Ghost | Trang tìm kiếm riêng, hỗ trợ từ khóa có dấu và không dấu |
| Biên tập và thành viên | Ghost Admin và Portal | Các luồng Ghost được giữ và kiểm thử bằng dữ liệu QA |
| Khởi tạo và vận hành | Phụ thuộc cách cài đặt | Docker Compose, seed ba bài, tài liệu kiểm thử và quy trình sao lưu |

Kết quả chi tiết và giới hạn phạm vi nằm trong [bảng Test Case](test-cases.md). Ngày 12/12/2026, luồng email xác thực được kiểm tra bằng Mailpit trên staging độc lập; điều này không thay thế kiểm thử SMTP production. Số liệu truy cập, tình trạng lập chỉ mục và tình trạng gửi newsletter vẫn cần kiểm tra ở môi trường tích hợp thực tế.

## 5. Kết luận

Dự án đáp ứng mục tiêu xây dựng blog tiếng Việt và tùy biến trải nghiệm đọc trên một CMS mã nguồn mở. Các bài mẫu và kết quả kiểm thử có thể dùng để trình diễn. Những phần tích hợp ngoài và triển khai công khai được ghi theo điều kiện thực tế trong [checklist bàn giao](final-checklist.md).
