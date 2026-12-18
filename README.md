# Quan's Space — blog cá nhân với Ghost CMS

Cập nhật lần cuối ngày 16/12/2026.

Blog tiếng Việt dùng Ghost CMS, MySQL 8, Docker Compose và theme Handlebars riêng. Ghost cung cấp trang quản trị, bài viết/trang, thành viên và SEO; theme cung cấp giao diện đáp ứng cho điện thoại, tìm kiếm bài viết và các nút đăng ký thành viên. Ảnh dashboard staging do chủ dự án cung cấp ngày 16/12 ghi 6 Total Views và 1 Unique Visitor trong 30 ngày; Web Analytics vẫn chưa tích hợp vào blog chính.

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
- **Tìm kiếm:** trang `/search/` lọc tiêu đề, đoạn trích và tag trong tối đa 100 bài đã xuất bản mới nhất. Hỗ trợ từ khóa tiếng Việt có dấu hoặc không dấu, `Ctrl+K` / `⌘K` và phím `Escape`.
- **Thành viên:** đăng ký và quản lý thành viên qua Ghost Portal và mục **Members**.
- **SEO:** điền metadata và ảnh chia sẻ trong trình soạn thảo; Ghost tự xuất canonical, Open Graph và metadata SEO vào `{{ghost_head}}`.
- **Phân tích:** Members/Growth mặc định của Ghost không phải thống kê lượt xem. Blog chính chưa có Web Analytics. Ảnh staging 30 ngày do chủ dự án cung cấp ngày 16/12 ghi 6 Total Views, 1 Unique Visitor, 0 Members, 0 Subscribers, Average Open Rate 0% và Average Click Rate 0%; Top Content, Traffic Sources, Devices chưa đủ bằng chứng (QA-39 PARTIAL). Ảnh Tinybird Cloud xác nhận Organization `quans-space` ở Free và workspace `quans_space_analytics` thuộc org đó; CLI 5.0.4 từng báo `Enterprise` nên mismatch vẫn chưa được giải thích, và không có bảo đảm tuyệt đối không phát sinh phí. Restore rehearsal QA-43 đã PASS; cutover vẫn cần các điều kiện bảo mật, Support và phê duyệt. Xem [trạng thái và phương án](docs/deployment.md#trạng-thái-analytics-staging). [Tích hợp Tinybird](https://ghost.org/integrations/tinybird/)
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

Ghost chỉ nhận cấu hình SMTP Mailpit khi Compose được chạy với **cả hai** file trên. Nếu Ghost đã được khởi động chỉ bằng `docker-compose.yml`, các biến mail sẽ không có trong container. Chạy từ đúng thư mục triển khai và giữ nguyên tên Compose project (`-p`, nếu đã dùng) để dùng lại đúng các volume hiện có. Để áp dụng lại override mà không đụng tới dữ liệu, dùng:

```powershell
docker compose -f docker-compose.yml -f compose.mailpit.yml up -d --force-recreate ghost
```

Mailpit nhận SMTP trong mạng nội bộ tại `mailpit:1025`; kết nối không dùng TLS và không cần thông tin xác thực. Mailpit lưu email trong SQLite tại `/data/mailpit.db`, trên named volume `mailpit_data`. Chủ dự án đã xác nhận email vẫn còn sau khi tắt và khởi động lại máy tính (QA-40: PASS); volume cũng giữ dữ liệu khi tạo lại container. Volume bị xóa nếu chạy `docker compose down -v`, vì vậy không dùng lệnh đó nếu muốn giữ email. Các lệnh Compose thông thường bên dưới không xóa volume. Kiểm tra cấu hình đã hợp nhất bằng `docker compose -f docker-compose.yml -f compose.mailpit.yml config --quiet`, sau đó kiểm tra `docker compose ps` và log Ghost.

Quay lại cấu hình mặc định bằng `docker compose up -d ghost`. Nếu muốn tắt Mailpit, chạy `docker compose -f docker-compose.yml -f compose.mailpit.yml stop mailpit`.

### Truy cập qua Wi-Fi LAN

`compose.lan.yml` chỉ dành cho máy chủ có IPv4 Wi-Fi `192.168.1.231`. Nó thay thế port binding loopback của Ghost bằng `192.168.1.231:2368:2368` và đặt Ghost URL thành `http://192.168.1.231:2368`. Override `!override` cần Docker Compose v2.24.4 trở lên.

Giữ đúng project hiện tại `blogcnhn` để dùng lại volume hiện có; lệnh dưới đây chỉ cấu hình các dịch vụ của project này, không chạy hoặc sửa Analytics staging:

```powershell
docker compose -p blogcnhn -f docker-compose.yml -f compose.mailpit.yml -f compose.lan.yml config --quiet
docker compose -p blogcnhn -f docker-compose.yml -f compose.mailpit.yml -f compose.lan.yml up -d
docker compose -p blogcnhn -f docker-compose.yml -f compose.mailpit.yml -f compose.lan.yml ps
```

Sau khi hợp nhất phải chỉ có một binding Ghost trên `192.168.1.231:2368`; MySQL không publish port và UI Mailpit vẫn chỉ bind `127.0.0.1:8025`. Volume database và content giữ nguyên. Mở `http://192.168.1.231:2368/` từ thiết bị cùng mạng Wi-Fi.

Windows Firewall đang bật. Profile Wi-Fi được kiểm tra là **Private**. Ngày 14/12/2026, chủ dự án xác nhận điện thoại truy cập thành công sau khi mở TCP 2368 trên Windows Firewall. Không mở cổng trên profile Public; hiện không cần thêm hoặc tạo lại rule. Nếu sau này kết nối bị chặn, chỉ khi đây là Wi-Fi nhà riêng đáng tin cậy, hãy tự chuyển profile sang Private (Settings → Network & internet → Wi-Fi → thuộc tính mạng → Network profile type → Private), hoặc mở PowerShell Administrator và kiểm tra rule hiện có trước khi tạo rule mới:

```powershell
Set-NetConnectionProfile -InterfaceAlias 'Wi-Fi' -NetworkCategory Private
```

Sau khi xác nhận profile là Private, nếu cần mở cổng, lệnh Administrator sau chỉ cho phép TCP 2368 trên địa chỉ máy chủ này, từ subnet `192.168.1.0/24`, và chỉ trong profile Private:

```powershell
New-NetFirewallRule -DisplayName "Quan's Space Ghost LAN TCP 2368" -Direction Inbound -Action Allow -Protocol TCP -LocalAddress 192.168.1.231 -LocalPort 2368 -RemoteAddress 192.168.1.0/24 -Profile Private
```

Không tắt Firewall hoặc mở MySQL/Mailpit ra LAN. Nếu giữ profile Public, rule Private sẽ không áp dụng và điện thoại có thể không kết nối được.

Quay về localhost mà vẫn giữ SMTP Mailpit và cùng volume:

```powershell
docker compose -p blogcnhn -f docker-compose.yml -f compose.mailpit.yml up -d
```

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

Repository được quản lý trên [GitHub](https://github.com/ngminhquan88/Quan-s-Space), nhánh `main`. Commit khởi tạo là `215e7d1`; mốc ngày 12/12/2026 là `ac42863`. Commit đồng bộ gần nhất được ghi nhận ngày 15/12/2026: `main` và `origin/main` cùng ở `1c23f66`. Các cập nhật tài liệu hiện tại vẫn ở working tree; chưa stage/commit/push.

## Trạng thái kiểm thử đến ngày 16/12/2026

- Chrome và Edge kiểm tra 4 trang ở 320, 390, 768, 1024 và 1440 px. Kiểm tra trình duyệt xác nhận font, menu, tìm kiếm và Portal. Logo tải lên và fallback đã được xác minh trên Ghost QA độc lập.
- QA nội dung đã kiểm tra nháp, xuất bản, hủy xuất bản, tự xuất bản khi đến lịch, tag, tác giả, trang và ảnh. Dùng URL mặc định dạng IP để bộ lập lịch kết nối được trong container. Nếu `.env` cũ còn trỏ `localhost`, đổi `GHOST_URL` sang `http://127.0.0.1:2368` và nạp lại dịch vụ Ghost.
- Luồng đăng ký và xác thực email đã được kiểm tra với Mailpit trên staging độc lập. SMTP production và newsletter vẫn cần dịch vụ gửi thư phù hợp; Web Analytics cần Tinybird và Traffic Analytics.
- About và Tìm kiếm có mô tả tiếng Việt. Sitemaps, robots.txt, canonical và metadata được kiểm tra. Trang Tìm kiếm áp dụng `noindex,follow`.
- `npm.cmd test` đạt 3/3. Hai lần seed đều tạo 0, bỏ qua 3. GScan sau rà soát báo 0 lỗi và 2 cảnh báo không chặn.
- Cài đặt thử từ clone GitHub độc lập thành công với Compose project, cổng 2370/8027 và volume riêng; Ghost, Admin, Mailpit trả HTTP 200 và unit test đạt 3/3.
- Restore rehearsal mới cho backup Analytics ngày 16/12 đạt QA-43 trong project/volume riêng: 7 posts, 4 members và 6 email khớp nguồn; Ghost/Admin route, search, theme CSS và Mailpit trả HTTP 200. Cả ba container rehearsal đã dừng, bốn volume được giữ lại; không kết nối Tinybird hoặc gửi event. Restore VPS, SMTP production, newsletter, HTTPS và lập chỉ mục công khai không thuộc phạm vi demo cục bộ HUMG.
- Cấu hình Caddy và lệnh tạo bản sao lưu đã được kiểm tra; ngày 12/12 và 16/12 đã restore thử trong staging độc lập, không ghi vào volume blog chính. Điện thoại thật truy cập thành công blog qua Wi-Fi LAN ngày 14/12 sau khi mở TCP 2368 trên Windows Firewall; chủ dự án có ảnh minh chứng. Ngày 15/12, chủ dự án xác nhận email Mailpit vẫn được lưu sau khi tắt và khởi động lại máy tính. Web Analytics chưa triển khai trên blog chính.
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
