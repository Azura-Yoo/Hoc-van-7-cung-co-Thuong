# Tối ưu signed URL cho tệp riêng tư

Ngày: 2026-11-30

## Bằng chứng từ Worker hiện tại

Trong Worker Học Văn 7 đang chạy, luồng dựng phần bài nộp gọi:

- `supabaseClient.storage.from("student-submissions").createSignedUrl(path, 3600)`
- lặp qua từng `image_paths` bằng vòng `for...of` có `await`.

Do đó N tệp có thể tạo thành N lượt chờ nối tiếp. Khi giáo viên tải lại danh sách bài nộp, cùng object paths có thể bị ký lại. Việc này khớp với log Storage chậm/544 đã ghi ở `AUDIT-PERFORMANCE-AND-SECURITY.md`.

## Phần đã làm trong nhánh mới

Đã thêm `src/lib/storage/signed-url-cache.ts`:

1. Khử trùng lặp object paths trước khi gọi Storage.
2. Dùng API batch `createSignedUrls`, chia lô tối đa 100 path (mặc định 50).
3. Cache URL trong bộ nhớ đến trước hạn 60 giây.
4. Chia sẻ request đang chạy để các lần render đồng thời không ký lại cùng object.
5. Có `clearSignedUrlCache()` để gọi khi đăng xuất/đổi tài khoản.
6. Dùng generation counter để request cũ không thể ghi URL vào cache sau khi người dùng đã đăng xuất hoặc chuyển tài khoản.
7. Không thay đổi bucket private, policy RLS/Storage, object path hay dữ liệu.

## Trạng thái tích hợp

**Chưa nối helper vào màn hình bài nộp.** Lý do: app mới chưa có adapter Auth/Storage và chưa có bộ test quyền thực tế cho hai vai trò giáo viên/học sinh. Không nên cấy thay đổi vào Worker production khi chưa có test hồi quy đăng nhập, quyền lớp, bài nộp và xem tệp.

## Cách tích hợp dự kiến

- Khi dựng danh sách bài nộp, gom tất cả `image_paths` của các bản nộp cần hiển thị.
- Gọi helper một lần cho bucket `student-submissions`.
- Dùng URL trả về để render ảnh/link, không gọi Storage bên trong vòng lặp render.
- Khi mở danh sách mới, chỉ yêu cầu các path chưa có URL hợp lệ.
- Khi sign-out hoặc đổi tài khoản, gọi `clearSignedUrlCache()`.
- Với tệp đề bài/đáp án, dùng cache riêng theo bucket và chỉ ký khi người dùng có quyền xem.

## Checklist bắt buộc trước khi coi là hoàn tất

- [ ] Cài dependency và chạy typecheck/build.
- [ ] Kiểm tra chữ ký TypeScript thực tế của `createSignedUrls` theo phiên bản supabase-js đã khóa.
- [ ] Test 1, 10, 50, 100 tệp; xác nhận số request giảm so với ký từng file.
- [ ] Test path trùng; mỗi path chỉ có một URL.
- [ ] Test một path lỗi/không có quyền; các tệp còn lại vẫn hiển thị.
- [ ] Test URL hết hạn; tự làm mới trước khi hết hạn.
- [ ] Test đăng xuất/đổi tài khoản khi request đang chạy; URL cũ không được đưa vào cache phiên mới.
- [ ] Test học sinh không thể đọc tệp bài nộp của học sinh khác.
- [ ] Test giáo viên chỉ xem được bài nộp thuộc lớp/bài được cấp quyền.
- [ ] Đo lại Network timing và Supabase Storage logs.

## Giới hạn và an toàn

Đây là tối ưu ở nhánh phát triển cho app mới, chưa phải bản vá cho Worker production. Không deploy, không sửa Supabase, không thay đổi dữ liệu người dùng. Cần có môi trường kiểm thử và xác nhận quyền trước khi nối vào giao diện hoặc chuyển lên production.


## Cập nhật bước kiểm thử CI

Đã thêm workflow `.github/workflows/vanhocso-v2-checks.yml` trên nhánh phát triển. Workflow cài Node.js 22.12.0, cài dependency, chạy `npm run typecheck` và `npm run build`. Workflow chỉ kiểm tra mã, không có bước deploy.

Lưu ý:
- Chưa có `package-lock.json`; workflow hiện dùng `npm install` để có thể chạy ở trạng thái hiện tại. Cần tạo và commit lockfile trước khi coi dependency là tái lập ổn định.
- Công cụ GitHub hiện trả về chưa có workflow run được xác nhận cho commit gần nhất. Vì vậy không ghi nhận build/typecheck là đã đạt.
- Không có PR được mở, không merge vào `main`, không deploy.
