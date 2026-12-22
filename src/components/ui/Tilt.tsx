import { useEffect, useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { canUseTilt, subscribeTilt } from "../../lib/deviceTilt";

/**
 * Tilts its content in 3D towards the pointer, with a soft light reflection.
 * On phones it leans with the phone's tilt instead (motion sensor, while on screen); where
 * there's no sensor reading, `touchScroll` cards turn with scrolling. Never with reduced
 * motion. Uses CSS transforms only, no layout work.
 */
export function Tilt({
  children,
  className = "",
  rounded = "rounded-xl",
  max = 5,
  depth = false,
  touchScroll = false,
}: {
  children: ReactNode;
  className?: string;
  /** Corner radius of the content, so the reflection matches its shape. */
  rounded?: string;
  /** Maximum tilt in degrees. */
  max?: number;
  /** Keep children in 3D space, so ones with translateZ float in front and parallax as it tilts. */
  depth?: boolean;
  /** On touch screens (no pointer to follow), turn gently in 3D while scrolling past instead (CSS .tilt-scroll). */
  touchScroll?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      if (!canUseTilt()) return;
      // Phones: lean with the phone's tilt, but only while the card is on screen.
      let stop: (() => void) | null = null;
      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !stop) {
          stop = subscribeTilt((x, y) => {
            el.dataset.gyro = ""; // a real reading: CSS turns the scroll-linked tilt off
            el.dataset.tilting = "true";
            el.style.transform = `perspective(1100px) rotateX(${(y * max * 1.3).toFixed(2)}deg) rotateY(${(x * max * 1.3).toFixed(2)}deg)`;
            el.style.setProperty("--glare-x", `${(50 + x * 50).toFixed(1)}%`);
            el.style.setProperty("--glare-y", `${(50 - y * 50).toFixed(1)}%`);
          });
        } else if (!entry.isIntersecting && stop) {
          stop();
          stop = null;
        }
      });
      io.observe(el);
      return () => {
        io.disconnect();
        stop?.();
        el.style.transform = "";
        el.dataset.tilting = "false";
        delete el.dataset.gyro;
      };
    }

    let rect = el.getBoundingClientRect();
    let raf = 0;
    let rx = 0;
    let ry = 0;
    let gx = 50;
    let gy = 50;
    let hovering = false;

    const apply = () => {
      raf = 0;
      el.style.transform = hovering ? `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.015, 1.015, 1)` : "";
      el.style.setProperty("--glare-x", `${gx}%`);
      el.style.setProperty("--glare-y", `${gy}%`);
      el.dataset.tilting = hovering ? "true" : "false";
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onEnter = () => {
      rect = el.getBoundingClientRect();
      hovering = true;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      ry = (x - 0.5) * 2 * max;
      rx = (0.5 - y) * 2 * max;
      gx = x * 100;
      gy = y * 100;
      hovering = true;
      schedule();
    };
    const onLeave = () => {
      hovering = false;
      schedule();
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.style.transform = "";
    };
  }, [reduced, max]);

  return (
    <div
      ref={ref}
      data-tilting="false"
      className={`group/tilt relative ${rounded} transition-transform duration-300 ease-out will-change-transform motion-reduce:transition-none ${depth ? "preserve-3d" : ""} ${touchScroll ? "tilt-scroll" : ""} ${className}`}
    >
      {children}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${rounded} opacity-0 transition-opacity duration-300 group-data-[tilting=true]/tilt:opacity-100`}
        style={{
          background: "radial-gradient(520px circle at var(--glare-x, 50%) var(--glare-y, 50%), rgb(255 255 255 / 0.09), transparent 45%)",
        }}
      />
    </div>
  );
}
