import { startTransition, StrictMode } from "react";
import { createRoot, hydrateRoot, type RootOptions } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { WebGLUnavailableError } from "./components/three/layers";
import { observeAllReveals } from "./lib/reveal";
import "./styles/index.css";

const container = document.getElementById("root")!;
const app = (
  <StrictMode>
    {/* useTransitions={false}: page changes render synchronously, which the view-transition
        animation needs (lib/viewTransitions.ts) */}
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </StrictMode>
);
const options: RootOptions = {
  // Errors caught by error boundaries are logged as usual, except the expected
  // "no WebGL" case, which the hero handles by keeping its SVG illustration.
  onCaughtError(error, info) {
    if (error instanceof WebGLUnavailableError) return;
    console.error(error, info.componentStack);
  },
};

// The production build pre-renders every page to HTML (scripts/prerender.mjs), so React
// only attaches to the existing markup. It draws the page afresh when the markup belongs to
// another address (404.html is served for every unknown one) and on the dev server (empty #root).
// Hydrating as a transition lets React work in small slices and yield to the browser in
// between, instead of one long task that would block taps and scrolling on phones.
// Start the fade-up-on-scroll for the pre-rendered blocks now, without waiting for React.
observeAllReveals();
const path = location.pathname.replace(/\.html$/, "").replace(/(.)\/$/, "$1");
if (container.firstElementChild && container.dataset.route === path) startTransition(() => void hydrateRoot(container, app, options));
else createRoot(container, options).render(app);
