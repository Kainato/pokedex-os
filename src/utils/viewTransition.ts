import { flushSync } from "react-dom";

interface ViewTransitionOptions {
  // false skips the root crossfade so the previous page does not show through the modal.
  animateRoot?: boolean;
  // Element that morphs into the element named by update; its name is cleared before render.
  morph?: { from: HTMLElement; name: string } | null;
}

export function runViewTransition(
  update: () => void,
  { animateRoot = true, morph = null }: ViewTransitionOptions = {},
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

  if (morph) morph.from.style.viewTransitionName = morph.name;

  const transition = document.startViewTransition(() => {
    if (morph) morph.from.style.viewTransitionName = "";
    flushSync(update);
  });

void transition.finished.then(
    () => {
      delete root.dataset.vtInstantRoot;
    },
    () => {
      delete root.dataset.vtInstantRoot;
    },
  );
}
