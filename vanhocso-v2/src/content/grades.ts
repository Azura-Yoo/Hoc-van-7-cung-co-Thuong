export type Grade = "6" | "7" | "8" | "9";

export const grades: Array<{
  id: Grade;
  title: string;
  subtitle: string;
  description: string;
}> = [
  {
    id: "6",
    title: "Học Văn 6",
    subtitle: "Khám phá những chân trời đầu tiên",
    description: "Hệ thống kiến thức, đọc hiểu, tiếng Việt và viết dành cho lớp 6.",
  },
  {
    id: "7",
    title: "Học Văn 7",
    subtitle: "Đọc sâu hơn, viết tự tin hơn",
    description: "Không gian học tập Ngữ văn lớp 7 với nội dung được tổ chức theo bài học.",
  },
  {
    id: "8",
    title: "Học Văn 8",
    subtitle: "Mở rộng tư duy và cảm thụ",
    description: "Hệ thống học tập Ngữ văn lớp 8.",
  },
  {
    id: "9",
    title: "Học Văn 9",
    subtitle: "Vững kiến thức, sẵn sàng bứt phá",
    description: "Hệ thống học tập Ngữ văn lớp 9.",
  },
];
