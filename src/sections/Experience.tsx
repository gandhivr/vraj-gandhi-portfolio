import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { activities, activityGroups, timeline } from "../content/experience";
import type { Activity, TimelineItem, TimelineKind } from "../content/types";
import { SectionHeading } from "../components/ui/SectionHeading";
import { RevealLi } from "../components/ui/Reveal";
import { Dialog } from "../components/ui/Dialog";
import { Icon } from "../components/ui/Icon";

interface Cert {
  title: string;
  src: string;
}

type OpenCert = (c: Cert) => void;

function CertificateButton({ title, src, onOpen }: Cert & { onOpen: OpenCert }) {
  return (
    <button
      type="button"
      onClick={() => onOpen({ title, src })}
      aria-haspopup="dialog"
      className="inline-flex items-center gap-1.5 text-sm text-steel-200 hover:text-white"
    >
      <Icon name="file" className="size-3.5" /> View certificate
      <span className="sr-only">: {title}</span>
    </button>
  );
}

const timelineBlocks: { kind: TimelineKind; label: string }[] = [
  { kind: "experience", label: "Experience" },
  { kind: "education", label: "Education" },
];

export function Experience() {
  const items = timeline.filter((t) => t.published);
  const acts = activities.filter((a) => a.published);
  const groups = activityGroups
    .map((g) => ({ ...g, items: acts.filter((a) => g.kinds.includes(a.kind)) }))
    .filter((g) => g.items.length > 0);
  const [cert, setCert] = useState<Cert | null>(null);

  return (
    <section id="experience" aria-labelledby="experience-title" className="defer-render relative border-t hairline py-24 [--defer-h:4740px] md:py-32 md:[--defer-h:3730px] lg:[--defer-h:2800px]">
      <div className="container-x">
        <SectionHeading
          id="experience-title"
          index="04"
          label="Experience & achievements"
          title={
            <>
              Learning by building, <span className="text-steel-400">in teams and on deadlines.</span>
            </>
          }
          description="Internships and studies first, then the hackathons and competitions I've entered, the masterclasses and academic events I've attended, my showcases and volunteering, and invitations I've received. Everything listed is participation — no awards are claimed."
        />

        {/* Experience and Education side by side (stacked on phones). The activities come in
            their own titled block below, so a hackathon is never read as part of the degree. */}
        <div className="grid gap-16 md:grid-cols-2 md:gap-12">
          {timelineBlocks.map((block) => {
            const blockItems = items.filter((t) => t.kind === block.kind);
            if (blockItems.length === 0) return null;
            return (
              <div key={block.kind}>
                <h3 className="eyebrow mb-8">{block.label}</h3>
                <TimelineRail>
                  {blockItems.map((item, i) => (
                    <TimelineEntry key={`${item.title}-${item.org}`} item={item} delay={i * 0.06} onOpenCert={setCert} />
                  ))}
                </TimelineRail>
              </div>
            );
          })}
        </div>

        {groups.length > 0 && (
          <div className="mt-20 border-t hairline pt-14 md:mt-24 md:pt-16">
            <h3 className="font-display text-2xl font-semibold tracking-tight text-steel-50 md:text-3xl">Hackathons &amp; activities</h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-steel-400">
              Events I&rsquo;ve taken part in, attended or volunteered at. All of it is participation; no awards are claimed.
            </p>
            {/* Two columns on wide screens, in content order: hackathons | masterclasses, then showcases | invitations */}
            <div className="mt-12 grid items-start gap-16 lg:grid-cols-2 lg:gap-x-16">
              {groups.map((group) => (
                <ActivityGroupBlock key={group.label} label={group.label} items={group.items} onOpenCert={setCert} />
              ))}
            </div>
          </div>
        )}
      </div>

      <Dialog open={cert !== null} onClose={() => setCert(null)} title={cert ? `Certificate — ${cert.title}` : "Certificate"}>
        {cert && <CertificateView src={cert.src} title={cert.title} />}
      </Dialog>
    </section>
  );
}

/**
 * The timeline's vertical line "draws" itself in a blue-to-violet glow as you scroll
 * down it (.rail-draw: a CSS scroll-driven animation, no JavaScript). The rail sits
 * beside the <ol> (not inside it), so the list stays valid.
 */
function TimelineRail({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-white/[0.1]" />
      <span
        aria-hidden="true"
        className="rail-draw absolute inset-y-0 left-0 w-px origin-top bg-gradient-to-b from-volt-400 via-iris-400 to-volt-400/20 shadow-[0_0_12px_rgb(95_147_255/0.6)]"
      />
      <ol className="relative pl-8">{children}</ol>
    </div>
  );
}

function ActivityGroupBlock({ label, items, onOpenCert }: { label: string; items: Activity[]; onOpenCert: OpenCert }) {
  return (
    <div>
      <h3 className="eyebrow mb-6">{label}</h3>
      <ul className="border-t hairline">
        {items.map((a, i) => (
          <ActivityEntry key={a.title} activity={a} delay={i * 0.04} onOpenCert={onOpenCert} />
        ))}
      </ul>
    </div>
  );
}

function TimelineEntry({ item, delay, onOpenCert }: { item: TimelineItem; delay: number; onOpenCert: OpenCert }) {
  return (
    <RevealLi delay={delay} className="relative list-none pb-12 last:pb-0">
      <span
        aria-hidden="true"
        className={`absolute -left-[36px] top-1.5 size-[9px] rounded-full border ${
          item.kind === "experience"
            ? "border-volt-400 bg-volt-500/40 shadow-[0_0_0_4px_rgb(61_123_255/0.12),0_0_14px_rgb(95_147_255/0.55)]"
            : "border-iris-400 bg-iris-500/40 shadow-[0_0_0_4px_rgb(138_107_255/0.12),0_0_14px_rgb(164_140_255/0.55)]"
        }`}
      />
      {item.period && <p className="font-mono text-xs text-steel-400">{item.period}</p>}
      <h4 className={`font-display text-xl font-medium text-steel-50 ${item.period ? "mt-2" : ""}`}>{item.title}</h4>
      <p className="mt-1 text-sm text-steel-300">
        {item.org}
        {item.location ? ` · ${item.location}` : ""}
      </p>
      {item.note && <p className="mt-2 font-mono text-xs text-volt-300">{item.note}</p>}
      {item.points.length > 0 && (
        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-steel-400">
          {item.points.map((pt) => (
            <li key={pt} className="flex gap-3">
              <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-steel-500" />
              {pt}
            </li>
          ))}
        </ul>
      )}
      {item.certificate && (
        <div className="mt-4">
          <CertificateButton title={`${item.title}, ${item.org}`} src={item.certificate} onOpen={onOpenCert} />
        </div>
      )}
    </RevealLi>
  );
}

function ActivityEntry({ activity: a, delay, onOpenCert }: { activity: Activity; delay: number; onOpenCert: OpenCert }) {
  return (
    <RevealLi delay={delay} className="grid list-none gap-2 border-b hairline py-5 sm:grid-cols-12 sm:gap-6">
      <span className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-volt-300 sm:col-span-3 sm:pt-1">{a.kind}</span>
      <div className="sm:col-span-9">
        <p className="font-display text-lg font-medium text-steel-50">{a.title}</p>
        {(a.org || a.date) && (
          <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-steel-400">
            {a.org && <span>{a.org}</span>}
            {a.date && <span className="font-mono text-xs leading-5 text-steel-500">{a.date}</span>}
          </p>
        )}
        <p className="mt-1.5 text-sm leading-relaxed text-steel-400">{a.detail}</p>
        {(a.link || a.certificate) && (
          <div className="mt-3 flex flex-wrap gap-4 text-sm">
            {a.link &&
              (a.link.href.startsWith("/") ? (
                <Link to={a.link.href} className="inline-flex items-center gap-1.5 text-steel-200 hover:text-white">
                  {a.link.label} <Icon name="arrowRight" className="size-3.5" />
                </Link>
              ) : (
                <a href={a.link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-steel-200 hover:text-white">
                  {a.link.label} <Icon name="arrowUpRight" className="size-3.5" />
                </a>
              ))}
            {a.certificate && <CertificateButton title={a.title} src={a.certificate} onOpen={onOpenCert} />}
          </div>
        )}
      </div>
    </RevealLi>
  );
}

function CertificateView({ src, title }: { src: string; title: string }) {
  const isPdf = src.toLowerCase().endsWith(".pdf");
  return (
    <div className="p-4">
      {isPdf ? (
        <iframe src={src} title={`Certificate: ${title}`} className="h-[70dvh] w-full rounded-lg bg-white" />
      ) : (
        <img src={src} alt={`Certificate: ${title}`} decoding="async" className="mx-auto h-auto max-h-[72dvh] w-auto max-w-full rounded-lg" />
      )}
      <p className="mt-3 text-right text-sm">
        <a href={src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-steel-300 hover:text-white">
          Open in a new tab <Icon name="arrowUpRight" className="size-3.5" />
        </a>
      </p>
    </div>
  );
}
