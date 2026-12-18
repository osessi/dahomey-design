"use client";

import { useSyncExternalStore } from "react";

// Shared by the hero scene's pause button and the other looping demos.
let paused = false;
const listeners = new Set<() => void>();

export function setDemosPaused(value: boolean) {
  paused = value;
  listeners.forEach((l) => l());
}

/** True while the visitor has paused the page's looping demos. */
export function useDemosPaused(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => paused,
    () => false,
  );
}
