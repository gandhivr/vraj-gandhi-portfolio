import type { Activity, ActivityGroup, TimelineItem } from "./types";

// ──────────────────────────────────────────────────────────────────────
// EXPERIENCE & ACHIEVEMENTS
// Participation only — no awards or positions are claimed. If you won or
// led something, add it with proof (certificate) and it will be shown.
// TODO(vraj): you have led hackathon teams — say which event(s) and add
// "Team lead" to that activity's detail.
//
// Certificates: put the file in /public/certificates/ (PDF, JPG, PNG or WebP)
// and set `certificate: "/certificates/<file>"`. A "View certificate" button
// appears automatically; without a file, no button is shown.
// ──────────────────────────────────────────────────────────────────────

export const timeline: TimelineItem[] = [
  {
    // Hidden 12 Dec 2026 at Vraj's request: the internship was completed, but Datheon asks for
    // payment for the certificate, so it isn't shown (also removed from the resume and GitHub README).
    // To show it again: get the certificate, add it as `certificate`, and set published: true.
    published: false,
    kind: "experience",
    // From the offer letter (Ref DT/HR-INT/2026/HC9LJ): 4 weeks, starting 15 Oct 2026, fully remote.
    title: "Full Stack Web Development Intern",
    org: "Datheon · AI Systems & Automation Studio",
    period: "Oct 2026 – Nov 2026",
    location: "Remote",
    points: [
      "Four-week virtual, project-based industrial program in full-stack web development.",
      "Structured development tasks built to industry practices and published to a public GitHub repository.",
      "Focus on clean code, modular documentation and real-world system integrations.",
    ],
  },
  {
    published: true,
    kind: "experience",
    // Title describes the work on the certificate, which names no designation.
    // TODO(vraj): replace it if you had an official job title.
    title: "Intern, Website Management & Admissions",
    org: "LJ University",
    period: "Apr 2026 – Aug 2026",
    location: "Ahmedabad",
    points: [
      "Contributed to website management for LJ University: website content updates and backend support.",
      "Assisted with admission-related activities and the admissions process at LJ Institute of Computer Applications (LJICA).",
      "Helped keep the university's online presence and admission operations running smoothly.",
    ],
    certificate: "/certificates/lj-university-internship.webp",
  },
  {
    published: true,
    kind: "education",
    title: "BSc Information Technology",
    org: "LJ University",
    period: "2024 – 2028",
    location: "Ahmedabad",
    points: ["Coursework and projects across programming, web development, databases and AI."],
    // Latest official result. Update after the Semester 5 result is declared.
    note: "CGPI 8.58 · after Semester 4",
  },
];

// Groups in the "Hackathons & activities" block, below Experience and Education, in this order.
// Each activity appears under the group that lists its `kind`.
export const activityGroups: ActivityGroup[] = [
  { label: "Hackathons & competitions", kinds: ["Hackathon", "Competition"] },
  { label: "Masterclasses & academic events", kinds: ["Masterclass", "Workshop", "Seminar", "Event", "Certification"] },
  { label: "Showcases & volunteering", kinds: ["Showcase", "Volunteering"] },
  // Invitations are listed apart from everything else: they are not awards or wins.
  { label: "Invitations", kinds: ["Invitation"] },
];

export const activities: Activity[] = [
  {
    published: true,
    kind: "Competition",
    title: "ARENA 2026 Techathon",
    org: "IMS Ahmedabad",
    date: "8 Aug 2026",
    detail: "Took part in the ARENA 2026 Techathon, a technical competition organised by IMS Ahmedabad, and received feedback from the judges.",
    certificate: "/certificates/arena-2026-techathon-ims.webp",
  },
  {
    published: true,
    kind: "Masterclass",
    title: "Ethical Hacking Masterclass",
    org: "Cydenium",
    date: "Completed 28 Jul 2026",
    detail: "Completed Cydenium's Ethical Hacking Masterclass, covering the fundamentals of cybersecurity.",
    certificate: "/certificates/ethical-hacking-masterclass-cydenium.webp",
  },
  {
    published: true,
    kind: "Masterclass",
    title: "Smart AI, Safe AI: Responsible Use in the Digital Age",
    org: "Ganpat University · Department of Computer Science",
    date: "29 May 2026",
    detail: "Took part in a masterclass on using AI responsibly, hosted by Ganpat University's Department of Computer Science.",
    certificate: "/certificates/smart-ai-safe-ai-ganpat-university.webp",
  },
  {
    published: true,
    kind: "Hackathon",
    title: "Tic Tech Toe '26",
    org: "IEEE SB DAIICT · Dhirubhai Ambani University",
    date: "10–12 Apr 2026",
    detail: "Worked on Talent Intelligence System, an AI-powered talent analysis and recommendation solution.",
    certificate: "/certificates/tic-tech-toe-2026-daiict.webp",
  },
  {
    published: true,
    kind: "Hackathon",
    title: "HackTheSpring '26 (Hack.X)",
    org: "Government Engineering College, Gandhinagar",
    date: "20–21 Feb 2026",
    detail:
      "Built Agro AI Assistant end to end and presented it at the hackathon. It's an AI assistant for crop health, crop advice and market prices, now live as Khetastra AI.",
    certificate: "/certificates/hackthespring-2026-gec-gandhinagar.webp",
    link: { label: "Read the case study", href: "/work/agro-ai-assistant" },
  },
  {
    published: true,
    kind: "Hackathon",
    title: "Bharatiya Antariksh Hackathon 2026",
    org: "ISRO · powered by Hack2skill",
    date: "2026",
    detail: "Took part in the national space hackathon presented by the Indian Space Research Organisation (ISRO) and submitted an idea.",
    certificate: "/certificates/bharatiya-antariksh-hackathon-2026.webp",
  },
  {
    published: true,
    kind: "Showcase",
    title: "LJ Innovation Village 2026",
    org: "LJ University",
    date: "2026",
    detail:
      "Showcased an IoT-based Alcohol Detection and Vehicle Locking System for road safety, representing LJ Institute of Computer Applications.",
    certificate: "/certificates/lj-innovation-village-2026.webp",
  },
  {
    published: true,
    kind: "Hackathon",
    title: "Hackovate LJ 2025",
    org: "LJites' Fetialis Aevum (LFA) · LJK University",
    date: "2025",
    detail: "With team Dynamic Developers, developed IAF Human Management System, a solution for personnel and resource management.",
    certificate: "/certificates/hackovate-lj-2025.webp",
  },
  {
    published: true,
    kind: "Volunteering",
    title: "ICRAECA-2025 International Conference",
    org: "LJ School of Computer Applications · IFERP Academy",
    date: "24–25 Jan 2025",
    detail:
      "Volunteered at the 2nd International Conference on Recent Advances in Engineering and Computer Applications, organised by LJ School of Computer Applications, LJ University, with IFERP Academy.",
    certificate: "/certificates/icraeca-2025-volunteer.webp",
  },
  {
    published: true,
    kind: "Event",
    title: "AI, Data Analytics & Strategy Management event",
    org: "Adani University",
    detail: "Took part in an event covering artificial intelligence, data analytics and strategy management.",
  },

  // ── Invitations (not awards) ──
  // TODO(vraj): say what each invitation was for (e.g. "Invited to attend the ceremony") and add the
  // invitation letter or email as `certificate` if you have one.
  {
    published: true,
    kind: "Invitation",
    title: "Dewang Mehta IT Awards 2026",
    detail: "Received an invitation in connection with the Dewang Mehta IT Awards 2026.",
  },
  {
    published: true,
    kind: "Invitation",
    title: "Maverick Effect AI Challenge 2026",
    detail: "Received an invitation in connection with the Maverick Effect AI Challenge 2026.",
  },
];
