import { Link } from "react-router-dom";
import { publishedProjects } from "../content/projects";
import type { Project } from "../content/types";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Reveal } from "../components/ui/Reveal";
import { StatusBadge, Tag } from "../components/ui/Badges";
import { Action } from "../components/ui/Action";
import { Icon } from "../components/ui/Icon";
import { ProjectVisual } from "../components/project/ProjectVisual";
import { Tilt } from "../components/ui/Tilt";
import { DepthIn } from "../components/ui/Motion3D";
import { pad2 } from "../lib/format";

export function Work() {
  // One ranked list (by `order`); each project's badge says whether it is live, completed or in development.
  const featured = publishedProjects.filter((p) => p.featured);
  const more = publishedProjects.filter((p) => !p.featured);

  return (
    <section id="work" aria-labelledby="work-title" className="defer-render relative py-24 [--defer-h:5500px] md:py-32 lg:[--defer-h:3900px]">
      <div className="container-x">
        <SectionHeading
          id="work-title"
          index="01"
          label="Selected work"
          title={
            <>
              Things I&rsquo;ve built, <span className="text-steel-400">and how they work.</span>
            </>
          }
          description="Each project links to a case study covering the problem, architecture, my contribution, technical decisions and challenges. Projects marked “In development” describe only what already exists in the code; planned features are labelled as planned."
        />

        <h3 className="eyebrow mb-6">Featured projects</h3>
        <div>
          {featured.map((project, i) => (
            <FeaturedProject key={project.slug} project={project} index={i} />
          ))}
        </div>

        {more.length > 0 && (
          <Reveal className="mt-16">
            <h3 className="eyebrow mb-4">More projects</h3>
            <ul className="border-t hairline">
              {more.map((project) => (
                <li key={project.slug} className="border-b hairline">
                  <ProjectRow project={project} />
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <Reveal className="mt-10">
          <a href="#github" className="group flex items-center justify-between gap-4 border-y hairline py-6 text-sm text-steel-300 hover:text-white">
            <span>More repositories — AI agents, ML services and full-stack apps — are listed in the GitHub section.</span>
            <Icon name="arrowDown" className="size-5 shrink-0 transition-transform group-hover:translate-y-0.5" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

function ProjectRow({ project }: { project: Project }) {
  return (
    <Link
      to={`/work/${project.slug}`}
      data-vt-card
      className="group grid gap-3 py-6 transition-[background-color,transform] duration-500 ease-out hover:bg-white/[0.02] md:grid-cols-12 md:items-center md:gap-6 md:hover:translate-x-2 motion-reduce:hover:translate-x-0"
    >
      <span className="font-mono text-xs text-volt-300 md:col-span-1">{pad2(project.order)}</span>
      <span className="md:col-span-4">
        <span data-vt-title className="block w-fit font-display text-xl font-medium text-steel-50">
          {project.title}
        </span>
        <span className="mt-1 block text-sm text-steel-400">{project.tagline}</span>
        {project.context && (
          <span className="mt-2 block font-mono text-[0.66rem] uppercase tracking-[0.12em] text-steel-500">{project.context}</span>
        )}
      </span>
      <span className="flex flex-wrap gap-1.5 md:col-span-4">
        {project.tags.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </span>
      <span className="flex min-w-0 items-center justify-between gap-3 md:col-span-3 md:justify-end">
        <StatusBadge {...project.status} />
        <Icon name="arrowRight" className="size-5 shrink-0 text-steel-400 transition-transform group-hover:translate-x-1 group-hover:text-white" />
      </span>
    </Link>
  );
}

function FeaturedProject({ project, index }: { project: Project; index: number }) {
  const flip = index % 2 === 1;
  const href = `/work/${project.slug}`;
  return (
    // data-vt-*: the screenshot and title morph into the case study page (lib/viewTransitions.ts)
    <article data-vt-card aria-labelledby={`p-${project.slug}`} className="grid items-center gap-8 border-t hairline py-14 md:py-20 lg:grid-cols-12 lg:gap-14">
      <Reveal className={`min-w-0 lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
        <DepthIn side={flip ? "right" : "left"}>
          <Link to={href} tabIndex={-1} aria-hidden="true" data-vt-shot className="block">
            <Tilt>
              <ProjectVisual project={project} />
            </Tilt>
          </Link>
        </DepthIn>
      </Reveal>

      <Reveal delay={0.08} className="min-w-0 lg:col-span-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-volt-300">{pad2(project.order)}</span>
          <StatusBadge {...project.status} />
          {project.context && <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-steel-400">{project.context}</span>}
        </div>
        <h3 id={`p-${project.slug}`} data-vt-title className="mt-5 w-fit text-3xl font-semibold text-steel-50 md:text-4xl">
          <Link to={href} className="hover:text-white">
            {project.title}
          </Link>
        </h3>
        <p className="mt-3 text-lg leading-snug text-steel-200">{project.tagline}</p>
        {project.role && (
          <p className="mt-3 text-sm text-steel-300">
            <span className="text-steel-500">Role · </span>
            {project.role}
          </p>
        )}
        <p className="mt-4 leading-relaxed text-steel-400">{project.summary}</p>

        <div className="mt-6">
          <p className="eyebrow mb-2.5 text-[0.62rem]">Built with</p>
          <ul className="flex flex-wrap gap-1.5">
            {project.tags.map((t) => (
              <li key={t}>
                <Tag>{t}</Tag>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Action href={href} variant="primary" icon="arrowRight" ariaLabel={`Read the ${project.title} case study`}>
            Case study
          </Action>
          {project.links.live && (
            <Action href={project.links.live} variant="secondary" icon="arrowUpRight" ariaLabel={`Open ${project.title} live site`}>
              {project.stage === "ongoing" ? "Live preview" : "Live site"}
            </Action>
          )}
          {project.links.github ? (
            <Action href={project.links.github} variant="ghost" leadingIcon="github" ariaLabel={`${project.title} source code on GitHub`} className="px-3">
              Code
            </Action>
          ) : project.links.repoNote ? (
            <span className="inline-flex items-center gap-1.5 px-2 text-xs text-steel-400">
              <Icon name="lock" className="size-3.5" /> {project.links.repoNote}
            </span>
          ) : null}
        </div>
        {project.links.live && project.links.liveNote && (
          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-steel-500">
            <Icon name="clock" className="mt-px size-3.5 shrink-0" /> {project.links.liveNote}
          </p>
        )}
      </Reveal>
    </article>
  );
}
