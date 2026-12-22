// Build-time entry for pre-rendering (scripts/prerender.mjs). Never shipped to browsers.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { publishedProjects } from "./content/projects";

import { HOME_PATH } from "./lib/routeMeta";

export { metaFor } from "./lib/routeMeta";

export const siteUrl: string = __SITE_URL__;

/** Every page to pre-render; "/404" becomes 404.html. */
export const routes = [HOME_PATH, ...publishedProjects.map((p) => `/work/${p.slug}`), "/404"];

export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}
