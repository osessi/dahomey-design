"use client";

/*
 * One volume and one mute switch for every sound inside: useSound and
 * SoundButton read them. With `storageKey`, the choice is remembered in
 * localStorage. Pair it with a mute toggle somewhere in the interface:
 *
 *   const { muted, setMuted } = useSoundSettings();
 *   <button aria-pressed={muted} onClick={() => setMuted(!muted)}>Son</button>
 */

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { SoundContext, type ReducedMotionSound, type SoundSettings } from "./sound-context";

export { useSoundSettings } from "./sound-context";

export type SoundProviderProps = {
  children: ReactNode;
  /** Starting master volume, 0 to 1. Default 1. */
  defaultVolume?: number;
  /** Start muted. Default false. */
  defaultMuted?: boolean;
  /** What "reduce motion" does to sounds: "soften" (default), "mute" or "ignore". */
  reducedMotion?: ReducedMotionSound;
  /** localStorage key to remember the volume and mute switch. */
  storageKey?: string;
};

const clamp = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 1));

export function SoundProvider({ children, defaultVolume = 1, defaultMuted = false, reducedMotion = "soften", storageKey }: SoundProviderProps) {
  const [volume, setVolumeState] = useState(() => clamp(defaultVolume));
  const [muted, setMuted] = useState(defaultMuted);
  const [restored, setRestored] = useState(!storageKey);

  // Read the remembered choice once mounted (the server renders the defaults).
  useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) ?? "null") as { volume?: unknown; muted?: unknown } | null;
      /* eslint-disable react-hooks/set-state-in-effect -- read once from the browser after hydration */
      if (typeof saved?.volume === "number") setVolumeState(clamp(saved.volume));
      if (typeof saved?.muted === "boolean") setMuted(saved.muted);
    } catch {
      // Unreadable: keep the defaults.
    }
    setRestored(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [storageKey]);

  useEffect(() => {
    if (!storageKey || !restored) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ volume, muted }));
    } catch {
      // Storage full or blocked: the choice lasts for the visit.
    }
  }, [storageKey, restored, volume, muted]);

  const value = useMemo<SoundSettings>(
    () => ({ volume, muted, reducedMotion, setVolume: (v) => setVolumeState(clamp(v)), setMuted }),
    [volume, muted, reducedMotion],
  );
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}
