import { defineConfig, loadEnv, type Plugin } from "vite";
import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const DEFAULT_SITE_URL = "https://vraj-gandhi-portfolio.vercel.app";

// Replaces __SITE_URL__ in index.html (canonical, Open Graph, JSON-LD)
// with VITE_SITE_URL, so changing domain is a single env var.
function siteUrlPlugin(siteUrl: string): Plugin {
  return {
    name: "site-url",
    transformIndexHtml: (html) => html.replaceAll("__SITE_URL__", siteUrl),
  };
}

// Preloads the Latin subsets of the three variable fonts (build only), so text
// renders in its final font on first paint instead of swapping and shifting layout.
function preloadFontsPlugin(): Plugin {
  const wanted = /^assets\/(sora|inter|jetbrains-mono)-latin-wght-normal-[\w-]+\.woff2$/;
  return {
    name: "preload-fonts",
    transformIndexHtml: {
      order: "post",
      handler(_html, ctx) {
        if (!ctx.bundle) return [];
        return Object.keys(ctx.bundle)
          .filter((file) => wanted.test(file))
          .map((file) => ({
            tag: "link",
            attrs: { rel: "preload", href: `/${file}`, as: "font", type: "font/woff2", crossorigin: "" },
            injectTo: "head" as const,
          }));
      },
    },
  };
}

// `npm run dev`: "/" shows the 3D landing page, as on the live site; other pages use the React app.
function landingPlugin(): Plugin {
  return {
    name: "landing",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== "/") return next();
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(readFileSync("landing/index.html"));
      });
    },
  };
}

// The 3D hero is loaded with React.lazy, so three.js lands in its own
// chunk and never blocks the first paint of the page text.
export default defineConfig(({ mode, isSsrBuild }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, "");

  return {
    plugins: [react(), tailwindcss(), siteUrlPlugin(siteUrl), preloadFontsPlugin(), landingPlugin()],
    define: {
      __SITE_URL__: JSON.stringify(siteUrl),
    },
    build: {
      target: "es2022",
      sourcemap: false,
      chunkSizeWarningLimit: 1200,
      // The pre-render build (entry-server.tsx → dist-ssr) only needs the JavaScript
      copyPublicDir: !isSsrBuild,
    },
  };
});
