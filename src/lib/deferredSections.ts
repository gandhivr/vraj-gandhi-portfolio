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
    if (link) measureSectionsAbove(hashTarget(link.getAttribute("href") ?? ""));
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}
