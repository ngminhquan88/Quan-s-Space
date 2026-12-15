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

Các lệnh backup và restore ở trên chỉ sao lưu MySQL Ghost và thư mục content Ghost; chúng không bao gồm database SQLite của Mailpit. Named Volume giữ email qua vòng đời container và khởi động lại, nhưng không thay thế bản sao lưu độc lập và sẽ bị xóa nếu volume bị xóa (ví dụ `docker compose down -v`). Nếu email QA cần được lưu trữ/khôi phục như một phần của backup, cần bổ sung và kiểm thử quy trình backup SQLite Mailpit riêng; không thực hiện thay đổi đó trong lượt cập nhật này.
