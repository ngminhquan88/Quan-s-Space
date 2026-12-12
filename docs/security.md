# Bảo mật và dữ liệu nhạy cảm

- Compose mặc định bind Ghost vào `127.0.0.1`. Trong cấu hình production, chỉ Caddy xuất cổng HTTP/HTTPS. MySQL dùng tài khoản ứng dụng riêng và kết nối trong mạng Compose. Giữ đăng nhập từ xa của MySQL và việc công bố cổng 3306 ngoài phạm vi vận hành thông thường.
- Giữ mật khẩu, Admin API key, SMTP, Mailgun và Tinybird trong `.env` hoặc kho quản lý secret. `.gitignore` bỏ qua `.env`, biến thể `.env.*` và `backups/`; `.env.example` chỉ chứa mẫu. Chạy `docker compose config --quiet` khi xác thực cấu hình để tránh in biến đã nội suy.
- Cấp role Ghost phù hợp từng người. Khóa integration seed dùng cho tác vụ có quyền ghi bài. Thu hồi và tạo khóa mới khi khóa bị lộ. Dùng HTTPS và giữ các thiết lập xác thực nhân viên của Ghost.
- Mailpit là công cụ QA cục bộ. UI bind loopback, SMTP chỉ có trong mạng Compose. Email xác thực chứa liên kết đăng nhập, vì vậy tránh đưa hộp thư hoặc URL đó vào ảnh minh chứng.
- Ảnh Admin trong thư mục minh chứng lấy từ môi trường dữ liệu QA độc lập. Bản sao lưu dữ liệu thật cần mã hóa, hạn chế quyền đọc và bảo quản riêng với mã nguồn.
- Trước mỗi lần nâng cấp, sao lưu và diễn tập khôi phục ở môi trường riêng. Kiểm tra log sau khi khởi động và mở các trang quan trọng qua HTTPS.
