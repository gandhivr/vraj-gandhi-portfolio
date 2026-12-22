// Generates public/sitemap.xml and public/robots.txt from the published projects.
// Runs before every build (see package.json "build"). Site URL comes from VITE_SITE_URL
// (environment or .env / .env.production), falling back to the default Vercel URL.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_URL = "https://vraj-gandhi-portfolio.vercel.app";

function readEnvFile(name) {
  const file = resolve(root, name);
  if (!existsSync(file)) return {};
  const out = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

const env = { ...readEnvFile(".env"), ...readEnvFile(".env.production"), ...process.env };
const site = (env.VITE_SITE_URL || DEFAULT_URL).replace(/\/$/, "");

// Read slugs + published flags straight from the content file, so the sitemap never lists a draft.
// Whole-line comments are stripped first: draft notes such as "then set published: true" must not count.
const source = readFileSync(resolve(root, "src/content/projects.ts"), "utf8").replace(/^\s*\/\/.*$/gm, "");
const slugs = [];
const re = /slug:\s*"([^"]+)"[\s\S]*?published:\s*(true|false)/g;
let m;
while ((m = re.exec(source))) if (m[2] === "true") slugs.push(m[1]);
if (slugs.length === 0) throw new Error("generate-seo: no published projects found — check src/content/projects.ts");

const today = new Date().toISOString().slice(0, 10);
const urls = [
  { loc: `${site}/`, priority: "1.0" },
  { loc: `${site}/professional`, priority: "0.9" },
  ...slugs.map((s) => ({ loc: `${site}/work/${s}`, priority: "0.8" })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`).join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${site}/sitemap.xml
`;

mkdirSync(resolve(root, "public"), { recursive: true });
writeFileSync(resolve(root, "public/sitemap.xml"), sitemap);
writeFileSync(resolve(root, "public/robots.txt"), robots);
console.log(`generate-seo: ${urls.length} URLs for ${site}`);
