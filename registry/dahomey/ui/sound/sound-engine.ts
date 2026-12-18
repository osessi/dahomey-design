/*
 * Sound engine of Dahomey Design: one shared AudioContext, sounds fetched and
 * decoded once, and short buffer sources for each play.
 *
 * Based on the sound engine of soundcn (https://github.com/kapishdima/soundcn).
 * MIT License, Copyright (c) 2026 KapishDima. Rewritten for Dahomey Design with
 * URL sources, a shared decode cache, offsets for pause and resume, and sprites.
 */

/** A sound: an MP3 or any format the browser decodes, as a URL or a data URI. */
export type SoundAsset = {
  /** Unique name, e.g. "click-001". */
  name: string;
  /** URL or data URI of the audio file. */
  src: string;
  /** Duration in seconds, when known before decoding. */
  duration?: number;
  /** Licence of the audio, e.g. "CC0-1.0". */
  license?: string;
  /** Who made it. */
  author?: string;
};

/** Named segments of one file: id → [start, duration] in milliseconds. */
export type SoundSprite = Record<string, readonly [start: number, duration: number]>;

type AudioContextConstructor = typeof AudioContext;

let context: AudioContext | null = null;

/** The page's AudioContext, created on first use; null where Web Audio is missing (server, old browsers). */
export function getAudioContext(): AudioContext | null {
  if (context) return context;
  if (typeof window === "undefined") return null;
  const Ctor: AudioContextConstructor | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

/** Browsers start the context suspended until a user gesture: resume it on play. */
export async function resumeAudio(): Promise<AudioContext | null> {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      // Still suspended: the next gesture will resume it.
    }
  }
  return ctx;
}

const buffers = new Map<string, Promise<AudioBuffer>>();

/** Fetches and decodes a sound once; later calls share the same buffer. A failure is not cached. */
export function loadSound(src: string): Promise<AudioBuffer> {
  const cached = buffers.get(src);
  if (cached) return cached;
  const ctx = getAudioContext();
  if (!ctx) return Promise.reject(new Error("Web Audio is not available"));
  const pending = fetch(src)
    .then((response) => {
      if (!response.ok) throw new Error(`${src}: HTTP ${response.status}`);
      return response.arrayBuffer();
    })
    .then((data) => ctx.decodeAudioData(data));
  buffers.set(src, pending);
  pending.catch(() => buffers.delete(src));
  return pending;
}

/** True once a sound is decoded and can start without waiting. */
export function isSoundCached(src: string): boolean {
  return buffers.has(src);
}

export type PlayBufferOptions = {
  /** Gain, 0 to 1 (higher values amplify). Default 1. */
  volume?: number;
  /** Speed and pitch. Default 1. */
  playbackRate?: number;
  /** Where to start, in seconds of the file. Default 0. */
  offset?: number;
  /** How long to play, in seconds of the file. Default: to the end. */
  duration?: number;
  loop?: boolean;
  /** Called when the sound ends by itself (not when stopped). */
  onEnd?: () => void;
};

export type Playback = {
  /** Stops the sound; `onEnd` is not called. */
  stop: () => void;
  /** Changes the gain while the sound plays. */
  setVolume: (volume: number) => void;
  /** Position in seconds of the file. */
  position: () => number;
  /** The decoded buffer. */
  buffer: AudioBuffer;
};

/** Starts one play of a decoded buffer. */
export function playBuffer(ctx: AudioContext, buffer: AudioBuffer, options: PlayBufferOptions = {}): Playback {
  const { volume = 1, playbackRate = 1, offset = 0, duration, loop = false, onEnd } = options;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = playbackRate;
  source.loop = loop;
  gain.gain.value = Math.max(0, volume);
  source.connect(gain);
  gain.connect(ctx.destination);

  const from = Math.min(Math.max(0, offset), buffer.duration);
  const startedAt = ctx.currentTime;
  let stopped = false;
  source.onended = () => {
    source.disconnect();
    gain.disconnect();
    if (!stopped) onEnd?.();
    stopped = true;
  };
  if (duration !== undefined && !loop) source.start(0, from, Math.max(0, duration));
  else source.start(0, from);
  if (loop && duration !== undefined) {
    source.loopStart = from;
    source.loopEnd = from + duration;
  }

  return {
    buffer,
    stop: () => {
      if (stopped) return;
      stopped = true;
      try {
        source.stop();
      } catch {
        // Already stopped.
      }
    },
    setVolume: (v) => {
      gain.gain.setTargetAtTime(Math.max(0, v), ctx.currentTime, 0.015);
    },
    position: () => {
      const elapsed = (ctx.currentTime - startedAt) * playbackRate;
      if (loop) {
        const span = duration ?? buffer.duration - from;
        return from + (span > 0 ? elapsed % span : 0);
      }
      return Math.min(from + elapsed, duration !== undefined ? from + duration : buffer.duration);
    },
  };
}

/** Plays a sound once, outside React: `playSound(click001Sound, { volume: 0.5 })`. */
export async function playSound(sound: SoundAsset | string, options: PlayBufferOptions = {}): Promise<Playback | null> {
  const ctx = await resumeAudio();
  if (!ctx) return null;
  const buffer = await loadSound(typeof sound === "string" ? sound : sound.src);
  return playBuffer(ctx, buffer, options);
}
