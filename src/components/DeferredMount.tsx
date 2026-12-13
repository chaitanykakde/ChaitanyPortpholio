import {
  type ReactNode,
  startTransition,
  useEffect,
  useRef,
  useState,
} from "react";

type DeferredMountProps = {
  id?: string;
  children: ReactNode;
  minHeight?: number;
  rootMargin?: string;
  prefetch?: () => void;
};

const mountQueue: Array<() => void> = [];
let flushing = false;

function flushQueue() {
  if (flushing) return;
  flushing = true;

  const step = () => {
    const job = mountQueue.shift();
    if (!job) {
      flushing = false;
      return;
    }
    startTransition(job);
    window.requestAnimationFrame(step);
  };

  window.requestAnimationFrame(step);
}

/** Mount children only as they enter view, one section per frame. */
export function DeferredMount({
  id,
  children,
  minHeight = 480,
  rootMargin = "160px 0px",
  prefetch,
}: DeferredMountProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!prefetch) return;
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        prefetch();
        io.disconnect();
      },
      { rootMargin: "480px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [prefetch]);

  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        mountQueue.push(() => setShow(true));
        flushQueue();
      },
      { rootMargin },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, show]);

  return (
    <div
      id={id}
      ref={ref}
      className="deferred-mount"
      style={show ? undefined : { minHeight }}
    >
      {show ? children : <div className="page-skeleton" style={{ minHeight }} aria-hidden />}
    </div>
  );
}
