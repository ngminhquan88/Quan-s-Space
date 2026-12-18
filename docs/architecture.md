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
    Reader[Trình duyệt] -.->|page-hit, staging| Caddy[Caddy staging, localhost:80]
    Caddy -->|Mặc định| GhostStage[Ghost 6.82.0 staging]
    Caddy -->|/.ghost/analytics/*| Traffic[Traffic Analytics 1.0.604]
    Traffic -.->|proxy tới /v0/events| Tinybird[Tinybird Cloud]
    Admin[Ghost Admin staging] -.->|stats endpoint đã cấu hình| Tinybird
```

- Stack `qspace-ghost-analytics-20261213` dùng Caddy, Ghost 6.82.0, MySQL 8.0.46, Traffic Analytics 1.0.604 và Mailpit trên network riêng. Theo chủ dự án ngày 17/12, cả 5 container staging đã dừng, giữ nguyên volume. Caddy bind loopback `127.0.0.1:80`; Traffic Analytics và Ghost không publish host port. Staging không dùng volume của `blogcnhn`.
- Route staging Caddy proxy `/.ghost/analytics/*` tới `traffic-analytics:3000`, viết lại đường dẫn trước khi proxy. Ảnh dashboard do chủ dự án cung cấp ngày 16/12 xác nhận Overview, Web traffic, Newsletters và Growth đã hiển thị; số liệu 30 ngày: 6 Total Views, 1 Unique Visitor, 0 Members, 0 Subscribers, Average Open Rate 0%, Average Click Rate 0%. Top Content, Traffic Sources và Devices chưa có đủ bằng chứng (QA-39 PARTIAL). Đây là dữ liệu staging, không phải blog chính.
- GET inventory chỉ đọc trước đây trả 10 datasource (gồm `analytics_events`), 43 pipes và metadata endpoint. Ảnh Workspace Overview ngày 16/12 ghi 10 data sources, 33 endpoints, 6 materializations, 4 pipes; số khác biệt chưa được giải thích. Resource metadata/đếm trong UI không tự chứng minh event ingestion hoặc lượt xem.
- Blog chính `blogcnhn` chỉ chạy Ghost/MySQL cùng override Mailpit/LAN; không có Caddy hoặc Traffic Analytics, cũng không có Tinybird env. Vì thế lượt điện thoại trên blog chính không được gửi vào staging; Members/Growth mặc định không đồng nghĩa Web Analytics. Số staging ngày 16/12 là 6 Total Views và 1 Unique Visitor; không phải số blog chính.
- Ảnh Tinybird Cloud do chủ dự án cung cấp ngày 16/12 xác nhận Organization `quans-space` Free: 0,25 vCPU, tối đa 1 thread/request, 1.000 requests/ngày, Billing usage 51 requests, 0/10 GB và LLM $0/$25 miễn phí. Ảnh Workspace Overview xác nhận `quans_space_analytics` thuộc Organization này, GCP `europe-west2`, deployment #1 Live, 10 data sources, 33 endpoints, 6 materializations, 4 pipes, tổng 53 resources; 7 ngày có 78 requests, 71,32 ms vCPU time, 20,9 KB average memory và không có errors. Hai ảnh gốc đã lưu trong [`docs/screenshots/`](screenshots/). Inventory API read-only trước đó từng báo 43 pipes; khác biệt số liệu UI/API chưa được giải thích. CLI 5.0.4 vẫn từng báo `Enterprise`; chưa có phản hồi xác nhận từ Support và không khẳng định không thể phát sinh phí. Members/Growth không được xem là Page Views. Xem [trạng thái, kế hoạch tích hợp và fallback](deployment.md#trạng-thái-analytics-staging).

### Đích tích hợp blog chính (đề xuất, chưa áp dụng)

```mermaid
flowchart LR
    Reader[Điện thoại / trình duyệt LAN] -->|192.168.1.231:2368| Caddy[Caddy LAN]
    Caddy -->|Mọi route Ghost| Ghost[Ghost blogcnhn:2368]
    Caddy -->|POST page_hit sau rewrite| Limit[tracker-limit:8080]
    Limit --> Traffic[Traffic Analytics:3000]
    Traffic -->|Tracker/API| TB[quans_space_main]
    GhostAdmin[Ghost Admin] -->|Analytics queries| TB
    Ghost --> DB[(MySQL volume giữ nguyên)]
    Ghost --> Content[(Content volume giữ nguyên)]
    Ghost -.->|SMTP nội bộ| Mailpit[Mailpit volume giữ nguyên]
```

Đề xuất dùng overlay Compose riêng cho `blogcnhn`: Caddy nhận binding LAN hiện tại `192.168.1.231:2368`, Ghost bỏ host port trực tiếp nhưng vẫn ở cùng Compose network tại `ghost:2368`. Kiểm tra tĩnh đã xác nhận Caddy là dịch vụ duy nhất xuất cổng LAN, Mailpit vẫn loopback, MySQL không publish, Traffic Analytics chỉ expose cổng nội bộ 3000; Ghost URL và named volume salts đúng cấu hình. Route tracker chỉ khớp POST exact path, giới hạn body 20 KiB; route analytics khác trả 404. Sơ đồ gồm overlay thử nghiệm `tracker-review/compose.limits.yml` đặt sau `compose.analytics.yml`. Caddy và Nginx dùng mạng nội bộ `tracker_front`, Nginx và Traffic Analytics dùng `tracker_back`. Ghost vẫn gọi Traffic Analytics trực tiếp trên mạng mặc định. Theo chủ dự án ngày 17/12, chỉ lab giả lập đã PASS QA-45. Workspace `quans_space_main` đã tạo, chưa deploy. Token runtime chưa xác minh. Restore rehearsal QA-43 đã PASS trên volumes riêng. Giữ nguyên Ghost URL, database/content volumes, bind mount `moc-blog`, SMTP/Mailpit và Firewall. Staging dùng `quans_space_analytics` riêng. Cần xác nhận cách tính quota chung. Chưa cutover; còn cần Support, token scope, privacy, request control và phê duyệt riêng.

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
