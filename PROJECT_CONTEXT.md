# Bối cảnh dự án Quan's Space

Cập nhật lần cuối ngày 15/12/2026.

## Tổng quan

Quan's Space là blog cá nhân tiếng Việt. Ghost cung cấp trang quản trị để soạn và xuất bản bài viết, quản lý thành viên và cấu hình SEO. Dự án dùng theme `moc-blog` và có ba bài viết mẫu để khởi tạo nội dung.

## Tóm tắt bàn giao HUMG (hiện trạng)

- Phạm vi là thuyết trình môn Mã nguồn mở tại HUMG, demo cục bộ/LAN; không yêu cầu production. Repository không có bản đặc tả môn học độc lập, nên đối chiếu theo README, use case, test case và mục tiêu blog cá nhân trong tài liệu dự án.
- Phần blog chính đã có bằng chứng về giao diện, tìm kiếm, quản trị nội dung, SEO cục bộ, Portal/Mailpit và truy cập Wi-Fi từ điện thoại. Ngày 15/12, chủ dự án xác nhận email Mailpit còn sau khi khởi động lại máy tính (QA-40 PASS); cấu hình SQLite `/data/mailpit.db` dùng Named Volume `mailpit_data`. Điện thoại thật truy cập thành công qua Wi-Fi LAN ngày 14/12, có ảnh minh chứng. Backup/restore đã diễn tập trên staging riêng; unit test gần nhất được ghi nhận 3/3. Không chạy lại các kiểm thử đã có đủ bằng chứng.
- Web Analytics blog chính chưa tích hợp. Billing UI Free và usage 0 do chủ dự án xác nhận; tài liệu Tinybird mô tả plan ở cấp Organization, nhưng CLI 5.0.4 của workspace đúng vẫn báo `Enterprise`. GET chỉ đọc đã xác minh metadata 10 datasource, 43 pipe, endpoint và token names; đây không phải bằng chứng event/metric. Ghost/Traffic Analytics staging đang dừng, Caddy/MySQL còn chạy. Không khởi động hoặc tạo lượt truy cập khi blocker chưa rõ.
- `QA-39` tiếp tục **NOT RUN**. Không có Page Views, Unique Visitors, Top Pages, Sources hoặc Devices nào được xác minh bằng dữ liệu người đọc thật. Không cần tích hợp Analytics vào blog chính để hoàn thành demo cục bộ.
- Danh sách ảnh trong repository hiện có 17 PNG và 17 liên kết; chưa có ảnh Analytics metrics thật. Chủ dự án có ảnh minh chứng truy cập trên điện thoại, nhưng ảnh `mobile.png` trong repository vẫn là viewport trình duyệt. Kịch bản demo được chuẩn bị 8 phút, nội dung báo cáo theo đúng 5 chương. Việc còn lại cho buổi trình bày là tập dượt, hoàn thiện slide/bản nộp theo yêu cầu lớp, và giữ minh bạch phần Analytics chưa kiểm thử.
- Rà soát bảo mật: `.env` và backup bị Git ignore; không thấy credential thực trong các pattern match sau khi phân loại mẫu `.env.example` và tham chiếu biến môi trường trong seed script. Giá trị token không được in/lưu. Không git add/commit/push.
- Các việc production như VPS/domain, HTTPS, SMTP/newsletter production, Search Console và restore trên VPS không phải blocker cho bài tập lớn.

## Cấu trúc thư mục

```text
.
├── docker-compose.yml              # Dịch vụ Ghost và MySQL
├── .env.example                    # Mẫu cấu hình cục bộ
├── .env                            # Cấu hình cục bộ, được Git bỏ qua
├── .gitignore
├── package.json                    # Lệnh test và seed
├── README.md                       # Hướng dẫn thiết lập và vận hành
├── PROJECT_CONTEXT.md              # Bối cảnh và nhật ký tiến độ
├── docs/                           # Kiến trúc, use case, test case, so sánh và hướng dẫn
├── content/
│   ├── sample-posts.json           # Ba bài viết mẫu
│   └── themes/moc-blog/
│       ├── *.hbs                   # Bố cục và mẫu trang Ghost
│       ├── package.json            # Thông tin theme
│       ├── partials/               # Đầu trang, chân trang, thẻ bài viết
│       └── assets/                 # CSS và JavaScript của theme
├── scripts/seed.mjs                # Nhập bài viết qua Ghost Admin API
└── test/seed.test.mjs               # Kiểm thử trình nhập và dữ liệu mẫu
```

## Công nghệ sử dụng

- Ghost CMS 6 và MySQL 8.0 chạy bằng Docker Compose.
- Handlebars, CSS và JavaScript cho theme `moc-blog`.
- Node.js và npm cho kiểm thử. Lệnh seed cần Node.js 20.6 trở lên để dùng `--env-file`.

## Chức năng đã hoàn thành

- Cấu hình Compose cho Ghost, MySQL và các volume lưu dữ liệu.
- Mẫu giao diện cho trang chủ, bài viết, trang tĩnh và trang tìm kiếm. Theme có bố cục thích ứng và liên kết mở Ghost Portal.
- Logo chữ `Q.` ở đầu và chân trang, chữ `Q` trên thẻ bài thiếu ảnh. Nội dung nhận diện trong template lấy tên từ `{{@site.title}}`.
- Trình nhập ba bài viết mẫu. Trình nhập bỏ qua bài đã có cùng slug.
- Ba bài kiểm thử cho JWT của Ghost Admin API, xử lý API key sai định dạng và dữ liệu mẫu.
- Trang tìm kiếm phía trình duyệt đánh chỉ mục tối đa 100 bài đã xuất bản mới nhất; giới hạn này dùng giá trị `limit` được Ghost hỗ trợ.

## Trạng thái triển khai và kiểm thử

- Ghost và MySQL đã hoạt động, theme `moc-blog` đã được kích hoạt. Lần triển khai đã xác nhận tìm kiếm với từ khóa **công nghệ**, nhập và xuất bản ba bài mẫu, chạy lại seed mà không tạo bài trùng. Lệnh seed trong `package.json` đã được cấu hình dùng `node --env-file=.env` trước lần cập nhật nhận diện.
- Sau khi khởi động lại riêng Ghost, trang chủ, `/search/`, `/about/` và bài mẫu về công nghệ trả HTTP 200. HTML xác nhận tên mới và logo `Q.` ở hai vị trí. Trang chủ và chỉ mục tìm kiếm đều có ba thẻ bài mẫu với ảnh mặc định chữ `Q`.
- CSS đang phục vụ ưu tiên Times New Roman cho nhóm serif. Trên Windows, Georgia thường thiếu 92 trong 104 ký tự tiếng Việt được kiểm tra. Times New Roman thường, đậm, nghiêng và đậm nghiêng đều có đủ 104 ký tự. Kiểm tra cũng xác nhận Segoe UI thường, đậm và Arial thường có đủ các ký tự này.
- `npm.cmd test` ngày 11/12/2026 đạt 3/3 trên Node.js 22.16.0.

## Quản lý mã nguồn

- Repository GitHub: https://github.com/ngminhquan88/Quan-s-Space, nhánh `main`.
- Lịch sử đã đồng bộ: commit khởi tạo `215e7d1`, các cập nhật tiếp theo `d79cf89`, `e47f60c`, `91855df` và `ac42863`.
- Đầu lượt rà soát ngày 12/12/2026, `HEAD`/`origin/main` cùng ở `ac42863` và working tree sạch. Các chỉnh sửa ghi nhận trong lượt rà soát hiện ở working tree; theo yêu cầu, chưa `git add`, commit hoặc push.
- Rà soát trước khi tiếp tục: `.env` tồn tại cục bộ và bị Git bỏ qua; `database/backup.sql` bị bỏ qua, không được track; `database/schema.sql` chỉ chứa định nghĩa cấu trúc, không có câu lệnh INSERT hay mẫu nhận diện secret. Ảnh minh chứng đã kiểm tra trực quan, gồm dữ liệu QA/placeholder; không thấy thông tin xác thực hay dữ liệu thành viên thật.
- Tài liệu Ghost hiện hành xác nhận Web Analytics tự host cần Ghost 6+ theo Docker Preview và workspace Tinybird. Compose của dự án chưa có profile Analytics, dịch vụ Traffic Analytics/Tinybird hoặc định tuyến cần thiết; chỉ thêm token vào `.env` sẽ không bật tính năng.
- Lần kiểm tra hiện tại: Docker Engine 29.7.2, Compose v5.3.1; Ghost, MySQL và Mailpit của blog chính đang chạy; MySQL và Mailpit healthy. Ghost Admin và Mailpit cục bộ trả HTTP 200. Mailpit từng thoát mã 255; không tìm được nguyên nhân thoát trong log/trạng thái/event còn lưu. Chủ dự án xác nhận Billing UI Free và usage 0. CLI 5.0.4 từ `C:\Users\Asus\tinybird-setup` xác thực workspace admin nhưng trả `Enterprise`; direct read-only API đã xác nhận token và Analytics resource inventory. Plan mismatch vẫn chặn chạy staging; xem mục Web Analytics bên dưới.

## Kiểm thử backup và staging ngày 12/12/2026

- `npm.cmd test`: 3/3 đạt. Trang chủ, `/search/`, `/about/`, `/robots.txt`, `/sitemap.xml` và `/ghost/` của Ghost hiện tại trả HTTP 200.
- Tạo snapshot nhất quán bằng cách tạm dừng Ghost, dump MySQL 280.078 byte và archive nội dung 494.749 byte/44 mục. SHA-256 được tạo và xác minh. Ghost được khởi động lại; production vẫn trả HTTP 200.
- Phục hồi vào project staging mới `quans-restore-20261212`, dùng volume `quans-restore-20261212_ghost_db` và `quans-restore-20261212_ghost_content`. Số lượng bài, user và member khớp nguồn; sáu endpoint trên cổng 2369 trả 200. Các container staging đã dừng, volume được giữ nguyên. Không xóa hay ghi đè volume production.
- Backup cục bộ nằm trong `backups/restore-validation-20261212-184550/` và bị Git ignore; không đưa dump hoặc dữ liệu member lên GitHub.
- Chưa xác minh restore trên VPS. Tinybird chưa sẵn sàng nên Web Analytics tiếp tục hoãn.

## Kiểm thử Mailpit và bàn giao ngày 12/12/2026

- Mailpit override trước đó không có restart policy. `docker inspect` ghi `Exited (255)`, `OOMKilled=false`, trường Error rỗng; logs còn lại chỉ có dòng khởi động cũ và Docker events không còn sự kiện trong khoảng thời gian thoát. Do đó chưa kết luận nguyên nhân tiến trình thoát; đã đặt `restart: unless-stopped` để dịch vụ tự phục hồi sau khi Docker Engine khởi động lại.
- Mailpit hiện healthy, UI cục bộ trả 200. Trên staging đã phục hồi, Portal gửi email xác thực vào Mailpit; mở link nhận được trả HTTP 200 và member QA có trạng thái `free`. Không gửi email ra ngoài; dữ liệu QA chỉ nằm trong volume staging.
- Sau kiểm thử, các container staging được dừng; MySQL được khởi động lại healthy và member QA vẫn còn. Lần dừng trước đó kết thúc bằng exit 137 do thời gian chờ mặc định; lần dừng xác nhận sau dùng timeout 60 giây và exit 0. Các volume staging vẫn được giữ lại.
- `npm.cmd test` trong lượt này đạt 3/3. SMTP production, newsletter, Tinybird và restore trên VPS chưa được xác minh.

## Kiểm tra clone, GScan và tài liệu ngày 12/12/2026

- Clone độc lập từ GitHub tại commit `ac42863`; tạo `.env` QA mới với mật khẩu ngẫu nhiên chỉ trong thư mục clone, và xác nhận `.env` bị Git bỏ qua. Không dùng `.env`, database hoặc volume của dự án chính.
- Chạy Compose với project `quans-space-clone-check`, Ghost ở cổng 2370, Mailpit UI ở cổng 8027; MySQL không publish cổng. Hai volume riêng là `quans-space-clone-check_ghost_db` và `quans-space-clone-check_ghost_content`. Ghost mất khoảng 176 giây để khởi tạo schema lần đầu; sau khi sẵn sàng, `/`, `/ghost/` và Mailpit đều trả HTTP 200. MySQL và Mailpit healthy. `npm.cmd test` đạt 3/3, clone working tree sạch.
- Dừng và xóa container/network clone bằng `docker compose down` không kèm `-v`, rồi xóa đúng thư mục clone tạm để không giữ `.env`; hai volume kiểm thử vẫn được giữ nguyên. Không xóa hay ghi vào volume hiện có.
- GScan ban đầu báo 0 lỗi và 3 cảnh báo. Ghost Theme Helper docs quy định `limit` từ 1 đến 100, nên đã thay `limit="all"` bằng `limit="100"`. GScan sau chỉnh sửa báo 0 lỗi và 2 cảnh báo: `card_assets` mặc định được bao gồm và theme không hỗ trợ custom fonts. Theme giữ hành vi mặc định của Ghost và dùng font hệ thống; không cần đổi riêng để xóa hai cảnh báo này.
- Sau khi nạp lại Ghost, trang chủ, `/search/`, `/ghost/` và Mailpit trả HTTP 200; HTML `/search/` có 4 mục chỉ mục. `npm.cmd test` đạt 3/3.
- `npm.cmd run` xác nhận chỉ có hai script: `test` chạy `node --test`; `seed` chạy `node --env-file=.env scripts/seed.mjs`. `seed` cần `GHOST_ADMIN_API_KEY` và ghi bài mới còn thiếu qua Ghost Admin API; không chạy script ghi dữ liệu trong lượt này.
- Kiểm tra tìm kiếm trực tiếp trên trình duyệt: `cong nghe` và `công nghệ` đều trả đúng một bài. Không lặp lại các ca keyboard/no-match đã đạt trước đó.
- Truy vấn SEO trực tiếp xác nhận trang chủ, `/about/` và `/search/` đều trả HTTP 200, mỗi trang có đúng một meta description. Kết quả này cập nhật ghi chú cũ trong bảng test; chưa kiểm tra lập chỉ mục domain công khai.
- Đã rà soát README, checklist bàn giao, nội dung báo cáo, kịch bản demo, sơ đồ kiến trúc và danh sách ảnh. Có 17 ảnh PNG minh chứng được liệt kê; sơ đồ Mermaid, nội dung báo cáo 5 chương, bảng test và demo script đã có sẵn.
- Đã bổ sung hướng dẫn từng bước về Tinybird Free dựa trên tài liệu Ghost Docker Preview và bảng giá Tinybird. Tài khoản/workspace được chủ dự án tạo sau đó; không in hoặc đưa token vào project, chưa chạy deploy.
- Chưa có VPS/domain production. Không phát sinh dữ liệu Analytics và không mua dịch vụ.

## Kiểm tra Tinybird Cloud và Web Analytics ngày 13/12/2026

- Chủ dự án xác nhận trực tiếp Organization `quans-space`, workspace `quans_space_analytics` thuộc đúng org, quyền Organization Admin, Billing UI Free; 0,25 vCPU, 1.000 request/ngày, 10 GB, usage 0 requests/0 GB/$0 LLM. Đây là kết quả do chủ dự án kiểm tra, không có ảnh Cloud UI lưu trong repo.
- CLI 5.0.4 từ `C:\Users\Asus\tinybird-setup` chạy `tb workspace current` thành công, đúng workspace, role admin/current true, nhưng plan là `Enterprise`. Các lệnh inventory CLI vẫn exit 1. GET API chỉ đọc trong workspace đã xác minh được resource inventory; nguyên nhân mâu thuẫn Billing UI/CLI chưa rõ và vẫn chặn runtime.
- Analytics staging riêng `qspace-ghost-analytics-20261213` có Ghost 6.82.0, MySQL 8.0.46, Caddy 2.11.9 và `ghost/traffic-analytics:1.0.604`. Caddy chỉ bind `127.0.0.1:80`; Ghost, MySQL và Traffic Analytics không publish port host. Trạng thái hiện tại: Ghost/Traffic Analytics exited; Caddy/MySQL running. Staging dùng network và volume riêng, không dùng tài nguyên `blogcnhn`.
- Staging Ghost có cấu hình Tinybird và tracker endpoint; Caddy import route `/.ghost/analytics/*` rồi proxy tới `traffic-analytics:3000`. Caddy validate thành công; TCP nội bộ Ghost→Traffic Analytics thành công; log Traffic/Caddy không có lỗi liên quan trong lượt kiểm tra. Không gửi HTTP page-hit hoặc truy vấn event.
- Các tác vụ `tinybird-login`, `tinybird-sync` và `tinybird-deploy` trước đó kết thúc exit code 0; về sau GET API chỉ đọc xác minh 10 datasource, 43 pipe cùng metadata endpoint Analytics đang tồn tại. Resource inventory không chứng minh có event hoặc số liệu runtime.
- Từ `C:\Users\Asus\tinybird-setup`, `tb workspace current` thành công (workspace `quans_space_analytics`, role admin, current true) nhưng báo plan `Enterprise`. CLI `datasource ls`, `pipe ls`, `endpoint ls` và `token ls` kết thúc exit 1. Dùng GET API chỉ đọc trong đúng workspace đã xác minh được 10 datasources (gồm `analytics_events`, `analytics_events_test`), 43 pipes và các endpoint Analytics hiện hữu.
- Blog chính `blogcnhn` vẫn dùng Compose riêng, không có cấu hình Tinybird, Caddy hoặc Traffic Analytics. Ghost Admin có mục Members/Growth mặc định; con số 4 Members và việc không có Page Views/Unique Visitors là quan sát do chủ dự án cung cấp, không phải số lượt truy cập.
- Không mở staging qua trình duyệt, không phát sinh event giả hoặc truy vấn dữ liệu Analytics. Chủ dự án báo Billing UI usage 0; đây là kết quả UI do chủ dự án cung cấp, không phải kiểm tra mức sử dụng bằng API. Không có Page Views, Visitors, Sources hay Devices được xác minh; chưa chụp ảnh thống kê.
- Lưu ý bảo mật: kết quả kiểm tra runtime trong transcript công cụ cục bộ đã vô tình bao gồm giá trị credential Tinybird. Chủ dự án đã refresh Workspace admin token và tracker. GET `/v0/tokens` chỉ đọc xác nhận tên `workspace admin token` và `tracker`; giá trị trong staging `.env` khớp chính xác các token đang có trong registry, nhưng không in/lưu giá trị. GET `/v0/datasources` bằng admin token cũng thành công, xác nhận token có quyền đọc.
- `TINYBIRD_SYNC_AUTH` là shared secret staging tự tạo, không phải token Tinybird Cloud. Hướng dẫn staging yêu cầu 32 byte ngẫu nhiên dạng hex; biến này được map vào Ghost `tinybird__sync_auth_key` và Traffic Analytics `TINYBIRD_SYNC_AUTH`. Đã tạo bằng bộ sinh ngẫu nhiên mật mã và thay trong staging `.env` (chỉ xác nhận định dạng/ghi lại thành công, không ghi giá trị). File `.env` được Git ignore, không track. Compose config kiểm tra tĩnh thành công; không deploy hay khởi động lại dịch vụ.
- Trạng thái container staging được kiểm tra lại: Ghost, Traffic Analytics và các tác vụ Tinybird đều `exited`; riêng Caddy và MySQL vẫn `running`. Không có lượt kiểm thử trình duyệt và không khởi động container; staging chưa hoàn toàn dừng.
- Cập nhật Billing do chủ dự án cung cấp (13/12/2026): Organization `quans-space`, workspace `quans_space_analytics`, Organization Admin; Billing UI Free, 0,25 vCPU, 1.000 request/ngày, 10 GB, usage 0 requests/0 GB/$0 LLM.
- Tài liệu Tinybird chính thức quy định plan/limits áp dụng ở cấp Organization, chia sẻ giữa các workspace; không mô tả một gói billing riêng theo Workspace. Vì vậy CLI `Enterprise` và Billing UI `Free` vẫn mâu thuẫn dù workspace/org được chủ dự án xác nhận đúng. Nguyên nhân chưa xác định; không khẳng định plan miễn phí đã được xác minh độc lập.
- Phản hồi chủ dự án nhận được dựa trên tài liệu Tinybird: Billing quản lý ở cấp Organization; Free không yêu cầu thẻ và giới hạn được thực thi như quota; Billing UI của `quans-space` báo Free. Phản hồi chưa phải xác nhận trực tiếp từ nhân viên Tinybird về tài khoản; CLI vẫn hiện Enterprise nên chưa khởi động Analytics.
- CLI metadata hiện tại được đọc từ đúng thư mục: `tb workspace current` exit 0, role admin, current true, plan Enterprise. Các CLI inventory commands (datasource/pipe/endpoint/token `ls`) vẫn exit 1. Direct GET `/v0/tokens`, `/v0/datasources`, `/v0/pipes` bằng credential cục bộ chỉ đọc thành công; không truy vấn dữ liệu Analytics.
- Registry xác nhận các token tên `workspace admin token`, `tracker`, `analytics-service`, `axis`, `stats_page`, `monitoring`. Hai giá trị admin/tracker trong staging `.env` exact-match registry; admin token đọc được danh sách datasource. Tracker mới chỉ xác minh có trong registry và khớp giá trị cục bộ; chưa gửi event để kiểm tra ingestion.
- Datasource `analytics_events` và `analytics_events_test` tồn tại; inventory trả 10 datasources, 43 pipes. Pipe metadata xác nhận có endpoint cho KPI, active visitors, post visitor counts, top pages, top sources và top devices. Chưa có bằng chứng event/page-view thực hoặc metrics.
- Ghost và Traffic Analytics staging vẫn `exited`; Caddy và MySQL vẫn `running`. Không recreate container, mở staging hoặc phát sinh page-hit vì plan mismatch chưa được giải quyết. Page Views, Unique Visitors, Top Pages, Sources và Devices chưa được kiểm thử thực tế.
- Quy trình kiểm thử tối thiểu đã chuẩn bị nhưng chưa chạy: chỉ sau khi mâu thuẫn plan được làm rõ, không có nguy cơ phát sinh chi phí và chủ dự án cho phép, ghi baseline; khởi động lại đúng Ghost/Traffic Analytics staging; thực hiện 3–5 lượt đọc trang thật bằng trình duyệt (trang chủ và các bài khác nhau), không script/seed event; chờ ingest; đối chiếu `analytics_events`, KPI/active visitors, top pages, sources và devices endpoint; ghi nhận kết quả và ảnh đã ẩn thông tin nhạy cảm. Lượt từ cùng browser có thể là một unique visitor; Sources/Devices chỉ kết luận theo dữ liệu thực ghi nhận được. QA-39 vẫn NOT RUN.
- Phương án tích hợp blog chính chỉ chuẩn bị: overlay Compose riêng để Caddy nhận host port 2368 LAN và proxy tới Ghost nội bộ cùng Traffic Analytics; giữ URL `http://192.168.1.231:2368`, project `blogcnhn`, MySQL, hai volume, theme, Search/SEO và Mailpit SMTP. Cần backup mới/checksum và xác nhận rollback về binding Ghost LAN trước khi áp dụng; chưa sửa hệ thống chính. Chi tiết kiến trúc triển khai ở `docs/deployment.md`.
- Công việc cần thiết cho bài tập lớn/thuyết trình: (1) làm rõ plan Enterprise/Free; (2) hoàn tất 3–5 lượt truy cập thật trên staging và lưu bằng chứng; (3) cập nhật kết quả/giới hạn trong báo cáo, checklist và demo; (4) tích hợp blog chính chỉ nếu yêu cầu đề tài bắt buộc và sau khi được duyệt. Không cần VPS/domain cho demo cục bộ.
- Tài liệu chính thức: [Ghost Docker Web Analytics](https://docs.ghost.org/install/docker#enabling-web-analytics), [Tinybird pricing plans](https://www.tinybird.co/docs/forward/pricing), [Tinybird Free](https://www.tinybird.co/docs/forward/pricing/free). Cần làm rõ vì sao CLI báo Enterprise trong khi Organization Billing UI báo Free trước khi chạy lượt truy cập thật.

## Điều tra SMTP Ghost Admin ngày 13/12/2026

- Đối chiếu Compose cho thấy `docker-compose.yml` không khai báo cấu hình `mail__*`; toàn bộ cấu hình SMTP Mailpit nằm trong `compose.mailpit.yml`. Vì vậy, nếu chỉ chạy Compose file gốc, các biến SMTP trong Ghost sẽ là `undefined`, phù hợp với triệu chứng đã báo. Cần luôn hợp nhất cả hai file và tạo lại riêng container Ghost để nạp biến môi trường mới.
- `docker compose --env-file .env -f docker-compose.yml -f compose.mailpit.yml config --quiet` thành công. Đọc có chọn lọc cấu hình hợp nhất xác nhận `SMTP`, host `mailpit`, port `1025`, `secure=false`; override được bổ sung `requireTLS=false` để thể hiện rõ không ép TLS. `.env` hiện không chứa các biến SMTP và không cần thay đổi cho Mailpit.
- Docker daemon không truy cập được qua Docker Desktop Linux Engine và không có tiến trình Docker Desktop đang chạy; Docker Desktop cũng không có tại đường dẫn cài đặt chuẩn. Do đó không thể inspect container Ghost/Mailpit hiện tại, kiểm tra kết nối mạng nội bộ, recreate Ghost, gửi email xác thực/khôi phục mật khẩu hoặc kiểm tra log mới. Trạng thái ESOCKET sau thay đổi chưa được xác minh thực tế.
- README và bảng kiểm thử đã bổ sung lệnh hợp nhất/recreate Ghost, giải thích nguyên nhân và ghi rõ blocker. Không xóa hay tạo lại volume, không chỉnh dữ liệu `.env`, không stage/commit/push và không thay đổi Tinybird. Sau khi Docker Engine sẵn sàng, chạy lại lệnh được ghi trong README rồi thử luồng Portal và gửi email khôi phục từ Ghost Admin; xem Mailpit và log Ghost.
- Cập nhật tiếp nối ngày 13/12: Docker Engine đã hoạt động lại. `docker compose ps` xác nhận Ghost đang chạy, MySQL và Mailpit healthy. `docker inspect` xác nhận biến SMTP trong Ghost là `SMTP`, host `mailpit`, port `1025`, `secure=false`, `requireTLS=false`; kết nối TCP từ container Ghost tới `mailpit:1025` thành công. Không cần sửa cấu hình SMTP thêm.
- Mailpit API hiện có hai thư từ luồng đăng ký (email xác thực và email chào mừng). Log Ghost gần nhất có `POST /members/api/send-magic-link/` trả 201 và `/ghost/api/admin/users/me/` trả 200; không thấy lỗi SMTP/ESOCKET trong các log liên quan được kiểm tra. Chủ dự án xác nhận đăng nhập giao diện Ghost Admin thành công và đã thấy email mong muốn trong Mailpit.
- Không chạy thử tạo/xóa dữ liệu, không thay đổi volume và không git add/commit/push. Kết quả chi tiết được ghi ở [bảng test case](docs/test-cases.md), ca TC-13 và QA-36.

## Kiểm tra truy cập Wi-Fi LAN ngày 13/12/2026

- Tạo `compose.lan.yml` làm override riêng: Ghost URL `http://192.168.1.231:2368`, binding `192.168.1.231:2368:2368`. Dùng Compose `!override` để thay danh sách port loopback thay vì cộng thêm binding thứ hai.
- Kiểm tra cấu hình hợp nhất với `docker compose -p blogcnhn -f docker-compose.yml -f compose.mailpit.yml -f compose.lan.yml config --format json`: Ghost có đúng một binding LAN; UI Mailpit vẫn `127.0.0.1:8025`; MySQL không có published port. Volume `blogcnhn_ghost_db` và `blogcnhn_ghost_content` vẫn tồn tại. Chỉ thao tác project `blogcnhn`, không áp dụng tới Analytics staging.
- Áp dụng overlay với project `blogcnhn`; chỉ Ghost được recreate, MySQL và Mailpit tiếp tục chạy. Ghost, Mailpit và MySQL giữ cấu hình SMTP hiện có (`mailpit:1025`, không TLS).
- Kiểm tra từ máy chủ qua IP LAN: `/`, `/search/`, `/about/`, `/ghost/` và ba bài mẫu đều HTTP 200; `site.css`/`site.js` HTTP 200. Trình duyệt tìm kiếm `công nghệ` trả đúng một bài.
- Từ trong container Ghost, URL LAN trả HTTP 200. Tạo một bài QA lịch đăng để kiểm tra scheduler: Ghost tự chuyển sang published; bài sau đó được chuyển về draft và giữ lại, không xóa. Không gửi email QA hoặc tạo dữ liệu Analytics.
- Windows Firewall đang bật. Profile Wi-Fi ban đầu là `Public`; kiểm tra sau đó cho thấy profile `Private`. Ngày 14/12, chủ dự án xác nhận điện thoại truy cập thành công sau khi mở TCP 2368 trên Windows Firewall. Không thay đổi Firewall trong lượt cập nhật tài liệu này. README giữ lệnh tạo rule giới hạn TCP 2368 từ `192.168.1.0/24` trong profile Private cho trường hợp cần thiết về sau; kiểm tra rule hiện có trước khi tạo mới.
- Chuyển về localhost bằng cách bỏ `compose.lan.yml` khỏi lệnh Compose và giữ `-p blogcnhn` cùng `compose.mailpit.yml`; xem README. Không xóa volume, không git add/commit/push.

## Kiểm thử sau cập nhật nhận diện ngày 11/12/2026

- Khởi động Docker Desktop và dùng các container, volume hiện có. Chrome headless kiểm tra trang chủ, Tìm kiếm, About và bài mẫu công nghệ ở 320, 390, 768 và 1440 px. Cả 16 tổ hợp có menu, hai dấu `Q.` và không tràn ngang. Đã xem ảnh trang chủ ở 320 và 1440 px, xác nhận Chrome thực sự dùng Times New Roman cho tiêu đề và Segoe UI cho đoạn giới thiệu. Các đích liên kết nội bộ được kiểm tra trả 200.
- Sửa menu bị ẩn trên màn hình nhỏ, thêm trạng thái focus cho ô tìm kiếm và chuẩn hóa dấu tiếng Việt. Tìm kiếm có dấu, không dấu, Unicode dạng tách dấu, tag, truy vấn rỗng hoặc không khớp và phím tắt đã được kiểm tra trong Chrome.
- Tại thời điểm kiểm thử ngày 11/12, HTML có một thẻ mô tả trên trang chủ và mỗi bài mẫu, còn `/about/` và `/search/` chưa có. Sau đó cấu hình Ghost Admin được cập nhật; kiểm tra ngày 12/12 xác nhận mỗi trang đều có một thẻ. Sitemap chính, bốn sitemap con và `robots.txt` trả 200.
- Ghost Admin API tạo, sửa và đọc lại bài nháp `[QA 11/12/2026] Quan Space - draft check (edited)`. Nháp được giữ trong Admin, URL công khai trả 404. Members API trả 200 và cả ba nút Portal mở biểu mẫu email.
- `npm.cmd test` đạt 3/3. Hai lần chạy seed đều tạo 0, bỏ qua 3. Admin API xác nhận mỗi slug mẫu chỉ có một bài đã xuất bản.

## Còn lại sau rà soát bàn giao

- Tập dượt [kịch bản demo](docs/demo-script.md) và hoàn thiện slide/bản báo cáo cuối theo yêu cầu lớp; thông tin lớp/nhóm/giảng viên chưa có trong repository.
- Chỉ nếu muốn báo cáo Analytics như chức năng chạy được: làm rõ CLI `Enterprise`/Billing UI `Free`, xác nhận không phát sinh phí và xin phép chủ dự án; sau đó thực hiện quy trình 3–5 lượt đọc trang thật. Khi chưa làm được, giữ QA-39 **NOT RUN** và trình bày đây là blocker.
- Logo tải lên và thao tác lịch qua giao diện Ghost chưa được xác nhận riêng; các chức năng nội dung/lịch đã có bằng chứng qua API/trình duyệt và không phải blocker cho demo nếu không trình diễn các thao tác đó.
- SMTP production/newsletter, restore VPS, domain/HTTPS và Search Console thuộc phạm vi production, không cần hoàn thành cho buổi demo HUMG.
- Tìm kiếm giới hạn ở 100 bài mới nhất; nếu nội dung vượt giới hạn, hướng phát triển là phân trang hoặc truy vấn Content API.

## Cập nhật tiến độ ngày 15/12/2026

- Chủ dự án xác nhận email Mailpit được giữ sau khi tắt và khởi động lại máy tính. Cấu hình hiện có dùng SQLite `/data/mailpit.db` trên Docker Named Volume `mailpit_data`; đánh dấu QA-40 **PASS**. Không thay đổi chức năng, không xóa hoặc sửa dữ liệu/volume. Backup hiện có cho Ghost không bao gồm database Mailpit; xem [ranh giới dữ liệu Mailpit](docs/backup-restore.md#ranh-giới-dữ-liệu-mailpit).
- Chủ dự án xác nhận ngày 14/12 điện thoại thật truy cập blog qua Wi-Fi LAN thành công sau khi mở cổng TCP 2368 trên Windows Firewall, và đã có ảnh minh chứng. Thông tin này là xác nhận của chủ dự án; không thay đổi Firewall trong lượt cập nhật này.
- QA-39 tiếp tục **NOT RUN**. Không khởi động Analytics staging, không phát sinh lượt truy cập, không thay đổi chức năng đang hoạt động. Không stage, commit hoặc push.
- Các việc còn lại để bàn giao bài tập lớn: tập dượt kịch bản demo, hoàn thiện slide/bản báo cáo theo yêu cầu lớp (tên nhóm/lớp/giảng viên và định dạng nộp), đưa ảnh điện thoại thật vào gói nộp nếu cần; Analytics vẫn chưa phải điều kiện bàn giao và chỉ được kiểm thử sau khi blocker chi phí được làm rõ, có chấp thuận.
- Cập nhật tài liệu trong lượt này: `PROJECT_CONTEXT.md`, `README.md`, `docs/test-cases.md`, `docs/final-checklist.md`, `docs/report-content.md`, `docs/architecture.md`, `docs/backup-restore.md`. Không chạy lại test hay dịch vụ vì thay đổi chỉ ghi nhận xác nhận của chủ dự án và tài liệu.

## Đợt hoàn thiện ngày 11/12/2026

- Ghost 6.82.0 và MySQL 8.0.46 sử dụng lại các volume hiện có. Cấu hình mặc định bind Ghost vào loopback. Docker Compose có override Mailpit, SMTP giao dịch và Caddy/HTTPS cho VPS.
- Chrome và Edge kiểm tra tổng cộng 40 tổ hợp trang và chiều rộng. GScan phát hiện ba lỗi theme, đã bổ sung metadata tác giả và kiểu thẻ rộng/toàn vùng nội dung, đồng thời hỗ trợ tùy chọn ẩn tiêu đề trên trang tĩnh và sửa nhãn thời lượng đọc tiếng Việt.
- Dữ liệu QA được dùng cho bài, trang, tag, ảnh, tác giả và thành viên. Scheduler ban đầu không phân giải được `localhost`. URL cấu hình `http://127.0.0.1:2368` giúp Ghost tự xuất bản bài QA khi đến lịch. Bài và trang QA được đưa về nháp. Hai lượt seed đều tạo 0, bỏ qua 3.
- Portal đã thực hiện đăng ký và nhận thư xác thực qua Mailpit, đăng xuất và đăng nhập lại bằng thư riêng. Quản lý thành viên được đối chiếu bằng Admin API. Newsletter thật và Web Analytics còn thiếu Mailgun và Tinybird tương ứng.
- About và Tìm kiếm có mô tả SEO tiếng Việt được lưu trong Ghost Admin. `/search/` phát `noindex,follow`, còn sitemap và robots.txt do Ghost quản lý. Việc lập chỉ mục công khai phụ thuộc domain và Search Console.
- Đã kiểm tra cấu hình Caddy, tạo thử SQL dump và archive nội dung. VPS, cấp chứng chỉ trên domain thật và phục hồi toàn bộ chưa được xác minh. Workspace chưa có `.git`.
- Kết quả từng ca nằm trong [bảng Test Case](docs/test-cases.md), các ảnh môi trường chính và đối chiếu nằm trong [danh sách ảnh](docs/screenshots/README.md).

## Nhật ký công việc và các file đã chỉnh sửa

| Ngày | Công việc | File đã chỉnh sửa | Kết quả |
| --- | --- | --- | --- |
| 10/12/2026 | Kiểm tra khả năng chạy dự án | `.env` | Tạo cấu hình cục bộ với hai mật khẩu ngẫu nhiên. Kiểm thử đạt 3/3. Docker chưa sẵn sàng. |
| 10/12/2026 | Ghi lại bối cảnh và tiến độ | `PROJECT_CONTEXT.md` | Ghi nhận cấu trúc, chức năng, kết quả kiểm tra và các bước tiếp theo. |
| 11/12/2026 | Cập nhật nhận diện Quan's Space, font tiếng Việt và tài liệu | `README.md`, `PROJECT_CONTEXT.md`, `content/themes/moc-blog/index.hbs`, `content/themes/moc-blog/page.hbs`, `content/themes/moc-blog/page-search.hbs`, `content/themes/moc-blog/post.hbs`, `content/themes/moc-blog/partials/header.hbs`, `content/themes/moc-blog/partials/footer.hbs`, `content/themes/moc-blog/partials/post-card.hbs`, `content/themes/moc-blog/assets/css/site.css`, `content/themes/moc-blog/package.json` | Kiểm thử đạt 3/3. Xác nhận nhận diện mới và CSS qua HTTP sau khi nạp lại Ghost. |
| 11/12/2026 | Kiểm thử Ghost cục bộ, sửa menu mobile, tìm kiếm và SEO, bổ sung tài liệu | `content/themes/moc-blog/assets/css/site.css`, `content/themes/moc-blog/assets/js/site.js`, `content/themes/moc-blog/page-search.hbs`, `content/themes/moc-blog/default.hbs`, `README.md`, `PROJECT_CONTEXT.md`, `docs/architecture.md`, `docs/use-cases.md`, `docs/test-cases.md`, `docs/ghost-comparison.md`, `docs/user-guide.md` | Chrome kiểm tra 16 tổ hợp responsive và 3 nút Portal. Admin API kiểm tra nháp. `npm.cmd test` đạt 3/3 và hai lần seed tạo 0 bài. Xác minh sitemap, metadata và xử lý thẻ mô tả trùng. Các bước thủ công còn lại nằm trong bảng kiểm thử. |
| 11/12/2026 | Giai đoạn 0. Tiếp nhận và kiểm tra dịch vụ | `PROJECT_CONTEXT.md` | Ghost 6.82.0, MySQL 8.0.46, Node 22.16.0. Workspace không có `.git`. |
| 11/12/2026 | Giai đoạn 1. Responsive, logo, GScan và font | `content/themes/moc-blog/package.json`, `content/themes/moc-blog/assets/css/site.css`, `content/themes/moc-blog/page.hbs`, `content/themes/moc-blog/post.hbs`, `content/themes/moc-blog/partials/post-card.hbs` | Chrome và Edge đạt 40 tổ hợp, logo tải lên và fallback xác minh trên QA. GScan còn 3 cảnh báo và không còn lỗi. |
| 11/12/2026 | Giai đoạn 2. Quản lý nội dung | `.env`, `.env.example`, `docker-compose.yml`, `scripts/seed.mjs`, `PROJECT_CONTEXT.md`, `docs/test-cases.md` | Xác minh bài, ảnh, tag, tác giả và trang. Scheduler dùng URL loopback dạng IP và đã tự xuất bản một bài QA khi đến hạn. |
| 11/12/2026 | Giai đoạn 3. Thành viên và email | `compose.mailpit.yml`, `compose.smtp.yml`, `.env.example`, `docs/user-guide.md` | Đăng ký, xác thực, đăng nhập lại và đăng xuất qua Portal/Mailpit. Đọc newsletter và cập nhật thành viên QA, chưa gửi newsletter thật. |
| 11/12/2026 | Giai đoạn 4. Analytics | `.env.example`, `docs/deployment.md` | Đối chiếu hướng dẫn Ghost Docker, chuẩn bị biến mẫu Tinybird. Chưa có workspace và token. |
| 11/12/2026 | Giai đoạn 5. SEO | `content/themes/moc-blog/default.hbs`, `content/themes/moc-blog/page-search.hbs` | Sửa cài đặt mô tả About và Tìm kiếm trong Ghost. Kiểm tra 11 liên kết nội bộ, metadata, sitemap và `noindex`. Chờ domain công khai để xác minh Search Console. |
| 11/12/2026 | Giai đoạn 6. Chuẩn bị VPS, bảo mật và sao lưu | `docker-compose.yml`, `compose.production.yml`, `deploy/Caddyfile`, `.env.example`, `.gitignore`, `docs/deployment.md`, `docs/security.md`, `docs/backup-restore.md` | Caddy và cấu hình Compose hợp lệ, SQL dump và archive tạo thành công. Chưa diễn tập restore toàn bộ hoặc cấp chứng chỉ thật. |
| 11/12/2026 | Giai đoạn 7. Kiểm thử hệ thống | `docs/test-cases.md` | Unit test 3/3, hai lượt seed tạo 0 bài, kiểm tra HTTP, browser và Docker log. |
| 11/12/2026 | Giai đoạn 8. Ảnh minh chứng | `docs/screenshots/README.md`, ảnh PNG được liệt kê trong file | Chụp blog, Ghost nguyên bản, Ghost Admin QA, Portal và kết quả lệnh. Không có ảnh đo lượt xem thật do thiếu Analytics. |
| 11/12/2026 | Giai đoạn 9. Tài liệu và báo cáo | `README.md`, `PROJECT_CONTEXT.md`, `docs/architecture.md`, `docs/use-cases.md`, `docs/test-cases.md`, `docs/ghost-comparison.md`, `docs/user-guide.md`, `docs/deployment.md`, `docs/security.md`, `docs/backup-restore.md`, `docs/demo-script.md`, `docs/final-checklist.md`, `docs/report-content.md` | Bổ sung sơ đồ Mermaid, hướng dẫn vận hành, kịch bản demo và nội dung báo cáo môn Mã nguồn mở. |

| 11/12/2026 | Đối chiếu lại yêu cầu bàn giao và chạy kiểm thử nhanh | `PROJECT_CONTEXT.md` | Ghost trả HTTP 200 cho 7 đường dẫn, `/search/` có `noindex,follow`. MySQL và Mailpit báo healthy, unit test đạt 3/3, seed hai lần tạo 0 và bỏ qua 3, thư mục minh chứng có 17 ảnh. Tại thời điểm đó workspace chưa có `.git`; Git được khởi tạo và đẩy lên GitHub ở lần cập nhật ngày 12/12. |
| 12/12/2026 | Hoàn tất thiết lập GitHub và đồng bộ bối cảnh (Giai đoạn 1) | `README.md`, `PROJECT_CONTEXT.md` | Xác minh `origin/main` khớp `215e7d1`; kiểm tra SQL, `.env`, backup và ảnh minh chứng. Ghi nhận kết nối Git đã hoàn tất, nhưng các cập nhật tài liệu hiện tại vẫn chưa commit/push. |
| 12/12/2026 | Đối chiếu khả năng Web Analytics (Giai đoạn 2, chờ điều kiện) | `docs/deployment.md`, `PROJECT_CONTEXT.md` | Tài liệu Ghost xác nhận Ghost 6+ cần bộ Docker Preview và Tinybird. Compose hiện tại chưa có dịch vụ/profile/định tuyến Analytics. Trang giá nêu gói Free không cần thẻ nhưng giá Developer thiếu nhất quán. Chưa có workspace/token; Analytics được tạm hoãn, không tạo dữ liệu giả. |
| 12/12/2026 | Xác nhận commit tài liệu Giai đoạn 1 đã lên GitHub | `PROJECT_CONTEXT.md`, `README.md`, `docs/deployment.md` | Xác minh commit do chủ dự án tạo `d79cf89` có trên cả `main` và `origin/main`; commit chứa cập nhật tài liệu Giai đoạn 1. |
| 12/12/2026 | Kiểm tra Docker, backup và phục hồi staging (Giai đoạn 3, hoàn tất staging) | `README.md`, `PROJECT_CONTEXT.md`, `docs/backup-restore.md`, `docs/test-cases.md` | Engine 29.7.2 hoạt động; MySQL healthy; Ghost live trả 200. Unit test 3/3. Snapshot có checksum và restore vào project/volume mới thành công; row counts khớp và sáu endpoint staging trả 200. Không xóa volume; staging đã dừng nhưng volume được giữ lại. Mailpit đang dừng, nguyên nhân chưa xác định; restore VPS còn cần kiểm tra. |
| 12/12/2026 | Hoàn tất Mailpit và kiểm tra bàn giao (`91855df`) | `compose.mailpit.yml`, `README.md`, `PROJECT_CONTEXT.md`, `docs/test-cases.md`, `docs/final-checklist.md`, `docs/deployment.md`, `docs/report-content.md` | Bổ sung restart policy `unless-stopped`; kiểm tra đăng ký Portal, email xác thực vào Mailpit và xác nhận member trên staging. `npm.cmd test` đạt 3/3. Commit đã push và SHA remote khớp; Mailpit healthy, staging dừng với volume giữ nguyên. Tinybird và VPS tiếp tục chờ điều kiện. |
| 12/12/2026 | Kiểm tra clone, tìm kiếm, scripts và Tinybird | `package.json`, `content/themes/moc-blog/page-search.hbs`, `README.md`, `PROJECT_CONTEXT.md`, `docs/architecture.md`, `docs/use-cases.md`, `docs/user-guide.md`, `docs/test-cases.md`, `docs/final-checklist.md`, `docs/report-content.md`, `docs/deployment.md` | `npm.cmd test` đạt 3/3; `test`/`seed` được rà soát, không chạy seed ghi dữ liệu. Trình duyệt xác nhận hai truy vấn tìm kiếm trả đúng bài; meta description trang chủ/About/Search đều có một thẻ. Hướng dẫn Tinybird Free có lệnh clone và quy trình chính thức, chưa đăng ký hay cấp token. Không dùng Git staging/commit/push. |
| 13/12/2026 | Kiểm tra Tinybird CLI và chặn triển khai đến khi xác nhận Free | `PROJECT_CONTEXT.md`, `docs/deployment.md` | CLI 5.0.4 xác thực đúng workspace ID/API host; CLI báo plan `Enterprise`, trong khi chủ dự án xác nhận Cloud UI báo Free. Workspace admin token hiện có, tracker token chưa có. Không chạy sync/deploy, không tạo token, không đưa credentials vào repo và không phát sinh page hits. Chờ đối chiếu plan trước staging. |
| 13/12/2026 | Điều tra cấu hình SMTP Mailpit cho Ghost Admin | `compose.mailpit.yml`, `README.md`, `docs/test-cases.md`, `PROJECT_CONTEXT.md` | Xác nhận cấu hình SMTP chỉ có trong override Mailpit; cấu hình Compose hợp nhất hợp lệ và chứa host/port/secure đúng yêu cầu. Thêm `requireTLS=false` và hướng dẫn recreate riêng Ghost. Docker Engine không truy cập được, vì vậy chưa kiểm tra container, gửi thư hoặc lỗi ESOCKET sau thử. Không thay đổi dữ liệu/volume, không git add/commit/push. |
| 13/12/2026 | Xác minh SMTP và log sau khi Docker Engine hoạt động lại | `PROJECT_CONTEXT.md`, `docs/test-cases.md` | Ghost, MySQL, Mailpit đang chạy; MySQL/Mailpit healthy. Biến SMTP trong Ghost khớp cấu hình mong muốn, TCP tới `mailpit:1025` thành công, Mailpit có 2 thư đăng ký và log Ghost/Admin có phản hồi thành công. Chủ dự án xác nhận đăng nhập giao diện Admin thành công và đã nhận email trong Mailpit. Không sửa SMTP, dữ liệu/volume; không git add/commit/push. |
| 13/12/2026 | Thêm và kiểm tra overlay LAN cho Ghost | `compose.lan.yml`, `README.md`, `PROJECT_CONTEXT.md`, `docs/test-cases.md` | Compose hợp nhất có duy nhất `192.168.1.231:2368:2368`; Mailpit chỉ bind loopback, MySQL không publish port. HTTP, CSS/JS, tìm kiếm, scheduler và truy cập điện thoại do chủ dự án xác nhận đều đạt. Bài QA scheduler được giữ ở draft. Firewall vẫn bật, profile Wi-Fi hiện Private; không chỉnh Firewall. Giữ nguyên volume, không ảnh hưởng Analytics staging, không git add/commit/push. |
| 13/12/2026 | Đối chiếu Web Analytics staging, plan Tinybird và phương án tích hợp (Giai đoạn 3) | `PROJECT_CONTEXT.md`, `README.md`, `docs/architecture.md`, `docs/deployment.md`, `docs/test-cases.md`, `docs/user-guide.md`, `docs/final-checklist.md`, `docs/report-content.md`, `docs/demo-script.md`, `docs/screenshots/README.md` | Staging có Ghost/MySQL/Caddy/Traffic Analytics; Caddy validate và TCP nội bộ đạt, nhưng chưa xác minh tracker event hay Cloud metrics. CLI báo Enterprise trái với Cloud UI Free; dừng các thao tác billing-risk. Ghi rõ ranh giới blog chính/staging, lộ credential cần xoay vòng, phương án tích hợp cần backup/duyệt và Umami fallback. Không thay đổi hệ thống chính, không tạo event giả, không git add/commit/push. |
| 13/12/2026 |Đồng bộ GitHub thành công|

## Cách cập nhật

Sau mỗi lần hoàn thành công việc trong dự án, cập nhật ngày, các mục bị ảnh hưởng và thêm một dòng nhật ký. Ghi rõ các file đã chỉnh sửa, kết quả kiểm thử hoặc xác minh, lỗi còn tồn tại và bước tiếp theo. Với công việc chỉ kiểm tra, ghi rõ không có file dự án nào được chỉnh sửa ngoài nhật ký này. Giữ lịch sử các lần cập nhật và không ghi mật khẩu hay API key vào file.