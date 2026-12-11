import { Component, lazy, Suspense, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { StackCSS } from "./StackCSS";
import { sceneMode, type SpinState } from "./layers";

const SPIN_PER_PX = 0.011; // radians of rotation per pixel dragged
const MAX_SPIN_SPEED = 9; // radians per second

const StackScene = lazy(() => import("./StackScene"));

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface Props {
  active: number | null;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
}

/**
 * Loads the WebGL scene once the page is idle (desktops, tablets) or once the stack scrolls
 * into view (capable phones), pauses it when off-screen and renders on demand for reduced
 * motion. The CSS 3D stack (StackCSS) shows while it loads, and stays for low-power and
 * data-saver devices, browsers without WebGL 2, or if the scene fails.
 */
export function HeroVisual({ active, onHover, onSelect }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [mode] = useState(sceneMode);
  const webgl = mode !== "off";
  // Hints depend on the device, so they appear only after hydration (the pre-rendered HTML can't know it).
  const [hint, setHint] = useState<"touch" | "mouse" | null>(null);
  useEffect(() => setHint(window.matchMedia("(pointer: coarse)").matches ? "touch" : "mouse"), []);
  // phones and tablets: lighter materials (no transmission), fewer particles, lower resolution
  const [small] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches);
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (mode === "off") return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    let idle = 0;
    let timer = 0;
    const load = (timeout: number) => {
      if (w.requestIdleCallback) idle = w.requestIdleCallback(() => setMount(true), { timeout });
      else timer = window.setTimeout(() => setMount(true), 400);
    };
    let io: IntersectionObserver | undefined;
    let still = 0;
    // Setting up WebGL is a burst of main-thread work: on phones, wait until scrolling has
    // paused, so any hitch lands while the visitor is looking at the stack, not mid-flick.
    const onScroll = () => {
      window.clearTimeout(still);
      still = window.setTimeout(() => {
        window.removeEventListener("scroll", onScroll);
        load(1500);
      }, 300);
    };
    if (mode === "eager") load(1500);
    else {
      // phones: start once a quarter of the stack is on screen
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          io?.disconnect();
          window.addEventListener("scroll", onScroll, { passive: true });
          onScroll();
        },
        { threshold: 0.25 },
      );
      if (ref.current) io.observe(ref.current);
    }
    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(still);
      if (idle) w.cancelIdleCallback?.(idle);
      window.clearTimeout(timer);
    };
  }, [mode]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const frameloop = !visible ? "never" : reduced ? "demand" : "always";
  const showFallback = !webgl || failed || !ready;

  // Drag (mouse, pen, or a horizontal swipe on tablets) to spin the stack.
  // Not offered with reduced motion, where the scene only renders on demand.
  const spin = useRef<SpinState>({ offset: 0, velocity: 0, dragging: false });
  const last = useRef({ x: 0, t: 0 });
  const [dragging, setDragging] = useState(false);
  const canDrag = webgl && ready && !failed && !reduced;

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!canDrag || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    spin.current.dragging = true;
    spin.current.velocity = 0;
    last.current = { x: e.clientX, t: e.timeStamp };
    setDragging(true);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!spin.current.dragging) return;
    const dx = e.clientX - last.current.x;
    const dt = Math.max(8, e.timeStamp - last.current.t) / 1000;
    spin.current.offset += dx * SPIN_PER_PX;
    spin.current.velocity = Math.max(-MAX_SPIN_SPEED, Math.min(MAX_SPIN_SPEED, (dx * SPIN_PER_PX) / dt));
    last.current = { x: e.clientX, t: e.timeStamp };
  };
  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!spin.current.dragging) return;
    spin.current.dragging = false;
    // a pause before letting go means no fling
    if (e.timeStamp - last.current.t > 80) spin.current.velocity = 0;
    setDragging(false);
  };

  return (
    <div
      ref={ref}
      className={`relative h-full w-full ${canDrag ? `touch-pan-y select-none ${dragging ? "cursor-grabbing" : active !== null ? "cursor-pointer" : "cursor-grab"}` : ""}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className={`absolute inset-0 [container-type:size] transition-opacity duration-700 ${showFallback ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <StackCSS
          active={active}
          onHover={onHover}
          onSelect={onSelect}
          paused={!visible || !showFallback}
          interactive={showFallback}
          reduced={reduced}
        />
      </div>
      {webgl && mount && !failed && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
          <SceneBoundary onError={() => setFailed(true)}>
            <Suspense fallback={null}>
              <StackScene
                frameloop={frameloop}
                active={active}
                onHover={onHover}
                onSelect={onSelect}
                reduced={reduced}
                small={small}
                spin={spin}
                onReady={() => setReady(true)}
                eventSource={document.getElementById("root") ?? undefined}
              />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
      {hint && (canDrag || showFallback) && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 right-0 flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-steel-500"
        >
          <span className="inline-block size-1.5 rounded-full bg-volt-400/70" />
          {hint === "touch" ? "Swipe to spin · tap a layer" : "Drag to rotate · click a layer"}
        </p>
      )}
    </div>
  );
}
