import { useEffect, useMemo, useRef, useState } from "react";
import { profile } from "../content/profile";
import { featuredRepos, isExcludedRepo } from "../content/github";
import { getSnapshot, loadGitHub, type GhData, type GhRepo } from "../lib/github";
import { formatDate, formatMonthYear, timeAgo } from "../lib/format";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Reveal, RevealLi } from "../components/ui/Reveal";
import { Tag } from "../components/ui/Badges";
import { Action } from "../components/ui/Action";
import { Icon } from "../components/ui/Icon";

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#5f93ff",
  JavaScript: "#e9d26a",
  Python: "#a48cff",
  PHP: "#8fa2d9",
};

/** Loads live GitHub data once the section is near the viewport (snapshot shown until then). */
function useGitHubData() {
  const [data, setData] = useState<GhData>(() => getSnapshot());
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const controller = new AbortController();
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        loadGitHub(profile.links.githubUser, controller.signal)
          .then(setData)
          .catch(() => undefined);
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      controller.abort();
    };
  }, []);

  return { data, ref };
}

export function GitHub() {
  const { data, ref } = useGitHubData();
  // "3 days ago" depends on when the page is viewed, but the HTML is pre-rendered at build
  // time: show the date first (same as the HTML), then switch to relative time.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  const when = (iso: string) => (now === null ? `on ${formatDate(iso)}` : timeAgo(iso, now));

  const meaningful = useMemo(
    () => data.repos.filter((r) => !r.fork && r.size > 0 && !isExcludedRepo(r.name)),
    [data.repos],
  );
  const events = useMemo(() => data.events.filter((e) => !isExcludedRepo(e.repo)).slice(0, 5), [data.events]);

  const languages = useMemo(() => {
    const counts = new Map<string, number>();
    meaningful.forEach((r) => r.language && counts.set(r.language, (counts.get(r.language) ?? 0) + 1));
    const total = [...counts.values()].reduce((a, b) => a + b, 0);
    return { total, list: [...counts.entries()].sort((a, b) => b[1] - a[1]) };
  }, [meaningful]);

  const byName = useMemo(() => new Map(data.repos.map((r) => [r.name.toLowerCase(), r])), [data.repos]);
  const rows = featuredRepos
    .map((f) => ({ ...f, live: byName.get(f.repo.toLowerCase()) }))
    .filter((r): r is typeof r & { live: GhRepo } => r.live !== undefined);

  const recent = [...meaningful].sort((a, b) => +new Date(b.pushed_at) - +new Date(a.pushed_at)).slice(0, 5);

  return (
    <section ref={ref} id="github" aria-labelledby="github-title" className="defer-render relative border-t hairline py-24 [--defer-h:2530px] md:py-32 md:[--defer-h:1900px] lg:[--defer-h:1450px]">
      <div className="container-x">
        <SectionHeading
          id="github-title"
          label="GitHub"
          title={
            <>
              Read the code, <span className="text-steel-400">not just the claims.</span>
            </>
          }
          description="Selected repositories, described from the code itself. Languages, dates and stars come straight from the GitHub API."
        />

        {/* Profile strip */}
        <Reveal className="mb-12 grid gap-6 border-y hairline py-6 md:grid-cols-12 md:items-center">
          <div className="flex items-center gap-4 md:col-span-4">
            <span className="inline-flex size-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.03]">
              <Icon name="github" className="size-5 text-steel-100" />
            </span>
            <div>
              <a href={data.user.html_url} target="_blank" rel="noopener noreferrer" className="font-mono text-sm text-steel-100 hover:text-white">
                @{data.user.login}
              </a>
              <p className="text-xs text-steel-400">
                {data.user.public_repos} public repositories · on GitHub since {formatMonthYear(data.user.created_at)}
              </p>
            </div>
          </div>
          <div className="md:col-span-6">
            <p className="eyebrow mb-2">Primary language by repository ({languages.total})</p>
            <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.05]" role="img" aria-label={languages.list.map(([l, n]) => `${l}: ${n}`).join(", ")}>
              {languages.list.map(([lang, n]) => (
                <span key={lang} style={{ width: `${(n / Math.max(1, languages.total)) * 100}%`, background: LANG_COLORS[lang] ?? "#6f7786" }} />
              ))}
            </div>
            <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-steel-400">
              {languages.list.map(([lang, n]) => (
                <li key={lang} className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full" style={{ background: LANG_COLORS[lang] ?? "#6f7786" }} />
                  {lang} <span className="text-steel-500">{n}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-steel-500 md:col-span-2 md:text-right">
            {data.source === "live" ? "Live from GitHub API" : `Snapshot · ${formatDate(data.fetchedAt)}`}
          </p>
        </Reveal>

        <div className="grid gap-12 lg:grid-cols-12">
          {/* Repository index */}
          <div className="lg:col-span-8">
            <h3 className="eyebrow mb-4">Selected repositories</h3>
            <ul className="border-t hairline">
              {rows.map((r, i) => (
                <RevealLi key={r.repo} delay={i * 0.03} className="border-b hairline">
                  <a
                    href={r.live.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid gap-2 py-5 transition-colors hover:bg-white/[0.015] sm:grid-cols-12 sm:gap-6"
                  >
                    <span className="sm:col-span-4">
                      <span className="flex items-center gap-2 font-mono text-sm text-steel-50 group-hover:text-white">
                        {r.repo}
                        <Icon name="arrowUpRight" className="size-3.5 text-steel-500 transition-colors group-hover:text-steel-100" />
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-steel-400">
                        {r.live.language && (
                          <span className="flex items-center gap-1.5">
                            <span className="size-2 rounded-full" style={{ background: LANG_COLORS[r.live.language] ?? "#6f7786" }} />
                            {r.live.language}
                          </span>
                        )}
                        <span>updated {when(r.live.pushed_at)}</span>
                        {r.live.stargazers_count > 0 && (
                          <span className="flex items-center gap-1">
                            <Icon name="star" className="size-3" /> {r.live.stargazers_count}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="sm:col-span-8">
                      <span className="block text-sm leading-relaxed text-steel-300">{r.description}</span>
                      <span className="mt-2.5 flex flex-wrap gap-1.5">
                        {r.tags.map((t) => (
                          <Tag key={t}>{t}</Tag>
                        ))}
                      </span>
                    </span>
                    <span className="sr-only"> (opens GitHub in a new tab)</span>
                  </a>
                </RevealLi>
              ))}
            </ul>
          </div>

          {/* Recent activity */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h3 className="eyebrow mb-4">Recently pushed</h3>
              <ol className="surface-metal rounded-2xl p-2">
                {recent.map((r) => (
                  <li key={r.name}>
                    <a
                      href={r.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-white/[0.04]"
                    >
                      <span className="truncate font-mono text-[0.8rem] text-steel-100">{r.name}</span>
                      <span className="shrink-0 font-mono text-[0.68rem] text-steel-400">{formatDate(r.pushed_at)}</span>
                    </a>
                  </li>
                ))}
              </ol>
              {events.length > 0 && (
                <>
                  <h3 className="eyebrow mb-3 mt-8">Latest public activity</h3>
                  <ul className="space-y-2 text-sm text-steel-300">
                    {events.map((e, i) => (
                      <li key={`${e.created_at}-${i}`} className="flex justify-between gap-3">
                        <span className="truncate">
                          {e.type === "PushEvent"
                            ? `Pushed${e.commits ? ` ${e.commits} commit${e.commits === 1 ? "" : "s"}` : ""} to ${e.repo}`
                            : e.type === "CreateEvent"
                              ? `Created ${e.refType ?? ""} ${e.ref ?? e.repo}`.trim()
                              : e.type === "PullRequestEvent"
                                ? `Pull request ${e.action ?? ""} in ${e.repo}`
                                : `Released ${e.ref ?? ""} in ${e.repo}`}
                        </span>
                        <span className="shrink-0 font-mono text-[0.68rem] text-steel-500">{when(e.created_at)}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-6">
                <Action href={profile.links.github} variant="secondary" leadingIcon="github" icon="arrowUpRight">
                  All repositories
                </Action>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
