import type { Project } from "../content/types";
import { getProject } from "../content/projects";

/**
 * Title, description and canonical path of every page. Used twice: by the build
 * (scripts/prerender.mjs writes them into each page's HTML, so link previews on
 * LinkedIn, WhatsApp, etc. are right without JavaScript) and by useDocumentMeta
 * when the visitor moves between pages inside the app.
 */
export interface RouteMeta {
  title: string;
  description: string;
  path: string;
  /** Pages that should not appear in search results (the 404 page). */
  noindex?: boolean;
}

export const SITE_TITLE = "Vraj Gandhi — AI/ML Engineer & Full Stack Developer";

export const HOME_DESCRIPTION =
  "Vraj Gandhi is a BSc IT student at LJ University building AI-powered, full-stack applications with React, TypeScript, Node.js, Python and MongoDB. Projects, case studies, resume and contact.";

export function homeMeta(): RouteMeta {
  return { title: SITE_TITLE, description: HOME_DESCRIPTION, path: "/" };
}

export function caseStudyMeta(project: Project): RouteMeta {
  return {
    title: `${project.title} — case study · Vraj Gandhi`,
    description: `${project.tagline} ${project.summary}`,
    path: `/work/${project.slug}`,
  };
}

export function notFoundMeta(): RouteMeta {
  return { title: "Page not found · Vraj Gandhi", description: HOME_DESCRIPTION, path: "/404", noindex: true };
}

export function metaFor(pathname: string): RouteMeta {
  if (pathname === "/") return homeMeta();
  const slug = pathname.match(/^\/work\/([^/]+)\/?$/)?.[1];
  const project = slug ? getProject(slug) : undefined;
  return project ? caseStudyMeta(project) : notFoundMeta();
}
