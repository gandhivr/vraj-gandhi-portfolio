import type { SkillGroup } from "./types";

// ──────────────────────────────────────────────────────────────────────
// SKILLS — no percentages or progress bars. Each skill links to the
// projects or repositories where it is actually used, so a recruiter can
// check the evidence. Skills without evidence are labelled honestly.
//   projects: slugs from projects.ts      repos: GitHub repository names
//
// Only list technologies you can comfortably explain in an interview.
// Groups appear in this order (two columns on wide screens).
// ──────────────────────────────────────────────────────────────────────

export const skillGroups: SkillGroup[] = [
  {
    id: "programming",
    label: "Programming",
    skills: [
      { name: "Python", projects: ["agro-ai-assistant"], repos: ["StockVerse-AI", "Ai-Project", "Jarvis"] },
      { name: "C" },
      { name: "C++" },
      { name: "Java" },
      { name: "JavaScript", projects: ["inventory-management-system"] },
    ],
  },
  {
    id: "ai",
    label: "AI/ML",
    layer: "intelligence",
    skills: [
      { name: "NumPy", repos: ["StockVerse-AI", "Ai-Project"] },
      { name: "Pandas", repos: ["StockVerse-AI"] },
      { name: "Matplotlib" },
      { name: "Scikit-learn", repos: ["StockVerse-AI", "Ai-Project"] },
      { name: "ML fundamentals", projects: ["agro-ai-assistant"], repos: ["StockVerse-AI", "Ai-Project"] },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    layer: "interface",
    skills: [
      { name: "HTML", projects: ["inventory-management-system"] },
      { name: "CSS", projects: ["inventory-management-system", "greenride-ai"] },
      {
        name: "React",
        projects: ["agro-ai-assistant", "greenride-ai", "spendwise-ai", "tech-talk-mentor", "smart-interview-platform"],
        repos: ["StockVerse-AI", "conference-management-tool"],
      },
      { name: "TypeScript", projects: ["greenride-ai", "tech-talk-mentor", "smart-interview-platform"], repos: ["conference-management-tool"] },
      { name: "Tailwind CSS", projects: ["greenride-ai", "spendwise-ai", "tech-talk-mentor", "smart-interview-platform"], repos: ["StockVerse-AI"] },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    layer: "logic",
    skills: [
      { name: "Node.js", projects: ["greenride-ai", "spendwise-ai", "tech-talk-mentor"], repos: ["StockVerse-AI", "conference-management-tool"] },
      { name: "Express.js", projects: ["greenride-ai", "spendwise-ai", "tech-talk-mentor"], repos: ["StockVerse-AI", "conference-management-tool"] },
      { name: "PHP", projects: ["inventory-management-system"] },
      { name: "Laravel" },
    ],
  },
  {
    id: "database",
    label: "Databases",
    layer: "data",
    skills: [
      { name: "MySQL", projects: ["inventory-management-system"] },
      { name: "MongoDB", projects: ["greenride-ai"], repos: ["StockVerse-AI", "conference-management-tool"] },
      { name: "PostgreSQL", projects: ["spendwise-ai", "tech-talk-mentor"] },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    skills: [
      { name: "Git" },
      { name: "GitHub" },
      { name: "VS Code" },
      // Hidden for now at Vraj's request (11 Dec 2026). To show them again, remove the "//".
      // Docker also appears in Tech Talk Mentor (projects.ts) and its GitHub card (github.ts): search for "Docker".
      // { name: "Postman" },
      // { name: "Docker", projects: ["tech-talk-mentor"] },
    ],
  },
];
