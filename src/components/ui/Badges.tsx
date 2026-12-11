import type { Tone } from "../../content/types";

const toneStyles: Record<Tone, { dot: string; text: string; ring: string }> = {
  live: { dot: "bg-signal-400", text: "text-signal-400", ring: "border-signal-400/25" },
  source: { dot: "bg-volt-400", text: "text-volt-300", ring: "border-volt-400/25" },
  prototype: { dot: "bg-amber-400", text: "text-amber-400", ring: "border-amber-400/25" },
  progress: { dot: "bg-iris-400", text: "text-iris-300", ring: "border-iris-400/25" },
  muted: { dot: "bg-steel-500", text: "text-steel-400", ring: "border-white/10" },
};

export function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  const s = toneStyles[tone];
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border ${s.ring} px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-[0.14em] ${s.text}`}>
      <span className="relative flex size-1.5">
        {tone === "live" && <span className={`absolute inline-flex size-full animate-ping rounded-full ${s.dot} opacity-60 motion-reduce:hidden`} />}
        <span className={`relative inline-flex size-1.5 rounded-full ${s.dot}`} />
      </span>
      {label}
    </span>
  );
}

export function Tag({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-white/[0.08] bg-white/[0.025] px-2 py-0.5 font-mono text-[0.7rem] text-steel-300">
      {children}
    </span>
  );
}
