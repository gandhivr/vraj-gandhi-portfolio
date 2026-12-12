// ──────────────────────────────────────────────────────────────────────
// PROFILE — identity, links and the About section.
// Search this folder for "TODO(vraj)" to find details only you can supply.
// ──────────────────────────────────────────────────────────────────────

export const profile = {
  name: "Vraj Gandhi",
  initials: "VG",
  title: "Aspiring AI/ML Engineer & Full Stack Developer",
  roles: ["AI/ML Engineer", "Full Stack Developer"],
  targetRoles: ["AI/ML Engineer", "Full Stack Developer", "Software Developer", "Junior AI Engineer"],
  brand: "Engineering Intelligence. Building What's Next.",
  supporting:
    "I build intelligent applications and scalable digital experiences by combining software engineering, AI and creative problem-solving.",
  intro:
    "I build intelligent applications and modern software experiences using AI, machine learning and full-stack technologies.",
  location: "Ahmedabad, Gujarat, India",
  education: {
    degree: "BSc Information Technology",
    school: "LJ University",
    period: "2024 – 2028",
    // Latest OFFICIAL result only — update when the Semester 5 result is declared.
    // Set to undefined to hide it. Never estimate.
    result: "CGPI 8.58 · after Semester 4" as string | undefined,
  },
  // Shown in the hero's at-a-glance row. Keep it in step with experience.ts.
  latestInternship: "Website Management & Admissions Intern · LJ University",
  // Status pill in the hero. Make it specific when you can, e.g.
  // "Open to internships from Jan 2027". undefined = no pill.
  availability: "Open to opportunities" as string | undefined,
  spokenLanguages: ["English", "Hindi", "Gujarati"],
  email: "vrajgandhi.tech@gmail.com",
  links: {
    github: "https://github.com/gandhivr",
    githubUser: "gandhivr",
    linkedin: "https://www.linkedin.com/in/vraj-gandhi-aiml-and-full-stack-developer",
  },
  resume: {
    href: "/resume/Vraj_Gandhi_Resume.pdf",
    fileName: "Vraj_Gandhi_Resume.pdf",
  },
  portrait: {
    src: "/images/portrait-720.webp",
    srcSet: "/images/portrait-480.webp 480w, /images/portrait-720.webp 720w",
    width: 720,
    height: 900,
    alt: "Portrait of Vraj Gandhi",
  },
};

export const about = {
  heading: "Software that solves a specific problem for specific people.",
  paragraphs: [
    "I'm Vraj, a BSc IT student at LJ University in Ahmedabad. I like starting from a real situation, like students commuting to campus alone, farmers who need quick crop advice or a small business tracking stock and orders, and building the software that makes it easier.",
    "Most of my work so far is full-stack: React and TypeScript on the front end; Node.js, Express and PHP on the back end; MongoDB, MySQL and PostgreSQL for data. On Agro AI Assistant, which I built on my own, I also selected the datasets and trained the models for leaf-disease prediction and onion grading.",
    "I'm now going deeper into machine learning with Python, NumPy, Pandas and scikit-learn, and learning how to take a model from a notebook to a reliable API. My goal is to grow into an AI/ML engineer who can also build and ship the product around the model.",
  ],
  facts: [
    { label: "Based in", value: "Ahmedabad, India" },
    { label: "Studying", value: "BSc IT · LJ University · 2024–2028" },
    { label: "Internship", value: "Website Management & Admissions · LJ University" },
    { label: "Focus", value: "AI/ML + full-stack web development" },
    { label: "Hackathons", value: "Participant · team lead experience" },
    { label: "Languages", value: "English, Hindi, Gujarati" },
  ],
};
