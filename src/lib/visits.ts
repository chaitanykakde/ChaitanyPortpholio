const SESSION_KEY = "ck-visit-total";
const COUNTED_KEY = "ck-visit-hit";
const ABACUS_NS = "chaitanykakde.netlify.app";
const ABACUS_KEY = "visits";

function parseCount(value: unknown) {
  const n = typeof value === "string" ? Number(value) : value;
  return typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.floor(n)) : null;
}

async function hitLocalApi(alreadyCounted: boolean) {
  const url = alreadyCounted ? "/api/visit?read=1" : "/api/visit";
  const res = await fetch(url);
  if (!res.ok) return null;
  const body = (await res.json()) as { count?: number };
  return parseCount(body.count);
}

async function hitAbacus(alreadyCounted: boolean) {
  const path = alreadyCounted ? "get" : "hit";
  const res = await fetch(
    `https://abacus.jasoncameron.dev/${path}/${ABACUS_NS}/${ABACUS_KEY}`,
  );
  if (!res.ok) return null;
  const body = (await res.json()) as { value?: number };
  return parseCount(body.value);
}

let inflight: Promise<number | null> | null = null;

/** Increment once per browser session, then return the running total. */
export function recordVisit() {
  if (inflight) return inflight;

  inflight = (async () => {
    const cached = parseCount(sessionStorage.getItem(SESSION_KEY));
    const alreadyCounted = sessionStorage.getItem(COUNTED_KEY) === "1";

    let total: number | null = null;
    try {
      total = await hitLocalApi(alreadyCounted);
    } catch {
      total = null;
    }
    if (total == null) {
      try {
        total = await hitAbacus(alreadyCounted);
      } catch {
        total = null;
      }
    }
    if (total == null) return cached;

    sessionStorage.setItem(SESSION_KEY, String(total));
    sessionStorage.setItem(COUNTED_KEY, "1");
    return total;
  })();

  return inflight;
}
