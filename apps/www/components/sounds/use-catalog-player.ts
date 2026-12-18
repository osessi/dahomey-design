"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { effectiveOutput, usePrefersReducedMotion, useSoundSettings } from "@/registry/dahomey/ui/sound/sound-context";
import { loadSound, playBuffer, resumeAudio, type Playback } from "@/registry/dahomey/ui/sound/sound-engine";
import { soundAudioPath } from "@/lib/sounds/types";

export type CatalogPlayer = {
  /** The sound playing now. */
  playing: string | null;
  /** The sound being fetched before it plays. */
  loading: string | null;
  /** Plays a sound (from where it was paused, or from `at`, 0 to 1), or pauses it when it plays. */
  toggle: (slug: string, at?: number) => void;
  /** Position of a sound, 0 to 1: where it plays or where it was paused. */
  progress: (slug: string) => number;
};

/**
 * One player for the whole catalogue: a single sound at a time, pause and
 * resume per sound, on the engine of the use-sound item, under the page's
 * SoundProvider (volume, mute, reduced motion).
 */
export function useCatalogPlayer(): CatalogPlayer {
  const settings = useSoundSettings();
  const reducedMotion = usePrefersReducedMotion();
  const output = effectiveOutput({ volume: 1, playbackRate: 1 }, settings, reducedMotion);
  const [playing, setPlaying] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const current = useRef<{ slug: string; playback: Playback } | null>(null);
  /** Where each paused sound stopped, 0 to 1. */
  const paused = useRef(new Map<string, number>());
  const request = useRef(0);
  const out = useRef(output);
  useEffect(() => {
    out.current = output;
    current.current?.playback.setVolume(output.volume);
  });

  const halt = useCallback(() => {
    const now = current.current;
    current.current = null;
    if (!now) return;
    const at = now.playback.position() / now.playback.buffer.duration;
    if (at > 0.01 && at < 0.99) paused.current.set(now.slug, at);
    now.playback.stop();
  }, []);

  const toggle = useCallback(
    async (slug: string, at?: number) => {
      const id = ++request.current;
      if (current.current?.slug === slug && at === undefined) {
        halt();
        setPlaying(null);
        return;
      }
      halt();
      setPlaying(null);
      setLoading(slug);
      const ctx = await resumeAudio();
      let buffer: AudioBuffer;
      try {
        if (!ctx) throw new Error("no audio");
        buffer = await loadSound(soundAudioPath(slug));
      } catch {
        if (id === request.current) setLoading(null);
        return;
      }
      // Another sound was asked for meanwhile.
      if (id !== request.current || !ctx) return;
      setLoading(null);
      const from = (at ?? paused.current.get(slug) ?? 0) * buffer.duration;
      paused.current.delete(slug);
      const playback = playBuffer(ctx, buffer, {
        volume: out.current.volume,
        offset: from,
        onEnd: () => {
          if (current.current?.playback !== playback) return;
          current.current = null;
          setPlaying(null);
        },
      });
      current.current = { slug, playback };
      setPlaying(slug);
    },
    [halt],
  );

  useEffect(() => () => current.current?.playback.stop(), []);

  const progress = useCallback((slug: string) => {
    const now = current.current;
    if (now?.slug === slug) return now.playback.position() / now.playback.buffer.duration;
    return paused.current.get(slug) ?? 0;
  }, []);

  return useMemo(() => ({ playing, loading, toggle: (s, at) => void toggle(s, at), progress }), [playing, loading, toggle, progress]);
}
