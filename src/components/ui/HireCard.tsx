import { useState, type PointerEvent as ReactPointerEvent } from "react";
import { profile } from "../../content/profile";
import { Monogram } from "../layout/Nav";
import { Icon } from "./Icon";
import { Tilt } from "./Tilt";

/**
 * A developer ID card in 3D: it tilts towards the mouse and flips over on hover
 * (or tap on touch screens) to a recruiter quick view. Every value comes from
 * profile.ts. Decorative duplicate of the contact details next to it, so it is
 * hidden from screen readers and has nothing focusable inside.
 */
export function HireCard({ className = "" }: { className?: string }) {
  const [flipped, setFlipped] = useState(false);
  const isMouse = (e: ReactPointerEvent) => e.pointerType === "mouse" || e.pointerType === "pen";

  const face = "backface-hidden absolute inset-0 overflow-hidden rounded-2xl border border-white/10 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.08)]";
  const result = profile.education.result;

  return (
    <div aria-hidden="true" className={className}>
      <Tilt rounded="rounded-2xl" max={9} touchScroll className="[perspective:1400px]">
        <div
          onPointerEnter={(e) => isMouse(e) && setFlipped(true)}
          onPointerLeave={(e) => isMouse(e) && setFlipped(false)}
          onClick={() => setFlipped((f) => !f)}
          className={`preserve-3d relative aspect-[1.586/1] w-full cursor-pointer select-none transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            flipped ? "[transform:rotateY(180deg)]" : ""
          }`}
        >
          {/* ── Front ── */}
          <div className={`${face} bg-gradient-to-br from-ink-700 via-ink-850 to-ink-950`}>
            <div className="bg-blueprint-panel absolute inset-0 opacity-60" />
            <div className="absolute -right-16 -top-20 size-56 rounded-full bg-volt-500/20 blur-3xl" />
            <div className="absolute -bottom-24 -left-10 size-56 rounded-full bg-iris-500/15 blur-3xl" />
            <div className="holo-foil absolute inset-0 mix-blend-screen" />
            <div className="relative flex h-full flex-col justify-between p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Monogram />
                  <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-steel-400">Developer ID</span>
                </div>
                {profile.availability && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-signal-400/30 bg-ink-900/60 px-2 py-1 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-signal-400">
                    <span className="size-1.5 rounded-full bg-signal-400" /> {profile.availability}
                  </span>
                )}
              </div>
              <Chip />
              <div>
                <p className="text-chrome font-display text-[1.65rem] font-semibold leading-none tracking-tight sm:text-3xl">{profile.name}</p>
                <p className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-volt-300">{profile.roles.join(" · ")}</p>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-2.5 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-steel-400">
                  <span>{profile.location.split(",")[0]}, India</span>
                  <span>
                    {profile.education.degree.replace("Information Technology", "IT")} · {profile.education.school}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Back ── */}
          <div className={`${face} [transform:rotateY(180deg)] bg-gradient-to-br from-ink-800 via-ink-850 to-ink-950`}>
            <div className="absolute inset-x-0 top-6 h-9 bg-gradient-to-r from-ink-950 via-ink-700 to-ink-950" />
            <div className="absolute -bottom-24 -right-10 size-56 rounded-full bg-volt-500/15 blur-3xl" />
            <div className="relative flex h-full flex-col justify-end p-5 sm:p-6">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-volt-300">Recruiter quick view</p>
              <dl className="mt-3 space-y-2 text-[0.72rem] leading-snug">
                <Row label="Roles" value={profile.targetRoles.slice(0, 2).join(" · ")} />
                <Row label="Stack" value="React · TypeScript · Node.js · Python" />
                {result && <Row label="Result" value={result.replace("Semester", "Sem")} />}
                <Row label="Email" value={profile.email} />
              </dl>
            </div>
          </div>
        </div>
      </Tilt>
      <p className="mt-3 flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-steel-500">
        <Icon name="rotate" className="size-3.5" /> Hover or tap the card to flip it
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[4.2rem_1fr] gap-2">
      <dt className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-steel-500">{label}</dt>
      <dd className="min-w-0 truncate text-steel-100">{value}</dd>
    </div>
  );
}

/** The metal contact chip of an ID card, drawn in SVG. */
function Chip() {
  return (
    <svg viewBox="0 0 46 34" className="h-8 w-11 drop-shadow-[0_2px_6px_rgb(0_0_0/0.5)]">
      <defs>
        <linearGradient id="hire-chip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9edf3" />
          <stop offset="0.45" stopColor="#9aa3b2" />
          <stop offset="1" stopColor="#dfe4ec" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="45" height="33" rx="6" fill="url(#hire-chip)" stroke="rgb(0 0 0 / 0.25)" />
      <path d="M0.5 12h13M0.5 22h13M32.5 12h13M32.5 22h13M13.5 0.5v33M32.5 0.5v33M13.5 17h19" stroke="rgb(30 34 42 / 0.45)" fill="none" />
    </svg>
  );
}
