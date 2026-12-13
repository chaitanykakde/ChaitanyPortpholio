import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  blogPosts,
  getPost,
  postsByDate,
  type BlogPost,
} from "@/lib/blogs";
import "./BlogsPage.css";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function isoDate(year: number, month: number, day: number) {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

function formatDayMonthYear(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function todayIso() {
  const now = new Date();
  return isoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function monthLabel(year: number, month: number) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month, 1));
}

function monthCells(year: number, month: number) {
  const pad = (new Date(year, month, 1).getDay() + 6) % 7;
  const last = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = Array.from({ length: pad }, () => null);
  for (let day = 1; day <= last; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function Calendar({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (date: string) => void;
}) {
  const seed = selected.split("-").map(Number);
  const [cursor, setCursor] = useState(() => ({
    year: seed[0] || new Date().getFullYear(),
    month: (seed[1] || 1) - 1,
  }));

  const cells = useMemo(
    () => monthCells(cursor.year, cursor.month),
    [cursor.year, cursor.month],
  );
  const today = todayIso();

  const shift = (delta: number) => {
    setCursor((current) => {
      const date = new Date(current.year, current.month + delta, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
  };

  return (
    <section className="blog-cal" aria-label="Publishing calendar">
      <div className="blog-cal__bar">
        <button type="button" className="blog-cal__nav" onClick={() => shift(-1)} aria-label="Previous month">
          <ChevronLeft size={16} strokeWidth={2.2} />
        </button>
        <h2 className="blog-cal__month">{monthLabel(cursor.year, cursor.month)}</h2>
        <button type="button" className="blog-cal__nav" onClick={() => shift(1)} aria-label="Next month">
          <ChevronRight size={16} strokeWidth={2.2} />
        </button>
      </div>
      <div className="blog-cal__week" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="blog-cal__grid" role="grid" aria-label={monthLabel(cursor.year, cursor.month)}>
        {cells.map((day, index) => {
          if (!day) {
            return <span key={`empty-${index}`} className="blog-cal__cell blog-cal__cell--empty" />;
          }
          const date = isoDate(cursor.year, cursor.month, day);
          const post = postsByDate.get(date);
          const className = [
            "blog-cal__cell",
            post ? "blog-cal__cell--logged" : "",
            date === selected ? "blog-cal__cell--on" : "",
            date === today ? "blog-cal__cell--today" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              key={date}
              type="button"
              className={className}
              onClick={() => onSelect(date)}
              aria-pressed={date === selected}
              aria-label={
                post
                  ? `${formatDayMonthYear(date)}, note written`
                  : `${formatDayMonthYear(date)}, nothing written`
              }
            >
              <span>{day}</span>
              {post ? <i /> : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Article({
  post,
  missingToday,
}: {
  post: BlogPost | null;
  missingToday: boolean;
}) {
  return (
    <article className="blog-read">
      {missingToday ? (
        <p className="mono blog-read__empty">Haven’t written anything today.</p>
      ) : null}

      {!post ? (
        <p className="blog-read__hint">New notes will show up here.</p>
      ) : (
        <div className="blog-card">
          <header className="blog-card__head">
            {missingToday ? (
              <p className="mono blog-card__kicker">Latest note</p>
            ) : null}
            <p className="blog-card__date">{post.displayDate}</p>
          </header>
          <div className="blog-card__scroll" data-lenis-prevent>
            <p className="blog-card__text">{post.body}</p>
          </div>
        </div>
      )}
    </article>
  );
}

export function BlogsPage() {
  const [params, setParams] = useSearchParams();
  const requested = params.get("d");
  const latest = getPost(null);
  const selected =
    requested && /^\d{4}-\d{2}-\d{2}$/.test(requested)
      ? requested
      : todayIso();
  const exact = postsByDate.get(selected) ?? null;
  const post = exact ?? latest ?? null;
  const missingToday = !exact;

  const select = (date: string) => {
    setParams({ d: date }, { replace: true });
  };

  return (
    <section className="blog" aria-labelledby="blogs-title">
      <div className="blog__wrap">
        <header className="blog__head">
          <div>
            <p className="mono blog__eyebrow">
              <span className="blog__marker" aria-hidden="true" />
              06 // DAILY ENGINEERING LOGBOOK
            </p>
            <h1 id="blogs-title" className="blog__title">
              Daily blogs &amp; calendar
            </h1>
            <p className="blog__lede">
              Day-wise notes on Android, cloud, and shipping products.
            </p>
          </div>
          {blogPosts.length > 0 ? (
            <p className="mono blog__count">
              [ {String(blogPosts.length).padStart(2, "0")} NOTES ]
            </p>
          ) : null}
        </header>

        <div className="blog__stage">
          <div className="blog__rail">
            <Calendar
              key={selected.slice(0, 7)}
              selected={selected}
              onSelect={select}
            />
            {blogPosts.length > 0 ? (
              <ol className="blog-index">
                {[...blogPosts].reverse().map((entry) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      className={
                        entry.date === post?.date
                          ? "blog-index__row blog-index__row--on"
                          : "blog-index__row"
                      }
                      onClick={() => select(entry.date)}
                    >
                      <span className="mono">{entry.dayLabel}</span>
                      <span className="blog-index__copy">
                        <strong>{entry.displayDate}</strong>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
          <Article post={post} missingToday={missingToday} />
        </div>

        <p className="mono blog__foot">
          <Link to="/">← Home</Link>
        </p>
      </div>
    </section>
  );
}
