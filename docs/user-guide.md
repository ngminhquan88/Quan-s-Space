# Hướng dẫn sử dụng

## Độc giả

1. Mở `http://127.0.0.1:2368/`. Chọn tiêu đề bài hoặc một chủ đề để đọc.
2. Chọn **Tìm kiếm** và nhập `công nghệ` hoặc `cong nghe`. Trang này tìm trong tối đa 100 bài đã xuất bản mới nhất. Dùng `Ctrl+K` hoặc `⌘K` để đưa con trỏ vào ô, `Escape` để xóa từ khóa.
3. Chọn **Đăng ký** để mở Portal. Điền email và xác thực từ hộp thư khi website đã cấu hình gửi email.

## Biên tập viên và quản trị viên

1. Đăng nhập tại `http://127.0.0.1:2368/ghost/`. Mở **Posts**, tạo bài nháp, thêm nội dung và xem trước. Khi xuất bản, kiểm tra có gửi newsletter hay chỉ đăng lên web.
2. Trong cài đặt bài hoặc trang, điền mô tả SEO và thông tin chia sẻ. About và Tìm kiếm đã có mô tả tiếng Việt, còn `/search/` gửi `noindex,follow`. Kiểm tra mã nguồn trang và `/sitemap.xml` sau khi cập nhật.
3. Trong **Settings → Navigation**, kiểm tra thứ tự và URL menu. Trong **Settings → Design & branding**, quản lý logo và theme. Khi không tải logo riêng, theme dùng `Q.` ở header.
4. Kiểm tra chế độ đăng ký và gửi email trước khi kiểm thử Portal bằng hộp thư do bạn kiểm soát. Sau khi xác thực, kiểm tra email đó xuất hiện trong **Members**.
5. **Web Analytics chưa khả dụng trên blog chính.** Ghost Admin có thể hiển thị Members/Growth mặc định; số Members không phải Page Views hay Unique Visitors. Staging riêng đã xác minh metadata và tên token bằng thao tác chỉ đọc, nhưng Ghost/Traffic Analytics chưa khởi động, chưa có event thật. Billing UI được chủ dự án xác nhận Free; CLI vẫn báo `Enterprise`, nên plan conflict và quyền chạy thử chưa được giải quyết. Không tự chèn event. [Tình trạng và điều kiện](deployment.md#trạng-thái-analytics-staging) · [Tích hợp Tinybird](https://ghost.org/integrations/tinybird/)

## Vận hành cục bộ

- Xem cách khởi động và cấu hình trong [README](../README.md).
- Sau khi sửa theme, chạy `docker compose restart ghost` nếu Ghost còn phục vụ template cũ.
- Chạy `npm.cmd test` và kiểm tra thêm các luồng cần trình duyệt trong [bảng kiểm thử](test-cases.md).
- Chạy `npm.cmd run seed` tuần tự với khóa đặt trong `.env`. Khi cả ba bài mẫu đã có, kết quả dự kiến là tạo 0, bỏ qua 3.

## Email thử nghiệm và newsletter

```powershell
docker compose -f docker-compose.yml -f compose.mailpit.yml up -d
```

Mở Ghost tại `http://127.0.0.1:2368/`, Mailpit tại `http://127.0.0.1:8025/` và dùng địa chỉ QA thuộc `.test`. Email giao dịch vào Mailpit. Ghost gửi newsletter hàng loạt trên self-hosted thông qua Mailgun. Trong **Settings → Email newsletter**, nhập domain gửi đã xác minh, vùng API và API key của Mailgun, rồi kiểm tra với một nhóm thử nghiệm. [Mailgun cho newsletter Ghost](https://ghost.org/docs/faq/mailgun-newsletters/)
