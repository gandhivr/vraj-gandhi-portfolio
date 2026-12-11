import type { ReactNode } from "react";

/** Minimal browser chrome around a real screenshot, showing the real URL. */
export function BrowserFrame({ url, children, className = "" }: { url?: string; children: ReactNode; className?: string }) {
  const host = url ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : undefined;
  return (
    <div className={`sheen overflow-hidden rounded-xl surface-metal ${className}`}>
      <div className="flex items-center gap-3 border-b border-white/[0.06] bg-ink-850/80 px-3.5 py-2.5">
        <span className="flex shrink-0 gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-white/12" />
          <span className="size-2.5 rounded-full bg-white/12" />
          <span className="size-2.5 rounded-full bg-white/12" />
        </span>
        {/* inline-size containment: a long host name truncates instead of widening the frame on small screens */}
        <span className="flex min-w-0 flex-1 justify-center [contain:inline-size]">
          {host && (
            <span className="max-w-full truncate rounded-md bg-white/[0.04] px-3 py-0.5 font-mono text-[0.68rem] text-steel-400">{host}</span>
          )}
        </span>
        <span className="w-[42px] shrink-0" aria-hidden="true" />
      </div>
      <div className="relative bg-ink-950">{children}</div>
    </div>
  );
}
