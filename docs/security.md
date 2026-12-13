# Bảo mật và dữ liệu nhạy cảm

- Compose mặc định bind Ghost vào `127.0.0.1`. Trong cấu hình production, chỉ Caddy xuất cổng HTTP/HTTPS. MySQL dùng tài khoản ứng dụng riêng và kết nối trong mạng Compose. Giữ đăng nhập từ xa của MySQL và việc công bố cổng 3306 ngoài phạm vi vận hành thông thường.
- Giữ mật khẩu, Admin API key, SMTP, Mailgun và Tinybird trong `.env` hoặc kho quản lý secret. `.gitignore` bỏ qua `.env`, biến thể `.env.*` và `backups/`; `.env.example` chỉ chứa mẫu. Chạy `docker compose config --quiet` khi xác thực cấu hình để tránh in biến đã nội suy.
- Cấp role Ghost phù hợp từng người. Khóa integration seed dùng cho tác vụ có quyền ghi bài. Thu hồi và tạo khóa mới khi khóa bị lộ. Dùng HTTPS và giữ các thiết lập xác thực nhân viên của Ghost.
- Mailpit là công cụ QA cục bộ. UI bind loopback, SMTP chỉ có trong mạng Compose. Email xác thực chứa liên kết đăng nhập, vì vậy tránh đưa hộp thư hoặc URL đó vào ảnh minh chứng.
- Ảnh Admin trong thư mục minh chứng lấy từ môi trường dữ liệu QA độc lập. Bản sao lưu dữ liệu thật cần mã hóa, hạn chế quyền đọc và bảo quản riêng với mã nguồn.
- Trước mỗi lần nâng cấp, sao lưu và diễn tập khôi phục ở môi trường riêng. Kiểm tra log sau khi khởi động và mở các trang quan trọng qua HTTPS.

## Rà soát trước bàn giao HUMG

- `.env` và `.env.*` bị ignore, ngoại trừ `.env.example` là template có chủ ý; `backups/` cũng bị ignore. `.env` và các bản backup được rà soát không nằm trong Git index. Không thực hiện `git add`, commit hoặc push.
- Quét pattern credential với kết quả được che: các kết quả trong `.env.example` là chuỗi mẫu, dòng `GHOST_ADMIN_API_KEY` là comment và không đúng định dạng key Ghost; match trong `scripts/seed.mjs` là đọc biến môi trường, không phải giá trị hard-code. Không phát hiện credential thực cần đưa ra tài liệu.
- Token Tinybird staging đã được refresh trước đó; shared secret `TINYBIRD_SYNC_AUTH` đã thay mới. Giá trị credential không được in hoặc lưu vào tài liệu. Plan mismatch Tinybird vẫn chặn runtime Analytics.
- 17 ảnh PNG đã đối chiếu với danh sách minh chứng; không có ảnh hiện hữu nào thiếu liên kết. Không bổ sung ảnh chứa credential, magic link hoặc số liệu Analytics giả.
