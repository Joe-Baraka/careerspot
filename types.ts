export interface SubjectGrade {
  subject: string;
  grade: string;
}

export interface UserPerformance {
  meanGrade: string;
  subjects: SubjectGrade[];
}

export interface SavedOption {
  id: string;
  performance: UserPerformance;
  timestamp: number;
  name: string;
}

export const GRADES = ["A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "E"];

export const SUBJECTS = [
  "Mathematics A",
  "Mathematics B",
  "English",
  "Kiswahili",
  "Biology",
  "Physics",
  "Chemistry",
  "History",
  "Geography",
  "C.R.E",
  "I.R.E",
  "H.R.E",
  "Home Science",
  "Art and Design",
  "Agriculture",
  "Computer Studies",
  "Business Studies",
  "French",
  "German",
  "Music"
];

export const GRADE_POINTS: Record<string, number> = {
  "A": 12, "A-": 11, "B+": 10, "B": 9, "B-": 8, "C+": 7, "C": 6, "C-": 5, "D+": 4, "D": 3, "D-": 2, "E": 1
};
