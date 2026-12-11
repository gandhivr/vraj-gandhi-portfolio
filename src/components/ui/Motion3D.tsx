import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

/**
 * Scroll-linked 3D entrance: the content starts tilted back in space and settles flat
 * as it scrolls into view. A CSS scroll-driven animation (.depth-in in styles/index.css):
 * the browser runs it on the compositor, with no JavaScript and no layout reads while
 * scrolling. Flat for reduced-motion users and in browsers without scroll timelines.
 */
export function DepthIn({
  children,
  className = "",
  side = "center",
}: {
  children: ReactNode;
  className?: string;
  /** Which side of the layout the content sits on; it turns in towards the centre. */
  side?: "left" | "right" | "center";
}) {
  const turn = side === "left" ? 12 : side === "right" ? -12 : 0;
  return (
    <div className={`depth-in ${className}`} style={{ "--turn": `${turn}deg` } as CSSProperties}>
      {children}
    </div>
  );
}

/**
 * Counts a number up from zero once (e.g. "8.58": the whole part and the decimals count
 * together). Pure CSS (.count-up in styles/index.css animates a registered custom
 * property that feeds a CSS counter), so it starts with the first paint of the
 * pre-rendered page and costs no JavaScript. The digits on screen are hidden from screen
 * readers, which read the final value instead; reduced-motion users see it straight away.
 */
export function CountUp({ value }: { value: string }) {
  const match = value.match(/^(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) return <>{value}</>;
  const [, whole, decimals] = match;
  return (
    <>
      <span aria-hidden="true" className="tabular-nums">
        <span className="count-up" style={{ "--to": Number(whole) } as CSSProperties} />
        {decimals !== undefined && (
          <>
            .<span className={`count-up${decimals.length === 2 ? " count-up-2" : ""}`} style={{ "--to": Number(decimals) } as CSSProperties} />
          </>
        )}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}

/**
 * Pulls its content a few pixels towards the pointer while hovered, like a magnet.
 * Mouse/trackpad only; does nothing with reduced motion or on touch screens.
 */
export function Magnetic({ children, strength = 0.28, max = 8 }: { children: ReactNode; strength?: number; max?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    const apply = () => {
      raf = 0;
      el.style.transform = tx || ty ? `translate3d(${tx}px, ${ty}px, 0)` : "";
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const r = el.getBoundingClientRect();
      const clamp = (v: number) => Math.max(-max, Math.min(max, v));
      tx = clamp((e.clientX - (r.left + r.width / 2)) * strength);
      ty = clamp((e.clientY - (r.top + r.height / 2)) * strength);
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.style.transform = "";
    };
  }, [reduced, strength, max]);

  return (
    <span ref={ref} className="inline-flex transition-transform duration-300 ease-out motion-reduce:transition-none">
      {children}
    </span>
  );
}
