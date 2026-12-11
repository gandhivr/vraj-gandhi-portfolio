import { Fragment } from "react";
import type { Architecture } from "../../content/types";

/**
 * Layered architecture diagram rendered from content data (no image files).
 * Full mode: vertical flow on small screens, horizontal on large screens.
 * Compact mode (project previews): always horizontal, details hidden.
 */
export function ArchitectureDiagram({ data, compact = false }: { data: Architecture; compact?: boolean }) {
  const { layers, links } = data;
  return (
    <figure className="m-0">
      <div className={compact ? "flex flex-row items-stretch gap-1.5" : "flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-0"}>
        {layers.map((layer, i) => (
          <Fragment key={layer.name}>
            <section
              aria-label={`${layer.name} layer`}
              className={`relative min-w-0 flex-1 rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.035] to-transparent ${
                compact ? "p-2 sm:p-2.5" : "p-4 lg:p-5"
              }`}
            >
              <p
                className={`flex items-center gap-2 font-mono uppercase tracking-[0.14em] text-steel-400 ${
                  compact ? "mb-2 text-[0.55rem] sm:text-[0.6rem]" : "mb-3 text-[0.66rem]"
                }`}
              >
                <span className="text-volt-300">{String(i + 1).padStart(2, "0")}</span>
                <span className="truncate">{layer.name}</span>
              </p>
              <ul className={compact ? "space-y-1.5" : "space-y-2"}>
                {layer.nodes.map((node) => (
                  <li
                    key={node.label}
                    className={`rounded-lg border border-white/[0.07] bg-ink-850/80 shadow-[inset_0_1px_0_rgb(255_255_255/0.04)] ${
                      compact ? "px-2 py-1.5" : "px-3 py-2"
                    }`}
                  >
                    <span className={`block text-steel-100 ${compact ? "text-[0.62rem] leading-snug sm:text-[0.7rem]" : "text-sm"}`}>{node.label}</span>
                    {node.detail && !compact && <span className="mt-0.5 block font-mono text-[0.68rem] text-steel-400">{node.detail}</span>}
                  </li>
                ))}
              </ul>
            </section>
            {i < layers.length - 1 && <Connector label={links[i]} compact={compact} />}
          </Fragment>
        ))}
      </div>
      {data.caption && !compact && <figcaption className="mt-4 text-sm text-steel-400">{data.caption}</figcaption>}
    </figure>
  );
}

function Connector({ label, compact }: { label?: string; compact: boolean }) {
  if (compact) {
    return (
      <div className="flex shrink-0 items-center" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="size-3 text-volt-400" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 12h16M14 6l6 6-6 6" />
        </svg>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-3 py-1 lg:w-28 lg:flex-col lg:py-0">
      <svg viewBox="0 0 24 24" className="size-4 shrink-0 rotate-90 text-volt-400 lg:rotate-0" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M4 12h16M14 6l6 6-6 6" />
      </svg>
      {label && (
        <span className="text-center font-mono text-[0.62rem] uppercase leading-snug tracking-[0.12em] text-steel-400 lg:max-w-24">{label}</span>
      )}
    </div>
  );
}
