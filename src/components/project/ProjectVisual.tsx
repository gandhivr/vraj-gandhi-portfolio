import type { Project } from "../../content/types";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { BrowserFrame } from "./BrowserFrame";

/**
 * The image for a project: a real screenshot when one exists, otherwise a
 * real artefact from the code (database schema or architecture) — never a mockup.
 */
export function ProjectVisual({ project, priority = false }: { project: Project; priority?: boolean }) {
  if (project.cover) {
    const c = project.cover;
    return (
      <BrowserFrame url={project.links.live}>
        <img
          src={c.src}
          srcSet={c.srcSet}
          // case-study header spans the container; home rows use 7 of 12 columns on desktop
          sizes={priority ? "(min-width: 1280px) 1240px, 100vw" : "(min-width: 1280px) 700px, (min-width: 1024px) 56vw, 100vw"}
          alt={c.alt}
          width={c.width}
          height={c.height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="block aspect-[16/10] w-full object-cover object-top"
        />
      </BrowserFrame>
    );
  }

  if (project.dataModel) {
    const d = project.dataModel;
    return (
      <BrowserFrame>
        <div className="aspect-[16/10] w-full bg-blueprint-panel p-5 sm:p-8">
          <p className="mb-4 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-steel-400">{d.title}</p>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {d.items.map((t, i) => (
              <li key={t} className="rounded-lg border border-white/[0.08] bg-ink-850/90 px-3 py-2.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]">
                <span className="block font-mono text-[0.62rem] text-volt-300">T{String(i + 1).padStart(2, "0")}</span>
                <span className="block truncate font-mono text-[0.8rem] text-steel-100">{t}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-mono text-[0.68rem] text-steel-500">Source: database/inventory_management.sql</p>
        </div>
      </BrowserFrame>
    );
  }

  if (project.caseStudy.architecture) {
    return (
      <BrowserFrame>
        <div className="aspect-[16/10] w-full overflow-hidden bg-blueprint-panel p-4 sm:p-6">
          <p className="mb-3 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-steel-400">System architecture</p>
          <ArchitectureDiagram data={project.caseStudy.architecture} compact />
        </div>
      </BrowserFrame>
    );
  }

  return null;
}
