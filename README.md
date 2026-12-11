# Vraj Gandhi — Portfolio

**Engineering Intelligence. Building What's Next.**

Personal portfolio of Vraj Gandhi, BSc IT student at LJ University, Ahmedabad: AI/ML and full-stack projects with full case studies, a skills map backed by evidence, experience and activities, live GitHub data, resume download and a contact form.

Built with React 19, TypeScript, Vite, Tailwind CSS 4 and react-three-fiber (three.js). Every page is pre-rendered to HTML at build time; animations are plain CSS.

---

## Quick start

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env      # optional: add your Web3Forms key (see docs/DEPLOYMENT.md)
npm run dev               # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Generates `sitemap.xml` + `robots.txt`, type-checks, builds to `dist/`, then pre-renders every page to HTML (`scripts/prerender.mjs`) |
| `npm run preview` | Serves the production build at http://localhost:4173 |
| `npm run typecheck` | TypeScript only |
| `npm run github:snapshot` | Refreshes `src/data/github-snapshot.json` from the GitHub API |
| `npm run seo` | Regenerates `public/sitemap.xml` and `public/robots.txt` only |

## Editing content

All text, projects, skills, experience and links live in **`src/content/`**; components never need to change. Details that only Vraj can supply are marked `TODO(vraj)`. Empty fields are not rendered, and drafts stay hidden with `published: false`. Nothing is ever shown as a placeholder.

See **[docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md)** for every file, how to add a project or certificate, and the full list of open TODOs.

## Deploying

Vercel (recommended): import the repository; the defaults work as-is. Add `VITE_WEB3FORMS_ACCESS_KEY` for contact-form delivery and `VITE_SITE_URL` if you use a custom domain.
Step by step: **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**.

---

## What's inside

| Section | Notes |
| --- | --- |
| **Hero** | Interactive 3D "stack": four plates (Interface, Intelligence, Logic, Data) that unfold into place when the page opens. Drag to rotate it (it eases back), click a layer to jump to the matching skills. The name's letters flip up one by one. Below the buttons, a highlights row (counting up on load) is counted from the content files: live apps, hackathons and competitions, internships, and CGPI. A number disappears if its count is zero. A slow ribbon of the technologies from `skills.ts` runs along the bottom. |
| **Motion & depth** | Section headings tilt up into place; project screenshots swing in from the side as they scroll in and settle flat; the portrait, screenshots and an ID card in Contact (which flips to a recruiter summary) tilt toward the pointer; a soft light follows the cursor; the main buttons lean toward the pointer, and a light sweeps across the primary button on hover; the experience timeline draws itself as you scroll. All of it is off for reduced-motion users, and the pointer effects are off on touch screens. |
| **Page transitions** | Opening a case study morphs the project card's screenshot and title into the case study's cover and heading; "Next case study" morphs its title into the next page's heading; other page changes crossfade. Uses the browser's View Transitions API (`src/lib/viewTransitions.ts`); other browsers and reduced-motion users get normal navigation. |
| **Work** | One ranked list (Featured projects, then More projects), with a status badge on each (Live, In development, Completed, Source on GitHub). Real screenshots or real artefacts (database schema, architecture). Each shows its context (team or solo) and role, and has a case study page at `/work/<slug>`. |
| **Case studies** | Overview, problem, solution, architecture diagram, technologies, contribution, decisions, challenges, screenshots, links, future work, sources. Sections without verified content are omitted, and numbering stays continuous. |
| **About** | Photo, short story, quick facts. |
| **Skills** | No percentages. Each skill links to the case studies and repositories where it is used. |
| **Experience** | Separate Experience (internships) and Education (with latest official CGPI) timelines, then activities grouped as Hackathons & competitions, Masterclasses & academic events, and Showcases & volunteering — each with its certificate in an accessible viewer (PDF or image). |
| **GitHub** | Profile, language mix, selected repositories, recently pushed. Live from the GitHub API, cached for one hour; falls back to a build-time snapshot if rate-limited or offline. The source is always labelled. |
| **Contact** | Copyable email, LinkedIn, GitHub, resume, and a form. Success is shown **only** when the delivery API confirms it. Without a key the form opens the visitor's email app instead of pretending to send. |

### Project structure

```
src/
  content/        ← all editable content (profile, projects, skills, experience, GitHub picks)
  sections/       ← home page sections (Hero, Work, About, Skills, Experience, GitHub, Contact)
  pages/          ← Home, CaseStudy, NotFound
  components/
    three/        ← 3D scene (lazy-loaded), the CSS 3D stack for phones, shared layer data
    project/      ← browser frame, architecture diagram, project visual
    layout/       ← navigation, footer, scroll progress
    ui/           ← buttons/links, badges, dialog, reveal animation, icons
  lib/            ← GitHub loader, contact form logic, formatting
  hooks/          ← per-page meta tags, active section tracking, reduced-motion setting
  data/           ← GitHub snapshot (generated)
  entry-server.tsx ← build-time renderer used by scripts/prerender.mjs (never shipped)
scripts/          ← fetch-github.mjs, generate-seo.mjs, prerender.mjs
public/           ← images, resume PDF, certificates, favicon, OG image
docs/             ← deployment and content guides
```

## Performance and accessibility

- **Pre-rendered pages.** The build writes every page (home, each case study, the 404 page) as finished HTML with its own title, description and social-preview tags, so content appears before any JavaScript runs, and link previews and search engines see the right page. React then takes over the existing markup in small slices instead of drawing it again. On a throttled phone the home page now shows its content at about 1.0 s, against 1.8 s before.
- **3D without slowing the first load.** The scene (three.js, ~245 KB gzipped) loads lazily, pauses when off-screen, and renders on demand for reduced-motion users.
  - **Desktops and tablets** load it once the page is idle.
  - **Capable phones** (6+ CPU cores, 4 GB+ memory, WebGL 2, no data saver) get the same scene in its lighter mode, loaded only when the stack scrolls into view and scrolling has paused. The phone's first load is unchanged.
  - **Meanwhile, and on other devices,** the same stack is built from CSS 3D planes (`StackCSS.tsx`). It drops into place, spins, breathes, spreads apart as you scroll, sends pulses down through the layers, and can be swiped and tapped. It uses GPU transforms only.
- **Phones get their own versions of the mouse effects.**
  - The stack, photo, ID card and project screenshots lean as the phone tilts (motion sensor, `src/lib/deviceTilt.ts`, only while they're on screen). iPhones need a permission prompt for that, so there the photo and ID card turn with scrolling instead.
  - The soft light follows your finger.
  - The primary button's shine sweeps by itself.
- **Cheap animation, no animation library.** Every effect is CSS: the hero entrance and count-up, the looping effects, fade-up on scroll (one shared IntersectionObserver, `src/lib/reveal.ts`), and the scroll-linked tilts and timeline line (CSS scroll-driven animations, which run on the compositor with no JavaScript; browsers without them show the final state). Dropping Framer Motion cut the main bundle from 163 KB to 126 KB gzipped.
- **Sections render when needed.** Home sections below the hero use `content-visibility: auto`, which more than halves the first layout on phones. Looping animations inside a skipped section are paused until it comes near the screen (inline script in `index.html`). Before an in-page jump, the sections above the target are laid out briefly so the jump lands exactly on it (`src/lib/deferredSections.ts`).
- **No layout shift.** Fonts are self-hosted and preloaded; images have fixed dimensions and responsive `srcset`.
- **Accessible.** Semantic landmarks, skip link, visible focus styles, keyboard-operable layer legend and skill map, native `<dialog>` for menu and certificates, form errors announced and linked to fields, reduced-motion support throughout, text contrast ≥ 4.5:1.
- **SEO.** Per-page titles, descriptions and canonical URLs; Open Graph/Twitter images; JSON-LD `Person`; generated sitemap and robots.txt.

### Measured Lighthouse scores

Lighthouse 13.7.0 run against the local production build (`npm run preview`) in headless Microsoft Edge 158, default settings (mobile: simulated slow 4G and 4× CPU slowdown; desktop: `--preset=desktop`). Measured December 2026.

| Page | Device | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- |
| Home | Mobile | 78–98 (content at 0.9–1.0 s) | 100 | 100 | 100 |
| Home | Desktop | 84–88 | 100 | 100 | 100 |
| Case study (Agro) | Mobile | 99 | 100 | 100 | 100 |
| Case study (Agro) | Desktop | 100 | 100 | 100 | 100 |
| Case study (SpendWise) | Mobile | 99 | 100 | 100 | 100 |

Scores vary between runs and machines; re-run after deploying with [PageSpeed Insights](https://pagespeed.web.dev/). The home page's mobile score swings between two results because of how Lighthouse simulates a slow phone: when it places the first paint early (0.9 s), it counts the browser's first layout of the hero as blocking time; when it places it later, it does not. On desktop the score is held back by the one-time setup of the 3D scene, which the test browser draws in software (no GPU); it loads only after the page has painted.

## Content principles

The site states only what can be verified: no invented users, metrics, accuracy figures, awards or contribution statistics. Project descriptions were written from the live apps, their API documentation and the source code. Anything unconfirmed is either hidden or marked `TODO(vraj)` for Vraj to supply.
