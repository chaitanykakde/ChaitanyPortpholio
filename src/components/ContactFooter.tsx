import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight, Copy, Mail, Phone } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BrandIcon } from "@/components/BrandIcons";
import { profile, resumeDownloadName } from "@/data/profile";
import { scrollToTop } from "@/lib/lenis";
import { recordVisit } from "@/lib/visits";
import "./ContactFooter.css";

gsap.registerPlugin(ScrollTrigger);

const PROFILE_LINKS = profile.links.filter((link) =>
  ["github", "linkedin", "leetcode", "play", "instagram", "resume"].includes(
    link.id,
  ),
);

function formatIst(now: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);
}

function useIstClock() {
  const [time, setTime] = useState(() => formatIst(new Date()));

  useEffect(() => {
    const tick = () => {
      if (document.hidden) return;
      setTime(formatIst(new Date()));
    };
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return time;
}

function magneticHover(el: HTMLElement) {
  const onMove = (e: PointerEvent) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    gsap.to(el, { x: x * 0.18, y: y * 0.22, duration: 0.28, ease: "power3.out" });
  };
  const onLeave = () => {
    gsap.to(el, { x: 0, y: 0, duration: 0.4, ease: "power3.out" });
  };
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);
  return () => {
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerleave", onLeave);
  };
}

function CopyCard({
  kind,
  label,
  value,
  href,
}: {
  kind: "email" | "phone";
  label: string;
  value: string;
  href: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="foot-card">
      <p className="mono foot-card__label">{label}</p>
      <a className="foot-card__value" href={href}>
        {kind === "email" ? (
          <Mail size={18} strokeWidth={2} aria-hidden="true" />
        ) : (
          <Phone size={18} strokeWidth={2} aria-hidden="true" />
        )}
        {value}
      </a>
      <button
        type="button"
        className={copied ? "foot-copy foot-copy--on" : "foot-copy"}
        onClick={copy}
      >
        <Copy size={13} strokeWidth={2.2} aria-hidden="true" />
        {copied ? "[ COPIED ✓ ]" : kind === "email" ? "[ COPY EMAIL ]" : "[ COPY PHONE ]"}
      </button>
    </article>
  );
}

function useVisitCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    recordVisit().then((value) => {
      if (alive && value != null) setCount(value);
    });
    return () => {
      alive = false;
    };
  }, []);

  return count;
}

export function ContactFooter() {
  const rootRef = useRef<HTMLElement>(null);
  const time = useIstClock();
  const visits = useVisitCount();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const cleanups: Array<() => void> = [];
    root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
      cleanups.push(magneticHover(el));
    });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => cleanups.forEach((fn) => fn());
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        root.querySelectorAll("[data-foot-reveal]"),
        { y: 28, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 82%",
            once: true,
          },
        },
      );
    }, root);

    return () => {
      ctx.revert();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <footer className="foot" ref={rootRef} aria-labelledby="contact-title">
      <div className="foot__wrap">
        <header className="foot__head" data-foot-reveal>
          <p className="mono foot__eyebrow">
            <span className="foot__live" aria-hidden="true" />
            Available for the next build
          </p>
          <h2 id="contact-title" className="foot__title">
            Let’s build something
            <br />
            <span>remarkable.</span>
          </h2>
          <p className="foot__note">
            {profile.status} · {profile.role} · {profile.location}. Internships,
            full-time roles, and product collaborations.
          </p>
        </header>

        <div className="foot__grid" data-foot-reveal>
          <CopyCard
            kind="email"
            label="Direct email"
            value={profile.email}
            href={`mailto:${profile.email}`}
          />
          <CopyCard
            kind="phone"
            label="Direct phone"
            value={profile.phone}
            href={profile.phoneHref}
          />

          <div className="foot-matrix">
            <p className="mono foot-card__label">Profiles &amp; resume</p>
            <div className="foot-matrix__pills">
              {PROFILE_LINKS.map((link) => (
                <a
                  key={link.id}
                  className="foot-pill"
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  download={
                    link.id === "resume" ? resumeDownloadName : undefined
                  }
                  data-magnetic
                >
                  <BrandIcon id={link.id} size={15} />
                  <span>{link.id === "resume" ? "Download Resume" : link.label}</span>
                  <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="foot__bar">
          <p className="mono">© 2026 {profile.shortName.toUpperCase()}</p>
          <p className="mono foot__clock" aria-live="off">
            {visits != null && (
              <>
                <span className="foot__visits">
                  {visits.toLocaleString("en-IN")} visits
                </span>
                <span aria-hidden="true"> · </span>
              </>
            )}
            IST {time} · GMT+5:30
          </p>
          <div className="foot__bar-actions">
            <Link to="/blogs" className="foot-blogs-btn" data-magnetic>
              Blogs
            </Link>
            <button
              type="button"
              className="foot-top"
              data-magnetic
              onClick={scrollToTop}
            >
              Back to top
              <ArrowUp size={13} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
