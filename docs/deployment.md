# Triển khai Quan's Space

## VPS và HTTPS

1. Chuẩn bị VPS Linux có Docker Engine và Docker Compose v2 hỗ trợ `!reset`, tên miền trỏ A/AAAA tới VPS, cùng tường lửa cho SSH, TCP 80/443 và UDP 443 nếu cần HTTP/3. Giữ MySQL trong mạng Compose.
2. Chuyển mã nguồn và tạo `.env` từ `.env.example` nếu triển khai mới. Đặt mật khẩu ngẫu nhiên và quyền `chmod 600 .env`. Đặt `GHOST_DOMAIN` thành tên miền thuần và `GHOST_URL` thành URL HTTPS tương ứng để script Node dùng đúng địa chỉ. Khi chuyển hệ thống có dữ liệu, dùng quy trình [sao lưu và khôi phục](backup-restore.md).
3. Chạy các lệnh sau trong thư mục dự án.

   ```sh
   docker compose -f docker-compose.yml -f compose.production.yml config --quiet
   docker compose -f docker-compose.yml -f compose.production.yml up -d
   docker compose -f docker-compose.yml -f compose.production.yml ps
   ```

`compose.production.yml` bỏ ánh xạ cổng của Ghost và đặt URL từ tên miền. Caddy nhận lưu lượng công khai và chuyển tiếp tới `ghost:2368`. Caddy lưu trạng thái chứng chỉ trong `caddy_data`. Không dùng override Mailpit trên VPS. Khi đã có dịch vụ SMTP, thêm `-f compose.smtp.yml` vào cùng các lệnh và điền các biến `SMTP_*` trong `.env`. [Caddy Automatic HTTPS](https://caddyserver.com/docs/automatic-https) · [Cấu hình mail Ghost](https://docs.ghost.org/config/#mail)

Kiểm tra HTTPS, chuyển hướng HTTP, `/ghost/`, canonical, sitemap và đường dẫn ảnh từ ngoài VPS. Kiểm tra cổng 3306 và 2368 không được công bố. Ghost gọi lại Admin API khi đến lịch xuất bản. Từ container Ghost, tên miền production cần phân giải và truy cập được qua Caddy. Xác minh luồng đăng ký bằng hộp thư kiểm thử trước khi mở đăng ký công khai. Bản dựng VPS và việc cấp chứng chỉ cần tên miền và máy chủ thật.

## Web Analytics

Ghost 6 tự lưu trữ dùng Ghost Admin để xem báo cáo, dịch vụ Traffic Analytics để thu sự kiện, và Tinybird để lưu trữ/truy vấn. Các biến Tinybird trong `.env.example` là mẫu để chuyển sang cấu hình `ghost-docker` chính thức. Compose cơ bản chưa dùng các biến này. [Ghost Docker và Tinybird](https://docs.ghost.org/install/docker#enabling-web-analytics)

1. Chuẩn bị bản sao staging, đối chiếu phiên bản Ghost và sao lưu trước khi chuyển cấu hình. Dùng hướng dẫn Docker chính thức để chuẩn bị Traffic Analytics, reverse proxy và các tác vụ Tinybird trong staging.
2. Tạo workspace Tinybird. Chạy `tinybird-login`, `tinybird-sync`, `tinybird-deploy` và `tinybird-login get-tokens` theo hướng dẫn. Các tác vụ này đồng bộ schema rồi tạo các datasource, pipe và endpoint.
3. Nhập `TINYBIRD_API_URL`, `TINYBIRD_WORKSPACE_ID`, `TINYBIRD_ADMIN_TOKEN` và `TINYBIRD_TRACKER_TOKEN` vào `.env` riêng của cấu hình đó. Bật profile `analytics`. Giữ secret đồng bộ riêng nếu bật Automation Analytics.
4. Mở trang chủ ở cửa sổ riêng tư, kiểm tra request thu sự kiện rồi đối chiếu lượt xem trong Ghost Admin. Chỉ áp dụng cấu hình sau khi bản staging hoạt động.

Workspace và các token Tinybird chưa được cung cấp. Việc thu thập và hiển thị lượt xem vẫn chờ xác minh.

## Google Search Console

Sau khi domain công khai hoạt động, tạo Domain property và xác minh bằng DNS TXT. Gửi `/sitemap.xml`, dùng URL Inspection kiểm tra trang chủ và một bài đã xuất bản, rồi theo dõi báo cáo Pages. `/search/` cho phép trình thu thập truy cập để đọc `noindex,follow` ngay cả khi Ghost vẫn liệt kê URL đó trong sitemap trang. Kiểm tra trạng thái lập chỉ mục từ Search Console sau khi Google xử lý. [Thêm property](https://support.google.com/webmasters/answer/34592) · [Gửi sitemap](https://support.google.com/webmasters/answer/7451001)
