"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

/*
 * Global sound settings: one volume and one mute switch for every sound of the
 * page. Works without a provider (full volume, not muted); <SoundProvider>
 * makes them adjustable and can remember them.
 */

/**
 * What "reduce motion" does to sounds. The setting is about motion, so it is
 * only a hint: by default it softens sounds rather than silencing them.
 * - "soften": half volume (default)
 * - "mute": no sound at all
 * - "ignore": no change
 */
export type ReducedMotionSound = "soften" | "mute" | "ignore";

export type SoundSettings = {
  /** Master volume, 0 to 1. */
  volume: number;
  muted: boolean;
  reducedMotion: ReducedMotionSound;
  setVolume: (volume: number) => void;
  setMuted: (muted: boolean) => void;
};

const noop = () => {};

export const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  volume: 1,
  muted: false,
  reducedMotion: "soften",
  setVolume: noop,
  setMuted: noop,
};

export const SoundContext = createContext<SoundSettings>(DEFAULT_SOUND_SETTINGS);

/** The settings of the nearest <SoundProvider>, or the defaults. */
export function useSoundSettings(): SoundSettings {
  return useContext(SoundContext);
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const subscribe = (onChange: () => void) => {
  if (typeof window === "undefined" || !window.matchMedia) return noop;
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Whether the visitor asked to reduce motion. False on the server. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

/**
 * The gain and rate a sound really gets, from its own volume and rate, the
 * global settings and the reduced-motion hint. Pure.
 */
export function effectiveOutput(
  own: { volume: number; playbackRate: number },
  settings: Pick<SoundSettings, "volume" | "muted" | "reducedMotion">,
  reducedMotion: boolean,
): { volume: number; playbackRate: number; silent: boolean } {
  const hint = reducedMotion ? settings.reducedMotion : "ignore";
  const silent = settings.muted || settings.volume <= 0 || hint === "mute";
  const volume = silent ? 0 : Math.max(0, own.volume) * Math.min(1, Math.max(0, settings.volume)) * (hint === "soften" ? 0.5 : 1);
  return { volume, playbackRate: own.playbackRate, silent };
}
