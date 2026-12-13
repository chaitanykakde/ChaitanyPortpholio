import { useEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience, type ExperienceRole } from "@/data/experience";
import {
  experienceDuration,
  isActiveExperience,
} from "@/lib/experienceDuration";
import "./ExperienceSection.css";

gsap.registerPlugin(ScrollTrigger);

function formatIndex(n: number) {
  return String(n).padStart(2, "0");
}

function metaLine(role: ExperienceRole) {
  const parts = [role.location, role.employmentType];
  if (role.workMode) parts.push(role.workMode);
  return parts.join(" · ");
}

function CompanyLabel({ item }: { item: ExperienceRole }) {
  const label = (
    <>
      {item.logo && (
        <img
          className={
            item.logoVariant === "wide"
              ? "exp__logo exp__logo--wide"
              : "exp__logo"
          }
          src={item.logo}
          alt=""
          width={item.logoVariant === "wide" ? 140 : 32}
          height={item.logoVariant === "wide" ? 26 : 32}
          loading="lazy"
          decoding="async"
        />
      )}
      <span className="exp__company-name">{item.company}</span>
      {item.website && (
        <ExternalLink className="exp__company-ext" size={13} aria-hidden="true" />
      )}
    </>
  );

  if (item.website) {
    return (
      <a
        className="exp__company exp__company--link"
        href={item.website}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label}
      </a>
    );
  }

  return <p className="exp__company">{label}</p>;
}

export function ExperienceSection() {
  const rootRef = useRef<HTMLElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const rows = root.querySelectorAll<HTMLElement>("[data-exp-row]");
      const line = lineRef.current;

      gsap.set(rows, { y: 20, opacity: 0 });

      gsap.to(rows, {
        y: 0,
        opacity: 1,
        duration: 0.55,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: {
          trigger: root,
          start: "top 80%",
          once: true,
        },
      });

      if (line) {
        gsap.fromTo(
          line,
          { scaleY: 0, transformOrigin: "top center" },
          {
            scaleY: 1,
            duration: 1.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: root.querySelector(".exp__timeline"),
              start: "top 78%",
              once: true,
            },
          },
        );
      }
    }, root);

    return () => ctx.revert();
  }, []);

  const countLabel = `[ ${formatIndex(experience.length)} ROLES LOGGED ]`;

  return (
    <section
      className="exp"
      ref={rootRef}
      aria-labelledby="experience-title"
    >
      <div className="exp__wrap">
        <header className="exp__head">
          <div className="exp__head-left">
            <p className="mono exp__eyebrow">
              <span className="exp__marker" aria-hidden="true" />
              01 // EXPERIENCE &amp; POSITIONS
            </p>
            <h2 id="experience-title" className="exp__title">
              Work &amp; leadership
            </h2>
          </div>
          <p className="mono exp__count">{countLabel}</p>
        </header>

        <div className="exp__timeline">
          <div className="exp__line" ref={lineRef} aria-hidden="true">
            <span className="exp__line-track" />
            <span className="exp__line-live" />
          </div>

          <ol className="exp__grid">
            {experience.map((item, index) => {
              const active = isActiveExperience(item.period);
              const duration = experienceDuration(item.period);
              const isLast = index === experience.length - 1;
              const indexLabel = formatIndex(index + 1);

              return (
                <li
                  key={item.id}
                  className={
                    active
                      ? "exp__entry exp__entry--current"
                      : "exp__entry"
                  }
                  data-exp-row
                >
                  <div
                    className={`exp__rail${isLast ? " exp__rail--last" : ""}`}
                    aria-hidden="true"
                  >
                    <p className="mono exp__duration">{duration.text}</p>
                    {active && (
                      <span className="mono exp__present">Present</span>
                    )}
                    <div className="exp__rail-node">
                      <span className="exp__dot" />
                      {!isLast && (
                        <span
                          className={
                            active
                              ? "exp__stem exp__stem--live"
                              : "exp__stem"
                          }
                        />
                      )}
                    </div>
                  </div>

                  <article className="exp__card">
                    <span className="exp__card-accent" aria-hidden="true" />
                    <span className="exp__card-deco" aria-hidden="true" />
                    <span className="exp__card-frame" aria-hidden="true" />
                    <span className="mono exp__card-idx" aria-hidden="true">
                      {indexLabel}
                    </span>
                    <div className="exp__card-inner">
                      <header className="exp__card-top">
                        <h3 className="exp__role">{item.role}</h3>
                        <p className="mono exp__period">{item.period}</p>
                      </header>

                      <CompanyLabel item={item} />
                      <p className="mono exp__meta">{metaLine(item)}</p>
                      <p className="exp__summary">{item.summary}</p>

                      <ul
                        className="exp__tags"
                        aria-label={`${item.role} technologies`}
                      >
                        {item.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}