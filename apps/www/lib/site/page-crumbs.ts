"use client";

import { useEffect, useSyncExternalStore } from "react";

/*
 * Breadcrumbs a page names itself. The top bar derives its crumbs from the path, which is
 * enough for guides and catalogues; an item page of a large catalogue (an isometric figure,
 * a sound) knows its own title, so it hands its crumbs over here once mounted.
 */

type Entry = { path: string; crumbs: string[] };

let current: Entry | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** The crumbs the page at `path` gave, or null (the server render, and every other page). */
export function usePageCrumbs(path: string): string[] | null {
  const entry = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  return entry && entry.path === path ? entry.crumbs : null;
}

/** Gives the top bar this page's crumbs while it is mounted. */
export function useSetPageCrumbs(path: string, crumbs: string[]) {
  const key = crumbs.join("\u0000");
  useEffect(() => {
    const entry = { path, crumbs: key.split("\u0000") };
    current = entry;
    emit();
    return () => {
      if (current === entry) {
        current = null;
        emit();
      }
    };
  }, [path, key]);
}
