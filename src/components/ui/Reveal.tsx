import { useEffect, useRef, type CSSProperties, type HTMLAttributes } from "react";
import { observeReveal } from "../../lib/reveal";

type RevealExtra = {
  /** Seconds to wait after the block comes into view (for staggered lists). */
  delay?: number;
  /** How far below its place the block starts, in px. */
  y?: number;
  /** A 3D rise: the block swings up from below like a card standing up. */
  tilt?: boolean;
};

function revealAttrs(delay: number, y: number, tilt: boolean, style: CSSProperties | undefined) {
  const vars: Record<string, string> = {};
  if (delay) vars["--reveal-delay"] = `${delay}s`;
  if (y !== 18) vars["--reveal-y"] = `${y}px`;
  return { "data-reveal": tilt ? "tilt" : "", style: { ...vars, ...style } as CSSProperties };
}

/**
 * Fades content up once as it enters the viewport. Plain CSS transitions started by one
 * shared IntersectionObserver (lib/reveal.ts); off for reduced motion (styles/index.css).
 */
export function Reveal({ delay = 0, y = 18, tilt = false, style, ...rest }: HTMLAttributes<HTMLDivElement> & RevealExtra) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => observeReveal(ref.current), []);
  return <div ref={ref} {...revealAttrs(delay, y, tilt, style)} {...rest} />;
}

/** Same as <Reveal>, rendered as a list item so lists stay valid HTML. */
export function RevealLi({ delay = 0, y = 18, tilt = false, style, ...rest }: HTMLAttributes<HTMLLIElement> & RevealExtra) {
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => observeReveal(ref.current), []);
  return <li ref={ref} {...revealAttrs(delay, y, tilt, style)} {...rest} />;
}
