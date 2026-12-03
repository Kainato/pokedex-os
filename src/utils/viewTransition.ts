import { flushSync } from "react-dom";

interface ViewTransitionOptions {
  // false skips the root crossfade so the previous page does not show through the modal.
  animateRoot?: boolean;
}

export function runViewTransition(
  update: () => void,
  { animateRoot = true }: ViewTransitionOptions = {},
): void {
  const supportsViewTransitions = "startViewTransition" in document;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (!supportsViewTransitions || prefersReducedMotion) {
    update();
    return;
  }

  const root = document.documentElement;
  if (!animateRoot) root.dataset.vtInstantRoot = "";

  const transition = document.startViewTransition(() => {
    flushSync(update);
  });

  transition.finished.finally(() => {
    delete root.dataset.vtInstantRoot;
  });
}
