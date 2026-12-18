# Sao lưu và khôi phục

Các lệnh dưới đây dành cho shell Linux trên VPS. Dùng cùng thư mục, cấu hình Compose và project name với hệ thống muốn sao lưu. Khi phục vụ production, nhắc người vận hành về khoảng thời gian dừng ghi.

## Sao lưu

```sh
set -eu
umask 077
backup_dir="backups/$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$backup_dir"
docker compose stop ghost
trap 'docker compose start ghost' EXIT
docker compose exec -T db sh -ec 'MYSQL_PWD="$MYSQL_PASSWORD" mysqldump --single-transaction --quick --no-tablespaces -u "$MYSQL_USER" "$MYSQL_DATABASE"' > "$backup_dir/ghost.sql"
docker compose run --rm --no-deps --entrypoint tar ghost -C /var/lib/ghost/content -czf - . > "$backup_dir/ghost-content.tar.gz"
test -s "$backup_dir/ghost.sql"
tar -tzf "$backup_dir/ghost-content.tar.gz" >/dev/null
sha256sum "$backup_dir/ghost.sql" "$backup_dir/ghost-content.tar.gz" > "$backup_dir/SHA256SUMS"
docker compose start ghost
trap - EXIT
```

Sao lưu cấu hình, mã theme và cấu hình tuyến/redirect cùng bản phát hành. Sao lưu `.env` riêng trong kho secret mã hóa. Xác nhận lại HTTP sau khi bật Ghost. Định kỳ kiểm tra checksum và thử restore.

## Khôi phục trên staging độc lập

1. Tạo cấu hình staging với project name, URL và cổng riêng. Kiểm tra `docker compose -p quans-restore ps` và xác nhận đích là volume staging mới, chưa có Ghost khởi tạo schema. Kiểm tra `sha256sum -c` với đúng bản sao lưu.
2. Khởi động riêng MySQL staging và chờ báo healthy. Nhập SQL vào database staging mà `.env` định nghĩa.

   ```sh
   docker compose -p quans-restore up -d db
   docker compose -p quans-restore exec -T db sh -ec 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u "$MYSQL_USER" "$MYSQL_DATABASE"' < "$backup_dir/ghost.sql"
   docker compose -p quans-restore run --rm --no-deps --entrypoint tar ghost -C /var/lib/ghost/content --exclude=./themes/moc-blog -xzf - < "$backup_dir/ghost-content.tar.gz"
   docker compose -p quans-restore up -d
   ```

3. Kiểm tra quyền sở hữu ảnh, URL, theme, bài, trang, thành viên và sitemap. Ghi nhận thời gian và các sai khác trước khi dùng quy trình cho production. Khôi phục vào staging tránh ghi đè dữ liệu của hệ thống đang chạy.

## Diễn tập staging ngày 12/12/2026

- Tạm dừng Ghost trong lúc tạo snapshot để database và nội dung nhất quán; Ghost được khởi động lại ngay sau đó. MySQL dump và archive nội dung đều không rỗng, checksum SHA-256 hợp lệ; archive có 44 mục.
- Khôi phục vào Compose project mới `quans-restore-20261212`, với volume `quans-restore-20261212_ghost_db` và `quans-restore-20261212_ghost_content`. Không dùng lại hoặc ghi vào volume của Quan's Space. Theme `moc-blog` được giữ từ bind mount của repository, không bung đè từ archive.
- Số lượng bài, user và member trong staging khớp nguồn. Trang chủ, `/search/`, `/about/`, `/robots.txt`, `/sitemap.xml` và `/ghost/` trên `127.0.0.1:2369` đều trả HTTP 200.
- Các container staging đã được dừng sau kiểm tra; volume staging được giữ lại để không xóa dữ liệu. Ghost production tiếp tục trả HTTP 200 trên cổng 2368. Không volume nào bị xóa.
- Bản sao lưu nằm trong `backups/restore-validation-20261212-184550/`, thư mục bị `.gitignore` loại trừ. SQL có dữ liệu ứng dụng nên không đưa vào Git.

Đây là kết quả restore staging cục bộ; chưa xác minh phục hồi trên VPS hoặc domain production.

## Ranh giới dữ liệu Mailpit

Email kiểm thử Mailpit được lưu trong SQLite `/data/mailpit.db` trên Docker Named Volume `mailpit_data`. Chủ dự án xác nhận email còn sau khi tắt và khởi động lại máy tính; đây là kiểm tra duy trì dữ liệu qua restart (QA-40 PASS), không phải một lần diễn tập backup/restore Mailpit.

Các lệnh backup và restore ở trên chỉ sao lưu MySQL Ghost và thư mục content Ghost; chúng không bao gồm database SQLite của Mailpit. Named Volume giữ email qua vòng đời container và khởi động lại, nhưng không thay thế bản sao lưu độc lập và sẽ bị xóa nếu volume bị xóa (ví dụ `docker compose down -v`). Snapshot Analytics pre-cutover bên dưới bổ sung `/data` của Mailpit sau khi dừng Mailpit để SQLite nhất quán; restore rehearsal riêng đã hoàn tất.

## Analytics pre-cutover (backup đã tạo, cutover chưa chạy)

- Snapshot được tạo ngày 16/12/2026 tại `backups/analytics-precutover-20261216T122034/` (thư mục bị `.gitignore` loại trừ). Bao gồm MySQL dump, archive Ghost content, SQLite Mailpit, theme `moc-blog`, các Compose/Caddy files và `ROLLBACK-PLAN.txt`. `SHA256SUMS.txt` liệt kê 21 file; mọi checksum đều được xác minh. Archive content được tạo bằng `tar` trong container để giữ symlink trên Windows.
- Ghost và Mailpit được tạm dừng trong lúc tạo snapshot; cả hai đã được khởi động lại. Blog trả HTTP 200 tại `http://192.168.1.231:2368`, MySQL và Mailpit healthy. Không volume nào bị xóa. `.env`, mật khẩu và token Tinybird không nằm trong backup. Manifest đã được xác minh lại trước restore.
- Ngày 16/12/2026, phục hồi vào Compose project riêng `quans-analytics-restore-20261216` với cổng Ghost `127.0.0.1:2371`, Mailpit `127.0.0.1:8028` và các volume mới `quans-analytics-restore-20261216_ghost_db`, `_ghost_content`, `_restore_theme`, `_mailpit_data`. MySQL, Ghost content archive, theme `moc-blog` và SQLite Mailpit đều được khôi phục.
- Đối chiếu chỉ đọc: 7 bản ghi `type=post` và 4 member khớp blog chính; 6 email khớp cả Mailpit nguồn và snapshot. `/`, `/ghost/`, `/search/`, theme CSS và Mailpit UI đều trả HTTP 200. Đây là kiểm tra khả năng truy cập Ghost Admin; không thực hiện đăng nhập bằng credential.
- Restore không cấu hình Tinybird: Analytics bị tắt, các endpoint/token Tinybird để trống, không chạy Traffic Analytics; log Ghost ghi sync không khởi động do thiếu Traffic Analytics. Không gửi sự kiện hoặc gọi Tinybird. Network bridge phục hồi tắt IP masquerading và các cổng chỉ bind loopback.
- Sau kiểm thử, ba container phục hồi đã dừng; bốn volume được giữ nguyên. Blog chính `blogcnhn` vẫn chạy và trả HTTP 200. Không dùng `down -v`, không xóa volume. Trước cutover, cần backup mới nếu dữ liệu nguồn đã thay đổi sau snapshot này.
- Sau khi Analytics đã được phê duyệt và có dữ liệu, bổ sung named volume `traffic_analytics_salts` vào lịch backup; giữ volume đó trong rollback để session signatures không bị đổi do salt mất. Draft pre-cutover hiện chưa sao lưu volume này vì Analytics chưa triển khai.
- Rollback chỉ dừng Caddy/Traffic Analytics rồi đưa lại Compose files gốc để Ghost bind `192.168.1.231:2368`; không restore database nếu không có hỏng dữ liệu, không xóa volume, không dùng `down -v`. Rollback note cũng có trong snapshot. Restore rehearsal QA-43 đã hoàn tất; cutover và rollback vận hành chưa chạy, các lệnh deploy vẫn chỉ để review.
