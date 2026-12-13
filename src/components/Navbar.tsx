import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { profile } from "@/data/profile";
import { scrollToHash } from "@/lib/lenis";

const NAV_LINKS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "achievements", label: "Achievements", href: "#achievements" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "education", label: "Education", href: "#education" },
  { id: "contact", label: "Contact", href: "#contact" },
] as const;

export function Navbar() {
  const location = useLocation();
  const navRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = location.pathname === "/";

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const scrollTo = (hash: string) => {
    setMenuOpen(false);
    if (!isHome) {
      window.location.href = `/${hash}`;
      return;
    }
    scrollToHash(hash);
  };

  return (
    <header className={`nav${menuOpen ? " nav--open" : ""}`} ref={navRef}>
      <div className="nav__inner">
        <button
          type="button"
          className="nav-brand"
          onClick={() => scrollTo("#home")}
        >
          Home
        </button>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={18} strokeWidth={2.2} /> : <Menu size={18} strokeWidth={2.2} />}
          <span>{menuOpen ? "Close" : "Menu"}</span>
        </button>
        <nav className="nav__group" id="site-nav" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              className="nav-pill"
              data-nav-pill
              onClick={() => scrollTo(link.href)}
            >
              {link.label}
            </button>
          ))}
          <Link
            to="/blogs"
            className="nav-pill nav-pill--accent"
            data-nav-pill
            aria-current={location.pathname.startsWith("/blogs") ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Daily Blogs <span aria-hidden="true">↗</span>
          </Link>
        </nav>

        <div className="nav__group nav__group--right">
          <button
            type="button"
            className="nav-pill nav-pill--email"
            data-nav-pill
            onClick={copyEmail}
            aria-label={`Copy email ${profile.email}`}
          >
            {copied ? "Copied!" : profile.email}
          </button>
          <span className="nav-pill nav-pill--status" data-nav-pill>
            <span className="nav-status-dot" aria-hidden="true" />
            {profile.status}
          </span>
        </div>
      </div>
    </header>
  );
}
