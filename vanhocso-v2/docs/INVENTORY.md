# Kiểm kê ban đầu VĂN HỌC SỐ

Ngày kiểm kê: 2026-11-30. Phạm vi: đọc mã Worker, metadata GitHub và metadata Supabase. Không sửa mã production, không thay đổi schema/dữ liệu, không triển khai.

## Quy ước tên chính thức

- Tên thương hiệu, tên ứng dụng, tiêu đề app và tên hiển thị trên Android/iOS: **VĂN HỌC SỐ**.
- Các phân hệ học tập: **Học Văn 6**, **Học Văn 7**, **Học Văn 8**, **Học Văn 9**.
- Không thêm cụm "cùng cô Thương" vào tên ứng dụng.

## Cloudflare Workers

Đang thấy hai Worker:
- `vanhocso`: cập nhật gần nhất 2026-11-30.
- `hoc-van-7-cung-co-thuong`: cập nhật gần nhất 2026-11-29.

Worker `vanhocso` có mã nguồn khoảng 697 KB, nhúng nhiều trang HTML và logic vào một script. Các route hiện có:
- `/` trang chủ
- `/giao-vien` không gian giáo viên
- `/hoc-van-6`
- `/hoc-van-7`
- `/hoc-van-8`
- `/hoc-van-9`

Đặc điểm kỹ thuật cần xử lý khi tái cấu trúc:
- Response hiện đặt `cache-control: no-store`.
- Có logic điều hướng toàn trang bằng `location.assign`.
- Worker chèn Google Fonts vào HTML.
- Nội dung các khối lớp được nhúng trong cùng script thay vì tách thành các module/tài nguyên riêng.
- Worker chính sử dụng hai dự án Supabase khác nhau: dự án dữ liệu học tập và dự án xác thực/quản trị trung tâm.
- Không được hiểu kích thước source Worker là kích thước tải về của từng trang; cần đo network payload thực tế ở giai đoạn kiểm thử.

Worker Học Văn 7 cũ khoảng 381 KB và cũng là một HTML/JS đơn khối.

## GitHub

Repository có mã nguồn Học Văn 7:
- `Azura-Yoo/Hoc-van-7-cung-co-Thuong`
- Nhánh gốc: `main`
- Repository hiện chứa mã tĩnh/HTML cũ, không phải dự án React/Vite đã cấu trúc.

Nhánh phát triển cô lập cho nền tảng mới:
- `vanhocso-v2-foundation`
- Không thay đổi nhánh `main`.

## Supabase

### Dự án dữ liệu học tập
Project ref: `xhgxxbjdidpkizxvrsfo`
- 21 bảng public được liệt kê.
- Tất cả bảng được liệt kê đều bật RLS.
- Một số bảng có dữ liệu hiện hữu: profiles, teacher_classes, assignments, submissions, teacher_spaces, assignment_rubrics, teacher_identity_links, student_inbox_messages, teacher_grade_permissions.
- Có các bảng cho hoạt động học tập, câu hỏi, lượt làm, hồ sơ học tập, cộng đồng, đáp án, thông báo.
- 4 Edge Functions đang active: clever-api, learning-sso-issue, learning-api, teacher-sso-issue.

### Dự án xác thực/quản trị trung tâm
Project ref: `yxvnrekqmjvtghguowoe`
- 10 bảng public được liệt kê.
- Tất cả bảng được liệt kê đều bật RLS.
- Có dữ liệu về hồ sơ giáo viên, không gian giáo viên, thư viện dùng chung, ngân hàng đề, trường học và phân quyền.
- 5 Edge Functions đang active: teacher-class-admin, teacher-self-register, teacher-school-register, teacher-sso-verify, platform-admin.

### Lưu ý chuyển đổi
- Hai dự án đang có vai trò riêng và Worker dùng cả hai. Không gộp hoặc thay project ref tùy tiện.
- Không chuyển Auth users, lớp, bài tập, bài nộp, điểm, tệp Storage hoặc các quan hệ định danh bằng cách copy đơn giản.
- Cần kiểm tra schema, foreign keys, RLS policies, Storage buckets, function code, secrets và luồng SSO trước khi thiết kế adapter mới.
- Advisor performance/security không trả kết quả trong lần kiểm tra này do timeout; cần kiểm tra lại ở bước audit sâu.

## Nền tảng mới đã khởi tạo

- Nhánh phát triển: `vanhocso-v2-foundation`.
- Thư mục ứng dụng: `vanhocso-v2/`.
- Đã thêm khung React + TypeScript + Vite, điều hướng bốn khối lớp, giao diện trang chủ nâu kem, cấu hình Capacitor và biến môi trường mẫu.
- Trang từng khối hiện hiển thị thông báo chuyển đổi, chưa chứa nội dung SGK/chuyên đề đã nhập.
- Đã xác nhận tệp `index.html` ở nhánh `main` và nhánh phát triển có cùng blob SHA tại thời điểm kiểm tra. Không có thay đổi nào được ghi lên `main`.
- Chưa chạy được `npm install`, typecheck hoặc production build trong môi trường này; do đó scaffold chưa được xác nhận build thành công và chưa có package lock.
- Chưa kết nối hai dự án Supabase, chưa tạo/đổi schema, chưa triển khai Cloudflare Worker hay ứng dụng mobile.


## Kết quả audit dữ liệu và vận hành ngày 2026-11-30

Đã đọc sâu schema, quan hệ, RLS, Storage, Edge Functions, migration history và logs. Chi tiết tại:
- `docs/AUDIT-PERFORMANCE-AND-SECURITY.md`
- `docs/DATA-PRESERVATION-PLAN.md`

Tóm tắt:
- Hai Supabase project đang ACTIVE_HEALTHY, lần lượt ở `eu-west-3` (dữ liệu học tập) và `eu-west-1` (xác thực/quản trị).
- Dự án học tập có 82 profiles, 3 teacher_classes, 3 assignments, 58 submissions, 3 assignment_rubrics, 138 Storage objects và 5 bucket private.
- Dự án trung tâm có 2 teacher_profiles, 2 teacher_spaces, 4 quyền khối, 4 quyền lớp, 1 trường và 1 yêu cầu phân quyền; bucket teacher-resources private, giới hạn 25 MiB.
- Có 4 Edge Functions active ở dự án học tập và 5 ở dự án trung tâm. Luồng SSO có bước xác minh bearer token trong hàm.
- Storage logs ghi nhận thời gian ký URL rất cao và nhiều lỗi 544/429. Worker Học Văn 7 cũ ký tuần tự từng tệp bài nộp; đây là ưu tiên tối ưu đầu tiên.
- Health advisor ghi nhận lỗi 5xx gần thời điểm kiểm tra ở Auth và Storage. Auth logs cũng có request timeout; một phần mẫu referer là localhost nên không quy hết cho production.
- Một số advisor bảo mật/performance có cảnh báo; không tự động xóa index hay sửa policy chỉ dựa trên lint.
- Chưa có backup/snapshot và chưa restore-test. Kiểm kê không đồng nghĩa với sao lưu.
- Không thay đổi production, Auth, Storage, schema, Edge Functions hay Worker.
