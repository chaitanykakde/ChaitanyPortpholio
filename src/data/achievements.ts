export type AchievementCategory =
  | "HACKATHON"
  | "AWARDS"
  | "IDEATHON";

export type Achievement = {
  id: string;
  index: string;
  title: string;
  event: string;
  organization: string;
  year: string;
  rankOrBadge: string;
  category: AchievementCategory;
  summary: string;
  highlights: string[];
  tech: string[];
  image: string;
  proofUrl?: string;
};

export type LeetCodeProfile = {
  username: string;
  url: string;
  label: string;
};

export type LeetCodeTelemetry = {
  totalSolved: number;
  easy: number;
  medium: number;
  hard: number;
  maxStreak: number;
  contestRating: number;
  topPercentage: number;
  globalRanking: number;
};

/** Verified fallback (synced from public LeetCode profile). */
export const leetcodeTelemetryFallback: LeetCodeTelemetry = {
  totalSolved: 783,
  easy: 213,
  medium: 462,
  hard: 108,
  maxStreak: 170,
  contestRating: 1738,
  topPercentage: 11.65,
  globalRanking: 76546,
};

export type CodeforcesProfile = {
  handle: string;
  url: string;
};

export type CodeforcesTelemetry = {
  rating: number;
  maxRating: number;
  rank: string;
  maxRank: string;
  contests: number;
  solved: number;
  maxStreak: number;
  firstName: string;
  lastName: string;
  city: string;
  country: string;
  organization: string;
  avatar: string;
  contribution: number;
  friendOfCount: number;
};

export const codeforces: CodeforcesProfile = {
  handle: "chaitnykakde517",
  url: "https://codeforces.com/profile/chaitnykakde517",
};

export const codeforcesTelemetryFallback: CodeforcesTelemetry = {
  rating: 653,
  maxRating: 653,
  rank: "newbie",
  maxRank: "newbie",
  contests: 2,
  solved: 75,
  maxStreak: 7,
  firstName: "Chaitany",
  lastName: "Kakde",
  city: "Aurangabad",
  country: "India",
  organization: "Government college of Engineering Aurangabad",
  avatar: "https://userpic.codeforces.org/5723244/title/77dc51a78c6f8f66.jpg",
  contribution: 0,
  friendOfCount: 0,
};

export const achievementStats = [
  {
    value: "05",
    unit: "×",
    kicker: "WINS",
    label: "National hackathons",
    hint: "First-place finishes on the circuit",
  },
  {
    value: "02",
    unit: "×",
    kicker: "IDEAS",
    label: "Ideathon prizes",
    hint: "Incubation-stage national awards",
  },
  {
    value: "06",
    unit: "",
    kicker: "PROOF",
    label: "Recorded results",
    hint: "Certificates and event photos logged",
  },
] as const;

export const achievementCategories = [
  { id: "all", label: "ALL" },
  { id: "hackathons", label: "HACKATHONS" },
  { id: "awards", label: "AWARDS" },
  { id: "ideathons", label: "IDEATHONS" },
] as const;

export type AchievementFilterId =
  (typeof achievementCategories)[number]["id"];

export const achievements: Achievement[] = [
  {
    id: "iit-goa",
    index: "01",
    title: "IIT Goa Hack Overflow",
    event: "IIT Goa Hackathon",
    organization: "Indian Institute of Technology Goa",
    year: "2025",
    rankOrBadge: "1ST PLACE",
    category: "HACKATHON",
    summary:
      "National hackathon win building a production-minded solution under tight timelines with a cross-functional student team.",
    highlights: [
      "Shipped an end-to-end demo with stable mobile flows and clear judging narrative.",
      "Owned integration wiring between UI, backend services, and live demo safeguards.",
      "Presented technical trade-offs and roadmap to institute jury panels.",
    ],
    tech: ["Android", "Kotlin", "Firebase", "REST APIs", "Team Leadership"],
    image: "/images/iitgoa.JPG",
  },
  {
    id: "hackfusion-25",
    index: "02",
    title: "HackFusion'25",
    event: "SGGSIE&T Nanded Hackathon",
    organization: "SGGS Institute of Engineering & Technology, Nanded",
    year: "2025",
    rankOrBadge: "1ST PLACE",
    category: "HACKATHON",
    summary:
      "First place across competing teams for a cohesive product story, working prototype, and execution quality.",
    highlights: [
      "Delivered a demo-ready build with resilient error handling for live evaluation.",
      "Coordinated sprint priorities across Android, APIs, and presentation assets.",
      "Validated problem–solution fit with mentors before final submission.",
    ],
    tech: ["Android", "Java", "Firebase", "UX", "Pitching"],
    image: "/images/sggsnanded.JPG",
  },
  {
    id: "innovo",
    index: "03",
    title: "Innovo Hackathon",
    event: "Innovo Hackathon",
    organization: "Shri Sant Gajanan Maharaj College of Engineering",
    year: "2025",
    rankOrBadge: "1ST PLACE",
    category: "HACKATHON",
    summary:
      "Winning build at a college-level hackathon focused on real users, fast iteration, and dependable mobile delivery.",
    highlights: [
      "Translated idea into scoped MVP features with measurable user outcomes.",
      "Implemented core screens and data flows with clean modular structure.",
      "Captured event proof with certificate and team documentation.",
    ],
    tech: ["Android", "Kotlin", "Firebase", "Git", "Rapid Prototyping"],
    image: "/images/innovo.JPG",
  },
  {
    id: "wings",
    index: "04",
    title: "Wings Hackathon",
    event: "Wings Hackathon",
    organization: "Government College of Engineering, Aurangabad",
    year: "2024",
    rankOrBadge: "3RD PLACE",
    category: "HACKATHON",
    summary:
      "Podium finish among statewide teams with a polished prototype and strong technical communication.",
    highlights: [
      "Built functional flows under countdown pressure with stable demo paths.",
      "Balanced feature depth with reliability for on-stage presentation.",
      "Earned placement against larger multi-college teams.",
    ],
    tech: ["Android", "Java", "UI Engineering", "Problem Solving"],
    image: "/images/wings.jpg",
  },
  {
    id: "national-project",
    index: "05",
    title: "National Level Project Competition",
    event: "Prof. Ram Meghe Institute Competition",
    organization: "Prof. Ram Meghe Institute of Technology and Research, Amravati",
    year: "2024",
    rankOrBadge: "1ST PLACE",
    category: "AWARDS",
    summary:
      "National project win for AgeWell — elder-care safety, medication support, and real-world mobile UX.",
    highlights: [
      "Designed SOS + medication workflows tuned for non-technical users.",
      "Integrated mapping and alerting patterns for emergency visibility.",
      "Led build and documentation from concept to competition-ready product.",
    ],
    tech: ["Android", "Firebase", "OpenStreetMap", "Health Tech", "SOS Alerts"],
    image: "/images/amravati.jpg",
  },
  {
    id: "ideathon-8",
    index: "06",
    title: "IDEATHON 8.0",
    event: "IDEATHON 8.0",
    organization:
      "AnkurGECA Incubation Centre Foundation & EDC, Government College of Engineering, Aurangabad",
    year: "2025",
    rankOrBadge: "1ST PRIZE",
    category: "IDEATHON",
    summary:
      "National-level ideathon prize for a scalable product thesis, GTM clarity, and incubation-ready storytelling.",
    highlights: [
      "Structured problem validation, revenue logic, and rollout milestones.",
      "Aligned innovation narrative with incubation centre evaluation rubric.",
      "Converted idea deck into engineering roadmap for next build phase.",
    ],
    tech: ["Product Strategy", "Entrepreneurship", "Pitch Design", "MVP Planning"],
    image: "/images/ideathon_8.0.png",
  },
];

export const leetcode: LeetCodeProfile = {
  username: "chaitany_01",
  url: "https://leetcode.com/u/chaitany_01/",
  label: "LeetCode Profile",
};

/** Approximate LeetCode catalog sizes for official-style Easy/Med/Hard rows. */
export const leetcodeCatalog = {
  easy: 890,
  medium: 1910,
  hard: 870,
} as const;

export const leetcodeGraphqlQuery = `
query leetcodeUser($username: String!) {
  matchedUser(username: $username) {
    submitStats {
      acSubmissionNum {
        difficulty
        count
      }
    }
    profile {
      ranking
    }
    userCalendar {
      streak
      totalActiveDays
      submissionCalendar
    }
  }
  userContestRanking(username: $username) {
    rating
    topPercentage
  }
}
`;