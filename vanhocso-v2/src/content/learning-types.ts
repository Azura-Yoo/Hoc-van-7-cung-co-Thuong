export type Grade = "6" | "7" | "8" | "9";
export type Semester = "1" | "2";
export type ContentStatus = "outline" | "draft" | "review" | "verified";

export type LearningArea =
  | "literary-knowledge"
  | "reading"
  | "vietnamese-practice"
  | "writing"
  | "speaking-listening"
  | "review";

export interface LearningSection {
  id: string;
  title: string;
  area: LearningArea;
  status: ContentStatus;
  summary?: string;
}

export interface LearningLesson {
  id: string;
  grade: Grade;
  semester: Semester;
  order: number;
  title: string;
  subtitle?: string;
  sections: LearningSection[];
  sourceNote?: string;
}

export interface LearningCurriculum {
  grade: Grade;
  textbook: "Kết nối tri thức với cuộc sống";
  semester: Semester;
  title: string;
  lessons: LearningLesson[];
}
