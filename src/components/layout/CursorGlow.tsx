import { useEffect, useRef } from "react";

/**
 * A soft light that follows the mouse behind the page content, so the dark surfaces
 * feel lit rather than flat. On touch screens it follows the finger while it's on the
 * screen (tapping or scrolling), a little smaller and brighter, then fades out.
 * Skipped with reduced motion. It moves with a transform (compositor only) and stops
 * animating when it catches up.
 */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const touch = !mouse && window.matchMedia("(pointer: coarse)").matches;
    if (!mouse && !touch) return;

    const R = 320; // half the glow's size
    const scale = touch ? 0.72 : 1;
    if (touch) el.style.background = "radial-gradient(circle, rgb(61 123 255 / 0.16), rgb(138 107 255 / 0.06) 40%, transparent 68%)";
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 3;
    let cx = x;
    let cy = y;
    let raf = 0;
    let shown = false;

    const loop = () => {
      cx += (x - cx) * (touch ? 0.22 : 0.14);
      cy += (y - cy) * (touch ? 0.22 : 0.14);
      el.style.transform = `translate3d(${cx - R}px, ${cy - R}px, 0) scale(${scale})`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.4 ? requestAnimationFrame(loop) : 0;
    };
    const moveTo = (nx: number, ny: number) => {
      x = nx;
      y = ny;
      if (!shown) {
        // appear under the finger / pointer instead of sliding in from the last spot
        cx = x;
        cy = y;
        shown = true;
        if (touch) el.style.transitionDuration = "250ms"; // a tap is short: light up quickly
        el.style.opacity = "1";
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const hide = () => {
      shown = false;
      if (touch) el.style.transitionDuration = "900ms";
      el.style.opacity = "0";
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || e.pointerType === "pen") moveTo(e.clientX, e.clientY);
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) moveTo(t.clientX, t.clientY);
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) hide();
    };

    if (mouse) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", hide);
    } else {
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
      window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 -z-10 size-[640px] rounded-full opacity-0 transition-opacity duration-700 will-change-transform"
      style={{ background: "radial-gradient(circle, rgb(61 123 255 / 0.085), rgb(138 107 255 / 0.03) 40%, transparent 68%)" }}
    />
  );
}
