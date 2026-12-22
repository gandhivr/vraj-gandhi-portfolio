import type { Tone } from "../../content/types";

const toneText: Record<Tone, string> = {
  live: "text-signal-400",
  source: "text-volt-300",
  prototype: "text-amber-400",
  progress: "text-iris-300",
  muted: "text-steel-400",
};

/** Project status as plain coloured text ("Live", "In development"): no pill, dot or pulse. */
export function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  return <span className={`shrink-0 whitespace-nowrap text-sm font-medium ${toneText[tone]}`}>{label}</span>;
}

export function Tag({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-white/[0.08] bg-white/[0.025] px-2 py-0.5 font-mono text-[0.7rem] text-steel-300">
      {children}
    </span>
  );
}
