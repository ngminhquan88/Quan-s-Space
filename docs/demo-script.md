# Kịch bản demo

1. Mở trang chủ và thay viewport xuống 390 px. Giới thiệu menu, logo `Q.`, ảnh mặc định của bài và font tiếng Việt.
2. Mở Tìm kiếm. Gõ `cong nghe`, mở bài kết quả rồi thử `Ctrl+K` và `Escape` trên trang tìm kiếm.
3. Dùng Ghost Admin với bài QA để trình bày lưu nháp, gắn tag, chọn tác giả và ảnh, rồi mở các tùy chọn xuất bản hoặc lên lịch. Dùng lựa chọn chỉ đăng web khi demo.
4. Mở Portal và minh họa email xác thực bằng Mailpit cục bộ. Che nội dung thư và liên kết xác thực nếu trình chiếu. Chỉ demo newsletter khi có Mailgun đã kiểm tra.
5. Mở `/sitemap.xml` và mã nguồn `/search/` để minh họa chính sách `noindex,follow`.
6. Chạy `docker compose ps`, `npm.cmd test` và `npm.cmd run seed` hai lần. Đối chiếu số bài tạo và số slug bỏ qua. Dùng [bảng kiểm thử](test-cases.md) để công bố trạng thái Analytics và triển khai.
