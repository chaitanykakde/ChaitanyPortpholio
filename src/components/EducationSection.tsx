import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  education,
  padEducationIndex,
  type EducationEntry,
} from "@/data/education";
import "./EducationSection.css";

gsap.registerPlugin(ScrollTrigger);

function EducationRow({
  item,
  index,
}: {
  item: EducationEntry;
  index: number;
}) {
  const rowRef = useRef<HTMLLIElement>(null);

  const onEnter = () => {
    const el = rowRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(el, { backgroundColor: "rgba(236,236,235,0.9)", duration: 0.28 });
  };

  const onLeave = () => {
    const el = rowRef.current;
    if (!el) return;
    gsap.to(el, { backgroundColor: "rgba(255,255,255,0.72)", duration: 0.35 });
  };

  return (
    <li
      ref={rowRef}
      className="edu-row"
      data-edu-row
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      <div className="edu-row__left">
        <p className="mono edu-row__index">{padEducationIndex(index + 1)}</p>
        <p className="mono edu-row__period">{item.period}</p>
        <p className="mono edu-row__place">{item.location}</p>
        <p className="mono edu-row__status">{item.status}</p>
      </div>

      <div className="edu-row__center">
        <h3 className="edu-row__degree">{item.degree}</h3>
        <p className="edu-row__program">{item.program}</p>
        <p className="edu-row__school">{item.institution}</p>
        <ul className="edu-row__focus">
          {item.focus.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
      </div>

      <div className="edu-row__score">
        <p className="mono edu-row__kind">{item.scoreKind}</p>
        <p className="edu-row__value">
          {item.score}
          {item.scoreScale && <span>/{item.scoreScale}</span>}
        </p>
      </div>
    </li>
  );
}

export function EducationSection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const rows = root.querySelectorAll<HTMLElement>("[data-edu-row]");
      gsap.fromTo(
        rows,
        { y: 24, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root.querySelector(".edu__ledger"),
            start: "top 82%",
            once: true,
          },
        },
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      className="edu"
      ref={rootRef}
      aria-labelledby="education-title"
    >
      <div className="edu__wrap">
        <header className="edu__head">
          <div>
            <p className="mono edu__eyebrow">
              <span className="edu__marker" aria-hidden="true" />
              04 // EDUCATION &amp; ACADEMIC RECORD
            </p>
            <h2 id="education-title" className="edu__title">
              Academic credentials
            </h2>
          </div>
          <p className="mono edu__count">
            [ {padEducationIndex(education.length)} QUALIFICATIONS ]
          </p>
        </header>

        <ol className="edu__ledger">
          {education.map((item, index) => (
            <EducationRow key={item.id} item={item} index={index} />
          ))}
        </ol>
      </div>
    </section>
  );
}
