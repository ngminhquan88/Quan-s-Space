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

### Hiện trạng ngày 17/12/2026 theo xác minh của chủ dự án

- Sau khi tạo workspace thứ hai, Organization `quans-space` vẫn hiển thị Free, Billing usage 0 tại thời điểm kiểm tra. Không gộp với số liệu 16/12. CLI 5.0.4 báo Enterprise ở cả hai workspace. Cần Support làm rõ billing, phạm vi quota và cách tính request.
- Staging `quans_space_analytics` đã dừng 5 container Docker, giữ volume. Blog chính `blogcnhn` còn 3 container chạy, MySQL và Mailpit healthy. CLI đăng nhập đúng `quans_space_main` với vai trò admin tại GCP `europe-west2`, API host `https://api.europe-west2.gcp.tinybird.co`. Workspace main chưa deploy, chưa có tài nguyên Analytics. Chưa xác minh token runtime.
- Đã tải `nginx:stable-alpine`. Với overlay `tracker-review/compose.limits.yml`, profile `analytics` có 6 dịch vụ gồm `db`, `mailpit`, `ghost`, `caddy`, `traffic-analytics`, `tracker-limit`. Compose config, Caddy validate và `nginx -t` đều PASS. [QA-45](test-cases.md) chỉ dùng backend giả. Các lệnh triển khai cũ bên dưới chưa ghép limiter, không dùng để cutover khi chưa duyệt và kiểm thử tích hợp.
- CLI và mã nguồn Ghost hỗ trợ Tinybird Local. Tạm hoãn vì máy có 7,69 GiB RAM, Docker 3,672 GiB và Windows còn 0,86 GiB trống lúc kiểm tra.
- Lần cập nhật tài liệu này không chạy lại kiểm thử hay backup/restore QA-43.

Ghost 6+ hỗ trợ Web Analytics tự host với Tinybird thông qua bộ cài Docker Preview chính thức (`ghost-docker`) và một workspace Tinybird đang hoạt động. Cấu hình blog chính dùng `docker-compose.yml` riêng, **không** có profile `analytics`, Traffic Analytics, tác vụ Tinybird hoặc định tuyến reverse proxy tương ứng. Thêm token hoặc đặt `COMPOSE_PROFILES=analytics` không tự bật Analytics. [Hướng dẫn Docker và Tinybird của Ghost](https://docs.ghost.org/install/docker#enabling-web-analytics) · [Tích hợp Tinybird](https://ghost.org/integrations/tinybird/)

### Điều kiện Tinybird Free và quy trình tham khảo

Ảnh Tinybird Cloud do chủ dự án cung cấp ngày 16/12 xác nhận Organization `quans-space` Free: 0,25 vCPU, tối đa 1 thread/request, 1.000 requests/ngày, Billing usage 51 requests, storage 0/10 GB, LLM $0/$25 miễn phí. Ảnh Workspace Overview xác nhận `quans_space_analytics` ở cùng Organization, GCP `europe-west2`, Deployment #1 Live; 10 data sources, 33 endpoints, 6 materializations, 4 pipes; usage 7 ngày là 78 requests, 71,32 ms vCPU, 20,9 KB average memory, không có lỗi. Hai con số request thuộc các màn hình/khoảng đo khác nhau; không đồng nhất Tinybird requests với blog views. CLI 5.0.4 từng báo `Enterprise`; nguyên nhân và điều kiện billing vẫn cần Tinybird Support. UI evidence không bảo đảm tuyệt đối không phát sinh phí. Không nâng cấp. [Tinybird pricing](https://www.tinybird.co/pricing) · [Pricing plans](https://www.tinybird.co/docs/forward/pricing) · [Free plan](https://www.tinybird.co/docs/forward/pricing/free)

Staging đã tồn tại. Bốn ảnh Ghost Admin ngày 16/12 do chủ dự án cung cấp cho thấy Overview, Web traffic, Newsletters, Growth; 30 ngày ghi Total Views 6, Unique Visitors 1, Members 0, Subscribers 0, Average Open Rate 0%, Average Click Rate 0%. Top Content, Sources và Devices chưa đủ bằng chứng; QA-39 PARTIAL. Đây là môi trường `qspace-ghost-analytics-20261213`, không phải `blogcnhn`. Không start/redeploy schema hoặc tạo page hit mới; ưu tiên metric staging đã có.

1. **Xác nhận điều kiện và phạm vi.** Ảnh Billing và Workspace Overview do chủ dự án cung cấp đã xác nhận Free plan và quan hệ `quans_space_analytics` → Organization `quans-space`; ảnh gốc hiện có trong [`docs/screenshots/`](screenshots/). CLI 5.0.4 từng báo `Enterprise`; không có CLI command hiển thị parent Organization và nguyên nhân mismatch vẫn chưa biết.

   **Xử lý CLI mismatch:** lưu CLI version `5.0.4`, Workspace ID, API host và thời điểm; yêu cầu Tinybird Support giải thích `Enterprise` khi Organization UI là Free. `tb workspace current`/`ls` không chứng minh Org ownership. Không chạy `login`, `use`, `sync`, `deploy`, thao tác billing hoặc tạo token để thử sửa; không gửi token/API key. Tài liệu: [Organizations](https://www.tinybird.co/docs/forward/core-concepts/organizations), [Workspaces](https://www.tinybird.co/docs/forward/core-concepts/workspaces).

   **CLI:** các lần `tb workspace current` thành công đã báo plan `Enterprise`; một lần đọc sau đó bị treo nhưng không giải quyết được mâu thuẫn. Đối chiếu `tb --version`, `tb workspace current` và `tb workspace ls` với Organization/workspace đang chọn trên UI, chỉ đọc tên/ID/host và không in token. Nếu CLI vẫn báo `Enterprise` trong khi Billing của đúng Organization là Free, dừng và xin Tinybird Support xác nhận; nguyên nhân không thể xác định từ dữ liệu hiện có. Không chạy `login`, `use`, `sync`, `deploy`, tạo token hoặc thao tác billing để thử sửa khác biệt.
2. **Staging độc lập (đã có; không tạo lại).** Project `qspace-ghost-analytics-20261213` đã được dựng từ bộ `ghost-docker`. Không clone lại hoặc tạo project, network, volume, datasource, pipe hay endpoint khác.

   ```sh
   git clone https://github.com/TryGhost/ghost-docker.git ghost-analytics-staging
   cd ghost-analytics-staging
   ```

   Các lệnh clone chỉ là tham khảo cho lần dựng mới; không chạy trong phiên bàn giao này và không dùng lại project/volume của blog chính.
3. **Truy cập Ghost Admin staging.** SELECT chỉ đọc xác nhận account active/Owner; chủ dự án hiện xác nhận đã đăng nhập Ghost Admin staging thành công. Không dùng first-user setup hoặc sửa password/hash trực tiếp trong MySQL. Theo phê duyệt trước đó, Mailpit/SMTP chỉ được thêm cho staging; blog chính/database/volume không đổi. Không suy đoán liệu lần đăng nhập có dùng reset email hay không. Xem QA-42.

4. **Tinybird schema (đã có metadata; không sync/deploy lại).** GET inventory chỉ đọc trước đây ghi 10 datasource và 43 pipes; ảnh Workspace Overview mới hơn ghi 10 data sources, 33 endpoints, 6 materializations và 4 pipes. Chưa giải thích khác biệt giữa các nguồn/thời điểm; yêu cầu Support làm rõ. Không chạy `tinybird-sync` hoặc `tinybird-deploy` trên staging hiện có. Các lệnh dưới đây chỉ minh họa quy trình của một cài đặt mới:

   ```sh
   docker compose run --rm tinybird-login
   docker compose run --rm tinybird-sync
   docker compose run --rm tinybird-deploy
   docker compose run --rm tinybird-login get-tokens
   ```

   Không chạy các lệnh này cho đến khi có kế hoạch triển khai riêng được phê duyệt; tài nguyên hiện có không được deploy lại.

5. **Cấu hình profile Analytics (draft, chưa áp dụng).** Ghost 6.82.0 dùng JWT Analytics; overlay ánh xạ `TINYBIRD_ADMIN_TOKEN`, `TINYBIRD_WORKSPACE_ID` và `TINYBIRD_API_URL` lần lượt vào `tinybird__adminToken`, `tinybird__workspaceId` và `tinybird__stats__endpoint`. Tracker endpoint/datasource được cấu hình riêng; Traffic Analytics nhận `TINYBIRD_TRACKER_TOKEN`. Không dùng static `tinybird__stats__token` hoặc endpoint browser token. Không đưa token vào Git, log công khai hoặc ảnh. `TINYBIRD_SYNC_AUTH` là bearer auth cho endpoint `tinybird-sync` (automation sync), không phải HMAC và không cần cho page-hit cơ bản.

6. **Kiểm tra metric theo thứ tự, không tạo thêm traffic trước.** QA-39 PARTIAL: ảnh ngày 16/12 xác nhận Overview/Web traffic/Newsletters/Growth và 30 ngày có 6 Total Views, 1 Unique Visitor, 0 Members/Subscribers, open/click rates 0%. Top Content, Traffic Sources, Devices chưa đủ bằng chứng. Tinybird requests không phải page views; 23 ảnh minh chứng đã được lưu và liên kết trong `docs/screenshots/README.md`. Không tạo event giả hoặc chạy script/automation/polling.

   Không chạy `pull`, `up`, restart hoặc recreate để kiểm tra Analytics. Trạng thái container staging được xác nhận lần gần nhất ngày 15/12; không kiểm tra lại trong lượt cập nhật tài liệu.

7. **Đánh giá tích hợp vào Quan's Space sau proof of concept.** Compose chính chưa bật profile Analytics. Overlay draft đã qua static merge/config, Caddy route guard được rà soát và backup ngày 16/12 đã restore-test QA-43 trên project/volume riêng (7 posts, 4 members, 6 emails). Trước cutover vẫn cần Support response, token scope/compatibility, rate limit/access control và privacy/retention được chấp thuận; cần backup mới nếu dữ liệu blog thay đổi đáng kể sau snapshot. Chỉ trình plan cutover và thực hiện sau khi các blocker được đóng và chủ dự án phê duyệt rõ.

### Trạng thái Analytics staging và billing (cập nhật 16/12/2026)

- Project `qspace-ghost-analytics-20261213` có Ghost 6.82.0, MySQL 8.0.46, Caddy 2.11.9, Traffic Analytics `1.0.604` và Mailpit. Read-only `docker ps` ngày 15/12 xác nhận năm container staging `Up`; Mailpit UI chỉ bind `127.0.0.1:8026`. Ghost được recreate riêng để nạp SMTP theo phê duyệt; MySQL/Caddy/Traffic không restart. Blog chính `blogcnhn` chạy riêng ở LAN 2368.
- Caddy import route `/.ghost/analytics/*`, viết lại đường dẫn rồi proxy tới `traffic-analytics:3000`. Caddy `validate` đạt, TCP Ghost→Traffic đạt, và log Traffic/Caddy được kiểm tra không có lỗi liên quan. Đây chỉ xác minh cấu hình và kết nối nội bộ, không phải kiểm thử page hit.
- GET API chỉ đọc trong workspace đã xác minh trả 10 datasource (gồm `analytics_events` và `analytics_events_test`), 43 pipes và endpoints cho KPI, active visitors, post visitor counts, top pages, sources và devices. Không deploy lại resource hiện có.
- Ảnh Tinybird Cloud do chủ dự án cung cấp ngày 16/12 xác nhận Organization `quans-space`, Free plan, 0,25 vCPU, tối đa 1 thread/request, quota 1.000 requests/ngày. Billing view ghi 51 requests, storage 0/10 GB, LLM $0/$25 miễn phí. Đây là trạng thái UI tại lúc chụp, không phải dự báo tương lai hoặc bảo đảm tuyệt đối không tính phí.
- Ảnh Workspace Overview xác nhận `quans_space_analytics` nằm trong Organization `quans-space` (breadcrumb), region GCP `europe-west2`, Deployment #1 Live; 10 Data Sources, 33 Endpoints, 6 Materializations, 4 Pipes, 0 Connections/Copies/Sinks, tổng 53 resources. Usage 7 ngày: 78 requests, 71,32 ms vCPU time, 20,9 KB average memory, không có lỗi. Tinybird requests không phải lượt xem blog. Inventory GET API chỉ đọc trước đó ghi 43 pipes; đây là khác biệt giữa ảnh UI và inventory cũ, không tự suy diễn hoặc coi một số là metric traffic.
- Ghost Admin staging có bốn ảnh ngày 16/12: Overview, Web traffic, Newsletters, Growth. Kết quả 30 ngày là 6 Total Views, 1 Unique Visitor, 0 Total Members, 0 Total Subscribers, 0% Average Open Rate, 0% Average Click Rate. Top Content, Traffic Sources và Devices chưa có đủ bằng chứng. Số liệu chỉ thuộc staging, không phải `blogcnhn`; QA-39 PARTIAL.
- CLI 5.0.4 từng báo `Enterprise`. Dù UI hiện có ảnh chứng minh Free và quan hệ Organization/Workspace, Support chưa xác nhận nguyên nhân CLI mismatch hoặc điều kiện tính phí cụ thể. Không tuyên bố mismatch đã giải quyết hoặc rằng không thể phát sinh phí. Sáu ảnh gốc đã được lưu trong [`docs/screenshots/`](screenshots/).
- SELECT chỉ đọc xác minh account `Analytics Staging Tester` active/Owner; chủ dự án hiện xác nhận đăng nhập Ghost Admin staging thành công.
- QA-39 PARTIAL: ảnh xác nhận Overview/Web traffic/Newsletters/Growth và các metric 30 ngày nêu trên; Top Content, Traffic Sources và Devices chưa đủ bằng chứng. `0 Members` không phải page-view metric.

### Phương án tích hợp blog chính (chưa áp dụng)

Blog `blogcnhn` hiện dùng `docker-compose.yml`, `compose.mailpit.yml` và `compose.lan.yml`: Ghost bind trực tiếp vào `192.168.1.231:2368`; MySQL, Ghost content và Mailpit dùng volume của project `blogcnhn`; theme `moc-blog` là bind mount. Không có Caddy hoặc Traffic Analytics trong project. Vì vậy lượt từ điện thoại tới blog chính không thể ghi vào dashboard Analytics staging.

**Đích kiến trúc đề xuất:**

```text
Điện thoại/trình duyệt
  -> http://192.168.1.231:2368 (Caddy bind đúng IP:port hiện tại)
       -> POST /.ghost/analytics/api/v1/page_hit -> rewrite -> traffic-analytics:3000
       -> các route còn lại -> ghost:2368
Ghost Admin -> Tinybird workspace dành riêng cho blog chính
Traffic Analytics -> Tinybird workspace dành riêng cho blog chính
```

Draft `compose.analytics.yml` và `deploy/Caddyfile.analytics` đã được tạo nhưng chưa đưa vào Compose đang chạy. Khi được duyệt, ghép overlay sau `docker-compose.yml`, `compose.mailpit.yml` và `compose.lan.yml`, giữ project `blogcnhn` và chỉ kích hoạt profile `analytics`. Caddy nhận binding LAN `192.168.1.231:2368:80`; overlay gỡ host port Ghost, Ghost vẫn truy cập nội bộ qua `ghost:2368`. Caddy chỉ proxy đúng `POST /.ghost/analytics/api/v1/page_hit`, strip prefix `/.ghost/analytics`, giới hạn body 20 KiB rồi chuyển tới `traffic-analytics:3000`; mọi path khác dưới `/.ghost/analytics/*` trả 404. Route còn lại proxy Ghost. Traffic Analytics dùng image `ghost/traffic-analytics:1.0.604`, chỉ `expose` cổng nội bộ 3000 và lưu daily-rotating salts trong volume riêng `traffic_analytics_salts`. Không publish MySQL, Ghost hoặc Traffic Analytics ra host.

Ghost giữ nguyên URL `http://192.168.1.231:2368`, DB, content volume, theme bind mount, account, Portal, cấu hình SMTP/Mailpit và Firewall. Overlay tham chiếu `TINYBIRD_API_URL`, `TINYBIRD_WORKSPACE_ID`, `TINYBIRD_ADMIN_TOKEN` và `TINYBIRD_TRACKER_TOKEN` qua biến môi trường bắt buộc; không hardcode secret hoặc dùng placeholder để khởi động. Ghost nhận JWT config `tinybird__adminToken`, `tinybird__workspaceId`, `tinybird__stats__endpoint`, `tinybird__tracker__endpoint`, `tinybird__tracker__datasource`; static `tinybird__stats__token` và endpointBrowser đã bị loại. Static Compose merge dùng base services `db`, `ghost`, `mailpit` và profile services `caddy`, `traffic-analytics`: Caddy duy nhất bind `192.168.1.231:2368:80`; Ghost bỏ host port nhưng giữ URL LAN; MySQL không publish; Mailpit tiếp tục `127.0.0.1:8025`; Traffic Analytics chỉ expose cổng nội bộ 3000; salts có named volume riêng. Tracker token chỉ map vào Traffic Analytics. Không map `TINYBIRD_SYNC_AUTH` hoặc `HMAC_SECRET`; `.env` thật không bị sửa và không có credential nào được in. `TINYBIRD_API_URL` phải là API base URL, Traffic Analytics tự dùng suffix `/v0/events`.

Overlay không đặt phụ thuộc khởi động Ghost/Caddy vào Traffic Analytics; lỗi analytics không được chặn Ghost hoặc proxy blog. Ghost healthcheck dùng HTTP cục bộ và Traffic Analytics healthcheck kiểm tra TCP listener; các healthcheck không tạo analytics event. Caddyfile hiện chỉ dùng directives chuẩn, giới hạn body 20 KiB và proxy đúng POST page_hit; không có limiter theo thời gian. Không thêm module Caddy chưa cài. Đề xuất rate limit tại router/gateway có native limit hoặc một proxy độc lập được chọn, thử trên route tracker và duyệt trước cutover; giải pháp này chưa được xác minh. Caddy validate không chạy được ở máy này vì binary và image `caddy:2.11.9-alpine` chưa có sẵn; không pull image.

**HMAC, request guard và quyền token:** Source Ghost v6.82.0 xác nhận JWT Analytics dùng các config keys nêu trên; `TINYBIRD_SYNC_AUTH` là bearer secret riêng của POST `/api/v1/tinybird-sync`, không phải HMAC. Traffic Analytics v1.0.604 chỉ dùng HMAC khi có `HMAC_SECRET`; bản này không ký method/body như comment mô tả. Draft không bật HMAC/sync route. Source khai báo `analytics-service` APPEND trên `analytics_events`, `axis`, `stats_page`, `monitoring` READ; đây chưa phải xác minh toàn bộ runtime token. Endpoint tracker chỉ nhận exact POST + body 20 KiB; Caddy chuẩn không có time-based rate limit. Cần thử limiter với dịch vụ thật và có biện pháp kiểm soát quota 1.000 request/ngày.

Traffic Analytics payload mẫu có `site_uuid`, `member_uuid`, `member_status`, `post_uuid`, `post_type`, User-Agent, locale, location, referrer, pathname và href; không có email/password/IP trực tiếp trong mẫu. Chưa xác minh toàn bộ runtime. IP + User-Agent được dùng tạo session signature với salt xoay hàng ngày; đây là pseudonymization. Query strings có thể mang dữ liệu nhạy cảm; trước khi bật phải cấm PII/secret trong URL, referrer và UTM, coi `member_uuid` là dữ liệu nhạy cảm và duyệt rõ việc thu thập/giới hạn truy cập. Chỉ dùng workspace production tách staging. Chưa thấy TTL trong 10 datasource nguồn, chưa xác nhận cơ chế tự hết hạn; không thay TTL ở bước này. Chủ dự án phải phê duyệt retention hoặc yêu cầu thay đổi schema riêng trước ingestion. Không có redaction payload được xác minh. Blog tiếp tục dùng HTTP LAN theo yêu cầu nên chỉ dùng trên mạng tin cậy.

**Phân tách dữ liệu** — Dùng `quans_space_main` cho blog chính, tách schema, endpoint và token tracker khỏi `quans_space_analytics`. Hai workspace cùng Organization nên cần dự trù quota chung cho đến khi Support xác nhận.

**Điều kiện chặn trước mọi thay đổi:**

1. Gửi Tinybird Support yêu cầu giải thích CLI 5.0.4 `Enterprise` so với ảnh Organization Billing `Free`, xác nhận entitlement/quota/account cụ thể và liệt kê điều kiện có thể phát sinh phí/overage/billable resources. Cung cấp dữ liệu không bí mật trong bản nháp dưới đây; không gửi token/API key. Cần Support giải thích thêm chênh lệch historical inventory 43 pipes với Workspace UI 4 pipes hoặc xác nhận đó là snapshot/API scope khác nhau.
2. Hai ảnh UI hiện xác nhận Organization/workspace relationship và Free plan/usage lúc chụp, thay cho các ghi chú cũ “chưa có ảnh”. Lưu ý Billing ghi 51 requests trong ảnh, còn Workspace Overview ghi 78 requests/7 ngày; không cộng/trừ hay đồng nhất hai khoảng thống kê. Không nâng cấp, thêm thẻ, tạo token/workspace, sync/deploy schema hoặc gửi event để “thử billing” khi chưa có trả lời Support và phê duyệt.
3. QA-39 PARTIAL với 6 Total Views/1 Unique Visitor trong staging; không cần tạo thêm hit để chứng minh hai con số này. Nếu cần kiểm tra coverage còn thiếu và Support đã trả lời, kiểm tra usage trước/sau và xin duyệt riêng cho tối đa 3 page view thật; không giả lập event.
4. Chỉ xem xét cutover sau khi Support giải thích plan/billing, token scopes được xác nhận, tracker access/rate limit có giải pháp được kiểm thử, privacy/retention được chấp thuận và chủ dự án phê duyệt workspace isolation, downtime, backup/restore và rollback. Backup/restore rehearsal QA-43 đã PASS; cần backup mới trước cutover nếu dữ liệu blog thay đổi đáng kể sau snapshot 16/12. Overlay vẫn draft, chưa deploy.

**Nội dung gửi Tinybird Support (bản nháp, không kèm credential):**

```text
Subject: Please clarify Enterprise CLI plan vs Free Organization billing

Hello Tinybird Support,

The Organization billing page for `quans-space` shows the Free plan. A
workspace overview screenshot shows `quans_space_analytics` under that
Organization (breadcrumb), GCP `europe-west2`, Deployment #1 Live. The
Billing screenshot shows 0.25 vCPU, a maximum of 1 thread/request, 1,000
requests/day, 51 requests at capture time, 0/10 GB storage, and LLM usage
$0 of the $25 free allowance. A separate Workspace Overview screenshot shows
78 requests over 7 days, 71.32 ms vCPU time, 20.9 KB average memory, and no
errors over that period. These are UI observations at their respective
capture times, not a guarantee of future usage or zero charges.

On 17 December 2026, Billing still showed Free with usage 0 after the second
workspace was created. CLI 5.0.4 reports Enterprise for both workspaces.
The current workspace is quans_space_main (no Analytics deployment yet).
`tb workspace current`: role=admin, current=true, plan=Enterprise.
API host: https://api.europe-west2.gcp.tinybird.co
Workspace ID: [copy from the UI; this is not an API key].
Observed at: [UTC timestamp].

The 16 December staging UI shows 10 data sources, 33 endpoints, 6 materializations, 4
pipes, 0 connections/copies/sinks (53 resources total). A prior read-only API
inventory recorded 43 pipes; please clarify whether this difference reflects
scope, snapshot time, or a CLI/API/UI issue.

Please confirm:
1. Why does CLI 5.0.4 report `Enterprise` while the Organization Billing UI
   reports Free and the workspace breadcrumb places this workspace under
   `quans-space`? Which entitlement is actually applied to API usage?
2. What exact events (request volume, storage, compute, LLM, creating a
   workspace, deploying the official Ghost Web Analytics schema, or other
   actions) can incur a charge or require a paid plan for this Organization?
   Please confirm the current usage/limits and whether any overage is billed,
   blocked, or requires an explicit upgrade/payment action.
3. Are the stated 1,000 requests/day and 10 GB limits shared by all workspaces
   in this Organization? How should the 51-request Billing reading and
   78-requests/7-day workspace reading be interpreted?
4. Can you explain the historical read-only API inventory of 43 pipes versus
   the latest Workspace Overview showing 4 pipes?
5. What least-privilege scopes support a Ghost stats-query token and a
   Traffic Analytics append-only token for `analytics_events`? Can these be
   scoped to individual pipes/datasources?

We do not authorize an upgrade, paid resources, adding a payment method, or
billing changes. Please do not make changes to this Organization/workspace.
We will not include API tokens, passwords, or other credentials in this
support request. We understand that the UI screenshots are observations and do
not by themselves guarantee zero charges.
```

**Rà soát bảo mật trước triển khai:** chi tiết 5 phát hiện MEDIUM đã cập nhật ở [docs/security.md](security.md). Caddy draft chỉ cho exact `POST /.ghost/analytics/api/v1/page_hit`, giới hạn body 20 KiB và từ chối các route analytics khác; overlay cơ sở chưa có rate limit và tracker vẫn là endpoint không xác thực trên LAN. Merged Compose tĩnh xác nhận binding/service list như trên. Không thể suy ra token scopes từ biến cấu hình; cần scope tối thiểu và verify mà không in token. `TINYBIRD_SYNC_AUTH` là bearer auth riêng, không phải HMAC; `HMAC_SECRET` không được bật. Event/log có thể chứa URL, referrer/UTM, member pseudonymous ID, User-Agent và IP-derived signature; query-string redaction/retention chưa xác minh. Không đưa PII/secret vào URL/UTM, chỉ dùng LAN tin cậy, giữ Caddy access log tắt và áp log rotation; chốt privacy/retention trước ingest.

**Backup và restore rehearsal trước cutover:** snapshot ngày 16/12/2026 tại `backups/analytics-precutover-20261216T122034/` có manifest SHA-256 21 file đã xác minh; `.env`/secret không được đưa vào backup. Restore rehearsal QA-43 đã PASS trong project độc lập `quans-analytics-restore-20261216`: 7 bài, 4 member và 6 email khớp nguồn; Ghost, Admin route, search, theme CSS và Mailpit UI trả HTTP 200. Cổng chỉ bind `127.0.0.1:2371`/`127.0.0.1:8028`, Analytics/Tinybird không cấu hình; ba container đã dừng, bốn volume mới được giữ lại. Blog `blogcnhn` vẫn trả HTTP 200, không volume production nào bị xóa. Trước cutover cần tạo snapshot mới nếu dữ liệu đã thay đổi sau ngày backup này.

**Cutover chỉ sau phê duyệt riêng:** chạy kiểm tra Compose hợp nhất để xác nhận Ghost không còn host port, Caddy là dịch vụ duy nhất bind `192.168.1.231:2368`, Mailpit vẫn chỉ bind loopback và DB không publish. Validate Caddyfile; pin image Caddy/Traffic Analytics đã thử ở staging; không pull hoặc đổi phiên bản Ghost ngoài phạm vi đã duyệt. Cutover cần dừng/recreate riêng Ghost để nhả cổng, sau đó Caddy phục vụ cùng URL; sẽ có gián đoạn LAN ngắn. Không chạy `down -v`, không recreate DB/Mailpit và không thay đổi account/theme/content.

Sau smoke test Ghost (trang chủ, bài, Admin, tìm kiếm, SEO, Portal/Mailpit), kiểm tra Analytics với tối đa 1–3 lượt truy cập thật đã được duyệt, gồm điện thoại và desktop nếu cần phân biệt device. Đối chiếu Page Views, Unique Visitors, Top Pages, Sources và Devices; không giả lập referrer/event. Chụp ảnh sau khi có kết quả, không để lộ thông tin nhạy cảm. Theo dõi Billing/usage trước và sau; dừng ngay nếu mức dùng hoặc plan không đúng kỳ vọng.

**Rollback:** nếu Caddy/route/Analytics lỗi, dừng Caddy trước để giải phóng `192.168.1.231:2368`; đưa lại cấu hình Compose ban đầu (base + Mailpit + LAN) để Ghost bind trực tiếp cùng IP/port, chỉ recreate Ghost nếu cần xóa env Analytics, rồi kiểm tra blog/Admin/search/Portal. Dừng riêng Traffic Analytics nhưng giữ volume mới để điều tra. Không khôi phục DB/content nếu không có hỏng dữ liệu; không xóa bất kỳ volume nào hoặc dùng `down -v`. Nếu cần restore dữ liệu, phải có quyết định riêng vì có thể loại bỏ bài viết phát sinh sau backup.

### File dự kiến và lệnh thao tác sau phê duyệt

**Implementation files (draft trong working tree, chưa triển khai):**

- Đã tạo `compose.analytics.yml`: profile `analytics`; Caddy/Traffic Analytics nội bộ trong network `blogcnhn`; override gỡ host port của Ghost; named volume riêng cho salt; không đụng MySQL/Mailpit.
- Đã tạo `deploy/Caddyfile.analytics`: listener HTTP nội bộ, chỉ chuyển tiếp exact page-hit POST 20 KiB và fallback Ghost. Giữ nguyên `deploy/Caddyfile` production HTTPS.
- `.env.example` chưa chỉnh. Sau khi duyệt, chỉ cân nhắc cập nhật tên biến/giải thích; secret không được đưa vào repo. `.env` hiện tại không thay đổi.
- Không sửa `docker-compose.yml`, `compose.lan.yml`, `compose.mailpit.yml`, theme, database hay account.

**Tạo backup trước cutover (PowerShell; chỉ chạy trong maintenance window được duyệt, chưa thực hiện):**

```powershell
$base = @('-p','blogcnhn','-f','docker-compose.yml','-f','compose.mailpit.yml','-f','compose.lan.yml')
$backup = Join-Path (Get-Location) ('backups\analytics-precutover-' + (Get-Date -Format 'yyyyMMddTHHmmss'))
New-Item -ItemType Directory -Path $backup -Force | Out-Null
try {
    docker compose @base stop ghost mailpit
    if ($LASTEXITCODE -ne 0) { throw 'Could not stop Ghost/Mailpit for a consistent backup.' }
    docker compose @base exec -T db sh -ec 'MYSQL_PWD="$MYSQL_PASSWORD" mysqldump --single-transaction --quick --no-tablespaces -u "$MYSQL_USER" "$MYSQL_DATABASE" > /tmp/ghost-precutover.sql'
    if ($LASTEXITCODE -ne 0) { throw 'MySQL dump failed.' }
    docker cp blogcnhn-db-1:/tmp/ghost-precutover.sql (Join-Path $backup 'ghost.sql')
    if ($LASTEXITCODE -ne 0) { throw 'Could not copy the MySQL dump.' }
    docker cp blogcnhn-ghost-1:/var/lib/ghost/content $backup
    if ($LASTEXITCODE -ne 0) { throw 'Could not copy Ghost content.' }
    docker cp blogcnhn-mailpit-1:/data $backup
    if ($LASTEXITCODE -ne 0) { throw 'Could not copy Mailpit SQLite data.' }
    Copy-Item -Recurse 'content\themes\moc-blog' (Join-Path $backup 'theme-moc-blog')
    Copy-Item 'docker-compose.yml','compose.mailpit.yml','compose.lan.yml','compose.analytics.yml','deploy\Caddyfile','deploy\Caddyfile.analytics' $backup
    Get-ChildItem $backup -Recurse -File | Get-FileHash -Algorithm SHA256 |
        Select-Object Path,Hash | Export-Csv (Join-Path $backup 'SHA256SUMS.csv') -NoTypeInformation -Encoding utf8
} finally {
    docker compose @base exec -T db sh -ec 'rm -f /tmp/ghost-precutover.sql'
    docker compose @base start ghost mailpit
}
```

`.env`/Tinybird credentials are intentionally excluded from this directory; back them up only in an encrypted secret store. Verify every hash and restore the SQL, Ghost content, and Mailpit `/data` into a separate Compose project/volumes before cutover. Never restore over `blogcnhn` as a rehearsal.

**Deploy after support confirmation, backup/restore pass, and a separate explicit go-ahead (commands shown for review only):**

```powershell
$base = @('-p','blogcnhn','-f','docker-compose.yml','-f','compose.mailpit.yml','-f','compose.lan.yml')
$analytics = $base + @('-f','compose.analytics.yml')
docker compose @analytics --profile analytics config --quiet
if ($LASTEXITCODE -ne 0) { throw 'Merged Compose validation failed.' }
docker compose @analytics --profile analytics run --rm --no-deps --pull never --entrypoint caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
if ($LASTEXITCODE -ne 0) { throw 'Caddy validation failed.' }

# The current Ghost owns the LAN port. This stop/recreate causes a short outage.
docker compose @analytics --profile analytics stop ghost
docker compose @analytics --profile analytics up -d --pull never --no-deps --force-recreate ghost
docker compose @analytics --profile analytics up -d --pull never --no-deps traffic-analytics caddy
docker compose @analytics --profile analytics ps
```

Then verify Caddy is the only service publishing `192.168.1.231:2368`, Ghost/Admin/SEO/search/Portal/Mailpit behave as before, and usage remains within the confirmed Free quota. Only then, if separately approved, use up to 3 genuine browser visits. Do not run these commands while the CLI/Billing mismatch, token-scope confirmation, privacy controls or request-rate control remain unresolved.

**Rollback commands after a failed cutover (review only):**

```powershell
$base = @('-p','blogcnhn','-f','docker-compose.yml','-f','compose.mailpit.yml','-f','compose.lan.yml')
$analytics = $base + @('-f','compose.analytics.yml')
docker compose @analytics --profile analytics stop caddy traffic-analytics
docker compose @base up -d --pull never --no-deps --force-recreate ghost
docker compose @base ps
```

This restores Ghost's original LAN binding after Caddy releases the port. It does not restart DB/Mailpit or delete any volume. Remove the Analytics-only environment entries from `.env` using the protected secret copy; do not print them. Keep the stopped Analytics container/volume until the issue is understood; never use `down -v`.

### Phương án dự phòng: Umami self-hosted

Umami là lựa chọn mã nguồn mở tự host; Docker Compose chính thức đi cùng PostgreSQL, không dùng lại MySQL của Ghost. Cần thêm dịch vụ/database riêng, `APP_SECRET`, script tracker trong `<head>` và dashboard Umami riêng; không tự xuất hiện trong Ghost Admin. Tài liệu Umami liệt kê visitor/session, URL, referrer, browser, OS, device/screen, UTM và một số insight; định danh visitor mặc định dựa trên hash của website ID, IP, User-Agent và salt xoay vòng (IP không lưu thành trường analytics chuẩn). Chi phí SaaS có thể tránh bằng self-host, nhưng vẫn dùng CPU/disk/backup của máy chủ và cần vận hành PostgreSQL. Phức tạp thấp hơn đồng bộ Tinybird tùy biến nhưng không tích hợp native với Ghost Admin. **Chỉ là phương án đề xuất; chưa cài đặt hoặc đổi kiến trúc.** [Umami installation](https://docs.umami.is/docs/install) · [Collect data](https://docs.umami.is/docs/collect-data) · [Metric definitions](https://docs.umami.is/docs/metric-definitions)

## Google Search Console

Sau khi domain công khai hoạt động, tạo Domain property và xác minh bằng DNS TXT. Gửi `/sitemap.xml`, dùng URL Inspection kiểm tra trang chủ và một bài đã xuất bản, rồi theo dõi báo cáo Pages. `/search/` cho phép trình thu thập truy cập để đọc `noindex,follow` ngay cả khi Ghost vẫn liệt kê URL đó trong sitemap trang. Kiểm tra trạng thái lập chỉ mục từ Search Console sau khi Google xử lý. [Thêm property](https://support.google.com/webmasters/answer/34592) · [Gửi sitemap](https://support.google.com/webmasters/answer/7451001)
