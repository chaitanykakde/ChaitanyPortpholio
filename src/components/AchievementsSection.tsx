import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { Star } from "lucide-react";
import { BrandIcon } from "@/components/BrandIcons";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  achievementCategories,
  achievementStats,
  achievements,
  codeforces,
  codeforcesTelemetryFallback,
  leetcode,
  leetcodeCatalog,
  leetcodeGraphqlQuery,
  leetcodeTelemetryFallback,
  type Achievement,
  type AchievementFilterId,
  type CodeforcesTelemetry,
  type LeetCodeTelemetry,
} from "@/data/achievements";
import leetcodeCalendarRaw from "@/data/leetcodeCalendar.json";
import { onIdle } from "@/lib/schedule";
import {
  buildHeatmapWeeks,
  calendarFromCounts,
  heatmapLevel,
  maxStreakFromCalendar,
  parseSubmissionCalendar,
  type HeatmapWeek,
} from "@/lib/leetcodeHeatmap";
import "./AchievementsSection.css";

gsap.registerPlugin(ScrollTrigger);

const LEETCODE_GRAPHQL = "https://leetcode.com/graphql";

function filterAchievement(
  item: Achievement,
  filter: AchievementFilterId,
): boolean {
  if (filter === "all") return true;
  if (filter === "hackathons") return item.category === "HACKATHON";
  if (filter === "awards") return item.category === "AWARDS";
  return item.category === "IDEATHON";
}

type LightboxProps = {
  items: Achievement[];
  index: number;
  onClose: () => void;
  onNavigate: (next: number) => void;
};

function AchievementLightbox({
  items,
  index,
  onClose,
  onNavigate,
}: LightboxProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const item = items[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate((index + 1) % items.length);
      if (e.key === "ArrowLeft") {
        onNavigate((index - 1 + items.length) % items.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, items.length, onClose, onNavigate]);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    gsap.fromTo(
      shell,
      { autoAlpha: 0, scale: 0.96, y: 16 },
      { autoAlpha: 1, scale: 1, y: 0, duration: 0.45, ease: "power3.out" },
    );
  }, [index]);

  if (!item) return null;

  return (
    <div
      className="ach-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} photo`}
      onClick={onClose}
    >
      <div
        className="ach-lightbox__shell"
        ref={shellRef}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="ach-lightbox__close mono"
          onClick={onClose}
        >
          ESC / CLOSE
        </button>
        <figure className="ach-lightbox__frame">
          <img src={item.image} alt={item.title} />
          <figcaption>
            <p className="ach-lightbox__title">{item.title}</p>
            <p className="mono ach-lightbox__meta">
              {item.rankOrBadge} · {item.organization}
            </p>
          </figcaption>
        </figure>
        <div className="ach-lightbox__nav">
          <button
            type="button"
            className="mono"
            onClick={() => onNavigate((index - 1 + items.length) % items.length)}
          >
            ← PREV
          </button>
          <span className="mono">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            className="mono"
            onClick={() => onNavigate((index + 1) % items.length)}
          >
            NEXT →
          </button>
        </div>
      </div>
    </div>
  );
}

type AchievementCardProps = {
  item: Achievement;
  onInspect: () => void;
};

function AchievementCard({ item, onInspect }: AchievementCardProps) {
  const cardRef = useRef<HTMLElement>(null);

  const onMove = () => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    gsap.to(el, {
      y: -6,
      duration: 0.28,
      ease: "power2.out",
    });
  };

  const onLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    gsap.to(el, {
      y: 0,
      duration: 0.45,
      ease: "power3.out",
    });
  };

  return (
    <article
      className="ach-card"
      ref={cardRef}
      data-ach-card
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <button
        type="button"
        className="ach-card__stage"
        onClick={onInspect}
        aria-label={`Inspect photo for ${item.title}`}
      >
        <img src={item.image} alt="" loading="lazy" decoding="async" />
        <span className="ach-card__veil" aria-hidden="true" />
        <span className="mono ach-card__index">{item.index}</span>
        <span className="mono ach-card__category">{item.category}</span>
        <span className="mono ach-card__badge">
          <Star size={11} aria-hidden />
          {item.rankOrBadge}
        </span>
      </button>

      <div className="ach-card__body">
        <p className="mono ach-card__meta">
          {item.year} · {item.organization}
        </p>
        <h3 className="ach-card__title">{item.title}</h3>
        <p className="ach-card__summary">{item.summary}</p>

        <ul className="ach-card__tech" aria-label={`${item.title} technologies`}>
          {item.tech.slice(0, 4).map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>

        <button type="button" className="ach-card__inspect" onClick={onInspect}>
          Inspect photo
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </article>
  );
}

const HEAT_COLORS = ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"];
const HEAT_CELL = 11;
const HEAT_GAP = 3;

function ActivityHeatmap({ weeks }: { weeks: HeatmapWeek[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cell, setCell] = useState(HEAT_CELL);
  const [tip, setTip] = useState<{ x: number; y: number; label: string } | null>(
    null,
  );
  const showLabels = cell >= 7;

  const months = weeks.map((week, wi) => {
    const first = week.days[0]?.date;
    if (!first || first.getDate() > 7) return "";
    const label = first.toLocaleDateString("en-US", { month: "short" });
    const prev = weeks[wi - 1]?.days[0]?.date;
    if (prev && prev.getMonth() === first.getMonth()) return "";
    return label;
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const fit = () => {
      const labelCol = wrap.clientWidth < 540 ? 0 : 22;
      const usable = Math.max(140, wrap.clientWidth - labelCol);
      const n = Math.max(weeks.length, 1);
      const next = Math.max(
        2,
        Math.min(HEAT_CELL, Math.floor((usable - (n - 1) * HEAT_GAP) / n)),
      );
      setCell(next);
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [weeks.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const step = cell + HEAT_GAP;
    const width = weeks.length * step - HEAT_GAP;
    const height = 7 * step - HEAT_GAP;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    weeks.forEach((week, wi) => {
      week.days.forEach((day, di) => {
        ctx.fillStyle = HEAT_COLORS[heatmapLevel(day.count)];
        ctx.fillRect(wi * step, di * step, cell, cell);
      });
    });
  }, [weeks, cell]);

  const onMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const step = cell + HEAT_GAP;
    const wi = Math.floor((e.clientX - rect.left) / step);
    const di = Math.floor((e.clientY - rect.top) / step);
    const day = weeks[wi]?.days[di];
    if (!day) {
      setTip(null);
      return;
    }
    setTip({
      x: e.clientX,
      y: e.clientY,
      label: `${day.count} submission${day.count === 1 ? "" : "s"} on ${day.date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
    });
  };

  return (
    <div
      ref={wrapRef}
      className="lc-cal"
      style={
        {
          "--heat-cell": `${cell}px`,
          "--heat-gap": `${HEAT_GAP}px`,
          "--heat-weeks": weeks.length,
        } as CSSProperties
      }
      onMouseLeave={() => setTip(null)}
    >
      {showLabels && (
        <div className="lc-cal__months">
          <span className="lc-cal__spacer" />
          {months.map((label, i) => (
            <span key={`m-${i}`}>{label}</span>
          ))}
        </div>
      )}
      <div className={`lc-cal__body${showLabels ? "" : " lc-cal__body--bare"}`}>
        {showLabels && (
          <div className="lc-cal__dows" aria-hidden="true">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="lc-cal__canvas"
          onMouseMove={onMove}
        />
      </div>
      <div className="lc-cal__legend">
        <span>Less</span>
        <i className="lc-cal__cell lc-cal__cell--0" />
        <i className="lc-cal__cell lc-cal__cell--1" />
        <i className="lc-cal__cell lc-cal__cell--2" />
        <i className="lc-cal__cell lc-cal__cell--3" />
        <i className="lc-cal__cell lc-cal__cell--4" />
        <span>More</span>
      </div>
      {tip && (
        <p className="lc-cal__tip" style={{ left: tip.x, top: tip.y }}>
          {tip.label}
        </p>
      )}
    </div>
  );
}

function SolvedRing({
  total,
  easy,
  medium,
  hard,
}: {
  total: number;
  easy: number;
  medium: number;
  hard: number;
}) {
  const r = 58;
  const c = 2 * Math.PI * r;
  const parts = [easy, medium, hard];
  const sum = Math.max(parts.reduce((a, b) => a + b, 0), 1);
  let offset = 0;

  return (
    <div className="lc-ring">
      <svg viewBox="0 0 140 140" className="lc-ring__svg" aria-hidden="true">
        <circle cx="70" cy="70" r={r} className="lc-ring__track" />
        {parts.map((value, i) => {
          const len = (value / sum) * c * 0.82;
          const dash = `${len} ${c - len}`;
          const rot = -90 + (offset / c) * 360;
          offset += len + 4;
          return (
            <circle
              key={i}
              cx="70"
              cy="70"
              r={r}
              className={`lc-ring__arc lc-ring__arc--${["easy", "medium", "hard"][i]}`}
              strokeDasharray={dash}
              transform={`rotate(${rot} 70 70)`}
            />
          );
        })}
      </svg>
      <div className="lc-ring__center">
        <strong>{total}</strong>
        <span>Solved</span>
      </div>
    </div>
  );
}

async function fetchLeetCodeLive(
  signal: AbortSignal,
): Promise<Partial<LeetCodeTelemetry> & { calendarJson?: string } | null> {
  const response = await fetch(LEETCODE_GRAPHQL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: leetcodeGraphqlQuery,
      variables: { username: leetcode.username },
    }),
    signal,
  });
  if (!response.ok) return null;

  const payload = (await response.json()) as {
    data?: {
      matchedUser?: {
        submitStats?: {
          acSubmissionNum?: { difficulty: string; count: number }[];
        };
        profile?: { ranking?: number };
        userCalendar?: {
          streak?: number;
          totalActiveDays?: number;
          submissionCalendar?: string;
        };
      };
      userContestRanking?: { rating?: number; topPercentage?: number };
    };
  };

  const user = payload.data?.matchedUser;
  if (!user) return null;

  const rows = user.submitStats?.acSubmissionNum ?? [];
  const counts = Object.fromEntries(
    rows
      .filter((row) => row.difficulty !== "All")
      .map((row) => [row.difficulty.toLowerCase(), row.count]),
  );
  const allSolved = rows.find((row) => row.difficulty === "All")?.count;

  const calendarJson = user.userCalendar?.submissionCalendar;
  const liveStreak = user.userCalendar?.streak;

  return {
    totalSolved:
      allSolved ??
      (counts.easy ?? 0) + (counts.medium ?? 0) + (counts.hard ?? 0),
    easy: counts.easy,
    medium: counts.medium,
    hard: counts.hard,
    maxStreak: liveStreak,
    globalRanking: user.profile?.ranking,
    contestRating: payload.data?.userContestRanking?.rating,
    topPercentage: payload.data?.userContestRanking?.topPercentage,
    calendarJson,
  };
}

async function fetchCodeforcesLive(
  signal: AbortSignal,
): Promise<Partial<CodeforcesTelemetry> | null> {
  const [infoRes, ratingRes, statusRes] = await Promise.all([
    fetch(
      `https://codeforces.com/api/user.info?handles=${encodeURIComponent(codeforces.handle)}`,
      { signal },
    ),
    fetch(
      `https://codeforces.com/api/user.rating?handle=${encodeURIComponent(codeforces.handle)}`,
      { signal },
    ),
    fetch(
      `https://codeforces.com/api/user.status?handle=${encodeURIComponent(codeforces.handle)}&from=1&count=5000`,
      { signal },
    ),
  ]);

  if (!infoRes.ok) return null;

  const info = (await infoRes.json()) as {
    status?: string;
    result?: {
      rating?: number;
      maxRating?: number;
      rank?: string;
      maxRank?: string;
      firstName?: string;
      lastName?: string;
      city?: string;
      country?: string;
      organization?: string;
      titlePhoto?: string;
      avatar?: string;
      contribution?: number;
      friendOfCount?: number;
    }[];
  };

  if (info.status !== "OK" || !info.result?.[0]) return null;

  const user = info.result[0];
  let contests: number | undefined;
  if (ratingRes.ok) {
    const rating = (await ratingRes.json()) as { result?: unknown[] };
    contests = rating.result?.length;
  }

  let solved: number | undefined;
  let maxStreak: number | undefined;
  if (statusRes.ok) {
    const status = (await statusRes.json()) as {
      result?: {
        verdict?: string;
        creationTimeSeconds?: number;
        problem?: { contestId?: number; index?: string };
      }[];
    };
    const rows = status.result ?? [];
    const accepted = new Set(
      rows
        .filter((row) => row.verdict === "OK")
        .map((row) => `${row.problem?.contestId}-${row.problem?.index}`),
    );
    solved = accepted.size;

    const dayKeys = Array.from(
      new Set(
        rows.map((row) =>
          Math.floor((row.creationTimeSeconds ?? 0) / 86400),
        ),
      ),
    ).sort((a, b) => a - b);
    let best = dayKeys.length ? 1 : 0;
    let cur = 1;
    for (let i = 1; i < dayKeys.length; i++) {
      if (dayKeys[i] - dayKeys[i - 1] === 1) {
        cur += 1;
        best = Math.max(best, cur);
      } else {
        cur = 1;
      }
    }
    maxStreak = best;
  }

  return {
    rating: user.rating,
    maxRating: user.maxRating,
    rank: user.rank,
    maxRank: user.maxRank,
    contests,
    solved,
    maxStreak,
    firstName: user.firstName,
    lastName: user.lastName,
    city: user.city,
    country: user.country,
    organization: user.organization,
    avatar: user.titlePhoto || user.avatar,
    contribution: user.contribution,
    friendOfCount: user.friendOfCount,
  };
}

export function AchievementsSection() {
  const rootRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const easyRef = useRef<HTMLDivElement>(null);
  const mediumRef = useRef<HTMLDivElement>(null);
  const hardRef = useRef<HTMLDivElement>(null);

  const [filter, setFilter] = useState<AchievementFilterId>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [telemetry, setTelemetry] = useState<LeetCodeTelemetry>(
    leetcodeTelemetryFallback,
  );
  const [cfTelemetry, setCfTelemetry] = useState<CodeforcesTelemetry>(
    codeforcesTelemetryFallback,
  );

  const filtered = useMemo(
    () => achievements.filter((item) => filterAchievement(item, filter)),
    [filter],
  );

  const [calendarMap, setCalendarMap] = useState<Record<number, number>>(
    () => calendarFromCounts(leetcodeCalendarRaw as Record<string, number>),
  );

  const heatmapWeeks = useMemo(
    () => buildHeatmapWeeks(calendarMap),
    [calendarMap],
  );

  const heatmapActiveDays = Object.keys(calendarMap).length;
  const [heatReady, setHeatReady] = useState(false);

  useEffect(() => onIdle(() => setHeatReady(true), 500), []);

  useEffect(() => {
    const controller = new AbortController();
    let timeout = 0;

    const stopIdle = onIdle(() => {
      timeout = window.setTimeout(() => controller.abort(), 3000);

      fetchLeetCodeLive(controller.signal)
      .then((live) => {
        if (!live) return;

        setTelemetry((prev) => ({
          totalSolved: live.totalSolved ?? prev.totalSolved,
          easy: live.easy ?? prev.easy,
          medium: live.medium ?? prev.medium,
          hard: live.hard ?? prev.hard,
          maxStreak: Math.max(
            live.maxStreak ?? 0,
            prev.maxStreak,
          ),
          contestRating: live.contestRating ?? prev.contestRating,
          topPercentage: live.topPercentage ?? prev.topPercentage,
          globalRanking: live.globalRanking ?? prev.globalRanking,
        }));

        if (live.calendarJson) {
          const map = parseSubmissionCalendar(live.calendarJson);
          setCalendarMap(map);
          const streak = maxStreakFromCalendar(map);
          if (streak > 0) {
            setTelemetry((prev) => ({
              ...prev,
              maxStreak: Math.max(prev.maxStreak, streak),
            }));
          }
        }
      })
      .catch(() => {
        /* fallback already rendered */
      });

    fetchCodeforcesLive(controller.signal)
      .then((live) => {
        if (!live) return;
        setCfTelemetry((prev) => ({
          rating: live.rating ?? prev.rating,
          maxRating: live.maxRating ?? prev.maxRating,
          rank: live.rank ?? prev.rank,
          maxRank: live.maxRank ?? prev.maxRank,
          contests: live.contests ?? prev.contests,
          solved: live.solved ?? prev.solved,
          maxStreak: live.maxStreak ?? prev.maxStreak,
          firstName: live.firstName ?? prev.firstName,
          lastName: live.lastName ?? prev.lastName,
          city: live.city ?? prev.city,
          country: live.country ?? prev.country,
          organization: live.organization ?? prev.organization,
          avatar: live.avatar ?? prev.avatar,
          contribution: live.contribution ?? prev.contribution,
          friendOfCount: live.friendOfCount ?? prev.friendOfCount,
        }));
      })
      .catch(() => {
        /* fallback already rendered */
      })
      .finally(() => window.clearTimeout(timeout));
    }, 800);

    return () => {
      stopIdle();
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, []);

  const animateFilter = useCallback(
    (next: AchievementFilterId) => {
      const grid = gridRef.current;
      if (!grid || filter === next) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const cards = grid.querySelectorAll<HTMLElement>("[data-ach-card]");

      if (reduce || cards.length === 0) {
        setFilter(next);
        return;
      }

      gsap.to(cards, {
        y: 16,
        opacity: 0,
        duration: 0.22,
        stagger: 0.03,
        ease: "power2.in",
        onComplete: () => {
          setFilter(next);
          requestAnimationFrame(() => {
            const nextCards =
              grid.querySelectorAll<HTMLElement>("[data-ach-card]");
            gsap.fromTo(
              nextCards,
              { y: 20, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.48,
                stagger: 0.06,
                ease: "power3.out",
              },
            );
          });
        },
      });
    },
    [filter],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      const cards = root.querySelectorAll<HTMLElement>("[data-ach-card]");
      gsap.set(cards, { y: 28, opacity: 0 });
      gsap.to(cards, {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: {
          trigger: root.querySelector(".ach__gallery"),
          start: "top 78%",
          once: true,
        },
      });

      const totalEl = totalRef.current;
      if (totalEl) {
        const target = { value: 0 };
        gsap.to(target, {
          value: telemetry.totalSolved,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: {
            trigger: root.querySelector(".ach__telemetry"),
            start: "top 82%",
            once: true,
          },
          onUpdate: () => {
            totalEl.textContent = Math.round(target.value).toString();
          },
        });
      }

      const bars = [
        { el: easyRef.current, value: telemetry.easy, track: leetcodeCatalog.easy },
        {
          el: mediumRef.current,
          value: telemetry.medium,
          track: leetcodeCatalog.medium,
        },
        { el: hardRef.current, value: telemetry.hard, track: leetcodeCatalog.hard },
      ];

      bars.forEach(({ el, value, track }) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { width: "0%" },
          {
            width: `${(value / track) * 100}%`,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: root.querySelector(".lc-board"),
              start: "top 80%",
              once: true,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [telemetry.easy, telemetry.hard, telemetry.medium, telemetry.totalSolved]);

  const openLightbox = (id: string) => {
    const idx = achievements.findIndex((item) => item.id === id);
    if (idx >= 0) setLightboxIndex(idx);
  };

  useEffect(() => {
    document.body.style.overflow =
      lightboxIndex === null ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxIndex]);

  return (
    <section
      className="ach"
      ref={rootRef}
      aria-labelledby="achievements-title"
    >
      <div className="ach__wrap">
        <header className="ach__head">
          <div className="ach__head-copy">
            <p className="mono ach__eyebrow">
              <span className="ach__marker" aria-hidden />
              02 // ACHIEVEMENTS & COMPETITIONS
            </p>
            <h2 id="achievements-title" className="ach__title">
              Recognition &amp; competitions
            </h2>
            <p className="ach__intro">
              National hackathons, idea competitions, and engineering challenges
              — certificates, winning moments, and event photos.
            </p>
          </div>

          <ul className="ach__stats" aria-label="Achievement summary">
            {achievementStats.map((stat, i) => (
              <li key={stat.label} className="ach__stat">
                <p className="mono ach__stat-kicker">
                  {String(i + 1).padStart(2, "0")} / {stat.kicker}
                </p>
                <p className="ach__stat-value">
                  {stat.value}
                  {stat.unit && (
                    <span className="ach__stat-unit">{stat.unit}</span>
                  )}
                </p>
                <p className="ach__stat-label">{stat.label}</p>
                <p className="ach__stat-hint">{stat.hint}</p>
              </li>
            ))}
          </ul>
        </header>

        <div className="ach__gallery">
          <div className="ach__gallery-bar">
            <p className="mono ach__gallery-label">FEATURED GALLERY</p>
            <div
              className="ach__filters"
              role="tablist"
              aria-label="Achievement categories"
            >
              {achievementCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === cat.id}
                  className={
                    filter === cat.id
                      ? "mono ach__filter ach__filter--active"
                      : "mono ach__filter"
                  }
                  onClick={() => animateFilter(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <ul className="ach__grid" ref={gridRef}>
            {filtered.map((item) => (
              <li key={item.id} className="ach__grid-item">
                <AchievementCard
                  item={item}
                  onInspect={() => openLightbox(item.id)}
                />
              </li>
            ))}
          </ul>
        </div>

        <div className="lc-board ach__telemetry" id="leetcode-telemetry">
          <header className="lc-board__head">
            <div className="lc-board__brand">
              <span className="lc-board__logo">
                <BrandIcon id="leetcode" size={22} />
              </span>
              <div>
                <p className="lc-board__name">LeetCode</p>
                <p className="lc-board__user">@{leetcode.username}</p>
              </div>
            </div>
            <a
              className="lc-board__profile"
              href={leetcode.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              View profile
            </a>
          </header>

          <div className="lc-board__top">
            <article className="lc-solved">
              <p className="lc-solved__label">Solved</p>
              <div className="lc-solved__row">
                <SolvedRing
                  total={telemetry.totalSolved}
                  easy={telemetry.easy}
                  medium={telemetry.medium}
                  hard={telemetry.hard}
                />
                <ul className="lc-diff">
                  <li className="lc-diff__row lc-diff__row--easy">
                    <span>Easy</span>
                    <strong>
                      {telemetry.easy}
                      <em>/{leetcodeCatalog.easy}</em>
                    </strong>
                    <span className="lc-diff__bar">
                      <i
                        ref={easyRef}
                        style={{
                          width: `${(telemetry.easy / leetcodeCatalog.easy) * 100}%`,
                        }}
                      />
                    </span>
                  </li>
                  <li className="lc-diff__row lc-diff__row--medium">
                    <span>Medium</span>
                    <strong>
                      {telemetry.medium}
                      <em>/{leetcodeCatalog.medium}</em>
                    </strong>
                    <span className="lc-diff__bar">
                      <i
                        ref={mediumRef}
                        style={{
                          width: `${(telemetry.medium / leetcodeCatalog.medium) * 100}%`,
                        }}
                      />
                    </span>
                  </li>
                  <li className="lc-diff__row lc-diff__row--hard">
                    <span>Hard</span>
                    <strong>
                      {telemetry.hard}
                      <em>/{leetcodeCatalog.hard}</em>
                    </strong>
                    <span className="lc-diff__bar">
                      <i
                        ref={hardRef}
                        style={{
                          width: `${(telemetry.hard / leetcodeCatalog.hard) * 100}%`,
                        }}
                      />
                    </span>
                  </li>
                </ul>
              </div>
            </article>

            <article className="lc-contest">
              <p className="lc-contest__label">Contest</p>
              <p className="lc-contest__rating">
                {Math.round(telemetry.contestRating)}
              </p>
              <p className="lc-contest__meta">
                Top {telemetry.topPercentage.toFixed(2)}%
              </p>
              <p className="lc-contest__rank">
                Global ranking #{telemetry.globalRanking.toLocaleString()}
              </p>
              <div className="lc-contest__pills">
                <span>
                  <b>{telemetry.maxStreak}</b> Max streak
                </span>
                <span>
                  <b ref={totalRef}>{telemetry.totalSolved}</b> Solved
                </span>
              </div>
            </article>
          </div>

          <article className="lc-activity">
            <div className="lc-activity__head">
              <p>
                {heatmapActiveDays} active days · {telemetry.maxStreak} day max
                streak
              </p>
              <p>Green = real submissions (darker = more that day)</p>
            </div>
            {heatReady ? (
              <ActivityHeatmap weeks={heatmapWeeks} />
            ) : (
              <div className="lc-cal lc-cal--ph" aria-hidden />
            )}
          </article>
        </div>

        <div className="cf-board ach__telemetry" id="codeforces-telemetry">
          <header className="cf-board__head">
            <div className="cf-board__brand">
              <span className="cf-board__logo">
                <BrandIcon id="codeforces" size={28} />
              </span>
              <div>
                <p className="cf-board__name">Codeforces</p>
                <p className="cf-board__site">codeforces.com</p>
              </div>
            </div>
            <a
              className="cf-board__profile"
              href={codeforces.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open profile
            </a>
          </header>

          <div className="cf-profile">
            <img
              className="cf-profile__avatar"
              src={cfTelemetry.avatar}
              alt=""
              loading="lazy"
              decoding="async"
              width={88}
              height={88}
            />
            <div className="cf-profile__main">
              <p className="cf-profile__fullname">
                {cfTelemetry.firstName} {cfTelemetry.lastName}
              </p>
              <p
                className={`cf-profile__handle cf-rank cf-rank--${cfTelemetry.rank.replace(/\s+/g, "-")}`}
              >
                {codeforces.handle}
              </p>
              <p className="cf-profile__from">
                From {cfTelemetry.city}, {cfTelemetry.country}
              </p>
              <p className="cf-profile__org">{cfTelemetry.organization}</p>
            </div>
            <dl className="cf-profile__meta">
              <div>
                <dt>Contest rating:</dt>
                <dd className={`cf-rank cf-rank--${cfTelemetry.rank.replace(/\s+/g, "-")}`}>
                  {cfTelemetry.rating}
                </dd>
              </div>
              <div>
                <dt>Max rating:</dt>
                <dd>
                  {cfTelemetry.maxRating} ({cfTelemetry.maxRank})
                </dd>
              </div>
              <div>
                <dt>Contribution:</dt>
                <dd>{cfTelemetry.contribution}</dd>
              </div>
              <div>
                <dt>Friend of:</dt>
                <dd>{cfTelemetry.friendOfCount} users</dd>
              </div>
              <div>
                <dt>Problems solved:</dt>
                <dd>{cfTelemetry.solved}</dd>
              </div>
              <div>
                <dt>Rated contests:</dt>
                <dd>{cfTelemetry.contests}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {lightboxIndex !== null && (
        <AchievementLightbox
          items={achievements}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </section>
  );
}