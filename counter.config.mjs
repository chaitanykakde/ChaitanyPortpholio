export const COUNTER_API_TOKEN =
  "ut_25nbkGd158RuF6GEhadDZ1TsFd3eQRim6YXqsT6G";
export const COUNTER_WORKSPACE = "chaitany-kakdes-team-6528";
export const COUNTER_NAME = "first-counter-6528";

export async function fetchVisitCount(readOnly, token = COUNTER_API_TOKEN) {
  const access = token?.trim();
  if (!access) return null;

  const headers = { Authorization: `Bearer ${access}` };
  const base = `https://api.counterapi.dev/v2/${encodeURIComponent(COUNTER_WORKSPACE)}/${encodeURIComponent(COUNTER_NAME)}`;

  if (!readOnly) {
    const up = await fetch(`${base}/up`, { headers });
    if (!up.ok) return null;
  }

  const get = await fetch(base, { headers });
  if (!get.ok) return null;
  const body = await get.json();
  const n = body?.data?.up_count;
  return typeof n === "number" ? n : null;
}
