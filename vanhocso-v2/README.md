# Văn học số 2.0

Ứng dụng học tập Ngữ văn đa thiết bị. Tên thương hiệu mẹ vẫn là **Văn học số**; tên hiển thị ứng dụng theo lựa chọn hiện tại là **Văn học số cùng cô Thương**.

## Trạng thái
- Nền tảng React + TypeScript + Vite.
- Web app và định hướng đóng gói Android/iOS bằng Capacitor.
- Điều hướng theo module, tải trang khối lớp theo nhu cầu.
- Giao diện nhận diện nâu kem của Văn học số.
- Nội dung các khối lớp đang chờ chuyển nguyên trạng và đối chiếu từ Worker hiện tại.
- Chưa kết nối Supabase và chưa có dữ liệu thật trong app mới.

## Chạy local
Yêu cầu Node.js >= 22.12.0.

```bash
npm install
npm run dev
```

Kiểm tra bản production:

```bash
npm run typecheck
npm run build
npm run preview
```

## Mobile
Cấu hình Capacitor đã được chuẩn bị. Sau khi có môi trường Android Studio/Xcode và hoàn thiện kiểm thử web:

```bash
npx cap add android
npx cap add ios
npm run build
npx cap sync
```

## Quy tắc an toàn
- Không dùng khóa service-role/secret trong ứng dụng trình duyệt hoặc app mobile.
- Không kết nối production Supabase trước khi hoàn tất sơ đồ dữ liệu và RLS.
- Không thay đổi Worker production trong giai đoạn phát triển.
- Không chuyển dữ liệu tài khoản, bài nộp, điểm số khi chưa có kế hoạch đối chiếu và khôi phục.
