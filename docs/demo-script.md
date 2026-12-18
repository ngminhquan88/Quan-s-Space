# Kịch bản demo Quan's Space (8 phút)

**Mục tiêu:** giới thiệu blog mã nguồn mở đã tùy biến và chứng minh các kết quả có bằng chứng. Dùng dịch vụ đang chạy và ảnh/test evidence đã có; không tạo dữ liệu mới, không chạy seed, không bật Analytics staging, không sửa/xóa dữ liệu trong lúc trình bày.

## Trước khi bắt đầu

- Kiểm tra blog chính và Ghost Admin đang sẵn sàng; dùng URL LAN `http://192.168.1.231:2368/` hoặc localhost tùy địa điểm.
- Chuẩn bị sẵn tab trang chủ, bài viết, `/search/`, `/about/`, Ghost Admin, Mailpit (nếu cần), `npm test` evidence và thư mục ảnh.
- Không mở tệp `.env`, không hiển thị API key, email cá nhân, magic link hoặc Billing UI có thông tin tài khoản.
- Nếu mạng/Docker gặp sự cố, chuyển sang ảnh minh chứng và test case tương ứng; không cố khởi động lại staging Analytics.

## Lịch trình

| Thời gian | Nội dung và lời dẫn |
| --- | --- |
| 0:00–0:40 | **Giới thiệu.** “Quan's Space là blog tiếng Việt xây trên Ghost CMS mã nguồn mở. Ghost phụ trách quản trị và lưu nội dung; theme `moc-blog` tùy biến giao diện. Mục tiêu là demo cục bộ/LAN, không phải production.” |
| 0:40–1:40 | **Trang chủ và giao diện.** Chỉ logo/tên, điều hướng, thẻ bài và responsive. “Theme dùng Ghost template, CSS và JavaScript; hình ảnh mobile là viewport browser. Chủ dự án đã xác nhận truy cập được từ điện thoại thật.” |
| 1:40–2:40 | **Tìm kiếm.** Mở `/search/`, tìm `cong nghe` hoặc `công nghệ`; trình bày một kết quả. Nếu demo trên bàn phím, thử `Ctrl+K` rồi `Escape`. “Chỉ mục giới hạn 100 bài mới nhất và tối đa 12 kết quả.” |
| 2:40–3:35 | **Bài viết và SEO.** Mở bài mẫu, sau đó About hoặc Search. Nêu canonical/metadata do Ghost sinh và `noindex,follow` của Search. Không sửa nội dung trong phiên demo. |
| 3:35–4:35 | **Ghost Admin và quy trình biên tập.** Mở danh sách Posts/Pages hoặc dùng ảnh Admin để minh họa nháp, tag, xuất bản/lên lịch. Nêu rằng lịch xuất bản đã được kiểm thử; không tạo hoặc publish bài mới trước lớp. |
| 4:35–5:25 | **Thành viên và email QA.** Nêu Portal và luồng xác thực đã kiểm thử với Mailpit staging; không mở email cá nhân hoặc link xác thực. “Mailpit là hộp thư thử nghiệm cục bộ, không phải SMTP production.” Chỉ mở Mailpit nếu inbox QA đã được làm sạch thông tin nhận dạng. |
| 5:25–6:20 | **Vận hành và kiểm thử.** Dùng ảnh lệnh Compose/test đã chụp; nêu Ghost/MySQL/volume và `npm.cmd test` đạt 3/3. Backup/restore đã diễn tập trên staging riêng, không ghi đè volume blog chính. Không cần chạy lại test trong lúc trình bày. |
| 6:20–7:20 | **Analytics: giới hạn minh bạch.** “Blog chính chưa có Web Analytics. Ảnh staging ngày 16/12 ghi 6 Total Views và 1 Unique Visitor trong 30 ngày; 0 Members và 0 Subscribers không phải lượt xem. Top Content, Sources và Devices chưa đủ bằng chứng nên QA-39 vẫn PARTIAL. Ảnh Tinybird Cloud xác nhận Billing UI Free và workspace thuộc Organization `quans-space`; CLI 5.0.4 vẫn từng báo Enterprise, cần Support giải thích. Restore backup đã rehearsal riêng thành công; chưa cutover, chưa gửi event mới và không cam kết không có phí.” |
| 7:20–8:00 | **Kết luận.** Tóm tắt phần đã hoàn thành và giới hạn: “Đã có blog Ghost tùy biến, tìm kiếm, thành viên/email QA, SEO cục bộ và LAN. Production, Analytics event thật và tích hợp Analytics vào blog chính chưa được xác nhận/triển khai.” |

## Nếu bị hỏi về demo Analytics

Không tạo page hit mới để minh họa. Có thể trình bày Overview staging theo xác nhận của chủ dự án (1 Unique Visitor, 0 Members, biểu đồ 30 ngày), đồng thời nói rõ `QA-39 PARTIAL`; không dùng số liệu mẫu/giả và không tuyên bố các metric chưa xác minh. Không tích hợp blog chính cho tới khi CLI/plan mismatch được giải thích và phương án được duyệt.

## Câu hỏi giảng viên có thể đặt ra

1. **Vì sao chọn Ghost thay vì tự viết CMS?** Ghost đã cung cấp Admin, xuất bản, Portal, Members và SEO; dự án tập trung vào theme, UX tiếng Việt, vận hành Compose và kiểm thử thay vì xây lại các chức năng nền tảng.
2. **Đâu là phần nhóm tùy biến?** Theme `moc-blog`, bố cục và nhận diện, tìm kiếm tiếng Việt phía trình duyệt, script seed idempotent theo slug, cùng các override Compose và tài liệu vận hành.
3. **Dữ liệu được lưu ở đâu và bảo vệ thế nào?** Ghost dùng MySQL trong mạng Compose; database và nội dung nằm ở volumes riêng. Backup/restore đã được diễn tập trên staging. Không xóa volume để dừng dịch vụ.
4. **Tìm kiếm có giới hạn gì?** Trang tải tối đa 100 bài đã xuất bản mới nhất rồi lọc phía trình duyệt; tối đa 12 kết quả hiển thị. Bài cũ hơn không được index, nên cần thiết kế phân trang/Content API nếu quy mô tăng.
5. **Ghost Admin có thống kê traffic không?** Ảnh staging 30 ngày do chủ dự án cung cấp ghi 6 Total Views và 1 Unique Visitor. Top Content, Traffic Sources và Devices chưa đủ bằng chứng; QA-39 PARTIAL. Đây không phải số liệu blog chính.
6. **Tại sao chưa tích hợp Analytics vào blog chính dù Billing UI báo Free?** Ảnh xác nhận UI Free và workspace thuộc organization, nhưng CLI 5.0.4 vẫn báo Enterprise; Support chưa giải thích hay xác nhận các điều kiện billable. Restore rehearsal QA-43 đã PASS; còn token scope, tracker rate limit, privacy/retention và phê duyệt cutover. Không triển khai trước khi đáp ứng các điều kiện.
7. **Có thể chứng minh Analytics từ danh sách datasource/pipe không?** Không. Ảnh dashboard staging xác nhận metric nêu trên; danh sách resource chỉ là metadata. Tinybird requests không phải page views, và dữ liệu staging không đại diện blog chính.
8. **Có thể đưa blog lên Internet ngay không?** Chưa xem là production-ready. Cần domain/VPS, HTTPS, SMTP giao dịch/newsletter phù hợp, giám sát, backup/restore production và kiểm thử an toàn. Các việc đó ngoài mục tiêu demo cục bộ hiện tại.
9. **Có dùng dịch vụ trả phí hoặc dữ liệu giả không?** Ảnh Billing tại thời điểm chụp cho thấy Free và usage nhất định; không nâng cấp hoặc cố ý tạo dịch vụ trả phí. Không thể cam kết tuyệt đối không phát sinh phí trước khi Support giải thích áp dụng billing. Không tạo event Analytics giả.
10. **Nếu staging hỏng thì làm gì?** Dùng ảnh/test case đã có để mô tả kết quả; không tác động blog chính hoặc volume. Rollback tích hợp Analytics chỉ được thực hiện sau backup và phê duyệt riêng.
