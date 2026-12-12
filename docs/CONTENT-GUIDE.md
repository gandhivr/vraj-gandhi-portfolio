# Content guide

Everything the site says lives in **`src/content/`**. Edit those files, save, and the dev server (`npm run dev`) updates instantly. You never need to touch components.

Rules the code follows, so you can rely on them:

- **Empty means hidden.** A field left `undefined`, `""` or `[]` is not rendered. No "coming soon", no placeholders.
- **`published: false` hides an item** (project, timeline entry, activity) until you are ready.
- Search the folder for **`TODO(vraj)`** to find every detail only you can supply.

---

## Where things live

| File | Controls |
| --- | --- |
| `src/content/profile.ts` | Name, roles, intro, education, latest internship, availability line, email, links, resume file, portrait, About text and quick facts |
| `src/content/projects.ts` | Every project and its full case study |
| `src/content/skills.ts` | Skill groups, and which projects/repos prove each skill |
| `src/content/experience.ts` | Timeline (internships, education) and hackathons, events, volunteering, certificates |
| `src/content/github.ts` | Which repositories are featured (with descriptions) and which are hidden |
| `src/content/types.ts` | The shape of all of the above (read this if TypeScript complains) |
| `public/` | Files served as-is: `images/`, `projects/` (screenshots), `resume/`, `certificates/`, favicon, OG image |

---

## Common tasks

### Update the resume

Replace `public/resume/Vraj_Gandhi_Resume.pdf`, keeping the same file name. Both download buttons use it. To use a different name, change `resume.href` and `resume.fileName` in `profile.ts`.

### Show "open to work"

In `profile.ts`, set `availability`, for example:

```ts
availability: "Open to internships · Summer 2027",
```

A short line in green appears above your name. Leave it `undefined` to hide it. It currently says "Open to opportunities". A specific line, such as the role type and start month, works better for recruiters.

### Hero highlights row

The four numbers under the hero buttons are **counted automatically**; there is nothing to type:

| Number | Counted from |
| --- | --- |
| Live apps | published projects in `projects.ts` that have a `links.live` URL |
| Hackathons & competitions | published activities in `experience.ts` with kind `Hackathon` or `Competition` |
| Internships | published `timeline` entries with kind `experience` |
| CGPI | the number in `profile.ts` → `education.result`; the text after `·` becomes the label ("Semester" is shortened to "Sem") |

A number whose count is zero is hidden, so adding an activity or project updates the hero on its own.

### Update your CGPI

Use your **latest official result** only. It is currently `"CGPI 8.58 · after Semester 4"`. When the Semester 5 result is declared, change it in both places:

- `profile.ts` → `education.result`. It appears in About as "Latest result".
- `experience.ts` → the BSc entry's `note`. It appears in the timeline.

### Add a certificate

1. Put the file in `public/certificates/` (PDF, JPG, PNG or WebP; WebP keeps it small). Example: `public/certificates/hackovate-lj-2025.webp`.
2. In `experience.ts`, set `certificate` on the activity **or** on a timeline entry (e.g. an internship):

```ts
{
  published: true,
  kind: "Hackathon",
  title: "Hackovate LJ 2025",
  org: "LJites' Fetialis Aevum (LFA) · LJK University",
  date: "2025",
  detail: "…",
  certificate: "/certificates/hackovate-lj-2025.webp",
},
```

A "View certificate" button appears and opens it in an accessible viewer. Only add certificates you actually received. Higher-resolution scans (at least 1200 px wide) read better than chat-app screenshots.

### Add an activity

Copy an entry in `activities` (`experience.ts`). Its `kind` decides which heading it appears under (see `activityGroups` in the same file):

| Heading | Kinds |
| --- | --- |
| Hackathons & competitions | `Hackathon`, `Competition` |
| Masterclasses & academic events | `Masterclass`, `Workshop`, `Seminar`, `Event`, `Certification` |
| Showcases & volunteering | `Showcase`, `Volunteering` |
| Invitations | `Invitation` (kept apart from awards; never counted as a hackathon) |

Within a heading, entries are shown in the order written (newest first). Rename, reorder or add headings by editing `activityGroups`. Describe participation as participation; mention a position or award only if you have proof (e.g. a certificate).

Internships and studies go in `timeline` instead, with `kind: "experience"` or `kind: "education"`. They appear under separate Experience and Education headings.

### Add a project

1. Copy an existing project object in `projects.ts`. A good template is `inventory-management-system`, which has every section filled in.
2. Choose a unique `slug` (lowercase, hyphens). It becomes the URL `/work/<slug>`.
3. Projects appear as one ranked list. `order` controls position (and the number shown). `featured: true` shows a large row under "Featured projects"; `false` lists it under "More projects". Set `stage: "completed"` or `stage: "ongoing"`; ongoing projects label their live link "Live preview" instead of "Live site". Current order: Agro AI Assistant, GreenRide.AI, SpendWise AI, Tech Talk Mentor (these four are featured), Smart Interview Platform, Inventory Management System. To move a project, swap the `order` numbers.
4. `status.tone`: `"live"` (deployed), `"source"` (code on GitHub), `"prototype"`, `"progress"` (in development) or `"muted"`.
5. Set `context` (e.g. `"Team project"`) and `role` (e.g. `"Full-stack developer"`) — both appear in the listing and the case study. For team projects, describe only your own part in `caseStudy.contribution`.
6. Screenshot (optional but recommended):
   - Take a 1440×900 screenshot of the live app and save it as WebP, e.g. `public/projects/myapp-home.webp`.
   - Ideally also save 720 px and 1080 px wide versions (`myapp-home-720.webp`, `myapp-home-1080.webp`).
   - Then:

   ```ts
   cover: {
     src: "/projects/myapp-home.webp",
     srcSet: "/projects/myapp-home-720.webp 720w, /projects/myapp-home-1080.webp 1080w, /projects/myapp-home.webp 1440w",
     alt: "Describe what the screenshot shows",
     width: 1440,
     height: 900,
   },
   ```

   Without a screenshot, the card shows `dataModel` (a list of tables) if you set one, otherwise the architecture diagram.

7. Case study: fill in what is true and leave the rest out. Sections appear only when they have content, in this order:
   - `overview` (required)
   - `problem`
   - `solution` + `features`
   - `planned` (shown as "Planned — not built yet")
   - `architecture`
   - technologies (from `stack`)
   - `contribution`
   - `decisions`
   - `challenges`
   - `gallery`
   - links
   - `future`
   - `sources`
8. Link the project's skills in `skills.ts` by adding its slug to each skill's `projects` array.
9. Run `npm run build`. The sitemap updates automatically.

`links.extra` can also point inside the site (a path starting with `/`, e.g. `"/work/tech-talk-mentor"`) — that is how Smart Interview Platform and Tech Talk Mentor link to each other as related projects.

### Publish a draft project

AURA and Smart E-Commerce Web exist as drafts (`published: false`) because no public code or deployment was found to verify them. (SpendWise AI was published on 2026-12-10, described from its live build and demo account.) The Smart-Ecommerce-Web repository exists but was still empty on 2026-12-09. Add the repository or live link and the facts, then set `published: true`. For **AURA**, list only what is actually working under `features`, and move everything else to `planned`.

### Feature or hide a GitHub repository

In `github.ts`:
- `featuredRepos` controls which repositories appear with your description and tags (order matters).
- `excludedRepos` leaves repositories out of the "Recently pushed" list and the language bar (use it for empty, cloned or private-content repos). Forks and empty repositories are skipped automatically.

Language statistics, dates and stars always come from GitHub itself.

### Change the portrait

Replace `public/images/portrait-480.webp` and `portrait-720.webp` with 4:5 crops (480×600 and 720×900).

---

## Open TODOs — details only you can supply

Nothing below is shown on the site until you add it.

### Profile (`profile.ts`)
- [ ] **Availability**, e.g. "Open to internships · Summer 2027" → `availability`
- [ ] **Semester 5 CGPI** once declared → `education.result` and the BSc `note` in `experience.ts`

### Projects (`projects.ts`)
- [ ] **GreenRide.AI (team):** optional — name specific features you built to make `caseStudy.contribution` more concrete; add `year`
- [ ] **Agro AI Assistant (solo):**
  - 1–2 challenges you faced and how you solved them → `caseStudy.challenges`
  - the multi-agent design from the resume, once you can point to the code (PyTorch / MobileNetV2, Random Forest and Gemini Vision are now shown: the live API documents them)
  - a public repository, if you want a "Code" button (none is public now)
- [ ] **Smart Interview Platform (completed):** the ML part, if it exists outside the public repository (the repo itself has no ML code, so the site doesn't claim any)
- [ ] **Tech Talk Mentor (team, in development):** your `role`, what you built → `caseStudy.contribution`, one challenge → `caseStudy.challenges`, `year`
- [ ] **SpendWise AI (solo, in development):** optional — one or two problems you solved → `caseStudy.challenges`; a public repository for a "Code" button; move items from `planned` to `features` as they ship (Android app, UPI capture, Excel/PDF exports, offline sync)
- [ ] **AURA, Smart E-Commerce Web:** repositories or live links plus verified details, then publish

### Experience (`experience.ts`)
- [ ] **Datheon internship (hidden since 12 Dec 2026):** completed, but Datheon asks for payment for the certificate, so it is set to `published: false` and removed from the resume and GitHub README. To show it again: add the certificate as `certificate`, set `published: true`, and update `latestInternship` and the "Internship" fact in `profile.ts`
- [ ] **LJ University internship:** official job title, if you had one (the current title describes the work on the certificate)
- [ ] **Hackathon team leadership:** which event(s) you led → add "Team lead" to that activity
- [ ] **Invitations (Dewang Mehta IT Awards 2026, Maverick Effect AI Challenge 2026):** what each invitation was for, and the letter or email as `certificate`
- [ ] **Bharatiya Antariksh Hackathon 2026** and **LJ Innovation Village 2026:** exact month, if you want it shown
- [ ] **Adani University event:** date and certificate (optional)
