export type ExternalLink = {
  id: string;
  label: string;
  href: string;
  external?: boolean;
};

export type Profile = {
  name: string;
  shortName: string;
  role: string;
  headline: string;
  bio: string;
  bioHighlights: string[];
  email: string;
  phone: string;
  phoneHref: string;
  location: string;
  status: string;
  portrait: string;
  resume: string;
  proofPoints: ProofPoint[];
  links: ExternalLink[];
};

export type ProofPoint = {
  id: string;
  label: string;
  href?: string;
};

/** “Today” for Present-role duration labels (ISO YYYY-MM-DD). */
export const portfolioAsOf = "2025-12-13";

export const resumeDownloadName = "ChaitanyKakdeResume.pdf";

export const profile: Profile = {
  name: "Chaitany Kakde",
  shortName: "Chaitanya",
  role: "AI Intern @OralVis",
  headline: "I build high-quality Android applications and real-world software products.",
  bio: "Android & Cloud Backend Engineer experienced in building scalable mobile applications and real-time systems using Kotlin, Java, Firebase, and AWS. Skilled in Android architecture, backend integration, cloud deployment, and performance-focused mobile systems.",
  bioHighlights: [
    "scalable mobile applications",
    "real-time systems",
    "Kotlin",
    "Java",
    "Firebase",
    "AWS",
  ],
  email: "chaitnykakde517@gmail.com",
  phone: "+91 9322067937",
  phoneHref: "tel:+919322067937",
  location: "India",
  status: "Open to work",
  portrait: "/images/profile.jpg",
  resume: "/ChaitanyaResume.pdf",
  proofPoints: [
    {
      id: "hackathons",
      label: "5× National Hackathon Winner",
      href: "#achievements",
    },
    {
      id: "ideathons",
      label: "2× Ideathon Winner",
      href: "#achievements",
    },
    {
      id: "ccube",
      label: "Technical Head @ C³Cube",
      href: "#experience",
    },
  ],
  links: [
    {
      id: "github",
      label: "GitHub",
      href: "https://github.com/chaitanykakde",
      external: true,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/chaitany-kakde-2a3ba62a8/",
      external: true,
    },
    {
      id: "leetcode",
      label: "LeetCode",
      href: "https://leetcode.com/u/chaitany_01/",
      external: true,
    },
    {
      id: "play",
      label: "Play Store",
      href: "https://play.google.com/store/apps/details?id=com.nextserve.servit",
      external: true,
    },
    {
      id: "instagram",
      label: "Instagram",
      href: "https://www.instagram.com/chaitanyk_07/",
      external: true,
    },
    {
      id: "resume",
      label: "Resume",
      href: "/ChaitanyaResume.pdf",
      external: false,
    },
  ],
};
