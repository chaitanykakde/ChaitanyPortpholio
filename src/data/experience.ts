export type ExperienceRole = {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  employmentType: "Internship" | "Part-time" | "Full-time";
  workMode?: "Remote" | "Hybrid" | "On-site";
  summary: string;
  tags: string[];
  logo?: string;
  /** Wide wordmarks (e.g. OralVis) use a horizontal logo slot instead of a square icon. */
  logoVariant?: "square" | "wide";
  website?: string;
};

/** Order: most recent first. */
export const experience: ExperienceRole[] = [
  {
    id: "oralvis-ai",
    role: "Artificial Intelligence Intern",
    company: "OralVis",
    period: "Dec 2025 — Present",
    location: "Hyderabad, Telangana, India",
    employmentType: "Internship",
    workMode: "Hybrid",
    website: "https://oralvis.com/",
    logo: "/images/companies/oralvis-wordmark.png",
    logoVariant: "wide",
    summary:
      "Working on AI/ML pipelines for oral healthcare imaging—model integration, data preprocessing, and tooling that supports clinical workflows alongside the mobile and cloud stack.",
    tags: [
      "Artificial Intelligence",
      "Machine Learning",
      "Computer Vision",
      "Python",
      "Healthcare AI",
    ],
  },
  {
    id: "oralvis-android",
    role: "Android Developer Intern",
    company: "OralVis",
    period: "Sep 2025 — Dec 2025",
    location: "Hyderabad, Telangana, India",
    employmentType: "Internship",
    workMode: "Hybrid",
    website: "https://oralvis.com/",
    logo: "/images/companies/oralvis-wordmark.png",
    logoVariant: "wide",
    summary:
      "Building Android features using Java, XML, JNI, and C/C++ for USB camera communication and cloud sync in a healthcare product environment.",
    tags: ["Android", "Java", "XML", "JNI", "C/C++", "USB Camera"],
  },
  {
    id: "trakbond",
    role: "AI Innovation & Mobile Intern",
    company: "Trakbond",
    period: "Dec 2025 — Oct 2026",
    location: "Noida",
    employmentType: "Internship",
    workMode: "Remote",
    website: "https://www.trakbond.com/",
    logo: "/images/companies/trakbond.png",
    summary:
      "Developing AI-powered mobile solutions across Android and iOS, integrating AWS cloud services, and implementing CI/CD pipelines for automated deployments and scalable systems.",
    tags: [
      "Android",
      "iOS",
      "AI",
      "AWS",
      "CI/CD",
      "DevOps",
      "Test Automation",
    ],
  },
  {
    id: "ccube",
    role: "Technical Head",
    company: "C³ {C-CuBe}",
    period: "Apr 2025 — Jul 2026",
    location: "Chhatrapati Sambhajinagar, Maharashtra, India",
    employmentType: "Part-time",
    workMode: "On-site",
    summary:
      "Leading technical projects and Android development initiatives for the campus tech community.",
    tags: ["Leadership", "Android", "Project Management", "Technical Project Leadership"],
  },
  {
    id: "koshpal",
    role: "Software Developer Intern",
    company: "Koshpal",
    period: "Sep 2024 — Jun 2025",
    location: "Remote",
    employmentType: "Internship",
    workMode: "Remote",
    website: "https://www.koshpal.com/",
    logo: "/images/companies/koshpal.png",
    summary:
      "Built a secure SMS-based expense tracking system and an on-device ML pipeline for transaction categorization using TensorFlow Lite, MobileBERT, and NLP, with REST APIs in Jetpack Compose and MVVM-Hilt.",
    tags: [
      "Mobile Application Development",
      "Android",
      "Jetpack Compose",
      "TensorFlow Lite",
      "MVVM",
    ],
  },
];
