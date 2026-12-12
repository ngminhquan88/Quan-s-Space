# Quan's Space — blog cá nhân với Ghost CMS

Cập nhật lần cuối ngày 11/12/2026.

Blog tiếng Việt dùng Ghost CMS, MySQL 8, Docker Compose và theme Handlebars riêng. Ghost cung cấp trang quản trị, bài viết/trang, thành viên, SEO và số liệu phân tích; theme cung cấp giao diện đáp ứng cho điện thoại, tìm kiếm bài viết và các nút đăng ký thành viên.

## Yêu cầu

- Node.js 20.6 trở lên và npm để chạy seed với `--env-file`
- Docker Desktop đang chạy với Linux containers và Docker Compose v2
- Cổng 2368 chưa được ứng dụng khác sử dụng

Trên Windows, Ghost-CLI không cài đặt trực tiếp như một dịch vụ Windows. Cấu hình Docker Compose bên dưới là cách chạy Ghost và MySQL được hỗ trợ cho môi trường này.

## Chạy lần đầu

1. Tạo tệp cấu hình cục bộ và thay cả hai mật khẩu bằng các giá trị ngẫu nhiên dài:

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

2. Khởi động MySQL và Ghost:

   ```powershell
   docker compose up -d
   docker compose ps
   ```

   Lần đầu Docker tải image, khởi tạo cơ sở dữ liệu và có thể cần vài phút. Xem log nếu trang chưa sẵn sàng:

   ```powershell
   docker compose logs -f ghost
   ```

3. Mở `http://127.0.0.1:2368/ghost/`, hoàn tất thiết lập tài khoản quản trị. Đặt tiêu đề website là **Quan's Space** và kích hoạt theme `moc-blog` trong **Settings → Design & branding**. Theme lấy tên hiển thị từ `{{@site.title}}`.

4. Tạo và xuất bản một trang có tiêu đề **Tìm kiếm**, slug `search`. Theme `page-search.hbs` hiển thị giao diện tìm kiếm và đánh dấu `noindex,follow` cho trang.

5. Trong **Settings → Membership**, bật đăng ký thành viên và chọn cách gửi email phù hợp. Các nút trên trang sử dụng Ghost Portal.

## Dữ liệu mẫu

Trong Ghost Admin, mở **Settings → Integrations** và tạo integration nội bộ. Lưu Admin API key vào biến `GHOST_ADMIN_API_KEY` trong tệp `.env` cục bộ. Lệnh seed nạp tệp này bằng `node --env-file=.env`.

```powershell
npm.cmd run seed
```

Importer tạo ba bài viết mẫu đã xuất bản. Những slug đã có sẽ được giữ nguyên và bỏ qua; script không xóa hoặc sửa nội dung hiện có. API key chỉ nên dùng cục bộ, không đưa vào Git.

## Sử dụng Ghost Admin

- **Bài viết và trang:** tạo, soạn thảo, lên lịch và xuất bản tại `/ghost/`.
- **Tìm kiếm:** trang `/search/` lọc tiêu đề, đoạn trích và tag của các bài viết đã xuất bản. Hỗ trợ từ khóa tiếng Việt có dấu hoặc không dấu, `Ctrl+K` / `⌘K` và phím `Escape`.
- **Thành viên:** đăng ký và quản lý thành viên qua Ghost Portal và mục **Members**.
- **SEO:** điền metadata và ảnh chia sẻ trong trình soạn thảo; Ghost tự xuất canonical, Open Graph và metadata SEO vào `{{ghost_head}}`.
- **Phân tích:** Web Analytics của Ghost tự lưu trữ cần cấu hình Tinybird. Compose hiện chỉ chạy Ghost và MySQL. [Tích hợp Tinybird](https://ghost.org/integrations/tinybird/)
- **Điều hướng:** cấu hình menu trong **Settings → Navigation**.

## Kiểm thử và vận hành

Chạy kiểm thử thuần Node.js (không cần Docker hay cài thêm npm package):

```powershell
npm.cmd test
```

Chạy với SMTP cục bộ để thử email thành viên. Mailpit mở tại `http://127.0.0.1:8025/`.

```powershell
docker compose -f docker-compose.yml -f compose.mailpit.yml up -d
```

Quay lại cấu hình mặc định bằng `docker compose up -d ghost`. Nếu muốn tắt Mailpit, chạy `docker compose -f docker-compose.yml -f compose.mailpit.yml stop mailpit`.

Kiểm tra container và log:

```powershell
docker compose ps
docker compose logs --tail 100 ghost db
```

Dừng ứng dụng nhưng giữ nguyên dữ liệu:

```powershell
docker compose down
```

MySQL và nội dung Ghost được lưu trong Docker volumes. **Không chạy `docker compose down -v` nếu muốn giữ bài viết, tài khoản, ảnh tải lên và thành viên**; lệnh đó xóa các volumes dữ liệu. Trước khi nâng cấp hoặc di chuyển môi trường, hãy tạo bản sao lưu database và thư mục nội dung.

## Tùy biến giao diện

Theme nằm ở `content/themes/moc-blog/` và được mount vào container. Nếu Ghost vẫn phục vụ template cũ sau khi chỉnh sửa, khởi động lại riêng Ghost để nạp theme:

```powershell
docker compose restart ghost
```

## Mã nguồn

Repository được quản lý trên [GitHub](https://github.com/ngminhquan88/Quan-s-Space), nhánh `main`. Commit khởi tạo là `215e7d1`; lần kiểm tra ngày 12/12/2026 ghi nhận commit `d79cf89` trên `origin/main`, gồm cập nhật tài liệu Giai đoạn 1. Các thay đổi kiểm thử/restore mới hơn đang ở cục bộ và chưa được commit/push.

## Trạng thái ngày 12/12/2026

- Chrome và Edge kiểm tra 4 trang ở 320, 390, 768, 1024 và 1440 px. Kiểm tra trình duyệt xác nhận font, menu, tìm kiếm và Portal. Logo tải lên và fallback đã được xác minh trên Ghost QA độc lập.
- QA nội dung đã kiểm tra nháp, xuất bản, hủy xuất bản, tự xuất bản khi đến lịch, tag, tác giả, trang và ảnh. Dùng URL mặc định dạng IP để bộ lập lịch kết nối được trong container. Nếu `.env` cũ còn trỏ `localhost`, đổi `GHOST_URL` sang `http://127.0.0.1:2368` và nạp lại dịch vụ Ghost.
- Mailpit xác nhận email đăng ký, email đăng nhập lại và đăng xuất thành viên. Newsletter thật cần Mailgun. Web Analytics cần Tinybird và Traffic Analytics.
- About và Tìm kiếm có mô tả tiếng Việt. Sitemaps, robots.txt, canonical và metadata được kiểm tra. Trang Tìm kiếm áp dụng `noindex,follow`.
- `npm.cmd test` đạt 3/3. Hai lần seed đều tạo 0, bỏ qua 3. GScan còn 3 cảnh báo và 0 lỗi.
- Cấu hình Caddy và lệnh tạo bản sao lưu đã được kiểm tra; ngày 12/12 đã phục hồi thử database và nội dung trên staging độc lập, giữ nguyên volume production. Còn cần xác minh thiết bị thật, restore trên VPS, SMTP production, newsletter, Web Analytics với Tinybird, HTTPS và lập chỉ mục trên tên miền công khai.
- Các file sửa lần này được liệt kê trong [nhật ký dự án](PROJECT_CONTEXT.md#nhật-ký-công-việc-và-các-file-đã-chỉnh-sửa).

## Tài liệu dự án

- [Kiến trúc](docs/architecture.md)
- [Use Case](docs/use-cases.md)
- [Bảng Test Case và kết quả](docs/test-cases.md)
- [So sánh Ghost nguyên bản với Quan's Space](docs/ghost-comparison.md)
- [Hướng dẫn sử dụng](docs/user-guide.md)
- [Triển khai VPS, Web Analytics và Search Console](docs/deployment.md)
- [Bảo mật](docs/security.md)
- [Sao lưu và khôi phục](docs/backup-restore.md)
- [Kịch bản demo](docs/demo-script.md)
- [Checklist bàn giao](docs/final-checklist.md)
- [Nội dung báo cáo môn Mã nguồn mở](docs/report-content.md)
- [Danh sách ảnh minh chứng](docs/screenshots/README.md)
