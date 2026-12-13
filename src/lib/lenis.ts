import type Lenis from "lenis";

let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis() {
  return instance;
}

export function scrollToTop() {
  if (instance) {
    instance.scrollTo(0, { duration: 1.15 });
    return;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function scrollToHash(hash: string) {
  const el = document.querySelector(hash);
  if (!el) return;
  if (instance) {
    instance.scrollTo(el as HTMLElement, { offset: -88, duration: 1.05 });
    return;
  }
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}
