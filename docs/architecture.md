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
    Mailpit --> MailpitVolume[(mailpit_data)]
    Browser -.->|Khi bật Analytics| Traffic[Traffic Analytics]
    Traffic -.-> Tinybird
```

- `docker-compose.yml` khởi động Ghost sau khi MySQL báo khỏe. Volume `ghost_db` lưu cơ sở dữ liệu. Volume `ghost_content` lưu nội dung trên đĩa của Ghost, gồm ảnh tải lên. Khi bật `compose.mailpit.yml`, Mailpit lưu SQLite `/data/mailpit.db` trên Named Volume `mailpit_data`; chủ dự án xác nhận email được giữ sau khi khởi động lại máy tính (QA-40 PASS). Theme `content/themes/moc-blog/` được bind mount riêng để chỉnh sửa tại workspace.
- `default.hbs` chứa khung HTML, `ghost_head` và `ghost_foot`. `index.hbs`, `post.hbs`, `page.hbs` và `page-search.hbs` hiển thị các loại trang. Header và footer lấy tên từ cài đặt Ghost và có logo chữ `Q.` mặc định.
- `/search/` cần một trang Ghost đã xuất bản có slug `search`. Ghost render tối đa 100 bài đã xuất bản mới nhất vào HTML. JavaScript lọc tiêu đề, đoạn trích tối đa 40 từ và tag ở trình duyệt, rồi hiển thị tối đa 12 kết quả. Bài cũ hơn không nằm trong chỉ mục; kích thước HTML tăng theo số bài được lấy.
- Ghost xử lý Portal, tài khoản thành viên, canonical, metadata chia sẻ và sitemap. Compose mặc định chạy Ghost và MySQL. Các override bật Mailpit thử nghiệm, Caddy production hoặc SMTP giao dịch khi có thông tin xác thực. Web Analytics cần cấu hình riêng theo bộ `ghost-docker`. [Tích hợp Tinybird](https://ghost.org/integrations/tinybird/)
- `scripts/seed.mjs` dùng khóa Admin API từ môi trường để ký JWT, đọc slug hiện có rồi tạo bài mẫu còn thiếu. Chạy các lần seed tuần tự. Hai tiến trình chạy đồng thời có thể đọc cùng trạng thái trước khi tạo bài.

## Web Analytics: staging riêng, chưa tích hợp blog chính

```mermaid
flowchart LR
    Reader[Trình duyệt] -.->|page-hit, chưa kiểm thử| Caddy[Caddy staging, localhost:80]
    Caddy -->|Mặc định| GhostStage[Ghost 6.82.0 staging]
    Caddy -->|/.ghost/analytics/*| Traffic[Traffic Analytics 1.0.604]
    Traffic -.->|proxy tới /v0/events| Tinybird[Tinybird Cloud]
    Admin[Ghost Admin staging] -.->|stats endpoint đã cấu hình| Tinybird
```

- Stack `qspace-ghost-analytics-20261213` dùng Caddy, Ghost 6.82.0, MySQL 8.0.46 và Traffic Analytics 1.0.604 trên network riêng. Caddy chỉ bind loopback `127.0.0.1:80`; Traffic Analytics và Ghost không publish port host. Staging không dùng volume của `blogcnhn`. Ghost và Traffic Analytics hiện dừng; Caddy và MySQL còn chạy.
- Route Caddy đã cấu hình proxy đường `/.ghost/analytics/*` tới `traffic-analytics:3000`; Ghost staging có endpoint/tracker config. Caddy validate và TCP nội bộ Ghost→Traffic đạt; chưa gửi page-hit vì plan CLI/Billing còn mâu thuẫn và chưa có chấp thuận chạy thử.
- Thao tác GET chỉ đọc đã xác minh 10 datasource (gồm `analytics_events`), 43 pipes và metadata endpoint cho KPI, active visitors, top pages, sources, devices và post visitor counts. Admin/tracker trong staging khớp token registry; admin token đọc được inventory. Đây là xác minh metadata/quyền đọc, không chứng minh ingestion hoặc có dữ liệu event.
- Blog chính `blogcnhn` chỉ chạy Ghost/MySQL cùng override Mailpit/LAN; không có Caddy hoặc Traffic Analytics, cũng không có Tinybird env. Vì thế Members/Growth mặc định trong Admin không đồng nghĩa Web Analytics; hiện chưa có Page Views/Unique Visitors được xác minh.
- Chủ dự án xác nhận Billing UI của Organization `quans-space` là Free, usage 0; tài liệu chính thức mô tả plan ở cấp Organization. CLI trong workspace đúng vẫn báo `Enterprise`, chưa có xác nhận trực tiếp từ nhân viên Tinybird cho tài khoản. Chưa query dữ liệu event, khởi động staging, tạo event hay deploy. Members/Growth không được xem là Web Analytics. Xem [trạng thái, kế hoạch tích hợp và fallback](deployment.md#trạng-thái-analytics-staging).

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
