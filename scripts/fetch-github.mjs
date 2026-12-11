// Fetches a snapshot of public GitHub data for the portfolio's GitHub section.
// The site loads live data in the browser; this snapshot is the fallback used
// when the GitHub API is unreachable or rate-limited (60 requests/hour/IP).
//
//   npm run github:snapshot            (optionally set GITHUB_TOKEN for higher limits)
//
// Writes src/data/github-snapshot.json. Only public data is requested.
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USER = "gandhivr";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(root, "src/data/github-snapshot.json");

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "portfolio-snapshot",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function get(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) {
    const remaining = res.headers.get("x-ratelimit-remaining");
    throw new Error(`GitHub API ${path} → ${res.status}${remaining === "0" ? " (rate limit reached)" : ""}`);
  }
  return res.json();
}

function simplifyEvent(e) {
  const base = { type: e.type, repo: e.repo?.name?.split("/")[1] ?? "", created_at: e.created_at };
  if (e.type === "PushEvent") {
    const commits = e.payload?.size ?? e.payload?.commits?.length ?? null;
    return { ...base, commits, ref: e.payload?.ref?.replace("refs/heads/", "") ?? null };
  }
  if (e.type === "CreateEvent") return { ...base, ref: e.payload?.ref ?? null, refType: e.payload?.ref_type ?? null };
  if (e.type === "PullRequestEvent") return { ...base, action: e.payload?.action ?? null };
  if (e.type === "ReleaseEvent") return { ...base, ref: e.payload?.release?.tag_name ?? null };
  return null;
}

const [user, repos, events] = await Promise.all([
  get(`/users/${USER}`),
  get(`/users/${USER}/repos?per_page=100&sort=pushed`),
  get(`/users/${USER}/events/public?per_page=50`).catch(() => []),
]);

const snapshot = {
  fetchedAt: new Date().toISOString(),
  user: {
    login: user.login,
    html_url: user.html_url,
    public_repos: user.public_repos,
    followers: user.followers,
    created_at: user.created_at,
  },
  repos: repos.map((r) => ({
    name: r.name,
    html_url: r.html_url,
    description: r.description,
    language: r.language,
    stargazers_count: r.stargazers_count,
    forks_count: r.forks_count,
    pushed_at: r.pushed_at,
    size: r.size,
    fork: r.fork,
    homepage: r.homepage || null,
  })),
  events: events.map(simplifyEvent).filter(Boolean).slice(0, 12),
};

await mkdir(dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
console.log(`GitHub snapshot written: ${snapshot.repos.length} repos, ${snapshot.events.length} events → ${out}`);
