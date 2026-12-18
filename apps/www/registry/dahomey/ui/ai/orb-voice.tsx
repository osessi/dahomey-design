"use client";

import * as React from "react";
import { useClientCheck } from "@/components/dahomey/ai/ai-hooks";
import { createLevelMeter, type LevelMeter } from "@/components/dahomey/ai/audio";
import { Orb, type OrbProps } from "@/components/dahomey/orb/orb";

export type VoiceActivity = "idle" | "listening" | "thinking" | "speaking";

/** What the orb hears or says: a stream, a playing element, or any level getter 0..1. */
export type VoiceSource = MediaStream | HTMLMediaElement | (() => number) | null | undefined;

/** A level getter for a source; meters are opened lazily and closed with the source. */
function useLevel(source: VoiceSource): (() => number) | undefined {
  const meter = React.useRef<LevelMeter | null>(null);
  React.useEffect(() => {
    if (!source || typeof source === "function") return;
    const m = createLevelMeter(source);
    meter.current = m;
    return () => {
      m?.close();
      meter.current = null;
    };
  }, [source]);
  const read = React.useCallback(() => meter.current?.level() ?? 0, []);
  if (typeof source === "function") return source;
  return source ? read : undefined;
}

export type OrbVoiceProps = Omit<OrbProps, "state" | "level"> & {
  /** What the voice assistant is doing. */
  activity: VoiceActivity;
  /** The microphone: the orb's contour follows the voice while `listening`. */
  input?: VoiceSource;
  /** The assistant's voice (an `<audio>` playing TTS, a stream, or `useSpeech().level`): followed while `speaking`. */
  output?: VoiceSource;
};

/**
 * Ifa's orb as a voice assistant's face: listening, its living contour follows the real
 * microphone level; speaking, it follows the speech being played; thinking, it turns. No
 * source, and it falls back to the orb's own made-up voice.
 */
export function OrbVoice({ activity, input, output, ...props }: OrbVoiceProps) {
  const heard = useLevel(activity === "listening" ? input : null);
  const said = useLevel(activity === "speaking" ? output : null);
  const level = activity === "listening" ? heard : activity === "speaking" ? said : undefined;
  return <Orb state={activity === "idle" ? "sleeping" : activity} level={level} {...props} />;
}

export type Speech = {
  /** The browser can speak here (Web Speech synthesis). */
  supported: boolean;
  speaking: boolean;
  /** Speaks `text`; resolves when done or cancelled. */
  speak: (text: string, options?: { lang?: string; rate?: number; pitch?: number }) => Promise<void>;
  cancel: () => void;
  /** The voice's level 0..1 right now: a pulse on every word the synthesizer reaches. */
  level: () => number;
};

/**
 * Text to speech with the browser's own voices (no service, no key), and a level that
 * follows it: each word boundary the synthesizer reports gives a pulse that decays like a
 * syllable, so an orb or a waveform moves with the speech. Voices that report no boundary
 * get a steady syllable rhythm while they speak.
 */
export function useSpeech(defaultLang = "fr-FR"): Speech {
  const supported = useClientCheck(() => "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined");
  const [speaking, setSpeaking] = React.useState(false);
  const pulse = React.useRef({ at: -Infinity, weight: 0, boundaries: 0, since: 0, on: false });
  React.useEffect(() => () => (supported ? window.speechSynthesis.cancel() : undefined), [supported]);

  const level = React.useCallback(() => {
    const p = pulse.current;
    if (!p.on) return 0;
    const now = performance.now();
    if (p.boundaries === 0) {
      // No boundary events: a syllable-like rhythm while speech is playing.
      const t = (now - p.since) / 1000;
      return 0.25 + 0.55 * Math.abs(Math.sin(t * 7.4)) * Math.abs(Math.sin(t * 2.3 + 0.7));
    }
    const age = now - p.at;
    return Math.max(0.12, p.weight * Math.exp(-age / 210));
  }, []);

  const cancel = React.useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    pulse.current.on = false;
    setSpeaking(false);
  }, [supported]);

  const speak = React.useCallback<Speech["speak"]>(
    (text, options = {}) =>
      new Promise((resolve) => {
        if (!supported || !text.trim()) return resolve();
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = options.lang ?? defaultLang;
        u.rate = options.rate ?? 1.02;
        u.pitch = options.pitch ?? 1;
        const voice = window.speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").startsWith(u.lang.slice(0, 2)));
        if (voice) u.voice = voice;
        const p = pulse.current;
        u.onstart = () => {
          Object.assign(p, { on: true, since: performance.now(), boundaries: 0, at: -Infinity });
          setSpeaking(true);
        };
        u.onboundary = (e) => {
          p.boundaries += 1;
          p.at = performance.now();
          // Longer words land a little louder.
          p.weight = Math.min(1, 0.55 + (e.charLength || 4) / 18);
        };
        const end = () => {
          p.on = false;
          setSpeaking(false);
          resolve();
        };
        u.onend = end;
        u.onerror = end;
        window.speechSynthesis.speak(u);
      }),
    [supported, defaultLang],
  );

  return { supported, speaking, speak, cancel, level };
}
