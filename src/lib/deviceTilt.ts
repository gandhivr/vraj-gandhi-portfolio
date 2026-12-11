/**
 * Phone tilt (motion sensor) as the touch-screen stand-in for the mouse: the hero stack and
 * <Tilt> cards lean as the phone tilts, the way they follow the pointer on a laptop.
 *
 * Readings are relative to how the phone is being held (the neutral angle slowly follows the
 * phone, so any comfortable angle reads as level), smoothed, and run from -1 to 1:
 * x > 0 when the right edge dips, y > 0 when the top edge tips away. One shared sensor
 * listener runs only while something is subscribed (i.e. on screen).
 *
 * Android browsers deliver orientation events without asking. iOS only does after a
 * permission prompt, which a portfolio shouldn't spring on visitors, so iPhones simply get
 * no readings and keep the scroll-linked tilt instead.
 */
type Listener = (x: number, y: number) => void;

const RANGE = 16; // degrees of tilt for a full lean
const FOLLOW = 0.006; // how fast the neutral angle follows the phone, per reading (~3 s)
const SMOOTH = 0.14; // per frame

const listeners = new Set<Listener>();
let neutralB: number | null = null;
let neutralG = 0;
let targetX = 0;
let targetY = 0;
let raf = 0;

/** Latest smoothed reading. `seen` turns true with the first real sensor event. */
export const tilt = { x: 0, y: 0, seen: false };

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

function onOrientation(e: DeviceOrientationEvent) {
  if (e.beta == null || e.gamma == null) return;
  let b = e.beta;
  let g = e.gamma;
  // landscape: the screen's axes are the device's axes swapped
  const angle = screen.orientation?.angle ?? 0;
  if (angle === 90) [b, g] = [-g, b];
  else if (angle === 270) [b, g] = [g, -b];

  if (neutralB === null) {
    neutralB = b;
    neutralG = g;
  }
  neutralB += (b - neutralB) * FOLLOW;
  neutralG += (g - neutralG) * FOLLOW;
  targetX = clamp((g - neutralG) / RANGE);
  targetY = clamp((neutralB - b) / RANGE);
  tilt.seen = true;
  if (!raf) raf = requestAnimationFrame(step);
}

function step() {
  tilt.x += (targetX - tilt.x) * SMOOTH;
  tilt.y += (targetY - tilt.y) * SMOOTH;
  for (const l of listeners) l(tilt.x, tilt.y);
  raf = Math.abs(targetX - tilt.x) + Math.abs(targetY - tilt.y) > 0.002 ? requestAnimationFrame(step) : 0;
}

/** True on touch-first devices that might have a motion sensor. */
export function canUseTilt(): boolean {
  return typeof window !== "undefined" && "DeviceOrientationEvent" in window && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
}

/** Calls `listener` with each smoothed reading while subscribed; returns the unsubscribe function. */
export function subscribeTilt(listener: Listener): () => void {
  if (!canUseTilt()) return () => {};
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("deviceorientation", onOrientation);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.removeEventListener("deviceorientation", onOrientation);
    cancelAnimationFrame(raf);
    raf = 0;
    neutralB = null; // re-level next time
    targetX = targetY = tilt.x = tilt.y = 0;
  };
}
