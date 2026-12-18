/**
 * Apparence, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

let restoreFrame: number | undefined;

export function updateSiteTheme(update: (root: HTMLElement) => void) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  update(root);
  void root.offsetHeight;
  if (restoreFrame !== undefined) cancelAnimationFrame(restoreFrame);
  restoreFrame = requestAnimationFrame(() => {
    root.classList.remove("theme-switching");
    restoreFrame = undefined;
  });
}
