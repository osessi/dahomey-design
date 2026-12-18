"use client";

/**
 * snapcn local fonts, from snapcn (https://snapcn.dev).
 * Copyright (c) 2026 Sri Nath (snap-cn). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/**
 * Fonts of the compositions: they paint with the project's Geist (next/font's --font-geist-sans and
 * --font-geist-mono, else the Geist family by name), the same face as the rest of the interface.
 * Same shape as @remotion/google-fonts' loadFont(), so a composition keeps its code: nothing is
 * downloaded from Google. Load Geist in your Remotion root if you render videos outside the page.
 */

type Loaded = { fontFamily: string; fonts: Record<string, Record<string, Record<string, string>>>; unicodeRanges: Record<string, string>; waitUntilDone: () => Promise<undefined> };

function family(variable: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value ? `${value}, ${fallback}` : fallback;
}

const ready = (): Promise<undefined> =>
  typeof document === "undefined" || !document.fonts ? Promise.resolve(undefined) : document.fonts.ready.then(() => undefined);

const loaded = (fontFamily: string): Loaded => ({ fontFamily, fonts: {}, unicodeRanges: {}, waitUntilDone: ready });

/** Geist (sans). The arguments of @remotion/google-fonts are accepted and ignored. */
export function loadFont(..._args: unknown[]): Loaded {
  return loaded(family("--font-geist-sans", "Geist, ui-sans-serif, system-ui, sans-serif"));
}

/** Geist Mono. */
export function loadMonoFont(..._args: unknown[]): Loaded {
  return loaded(family("--font-geist-mono", "'Geist Mono', ui-monospace, monospace"));
}

/** What @remotion/google-fonts' getInfo() gives, without font files: the face is the project's. */
export function getInfo(): { fontFamily: string; fonts: Record<string, Record<string, Record<string, string>>> } {
  return { fontFamily: loadFont().fontFamily, fonts: {} };
}
