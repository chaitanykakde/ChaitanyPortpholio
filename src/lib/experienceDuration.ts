import { portfolioAsOf } from "@/data/profile";

const MONTH_INDEX: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

type MonthYear = { year: number; month: number };

function parseMonthYear(part: string): MonthYear | null {
  const match = part.trim().match(/^([A-Za-z]{3})\s+(\d{4})$/);
  if (!match) return null;
  const month = MONTH_INDEX[match[1]];
  if (month === undefined) return null;
  return { year: Number(match[2]), month };
}

function parseAsOf(): MonthYear {
  const [y, m] = portfolioAsOf.split("-").map(Number);
  return { year: y, month: m - 1 };
}

/**
 * Inclusive calendar-month count (LinkedIn-style) from period labels.
 * Present uses `portfolioAsOf`, not the viewer’s system clock.
 */
export function experienceDuration(period: string) {
  const parts = period.split(/\s*[—–-]\s*/);
  if (parts.length < 2) {
    return { text: "", months: 0, active: false };
  }

  const start = parseMonthYear(parts[0]);
  if (!start) {
    return { text: "", months: 0, active: false };
  }

  const active = /present/i.test(parts[1]);
  const end = active ? parseAsOf() : parseMonthYear(parts[1]);
  if (!end) {
    return { text: "", months: 0, active: false };
  }

  const months = Math.max(
    1,
    (end.year - start.year) * 12 + (end.month - start.month) + 1,
  );

  return {
    text: `${months} mo${months === 1 ? "" : "s"}`,
    months,
    active,
  };
}

export function isActiveExperience(period: string) {
  return /present/i.test(period);
}