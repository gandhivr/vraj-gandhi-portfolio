import { useEffect } from "react";
import type { RouteMeta } from "../lib/routeMeta";

function setMeta(selector: string, attr: "content" | "href", value: string) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

/**
 * Keeps the title, description and canonical URL in step when the visitor moves
 * between pages inside the app. (The first page load already has them in its HTML,
 * written at build time from the same RouteMeta.)
 */
export function useDocumentMeta({ title, description, path, noindex }: RouteMeta) {
  useEffect(() => {
    document.title = title;
    const url = `${__SITE_URL__}${path}`;
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[name="twitter:description"]', "content", description);
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (noindex) {
      if (!robots) {
        robots = document.createElement("meta");
        robots.name = "robots";
        document.head.append(robots);
      }
      robots.content = "noindex";
    } else robots?.remove();
  }, [title, description, path, noindex]);
}
