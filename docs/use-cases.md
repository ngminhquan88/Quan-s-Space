# Use Case

```mermaid
flowchart LR
    Reader([Độc giả]) --> Read((Đọc bài và tìm bài))
    Reader --> Portal((Đăng ký và đăng nhập))
    Editor([Biên tập viên]) --> Posts((Soạn, định lịch và xuất bản))
    Editor --> SEO((Biên tập metadata và trang tĩnh))
    Owner([Quản trị viên]) --> Portal
    Owner --> Members((Quản lý thành viên))
    Ops([Người vận hành]) --> Seed((Seed và sao lưu))
    Ops --> Analytics((Cấu hình đo lưu lượng))
```

| Mã | Tác nhân và mục tiêu | Điều kiện | Luồng chính | Ngoại lệ hoặc kết quả |
| --- | --- | --- | --- | --- |
| UC-01 | Độc giả đọc bài | Có bài đã xuất bản | Mở trang chủ, chọn tiêu đề hoặc chủ đề, đọc bài | Ghost trả 404 cho đường dẫn không tồn tại hoặc bài nháp chưa công khai |
| UC-02 | Độc giả tìm bài | Trang `search` đã xuất bản, JavaScript bật; chỉ mục gồm tối đa 100 bài mới nhất | Mở Tìm kiếm, nhập từ khóa có dấu hoặc không dấu, chọn kết quả | Bài cũ hơn không được lập chỉ mục. Từ khóa trống hoặc không khớp có thông báo riêng. `Escape` xóa từ khóa |
| UC-03 | Biên tập viên quản lý bài | Có tài khoản Ghost Admin và quyền phù hợp | Tạo nháp, chỉnh nội dung, xem trước, sau đó xuất bản hoặc lên lịch | Nháp được giữ trong Admin. Kiểm tra tùy chọn gửi newsletter trước khi xuất bản |
| UC-04 | Độc giả đăng ký thành viên | Đăng ký được bật, email xác thực đã cấu hình | Mở Portal, nhập email, hoàn tất xác thực từ hộp thư | Khi email không đến, kiểm tra spam và cấu hình gửi. Quản trị viên đối chiếu trong **Members** |
| UC-05 | Quản trị viên quản lý SEO | Có quyền chỉnh bài và cấu hình site | Điền mô tả SEO và thông tin chia sẻ, xuất bản, kiểm tra HTML và sitemap | Trang thiếu mô tả SEO có thể không có thẻ `description`. Kiểm tra lập chỉ mục trên tên miền công khai |
| UC-06 | Người vận hành nhập bài mẫu | Ghost chạy, Admin API key hợp lệ | Chạy `npm.cmd run seed`, đọc số bài tạo và bỏ qua | Slug có sẵn được bỏ qua. Có thể chạy lại tuần tự sau lỗi giữa chừng |
| UC-07 | Quản trị viên xem lưu lượng | Web Analytics đã cấu hình | Truy cập thử, xác nhận sự kiện trong Ghost Admin | Khi chưa có Tinybird, ghi nhận Web Analytics chưa cấu hình |

**Trạng thái UC-07:** đây là use case mục tiêu, chưa đạt trên blog chính. Analytics staging đã có metadata tài nguyên nhưng chưa được chạy hoặc kiểm thử bằng lượt truy cập thật; đối chiếu [bảng test cases](test-cases.md), các ca TC-10 và QA-39.
