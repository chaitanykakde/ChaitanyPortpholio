export function onIdle(fn: () => void, timeout = 900) {
  const w = window;

  if (typeof w.requestIdleCallback === "function") {
    const id = w.requestIdleCallback(fn, { timeout });
    return () => w.cancelIdleCallback(id);
  }

  const id = w.setTimeout(fn, Math.min(timeout, 250));
  return () => w.clearTimeout(id);
}

export function afterPaint(fn: () => void) {
  let inner = 0;
  const outer = window.requestAnimationFrame(() => {
    inner = window.requestAnimationFrame(fn);
  });
  return () => {
    window.cancelAnimationFrame(outer);
    window.cancelAnimationFrame(inner);
  };
}
