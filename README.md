# Vraj Gandhi: 3D portfolio

A robot made of thousands of glossy beads follows the pointer, then breaks apart and rebuilds as an object from each project as you scroll.

One static page: HTML, CSS and plain JavaScript with a small WebGL2 renderer of its own and no libraries. Vercel has nothing to build. Sculptures and their shadows are calculated ahead of time into `public/beads/`, so the page never freezes while loading.

## Run it locally

```bash
npx serve public
```

## Edit it

Everything is in `public/index.html`.

| To change | Look for |
| --- | --- |
| Projects | `const projects` |
| Skills, events, certificates, repositories | `const skills`, `events`, `certs`, `repos` |
| About, experience, contact | the HTML sections `#about`, `#journey`, `#contact` |
| Figures such as CGPI and hackathon count | `<dl class="nums">`, and the CGPI in `#journey` |
| Page colours | `:root` at the top; each project's `g` (ground) and `t` (text) |
| 3D sculptures | `const S` in `scripts/build-beads.mjs`, then run `node scripts/build-beads.mjs` |

Certificates go in `public/certificates/`, screenshots in `public/projects/`. To update the resume, replace `public/resume/Vraj_Gandhi_Resume.pdf` and keep the file name.

## Deploy

Vercel serves the `public/` folder; `vercel.json` holds all the settings.

- **From GitHub:** connect this repository once in Vercel under Project → Settings → Git. After that, pushing to `main` updates the live site and every other branch gets a preview link.
- **From a computer:** `npx vercel@latest link --project vraj-gandhi-portfolio`, then `npx vercel@latest deploy --prod`.

Old `/work/<project>` links redirect to the matching project on the page.

The previous React version is in the Git history at commit `35336c4`.
