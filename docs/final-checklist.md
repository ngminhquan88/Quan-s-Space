# Checklist bàn giao

- [x] Ghi kết quả thực tế và các phần còn chờ trong [bảng kiểm thử](test-cases.md).
- [x] Giữ ba slug bài mẫu. Bài và trang QA trên hệ thống chính đã về trạng thái nháp sau các ca xuất bản.
- [x] Chụp [ảnh minh chứng](screenshots/README.md) từ blog chính và Ghost đối chiếu dùng dữ liệu QA.
- [x] Kiểm tra Docker Engine, Ghost/MySQL và Mailpit; xác minh luồng xác thực email qua Mailpit trên staging độc lập.
- [x] Tạo backup có checksum và diễn tập restore DB/nội dung trên staging độc lập, không xóa hoặc ghi đè volume production.
- [ ] Kiểm tra site trên thiết bị thật, nhập logo chính thức nếu cần và xác nhận từ Ghost Admin chính.
- [ ] Chuẩn bị SMTP giao dịch production và gửi thử tới hộp thư kiểm thử. Cấu hình Mailgun riêng cho newsletter khi cần phát hành qua email.
- [ ] Chuẩn bị workspace và token Tinybird nếu cần đo lưu lượng.
- [ ] Trỏ DNS, xác minh HTTPS và gửi sitemap trong Search Console sau triển khai.
- [ ] Diễn tập khôi phục trên VPS/domain production khi có máy chủ; hiện mới xác minh staging cục bộ.
