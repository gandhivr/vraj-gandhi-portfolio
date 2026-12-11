import type { SkillGroup } from "../../content/types";
import { measureSectionsAbove } from "../../lib/deferredSections";

// The four plates of the hero "stack" — read top to bottom. The same object
// drives the 3D scene, its SVG fallback and the accessible DOM legend.
export interface StackLayer {
  id: NonNullable<SkillGroup["layer"]>;
  label: string;
  detail: string;
  skillGroup: SkillGroup["id"];
  color: string;
}

export const STACK_LAYERS: StackLayer[] = [
  { id: "interface", label: "Interface", detail: "React · TypeScript · Tailwind", skillGroup: "frontend", color: "#8fb3ff" },
  { id: "intelligence", label: "Intelligence", detail: "NumPy · Pandas · scikit-learn", skillGroup: "ai", color: "#a48cff" },
  { id: "logic", label: "Logic", detail: "Node.js · Express · PHP", skillGroup: "backend", color: "#5f93ff" },
  { id: "data", label: "Data", detail: "MongoDB · MySQL · PostgreSQL", skillGroup: "database", color: "#8fb3ff" },
];

/**
 * Drag-to-spin state, written by pointer handlers in HeroVisual and read every frame
 * by the scene (a mutable ref, so dragging never re-renders React).
 * offset: extra rotation in radians · velocity: radians per second after release.
 */
export interface SpinState {
  offset: number;
  velocity: number;
  dragging: boolean;
}

export const SKILL_FOCUS_EVENT = "portfolio:focus-skill-group";

/** Scrolls to the Skills section and highlights the matching group. */
export function focusSkillGroup(group: SkillGroup["id"]) {
  window.dispatchEvent(new CustomEvent(SKILL_FOCUS_EVENT, { detail: group }));
  const skills = document.getElementById("skills");
  measureSectionsAbove(skills);
  skills?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/**
 * How the real-time 3D scene (~270 KB of gzipped JavaScript plus continuous GPU work) is used:
 * - "eager": tablets and desktops load it once the page is idle.
 * - "on-view": capable phones load it only when the stack scrolls into view (it is below the
 *   fold there), so the first load stays as fast as before; the CSS 3D stack shows meanwhile.
 * - "off": data-saver users, low-power devices and browsers without WebGL 2 keep the CSS stack.
 */
export type SceneMode = "eager" | "on-view" | "off";

export function sceneMode(): SceneMode {
  if (typeof window === "undefined") return "off";
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return "off";
  const phone = window.matchMedia("(max-width: 767px)").matches;
  if ((nav.hardwareConcurrency ?? 8) < (phone ? 6 : 4)) return "off";
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return "off";
  if (!hasWebGL()) return "off";
  return phone ? "on-view" : "eager";
}

/**
 * Cheap capability check. Creating a throwaway WebGL context to test support
 * costs ~150 ms of main-thread time, so it is not done here: if context creation
 * later fails (blocklisted GPU, WebGL disabled), react-three-fiber rethrows the
 * error during render and HeroVisual's error boundary keeps the SVG fallback.
 */
export function hasWebGL(): boolean {
  // three.js requires WebGL 2
  return typeof window !== "undefined" && "WebGL2RenderingContext" in window;
}

/** Thrown when the 3D canvas cannot get a WebGL 2 context; HeroVisual then keeps the SVG. */
export class WebGLUnavailableError extends Error {
  constructor() {
    super("WebGL 2 is unavailable; showing the static illustration instead.");
    this.name = "WebGLUnavailableError";
  }
}
