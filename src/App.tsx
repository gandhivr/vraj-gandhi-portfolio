import { useEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Nav } from "./components/layout/Nav";
import { Footer } from "./components/layout/Footer";
import { ScrollProgress } from "./components/layout/ScrollProgress";
import { CursorGlow } from "./components/layout/CursorGlow";
import { hashTarget, measureSectionsAbove, measureSectionsBeforeHashJumps } from "./lib/deferredSections";
import { useViewTransitionLinks } from "./lib/viewTransitions";
import Home from "./pages/Home";
// Bundled with the home page (about 3 KB compressed) rather than loaded on demand, so
// opening a case study renders at once and can be animated with a view transition.
import CaseStudy from "./pages/CaseStudy";
import NotFound from "./pages/NotFound";

/** Scroll to top on page change, or to the #hash target when one is given. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    // Arriving from another page (or on first load) jumps straight to the section;
    // a hash change on the same page keeps the smooth scroll.
    const firstLoad = lastPath.current === null;
    const arrived = lastPath.current !== pathname;
    lastPath.current = pathname;
    if (hash) {
      // wait a frame so the target section has rendered
      const raf = requestAnimationFrame(() => {
        const target = hashTarget(hash);
        measureSectionsAbove(target);
        target?.scrollIntoView(arrived ? { behavior: "instant" } : undefined);
      });
      return () => cancelAnimationFrame(raf);
    }
    // First load: the page is pre-rendered, so the visitor may already have scrolled (or the
    // browser restored the position on reload) before this runs. Leave it alone.
    if (firstLoad) return;
    // instant: a page change should not animate a long scroll back to the top
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  useEffect(measureSectionsBeforeHashJumps, []);
  useViewTransitionLinks();
  return null;
}

/**
 * The whole site, without a router: main.tsx wraps it in a BrowserRouter, and the
 * build-time pre-renderer (entry-server.tsx) in a StaticRouter for each page.
 */
export default function App() {
  return (
    <>
      <ScrollManager />
      <a
        href="#main"
        className="sr-only z-[70] rounded-full bg-steel-50 px-4 py-2 text-sm font-medium text-ink-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <CursorGlow />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
