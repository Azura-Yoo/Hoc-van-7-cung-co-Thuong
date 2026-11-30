import { lazy, Suspense } from "react";
import { Link, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";

const GradePage = lazy(() => import("./pages/GradePage"));

function LoadingScreen() {
  return (
    <main className="loading-screen" aria-live="polite">
      <span className="book-mark" aria-hidden="true">✦</span>
      <p>Đang mở không gian học tập...</p>
    </main>
  );
}

function GradeRoute({ grade }: { grade: "6" | "7" | "8" | "9" }) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <GradePage grade={grade} />
    </Suspense>
  );
}

function NotFound() {
  return (
    <main className="not-found">
      <span className="eyebrow">VĂN HỌC SỐ</span>
      <h1>Trang này chưa được mở.</h1>
      <p>Hãy quay lại không gian học tập để tiếp tục khám phá.</p>
      <Link className="button button-primary" to="/">Về trang chủ</Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/hoc-van-6" element={<GradeRoute grade="6" />} />
      <Route path="/hoc-van-7" element={<GradeRoute grade="7" />} />
      <Route path="/hoc-van-8" element={<GradeRoute grade="8" />} />
      <Route path="/hoc-van-9" element={<GradeRoute grade="9" />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
