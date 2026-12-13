import { useEffect, useRef } from "react";

type Dot = {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
};

type InteractiveDotGridProps = {
  spacing?: number;
  radius?: number;
  influence?: number;
  color?: string;
  className?: string;
};

/**
 * Fixed canvas dot-grid. Animates only while the pointer is near,
 * then sleeps — no 60fps loop when idle.
 */
export function InteractiveDotGrid({
  spacing = 32,
  radius = 1.05,
  influence = 90,
  color = "rgba(20, 20, 20, 0.16)",
  className,
}: InteractiveDotGridProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotsRef = useRef<Dot[]>([]);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const rafRef = useRef<number>(0);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const rebuild = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      sizeRef.current = { w, h, dpr };

      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.ceil(w / spacing) + 1;
      const rows = Math.ceil(h / spacing) + 1;
      const offsetX = (w - (cols - 1) * spacing) / 2;
      const offsetY = (h - (rows - 1) * spacing) / 2;

      const next: Dot[] = [];
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const x = offsetX + col * spacing;
          const y = offsetY + row * spacing;
          next.push({ x, y, baseX: x, baseY: y, vx: 0, vy: 0 });
        }
      }
      dotsRef.current = next;
      drawFrame(true);
    };

    const drawFrame = (forceStatic = false) => {
      const { w, h } = sizeRef.current;
      const mouse = mouseRef.current;
      const dots = dotsRef.current;
      const influenceSq = influence * influence;
      const size = radius * 2;
      let stillMoving = false;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;

      for (const dot of dots) {
        if (!forceStatic && !prefersReducedMotion) {
          const dx = mouse.x - dot.baseX;
          const dy = mouse.y - dot.baseY;
          const distSq = dx * dx + dy * dy;

          if (mouse.active && distSq < influenceSq) {
            const dist = Math.sqrt(distSq) || 1;
            const force = (1 - dist / influence) * 8;
            dot.vx += (dx / dist) * force * 0.07;
            dot.vy += (dy / dist) * force * 0.07;
          }

          dot.vx += (dot.baseX - dot.x) * 0.08;
          dot.vy += (dot.baseY - dot.y) * 0.08;
          dot.vx *= 0.78;
          dot.vy *= 0.78;
          dot.x += dot.vx;
          dot.y += dot.vy;

          if (Math.abs(dot.vx) > 0.02 || Math.abs(dot.vy) > 0.02) {
            stillMoving = true;
          }
        }

        ctx.fillRect(dot.x - radius, dot.y - radius, size, size);
      }

      return stillMoving || mouse.active;
    };

    const tick = () => {
      if (document.hidden) {
        rafRef.current = 0;
        return;
      }
      const keepGoing = drawFrame();
      rafRef.current = keepGoing
        ? window.requestAnimationFrame(tick)
        : 0;
    };

    const wake = () => {
      if (!rafRef.current && !prefersReducedMotion) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      mouseRef.current.x = event.clientX;
      mouseRef.current.y = event.clientY;
      mouseRef.current.active = true;
      wake();
    };

    const onPointerLeave = () => {
      mouseRef.current.active = false;
      mouseRef.current.x = -9999;
      mouseRef.current.y = -9999;
      wake();
    };

    rebuild();

    if (!prefersReducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave);
    }

    window.addEventListener("resize", rebuild);

    return () => {
      window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", rebuild);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [spacing, radius, influence, color]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        background: "var(--canvas, #F5F5F4)",
      }}
    />
  );
}
