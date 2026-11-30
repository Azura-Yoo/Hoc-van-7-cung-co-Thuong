# Kiểm kê và chuyển đổi nội dung học tập

## Nguyên tắc

1. Không sao chép nguyên khối HTML/JavaScript của Worker cũ sang app mới.
2. Tách nội dung học tập khỏi logic tài khoản, giáo viên, học sinh và giao diện.
3. Mỗi nội dung phải có khối lớp, bộ sách, học kì, bài học, phân môn và trạng thái kiểm duyệt.
4. Không tự động đánh dấu nội dung cũ là chính xác hoặc hoàn chỉnh. Cần biên tập và đối chiếu trước khi phát hành.
5. Nội dung học tập không được phụ thuộc vào việc người dùng có đăng nhập hay không; quyền truy cập được quản lý ở lớp ứng dụng riêng.

## Phát hiện từ Worker hiện tại

### Học Văn 6

- HTML của trang Học Văn 6 có khoảng 241.891 ký tự trong bundle Worker.
- Khu vực ôn tập có khoảng 82.899 ký tự.
- Có tiêu đề cho 10 bài học: Tôi và các bạn; Gõ cửa trái tim; Yêu thương và chia sẻ; Quê hương yêu dấu; Những nẻo đường xứ sở; Chuyện kể về những người anh hùng; Thế giới cổ tích; Khác biệt và gần gũi; Trái Đất – ngôi nhà chung; Cuốn sách tôi yêu.
- Ngoài bài học còn có phần ôn tập nhanh, phân chia thời gian kiểm tra, chuyên đề ôn tập giữa kì I và cuối kì I.
- Khu vực Học Văn 6 trong Worker cũng đang chứa giao diện đăng nhập, quản lý lớp/học sinh, giao bài, bài nộp, tiến độ và các thành phần dùng cho giáo viên. Những phần này phải được tách khỏi module nội dung học tập.
- Các tiêu đề đang có là dấu vết kiểm kê, không phải xác nhận nội dung đã đạt chuẩn chương trình hoặc đã được duyệt.

## Phạm vi ưu tiên đầu tiên

**Lớp 6, học kì I, bộ Kết nối tri thức với cuộc sống.**

Khung bài học:
1. Tôi và các bạn
2. Gõ cửa trái tim
3. Yêu thương và chia sẻ
4. Quê hương yêu dấu
5. Những nẻo đường xứ sở

Mỗi bài được tổ chức theo các khu vực:
- Tri thức Ngữ văn
- Đọc hiểu
- Thực hành tiếng Việt
- Viết

Định hướng biên soạn theo yêu cầu đã thống nhất:
- Tri thức Ngữ văn: khái niệm, đặc điểm, dấu hiệu nhận biết, phân loại và ví dụ.
- Thực hành tiếng Việt: kiến thức, cách nhận diện, phân tích, ví dụ đúng/sai và dạng bài.
- Đọc hiểu: dạng câu hỏi, cách tìm bằng chứng và khung trả lời.
- Viết: quy trình, tìm ý, dàn ý, đoạn/bài mẫu và lỗi thường gặp.
- Không đưa bài tập trên website hoặc phân tích văn bản đọc trong SGK nếu chưa có yêu cầu riêng; sử dụng ngữ liệu ngoài SGK cho phần luyện đọc hiểu.

## Trạng thái hiện tại

- Đã tạo kiểu dữ liệu TypeScript dùng chung cho chương trình, bài học và từng phân môn.
- Đã tạo khung dữ liệu 5 bài học Học Văn 6 học kì I.
- Các phần nội dung chi tiết vẫn ở trạng thái outline, chưa được xem là hoàn thành hoặc kiểm duyệt.
- Bước kế tiếp: đối chiếu nội dung hiện có của từng bài, sau đó biên soạn lần lượt từng phân môn.
