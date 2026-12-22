// Pre-renders every page to static HTML after `vite build` (run by `npm run build`).
//
// Each page (home, every published case study, and the 404 page) gets its own HTML file
// with the page already drawn and its own title, description and social-preview tags.
// Visitors see the content before any JavaScript loads; React then "hydrates" it
// (main.tsx) instead of drawing it from scratch. Search engines and link previews
// (LinkedIn, WhatsApp, Slack) read the right title and description for each page.
//
//   /                 → dist/index.html, copied from landing/index.html (the 3D landing page)
//   /professional     → dist/professional.html (this app's home page)
//   /work/<slug>      → dist/work/<slug>.html
//   /404              → dist/404.html (Vercel serves it for unknown addresses)
//
// Input: dist/index.html (the client build) and dist-ssr/entry-server.js
// (`vite build --ssr src/entry-server.tsx --outDir dist-ssr`), which is deleted afterwards.

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const ssrDir = path.join(root, "dist-ssr");

const template = await readFile(path.join(dist, "index.html"), "utf8");
const { render, routes, metaFor, siteUrl } = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);

const ROOT_TAG = '<div id="root"></div>';
if (!template.includes(ROOT_TAG)) throw new Error(`prerender: ${ROOT_TAG} not found in dist/index.html`);

const escapeAttr = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const escapeText = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Replace exactly one match in the page head, or fail the build (a template change must not silently drop SEO tags). */
function replaceOnce(html, pattern, replacement, label) {
  const matches = html.match(new RegExp(pattern.source, "g"));
  if (!matches || matches.length !== 1) throw new Error(`prerender: expected one ${label} in index.html, found ${matches?.length ?? 0}`);
  return html.replace(pattern, () => replacement);
}

/** A <meta> tag's content attribute, whatever the whitespace or line breaks between attributes. */
const metaTag = (attr, key) => new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`);

function withMeta(html, meta) {
  const url = `${siteUrl}${meta.path}`;
  // The home page head in index.html is written by hand (it has its own social description).
  if (meta.path === "/professional") return html;
  const title = escapeAttr(meta.title);
  const description = escapeAttr(meta.description);

  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeText(meta.title)}</title>`, "<title>");
  html = replaceOnce(html, metaTag("name", "description"), `<meta name="description" content="${description}" />`, "description");
  html = replaceOnce(html, metaTag("property", "og:title"), `<meta property="og:title" content="${title}" />`, "og:title");
  html = replaceOnce(html, metaTag("property", "og:description"), `<meta property="og:description" content="${description}" />`, "og:description");
  html = replaceOnce(html, metaTag("property", "og:url"), `<meta property="og:url" content="${url}" />`, "og:url");
  html = replaceOnce(html, metaTag("name", "twitter:title"), `<meta name="twitter:title" content="${title}" />`, "twitter:title");
  html = replaceOnce(html, metaTag("name", "twitter:description"), `<meta name="twitter:description" content="${description}" />`, "twitter:description");

  const canonical = /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/;
  if (meta.noindex) {
    html = replaceOnce(html, canonical, '<meta name="robots" content="noindex" />', "canonical link");
  } else {
    html = replaceOnce(html, canonical, `<link rel="canonical" href="${url}" />`, "canonical link");
    html = replaceOnce(html, metaTag("property", "og:type"), '<meta property="og:type" content="article" />', "og:type");
  }
  return html;
}

// /work/<slug> → work/<slug>.html: served at the address without ".html" by Vercel
// ("cleanUrls" in vercel.json) and by `vite preview`.
function outputFile(route) {
  return path.join(dist, ...route.split("/").filter(Boolean)) + ".html";
}

for (const route of routes) {
  const appHtml = render(route);
  if (!appHtml.includes("<main")) throw new Error(`prerender: ${route} rendered without its <main> element`);
  // data-route: main.tsx hydrates only when the address matches the page that was pre-rendered
  // (404.html is served for every unknown address, so there it renders afresh).
  const html = withMeta(template, metaFor(route)).replace(ROOT_TAG, () => `<div id="root" data-route="${route}">${appHtml}</div>`);
  const file = outputFile(route);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
  console.log(`prerender  ${route.padEnd(36)} → ${path.relative(root, file)}  ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB`);
}

// The 3D landing page is the first thing visitors see. It is plain HTML and needs no processing.
const landing = await readFile(path.join(root, "landing", "index.html"), "utf8");
await writeFile(path.join(dist, "index.html"), landing);
console.log("landing    /                                    → dist/index.html");

await rm(ssrDir, { recursive: true, force: true });
