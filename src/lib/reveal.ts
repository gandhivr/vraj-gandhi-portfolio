/**
 * Fade-up-on-scroll for <Reveal> blocks ([data-reveal]): one shared IntersectionObserver
 * marks each block [data-in] the first time it comes into view, and CSS (styles/index.css,
 * "Reveal on scroll") transitions it into place. Blocks are only hidden once JavaScript is
 * running (html.js, set in index.html), so the pre-rendered page is complete without it.
 */
let io: IntersectionObserver | null = null;

function observer() {
  io ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-in", "");
        io?.unobserve(entry.target);
      }
    },
    // reveal a little after the block's top edge enters, as before
    { rootMargin: "0px 0px -12% 0px" },
  );
  return io;
}

/** Watches one block; returns a cleanup function. */
export function observeReveal(el: Element | null): (() => void) | undefined {
  if (!el || el.hasAttribute("data-in")) return;
  if (typeof IntersectionObserver === "undefined") {
    el.setAttribute("data-in", "");
    return;
  }
  const o = observer();
  o.observe(el);
  return () => o.unobserve(el);
}

/**
 * Watches every block already in the page (the pre-rendered HTML), before React hydrates it.
 * [data-watch-in] elements only want the [data-in] flag and style their own entrance
 * (the hero's CSS 3D stack); watching them here lets it start without waiting for React.
 */
export function observeAllReveals() {
  document.querySelectorAll("[data-reveal]:not([data-in]), [data-watch-in]:not([data-in])").forEach((el) => observeReveal(el));
}
