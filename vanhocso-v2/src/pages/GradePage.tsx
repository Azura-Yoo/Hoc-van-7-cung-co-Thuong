import { Link } from "react-router-dom";
import type { Grade } from "../content/grades";

export default function GradePage({ grade }: { grade: Grade }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/">
          <span className="brand-symbol" aria-hidden="true">文</span>
          <span>
            <strong>Văn học số</strong>
            <small>KHÔNG GIAN HỌC TẬP NGỮ VĂN</small>
          </span>
        </Link>
        <Link className="back-link" to="/">← Trang chủ</Link>
      </header>
      <main className="grade-page">
        <span className="eyebrow">KHÔNG GIAN HỌC TẬP · KHỐI {grade}</span>
        <h1>Học Văn {grade}</h1>
        <p className="grade-page-lead">Cùng khám phá, học tập và trưởng thành qua từng trang văn.</p>
        <section className="migration-notice">
          <span className="notice-icon" aria-hidden="true">✦</span>
          <div>
            <h2>Nội dung đang được chuyển sang nền tảng mới</h2>
            <p>
              Các bài học và học liệu từ website hiện tại sẽ được đưa vào đây theo
              từng khối, sau đó đối chiếu để bảo đảm không thiếu hoặc sai nội dung.
            </p>
            <p className="notice-status">Đây là khung giao diện ban đầu, chưa thay thế website đang hoạt động.</p>
          </div>
        </section>
        <Link className="button button-secondary" to="/">Quay lại chọn khối lớp</Link>
      </main>
    </div>
  );
}
