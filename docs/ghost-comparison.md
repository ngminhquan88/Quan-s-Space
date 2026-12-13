# Ghost nguyên bản và Quan's Space

Ở đây, Ghost nguyên bản là Ghost CMS 6 với tính năng có sẵn, dùng giao diện tiêu chuẩn làm mốc so sánh.

| Khía cạnh | Ghost CMS 6 | Quan's Space |
| --- | --- | --- |
| Giao diện công khai | Theme Ghost đang kích hoạt quyết định bố cục và thương hiệu | Theme `moc-blog`, blog tiếng Việt, logo chữ `Q.` và ảnh thay thế chữ `Q` |
| Tìm kiếm | Ghost có giao diện tìm kiếm tích hợp mà theme có thể gọi | Trang `/search/` lọc chỉ mục đã render theo tiêu đề, đoạn trích và tag, hỗ trợ từ khóa không dấu |
| Biên tập | Ghost Admin quản lý nháp, bài, trang và lịch xuất bản | Dùng cùng Ghost Admin. Có ba bài mẫu nhập qua script Node.js |
| Thành viên | Ghost quản lý thành viên và Portal | Các lời mời đăng ký ở header, trang chủ và cuối bài gọi Portal |
| SEO | Ghost sinh metadata, canonical và sitemap | Dùng metadata và sitemap của Ghost, tiêu đề trang do `meta_title` cung cấp |
| Web Analytics | Ghost tự lưu trữ cần tích hợp Tinybird cho đo lưu lượng gốc | Blog chính chưa cấu hình; staging riêng có resource metadata nhưng chưa chạy kiểm thử event/metric thật |
| Vận hành | Ghost có bản lưu trữ được quản lý và bản tự lưu trữ | Docker Compose cục bộ với Ghost 6, MySQL 8.0 và hai volume dữ liệu |

Tham khảo [Ghost 6](https://ghost.org/6/), [SEO trong Ghost](https://ghost.org/help/seo/) và [Tinybird](https://ghost.org/integrations/tinybird/).

Ảnh so sánh lấy từ [Ghost nguyên bản trên instance độc lập](screenshots/ghost-original-home.png) và [Quan's Space ở cấu hình chính](screenshots/home.png).
