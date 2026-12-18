"use client";

/**
 * Mode (Dahomey), from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useSyncExternalStore } from "react";

export type Mode = "dark" | "light";

/** The page's mode: Dahomey's data-theme, else a `dark` class, else the system setting. */
function read(): Mode {
  const root = document.documentElement;
  const attr = root.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  if (root.classList.contains("dark")) return "dark";
  if (root.classList.contains("light")) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", onChange);
  };
}

/** The theme a component draws with: the one it is given, else the page's mode. */
export function useMode<T extends string = Mode>(given?: T): T | Mode {
  const mode = useSyncExternalStore(subscribe, read, () => "dark" as Mode);
  return given ?? mode;
}
