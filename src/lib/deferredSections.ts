/**
 * Home sections use `content-visibility: auto` (.defer-render in styles/index.css): until a
 * section nears the viewport it is not laid out and takes an estimated height. A long
 * in-page jump would then aim at a position worked out from estimates, and land short of or
 * past its target once the sections it passes take their real height.
 *
 * Calling this just before a jump lays out for real only the deferred sections above the
 * target (and the one containing it), so the scroll target is exact without drawing the
 * whole page. They stay rendered for two frames, long enough for the browser to record their
 * real heights (`contain-intrinsic-size: auto`), and then go back to being skipped.
 */
const MARK = "measure-now";
let marked: Element[] = [];
let pending = 0;

export function measureSectionsAbove(target: Element | null) {
  if (!target) return;
  for (const el of marked) el.classList.remove(MARK);
  // FOLLOWING is set when the target comes after the section or sits inside it
  marked = [...document.querySelectorAll(".defer-render")].filter(
    (el) => el !== target && el.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
  for (const el of marked) el.classList.add(MARK);
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(() => {
    pending = requestAnimationFrame(() => {
      for (const el of marked) el.classList.remove(MARK);
      marked = [];
    });
  });
}

/** The element a "#id" link or location hash points to. */
export const hashTarget = (hash: string) => (hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null);

/**
 * Same-page links (#work, #contact…) are left to the browser, which keeps native focus,
 * history and smooth scrolling; this only makes sure the sections are measured first.
 * The listener runs before the browser follows the link, as part of the same click.
 */
export function measureSectionsBeforeHashJumps() {
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element | null)?.closest?.("a[href^='#']");
    if (!link) return;
    const target = hashTarget(link.getAttribute("href") ?? "");
    measureSectionsAbove(target);
    if (target) settleOnTarget(target);
  };
  document.addEventListener("click", onClick);
  return () => {
    document.removeEventListener("click", onClick);
    cancelSettle();
  };
}

/**
 * The browser fixes where a smooth scroll ends before it starts. If content above the target
 * grows on the way (the GitHub section swaps its build-time snapshot for live data when it
 * comes near), the scroll stops short. Once it ends, line the target up again. Gives up if
 * the visitor scrolls, taps or presses a key meanwhile, so it never fights them.
 */
let cancelSettle = () => {};
function settleOnTarget(target: Element) {
  cancelSettle();
  if (!("onscrollend" in window)) return;
  const stop = () => {
    window.removeEventListener("scrollend", onEnd);
    for (const t of INTERRUPTS) window.removeEventListener(t, stop);
    window.clearTimeout(timer);
    cancelSettle = () => {};
  };
  const onEnd = () => {
    stop();
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const off = target.getBoundingClientRect().top - pad;
    const atBottom = window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 1;
    if (Math.abs(off) <= 2 || (off > 0 && atBottom)) return;
    measureSectionsAbove(target);
    target.scrollIntoView({ block: "start" });
  };
  window.addEventListener("scrollend", onEnd);
  for (const t of INTERRUPTS) window.addEventListener(t, stop, { passive: true });
  const timer = window.setTimeout(stop, 5000);
  cancelSettle = stop;
}
const INTERRUPTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
