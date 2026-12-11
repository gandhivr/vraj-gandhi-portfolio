// Shared content types. Every fact shown on the site lives in src/content/*.ts,
// so editing the portfolio never requires touching components.
// Empty or missing optional fields are simply not rendered — no placeholders.

export type Tone = "live" | "source" | "prototype" | "progress" | "muted";

export interface Image {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Optional responsive variants, e.g. "/projects/x-720.webp 720w, /projects/x.webp 1440w". */
  srcSet?: string;
  caption?: string;
}

export interface ArchNode {
  label: string;
  detail?: string;
}

export interface ArchLayer {
  name: string;
  nodes: ArchNode[];
}

export interface Architecture {
  layers: ArchLayer[];
  /** Label for the connection between layer i and layer i+1 (length = layers - 1). */
  links: string[];
  caption?: string;
}

export interface Feature {
  title: string;
  detail: string;
}

export interface Decision {
  title: string;
  detail: string;
}

export interface Challenge {
  challenge: string;
  solution: string;
}

export interface Source {
  label: string;
  href?: string;
}

export interface Project {
  slug: string;
  /** Hidden from the site until set to true (use for drafts missing verified details). */
  published: boolean;
  featured: boolean;
  order: number;
  title: string;
  tagline: string;
  summary: string;
  status: { label: string; tone: Tone };
  /** "completed" (default) or "ongoing". Ongoing projects label their live link "Live preview". Order comes from `order`. */
  stage?: "completed" | "ongoing";
  /** e.g. "Team project", "HackTheSpring '26 · GEC Gandhinagar" */
  context?: string;
  /** Your role. Leave undefined until confirmed. */
  role?: string;
  year?: string;
  stack: { group: string; items: string[] }[];
  /** Short tags used in lists. */
  tags: string[];
  links: {
    live?: string;
    github?: string;
    /** Extra links, e.g. API docs or a second repository. Paths starting with "/" open inside the site. */
    extra?: { label: string; href: string }[];
    /** Shown instead of a GitHub button, e.g. "Private repository". */
    repoNote?: string;
    /** Short note under the live link, e.g. that a free-tier server needs a moment to wake up. */
    liveNote?: string;
  };
  cover?: Image;
  /** Shown in the case study and listing when there is no screenshot. */
  dataModel?: { title: string; items: string[] };
  caseStudy: {
    overview: string;
    problem?: string;
    solution?: string;
    features?: Feature[];
    planned?: string[];
    architecture?: Architecture;
    contribution?: string[];
    decisions?: Decision[];
    challenges?: Challenge[];
    gallery?: Image[];
    future?: string[];
    sources?: Source[];
  };
}

export interface SkillGroup {
  id: "ai" | "frontend" | "backend" | "database" | "programming" | "tools";
  label: string;
  /** Maps to a layer of the 3D stack in the hero, if any. */
  layer?: "interface" | "intelligence" | "logic" | "data";
  skills: Skill[];
}

export interface Skill {
  name: string;
  /** Slugs of published projects that use this skill (links to case studies). */
  projects?: string[];
  /** GitHub repository names that use this skill (links to the repo). */
  repos?: string[];
}

export type TimelineKind = "experience" | "education";

export interface TimelineItem {
  published: boolean;
  kind: TimelineKind;
  title: string;
  org: string;
  /** e.g. "Aug 2026 – Present". Hidden when empty. */
  period: string;
  location?: string;
  points: string[];
  /** e.g. "CGPI 8.58 · after Semester 4". Only official results. */
  note?: string;
  /** Path under /public, e.g. "/certificates/internship.webp". Adds a "View certificate" button. */
  certificate?: string;
}

export type ActivityKind =
  | "Hackathon"
  | "Competition"
  | "Masterclass"
  | "Workshop"
  | "Seminar"
  | "Event"
  | "Certification"
  | "Showcase"
  | "Volunteering"
  /** Invitations are not awards; they get their own group and never count as hackathons. */
  | "Invitation";

/** A heading in the Experience section; activities are placed in the first group that lists their kind. */
export interface ActivityGroup {
  label: string;
  kinds: ActivityKind[];
}

export interface Activity {
  published: boolean;
  kind: ActivityKind;
  title: string;
  org?: string;
  date?: string;
  detail: string;
  /** Path under /public, e.g. "/certificates/daiict-hackathon.pdf" or ".jpg". */
  certificate?: string;
  link?: { label: string; href: string };
}

export interface FeaturedRepo {
  repo: string;
  description: string;
  tags: string[];
}
