/** Build a 53×7 heatmap grid (weeks × weekdays) from LeetCode submission calendar JSON. */
export type HeatmapWeek = { days: { date: Date; count: number }[] };

export function parseSubmissionCalendar(json: string): Record<number, number> {
  try {
    const raw = JSON.parse(json) as Record<string, number>;
    const map: Record<number, number> = {};
    for (const [key, count] of Object.entries(raw)) {
      map[Number(key)] = count;
    }
    return map;
  } catch {
    return {};
  }
}

export function maxStreakFromCalendar(map: Record<number, number>): number {
  const days = Object.keys(map)
    .map(Number)
    .sort((a, b) => a - b);
  if (days.length === 0) return 0;

  let best = 1;
  let cur = 1;
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1] * 1000);
    const next = new Date(days[i] * 1000);
    const diff =
      (Date.UTC(next.getUTCFullYear(), next.getUTCMonth(), next.getUTCDate()) -
        Date.UTC(prev.getUTCFullYear(), prev.getUTCMonth(), prev.getUTCDate())) /
      86_400_000;
    if (diff === 1) {
      cur += 1;
      best = Math.max(best, cur);
    } else {
      cur = 1;
    }
  }
  return best;
}

export function buildHeatmapWeeks(
  map: Record<number, number>,
  weeks = 53,
): HeatmapWeek[] {
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const start =
    todayUtc - ((weeks - 1) * 7 + new Date(todayUtc).getUTCDay()) * 86_400_000;

  const out: HeatmapWeek[] = [];

  for (let w = 0; w < weeks; w++) {
    const days: HeatmapWeek["days"] = [];
    for (let d = 0; d < 7; d++) {
      const utc = start + (w * 7 + d) * 86_400_000;
      const key = Math.floor(utc / 1000);
      days.push({ date: new Date(utc), count: map[key] ?? 0 });
    }
    out.push({ days });
  }

  return out;
}

export function calendarFromCounts(
  raw: Record<string, number>,
): Record<number, number> {
  const map: Record<number, number> = {};
  for (const [key, count] of Object.entries(raw)) {
    map[Number(key)] = count;
  }
  return map;
}

export function heatmapLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 3) return 1;
  if (count <= 8) return 2;
  if (count <= 15) return 3;
  return 4;
}