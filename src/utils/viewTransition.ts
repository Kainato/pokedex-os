import { flushSync } from "react-dom";

export function runViewTransition(update: () => void): void {
  const supportsViewTransitions = "startViewTransition" in document;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (!supportsViewTransitions || prefersReducedMotion) {
    update();
    return;
  }

  document.startViewTransition(() => {
    flushSync(update);
  });
}
