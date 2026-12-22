import { useEffect, useRef } from "react";

/**
 * Hairline reading-progress indicator under the navigation.
 * Updates only on scroll/resize (passive listeners, one read per animation frame)
 * and writes a transform directly, so it never re-renders React or forces layout on load.
 */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      style={{ transform: "scaleX(0)" }}
      className="fixed inset-x-0 top-0 z-[55] h-px origin-left bg-gradient-to-r from-volt-500 via-volt-300 to-iris-400 transition-transform duration-150 ease-out motion-reduce:transition-none"
    />
  );
}
