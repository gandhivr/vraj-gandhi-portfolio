import { about, profile } from "../content/profile";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Reveal } from "../components/ui/Reveal";

export function About() {
  const facts = profile.education.result ? [...about.facts, { label: "Latest result", value: profile.education.result }] : about.facts;
  return (
    <section id="about" aria-labelledby="about-title" className="defer-render relative border-t hairline py-24 [--defer-h:1430px] md:py-32 md:[--defer-h:1010px] lg:[--defer-h:620px]">
      <div className="container-x">
        <SectionHeading id="about-title" label="About" title={about.heading} align="left" />

        {/* The photo is in the hero (first screen), so About is text and facts only. */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <div className="max-w-2xl space-y-5 text-[1.05rem] leading-relaxed text-steel-300">
              {about.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </Reveal>

          <dl className="grid content-start border-t hairline sm:grid-cols-2 lg:col-span-5">
            {facts.map((f, i) => (
              <Reveal key={f.label} delay={0.06 + i * 0.05} className="border-b hairline py-4 sm:pr-6">
                <dt className="eyebrow">{f.label}</dt>
                <dd className="mt-1.5 text-sm text-steel-100">{f.value}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

