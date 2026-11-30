import { Link } from "react-router-dom";
import type { Grade } from "../content/grades";
import { grade6Semester1 } from "../content/grade6-semester1";

const sectionLabels: Record<string, string> = {
  "literary-knowledge": "Tri thức Ngữ văn",
  reading: "Đọc hiểu",
  "vietnamese-practice": "Thực hành tiếng Việt",
  writing: "Viết",
};

export default function GradePage({ grade }: { grade: Grade }) {
  const isGrade6 = grade === "6";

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

        {isGrade6 ? (
          <section className="curriculum-section" aria-labelledby="semester-title">
            <div className="curriculum-heading">
              <span className="eyebrow">KẾT NỐI TRI THỨC VỚI CUỘC SỐNG</span>
              <h2 id="semester-title">{grade6Semester1.title}</h2>
              <p>Chọn bài học để xem các nội dung sẽ được hoàn thiện theo từng phân môn.</p>
            </div>
            <div className="lesson-list">
              {grade6Semester1.lessons.map((lesson) => (
                <article className="lesson-card" key={lesson.id}>
                  <div className="lesson-number">{String(lesson.order).padStart(2, "0")}</div>
                  <div className="lesson-main">
                    <span className="grade-label">BÀI {lesson.order}</span>
                    <h3>{lesson.title}</h3>
                    <p>{lesson.subtitle}</p>
                    <div className="lesson-areas">
                      {lesson.sections.map((section) => (
                        <span className="lesson-area" key={section.id}>
                          {sectionLabels[section.area]}
                        </span>
                      ))}
                    </div>
                    <span className="content-status">Khung bài học đang được biên soạn</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="migration-notice">
            <span className="notice-icon" aria-hidden="true">✦</span>
            <div>
              <h2>Nội dung đang được chuyển sang nền tảng mới</h2>
              <p>
                Các bài học và học liệu từ website hiện tại sẽ được đưa vào đây theo
                từng khối, sau đó đối chiếu để bảo đảm không thiếu hoặc sai nội dung.
              </p>
              <p className="notice-status">Khung giao diện ban đầu, chưa thay thế website đang hoạt động.</p>
            </div>
          </section>
        )}

        <Link className="button button-secondary" to="/">Quay lại chọn khối lớp</Link>
      </main>
    </div>
  );
}
