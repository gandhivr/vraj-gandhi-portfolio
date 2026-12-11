# Deployment guide

The site is static: `npm run build` produces `dist/` with every page pre-rendered to HTML, which any static host can serve. These steps use **Vercel** (free tier is enough). `vercel.json` already sets clean URLs (`/work/<slug>` without `.html`), long-term caching for hashed assets, and security headers.

---

## 1. Put the project on GitHub

```bash
cd portfolio
git init
git add .
git commit -m "Portfolio: initial version"
```

Create an empty repository on GitHub (for example `gandhivr/portfolio`), then:

```bash
git remote add origin https://github.com/gandhivr/portfolio.git
git branch -M main
git push -u origin main
```

`.gitignore` already excludes `node_modules`, `dist` and every `.env*` file except `.env.example`. **Never commit `.env`.**

## 2. Set up contact-form delivery (Web3Forms)

The contact form posts to [Web3Forms](https://web3forms.com), a free form-to-email service. No server or database is needed.

1. Open https://web3forms.com and enter **vrajgandhi.tech@gmail.com** (or whichever inbox should receive messages).
2. Web3Forms emails you an **Access Key**.
3. Keep the key for step 3. It is a public key that can only send to your inbox, so it is safe in front-end code.

Without a key the site still works. The form then says it will open the visitor's email app with the message filled in, and does exactly that. It never claims a message was sent.

## 3. Import into Vercel

1. Sign in at https://vercel.com with GitHub.
2. **Add New… → Project**, then pick the repository.
3. Vercel detects **Vite**. Keep the defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
4. Open **Environment Variables** and add:

   | Name | Value | Notes |
   | --- | --- | --- |
   | `VITE_WEB3FORMS_ACCESS_KEY` | your Access Key | enables real delivery |
   | `VITE_SITE_URL` | `https://<your-domain>` | no trailing slash; used for canonical URLs, Open Graph tags and the sitemap |

5. **Deploy.**

The default `VITE_SITE_URL` is `https://vraj-gandhi-portfolio.vercel.app`. If Vercel gives the project a different address, set `VITE_SITE_URL` to it and redeploy. Your resume already links to `https://vraj-gandhi-portfolio.vercel.app/`, so try to claim that project name. If it isn't available, update the link in the resume.

> Environment variables are read at **build time**. After changing one, redeploy: Deployments → … → Redeploy.

### Or: deploy straight from this computer (no GitHub needed)

Your Vercel account already has a project called **vraj-gandhi-portfolio** that owns `vraj-gandhi-portfolio.vercel.app`. To publish this folder to it, run these in a terminal opened in the `portfolio` folder:

```bash
npx vercel@latest login
npx vercel@latest link --yes --project vraj-gandhi-portfolio
npx vercel@latest deploy --prod
```

- `login` shows a link; open it in your browser and approve.
- `link` connects this folder to the existing project. You only do it once; it creates a `.vercel` folder, which is ignored.
- `deploy --prod` uploads the source and Vercel runs `npm run build` itself. `.vercelignore` keeps `node_modules`, `dist` and any `.env` file out of the upload.

Run `npx vercel@latest deploy --prod` again whenever you change the content. If a deploy goes wrong, Vercel → Project → Deployments lets you promote an earlier version back to live.

## 4. Custom domain (optional)

1. Vercel → Project → **Settings → Domains → Add**, then enter the domain.
2. Add the DNS records Vercel shows at your registrar.
3. Set `VITE_SITE_URL` to the new domain and redeploy.

## 5. After the first deploy

- [ ] Open the site on a phone and on a laptop.
- [ ] Send yourself a test message through the contact form and confirm it arrives. The site shows "Message delivered" only after Web3Forms confirms.
- [ ] Download the resume from the hero and from the contact section.
- [ ] Open a case study directly, e.g. `/work/greenride-ai`, and refresh the page. It should load, not 404.
- [ ] Paste the site URL into LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/) to check the preview image.
- [ ] Optional: add the site to [Google Search Console](https://search.google.com/search-console) and submit `https://<your-domain>/sitemap.xml`.
- [ ] Run [PageSpeed Insights](https://pagespeed.web.dev/) on the live URL.

## 6. Updating the site

Edit files in `src/content/` (see [CONTENT-GUIDE.md](CONTENT-GUIDE.md)), then:

```bash
git add .
git commit -m "Update content"
git push
```

Vercel rebuilds and deploys automatically on every push to `main`.

### Refreshing the GitHub snapshot

The GitHub section loads live data in the browser. The snapshot in `src/data/github-snapshot.json` is only the fallback for when the API is rate-limited, so refresh it now and then:

```bash
npm run github:snapshot
```

Optionally set a `GITHUB_TOKEN` environment variable first to avoid the 60-requests-per-hour anonymous limit. The token is used only by this local script and is never bundled into the site.

## Other hosts

The build writes one HTML file per page: `dist/index.html`, `dist/work/<slug>.html` for each case study and `dist/404.html`. Any static host works if it serves `/work/<slug>` from `work/<slug>.html` and uses `404.html` for unknown addresses. Do **not** add a catch-all rewrite to `index.html`: unknown addresses should get the 404 page.

- **Netlify:** build `npm run build`, publish `dist`. Both behaviours are the default.
- **Cloudflare Pages:** build `npm run build`, output `dist`. Both behaviours are the default.
- **GitHub Pages:** works when the site is served from the root of a domain (a custom domain or `<user>.github.io`), not from a `/<repo>/` sub-path.
