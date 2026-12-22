# Vraj Gandhi: 3D portfolio

A robot made of thousands of glossy beads follows the pointer, then breaks apart and rebuilds as an object from each project as you scroll.

The site has two parts:

| Address | What it is | Source |
| --- | --- | --- |
| `/` | 3D landing page, the first thing visitors see | `landing/index.html` |
| `/professional` | Professional portfolio | React app in `src/` |
| `/work/<project>` | Case studies | `src/content/projects.ts` |

The 3D page is plain HTML, CSS and JavaScript with a small WebGL2 renderer of its own and no libraries. Its sculptures and shadows are calculated ahead of time into `public/beads/`, so it never freezes while loading.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Edit the professional portfolio

All its content is in `src/content/`. See [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md).

## Edit the 3D page

Both parts keep their own text, so change a fact (CGPI, a new project) in both places.

Everything is in `landing/index.html`.

| To change | Look for |
| --- | --- |
| Projects | `const projects` |
| Skills, events, certificates, repositories | `const skills`, `events`, `certs`, `repos` |
| About, experience, contact | the HTML sections `#about`, `#journey`, `#contact` |
| Figures such as CGPI and hackathon count | `<dl class="nums">`, and the CGPI in `#journey` |
| Page colours | `:root` at the top; each project's `g` (ground) and `t` (text) |
| 3D sculptures | `const S` in `scripts/build-beads.mjs`, then run `node scripts/build-beads.mjs` |
| "Your name, built in beads" play area | `<section id="play">` and `const word` in `landing/index.html` |

Certificates go in `public/certificates/`, screenshots in `public/projects/`. To update the resume, replace `public/resume/Vraj_Gandhi_Resume.pdf` and keep the file name.

## Deploy

Vercel runs `npm run build` and serves `dist/`; `vercel.json` holds the settings. The contact form needs `VITE_WEB3FORMS_ACCESS_KEY` (see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)).

- **From GitHub:** connect this repository once in Vercel under Project → Settings → Git. After that, pushing to `main` updates the live site and every other branch gets a preview link.
- **From a computer:** `npx vercel@latest link --project vraj-gandhi-portfolio`, then `npx vercel@latest deploy --prod`.
