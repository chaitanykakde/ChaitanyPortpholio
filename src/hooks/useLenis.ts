import { useEffect } from "react";
import type Lenis from "lenis";
import { setLenis } from "@/lib/lenis";
import { afterPaint } from "@/lib/schedule";

/**
 * Soft Lenis smooth scroll, loaded after first paint so LCP is not blocked.
 */
export function useLenis() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) return;

    let cancelled = false;
    let lenis: Lenis | null = null;
    let ticker: ((time: number) => void) | null = null;
    let removeTicker: ((fn: (time: number) => void) => void) | null = null;

    const stopPaint = afterPaint(() => {
      void (async () => {
        const [{ default: LenisCtor }, { default: gsap }, { ScrollTrigger }] =
          await Promise.all([
            import("lenis"),
            import("gsap"),
            import("gsap/ScrollTrigger"),
          ]);

        if (cancelled) return;

        gsap.registerPlugin(ScrollTrigger);

        lenis = new LenisCtor({
          duration: 1.05,
          smoothWheel: true,
          touchMultiplier: 1.2,
        });

        setLenis(lenis);
        lenis.on("scroll", ScrollTrigger.update);

        ticker = (time: number) => {
          lenis?.raf(time * 1000);
        };
        removeTicker = gsap.ticker.remove.bind(gsap.ticker);
        gsap.ticker.add(ticker);
      })();
    });

    return () => {
      cancelled = true;
      stopPaint();
      if (ticker && removeTicker) removeTicker(ticker);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);
}
