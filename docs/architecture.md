# Kiến trúc Quan's Space

```mermaid
flowchart LR
    Browser[Trình duyệt] -->|HTTP 2368| Ghost[Ghost CMS 6]
    Admin[Người quản trị] -->|Ghost Admin| Ghost
    Seed[Node.js seed] -->|Admin API và JWT| Ghost
    Ghost --> DB[MySQL 8.0]
    DB --> DBVolume[(ghost_db)]
    Ghost --> ContentVolume[(ghost_content)]
    Theme[Theme moc-blog] -->|Bind mount| Ghost
    Ghost -->|HTML, CSS, JavaScript| Browser
    Proxy[Caddy production] -.->|HTTPS từ trình duyệt| Ghost
    Ghost -.->|SMTP cục bộ theo override| Mailpit
    Browser -.->|Khi bật Analytics| Traffic[Traffic Analytics]
    Traffic -.-> Tinybird
```

- `docker-compose.yml` khởi động Ghost sau khi MySQL báo khỏe. Volume `ghost_db` lưu cơ sở dữ liệu. Volume `ghost_content` lưu nội dung trên đĩa của Ghost, gồm ảnh tải lên. Theme `content/themes/moc-blog/` được bind mount riêng để chỉnh sửa tại workspace.
- `default.hbs` chứa khung HTML, `ghost_head` và `ghost_foot`. `index.hbs`, `post.hbs`, `page.hbs` và `page-search.hbs` hiển thị các loại trang. Header và footer lấy tên từ cài đặt Ghost và có logo chữ `Q.` mặc định.
- `/search/` cần một trang Ghost đã xuất bản có slug `search`. Ghost render chỉ mục bài đã xuất bản vào HTML. JavaScript lọc tiêu đề, đoạn trích tối đa 40 từ và tag ở trình duyệt, rồi hiển thị tối đa 12 kết quả. Kích thước HTML tăng theo số bài.
- Ghost xử lý Portal, tài khoản thành viên, canonical, metadata chia sẻ và sitemap. Compose mặc định chạy Ghost và MySQL. Các override bật Mailpit thử nghiệm, Caddy production hoặc SMTP giao dịch khi có thông tin xác thực. Web Analytics cần cấu hình riêng theo bộ `ghost-docker`. [Tích hợp Tinybird](https://ghost.org/integrations/tinybird/)
- `scripts/seed.mjs` dùng khóa Admin API từ môi trường để ký JWT, đọc slug hiện có rồi tạo bài mẫu còn thiếu. Chạy các lần seed tuần tự. Hai tiến trình chạy đồng thời có thể đọc cùng trạng thái trước khi tạo bài.

```mermaid
sequenceDiagram
    actor D as Độc giả
    participant P as Ghost Portal
    participant G as Ghost Members
    participant M as SMTP hoặc Mailpit
    D->>P: Nhập tên và email
    P->>G: Gửi yêu cầu đăng ký
    G->>M: Gửi email xác thực
    D->>G: Mở liên kết trong thư
    G-->>D: Tạo phiên thành viên
    D->>G: Đăng xuất
    G-->>D: Kết thúc phiên
```
