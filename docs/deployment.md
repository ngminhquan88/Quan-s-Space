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

Ghost 6+ hỗ trợ Web Analytics tự host với Tinybird thông qua bộ cài Docker Preview chính thức (`ghost-docker`) và một workspace Tinybird đang hoạt động. Cấu hình blog chính dùng `docker-compose.yml` riêng, **không** có profile `analytics`, Traffic Analytics, tác vụ Tinybird hoặc định tuyến reverse proxy tương ứng. Thêm token hoặc đặt `COMPOSE_PROFILES=analytics` không tự bật Analytics. [Hướng dẫn Docker và Tinybird của Ghost](https://docs.ghost.org/install/docker#enabling-web-analytics) · [Tích hợp Tinybird](https://ghost.org/integrations/tinybird/)

### Điều kiện Tinybird Free và quy trình tham khảo

Tài liệu chính thức hiện ghi Free không cần thẻ và gồm shared compute 0,25 vCPU (burst tối đa 3x), 1 thread, 1.000 request/ngày cho mỗi organization và 10 GB lưu trữ. Giới hạn được áp dụng ở cấp organization và dùng chung giữa các workspace. Chủ dự án xác nhận Billing UI của `quans-space` hiển thị Free và usage 0; phản hồi dựa trên tài liệu cũng cho biết Free không cần thẻ và quota được thực thi. Tuy nhiên, CLI 5.0.4 từ workspace đã xác minh vẫn báo `Enterprise`; chưa có xác nhận trực tiếp từ nhân viên Tinybird cho tài khoản. Mâu thuẫn này vẫn là blocker cho runtime test, không phải lý do để deploy hay phát sinh lượt truy cập. [Tinybird pricing](https://www.tinybird.co/pricing) · [Pricing plans](https://www.tinybird.co/docs/forward/pricing) · [Free plan](https://www.tinybird.co/docs/forward/pricing/free)

**Không khởi động Analytics staging hoặc tạo lượt truy cập lúc này.** Các bước dưới đây là tham khảo cho thiết lập mới; không chạy lại `clone`, `tinybird-sync`, `tinybird-deploy`, tạo token, truy vấn dữ liệu hoặc page hit. Staging đã tồn tại, credential đã được refresh và metadata resource đã xác minh chỉ đọc. Cần làm rõ khác biệt CLI `Enterprise`/Billing UI `Free` và có chấp thuận kiểm thử trước khi chạy.

1. **Xác nhận điều kiện và phạm vi.** Chủ dự án đã xác nhận Organization `quans-space`, workspace `quans_space_analytics`, role admin và Billing UI Free. Tài liệu chính thức mô tả plan ở cấp Organization, nhưng CLI đúng workspace vẫn báo `Enterprise`; phản hồi dựa trên tài liệu chưa phải xác nhận nhân viên cho tài khoản. Không chạy runtime test khi khác biệt này còn chưa giải quyết. Tài liệu cài đặt đầy đủ nêu Linux, domain/DNS và SMTP giao dịch; các mục này không cần cho demo cục bộ HUMG.
2. **Staging độc lập (đã có; không tạo lại).** Project `qspace-ghost-analytics-20261213` đã được dựng từ bộ `ghost-docker`. Không clone lại hoặc tạo project, network, volume, datasource, pipe hay endpoint khác.

   ```sh
   git clone https://github.com/TryGhost/ghost-docker.git ghost-analytics-staging
   cd ghost-analytics-staging
   ```

   Các lệnh clone chỉ là tham khảo cho lần dựng mới; không chạy trong phiên bàn giao này và không dùng lại project/volume của blog chính.
3. **Cấu hình và khởi động stack thử.** Đây là hướng dẫn tham khảo, không phải bước được phép thực hiện hiện tại. Staging đang có Ghost và Traffic Analytics dừng; Caddy và MySQL còn chạy. Không khởi động container cho tới khi plan conflict được làm rõ và chủ dự án cho phép:

   ```sh
   docker compose pull
   docker compose up -d
   ```

   Hoàn tất thiết lập Ghost Admin trên instance thử nghiệm. Không dùng `docker compose down -v`.

4. **Tinybird schema (đã có metadata; không sync/deploy lại).** GET chỉ đọc đã xác minh 10 datasource, 43 pipe cùng metadata endpoint Analytics. Không chạy các lệnh `tinybird-sync` hoặc `tinybird-deploy` cho staging hiện có. Các lệnh dưới đây chỉ minh họa quy trình của một cài đặt mới:

   ```sh
   docker compose run --rm tinybird-login
   docker compose run --rm tinybird-sync
   docker compose run --rm tinybird-deploy
   docker compose run --rm tinybird-login get-tokens
   ```

   Không chạy các lệnh này cho đến khi có kế hoạch triển khai riêng được phê duyệt; tài nguyên hiện có không được deploy lại.

5. **Cấu hình profile Analytics.** Lấy API URL, workspace ID, admin token và tracker token từ lệnh `get-tokens`; đặt các giá trị vào phần Tinybird trong `.env` riêng của stack thử (`TINYBIRD_API_URL`, `TINYBIRD_WORKSPACE_ID`, `TINYBIRD_ADMIN_TOKEN`, `TINYBIRD_TRACKER_TOKEN`). Đặt `COMPOSE_PROFILES=analytics` trong chính stack `ghost-docker`. Không đưa token vào Git, log công khai hoặc ảnh minh chứng. `TINYBIRD_SYNC_AUTH` chỉ cần cho Automation Analytics beta, không phải Web Analytics cơ bản.

6. **Bật và xác minh dữ liệu thật.** Chưa thực hiện. Sau khi chủ dự án xác nhận plan/chi phí đủ điều kiện và cho phép, chỉ dùng 3–5 lượt đọc trang thật; không chèn event, chạy script traffic hoặc automation giả. QA-39 vẫn NOT RUN.

   ```sh
   docker compose pull
   docker compose up -d
   ```

   Mở trang thử để tạo lượt truy cập thật, rồi xác nhận sự kiện xuất hiện trong mục Analytics của Ghost Admin. Chỉ ghi nhận/chụp ảnh nếu số liệu thực hiển thị.

7. **Đánh giá tích hợp vào Quan's Space sau proof of concept.** Compose hiện tại không có các dịch vụ/profile/định tuyến trên; `COMPOSE_PROFILES=analytics` hoặc thêm token vào `.env` hiện tại sẽ không bật tính năng. Sau khi có kết quả thử và được chủ dự án duyệt, cần thiết kế overlay tương thích với phiên bản Ghost/Compose của dự án, phục hồi backup vào staging với volume/cổng riêng, kiểm thử rồi mới đề xuất áp dụng. Giữ nguyên các volume hiện có.

### Trạng thái Analytics staging

- Project `qspace-ghost-analytics-20261213` có Ghost 6.82.0, MySQL 8.0.46, Caddy 2.11.9 và `ghost/traffic-analytics:1.0.604`. Caddy chỉ bind `127.0.0.1:80`; Caddy/Traffic/Ghost/MySQL ở network riêng, không dùng volume của `blogcnhn`. Ghost và Traffic Analytics đang dừng; Caddy và MySQL còn chạy.
- Caddy import route `/.ghost/analytics/*`, viết lại đường dẫn rồi proxy tới `traffic-analytics:3000`. Caddy `validate` đạt, TCP Ghost→Traffic đạt, và log Traffic/Caddy được kiểm tra không có lỗi liên quan. Đây chỉ xác minh cấu hình và kết nối nội bộ, không phải kiểm thử page hit.
- GET API chỉ đọc trong workspace đã xác minh trả 10 datasource (gồm `analytics_events` và `analytics_events_test`), 43 pipes và endpoints cho KPI, active visitors, post visitor counts, top pages, sources và devices. Không deploy lại resource hiện có.
- CLI `tb workspace current` chạy thành công từ `C:\Users\Asus\tinybird-setup`, role admin/current true, nhưng plan là `Enterprise`. GET chỉ đọc xác nhận tên token và admin/tracker trong staging khớp registry; admin token đọc được inventory. Credential values không được ghi vào tài liệu.
- Ghost Admin có mục Members/Growth mặc định. Chủ dự án báo 4 Members nhưng không có Page Views/Unique Visitors; Members không phải lượt truy cập web. Không mở trang staging, không gửi event giả, không truy vấn event và không chụp ảnh thống kê trong lượt này.
- Billing UI Free, usage 0 và quota được chủ dự án xác nhận; tài liệu chính thức nói plan áp dụng ở cấp Organization và Free không cần thẻ. Tuy vậy CLI vẫn báo `Enterprise` và chưa có xác nhận trực tiếp từ nhân viên Tinybird. Chưa có event, lượt xem, metric hoặc kiểm thử runtime; không thể kết luận Analytics hoạt động.

### Phương án tích hợp blog chính (chưa áp dụng)

Blog `blogcnhn` hiện phục vụ trực tiếp Ghost trên `192.168.1.231:2368`, không có Caddy hoặc Traffic Analytics. Tracker endpoint cùng origin phải đi qua Caddy; nếu được duyệt, Caddy sẽ nhận binding LAN port 2368, proxy nội bộ tới Ghost và route analytics tới Traffic Analytics. Ghost sẽ không còn host binding trực tiếp, nhưng URL trình duyệt `http://192.168.1.231:2368` và Firewall scope được giữ. `compose.analytics.yml` có thể bổ sung profile/Traffic Analytics và các tác vụ schema; chỉ tái sử dụng datasource/token sau khi xác minh chúng còn hợp lệ, không deploy lại mặc định. Giữ nguyên `-p blogcnhn`, MySQL, hai volume Ghost, theme, SMTP Mailpit và tìm kiếm/SEO.

Trước tích hợp cần: (1) làm rõ plan CLI `Enterprise`/Billing UI `Free` và xác nhận không có chi phí; credential admin/tracker đã refresh và shared secret đã thay mới, không cần xoay vòng lần nữa nếu không có sự cố mới; (2) kiểm thử staging bằng traffic thật và đạt tiêu chí; (3) được chủ dự án duyệt; (4) backup mới MySQL/nội dung kèm checksum; (5) kiểm tra cổng 2368 và Caddy; (6) chuẩn bị rollback bằng cách bỏ overlay, khôi phục binding Ghost LAN cũ và khởi động lại cùng project/volume, tuyệt đối không dùng `down -v`. Chưa chạy backup mới hoặc thay đổi blog chính. Tích hợp blog chính không phải điều kiện bắt buộc cho demo HUMG nếu staging không thể được kiểm thử.

### Phương án dự phòng: Umami self-hosted

Umami là lựa chọn mã nguồn mở tự host; Docker Compose chính thức đi cùng PostgreSQL, không dùng lại MySQL của Ghost. Cần thêm dịch vụ/database riêng, `APP_SECRET`, script tracker trong `<head>` và dashboard Umami riêng; không tự xuất hiện trong Ghost Admin. Tài liệu Umami liệt kê visitor/session, URL, referrer, browser, OS, device/screen, UTM và một số insight; định danh visitor mặc định dựa trên hash của website ID, IP, User-Agent và salt xoay vòng (IP không lưu thành trường analytics chuẩn). Chi phí SaaS có thể tránh bằng self-host, nhưng vẫn dùng CPU/disk/backup của máy chủ và cần vận hành PostgreSQL. Phức tạp thấp hơn đồng bộ Tinybird tùy biến nhưng không tích hợp native với Ghost Admin. **Chỉ là phương án đề xuất; chưa cài đặt hoặc đổi kiến trúc.** [Umami installation](https://docs.umami.is/docs/install) · [Collect data](https://docs.umami.is/docs/collect-data) · [Metric definitions](https://docs.umami.is/docs/metric-definitions)

## Google Search Console

Sau khi domain công khai hoạt động, tạo Domain property và xác minh bằng DNS TXT. Gửi `/sitemap.xml`, dùng URL Inspection kiểm tra trang chủ và một bài đã xuất bản, rồi theo dõi báo cáo Pages. `/search/` cho phép trình thu thập truy cập để đọc `noindex,follow` ngay cả khi Ghost vẫn liệt kê URL đó trong sitemap trang. Kiểm tra trạng thái lập chỉ mục từ Search Console sau khi Google xử lý. [Thêm property](https://support.google.com/webmasters/answer/34592) · [Gửi sitemap](https://support.google.com/webmasters/answer/7451001)
