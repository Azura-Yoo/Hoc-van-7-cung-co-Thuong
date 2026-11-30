# Kế hoạch bảo toàn dữ liệu trước khi chuyển đổi VĂN HỌC SỐ

## Mục tiêu

Giữ website hiện tại hoạt động trong toàn bộ quá trình phát triển app mới. Không mất tài khoản đăng nhập, học sinh, lớp, bài tập, bài nộp, điểm, nhận xét, tệp, rubric, đáp án, quyền giáo viên, thư viện hoặc ngân hàng đề.

## Phạm vi cần bảo toàn

### Supabase dữ liệu học tập
Project ref: `xhgxxbjdidpkizxvrsfo`
- Auth users, identities, sessions cần thiết và cấu hình Auth.
- Hồ sơ `profiles`, phân lớp `teacher_classes`, quyền khối `teacher_grade_permissions`.
- `assignments`, `submissions`, `assignment_rubrics`, `assignment_student_answers`.
- `teacher_identity_links`, `teacher_spaces`, `teacher_class_requests`.
- Thông báo, tin nhắn, hoạt động, câu hỏi, lượt làm và portfolio.
- Toàn bộ bucket, object, metadata, object path và Storage policies.

### Supabase trung tâm
Project ref: `yxvnrekqmjvtghguowoe`
- Auth users và cấu hình Auth.
- `teacher_profiles`, `teacher_spaces`, `schools`.
- `teacher_grade_access`, `teacher_class_access`, `teacher_permission_requests`.
- Community, `shared_resources`, `shared_exam_bank`.
- Bucket `teacher-resources`, object, metadata và Storage policies.
- Trigger, private functions, Edge Functions, migrations, secrets và cấu hình triển khai.

### Cloudflare
- Worker `vanhocso` và Worker `hoc-van-7-cung-co-thuong`.
- Source/version hiện hành, routes, bindings, vars và secrets.
- URL production và mọi luồng redirect/SSO liên quan.

## Trình tự backup bắt buộc trước khi thay đổi production

1. Tạo backup/snapshot database cho cả hai project và xác nhận trạng thái hoàn tất.
2. Xuất schema, indexes, constraints, triggers, functions, RLS policies và migration history.
3. Xuất danh sách Auth users và thông tin định danh cần đối chiếu bằng công cụ quản trị an toàn. Không commit password hash, token, service-role key hoặc secret vào GitHub.
4. Sao lưu toàn bộ Storage objects bằng cách giữ nguyên bucket ID, object path, metadata và nội dung file. Đối chiếu số lượng object và tổng dung lượng trước/sau.
5. Lưu source từng Edge Function và cấu hình deploy; secrets phải được lưu trong kho bí mật được kiểm soát, không ghi vào tài liệu.
6. Lưu phiên bản Worker production, routes, bindings và cấu hình Cloudflare.
7. Kiểm tra khả năng restore trên môi trường tách biệt. Backup chưa được coi là đạt nếu chưa chứng minh khôi phục được.

## Đối chiếu dữ liệu

Dùng khóa ổn định, không dùng tên hiển thị làm khóa:
- Auth user UUID.
- Profile UUID.
- Teacher UUID và central/local identity link.
- Assignment UUID, submission UUID, rubric/answer foreign keys.
- Bucket ID + object path.

Tạo báo cáo trước/sau cho:
- Số Auth users, profiles theo role.
- Số lớp theo giáo viên.
- Số assignment, submissions, attempts, điểm và feedback.
- Số rubric, đáp án và file paths.
- Số teacher identity links, grade/class grants.
- Số objects từng bucket, tổng dung lượng, file path không có metadata tham chiếu và metadata không có object tương ứng.

Không xóa bản ghi hoặc object chỉ vì chưa thấy tham chiếu trước khi rà soát thủ công.

## Kế hoạch chuyển đổi an toàn

1. Phát triển app mới trên Git branch riêng và môi trường Supabase thử nghiệm.
2. Kết nối đọc thử trước; xác minh mapping Auth/SSO và RLS.
3. Kiểm thử hai tài khoản giáo viên độc lập để chứng minh dữ liệu lớp, học sinh, bài tập không lẫn nhau.
4. Kiểm thử học sinh đăng nhập, xem bài, nộp nhiều tệp, xem điểm và nhận xét.
5. Kiểm thử giáo viên giao bài, gia hạn, xem bài nộp, chấm điểm, xem rubric/đáp án riêng.
6. Kiểm thử đổi tài khoản, đăng xuất, đăng nhập tài khoản khác trên cùng trình duyệt.
7. Kiểm thử thư viện dùng chung và ngân hàng đề với quyền giáo viên đã duyệt.
8. Chạy benchmark tải trang và tải file; theo dõi lỗi Auth/Storage.
9. Chỉ chuyển traffic sau khi có backup đã restore-test, checklist nghiệm thu và sự đồng ý rõ ràng của chủ dự án.
10. Giữ nguyên Worker và database cũ trong giai đoạn theo dõi; chuẩn bị rollback bằng cách chuyển traffic trở lại phiên bản cũ.

## Trạng thái hiện tại

- Đã kiểm kê metadata, schema, RLS, Storage buckets/policies, Edge Functions, migrations và một phần logs.
- Chưa tạo snapshot/backup database.
- Chưa export Auth users hoặc Storage objects.
- Chưa kiểm thử restore.
- Chưa thay đổi schema, dữ liệu, Auth, Storage, Edge Functions hay Worker production.
- Vì vậy hiện trạng là **đã kiểm kê bước đầu, chưa phải bản sao lưu**.

## Điều kiện để bắt đầu migration

Không bắt đầu ghi/chuyển dữ liệu cho tới khi:
- Backup đầy đủ của cả hai project hoàn tất.
- Có bản restore-test độc lập.
- Có bảng mapping khóa cũ/mới và báo cáo đối chiếu.
- Có test phân quyền và luồng SSO đạt yêu cầu.
- Chủ dự án duyệt kế hoạch cutover và rollback.
