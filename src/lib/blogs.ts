export type BlogPost = {
  id: string;
  date: string;
  dayNumber: number;
  displayDate: string;
  dayLabel: string;
  body: string;
};

const ISO_FILE = /(\d{4})[-._](\d{2})[-._](\d{2})\.(?:txt|text)$/;
const DAY_FIRST_FILE = /(\d{2})[-._](\d{2})[-._](\d{4})\.(?:txt|text)$/;

const files = import.meta.glob("../content/blogs/*.{txt,text}", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function dateFromPath(path: string) {
  const iso = path.match(ISO_FILE);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dayFirst = path.match(DAY_FIRST_FILE);
  if (dayFirst) return `${dayFirst[3]}-${dayFirst[2]}-${dayFirst[1]}`;
  return null;
}

function padDay(n: number) {
  return `DAY ${String(n).padStart(3, "0")}`;
}

function formatDisplayDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function loadPosts(): BlogPost[] {
  const parsed = Object.entries(files)
    .map(([path, raw]) => {
      const date = dateFromPath(path);
      if (!date) return null;
      return {
        id: date,
        date,
        displayDate: formatDisplayDate(date),
        body: raw.replace(/\r\n/g, "\n").trim(),
      };
    })
    .filter((post): post is Omit<BlogPost, "dayNumber" | "dayLabel"> => Boolean(post))
    .sort((a, b) => a.date.localeCompare(b.date));

  return parsed.map((post, index) => ({
    ...post,
    dayNumber: index + 1,
    dayLabel: padDay(index + 1),
  }));
}

export const blogPosts = loadPosts();

export const postsByDate = new Map(blogPosts.map((post) => [post.date, post]));

export const latestPost = blogPosts[blogPosts.length - 1] ?? null;

export function getPost(date: string | null | undefined) {
  if (!date) return latestPost;
  return postsByDate.get(date) ?? latestPost;
}
