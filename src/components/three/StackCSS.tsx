import { useEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { subscribeTilt } from "../../lib/deviceTilt";
import { observeReveal } from "../../lib/reveal";
import { STACK_LAYERS } from "./layers";

// Where the glowing "data" pulses run down through the stack, as fractions of a plate's side.
const PULSES: [number, number][] = [
  [0.24, 0.59],
  [0.59, 0.24],
  [0.76, 0.76],
  [0.41, 0.41],
  [0.76, 0.24],
];

const DEG_PER_PX = 0.45; // swipe sensitivity
const TAP_SLOP = 8; // px a finger may move and still count as a tap

interface Props {
  active: number | null;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
  /** Stop every animation (off-screen, or the WebGL scene has taken over). */
  paused: boolean;
  /** Swipe / drag to spin, tap or click a layer. Off once the WebGL scene is shown. */
  interactive: boolean;
  reduced: boolean;
}

/**
 * The hero's four-layer stack, built from real 3D planes with CSS transforms. It's the
 * stack phones see (and what shows while the WebGL scene loads on desktop): it assembles
 * when it comes into view, spins slowly, breathes, spreads apart as you scroll and sends
 * pulses down through the layers. Every animation is a transform or opacity change, so the
 * GPU runs it without main-thread work. Swipe to spin it; tap a layer to light it up.
 * Styles: "CSS 3D stack" in styles/index.css.
 */
export function StackCSS({ active, onHover, onSelect, paused, interactive, reduced }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const turn = useRef<HTMLDivElement>(null);
  const g = useRef({ down: false, x0: 0, y0: 0, x: 0, t: 0, t0: 0, deg: 0, v: 0, moved: false, raf: 0 });

  // [data-in] starts the assembly animation the first time the stack scrolls into view
  useEffect(() => observeReveal(root.current), []);
  useEffect(() => () => cancelAnimationFrame(g.current.raf), []);

  // phones: the stack leans as the phone tilts (--lx / --ly feed .cs-tilt's transform)
  useEffect(() => {
    const el = root.current;
    if (!el || paused || reduced) return;
    const stop = subscribeTilt((x, y) => {
      el.style.setProperty("--lx", x.toFixed(3));
      el.style.setProperty("--ly", y.toFixed(3));
    });
    return () => {
      stop();
      el.style.removeProperty("--lx");
      el.style.removeProperty("--ly");
    };
  }, [paused, reduced]);

  const setDeg = (deg: number) => {
    g.current.deg = deg;
    turn.current?.style.setProperty("--drag", `${deg}deg`);
  };

  const plateAt = (x: number, y: number): number | null => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-plate]");
    return el && root.current?.contains(el) ? Number(el.dataset.plate) : null;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || (e.pointerType === "mouse" && e.button !== 0)) return;
    cancelAnimationFrame(g.current.raf);
    Object.assign(g.current, { down: true, x0: e.clientX, y0: e.clientY, x: e.clientX, t: e.timeStamp, t0: e.timeStamp, v: 0, moved: false });
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = g.current;
    if (!interactive) return;
    if (!s.down) {
      // mouse hover (desktop without WebGL): light up the layer under the pointer
      if (e.pointerType === "mouse") {
        const i = plateAt(e.clientX, e.clientY);
        if (i !== active) onHover(i);
      }
      return;
    }
    if (!s.moved && Math.hypot(e.clientX - s.x0, e.clientY - s.y0) > TAP_SLOP) {
      s.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!s.moved) return;
    const dx = e.clientX - s.x;
    const dt = Math.max(8, e.timeStamp - s.t) / 1000;
    setDeg(s.deg + dx * DEG_PER_PX);
    s.v = (dx * DEG_PER_PX) / dt;
    s.x = e.clientX;
    s.t = e.timeStamp;
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = g.current;
    if (!s.down) return;
    s.down = false;
    if (!s.moved) {
      const i = plateAt(e.clientX, e.clientY);
      if (e.pointerType === "mouse") {
        if (i !== null) onSelect(i);
      } else {
        onHover(i === active ? null : i); // tap: light the layer up (tap again to clear)
      }
      return;
    }
    // a little momentum after a swipe, unless the visitor prefers reduced motion
    if (reduced || e.timeStamp - s.t > 80 || Math.abs(s.v) < 30) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      s.v *= Math.pow(0.04, dt); // ~96% of the speed gone after a second
      setDeg(s.deg + s.v * dt);
      if (Math.abs(s.v) > 4) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  };

  const onPointerCancel = () => {
    g.current.down = false; // the browser took the gesture over (vertical scroll)
  };

  const onPointerLeave = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && !g.current.down && active !== null) onHover(null);
  };

  return (
    <div
      ref={root}
      className="cs-stack"
      data-watch-in=""
      data-paused={paused || undefined}
      data-interactive={interactive || undefined}
      role="img"
      aria-label="Illustration of a four-layer stack: interface, intelligence, logic and data"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerLeave={onPointerLeave}
    >
      <div className="cs-glow" aria-hidden="true" />
      <div className="cs-tilt" aria-hidden="true">
        <div ref={turn} className="cs-turn">
          <div className="cs-spin">
            {STACK_LAYERS.map((layer, i) => (
              <div
                key={layer.id}
                className="cs-slot"
                data-active={active === i || undefined}
                style={{ "--i": i, "--k": 1.5 - i, "--c": layer.color, "--dot": i === 1 ? "#a48cff" : "#5f93ff" } as CSSProperties}
              >
                <div className="cs-explode">
                  <div className="cs-float">
                    <div className="cs-intro">
                      <div className="cs-lift">
                        <span className="cs-side cs-side-n" />
                        <span className="cs-side cs-side-e" />
                        <span className="cs-side cs-side-s" />
                        <span className="cs-side cs-side-w" />
                        <div className={`cs-face ${i % 2 === 0 ? "cs-glass" : "cs-solid"}`} data-plate={i}>
                          <span className="cs-dots" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {PULSES.map(([a, b], n) => (
              <span key={n} className="cs-pulse" style={{ left: `${a * 100}%`, top: `${b * 100}%`, "--n": n } as CSSProperties} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
