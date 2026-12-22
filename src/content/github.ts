import type { FeaturedRepo } from "./types";

// ──────────────────────────────────────────────────────────────────────
// GITHUB — curated repositories shown in the GitHub section.
// Descriptions are written from the code itself. Language, last-updated date
// and stars are loaded live from the GitHub API (with a build-time snapshot
// as fallback), so they never go stale or get invented.
// ──────────────────────────────────────────────────────────────────────

export const featuredRepos: FeaturedRepo[] = [
  {
    repo: "Tech-Talk-Memtor-Main",
    description:
      "Tech Talk Mentor (team project, in development): AI-assisted interview evaluation. Records and transcribes answers and scores them with Gemini, OpenAI or Ollama, on a React front end and an Express + TypeScript API with PostgreSQL (Prisma), Redis and Socket.IO.",
    tags: ["React", "Express", "PostgreSQL", "LLM APIs"], // "Docker" hidden for now (11 Dec 2026)
  },
  {
    repo: "StockVerse-AI",
    description:
      "NSE stock dashboard with Yahoo Finance data and a FastAPI ML service. Trains per-stock Random Forest models offline; the served API falls back to a Ridge / technical-indicator model when no trained model is present.",
    tags: ["React", "Express", "FastAPI", "scikit-learn", "MongoDB"],
  },
  {
    repo: "Inventory-Management-V1",
    description:
      "ProStock: role-based inventory and ordering in PHP and MySQL with transactional checkout, Chart.js analytics and CSV/Excel/PDF reports.",
    tags: ["PHP", "MySQL", "PDO", "Chart.js"],
  },
  {
    repo: "conference-management-tool",
    description:
      "Conference submissions and reviews: React with an Express + MongoDB API, Cloudinary uploads, Razorpay payments and a schema-validated Gemini paper classifier.",
    tags: ["React", "Express", "MongoDB", "Gemini", "Jest"],
  },
  {
    repo: "Jarvis",
    description:
      "Windows desktop assistant (Tauri + React) with a local FastAPI service: LLM chat through Ollama or OpenAI, multi-agent task orchestration, local Whisper speech-to-text and OCR.",
    tags: ["Tauri", "FastAPI", "Ollama", "Whisper"],
  },
  {
    repo: "Ai-Project",
    description:
      "Classroom attendance with face recognition: OpenCV detection, hand-written LBP features in NumPy and scikit-learn nearest-neighbour matching, served by FastAPI.",
    tags: ["OpenCV", "NumPy", "scikit-learn", "FastAPI"],
  },
  {
    repo: "Smart-Interview-Plateform",
    description:
      "Smart Interview Platform (completed): a Next.js + TypeScript front end for choosing an interview and taking it as a timed session, with dashboard, analytics and report screens on mock data.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Chart.js"],
  },
];

/**
 * Repositories never shown anywhere in the GitHub section (language stats, "Recently pushed",
 * "Latest public activity"): empty or not representative ones, the profile README repo, and
 * internship task repos, which never go on the portfolio. Matched without case.
 */
export const excludedRepos = [
  "readme",
  "CloneRepo",
  "VarshaSetu",
  "Smart-Ecommerce-Web",
  "khetastra-main",
  "Vehical",
  "gandhivr",
  // internship tasks: keep off the portfolio
  "datheon",
  "dynamic-task-tracker",
  "weather-telemetry-app",
  "ecommerce-product-catalog",
];

const excluded = new Set(excludedRepos.map((r) => r.toLowerCase()));
export const isExcludedRepo = (name: string) => excluded.has(name.toLowerCase());
