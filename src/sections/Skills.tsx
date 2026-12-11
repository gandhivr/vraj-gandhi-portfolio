import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { skillGroups } from "../content/skills";
import { getProject } from "../content/projects";
import { profile } from "../content/profile";
import type { Skill, SkillGroup } from "../content/types";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Reveal } from "../components/ui/Reveal";
import { Icon } from "../components/ui/Icon";
import { SKILL_FOCUS_EVENT, STACK_LAYERS } from "../components/three/layers";

interface Selection {
  group: SkillGroup["id"];
  skill: Skill;
}

export function Skills() {
  const [selected, setSelected] = useState<Selection | null>(null);
  const [flash, setFlash] = useState<SkillGroup["id"] | null>(null);

  // The hero's 3D stack can ask us to highlight a group.
  useEffect(() => {
    const onFocus = (e: Event) => {
      const id = (e as CustomEvent<SkillGroup["id"]>).detail;
      const group = skillGroups.find((g) => g.id === id);
      if (!group) return;
      const firstWithEvidence = group.skills.find((s) => s.projects?.length || s.repos?.length) ?? group.skills[0];
      setSelected({ group: id, skill: firstWithEvidence });
      setFlash(id);
      window.setTimeout(() => setFlash(null), 2200);
    };
    window.addEventListener(SKILL_FOCUS_EVENT, onFocus);
    return () => window.removeEventListener(SKILL_FOCUS_EVENT, onFocus);
  }, []);

  return (
    <section id="skills" aria-labelledby="skills-title" className="defer-render relative border-t hairline py-24 [--defer-h:1210px] md:py-32 md:[--defer-h:800px]">
      <div className="container-x">
        <SectionHeading
          id="skills-title"
          index="03"
          label="Technical skills"
          title={
            <>
              A full-stack toolkit, <span className="text-steel-400">moving deeper into ML.</span>
            </>
          }
          description="Select a skill to see the projects and repositories where I've used it."
        />

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="grid border-t hairline sm:grid-cols-2">
              {skillGroups.map((group, gi) => {
                const layer = STACK_LAYERS.find((l) => l.id === group.layer);
                const isFlash = flash === group.id;
                return (
                  <Reveal
                    key={group.id}
                    delay={gi * 0.04}
                    className={`relative border-b hairline py-6 transition-colors duration-700 sm:px-5 ${gi % 2 === 0 ? "sm:border-r sm:pl-0" : ""} ${
                      isFlash ? "bg-volt-500/[0.06]" : ""
                    }`}
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h3 className="font-display text-base font-medium text-steel-50">{group.label}</h3>
                      {layer && <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-steel-500">Layer · {layer.label}</span>}
                    </div>
                    <ul className="flex flex-wrap gap-2">
                      {group.skills.map((skill) => {
                        const isSel = selected?.group === group.id && selected.skill.name === skill.name;
                        const hasEvidence = Boolean(skill.projects?.length || skill.repos?.length);
                        return (
                          <li key={skill.name}>
                            <button
                              type="button"
                              aria-pressed={isSel}
                              onClick={() => setSelected(isSel ? null : { group: group.id, skill })}
                              className={`rounded-lg border px-3 py-1.5 text-sm transition-[color,background-color,border-color,transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${
                                isSel
                                  ? "border-volt-400/70 bg-volt-500/15 text-white shadow-[0_10px_24px_-12px_rgb(61_123_255/0.8)]"
                                  : "border-white/[0.09] bg-white/[0.02] text-steel-200 hover:border-white/25 hover:text-white hover:shadow-[0_10px_24px_-14px_rgb(61_123_255/0.7)]"
                              }`}
                            >
                              {skill.name}
                              {hasEvidence && <span aria-hidden="true" className="ml-1.5 inline-block size-1 translate-y-[-2px] rounded-full bg-volt-400" />}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    {/* On small screens the evidence opens inline, under its own group */}
                    {selected?.group === group.id && (
                      <div className="mt-5 lg:hidden">
                        <Evidence skill={selected.skill} />
                      </div>
                    )}
                  </Reveal>
                );
              })}
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-steel-500">
              <span className="inline-block size-1 rounded-full bg-volt-400" /> = used in a project or repository you can open
            </p>
          </div>

          <div className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-28" aria-live="polite">
              {selected ? (
                <Evidence skill={selected.skill} />
              ) : (
                <div className="surface-metal rounded-2xl p-6">
                  <p className="eyebrow text-[0.62rem]">Evidence</p>
                  <p className="mt-3 text-sm leading-relaxed text-steel-300">
                    Pick any skill on the left. You&rsquo;ll see where it&rsquo;s used — case studies on this site, or repositories on GitHub you can read.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Evidence({ skill }: { skill: Skill }) {
  const projects = (skill.projects ?? []).map((slug) => getProject(slug)).filter((p) => p !== undefined);
  const repos = skill.repos ?? [];
  const none = projects.length === 0 && repos.length === 0;

  return (
    // A new key per skill remounts the card, so it swings in again (CSS .swing-in) each time a skill is picked.
    <div key={skill.name} className="swing-in surface-metal rounded-2xl p-6">
      <p className="eyebrow text-[0.62rem]">Where I&rsquo;ve used it</p>
      <p className="mt-2 font-display text-xl font-medium text-steel-50">{skill.name}</p>
      {none ? (
        <p className="mt-3 text-sm leading-relaxed text-steel-400">
          Learned through coursework and practice; not yet used in a project shown here.
        </p>
      ) : (
        <ul className="mt-4 space-y-1">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link to={`/work/${p.slug}`} className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2 -mx-2 text-sm text-steel-100 hover:bg-white/[0.04]">
                <span>
                  {p.title}
                  <span className="ml-2 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-steel-500">Case study</span>
                </span>
                <Icon name="arrowRight" className="size-4 text-steel-400 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
          {repos.map((r) => (
            <li key={r}>
              <a
                href={`${profile.links.github}/${r}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2 -mx-2 text-sm text-steel-100 hover:bg-white/[0.04]"
              >
                <span className="flex items-center gap-2">
                  <Icon name="github" className="size-3.5 text-steel-400" />
                  {r}
                </span>
                <Icon name="arrowUpRight" className="size-4 text-steel-400" />
                <span className="sr-only"> (GitHub, opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
