export type ProjectCategory = "MOBILE APP" | "FULL-STACK WEB" | "AI & SYSTEMS";
export type DeviceType = "mobile" | "desktop";
export type ProjectFilterId = "all" | "mobile" | "web";

export type Project = {
  id: string;
  index: string;
  title: string;
  headline: string;
  tagline: string;
  category: ProjectCategory;
  year: string;
  role: string;
  featured: boolean;
  impactMetrics: string[];
  description: string;
  highlights: string[];
  tech: string[];
  screenshots: string[];
  deviceType: DeviceType;
  liveUrl?: string;
  playStoreUrl?: string;
  githubUrl?: string;
};

export const projectFilters: { id: ProjectFilterId; label: string }[] = [
  { id: "all", label: "ALL" },
  { id: "mobile", label: "MOBILE APPS" },
  { id: "web", label: "WEB PLATFORMS" },
];

export const projects: Project[] = [
  {
    id: "serveit-user",
    index: "01",
    title: "ServeIt User",
    headline:
      "Made local home services easy to reach — plumbers, electricians, AC techs, and more in one tap.",
    tagline:
      "Customer app to discover local home services, book in minutes, and track the job to the door.",
    category: "MOBILE APP",
    year: "2025",
    role: "Lead Full-Stack & Mobile Engineer",
    featured: true,
    impactMetrics: ["5+ Core Modules", "Live Job Tracking", "Play Store Ready"],
    description:
      "Home services were split across calls and WhatsApp. ServeIt User puts discovery, booking, and status in one Android product — nearby professionals, scheduled slots, and a clear Active / Completed / Cancelled trail.",
    highlights: [
      "Browse AC, plumbing, electrical, pest control, CCTV, and pooja from a single catalog.",
      "Search by location and book a service option without leaving the app.",
      "Track bookings across Active, Completed, and Cancelled states.",
      "Manage profile, saved addresses, and help from one account surface.",
    ],
    tech: ["Android", "Kotlin", "Firebase", "Google Cloud"],
    screenshots: [
      "/images/serveit-user/su1.webp",
      "/images/serveit-user/su2.webp",
      "/images/serveit-user/su3.webp",
      "/images/serveit-user/su4.webp",
      "/images/serveit-user/su5.webp",
    ],
    deviceType: "mobile",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.nextserve.servit",
  },
  {
    id: "serveit-partner",
    index: "02",
    title: "ServeIt Partner",
    headline:
      "Gave service partners a live jobs desk — accept work, run the day, and watch earnings settle.",
    tagline:
      "Provider console to accept jobs, run the day, and watch earnings settle — built for the other side of ServeIt.",
    category: "MOBILE APP",
    year: "2025",
    role: "Lead Full-Stack & Mobile Engineer",
    featured: true,
    impactMetrics: ["Job Pipeline", "Earnings Ledger", "Verified Profiles"],
    description:
      "Partners needed a live jobs desk, not a shared inbox. ServeIt Partner is the field app: incoming requests with Accept / Reject, distance and slot, payouts, and a verified profile with documents and bank details.",
    highlights: [
      "Dashboard of new requests with accept or reject in one tap.",
      "New, History, Cancelled, and Pending job lists.",
      "Today vs overall earnings, pending payout, and settled history.",
      "Personal, service, address, documents, and bank profile blocks.",
    ],
    tech: ["Android", "Kotlin", "Firebase"],
    screenshots: [
      "/images/servit-partner/sp1.webp",
      "/images/servit-partner/sp2.webp",
      "/images/servit-partner/sp3.webp",
      "/images/servit-partner/sp4.webp",
      "/images/servit-partner/sp5.webp",
    ],
    deviceType: "mobile",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.nextserve.serveitpartnernew",
  },
  {
    id: "agewell",
    index: "03",
    title: "AGEWELL",
    headline:
      "Put elder care in the family’s pocket — SOS alerts, medication, and nearby hospitals when it matters.",
    tagline:
      "Elder-care Android product: SOS, medication, and nearby hospitals on a live map.",
    category: "MOBILE APP",
    year: "2024",
    role: "Android Engineer",
    featured: true,
    impactMetrics: ["SOS Alerts", "Med Tracking", "Live Hospitals"],
    description:
      "Families needed a thin, reliable elder-care loop. AGEWELL combines health notes, emergency SOS over FCM, medication reminders, and OpenStreetMap hospital mapping on Firebase.",
    highlights: [
      "Health monitoring for elders on a simple home surface.",
      "SOS alerts pushed through Firebase Cloud Messaging.",
      "Medication schedules kept in-app.",
      "Real-time hospital mapping with OpenStreetMap.",
    ],
    tech: ["Android", "Firebase", "FCM", "OpenStreetMap"],
    screenshots: [
      "/images/agewell/1.jpeg",
      "/images/agewell/2.jpeg",
      "/images/agewell/3.jpeg",
      "/images/agewell/4.jpeg",
      "/images/agewell/5.jpeg",
      "/images/agewell/6.jpeg",
      "/images/agewell/7.jpeg",
    ],
    deviceType: "mobile",
    githubUrl: "https://github.com/vishal-bhutekar21/Age-well-Elder-Care",
  },
  {
    id: "carbonview",
    index: "04",
    title: "Carbon View",
    headline:
      "Turned carbon accounting from spreadsheets into a live dashboard — logs, CSV, and IoT in one view.",
    tagline:
      "Footprint tracker that folds manual logs, CSV, and IoT streams into one industry dashboard.",
    category: "AI & SYSTEMS",
    year: "2024",
    role: "Android & IoT Engineer",
    featured: true,
    impactMetrics: ["IoT Ingest", "CSV Import", "Industry Dashboard"],
    description:
      "Carbon accounting is usually a spreadsheet. Carbon View calculates emissions from typed activity, CSV drops, and connected devices, then surfaces a live industry dashboard on Android + Firebase.",
    highlights: [
      "Manual activity entries converted to emission estimates.",
      "CSV import for bulk operational data.",
      "IoT device streams for live readings.",
      "Industry dashboard for footprint review.",
    ],
    tech: ["Android", "IoT", "Firebase"],
    screenshots: [
      "/images/carbonview/1.jpeg",
      "/images/carbonview/2.jpeg",
      "/images/carbonview/3.jpeg",
      "/images/carbonview/4.jpeg",
      "/images/carbonview/5.jpeg",
      "/images/carbonview/6.jpeg",
      "/images/carbonview/7.jpeg",
      "/images/carbonview/8.jpeg",
      "/images/carbonview/9.jpeg",
    ],
    deviceType: "mobile",
    githubUrl: "https://github.com/chaitanykakde/Carbon-View-App",
  },
];

export function padIndex(n: number) {
  return String(n).padStart(2, "0");
}

export function projectMatchesFilter(
  project: Project,
  filter: ProjectFilterId,
) {
  if (filter === "all") return true;
  if (filter === "mobile") return project.category === "MOBILE APP";
  return project.category === "FULL-STACK WEB";
}

export function stageShots(project: Project) {
  return project.screenshots.slice(0, 3);
}
