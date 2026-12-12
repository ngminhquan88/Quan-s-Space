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

Ghost 6+ hỗ trợ Web Analytics tự host với Tinybird thông qua bộ cài Docker Preview chính thức (`ghost-docker`) và một workspace Tinybird đang hoạt động. Cấu hình của dự án hiện dùng `docker-compose.yml` tối giản, **không** có profile `analytics`, Traffic Analytics, các tác vụ Tinybird hoặc định tuyến reverse proxy tương ứng. Vì vậy, các biến mẫu trong `.env.example` chưa thể bật Analytics bằng cách thêm token hoặc đặt `COMPOSE_PROFILES=analytics`. [Hướng dẫn Docker và Tinybird của Ghost](https://docs.ghost.org/install/docker#enabling-web-analytics) · [Tích hợp Tinybird](https://ghost.org/integrations/tinybird/)

Trước khi tích hợp vào Compose hiện tại:

1. Tạo hoặc xác nhận workspace Tinybird. Trang giá chính thức hiện nêu gói Free không cần thẻ thanh toán, gồm 1.000 request/ngày và 10 GB lưu trữ. Trang này đồng thời hiển thị mức giá Developer không nhất quán (`$49/month` ở phần đầu và `Starting at $25/month` ở bảng); kiểm tra lại giá/điều khoản trước khi cân nhắc gói trả phí. Không tự đăng ký dịch vụ trả phí. [Tinybird pricing](https://www.tinybird.co/pricing)
2. Xây dựng cấu hình bổ sung tương thích với Compose hiện tại dựa trên bộ dịch vụ chính thức: Traffic Analytics, đồng bộ/deploy Tinybird và định tuyến endpoint. Không thay thế Compose hiện tại hoặc tạo database mới để tránh ảnh hưởng dữ liệu.
3. Chạy thử trên cấu hình staging độc lập, kiểm tra phiên bản Ghost và sao lưu/khôi phục trước khi áp dụng lên dữ liệu hiện có.
4. Lưu `TINYBIRD_API_URL`, `TINYBIRD_WORKSPACE_ID`, `TINYBIRD_ADMIN_TOKEN` và `TINYBIRD_TRACKER_TOKEN` chỉ trong `.env` bị Git bỏ qua. `TINYBIRD_SYNC_AUTH` chỉ cần nếu bật Automation Analytics; không đưa token vào Git hay ảnh minh chứng.
5. Sau khi cấu hình được kiểm thử, mở site để phát sinh sự kiện thật và xác nhận sự kiện cùng báo cáo trong Ghost Admin. Chỉ chụp ảnh minh chứng từ dữ liệu thực.

Ngày 12/12/2026, tài liệu chính thức xác nhận hỗ trợ Ghost 6+ theo Docker Preview, nhưng chưa xác nhận tích hợp của dự án. Gói Free có thể dùng để bắt đầu nếu hạn mức đáp ứng; chưa tạo workspace hoặc cung cấp token. Docker daemon hiện không chạy nên chưa thể dựng staging hoặc kiểm thử thu thập sự kiện. Cần hoàn tất cấu hình bổ sung và có thông tin Tinybird trước khi báo Analytics hoạt động.

## Google Search Console

Sau khi domain công khai hoạt động, tạo Domain property và xác minh bằng DNS TXT. Gửi `/sitemap.xml`, dùng URL Inspection kiểm tra trang chủ và một bài đã xuất bản, rồi theo dõi báo cáo Pages. `/search/` cho phép trình thu thập truy cập để đọc `noindex,follow` ngay cả khi Ghost vẫn liệt kê URL đó trong sitemap trang. Kiểm tra trạng thái lập chỉ mục từ Search Console sau khi Google xử lý. [Thêm property](https://support.google.com/webmasters/answer/34592) · [Gửi sitemap](https://support.google.com/webmasters/answer/7451001)
