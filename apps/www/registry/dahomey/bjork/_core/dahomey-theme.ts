"use client";

/**
 * BJORK UI, _core/dahomey-theme.ts, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useSyncExternalStore } from "react";

// Dahomey keeps the mode on <html data-theme="dark|light">. This hook answers what BJORK's code
// asks next-themes for (resolvedTheme, theme), and setTheme writes the same attribute.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  return () => observer.disconnect();
}

function getMode() {
  const root = document.documentElement;
  if (root.dataset.theme === "light" || root.dataset.theme === "dark") return root.dataset.theme;
  return root.classList.contains("dark") ? "dark" : "light";
}

export function useTheme() {
  const mode = useSyncExternalStore(subscribe, getMode, () => "dark");
  return {
    theme: mode,
    resolvedTheme: mode,
    setTheme: (next: string) => {
      if (next === "light" || next === "dark") document.documentElement.dataset.theme = next;
    },
  };
}
