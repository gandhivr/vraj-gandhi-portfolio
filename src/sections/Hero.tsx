import { useState, type CSSProperties } from "react";
import { profile } from "../content/profile";
import { publishedProjects } from "../content/projects";
import { activities, timeline } from "../content/experience";
import { skillGroups } from "../content/skills";
import { Action } from "../components/ui/Action";
import { CountUp, Magnetic } from "../components/ui/Motion3D";
import { Reveal } from "../components/ui/Reveal";
import { Tilt } from "../components/ui/Tilt";
import { HeroVisual } from "../components/three/HeroVisual";
import { STACK_LAYERS, focusSkillGroup } from "../components/three/layers";

/** Entrance delay for the CSS .rise-in / .rise-in-solid classes (styles/index.css). */
const at = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function Hero() {
  const [activeLayer, setActiveLayer] = useState<number | null>(null);
  const select = (i: number) => focusSkillGroup(STACK_LAYERS[i].skillGroup);

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-clip pt-24 md:pt-28">
      {/* backdrop: blueprint grid + two soft light sources (not a gradient wash) */}
      <div aria-hidden="true" className="bg-blueprint absolute inset-0 -z-10" />
      <div aria-hidden="true" className="glow-volt animate-drift absolute -right-60 -top-10 -z-10 size-[860px] rounded-full" />
      <div aria-hidden="true" className="glow-iris animate-drift-slow absolute -bottom-32 -left-56 -z-10 size-[680px] rounded-full" />

      <div className="container-x grid items-center gap-6 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-12 lg:gap-4">
        {/* ── Text ─────────────────────────────────────── */}
        <div className="hero-par-text relative z-10 lg:col-span-6 lg:py-10">
          {/* Phones and tablets: the photo sits beside the status line, so it's on the first screen. */}
          <div className="flex items-center gap-4 sm:gap-5">
            <PhotoCard compact className="w-[104px] shrink-0 sm:w-[112px] lg:hidden" />
            <p className="rise-in eyebrow flex flex-wrap items-center gap-x-3 gap-y-1" style={at(0)}>
              {profile.availability ? <span className="text-signal-400">{profile.availability}</span> : null}
              {profile.availability ? <span aria-hidden="true" className="text-steel-600 max-sm:hidden">·</span> : null}
              <span>BSc IT · LJ University · Ahmedabad</span>
            </p>
          </div>

          <h1 id="hero-title" className="mt-6 font-display font-semibold leading-[0.9] tracking-[-0.045em]">
            <span className="sr-only">
              {profile.name}, {profile.title}
            </span>
            <HeroName name={profile.name} />
          </h1>

          <p aria-hidden="true" style={at(120)} className="rise-in mt-6 text-lg text-steel-200 sm:text-xl">
            {profile.roles.join(" & ")}
          </p>

          <p style={at(200)} className="rise-in-solid mt-8 max-w-xl font-display text-2xl font-medium leading-tight tracking-tight text-steel-50 sm:text-3xl">
            Engineering Intelligence.
            <br />
            <span className="text-steel-400">Building What&rsquo;s Next.</span>
          </p>

          <p style={at(280)} className="rise-in-solid mt-5 max-w-lg text-base leading-relaxed text-steel-300 sm:text-[1.05rem]">
            {profile.intro}
          </p>

          <div style={at(360)} className="rise-in mt-9 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Action href="#work" variant="primary" icon="arrowDown">
                Explore my work
              </Action>
            </Magnetic>
            <Magnetic>
              <Action href={profile.resume.href} download={profile.resume.fileName} variant="secondary" leadingIcon="download">
                Download resume
              </Action>
            </Magnetic>
            <Action href="#contact" variant="ghost" icon="arrowRight" className="px-3">
              Contact me
            </Action>
          </div>

          <ProofStats />
        </div>

        {/* ── Photo + 3D stack + legend ───────────────── */}
        <div className="relative lg:col-span-6">
          {/* Desktops: the photo and the stack side by side, never overlapping (the scene
              zooms out to fit its narrower box). Phones show the photo at the top instead. */}
          <div className="relative h-[340px] sm:h-[420px] lg:flex lg:h-[520px] lg:items-center lg:gap-5 xl:gap-7">
            <div className="hero-par-photo relative hidden w-[172px] shrink-0 lg:block xl:w-[212px]">
              <PhotoCard />
            </div>
            <div className="hero-par-visual relative h-full w-full lg:w-auto lg:min-w-0 lg:flex-1">
              <HeroVisual active={activeLayer} onHover={setActiveLayer} onSelect={select} />
            </div>
          </div>
          <StackLegend active={activeLayer} onHover={setActiveLayer} onSelect={select} />
        </div>
      </div>

      <AtAGlance />
      <SkillsRibbon />
    </section>
  );
}

/**
 * The portrait, so visitors see who they're reading about on the first screen.
 * Desktop: a framed photo beside the 3D stack (never over it). Phones and tablets: a smaller
 * card beside the status line. It swings in (CSS .photo-in, transform only, so it's painted
 * at once), catches one sweep of light (.photo-sweep), floats (desktop) and leans towards
 * the pointer or the phone's tilt (<Tilt>). Both copies are in the pre-rendered HTML and
 * pick the same 480px file, so it is one small download.
 */
function PhotoCard({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  const p = profile.portrait;
  return (
    <div className={`photo-in ${compact ? "photo-in-compact" : ""} ${className}`} style={at(compact ? 60 : 420)}>
      <div className={compact ? "" : "animate-float"}>
        <Tilt rounded={compact ? "rounded-xl" : "rounded-2xl"} max={compact ? 7 : 10}>
          <figure className={`surface-metal photo-sweep ${compact ? "rounded-xl p-1" : "rounded-2xl p-2"}`}>
            <img
              src={p.src}
              srcSet={p.srcSet}
              sizes={compact ? "112px" : "240px"}
              alt={p.alt}
              width={p.width}
              height={p.height}
              fetchPriority="high"
              decoding="async"
              className={`block aspect-[4/5] w-full object-cover ${compact ? "rounded-[0.55rem]" : "rounded-xl"}`}
            />
            {!compact && (
              <figcaption className="px-1 pb-0.5 pt-2.5 leading-tight">
                <span className="block text-[0.85rem] font-medium text-steel-100">{profile.name}</span>
                <span className="mt-1 block text-[0.75rem] text-steel-400">Ahmedabad, India</span>
              </figcaption>
            )}
          </figure>
        </Tilt>
      </div>
    </div>
  );
}

/**
 * A slow ribbon of the technologies from content/skills.ts (the same list the Skills section
 * shows with evidence). Decorative, so hidden from screen readers; the list is read in Skills.
 * Two identical copies slide left by half their width (.marquee-track) for a seamless loop.
 * Each copy is a single line of text (not one element per skill), which keeps the first
 * layout of the page small.
 */
function SkillsRibbon() {
  const line = skillGroups.flatMap((g) => g.skills.map((s) => s.name)).join("   ·   ") + "   ·   ";
  return (
    <div aria-hidden="true" className="marquee container-x mt-2 overflow-hidden py-4">
      <p className="marquee-track whitespace-pre text-sm text-steel-400">
        <span>{line}</span>
        <span>{line}</span>
      </p>
    </div>
  );
}

/**
 * The name, letter by letter: each letter flips up into place in 3D on load, then
 * lifts under the pointer. The whole name is read once from the sr-only text in the h1.
 * Letters only move (no fade), so the heading is painted at once for LCP, and the
 * animation is plain CSS, so it costs no JavaScript while it plays.
 */
function HeroName({ name }: { name: string }) {
  let n = 0;
  return (
    <span aria-hidden="true" className="block text-[clamp(3.4rem,10vw,7.6rem)]">
      {name.split(" ").map((word, wi, words) => (
        <span key={word + wi}>
          <span className="inline-block whitespace-nowrap">
            {[...word].map((ch) => {
              const i = n++;
              // .letter-in is a CSS animation (styles/index.css), staggered by --i; off for reduced motion.
              return (
                <span key={i} className="letter-in" style={{ "--i": i } as CSSProperties}>
                  <span className="hero-letter text-chrome">{ch}</span>
                </span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

function StackLegend({ active, onHover, onSelect }: { active: number | null; onHover: (i: number | null) => void; onSelect: (i: number) => void }) {
  return (
    <div className="relative z-10 mx-auto max-w-xl">
      <p className="eyebrow mb-2">The stack · select a layer</p>
      <ul className="grid grid-cols-2 gap-1.5">
        {STACK_LAYERS.map((layer, i) => (
          <li key={layer.id}>
            <button
              type="button"
              onMouseEnter={() => onHover(i)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(i)}
              onBlur={() => onHover(null)}
              onClick={() => onSelect(i)}
              className={`group flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${
                active === i ? "border-volt-400/50 bg-volt-500/[0.08]" : "border-white/[0.07] bg-ink-900/60 hover:border-white/20"
              } backdrop-blur-sm`}
              aria-label={`${layer.label} layer: ${layer.detail}. Show related skills.`}
            >
              <span className="min-w-0">
                <span className="block text-[0.8rem] font-medium text-steel-100">{layer.label}</span>
                <span className="block truncate text-[0.7rem] text-steel-400">{layer.detail}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Quick proof for a recruiter skimming the first screen. Every number is counted
 * from the content files (never typed in), so it can't drift from the facts below.
 */
function ProofStats() {
  const liveApps = publishedProjects.filter((p) => p.links.live).length;
  const hackathons = activities.filter((a) => a.published && (a.kind === "Hackathon" || a.kind === "Competition")).length;
  const internships = timeline.filter((t) => t.published && t.kind === "experience").length;
  const result = profile.education.result ?? "";
  const cgpi = result.match(/\d+(?:\.\d+)?/)?.[0];
  const cgpiNote = result.split("·")[1]?.trim().replace(/Semester/i, "Sem");

  const stats = [
    liveApps > 0 && { value: String(liveApps), label: liveApps === 1 ? "Live app" : "Live apps", href: "#work" },
    hackathons > 0 && { value: String(hackathons), label: "Hackathons & competitions", href: "#experience" },
    internships > 0 && { value: String(internships), label: internships === 1 ? "Internship" : "Internships", href: "#experience" },
    cgpi && { value: cgpi, label: cgpiNote ? `CGPI · ${cgpiNote}` : "CGPI", href: "#about" },
  ].filter(Boolean) as { value: string; label: string; href: string }[];

  if (stats.length === 0) return null;
  return (
    <ul aria-label="Highlights" className="mt-10 grid max-w-xl grid-cols-2 border-t hairline sm:grid-cols-4">
      {stats.map((s, i) => (
        <li key={s.label} className="rise-in" style={at(440 + i * 80)}>
          <a href={s.href} className="group block py-4 pr-4 transition-colors">
            <span className="block font-display text-[1.7rem] font-semibold leading-none tracking-tight text-steel-50 group-hover:text-white">
              <CountUp value={s.value} />
            </span>
            <span className="mt-2 block text-[0.72rem] leading-snug text-steel-400 group-hover:text-steel-200">{s.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function AtAGlance() {
  const items = [
    { label: "Targeting", value: profile.targetRoles.join(" · ") },
    { label: "Core stack", value: "React · TypeScript · Node.js · Python · MongoDB · MySQL" },
    { label: "Education", value: `${profile.education.degree} · ${profile.education.school} · ${profile.education.period}` },
    { label: "Internship", value: profile.latestInternship },
  ];
  // 1 column on phones, 2×2 on tablets, 4 across on desktop. Text in the first column of each row stays flush with the container.
  const cell = [
    "",
    "border-t sm:border-t-0 sm:border-l sm:pl-5",
    "border-t lg:border-t-0 lg:border-l lg:pl-5",
    "border-t sm:border-l sm:pl-5 lg:border-t-0",
  ];
  return (
    <div className="container-x mt-12 lg:mt-6">
      <dl className="grid border-y hairline sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => (
          <Reveal key={item.label} delay={i * 0.07} className={`hairline py-5 pr-5 ${cell[i]}`}>
            <dt className="eyebrow">{item.label}</dt>
            <dd className="mt-2 text-sm leading-snug text-steel-100">{item.value}</dd>
          </Reveal>
        ))}
      </dl>
    </div>
  );
}
