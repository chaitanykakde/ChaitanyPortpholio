import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, ExternalLink, Images } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BrandIcon } from "@/components/BrandIcons";
import {
  padIndex,
  projectFilters,
  projectMatchesFilter,
  projects,
  stageShots,
  type Project,
  type ProjectFilterId,
} from "@/data/projects";
import { useInView } from "@/hooks/useInView";
import "./ProjectsSection.css";

gsap.registerPlugin(ScrollTrigger);

function categoryLine(project: Project) {
  const label =
    project.category === "MOBILE APP"
      ? "MOBILE APPLICATION"
      : project.category;
  return `${project.index} // ${label} • ${project.year}`;
}

function ProjectLinks({
  project,
  onInspect,
}: {
  project: Project;
  onInspect: () => void;
}) {
  return (
    <div className="work-card__actions">
      <button type="button" className="work-btn work-btn--solid" onClick={onInspect}>
        <Images size={15} strokeWidth={2.2} aria-hidden="true" />
        Screens
      </button>
      {project.playStoreUrl && (
        <a
          className="work-btn"
          href={project.playStoreUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <BrandIcon id="play" size={15} />
          Play Store
          <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
        </a>
      )}
      {project.liveUrl && (
        <a
          className="work-btn"
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink size={15} strokeWidth={2.2} aria-hidden="true" />
          Live
          <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
        </a>
      )}
      {project.githubUrl && (
        <a
          className="work-btn"
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <BrandIcon id="github" size={15} />
          GitHub
          <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  flipped,
  onInspect,
}: {
  project: Project;
  flipped: boolean;
  onInspect: (shot: number) => void;
}) {
  const { ref: cardRef, inView } = useInView<HTMLElement>("120px");
  const shots = stageShots(project);

  return (
    <article
      ref={cardRef}
      className={flipped ? "work-card work-card--flip" : "work-card"}
      data-work-card
    >
      <span className="work-card__deco" aria-hidden="true" />
      <span className="work-card__index" aria-hidden="true">
        {project.index}
      </span>

      <div className="work-card__copy">
        <p className="mono work-card__kicker">{categoryLine(project)}</p>
        <h3 className="work-card__title">{project.title}</h3>
        <p className="work-card__headline">{project.headline}</p>
        <ul className="work-card__tech">
          {project.tech.map((item) => (
            <li key={item} className="mono">
              {item}
            </li>
          ))}
        </ul>
        <ProjectLinks project={project} onInspect={() => onInspect(0)} />
      </div>

      <div className="work-stage">
        {shots.map((src, i) => (
          <button
            key={src}
            type="button"
            className="work-shot"
            onClick={() => onInspect(i)}
          >
            {inView ? (
              <img
                src={src}
                alt={`${project.title} screen ${i + 1}`}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span className="work-shot__ph" />
            )}
          </button>
        ))}
      </div>
    </article>
  );
}

function CaseStudyDrawer({
  project,
  shotIndex,
  onClose,
  onShot,
}: {
  project: Project;
  shotIndex: number;
  onClose: () => void;
  onShot: (next: number) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const total = project.screenshots.length;
  const shot = project.screenshots[shotIndex] ?? project.screenshots[0];

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onShot((shotIndex + 1) % total);
      if (e.key === "ArrowLeft") onShot((shotIndex - 1 + total) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onShot, shotIndex, total]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      panel,
      { x: 48, autoAlpha: 0 },
      { x: 0, autoAlpha: 1, duration: 0.42, ease: "power3.out" },
    );
  }, [project.id]);

  return createPortal(
    <div className="work-drawer" role="presentation" onClick={onClose}>
      <div
        ref={panelRef}
        className="work-drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="work-drawer-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="work-drawer__head">
          <div>
            <p className="mono work-drawer__kicker">{categoryLine(project)}</p>
            <h3 id="work-drawer-title">{project.title}</h3>
          </div>
          <button type="button" className="mono work-drawer__close" onClick={onClose}>
            ESC / CLOSE
          </button>
        </header>

        <div className="work-drawer__body">
          <figure className="work-drawer__shot">
            <img
              src={shot}
              alt={`${project.title} screen ${shotIndex + 1}`}
              decoding="async"
            />
            <figcaption className="mono">
              {padIndex(shotIndex + 1)} / {padIndex(total)}
            </figcaption>
          </figure>

          <div className="work-drawer__copy">
            <p className="work-drawer__desc">{project.description}</p>
            <p className="mono work-drawer__label">Architecture highlights</p>
            <ol>
              {project.highlights.map((item, i) => (
                <li key={item}>
                  <span className="mono">{padIndex(i + 1)}</span>
                  {item}
                </li>
              ))}
            </ol>
            <ProjectLinks
              project={project}
              onInspect={() => onShot(shotIndex)}
            />
          </div>
        </div>

        <nav className="work-drawer__nav" aria-label="Screens">
          <button
            type="button"
            className="mono"
            onClick={() => onShot((shotIndex - 1 + total) % total)}
          >
            ← PREV
          </button>
          <div className="work-drawer__thumbs">
            {project.screenshots.map((src, i) => (
              <button
                key={src}
                type="button"
                className={
                  i === shotIndex
                    ? "work-drawer__thumb work-drawer__thumb--on"
                    : "work-drawer__thumb"
                }
                onClick={() => onShot(i)}
                aria-label={`Screen ${i + 1}`}
              >
                <img src={src} alt="" />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="mono"
            onClick={() => onShot((shotIndex + 1) % total)}
          >
            NEXT →
          </button>
        </nav>
      </div>
    </div>,
    document.body,
  );
}

export function ProjectsSection() {
  const rootRef = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<ProjectFilterId>("all");
  const [open, setOpen] = useState<{ id: string; shot: number } | null>(null);

  const visible = useMemo(
    () => projects.filter((item) => projectMatchesFilter(item, filter)),
    [filter],
  );

  const active = open
    ? (projects.find((item) => item.id === open.id) ?? null)
    : null;

  const onInspect = useCallback((project: Project, shot: number) => {
    setOpen({ id: project.id, shot });
  }, []);

  const didMountFilter = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = root.querySelectorAll<HTMLElement>("[data-work-card]");
      gsap.fromTo(
        cards,
        { y: 32, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root.querySelector(".work__list"),
            start: "top 82%",
            once: true,
          },
        },
      );
    }, root);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!didMountFilter.current) {
      didMountFilter.current = true;
      return;
    }
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = root.querySelectorAll<HTMLElement>("[data-work-card]");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { y: 20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.06, ease: "power3.out" },
      );
    }, root);
    return () => ctx.revert();
  }, [filter]);

  return (
    <section
      className="work"
      ref={rootRef}
      aria-labelledby="projects-title"
    >
      <div className="work__wrap">
        <header className="work__head">
          <div>
            <p className="mono work__eyebrow">
              <span className="work__marker" aria-hidden="true" />
              03 // SELECTED WORK &amp; APPLICATIONS
            </p>
            <h2 id="projects-title" className="work__title">
              Featured products
            </h2>
          </div>
          <p className="mono work__count">
            [ {padIndex(projects.length)} APPS SHIPPED ]
          </p>
        </header>

        <div className="work__filters" role="tablist" aria-label="Project type">
          {projectFilters.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filter === item.id}
              className={
                filter === item.id
                  ? "mono work__filter work__filter--on"
                  : "mono work__filter"
              }
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="work__empty">No web platforms in this catalog yet.</p>
        ) : (
          <div className="work__list">
            {visible.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                flipped={i % 2 === 1}
                onInspect={(shot) => onInspect(project, shot)}
              />
            ))}
          </div>
        )}
      </div>

      {active && open && (
        <CaseStudyDrawer
          project={active}
          shotIndex={open.shot}
          onClose={() => setOpen(null)}
          onShot={(shot) => setOpen({ id: active.id, shot })}
        />
      )}
    </section>
  );
}
