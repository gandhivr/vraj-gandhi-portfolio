import { useMemo, type ReactNode } from "react";
import { useActiveSection } from "../hooks/useActiveSection";
import { Link, useParams } from "react-router-dom";
import { getProject, publishedProjects } from "../content/projects";
import type { Project } from "../content/types";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { caseStudyMeta, notFoundMeta } from "../lib/routeMeta";
import { Reveal } from "../components/ui/Reveal";
import { StatusBadge, Tag } from "../components/ui/Badges";
import { Action } from "../components/ui/Action";
import { Icon } from "../components/ui/Icon";
import { ProjectVisual } from "../components/project/ProjectVisual";
import { ArchitectureDiagram } from "../components/project/ArchitectureDiagram";
import { BrowserFrame } from "../components/project/BrowserFrame";
import { pad2 } from "../lib/format";
import NotFound from "./NotFound";

interface Block {
  id: string;
  title: string;
  body: ReactNode;
}

/** Builds only the sections that have content, so numbering stays continuous and nothing is a placeholder. */
function buildBlocks(p: Project): Block[] {
  const cs = p.caseStudy;
  const blocks: Block[] = [];
  const prose = (text: string) => <p className="max-w-3xl text-[1.05rem] leading-relaxed text-steel-300">{text}</p>;

  blocks.push({ id: "overview", title: "Overview", body: prose(cs.overview) });
  if (cs.problem) blocks.push({ id: "problem", title: "Problem", body: prose(cs.problem) });
  if (cs.solution || cs.features?.length) {
    blocks.push({
      id: "solution",
      title: "Solution",
      body: (
        <>
          {cs.solution && prose(cs.solution)}
          {cs.features && cs.features.length > 0 && (
            <ul className="mt-8 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/[0.06] sm:grid-cols-2">
              {cs.features.map((f) => (
                <li key={f.title} className="bg-ink-900 p-5">
                  <p className="font-display text-base font-medium text-steel-50">{f.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-steel-400">{f.detail}</p>
                </li>
              ))}
            </ul>
          )}
          {cs.planned && cs.planned.length > 0 && (
            <div className="mt-8">
              <p className="eyebrow mb-3 text-[0.62rem]">Planned — not built yet</p>
              <ul className="flex flex-wrap gap-2">
                {cs.planned.map((x) => (
                  <li key={x}>
                    <Tag>{x}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ),
    });
  }
  if (cs.architecture) blocks.push({ id: "architecture", title: "Architecture", body: <ArchitectureDiagram data={cs.architecture} /> });
  if (p.dataModel) {
    blocks.push({
      id: "data-model",
      title: "Data model",
      body: (
        <div>
          <p className="mb-4 text-sm text-steel-400">{p.dataModel.title}</p>
          <ul className="flex flex-wrap gap-2">
            {p.dataModel.items.map((t) => (
              <li key={t} className="rounded-lg border border-white/[0.08] bg-ink-850 px-3 py-2 font-mono text-sm text-steel-100">
                {t}
              </li>
            ))}
          </ul>
        </div>
      ),
    });
  }
  if (p.stack.length) {
    blocks.push({
      id: "technologies",
      title: "Technologies",
      body: (
        <dl className="grid border-t hairline sm:grid-cols-2">
          {p.stack.map((g) => (
            <div key={g.group} className="border-b hairline py-4 sm:pr-8">
              <dt className="eyebrow text-[0.62rem]">{g.group}</dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {g.items.map((i) => (
                  <Tag key={i}>{i}</Tag>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      ),
    });
  }
  if (cs.contribution?.length) {
    blocks.push({
      id: "contribution",
      title: "My contribution",
      body: (
        <ul className="max-w-3xl space-y-3 text-steel-300">
          {cs.contribution.map((c) => (
            <li key={c} className="flex gap-3">
              <Icon name="check" className="mt-1 size-4 shrink-0 text-volt-400" />
              {c}
            </li>
          ))}
        </ul>
      ),
    });
  }
  if (cs.decisions?.length) {
    blocks.push({
      id: "decisions",
      title: "Key technical decisions",
      body: (
        <ol className="space-y-6">
          {cs.decisions.map((d, i) => (
            <li key={d.title} className="grid gap-2 sm:grid-cols-12 sm:gap-6">
              <span className="font-mono text-xs text-volt-300 sm:col-span-1 sm:pt-1">{pad2(i + 1)}</span>
              <div className="sm:col-span-11">
                <p className="font-display text-lg font-medium text-steel-50">{d.title}</p>
                <p className="mt-1.5 max-w-3xl leading-relaxed text-steel-400">{d.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      ),
    });
  }
  if (cs.challenges?.length) {
    blocks.push({
      id: "challenges",
      title: "Challenges & solutions",
      body: (
        <div className="space-y-4">
          {cs.challenges.map((c) => (
            <div key={c.challenge} className="grid overflow-hidden rounded-2xl border hairline md:grid-cols-2">
              <div className="border-b hairline bg-white/[0.015] p-5 md:border-b-0 md:border-r">
                <p className="eyebrow mb-2 text-[0.6rem]">Challenge</p>
                <p className="text-sm leading-relaxed text-steel-200">{c.challenge}</p>
              </div>
              <div className="p-5">
                <p className="eyebrow mb-2 text-[0.6rem] text-volt-300">Solution</p>
                <p className="text-sm leading-relaxed text-steel-200">{c.solution}</p>
              </div>
            </div>
          ))}
        </div>
      ),
    });
  }
  if (cs.gallery?.length) {
    blocks.push({
      id: "screenshots",
      title: "Screenshots",
      body: (
        <div className="grid gap-6 md:grid-cols-2">
          {cs.gallery.map((img) => (
            <figure key={img.src}>
              <BrowserFrame url={p.links.live}>
                <img
                  src={img.src}
                  srcSet={img.srcSet}
                  sizes="(min-width: 1024px) 460px, 100vw"
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  loading="lazy"
                  decoding="async"
                  className="block w-full"
                />
              </BrowserFrame>
              {img.caption && <figcaption className="mt-2 text-sm text-steel-400">{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
      ),
    });
  }
  if (p.links.live || p.links.github || p.links.extra?.length) {
    blocks.push({
      id: "links",
      title: "Links",
      body: (
        <div className="flex flex-wrap gap-3">
          {p.links.live && (
            <Action href={p.links.live} variant="primary" icon="arrowUpRight">
              Live deployment
            </Action>
          )}
          {p.links.github && (
            <Action href={p.links.github} variant="secondary" leadingIcon="github" icon="arrowUpRight">
              GitHub repository
            </Action>
          )}
          {p.links.extra?.map((l) => (
            <Action key={l.href} href={l.href} variant="secondary" icon={l.href.startsWith("/") ? "arrowRight" : "arrowUpRight"}>
              {l.label}
            </Action>
          ))}
          {!p.links.github && p.links.repoNote && (
            <span className="inline-flex h-11 items-center gap-2 px-2 text-sm text-steel-400">
              <Icon name="lock" className="size-4" /> {p.links.repoNote}
            </span>
          )}
          {p.links.live && p.links.liveNote && (
            <p className="flex w-full items-start gap-2 text-xs leading-relaxed text-steel-500">
              <Icon name="clock" className="mt-px size-3.5 shrink-0" /> {p.links.liveNote}
            </p>
          )}
        </div>
      ),
    });
  }
  if (cs.future?.length) {
    blocks.push({
      id: "future",
      title: "Future improvements",
      body: (
        <ul className="max-w-3xl space-y-3 text-steel-300">
          {cs.future.map((f) => (
            <li key={f} className="flex gap-3">
              <Icon name="arrowRight" className="mt-1 size-4 shrink-0 text-steel-500" />
              {f}
            </li>
          ))}
        </ul>
      ),
    });
  }
  return blocks;
}

export default function CaseStudy() {
  const { slug = "" } = useParams();
  const project = getProject(slug);

  useDocumentMeta(project ? caseStudyMeta(project) : notFoundMeta());

  const blocks = useMemo(() => (project ? buildBlocks(project) : []), [project]);
  const ids = useMemo(() => blocks.map((b) => b.id), [blocks]);
  const activeId = useActiveSection(ids);

  if (!project) return <NotFound />;

  const idx = publishedProjects.findIndex((p) => p.slug === project.slug);
  const next = publishedProjects[(idx + 1) % publishedProjects.length];

  const meta = [
    project.context && { label: "Context", value: project.context },
    project.role && { label: "Role", value: project.role },
    project.year && { label: "Year", value: project.year },
    { label: "Status", value: project.status.label },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    // keyed by project: a new case study gets fresh elements (and fresh view-transition names)
    <article key={project.slug} className="pb-24 pt-28 md:pt-36">
      <div className="container-x">
        <Link to="/#work" className="inline-flex items-center gap-2 text-sm text-steel-400 hover:text-white">
          <Icon name="arrowLeft" className="size-4" /> All work
        </Link>

        <header className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-volt-300">Case study {pad2(project.order)}</span>
              <StatusBadge {...project.status} />
            </div>
            {/* vt-title / vt-shot: the clicked project card's title and screenshot morph into these (lib/viewTransitions.ts) */}
            <h1
              data-vt-static
              className="mt-5 w-fit text-[clamp(2.6rem,6vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-chrome"
              style={{ viewTransitionName: "vt-title" }}
            >
              {project.title}
            </h1>
            <p className="mt-5 max-w-2xl text-xl leading-snug text-steel-200">{project.tagline}</p>
          </div>
          <dl className="grid content-end gap-x-6 gap-y-4 self-end sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {meta.map((m) => (
              <div key={m.label} className="border-t hairline pt-3">
                <dt className="eyebrow text-[0.6rem]">{m.label}</dt>
                <dd className="mt-1 text-sm text-steel-100">{m.value}</dd>
              </div>
            ))}
          </dl>
        </header>

        {/* Not wrapped in a reveal animation: it is shown at once (it is often the largest
            element on screen) and is the landing spot of the card-to-page morph. */}
        <div data-vt-static className="mt-12" style={{ viewTransitionName: "vt-shot" }}>
          <ProjectVisual project={project} priority />
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-12">
          <nav aria-label="Case study sections" className="hidden lg:col-span-3 lg:block">
            <ol className="sticky top-28 space-y-1 border-l hairline">
              {blocks.map((b, i) => (
                <li key={b.id}>
                  <a
                    href={`#${b.id}`}
                    aria-current={activeId === b.id ? "location" : undefined}
                    className={`-ml-px flex gap-3 border-l py-1.5 pl-4 text-sm transition-colors hover:text-white ${
                      activeId === b.id ? "border-volt-400 text-white" : "border-transparent text-steel-400 hover:border-white/30"
                    }`}
                  >
                    <span className="font-mono text-[0.68rem] text-steel-500">{pad2(i + 1)}</span>
                    {b.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="space-y-20 lg:col-span-9">
            {blocks.map((b, i) => (
              <section key={b.id} id={b.id} aria-labelledby={`${b.id}-h`} className="scroll-mt-28">
                <Reveal>
                  <h2 id={`${b.id}-h`} className="mb-6 flex items-baseline gap-4 text-2xl font-semibold text-steel-50 md:text-3xl">
                    <span className="font-mono text-sm font-normal text-volt-300">{pad2(i + 1)}</span>
                    {b.title}
                  </h2>
                  {b.body}
                </Reveal>
              </section>
            ))}

            {project.caseStudy.sources && project.caseStudy.sources.length > 0 && (
              <aside aria-label="Sources" className="rounded-2xl border hairline p-5">
                <p className="eyebrow mb-3 text-[0.6rem]">Sources</p>
                <ul className="space-y-1.5 text-sm">
                  {project.caseStudy.sources.map((s) => (
                    <li key={s.label}>
                      {s.href ? (
                        <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-steel-300 hover:text-white">
                          {s.label} <Icon name="arrowUpRight" className="size-3.5" />
                        </a>
                      ) : (
                        <span className="text-steel-300">{s.label}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        </div>

        {next && next.slug !== project.slug && (
          <Link
            to={`/work/${next.slug}`}
            data-vt-card
            className="group mt-24 flex flex-col gap-3 border-t hairline pt-10 sm:flex-row sm:items-end sm:justify-between"
          >
            <span>
              <span className="eyebrow block text-[0.62rem]">Next case study</span>
              <span data-vt-title className="mt-2 block w-fit font-display text-3xl font-semibold text-steel-50 group-hover:text-white md:text-4xl">
                {next.title}
              </span>
            </span>
            <Icon name="arrowRight" className="size-8 text-steel-400 transition-transform group-hover:translate-x-1 group-hover:text-white" />
          </Link>
        )}
      </div>
    </article>
  );
}
