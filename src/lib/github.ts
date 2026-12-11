import snapshotJson from "../data/github-snapshot.json";

export interface GhUser {
  login: string;
  html_url: string;
  public_repos: number;
  followers: number;
  created_at: string;
}

export interface GhRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  size: number;
  fork: boolean;
  homepage: string | null;
}

export interface GhEvent {
  type: string;
  repo: string;
  created_at: string;
  commits?: number | null;
  ref?: string | null;
  refType?: string | null;
  action?: string | null;
}

export interface GhData {
  user: GhUser;
  repos: GhRepo[];
  events: GhEvent[];
  /** "live" = fetched from the GitHub API now; "snapshot" = build-time copy. */
  source: "live" | "snapshot";
  fetchedAt: string;
}

const snapshot = snapshotJson as Omit<GhData, "source">;
const CACHE_KEY = "gh-portfolio-cache-v1";
const TTL_MS = 60 * 60 * 1000; // 1 hour — keeps us far below the 60 req/hour anonymous limit

export function getSnapshot(): GhData {
  return { ...snapshot, source: "snapshot" };
}

function readCache(): GhData | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GhData;
    if (Date.now() - new Date(parsed.fetchedAt).getTime() > TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(data: GhData) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    /* storage full or disabled — ignore */
  }
}

function simplifyEvent(e: any): GhEvent | null {
  const base = { type: e.type as string, repo: String(e.repo?.name ?? "").split("/")[1] ?? "", created_at: e.created_at as string };
  switch (e.type) {
    case "PushEvent":
      return { ...base, commits: e.payload?.size ?? e.payload?.commits?.length ?? null, ref: e.payload?.ref?.replace("refs/heads/", "") ?? null };
    case "CreateEvent":
      return { ...base, ref: e.payload?.ref ?? null, refType: e.payload?.ref_type ?? null };
    case "PullRequestEvent":
      return { ...base, action: e.payload?.action ?? null };
    case "ReleaseEvent":
      return { ...base, ref: e.payload?.release?.tag_name ?? null };
    default:
      return null;
  }
}

async function getJson(url: string, signal: AbortSignal) {
  const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" }, signal });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  return res.json();
}

/**
 * Live public data from the GitHub REST API, cached for an hour per session.
 * Falls back to the build-time snapshot on any error (offline, rate limit, CORS).
 */
export async function loadGitHub(user: string, signal: AbortSignal): Promise<GhData> {
  const cached = readCache();
  if (cached) return cached;

  try {
    const base = `https://api.github.com/users/${user}`;
    const [u, repos, events] = await Promise.all([
      getJson(base, signal),
      getJson(`${base}/repos?per_page=100&sort=pushed`, signal),
      getJson(`${base}/events/public?per_page=50`, signal).catch(() => []),
    ]);
    const data: GhData = {
      source: "live",
      fetchedAt: new Date().toISOString(),
      user: {
        login: u.login,
        html_url: u.html_url,
        public_repos: u.public_repos,
        followers: u.followers,
        created_at: u.created_at,
      },
      repos: (repos as any[]).map((r) => ({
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
      events: (events as any[]).map(simplifyEvent).filter((e): e is GhEvent => e !== null).slice(0, 12),
    };
    writeCache(data);
    return data;
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    return getSnapshot();
  }
}
