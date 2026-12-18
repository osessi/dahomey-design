"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { formatClock } from "@/components/dahomey/ai/ai-core";
import { AI_CSS, AiIcon, AiSpinner, ICON_BUTTON } from "@/components/dahomey/ai/ai-icons";
import { createLevelMeter, MIC_FAILURE_TEXT, openMicrophone, releaseStream, type LevelMeter, type MicFailure } from "@/components/dahomey/ai/audio";
import { LiveWaveform } from "@/components/dahomey/ai/waveform";

export type VoiceState =
  | { kind: "idle" }
  | { kind: "requesting" }
  | { kind: "listening"; elapsedMs: number }
  | { kind: "transcribing" }
  | { kind: "error"; reason: MicFailure | "short" | "transcription" };

export type UseVoiceInputOptions = {
  /** Turns the recording into words: your speech-to-text route. Without it, `onAudio` gets the recording. */
  onTranscribe?: (audio: Blob, signal: AbortSignal) => Promise<string>;
  /** The words, once transcribed. */
  onText?: (text: string) => void;
  /** The recording itself (webm/opus or mp4, as the browser records). */
  onAudio?: (audio: Blob) => void;
  /** The recording stops by itself after this long. Default 2 minutes. */
  maxMs?: number;
  /** Shorter than this is ignored as a slip. Default 400 ms. */
  minMs?: number;
};

const ERROR_TEXT: Record<"short" | "transcription", string> = {
  short: "Trop court : garde le bouton enfoncé pendant que tu parles.",
  transcription: "La transcription a échoué. Réessaie.",
};

export function voiceErrorText(reason: MicFailure | "short" | "transcription"): string {
  return reason === "short" || reason === "transcription" ? ERROR_TEXT[reason] : MIC_FAILURE_TEXT[reason];
}

/**
 * The voice machine: asks for the microphone, records (MediaRecorder) while metering the
 * level (Web Audio), stops at `maxMs`, then hands the audio to your transcriber. Every
 * resource (tracks, audio context, timers, pending request) is released on stop, cancel
 * and unmount.
 */
export function useVoiceInput({ onTranscribe, onText, onAudio, maxMs = 120_000, minMs = 400 }: UseVoiceInputOptions = {}) {
  const [state, setState] = React.useState<VoiceState>({ kind: "idle" });
  const [stream, setStream] = React.useState<MediaStream | null>(null);
  const [meter, setMeter] = React.useState<LevelMeter | null>(null);
  const live = React.useRef<{ stream: MediaStream; recorder: MediaRecorder | null; chunks: Blob[]; startedAt: number; timer: number; meter: LevelMeter | null } | null>(null);
  const abort = React.useRef<AbortController | null>(null);
  const callbacks = React.useRef({ onTranscribe, onText, onAudio });
  React.useEffect(() => {
    callbacks.current = { onTranscribe, onText, onAudio };
  });
  const asked = React.useRef(0);

  const release = React.useCallback(() => {
    const held = live.current;
    live.current = null;
    if (!held) return null;
    window.clearInterval(held.timer);
    held.meter?.close();
    releaseStream(held.stream);
    setStream(null);
    setMeter(null);
    return held;
  }, []);

  React.useEffect(
    () => () => {
      asked.current += 1;
      abort.current?.abort();
      const recorder = live.current?.recorder;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      release();
    },
    [release],
  );

  const finish = React.useCallback(
    async (keep: boolean) => {
      const held = release();
      if (!held) return;
      const elapsed = performance.now() - held.startedAt;
      const recorder = held.recorder;
      const blob = await new Promise<Blob | null>((resolve) => {
        if (!recorder || recorder.state === "inactive") return resolve(null);
        recorder.onstop = () => resolve(new Blob(held.chunks, { type: recorder.mimeType || "audio/webm" }));
        recorder.stop();
      });
      if (!keep) return setState({ kind: "idle" });
      if (elapsed < minMs) return setState({ kind: "error", reason: "short" });
      if (blob) callbacks.current.onAudio?.(blob);
      const transcribe = callbacks.current.onTranscribe;
      if (!transcribe || !blob) return setState({ kind: "idle" });
      setState({ kind: "transcribing" });
      const controller = new AbortController();
      abort.current = controller;
      try {
        const text = (await transcribe(blob, controller.signal)).trim();
        if (controller.signal.aborted) return;
        setState({ kind: "idle" });
        if (text) callbacks.current.onText?.(text);
      } catch {
        if (!controller.signal.aborted) setState({ kind: "error", reason: "transcription" });
      }
    },
    [release, minMs],
  );

  const start = React.useCallback(async () => {
    if (live.current) return;
    const ticket = ++asked.current;
    setState({ kind: "requesting" });
    const mic = await openMicrophone();
    if (ticket !== asked.current) {
      if (mic.ok) releaseStream(mic.stream);
      return;
    }
    if (!mic.ok) return setState({ kind: "error", reason: mic.reason });
    let recorder: MediaRecorder | null = null;
    const chunks: Blob[] = [];
    if (typeof MediaRecorder !== "undefined") {
      try {
        recorder = new MediaRecorder(mic.stream);
        recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
        recorder.start(250);
      } catch {
        recorder = null;
      }
    }
    const m = createLevelMeter(mic.stream);
    const startedAt = performance.now();
    const timer = window.setInterval(() => {
      const elapsedMs = performance.now() - startedAt;
      if (elapsedMs >= maxMs) void finish(true);
      else setState({ kind: "listening", elapsedMs });
    }, 200);
    live.current = { stream: mic.stream, recorder, chunks, startedAt, timer, meter: m };
    setStream(mic.stream);
    setMeter(m);
    setState({ kind: "listening", elapsedMs: 0 });
  }, [finish, maxMs]);

  const stop = React.useCallback(() => void finish(true), [finish]);
  const cancel = React.useCallback(() => {
    asked.current += 1;
    abort.current?.abort();
    if (live.current) void finish(false);
    else setState({ kind: "idle" });
  }, [finish]);

  return { state, stream, meter, maxMs, start, stop, cancel, active: state.kind === "requesting" || state.kind === "listening" || state.kind === "transcribing" };
}

export type VoiceController = ReturnType<typeof useVoiceInput>;

/** One sentence per state change, for a polite live region (the timer never chatters). */
export function voiceAnnouncement(state: VoiceState): string {
  switch (state.kind) {
    case "requesting":
      return "Accès au micro demandé";
    case "listening":
      return "Enregistrement en cours";
    case "transcribing":
      return "Transcription en cours";
    case "error":
      return voiceErrorText(state.reason);
    default:
      return "";
  }
}

export function VoiceAnnouncer({ state }: { state: VoiceState }) {
  const sentence = voiceAnnouncement(state);
  const [said, setSaid] = React.useState("");
  if (sentence && sentence !== said) setSaid(sentence);
  return (
    <span className="sr-only" aria-live="polite">
      {said}
    </span>
  );
}

/** The strip that takes a text box's place while the microphone is in use. */
export function VoiceStrip({ voice, className }: { voice: VoiceController; className?: string }) {
  const { state } = voice;
  if (state.kind === "transcribing")
    return (
      <div className={cn("flex min-h-12 items-center gap-3 px-1", className)}>
        <AiSpinner className="text-primary" />
        <span className="flex-1 text-sm text-muted-foreground">Transcription…</span>
        <button type="button" onClick={voice.cancel} className={cn(ICON_BUTTON, "w-auto px-2.5 text-[13px]")}>
          Annuler
        </button>
      </div>
    );
  if (state.kind === "error")
    return (
      <div role="alert" className={cn("flex min-h-12 items-center gap-2 px-1 text-[13px]", className)}>
        <AiIcon name="info" className="text-destructive" />
        <span className="min-w-0 flex-1 text-foreground">{voiceErrorText(state.reason)}</span>
        {(state.reason === "short" || state.reason === "transcription" || state.reason === "unavailable") && (
          <button type="button" onClick={() => void voice.start()} className={cn(ICON_BUTTON, "w-auto px-2.5 text-[13px] text-foreground")}>
            Réessayer
          </button>
        )}
        <button type="button" aria-label="Fermer" onClick={voice.cancel} className={ICON_BUTTON}>
          <AiIcon name="x" />
        </button>
      </div>
    );
  const listening = state.kind === "listening";
  return (
    <div className={cn("flex min-h-12 items-center gap-3 px-1", className)}>
      <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full bg-primary", listening && "dh-ai-pulse")} />
      <LiveWaveform meter={voice.meter} className="h-7 min-w-0 flex-1 text-foreground/80" />
      <span className="shrink-0 font-mono text-[12px] text-muted-foreground tabular-nums">
        {listening ? `${formatClock(state.elapsedMs)} / ${formatClock(voice.maxMs)}` : "Micro…"}
      </span>
      <button type="button" aria-label="Annuler l'enregistrement" onClick={voice.cancel} className={ICON_BUTTON}>
        <AiIcon name="x" />
      </button>
      <button
        type="button"
        aria-label="Arrêter et transcrire"
        disabled={!listening}
        onClick={voice.stop}
        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:opacity-50 motion-reduce:transition-none"
      >
        <AiIcon name="check" className="size-4" strokeWidth={2.2} />
      </button>
    </div>
  );
}

export type VoiceInputProps = UseVoiceInputOptions & {
  /** `toggle`: press to start, press to stop. `hold`: talk while the button is held (Space too). */
  mode?: "toggle" | "hold";
  /** Text next to the button at rest. */
  label?: string;
  className?: string;
};

/**
 * Press to talk, with a live waveform from the real microphone level, the time against the
 * limit, cancel and stop, then « Transcription… ». The words go to `onText`.
 */
export function VoiceInput({ mode = "toggle", label, className, ...options }: VoiceInputProps) {
  const voice = useVoiceInput(options);
  const reduced = useReducedMotion() ?? false;
  const { state } = voice;
  const listening = state.kind === "listening" || state.kind === "requesting";
  const held = React.useRef(false);
  const rest = label ?? (mode === "hold" ? "Maintiens pour parler" : "Appuie pour parler");

  const press = () => {
    if (mode === "toggle") return listening ? voice.stop() : void voice.start();
    held.current = true;
    void voice.start();
  };
  const release = () => {
    if (mode !== "hold" || !held.current) return;
    held.current = false;
    voice.stop();
  };

  return (
    <div data-slot="voice-input" data-state={state.kind} className={cn("inline-flex min-h-14 max-w-full items-center gap-3 rounded-[14px] bg-[var(--surface-1,var(--card))] p-2 pr-3", className)}>
      <style>{AI_CSS}</style>
      <VoiceAnnouncer state={state} />
      <button
        type="button"
        aria-label={listening ? (mode === "hold" ? "Relâche pour arrêter" : "Arrêter et transcrire") : rest}
        aria-pressed={listening}
        disabled={state.kind === "transcribing"}
        onClick={mode === "toggle" ? press : undefined}
        onPointerDown={mode === "hold" ? (e) => (e.currentTarget.setPointerCapture(e.pointerId), press()) : undefined}
        onPointerUp={mode === "hold" ? release : undefined}
        onPointerCancel={mode === "hold" ? release : undefined}
        onKeyDown={mode === "hold" ? (e) => (e.key === " " || e.key === "Enter") && !e.repeat && (e.preventDefault(), press()) : undefined}
        onKeyUp={mode === "hold" ? (e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), release()) : undefined}
        className={cn(
          "relative inline-flex size-10 shrink-0 cursor-pointer touch-none items-center justify-center rounded-full transition-[background-color,color,transform] duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:opacity-50 motion-reduce:transition-none",
          listening ? "bg-primary text-primary-foreground" : "bg-[var(--surface-3,var(--accent))] text-foreground hover:bg-[color-mix(in_oklab,var(--primary)_18%,var(--surface-3,var(--accent)))]",
        )}
      >
        {listening && !reduced && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-primary"
            animate={{ scale: [1, 1.22], opacity: [0.35, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
          />
        )}
        <AiIcon name={listening && mode === "toggle" ? "stop" : "mic"} className="relative size-[18px]" />
      </button>
      <AnimatePresence initial={false} mode="popLayout">
        {state.kind === "listening" || state.kind === "requesting" ? (
          <motion.div
            key="live"
            className="flex min-w-0 flex-1 items-center gap-3"
            initial={reduced ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
          >
            <LiveWaveform meter={voice.meter} className="h-8 w-[min(220px,40vw)] text-foreground/80" />
            <span className="font-mono text-[12px] text-muted-foreground tabular-nums">{state.kind === "listening" ? formatClock(state.elapsedMs) : "Micro…"}</span>
            <button type="button" aria-label="Annuler l'enregistrement" onClick={voice.cancel} className={ICON_BUTTON}>
              <AiIcon name="x" />
            </button>
          </motion.div>
        ) : state.kind === "transcribing" ? (
          <motion.span key="tr" className="flex items-center gap-2 text-sm text-muted-foreground" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AiSpinner className="text-primary" />
            Transcription…
          </motion.span>
        ) : state.kind === "error" ? (
          <motion.span key="err" role="alert" className="max-w-[300px] text-[13px] text-foreground" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {voiceErrorText(state.reason)}
          </motion.span>
        ) : (
          <motion.span key="rest" className="text-sm text-muted-foreground" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {rest}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
