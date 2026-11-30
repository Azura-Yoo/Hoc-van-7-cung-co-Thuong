import { Link } from "react-router-dom";
import { grades } from "../content/grades";

export default function HomePage() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Văn học số, trang chủ">
          <span className="brand-symbol" aria-hidden="true">文</span>
          <span>
            <strong>Văn học số</strong>
            <small>KHÔNG GIAN HỌC TẬP NGỮ VĂN</small>
          </span>
        </Link>
        <nav className="header-nav" aria-label="Điều hướng chính">
          <a href="#khoi-lop">Không gian học tập</a>
          <a href="#gioi-thieu">Giới thiệu</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="gioi-thieu">
          <div className="hero-copy">
            <span className="eyebrow">HỌC TẬP · KHÁM PHÁ · SÁNG TẠO</span>
            <h1>Mỗi trang văn<br /><em>mở một chân trời.</em></h1>
            <p>
              Một không gian học tập Ngữ văn được thiết kế để kiến thức trở nên
              gần gũi, hành trình học tập rõ ràng và mỗi người học đều có thể tiến bộ.
            </p>
            <a className="button button-primary" href="#khoi-lop">Khám phá các khối lớp <span aria-hidden="true">↗</span></a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="book-illustration">
              <span className="book-spine" />
              <span className="book-page">V</span>
              <span className="book-caption">MỞ TRANG TRI THỨC</span>
            </div>
            <span className="floating-note note-one">01 · ĐỌC</span>
            <span className="floating-note note-two">02 · HIỂU</span>
            <span className="floating-note note-three">03 · VIẾT</span>
          </div>
        </section>

        <section className="learning-section" id="khoi-lop">
          <div className="section-heading">
            <div>
              <span className="eyebrow">LỰA CHỌN HÀNH TRÌNH</span>
              <h2>Không gian học tập</h2>
            </div>
            <p>Chọn khối lớp để bắt đầu hành trình của mình.</p>
          </div>

          <div className="grade-grid">
            {grades.map((grade) => (
              <article className="grade-card" key={grade.id}>
                <div className="grade-card-top">
                  <span className="grade-number">{grade.id}</span>
                  <span className="grade-arrow" aria-hidden="true">↗</span>
                </div>
                <div>
                  <span className="grade-label">KHỐI {grade.id}</span>
                  <h3>{grade.title}</h3>
                  <p className="grade-subtitle">{grade.subtitle}</p>
                  <p className="grade-description">{grade.description}</p>
                </div>
                <Link className="grade-link" to={`/hoc-van-${grade.id}`}>
                  Vào không gian học tập <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div>
          <strong>Văn học số.</strong>
          <span>Mỗi trang văn mở một chân trời.</span>
        </div>
        <small>© {new Date().getFullYear()} Văn học số</small>
      </footer>
    </div>
  );
}
