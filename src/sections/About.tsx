import { about, profile } from "../content/profile";
import { SectionHeading } from "../components/ui/SectionHeading";
import { Reveal } from "../components/ui/Reveal";
import { Tilt } from "../components/ui/Tilt";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="defer-render relative border-t hairline py-24 [--defer-h:1900px] md:py-32 md:[--defer-h:1520px] lg:[--defer-h:930px]">
      <div className="container-x">
        <SectionHeading id="about-title" label="About" title={about.heading} align="left" />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <Tilt rounded="rounded-2xl" max={8} depth touchScroll className="mx-auto max-w-sm lg:mx-0">
              <Portrait />
            </Tilt>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-8">
            <div className="max-w-2xl space-y-5 text-[1.05rem] leading-relaxed text-steel-300">
              {about.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>

            <dl className="mt-10 grid max-w-2xl border-t hairline sm:grid-cols-2">
              {about.facts.map((f) => (
                <div key={f.label} className="border-b hairline py-4 sm:pr-6">
                  <dt className="eyebrow">{f.label}</dt>
                  <dd className="mt-1.5 text-sm text-steel-100">{f.value}</dd>
                </div>
              ))}
              {profile.education.result && (
                <div className="border-b hairline py-4 sm:pr-6">
                  <dt className="eyebrow">Latest result</dt>
                  <dd className="mt-1.5 text-sm text-steel-100">{profile.education.result}</dd>
                </div>
              )}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}


/** Portrait in a metal "lab badge" frame with viewfinder corner marks. */
function Portrait() {
  const p = profile.portrait;
  const corner = "absolute size-4 border-volt-300/70";
  return (
    <figure className="surface-metal mx-auto max-w-sm rounded-2xl p-3 lg:mx-0">
      <div className="relative overflow-hidden rounded-xl bg-ink-800">
        <img
          src={p.src}
          srcSet={p.srcSet}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 384px, 90vw"
          alt={p.alt}
          width={p.width}
          height={p.height}
          loading="lazy"
          decoding="async"
          className="block aspect-[4/5] w-full object-cover [filter:saturate(0.85)_contrast(1.04)]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-900/50 via-transparent to-transparent" />
        <span aria-hidden="true" className={`${corner} left-3 top-3 border-l border-t`} />
        <span aria-hidden="true" className={`${corner} right-3 top-3 border-r border-t`} />
        <span aria-hidden="true" className={`${corner} bottom-3 left-3 border-b border-l`} />
        <span aria-hidden="true" className={`${corner} bottom-3 right-3 border-b border-r`} />
      </div>
      <figcaption className="flex items-center justify-between px-1 pb-1 pt-3 text-sm text-steel-400">
        <span className="text-steel-200">{profile.name}</span>
        <span>BSc IT, LJ University</span>
      </figcaption>
    </figure>
  );
}
