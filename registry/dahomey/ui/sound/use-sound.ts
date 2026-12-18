"use client";

/*
 * useSound: plays a sound with the Web Audio API.
 *
 *   const [play, { stop, pause, isPlaying }] = useSound(click001Sound, { volume: 0.6 });
 *   <button onClick={() => play()}>…</button>
 *
 * The file is fetched and decoded once per page (preloaded on mount by
 * default), every play is a fresh buffer source, pause() remembers the
 * position and the next play() resumes from it. Sprites name segments of one
 * file: useSound(ui, { sprite: { tap: [0, 120], done: [400, 600] } }), then
 * play("done"). The global volume and mute of <SoundProvider> apply, and
 * "reduce motion" softens sounds by default (see sound-context.ts).
 *
 * Same call shape as soundcn's useSound (https://github.com/kapishdima/soundcn,
 * MIT License, Copyright (c) 2026 KapishDima), on Dahomey's own engine.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { effectiveOutput, usePrefersReducedMotion, useSoundSettings } from "./sound-context";
import { loadSound, playBuffer, resumeAudio, type Playback, type SoundAsset, type SoundSprite } from "./sound-engine";

export type UseSoundOptions = {
  /** Gain of this sound, 0 to 1. Default 1. */
  volume?: number;
  /** Speed and pitch. Default 1. */
  playbackRate?: number;
  /** Segments of the file: id → [start, duration] in milliseconds. */
  sprite?: SoundSprite;
  /** Restart instead of layering when play() is called while playing. Default true. */
  interrupt?: boolean;
  /** Fetch and decode on mount, so the first play starts at once. Default true. */
  preload?: boolean;
  loop?: boolean;
  /** false turns this sound off (a user preference, for example). Default true. */
  soundEnabled?: boolean;
  /** Stop when the component unmounts. Default true. */
  stopOnUnmount?: boolean;
  onPlay?: () => void;
  onEnd?: () => void;
  onPause?: () => void;
  onStop?: () => void;
};

export type PlayOptions = { volume?: number; playbackRate?: number };

/** play(), play("sprite-id") or play({ volume }) / play("id", { volume }). Resolves once the sound starts (or is skipped). */
export type PlayFunction = (spriteOrOptions?: string | PlayOptions, options?: PlayOptions) => Promise<void>;

export type SoundControls = {
  stop: () => void;
  pause: () => void;
  isPlaying: boolean;
  isLoaded: boolean;
  /** Duration in seconds, once known. */
  duration: number | null;
  /** Current position in seconds (for progress bars: read it in requestAnimationFrame). */
  position: () => number;
  sound: SoundAsset;
};

export type UseSoundReturn = readonly [PlayFunction, SoundControls];

export function useSound(sound: SoundAsset, options: UseSoundOptions = {}): UseSoundReturn {
  // sprite, loop, interrupt and the callbacks are read at play time, through `live`.
  const { volume = 1, playbackRate = 1, preload = true, stopOnUnmount = true } = options;
  const settings = useSoundSettings();
  const reducedMotion = usePrefersReducedMotion();
  const output = effectiveOutput({ volume, playbackRate }, settings, reducedMotion);

  const [isPlaying, setIsPlaying] = useState(false);
  /** The source decoded last: the sound is loaded when it is this one. */
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const isLoaded = loadedSrc === sound.src;
  const [duration, setDuration] = useState<number | null>(sound.duration ?? null);
  const playbackRef = useRef<Playback | null>(null);
  const pausedAt = useRef(0);
  const live = useRef({ options, output });
  useEffect(() => {
    live.current = { options, output };
  });

  useEffect(() => {
    pausedAt.current = 0;
    if (!preload) return;
    let cancelled = false;
    loadSound(sound.src).then(
      (buffer) => {
        if (cancelled) return;
        setLoadedSrc(sound.src);
        setDuration(buffer.duration);
      },
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [sound.src, preload]);

  // The global volume and mute reach a sound that is already playing.
  useEffect(() => {
    playbackRef.current?.setVolume(output.volume);
  }, [output.volume]);

  const halt = useCallback(() => {
    const current = playbackRef.current;
    playbackRef.current = null;
    current?.stop();
    setIsPlaying(false);
    return current;
  }, []);

  const stop = useCallback(() => {
    halt();
    pausedAt.current = 0;
    live.current.options.onStop?.();
  }, [halt]);

  const pause = useCallback(() => {
    const current = playbackRef.current;
    if (!current) return;
    const at = current.position();
    halt();
    pausedAt.current = at < current.buffer.duration - 0.01 ? at : 0;
    live.current.options.onPause?.();
  }, [halt]);

  const play = useCallback<PlayFunction>(
    async (spriteOrOptions, maybeOptions) => {
      const id = typeof spriteOrOptions === "string" ? spriteOrOptions : undefined;
      const overrides = (typeof spriteOrOptions === "object" ? spriteOrOptions : maybeOptions) ?? {};
      const { options: opts, output: out } = live.current;
      if (opts.soundEnabled === false || out.silent) return;
      const segment = id ? opts.sprite?.[id] : undefined;
      if (id && !segment) throw new Error(`useSound: no sprite "${id}" in ${sound.name}`);

      const ctx = await resumeAudio();
      if (!ctx) return;
      let buffer: AudioBuffer;
      try {
        buffer = await loadSound(sound.src);
      } catch {
        return;
      }
      setLoadedSrc(sound.src);
      setDuration(buffer.duration);

      if (playbackRef.current) {
        if (opts.interrupt === false) {
          // Layer: the previous play keeps going on its own.
          playbackRef.current = null;
        } else halt();
      }
      const resumeFrom = segment ? segment[0] / 1000 : pausedAt.current;
      pausedAt.current = 0;
      const own = effectiveOutput(
        { volume: overrides.volume ?? opts.volume ?? 1, playbackRate: overrides.playbackRate ?? opts.playbackRate ?? 1 },
        settings,
        reducedMotion,
      );
      const playback = playBuffer(ctx, buffer, {
        volume: own.volume,
        playbackRate: own.playbackRate,
        offset: resumeFrom,
        duration: segment ? segment[1] / 1000 : undefined,
        loop: opts.loop,
        onEnd: () => {
          if (playbackRef.current === playback) {
            playbackRef.current = null;
            setIsPlaying(false);
          }
          live.current.options.onEnd?.();
        },
      });
      playbackRef.current = playback;
      setIsPlaying(true);
      opts.onPlay?.();
    },
    [sound.src, sound.name, halt, settings, reducedMotion],
  );

  const stopOnUnmountRef = useRef(stopOnUnmount);
  useEffect(() => {
    stopOnUnmountRef.current = stopOnUnmount;
  });
  useEffect(
    () => () => {
      if (stopOnUnmountRef.current) playbackRef.current?.stop();
      playbackRef.current = null;
    },
    [],
  );

  const position = useCallback(() => playbackRef.current?.position() ?? pausedAt.current, []);

  return [play, { stop, pause, isPlaying, isLoaded, duration, position, sound }] as const;
}
