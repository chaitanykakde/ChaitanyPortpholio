export type EducationScoreKind = "SGPA" | "CGPA" | "GRADE" | "PERCENTAGE";

export type EducationEntry = {
  id: string;
  degree: string;
  program: string;
  institution: string;
  location: string;
  period: string;
  status: "Pursuing" | "Completed";
  scoreKind: EducationScoreKind;
  score: string;
  scoreScale?: string;
  focus: string[];
};

export const education: EducationEntry[] = [
  {
    id: "btech-cse",
    degree: "Bachelor of Technology",
    program: "Computer Science and Engineering",
    institution: "Government College of Engineering, Chhatrapati Sambhajinagar",
    location: "Maharashtra, India",
    period: "2024 — 2027",
    status: "Pursuing",
    scoreKind: "CGPA",
    score: "8.96",
    scoreScale: "10",
    focus: [
      "Mobile systems",
      "Cloud backends",
      "Algorithms",
      "Software engineering",
    ],
  },
  {
    id: "diploma-ce",
    degree: "Diploma",
    program: "Computer Engineering",
    institution: "Government Polytechnic Ambad",
    location: "Maharashtra, India",
    period: "2021 — 2024",
    status: "Completed",
    scoreKind: "GRADE",
    score: "9.3",
    scoreScale: "10",
    focus: [
      "Programming",
      "Computer networks",
      "Database systems",
      "Applied computing",
    ],
  },
];

export function padEducationIndex(n: number) {
  return String(n).padStart(2, "0");
}
