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
