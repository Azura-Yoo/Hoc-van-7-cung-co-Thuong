import type { LearningCurriculum, LearningLesson, LearningSection } from "./learning-types";

const commonAreas: Array<Pick<LearningSection, "id" | "title" | "area">> = [
  { id: "knowledge", title: "Tri thức Ngữ văn", area: "literary-knowledge" },
  { id: "reading", title: "Đọc hiểu", area: "reading" },
  { id: "vietnamese", title: "Thực hành tiếng Việt", area: "vietnamese-practice" },
  { id: "writing", title: "Viết", area: "writing" },
];

function lesson(order: number, title: string, subtitle: string): LearningLesson {
  return {
    id: `grade-6-semester-1-lesson-${order}`,
    grade: "6",
    semester: "1",
    order,
    title,
    subtitle,
    sections: commonAreas.map((section) => ({
      ...section,
      status: "outline",
    })),
    sourceNote: "Khung cấu trúc theo chương trình Ngữ văn 6, bộ Kết nối tri thức với cuộc sống. Nội dung chi tiết cần được biên soạn và đối chiếu trước khi phát hành.",
  };
}

export const grade6Semester1: LearningCurriculum = {
  grade: "6",
  textbook: "Kết nối tri thức với cuộc sống",
  semester: "1",
  title: "Ngữ văn 6 · Học kì I",
  lessons: [
    lesson(1, "Tôi và các bạn", "Khám phá bản thân, tình bạn và những trải nghiệm đầu đời."),
    lesson(2, "Gõ cửa trái tim", "Lắng nghe tiếng nói cảm xúc và vẻ đẹp của tình yêu thương."),
    lesson(3, "Yêu thương và chia sẻ", "Nhận diện tình cảm, sự quan tâm và cách sẻ chia."),
    lesson(4, "Quê hương yêu dấu", "Cảm nhận vẻ đẹp quê hương qua ngôn từ và hình ảnh."),
    lesson(5, "Những nẻo đường xứ sở", "Khám phá vẻ đẹp đất nước qua những hành trình và trang viết."),
  ],
};
