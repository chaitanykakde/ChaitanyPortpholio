import {
  ArrowUpRight,
  BookOpen,
  Brain,
  Cpu,
  Download,
  Lightbulb,
  Rocket,
  Smartphone,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";
import { BrandIcon } from "@/components/BrandIcons";
import { profile, resumeDownloadName } from "@/data/profile";
import "./Hero.css";

const HERO_ACTIONS = [
  ...profile.links.filter((link) =>
    ["github", "linkedin", "leetcode", "play"].includes(link.id),
  ),
  { id: "blogs", label: "Blogs", href: "/blogs", external: false },
  ...profile.links.filter((link) => link.id === "resume"),
];

type OrbitPill = {
  id: string;
  label: string;
  angle: number;
  ring: "outer" | "inner";
  Icon: typeof Trophy;
};

const ORBIT_PILLS: OrbitPill[] = [
  { id: "hackathons", label: "5× National Hackathon Winner", angle: -20, ring: "outer", Icon: Trophy },
  { id: "ideathons", label: "2× Ideathon Winner", angle: 55, ring: "outer", Icon: Lightbulb },
  { id: "apps", label: "Deployed 5+ Apps", angle: 160, ring: "outer", Icon: Rocket },
  { id: "oralvis", label: "AI Intern @ Oralvis", angle: 215, ring: "outer", Icon: Sparkles },
  { id: "android", label: "Android Developer", angle: 100, ring: "inner", Icon: Smartphone },
  { id: "ai", label: "AI Engineer", angle: -70, ring: "inner", Icon: Brain },
  { id: "systems", label: "System Architect", angle: 250, ring: "inner", Icon: Cpu },
];

function highlightBio(bio: string, highlights: string[]) {
  if (!highlights.length) return [bio];

  const escaped = highlights
    .slice()
    .sort((a, b) => b.length - a.length)
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = bio.split(pattern);

  return parts.map((part, index) => {
    const isHighlight = highlights.some(
      (h) => h.toLowerCase() === part.toLowerCase(),
    );
    return isHighlight ? (
      <strong key={`${part}-${index}`} className="hero__bio-strong">
        {part}
      </strong>
    ) : (
      <span key={`${part}-${index}`}>{part}</span>
    );
  });
}

export function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero__grid">
        <div className="hero__copy">
          <div className="hero-orbit">
            <div className="hero-orbit__ring hero-orbit__ring--outer">
              <span className="hero-orbit__track hero-orbit__track--outer" aria-hidden="true" />
              {ORBIT_PILLS.filter((item) => item.ring === "outer").map((item) => (
                <div
                  key={item.id}
                  className="hero-orbit__slot"
                  style={{
                    ["--a" as string]: `${item.angle}deg`,
                    ["--r" as string]: "var(--orbit-outer)",
                  }}
                >
                  <div className="hero-orbit__spin">
                    <div className="hero-orbit__pill">
                      <span className="hero-orbit__icon" aria-hidden="true">
                        <item.Icon size={13} strokeWidth={2.1} />
                      </span>
                      <span>{item.label}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hero-orbit__ring hero-orbit__ring--inner">
              <span className="hero-orbit__track hero-orbit__track--inner" aria-hidden="true" />
              {ORBIT_PILLS.filter((item) => item.ring === "inner").map((item) => (
                <div
                  key={item.id}
                  className="hero-orbit__slot"
                  style={{
                    ["--a" as string]: `${item.angle}deg`,
                    ["--r" as string]: "var(--orbit-inner)",
                  }}
                >
                  <div className="hero-orbit__spin">
                    <div className="hero-orbit__pill">
                      <span className="hero-orbit__icon" aria-hidden="true">
                        <item.Icon size={13} strokeWidth={2.1} />
                      </span>
                      <span>{item.label}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hero-orbit__core">
              <p>
                Building products that ship
                <em>FOR REAL.</em>
              </p>
            </div>
          </div>
        </div>

        <aside className="hero__aside hero-enter">
          <figure className="hero-card">
            <div className="hero-card__media">
              <img
                src={profile.portrait}
                alt={`Portrait of ${profile.name}`}
                width={360}
                height={360}
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <figcaption className="hero-card__caption">
              <h1 id="hero-title" className="hero-card__name">
                {profile.name}
              </h1>
              <p className="hero-card__role">{profile.role}</p>
            </figcaption>
          </figure>

          <p className="hero__bio">
            {highlightBio(profile.bio, profile.bioHighlights)}
          </p>
        </aside>
      </div>

      <nav className="hero__links-row hero-enter hero-enter--late" aria-label="Connect">
        {HERO_ACTIONS.map((link) => {
          const isResume = link.id === "resume";
          const isBlogs = link.id === "blogs";
          const className = `hero-pill hero-pill--row hero-pill--${link.id}${isResume ? " hero-pill--primary" : ""}`;
          const inner = (
            <>
              <span className="hero-pill__icon" aria-hidden="true">
                {isResume ? (
                  <Download size={16} strokeWidth={2.2} />
                ) : isBlogs ? (
                  <BookOpen size={16} strokeWidth={2.2} />
                ) : (
                  <BrandIcon id={link.id} size={16} />
                )}
              </span>
              <span className="hero-pill__label">{link.label}</span>
              {!isResume && (
                <ArrowUpRight
                  className="hero-pill__arrow"
                  size={15}
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              )}
            </>
          );

          if (isBlogs) {
            return (
              <Link key={link.id} className={className} to={link.href}>
                {inner}
              </Link>
            );
          }

          return (
            <a
              key={link.id}
              className={className}
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
              download={isResume ? resumeDownloadName : undefined}
              aria-label={
                link.external ? `${link.label} (opens in a new tab)` : link.label
              }
            >
              {inner}
            </a>
          );
        })}
      </nav>
    </section>
  );
}
