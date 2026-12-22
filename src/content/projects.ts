import type { Project } from "./types";

// ──────────────────────────────────────────────────────────────────────
// PROJECTS — every claim below was checked against the live app, its public
// API docs or the GitHub repository (see `sources` on each project).
//
// Rules for editing:
//  • Never add numbers (users, accuracy, speed) you cannot prove.
//  • Sections you leave empty are hidden on the site — no placeholders.
//  • `published: false` keeps a draft off the site until it is ready.
// ──────────────────────────────────────────────────────────────────────

export const projects: Project[] = [
  // ────────────────────────────────────────────────────────────────────
  {
    slug: "greenride-ai",
    published: true,
    featured: true,
    order: 2,
    title: "GreenRide.AI",
    tagline: "Smart campus ride-sharing for LJ University, connecting students who travel in similar directions.",
    summary:
      "A team project in development for LJ University, built to encourage shared transport between students heading the same way. A working build is already live, with verified sign-up, student-focused ride workflows and ride matching by a match score. I have also been discussing the project with the university Director.",
    status: { label: "In development", tone: "progress" },
    stage: "ongoing",
    context: "Team project · LJ University",
    role: "Full-stack developer",
    stack: [
      { group: "Frontend", items: ["React", "TypeScript", "Tailwind CSS", "Leaflet + OpenStreetMap"] },
      { group: "Backend", items: ["Node.js", "Express", "Socket.IO", "JWT auth"] },
      { group: "Data & services", items: ["MongoDB", "Mongoose", "Cloudinary", "OSRM routing"] },
      { group: "Deployment", items: ["Vercel (web)", "Render (API)"] },
    ],
    tags: ["React", "TypeScript", "Node.js", "MongoDB", "Socket.IO", "Leaflet"],
    links: {
      live: "https://greenride-ai.vercel.app",
      repoNote: "Source code is private",
      liveNote: "Free hosting: the server can take about a minute to wake up on the first visit.",
    },
    cover: {
      src: "/projects/greenride-home.webp",
      srcSet: "/projects/greenride-home-720.webp 720w, /projects/greenride-home-1080.webp 1080w, /projects/greenride-home.webp 1440w",
      alt: "GreenRide.AI landing page: 'Campus rides, simplified together', with an example ride card showing pickup, drop, ETA and CO₂ saved.",
      width: 1440,
      height: 900,
    },
    caseStudy: {
      overview:
        "GreenRide.AI is a smart campus ride-sharing platform being developed for LJ University. Its goal is to connect students travelling in similar directions and encourage shared transport: drivers offer seats on routes they already travel, riders find a ride that fits their route and time, and every account is verified before it can take part. I have been discussing the project with the university Director. It is still in development; the features below are in the build that is already deployed.",
      problem:
        "Many students and faculty travel to the same campus every day, often alone, and paying for fuel or cabs on their own. Sharing rides with strangers raises an obvious question: can I trust the person I'm riding with?",
      solution:
        "A closed, verified community. Only people with a college email can join, drivers' licence and vehicle documents are reviewed by an admin, and riders get ranked ride suggestions with live tracking and an SOS button during the trip.",
      features: [
        {
          title: "Verified accounts",
          detail: "Sign-up with a college email; drivers upload licence and vehicle papers, which an admin reviews before they can offer rides.",
        },
        {
          title: "Three role dashboards",
          detail: "Separate dashboards for students (riders), drivers and admins.",
        },
        {
          title: "Match score",
          detail:
            "Ride suggestions are ranked by a compatibility score that weighs route overlap, timing, trust score, ride history, safety filters and shared interests.",
        },
        {
          title: "Maps and routing",
          detail: "Leaflet maps on OpenStreetMap tiles, road routes from OSRM, and a list of Ahmedabad landmarks for pickup points.",
        },
        {
          title: "Live safety",
          detail: "Live GPS location during a ride and an SOS alert, delivered in real time over Socket.IO.",
        },
        {
          title: "Green Points",
          detail: "Riders and drivers earn Green Points, and the app tracks estimated CO₂ saved by sharing.",
        },
      ],
      architecture: {
        layers: [
          {
            name: "Client",
            nodes: [
              { label: "React + TypeScript SPA", detail: "Hosted on Vercel" },
              { label: "Leaflet map", detail: "OpenStreetMap tiles" },
            ],
          },
          {
            name: "API",
            nodes: [
              { label: "Express REST API", detail: "Hosted on Render" },
              { label: "Socket.IO server", detail: "Live location · SOS" },
              { label: "JWT auth + roles", detail: "Student · Driver · Admin" },
              { label: "Match-score service", detail: "Weighted rules" },
            ],
          },
          {
            name: "Data & services",
            nodes: [
              { label: "MongoDB", detail: "via Mongoose" },
              { label: "Cloudinary", detail: "Media uploads" },
              { label: "OSRM", detail: "Road routing" },
            ],
          },
        ],
        links: ["HTTPS · REST + WebSocket", "Mongoose · HTTP APIs"],
        caption: "Static front end on Vercel talking to an Express + Socket.IO API on Render.",
      },
      // TODO(vraj): optional — name specific features you built (e.g. a dashboard or flow) to make this more concrete.
      contribution: [
        "Working as a full-stack developer in the team building the platform.",
        "Helping develop the platform and its application workflows, with React and TypeScript on the front end, Node.js, Express and Socket.IO on the back end, MongoDB for data and Leaflet for maps.",
        "Discussing the project with the university Director as it is developed for LJ University.",
      ],
      decisions: [
        {
          title: "A transparent match score instead of a trained model",
          detail:
            "Matching is a weighted formula over route overlap, timing, trust and shared interests. Every suggestion can be traced back to its inputs, and it works from the first day without historical ride data.",
        },
        {
          title: "Open mapping stack",
          detail: "Leaflet, OpenStreetMap and OSRM provide maps and road routes without a paid maps API key.",
        },
        {
          title: "WebSockets for safety features",
          detail: "Live location and SOS alerts are pushed over Socket.IO instead of being polled, so updates arrive as they happen.",
        },
      ],
      challenges: [
        {
          challenge: "Road routing calls are slow, and the public OSRM server limits request rates.",
          solution: "Computed routes are cached, so repeated searches between the same points don't call OSRM again.",
        },
        {
          challenge: "Riders need a reason to trust drivers they have never met.",
          solution:
            "Trust is layered: college-email sign-up, admin review of driver documents, a trust score in matching, and live GPS + SOS during the ride.",
        },
      ],
      gallery: [],
      future: [
        "Keep the API warm or move it to an always-on plan: on Render's free tier it took about 48 seconds to wake up from idle when tested.",
        "Publish the source code so reviewers can read the matching logic.",
      ],
      sources: [
        { label: "Live app: greenride-ai.vercel.app", href: "https://greenride-ai.vercel.app" },
        { label: "API health check: greenride-ai.onrender.com/health", href: "https://greenride-ai.onrender.com/health" },
      ],
    },
  },

  // ────────────────────────────────────────────────────────────────────
  {
    slug: "agro-ai-assistant",
    published: true,
    featured: true,
    order: 1,
    title: "Agro AI Assistant",
    tagline: "An agriculture AI platform: leaf-disease prediction, onion grading with price estimates and crop advice, in English, Hindi and Gujarati.",
    summary:
      "I developed the complete project on my own, from selecting datasets and training the models to building and deploying the app, and presented it at HackTheSpring '26, GEC Gandhinagar. It predicts leaf disease from a photo, grades onions and estimates their market price, recommends crops, and keeps farm records, mandi prices and government schemes in one place. Live as Khetastra AI.",
    status: { label: "Live", tone: "live" },
    stage: "completed",
    context: "Solo project · HackTheSpring '26",
    role: "Sole developer (datasets, model training, app and deployment)",
    year: "2026",
    // ML details below are documented in the live API's public OpenAPI descriptions.
    stack: [
      { group: "Frontend", items: ["React", "Vite", "Multilingual UI (EN · HI · GU)"] },
      { group: "Backend", items: ["Python", "FastAPI", "OTP + JWT auth"] },
      {
        group: "AI / ML",
        items: ["Leaf-disease detection (PyTorch / Gemini Vision)", "Onion grading (PyTorch · MobileNetV2)", "Crop recommendation (Random Forest)", "Multilingual AI chatbot"],
      },
      { group: "Deployment", items: ["Render (web + API)"] },
    ],
    // TODO(vraj): the resume mentions a multi-agent design. Add it here once you can point to the code.
    tags: ["Python", "Machine Learning", "FastAPI", "React"],
    links: {
      live: "https://agro-ai-assistant-t4f0.onrender.com/",
      extra: [{ label: "API docs (Swagger)", href: "https://agro-ai-backend-ln82.onrender.com/docs" }],
      repoNote: "Source code is not public",
      // The API sleeps on Render's free tier; a cold start took over a minute when tested on 2026-12-10.
      liveNote: "Free hosting: the AI features and API docs can take about a minute to wake up on the first visit.",
    },
    cover: {
      src: "/projects/agro-home.webp",
      srcSet: "/projects/agro-home-720.webp 720w, /projects/agro-home-1080.webp 1080w, /projects/agro-home.webp 1440w",
      alt: "Khetastra AI dashboard: 'Welcome, Farmer!' with modules for onion grading, disease detection and crop recommendation, and a language switcher for English, Hindi and Gujarati.",
      width: 1440,
      height: 900,
    },
    caseStudy: {
      overview:
        "Agro AI Assistant is an agriculture-focused AI platform for farmers. I developed the complete project individually (dataset selection, model training, the front end, the API and deployment) and presented it at HackTheSpring '26 (Hack.X) at Government Engineering College, Gandhinagar. It is deployed as Khetastra AI and combines leaf-disease prediction, onion grading with price estimates and crop recommendations with farm records and market and weather information.",
      problem:
        "Farmers often need quick answers. Is this leaf diseased? Which crop suits my soil? What is the mandi price today? But advice and information are spread across many places, and rarely in their own language.",
      solution:
        "One app with a single login: image-based disease detection and onion grading, crop recommendations from soil and climate inputs, farm and task tracking, mandi prices, weather and government schemes, with the interface available in English, Hindi and Gujarati.",
      features: [
        {
          title: "Leaf-disease prediction",
          detail: "Upload a leaf photo and a vision model (PyTorch, or Gemini Vision) predicts the disease, optionally using the crop as context.",
        },
        {
          title: "Onion grading and price estimate",
          detail:
            "A MobileNetV2 model (PyTorch) grades an onion photo as Extra Class, Class 1, Class 2 or Reject, with a defect breakdown, an estimated APMC market value and storage advice.",
        },
        { title: "Crop recommendation", detail: "A Random Forest model suggests suitable crops from soil N-P-K values and climate inputs." },
        {
          title: "Farm records",
          detail: "Farms, fields, crop cycles (growth stage and harvest) and daily tasks, each with full create/read/update/delete endpoints.",
        },
        { title: "Market and weather", detail: "Mandi prices, weather and government schemes in the same app." },
        { title: "Built for farmers", detail: "OTP sign-in, an AI chatbot, and a UI that switches between English, Hindi and Gujarati." },
      ],
      architecture: {
        layers: [
          {
            name: "Client",
            nodes: [
              { label: "React SPA", detail: "Hosted on Render" },
              { label: "EN · HI · GU interface" },
            ],
          },
          {
            name: "API",
            nodes: [
              { label: "FastAPI · /api/v1", detail: "OpenAPI documented" },
              { label: "OTP + JWT auth", detail: "Access & refresh tokens" },
              { label: "Farm · field · crop-cycle · task CRUD" },
            ],
          },
          {
            name: "Intelligence & data",
            nodes: [
              { label: "ML inference", detail: "PyTorch · MobileNetV2 · Random Forest" },
              { label: "AI chatbot" },
              { label: "Weather · mandi prices · schemes" },
            ],
          },
        ],
        links: ["HTTPS · REST (JSON)", "Inference + external data"],
        caption: "Endpoints taken from the live API's OpenAPI schema.",
      },
      contribution: [
        "Designed and built the whole project on my own, from idea to deployment, for HackTheSpring '26.",
        "Selected the datasets and trained the machine-learning models for leaf-disease prediction and onion grading and price estimation.",
        "Built the React front end, including the farmer dashboard and the English, Hindi and Gujarati interface.",
        "Built the FastAPI backend: OTP + JWT sign-in and the farm, field, crop-cycle and task endpoints under /api/v1.",
        "Served the models and the chatbot behind the API, running inference in a thread pool so requests don't block.",
        "Deployed the web app and the API on Render and presented the working product at the hackathon.",
      ],
      decisions: [
        {
          title: "Non-blocking model inference",
          detail:
            "The disease, onion and crop models run inside a thread-pool executor behind async endpoints, so a slow prediction doesn't hold up the rest of the API.",
        },
        {
          title: "Versioned, self-documenting API",
          detail: "The FastAPI backend serves every route under /api/v1 and publishes interactive OpenAPI (Swagger) docs.",
        },
        {
          title: "OTP sign-in",
          detail: "Farmers log in with a one-time code instead of a password, with short-lived access tokens and refresh tokens.",
        },
        {
          title: "Local languages first",
          detail: "The whole interface switches between English, Hindi and Gujarati.",
        },
      ],
      // TODO(vraj): add 1–2 challenges you faced building it and how you solved them.
      challenges: [],
      gallery: [],
      future: ["Publish the model details (datasets and evaluation results) so the AI features can be independently verified."],
      sources: [
        { label: "Live app", href: "https://agro-ai-assistant-t4f0.onrender.com/" },
        { label: "Public API documentation", href: "https://agro-ai-backend-ln82.onrender.com/docs" },
      ],
    },
  },

  // ────────────────────────────────────────────────────────────────────
  {
    slug: "inventory-management-system",
    published: true,
    featured: false,
    order: 6,
    title: "Inventory Management System",
    tagline: "ProStock, a role-based inventory and ordering platform in PHP and MySQL.",
    summary:
      "Admins, suppliers and buyers in one system: suppliers manage products and stock, buyers order through a cart and checkout, and admins get analytics, low-stock alerts and exportable reports. I built the Admin and Supplier modules.",
    status: { label: "Live", tone: "live" },
    stage: "completed",
    context: "Team project",
    role: "Full-stack module developer (Admin & Supplier management)",
    year: "2025",
    stack: [
      { group: "Backend", items: ["PHP (no framework)", "PDO", "Sessions"] },
      { group: "Database", items: ["MySQL · 8 tables"] },
      { group: "Frontend", items: ["HTML", "CSS", "JavaScript", "Chart.js"] },
      { group: "Services", items: ["SendGrid API", "SMTP fallback"] },
    ],
    tags: ["PHP", "MySQL", "JavaScript", "Chart.js"],
    links: {
      live: "https://prostock.free.nf/",
      github: "https://github.com/gandhivr/Inventory-Management-V1",
    },
    dataModel: {
      title: "MySQL schema · 8 tables",
      items: ["users", "buyer_profile", "supplier_profile", "categories", "products", "cart", "orders", "order_items"],
    },
    caseStudy: {
      overview:
        "ProStock is a complete inventory and ordering web application built as a team project. It connects three kinds of users (admins, suppliers and buyers), each with their own dashboard and permissions. My part was the Admin and Supplier modules, front end and back end.",
      problem:
        "A small business that buys from suppliers and sells to customers has to keep stock, orders and reports in sync. Done by hand, stock counts drift and nobody notices low inventory until it runs out.",
      solution:
        "One database and three portals: suppliers keep products and stock up to date, buyers order through a cart that checks stock, and admins see revenue, order status and low-stock alerts, with reports they can export.",
      features: [
        { title: "Role-based portals", detail: "Separate admin, supplier and buyer dashboards, with hashed passwords and role checks on every page." },
        { title: "Products and stock", detail: "Full product CRUD with image uploads (WebP, PNG, JPEG, JFIF) and categories." },
        { title: "Cart and checkout", detail: "Buyers order through a cart; checkout updates stock inside a database transaction." },
        { title: "Low-stock alerts", detail: "Admin and supplier dashboards flag products with fewer than 10 units." },
        { title: "Analytics", detail: "Chart.js charts for revenue, order status, categories and user growth." },
        { title: "Reports and email", detail: "CSV and Excel exports, print-ready PDF reports, and SendGrid order emails." },
      ],
      architecture: {
        layers: [
          {
            name: "Browser",
            nodes: [
              { label: "Server-rendered pages", detail: "HTML · CSS · JS" },
              { label: "Chart.js dashboards" },
            ],
          },
          {
            name: "PHP application",
            nodes: [
              { label: "Session auth + role checks" },
              { label: "Product · cart · order modules" },
              { label: "Report exporters", detail: "CSV · Excel · PDF" },
            ],
          },
          {
            name: "Data & services",
            nodes: [
              { label: "MySQL", detail: "PDO · 8 tables" },
              { label: "SendGrid API", detail: "SMTP fallback" },
              { label: "uploads/", detail: "Product images" },
            ],
          },
        ],
        links: ["HTTP forms + fetch", "PDO prepared statements · cURL"],
      },
      contribution: [
        "Developed the Admin pages and the Supplier pages.",
        "Built the back-end functionality behind both modules in PHP and MySQL.",
        "Integrated each module's front end with its back end.",
      ],
      decisions: [
        {
          title: "Prepared statements everywhere",
          detail: "All database access goes through PDO prepared statements (over 150 queries), which protects against SQL injection.",
        },
        {
          title: "Transactional checkout",
          detail: "Creating the order and reducing stock happen in one PDO transaction that rolls back on any error, so stock never goes out of sync with orders.",
        },
        {
          title: "Print-to-PDF reports",
          detail: "PDF reports are print-ready HTML pages, so no PDF library is needed on the server.",
        },
      ],
      challenges: [
        {
          challenge: "After deployment, order emails stopped: the free host (InfinityFree) blocks PHP's mail() function.",
          solution:
            "Added an email layer that sends through the SendGrid HTTP API with cURL, falls back to SMTP, and logs emails to a file when running on localhost.",
        },
        {
          challenge: "Product images worked locally but showed placeholders online, because of stored paths and case-sensitive file names on the Linux server.",
          solution: "Wrote an admin-only maintenance script that scans the products table and corrects stored image paths.",
        },
      ],
      gallery: [],
      future: ["Generate PDF reports on the server instead of through the browser's print dialog."],
      sources: [{ label: "Live app: prostock.free.nf", href: "https://prostock.free.nf/" }, { label: "GitHub repository: Inventory-Management-V1", href: "https://github.com/gandhivr/Inventory-Management-V1" }],
    },
  },

  // ────────────────────────────────────────────────────────────────────
  {
    slug: "smart-interview-platform",
    published: true,
    featured: false,
    order: 5,
    title: "Smart Interview Platform",
    tagline: "A completed interview platform: choose the right interview, then take it as a timed session.",
    summary:
      "A completed project built with Next.js. I developed the workflows that help users choose the right interview (technical, behavioural or HR, at easy, medium or hard difficulty) and take it as a timed session. Dashboard, analytics and report screens complete the app, which runs on typed mock data with no backend.",
    status: { label: "Completed", tone: "source" },
    stage: "completed",
    context: "Front-end prototype",
    // The public repository has no ML code (scores are placeholders). TODO(vraj): push the ML
    // part if it exists elsewhere, then describe it here.
    role: "Interview workflows (choosing an interview and taking timed sessions)",
    year: "2026",
    stack: [
      { group: "Framework", items: ["Next.js 16", "React 19", "TypeScript"] },
      { group: "UI", items: ["Tailwind CSS v4", "Radix UI", "Framer Motion", "lucide icons"] },
      { group: "Charts", items: ["Chart.js", "react-chartjs-2"] },
      { group: "Data", items: ["Typed mock data (no backend)"] },
    ],
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Chart.js"],
    links: {
      github: "https://github.com/gandhivr/Smart-Interview-Plateform",
      extra: [{ label: "Related project: Tech Talk Mentor", href: "/work/tech-talk-mentor" }],
    },
    caseStudy: {
      overview:
        "Smart Interview Platform is a completed interview platform built as a front-end prototype. Users choose the interview that suits them, take it as a timed session, then review dashboards, analytics and reports. Every screen is built and navigable, with typed mock data in place of a backend.",
      problem:
        "Practising interviews alone gives no feedback, and practising with a person is hard to arrange. Students need a way to rehearse often and see where their answers are weak.",
      solution:
        "This version shapes the whole user journey in the browser: sign up, choose an interview type and difficulty, answer timed questions, then review progress charts and reports. All data comes from a single mock-data module.",
      features: [
        { title: "Landing page", detail: "Features, how-it-works, pricing, testimonials and FAQ sections, with sample content." },
        { title: "Account screens", detail: "Login, sign-up and forgot-password pages. Interface only, with no authentication backend." },
        { title: "Dashboard", detail: "Recent interviews, skill scores and a progress line chart, drawn from mock data." },
        {
          title: "Timed interview sessions",
          detail:
            "Pick technical, behavioral or HR questions at easy, medium or hard difficulty; each question has a countdown timer and auto-submits when time runs out.",
        },
        { title: "Analytics", detail: "Line, radar and bar charts (Chart.js) for progress and skills, plus a list of weak topics." },
        { title: "Reports and profile", detail: "Interview reports and a profile page with a light/dark theme saved in localStorage." },
      ],
      architecture: {
        layers: [
          {
            name: "Pages",
            nodes: [
              { label: "Landing · auth screens" },
              { label: "Dashboard · interview" },
              { label: "Analytics · reports · profile" },
            ],
          },
          {
            name: "UI",
            nodes: [
              { label: "Radix UI + Tailwind v4" },
              { label: "Chart.js", detail: "Line · radar · bar" },
              { label: "Framer Motion" },
            ],
          },
          {
            name: "Data",
            nodes: [{ label: "mockData.ts", detail: "Users · interviews · scores · reports" }],
          },
        ],
        links: ["Components", "Imports, no API calls"],
        caption: "Everything runs in the browser; there is no server or database in this version.",
      },
      contribution: [
        "Developed the workflow for choosing the right interview: technical, behavioural or HR questions at easy, medium or hard difficulty.",
        "Developed the interview session flow: a countdown for every question, with the answer submitted automatically when time runs out.",
      ],
      decisions: [
        {
          title: "Mock data first",
          detail:
            "Every screen reads from one typed mock-data module (user, interviews, skill scores, analytics, reports, questions), so the complete interface could be built and reviewed before any backend existed.",
        },
        {
          title: "Clear about what is simulated",
          detail:
            "In this version the score shown while you type is a placeholder based on answer length, and the voice-mode switch only changes the interface, so nothing is presented as AI that isn't.",
        },
        { title: "Component primitives", detail: "Radix UI primitives styled with Tailwind CSS v4 keep dialogs, menus and form controls consistent." },
      ],
      gallery: [],
      future: ["Add a backend and database, and replace the placeholder score with real answer evaluation."],
      sources: [{ label: "GitHub repository: Smart-Interview-Plateform", href: "https://github.com/gandhivr/Smart-Interview-Plateform" }],
    },
  },

  // ────────────────────────────────────────────────────────────────────
  {
    slug: "tech-talk-mentor",
    published: true,
    featured: true,
    order: 4,
    title: "Tech Talk Mentor",
    tagline: "AI-assisted interview evaluation that supports interview panels in assessing candidates.",
    summary:
      "A team project in development. It records and transcribes candidates' spoken answers, uses a language model to generate questions, score answers and analyse resumes, and gives the panel a structured record to review. Insights on expressions and confidence are planned next.",
    status: { label: "In development", tone: "progress" },
    stage: "ongoing",
    context: "Team project",
    // TODO(vraj): add your role in the team, e.g. "Backend developer — AI evaluation", and it will be shown.
    role: undefined,
    stack: [
      { group: "Frontend", items: ["React", "TanStack Router & Query", "Vite", "Tailwind CSS", "Recharts"] },
      { group: "Backend", items: ["Node.js", "Express", "TypeScript", "Socket.IO", "JWT auth"] },
      { group: "Data", items: ["PostgreSQL (Prisma)", "Redis"] },
      { group: "AI", items: ["Gemini / OpenAI / Ollama", "Whisper transcription", "PDF resume parsing"] },
      // Docker hidden for now at Vraj's request (11 Dec 2026): add "Docker" back to Tooling and tags when ready.
      { group: "Tooling", items: ["Jest", "Swagger"] },
    ],
    tags: ["React", "Express", "PostgreSQL", "LLM APIs"],
    links: {
      github: "https://github.com/gandhivr/Tech-Talk-Memtor-Main",
      extra: [{ label: "Related project: Smart Interview Platform", href: "/work/smart-interview-platform" }],
    },
    caseStudy: {
      overview:
        "Tech Talk Mentor is an AI-assisted interview evaluation project, built as a team and currently in development. Its aim is to support interview panels with candidate assessment: answers are recorded and analysed so the panel gets consistent, AI-assisted insights alongside its own judgement. The features below already exist in the repository; insights on expressions and confidence are planned, and there is no public demo yet.",
      problem:
        "Interview panels assess many candidates, and their notes and impressions are hard to compare from one interviewer to the next. Panels need a consistent record of each interview and clear signals that support, not replace, their judgement.",
      solution:
        "Record the candidate's spoken answers, transcribe them, and have a language model score each answer with written feedback, so the panel has a structured record to review. The next step is to add insights on the candidate's expressions and confidence.",
      features: [
        {
          title: "Recorded voice answers",
          detail: "Answers are recorded in the browser, transcribed (Gemini or OpenAI Whisper) and checked for filler words and speaking pace.",
        },
        { title: "Answer evaluation", detail: "Each answer is sent to the model for a score and written feedback." },
        {
          title: "Question generation",
          detail: "Questions come from Gemini, OpenAI or a local Ollama model behind one provider interface, with a built-in question bank when no API key is set.",
        },
        { title: "Resume analysis", detail: "Uploaded PDF resumes are parsed and analysed by the model." },
        { title: "Session analytics", detail: "Scores and session history are charted with Recharts." },
      ],
      planned: ["Recording full interviews", "Expression insights", "Confidence insights"],
      architecture: {
        layers: [
          {
            name: "Client",
            nodes: [
              { label: "React + TanStack Router", detail: "Vite build" },
              { label: "Recharts analytics" },
            ],
          },
          {
            name: "Server",
            nodes: [
              { label: "Express + TypeScript API", detail: "Swagger docs" },
              { label: "Socket.IO", detail: "Live session events" },
              { label: "JWT auth" },
              { label: "AI service", detail: "Provider factory" },
            ],
          },
          {
            name: "Data & AI providers",
            nodes: [
              { label: "PostgreSQL", detail: "via Prisma" },
              { label: "Redis" },
              { label: "Gemini · OpenAI · Ollama" },
            ],
          },
        ],
        links: ["REST + WebSocket", "Prisma · Redis · HTTPS"],
      },
      // TODO(vraj): describe what you built — this section stays hidden until you fill it in.
      contribution: undefined,
      decisions: [
        {
          title: "Provider-agnostic AI layer",
          detail:
            "Gemini, OpenAI and Ollama sit behind one interface chosen by a factory, so the model can be swapped or run locally, and the app still works without an API key thanks to the fallback question bank.",
        },
        {
          title: "Typed, documented API",
          detail: "The Express server is written in TypeScript, documents its endpoints with Swagger and includes Jest test files.",
        },
        // Hidden with Docker for now (11 Dec 2026); restore when Docker is shown again:
        // { title: "Containerised backend", detail: "A Dockerfile and docker-compose setup run the API and its services." },
      ],
      // TODO(vraj): add a challenge you faced and how you solved it.
      challenges: [],
      gallery: [],
      future: ["Deploy a public demo."],
      sources: [{ label: "GitHub repository: Tech-Talk-Memtor-Main", href: "https://github.com/gandhivr/Tech-Talk-Memtor-Main" }],
    },
  },

  // ────────────────────────────────────────────────────────────────────
  // SpendWise AI — solo, in development (confirmed by Vraj, 2026-12-10).
  // Verified 2026-12-10 on the live build through its public demo account: every screen
  // below, the /api/v1 endpoints it calls, the in-app "About this build" page (Settings),
  // and the response headers (Express API on Render, proxied through Vercel).
  // ────────────────────────────────────────────────────────────────────
  {
    slug: "spendwise-ai",
    published: true,
    featured: true,
    order: 3,
    title: "SpendWise AI",
    tagline: "A personal finance tracker built for Indian UPI habits: UPI, cash and cards in one ledger.",
    summary:
      "A solo full-stack project in development. A React front end and an Express + PostgreSQL API already handle real sign-in, accounts, transactions, budgets, savings goals, analytics and CSV reports. The live build has a demo account anyone can open; the Android app and automatic UPI capture are planned.",
    status: { label: "In development", tone: "progress" },
    stage: "ongoing",
    context: "Solo project",
    role: "Sole developer (front end, API and database)",
    stack: [
      { group: "Frontend", items: ["React", "Tailwind CSS", "Recharts"] },
      { group: "Backend", items: ["Node.js", "Express", "REST API (/api/v1)", "Cookie sessions · scrypt"] },
      { group: "Database", items: ["PostgreSQL"] },
      { group: "Deployment", items: ["Vercel (web)", "Render (API)"] },
    ],
    tags: ["React", "Tailwind CSS", "Node.js", "Express", "PostgreSQL", "Recharts"],
    links: {
      live: "https://spendwise-ai-lac.vercel.app/",
      repoNote: "Source code is private",
      liveNote:
        "Free hosting: the server can take about a minute to wake up on the first visit. To look around without signing up, choose “Continue with the demo account”.",
    },
    cover: {
      src: "/projects/spendwise-home.webp",
      srcSet: "/projects/spendwise-home-720.webp 720w, /projects/spendwise-home-1080.webp 1080w, /projects/spendwise-home.webp 1440w",
      alt: "SpendWise AI landing page: 'Track every rupee — UPI, cash and cards in one place', with buttons to create an account or explore with demo data.",
      width: 1440,
      height: 900,
    },
    caseStudy: {
      overview:
        "SpendWise AI is a personal finance manager for Indian users. It keeps income, expenses, budgets and savings goals in one ledger across bank accounts, wallets, cash and credit cards, and turns them into analytics and monthly reports. I am building it on my own and it is still in development; everything listed under Features is in the build that is live now, and anyone can try it through the demo account.",
      problem:
        "Everyday spending is spread across UPI apps, cards, wallets and cash, so no single place shows where the money went. Spreadsheets take effort to keep up, and many people are wary of apps that want access to their bank or UPI accounts.",
      solution:
        "One ledger the user keeps themselves, with no bank connection and no PINs or OTPs. The server calculates every balance from the user's own records and labels it as calculated rather than bank-verified, and amounts are stored as whole paise so totals never drift.",
      features: [
        {
          title: "Accounts and wallets",
          detail: "Bank accounts, wallets, cash and credit cards, each with an opening balance and a balance calculated on the server, plus transfers between your own accounts.",
        },
        {
          title: "Transactions",
          detail: "Add, edit, delete and search transactions; filter by type, category, account, status, date and amount; pagination and CSV export.",
        },
        {
          title: "Budgets and alerts",
          detail: "An overall monthly budget and one per category, with warnings before a limit is reached. Only confirmed expenses count against a budget.",
        },
        {
          title: "Savings goals",
          detail: "Targets with a deadline, contributions, progress, and the amount to save each month to finish on time.",
        },
        {
          title: "Analytics",
          detail:
            "Category split, top payees, spending by weekday, a six-month trend, detection of recurring payments, and unusual-spending flags based on 90-day category averages.",
        },
        {
          title: "Monthly reports",
          detail: "Money in and out, comparison with the previous month, a category summary, account-wise balances and CSV export.",
        },
        {
          title: "Privacy and accounts",
          detail: "Sign-up and sign-in with scrypt-hashed passwords and httpOnly cookie sessions, a privacy mode that masks every amount, and light and dark themes.",
        },
      ],
      planned: [
        "Android app (Capacitor)",
        "Automatic UPI payment capture from notifications, on Android only and with the user's consent",
        "Excel and PDF report downloads",
        "Offline cache that syncs when back online",
      ],
      architecture: {
        layers: [
          {
            name: "Client",
            nodes: [
              { label: "React SPA", detail: "Hosted on Vercel" },
              { label: "Recharts", detail: "Trends and category charts" },
            ],
          },
          {
            name: "API",
            nodes: [
              { label: "Express REST API", detail: "/api/v1 · hosted on Render" },
              { label: "Auth", detail: "scrypt passwords · httpOnly cookie sessions" },
              { label: "Security middleware", detail: "Security headers · rate limiting" },
            ],
          },
          {
            name: "Data",
            nodes: [{ label: "PostgreSQL", detail: "Schema, constraints and migrations" }],
          },
        ],
        links: ["HTTPS · same-domain /api/v1, proxied by Vercel", "SQL"],
        caption: "The React app on Vercel reaches the Express API on Render through its own domain (/api/v1), so the session cookie is first-party.",
      },
      contribution: [
        "Building the whole project on my own: the React front end, the Express API and the PostgreSQL database.",
        "Built it in phases: first the complete web UI on sample data, then the Express API with authentication, validation and tests, then the PostgreSQL schema with constraints and migrations, and then connecting the front end to the API.",
        "Designed the ledger: accounts with opening balances, transactions, transfers, budgets and goals, with every balance calculated on the server.",
        "Deployed the web app on Vercel and the API on Render, with a seeded demo account so visitors can try it without signing up.",
      ],
      decisions: [
        {
          title: "Money as whole paise",
          detail: "Amounts are stored as integers (paise) instead of decimal rupees, so totals never drift through rounding.",
        },
        {
          title: "No bank access",
          detail: "The app never asks for UPI PINs, OTPs or bank passwords, and every balance is labelled as calculated from your records, not bank-verified.",
        },
        {
          title: "Insights you can check",
          detail:
            "Budget pace, recurring payments and unusual-spending flags are calculated from the ledger and marked “Verified”. AI tips are a separate opt-in, and the app states that only anonymised category totals are analysed.",
        },
        {
          title: "Only confirmed money counts",
          detail: "Pending, failed and refunded records, and transfers between your own accounts, are kept out of totals and budgets.",
        },
      ],
      // TODO(vraj): optional — one or two problems you solved while building SpendWise → `challenges`.
      gallery: [
        {
          src: "/projects/spendwise-transactions.webp",
          srcSet: "/projects/spendwise-transactions-720.webp 720w, /projects/spendwise-transactions-1080.webp 1080w, /projects/spendwise-transactions.webp 1440w",
          alt: "SpendWise AI transactions page: search, filters by category, account, status, date and amount, totals for money in and out, and a list of UPI and salary transactions.",
          width: 1440,
          height: 900,
          caption: "Transactions with search and filters. Totals leave out pending records and transfers. (Demo account data.)",
        },
        {
          src: "/projects/spendwise-reports.webp",
          srcSet: "/projects/spendwise-reports-720.webp 720w, /projects/spendwise-reports-1080.webp 1080w, /projects/spendwise-reports.webp 1440w",
          alt: "SpendWise AI monthly report for October 2026: money in, money out, net cash flow and savings, a comparison with September, and a six-month trend chart.",
          width: 1440,
          height: 900,
          caption: "Monthly report for October 2026, compared with September. (Demo account data.)",
        },
      ],
      future: ["Publish the source code so reviewers can read the API and the database schema."],
      sources: [
        { label: "Live app (demo account)", href: "https://spendwise-ai-lac.vercel.app/" },
        { label: "The app's own “About this build” page (Settings): build phases and roadmap" },
      ],
    },
  },

  // ────────────────────────────────────────────────────────────────────
  // DRAFTS — hidden until verified details are added (published: false).
  // ────────────────────────────────────────────────────────────────────
  {
    slug: "aura",
    // TODO(vraj): no repository found for AURA. Add the repo, then split the focus areas below into
    // `features` (implemented) and `planned` (not built yet) before publishing.
    published: false,
    featured: true,
    order: 7,
    title: "AURA",
    tagline: "An autonomous AI agent for coding, research and productivity workflows.",
    summary: "An autonomous AI agent project focused on agent architecture, coding assistance, research automation and tool integration.",
    status: { label: "Details pending", tone: "muted" },
    stack: [],
    tags: ["AI agents"],
    links: {},
    caseStudy: {
      overview: "An autonomous AI agent project.",
      planned: ["AI agent architecture", "Coding assistance", "Research automation", "Productivity workflows", "Tool integration"],
    },
  },
  {
    slug: "smart-ecommerce-web",
    // TODO(vraj): github.com/gandhivr/Smart-Ecommerce-Web is still empty (checked 2026-12-09). Push the code,
    // then add its features and your contribution, and set published: true.
    published: false,
    featured: false,
    order: 8,
    title: "Smart Ecommerce Web",
    tagline: "An e-commerce web application.",
    summary: "An e-commerce web application.",
    status: { label: "Details pending", tone: "muted" },
    stack: [],
    tags: [],
    links: {},
    caseStudy: { overview: "An e-commerce web application." },
  },
];

export const publishedProjects = projects.filter((p) => p.published).sort((a, b) => a.order - b.order);

export function getProject(slug: string): Project | undefined {
  return publishedProjects.find((p) => p.slug === slug);
}
