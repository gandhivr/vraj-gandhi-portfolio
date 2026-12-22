import { useEffect } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
import { hashTarget, measureSectionsAbove } from "./deferredSections";

/**
 * Page-to-page animation with the browser's View Transitions API.
 *
 * Every click on an internal link to another page (home ⇄ case study) is routed through
 * document.startViewTransition: the browser snapshots the old page, React renders the new
 * one synchronously, and the two are crossfaded on the compositor (styles: index.css,
 * "Page transitions"). On a project card, the screenshot and title are marked
 * [data-vt-shot] / [data-vt-title]; they get the names the case study page uses
 * (vt-shot / vt-title), so the browser morphs them into place. "Next case study" works
 * the same way: its title morphs into the next page's heading.
 *
 * Browsers without the API, and visitors who prefer reduced motion, get normal navigation.
 * Links with modifier keys, target="_blank" or a download attribute are left alone.
 */
export function useViewTransitionLinks() {
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!("startViewTransition" in document)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return;
      if (url.pathname === "/") return; // the 3D landing page is a separate document
      if (url.pathname === location.pathname) return; // same page: hash jumps scroll as usual

      // Stops react-router's own <Link> handler, which runs later in the same click.
      e.preventDefault();

      // The page being left keeps none of its own names (a case study's cover and title,
      // [data-vt-static]); only the clicked card's screenshot and title morph.
      for (const el of document.querySelectorAll<HTMLElement>("[data-vt-static]")) el.style.viewTransitionName = "none";
      const card = link.closest("[data-vt-card]");
      const marked = card ? ([...card.querySelectorAll<HTMLElement>("[data-vt-shot], [data-vt-title]")] as HTMLElement[]) : [];
      for (const el of marked) el.style.viewTransitionName = el.hasAttribute("data-vt-shot") ? "vt-shot" : "vt-title";

      const to = url.pathname + url.search + url.hash;
      const transition = document.startViewTransition(() => {
        flushSync(() => navigate(to));
        // Land on the right spot before the new page is captured, without smooth scrolling.
        const target = url.hash ? hashTarget(url.hash) : null;
        if (target) {
          measureSectionsAbove(target);
          target.scrollIntoView({ behavior: "instant" });
        } else window.scrollTo({ top: 0, behavior: "instant" });
      });
      transition.finished.finally(() => {
        for (const el of marked) el.style.viewTransitionName = "";
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);
}
