# Audit dữ liệu, bảo mật và hiệu năng hiện trạng

Ngày kiểm tra: 2026-11-30. Phạm vi: đọc metadata/schema, RLS, Storage, Edge Functions, migrations, advisor và log. Không sửa database, không thay đổi Auth, không ghi/xóa file Storage, không deploy function/Worker.

## 1. Hai dự án Supabase hiện hữu

| Vai trò | Project ref | Region | Trạng thái |
|---|---|---|---|
| Dữ liệu học tập | `xhgxxbjdidpkizxvrsfo` | `eu-west-3` | ACTIVE_HEALTHY |
| Xác thực và quản trị giáo viên | `yxvnrekqmjvtghguowoe` | `eu-west-1` | ACTIVE_HEALTHY |

Hai dự án ở hai region khác nhau. Luồng SSO phải đi qua cả hai, vì vậy có thêm một chặng gọi liên vùng. Không được gộp project hoặc đổi region/ref trong giai đoạn tái cấu trúc.

## 2. Kiểm kê dữ liệu hiện có

### Dự án học tập

Các bảng public/private được liệt kê đều có RLS bật, ngoại trừ bảng private không được expose cho Data API. Một số lượng bản ghi hiện thấy:

| Bảng | Số bản ghi |
|---|---:|
| profiles | 82 |
| teacher_classes | 3 |
| assignments | 3 |
| submissions | 58 |
| assignment_rubrics | 3 |
| teacher_spaces | 2 |
| teacher_identity_links | 6 |
| teacher_grade_permissions | 5 |
| student_inbox_messages | 2 |
| assignment_student_answers | 2 |
| student_notifications | 0 |
| learning_resources | 0 |
| learning_activities | 0 |
| learning_questions | 0 |
| learning_attempts | 0 |
| learning_portfolio | 0 |

Các con số là ảnh chụp tại thời điểm kiểm tra, không phải cam kết số lượng cố định. Đặc biệt, phải bảo toàn toàn bộ 82 hồ sơ Auth tương ứng, không chỉ bảng `profiles`.

Các quan hệ quan trọng:
- `profiles.id` liên kết `auth.users.id`.
- Học sinh gắn với giáo viên qua `profiles.teacher_id`, lớp qua `class_name`.
- Bài tập gắn với giáo viên qua `assignments.created_by`; bài nộp gắn với học sinh và bài tập.
- Rubric/đáp án riêng liên kết bài tập và giáo viên.
- `teacher_identity_links` ánh xạ tài khoản trung tâm sang tài khoản học tập.
- `teacher_classes` và `teacher_grade_permissions` tham gia kiểm soát quyền lớp/khối.

### Dự án trung tâm giáo viên

| Bảng | Số bản ghi |
|---|---:|
| teacher_profiles | 2 |
| teacher_spaces | 2 |
| teacher_grade_access | 4 |
| teacher_class_access | 4 |
| schools | 1 |
| teacher_permission_requests | 1 |
| community_posts | 0 |
| community_comments | 0 |
| shared_resources | 0 |
| shared_exam_bank | 0 |

Các bảng này đang chứa nền tảng phê duyệt giáo viên, phân quyền khối/lớp, trường học, thư viện và ngân hàng đề. Số 0 không có nghĩa là có thể bỏ bảng hoặc bỏ tính năng; chúng là cấu trúc đã được triển khai để dùng về sau.

## 3. Storage và tệp đính kèm

### Dự án học tập

Có 5 bucket, tất cả đều private:
- `assignment-files`: tối đa 25 MiB.
- `community-library`: tối đa 25 MiB.
- `student-answer-files`: tối đa 25 MiB.
- `student-submissions`: tối đa 10 MiB mỗi tệp.
- `teacher-answer-keys`: tối đa 25 MiB.

Bảng `storage.objects` có 138 object tại thời điểm kiểm tra. Các policy đang phân quyền đọc/tải theo vai trò, chủ sở hữu, giáo viên phụ trách và học sinh được giao bài. Không đổi bucket ID, đường dẫn object, tính private hay policy khi chưa có test ma trận quyền.

### Dự án trung tâm

Có bucket `teacher-resources`, private, giới hạn 25 MiB, hỗ trợ Word/PDF/PowerPoint/Excel/văn bản và ảnh. Policy giới hạn upload theo thư mục của giáo viên và chỉ giáo viên đã duyệt mới được truy cập.

## 4. Auth, RLS và Edge Functions

### Luồng hiện tại

- Đăng ký giáo viên: `teacher-self-register`, xác thực JWT ở gateway đang tắt; hàm tự kiểm tra Origin, honeypot và dữ liệu đầu vào, tạo tài khoản qua service role. Trigger `private.handle_new_teacher` tạo hồ sơ và không gian; email không thuộc allowlist sẽ ở trạng thái pending.
- Xác minh giáo viên trung tâm: `teacher-sso-verify`, xác thực JWT bật và kiểm tra token, trạng thái duyệt, không gian, quyền khối/lớp.
- Cấp phiên cho Worker học tập: `teacher-sso-issue`, tự xác minh token trung tâm rồi tạo/ánh xạ phiên nội bộ.
- Học sinh: `learning-sso-issue`, tự xác minh token học tập, kiểm tra vai trò học sinh và tạo magic link nội bộ.
- API học tập: `learning-api`, tự xác minh bearer token; các thao tác được phân nhánh theo vai trò.
- Quản trị: `platform-admin` và `teacher-class-admin`, kiểm tra tài khoản quản trị trước khi dùng service role.

`verify_jwt=false` ở một số hàm không tự động đồng nghĩa với endpoint không bảo vệ: các hàm nêu trên có bước xác minh bearer token bên trong. Riêng đăng ký giáo viên là endpoint công khai có chủ đích, cần tiếp tục đánh giá giới hạn tốc độ/chống spam.

### Điểm cần lưu ý trước khi sửa

1. `teacher-sso-issue` đồng bộ quyền bằng thao tác xóa rồi chèn lại các hàng trong `teacher_grade_permissions` và `teacher_classes` mỗi lần cấp phiên. Nếu có nhiều phiên đồng thời hoặc lỗi giữa các bước, quyền có thể tạm thời rỗng hoặc đồng bộ dở dang. Đây là điểm cần thiết kế lại có transaction/upsert và test trước khi triển khai; hiện chưa thay đổi.
2. Hàm trên lấy danh sách lớp được cấp từ dự án trung tâm. Không được tự ý bỏ bước đồng bộ, vì có thể khiến quyền giáo viên lệch giữa hai hệ thống.
3. `teacher_class_access` ở dự án trung tâm bật RLS nhưng không có policy trực tiếp. Advisor ghi nhận điều này. Hiện Edge Function quản trị dùng service role và tự kiểm tra admin; vì vậy cần giữ mô hình truy cập qua Edge Function hoặc thiết kế policy rõ ràng trước khi frontend truy cập trực tiếp.
4. Các hàm `SECURITY DEFINER` đang nằm trong schema `private`, không phải schema public; cần giữ `search_path` an toàn và tiếp tục rà quyền EXECUTE khi thay đổi.
5. Central Auth đang tắt Leaked Password Protection theo security advisor. Đây là khuyến nghị bảo mật cần chủ dự án xem xét trong Auth settings, chưa thay đổi.
6. Advisor bảo mật của dự án học tập bị timeout trong lần kiểm tra; chưa có kết luận security advisor đầy đủ cho dự án này.

## 5. Phát hiện hiệu năng có bằng chứng

### Storage là điểm nghẽn nổi bật

Trong cửa sổ log 11 phút từ 12:48 đến 12:59 UTC ngày 2026-11-30 của dự án học tập:
- 346 yêu cầu tạo signed URL thành công, thời gian trung bình khoảng 14,7 giây, p95 khoảng 47,9 giây.
- 39 yêu cầu tạo signed URL trả 544, trung bình khoảng 33,9 giây.
- 87 yêu cầu lấy signed object URL thành công, trung bình khoảng 25,5 giây.
- Một số yêu cầu bị treo khoảng 60 giây hoặc không có status cuối trong log.

Trong cửa sổ log rộng hơn:
- 7.050 thao tác `storage.object.sign`, trung bình khoảng 11,1 giây.
- 4.559 thao tác `storage.object.get_signed`, trung bình khoảng 6,6 giây.

Mã Worker Học Văn 7 cũ có vòng lặp xử lý từng tệp bài nộp: gọi `createSignedUrl` bằng `await` tuần tự cho từng đường dẫn. Mỗi lần tải lại/làm mới danh sách bài nộp có thể ký lại nhiều tệp. Log cũng cho thấy cùng object path xuất hiện lặp lại nhiều lần. Đây là ứng viên nguyên nhân trực tiếp làm khu vực bài nộp chậm và gây áp lực lên Storage. Cần sửa bằng cách chỉ ký URL khi người dùng mở tệp, giới hạn số tệp hiển thị, cache URL ngắn hạn phù hợp và tránh ký lặp; không được biến bucket private thành public để né lỗi.

### Auth có lỗi timeout

Health advisor tại 12:58 UTC báo:
- Auth: 25,81% của 31 request gần nhất trong hai cửa sổ 5 phút bị lỗi 5xx.
- Storage: 43,94% của 264 request bị lỗi 5xx.

Auth logs có các yêu cầu `GET /user` trả 504 với `context deadline exceeded`, và `POST /token` trả 500/504 do timeout. Một số mẫu log mang referer `localhost:3000`, vì vậy không thể quy toàn bộ lỗi đó cho người dùng production. Tuy nhiên, cảnh báo health advisor gần thời điểm kiểm tra xác nhận Auth/Storage đang có vấn đề dịch vụ thực tế cần theo dõi.

### Advisor hiệu năng

Dự án học tập:
- 7 foreign key chưa có index bao phủ.
- 2 policy RLS có lời gọi auth có thể bị đánh giá lặp theo từng hàng.
- 14 index chưa được sử dụng tại thời điểm advisor đo; không xóa chỉ dựa vào cảnh báo này.
- 2 trường hợp nhiều permissive policy.

Dự án trung tâm:
- 6 foreign key chưa có index bao phủ.
- 4 policy có cảnh báo RLS initplan.
- 7 index chưa được sử dụng.
- 1 trường hợp nhiều permissive policy.

Đây là danh sách để đánh giá sau khi có truy vấn thực tế và benchmark; không phải danh sách lệnh cần chạy ngay.

## 6. Migrations và tình trạng project

Cả hai project đều ACTIVE_HEALTHY, PostgreSQL 17.11.0.011.
- Dự án học tập có 14 migration đã liệt kê, migration mới nhất `add_persistent_student_notifications`.
- Dự án trung tâm có 18 migration đã liệt kê, migration mới nhất `remove_redundant_shared_library_policies`.

Không sửa migration lịch sử, không chạy lại migration cũ và không thay đổi schema trong giai đoạn kiểm kê.

## 7. Kết luận ưu tiên

Ưu tiên kỹ thuật trước khi chuyển dữ liệu:
1. Giảm signed URL lặp trong luồng xem bài nộp.
2. Điều tra Auth/Storage 5xx và thời gian chờ 5–60 giây.
3. Làm rõ luồng SSO và thay đồng bộ quyền kiểu delete-then-insert bằng cách an toàn hơn sau khi có test.
4. Lập snapshot/backup và kiểm tra khả năng restore trước mọi thay đổi dữ liệu.
5. Sau đó mới xây adapter Supabase cho app mới, giữ nguyên hai project ref và các ID hiện có.

Không có thay đổi production nào được thực hiện trong đợt audit này.
