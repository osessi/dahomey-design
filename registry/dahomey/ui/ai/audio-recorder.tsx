"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { formatClock } from "@/components/dahomey/ai/ai-core";
import { AI_CSS, AiIcon, ICON_BUTTON } from "@/components/dahomey/ai/ai-icons";
import { audioContextClass, createLevelMeter, MIC_FAILURE_TEXT, openMicrophone, releaseStream, type LevelMeter, type MicFailure } from "@/components/dahomey/ai/audio";
import { joinSamples, peaks as outline, samplesDurationMs, trimToDuration, wavBlob } from "@/components/dahomey/ai/wav-encoder";
import { LiveWaveform, StaticWaveform } from "@/components/dahomey/ai/waveform";

type RecorderState =
  | { kind: "idle" }
  | { kind: "requesting" }
  | { kind: "recording"; elapsedMs: number; paused: boolean }
  | { kind: "recorded"; url: string; file: File; durationMs: number; peaks: number[] }
  | { kind: "error"; reason: MicFailure };

export type Recording = { file: File; durationMs: number };

export type AudioRecorderProps = {
  /** Called with the WAV file once recorded, and with null when it is deleted. */
  onChange?: (recording: Recording | null) => void;
  /** The recording stops by itself after this long. Default 5 minutes. */
  maxMs?: number;
  /** File name of the download, without extension. Default `enregistrement-<date>`. */
  fileName?: string;
  className?: string;
};

type Live = {
  ctx: AudioContext;
  stream: MediaStream;
  node: ScriptProcessorNode;
  source: MediaStreamAudioSourceNode;
  meter: LevelMeter | null;
  chunks: Float32Array[];
  elapsed: number;
  since: number;
  timer: number;
};

const stamp = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `enregistrement-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
};

/**
 * A voice recorder with no dependency: the microphone through Web Audio, live levels,
 * pause and resume, then the take encoded as a mono 16-bit WAV in the browser, played back
 * on its own waveform (seek by click or arrows) and downloadable. Nothing leaves the page.
 */
export function AudioRecorder({ onChange, maxMs = 5 * 60_000, fileName, className }: AudioRecorderProps) {
  const [state, setState] = React.useState<RecorderState>({ kind: "idle" });
  const [meter, setMeter] = React.useState<LevelMeter | null>(null);
  const live = React.useRef<Live | null>(null);
  const urlRef = React.useRef<string | null>(null);
  const changed = React.useRef(onChange);
  React.useEffect(() => {
    changed.current = onChange;
  });

  const release = React.useCallback(() => {
    const held = live.current;
    live.current = null;
    if (!held) return null;
    window.clearInterval(held.timer);
    held.node.onaudioprocess = null;
    held.node.disconnect();
    held.source.disconnect();
    held.meter?.close();
    releaseStream(held.stream);
    void held.ctx.close().catch(() => undefined);
    setMeter(null);
    return held;
  }, []);

  React.useEffect(
    () => () => {
      release();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [release],
  );

  const elapsedOf = (held: Live) => held.elapsed + (held.since ? performance.now() - held.since : 0);

  const stop = React.useCallback(() => {
    const held = release();
    if (!held) return;
    const rate = held.ctx.sampleRate;
    const samples = trimToDuration(joinSamples(held.chunks), rate, maxMs);
    const durationMs = samplesDurationMs(samples.length, rate);
    if (durationMs < 300) {
      setState({ kind: "idle" });
      return;
    }
    const file = new File([wavBlob(samples, rate)], `${fileName ?? stamp()}.wav`, { type: "audio/wav" });
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = URL.createObjectURL(file);
    setState({ kind: "recorded", url: urlRef.current, file, durationMs, peaks: outline(samples, 64) });
    changed.current?.({ file, durationMs });
  }, [release, maxMs, fileName]);

  const start = async () => {
    const Ctx = audioContextClass();
    setState({ kind: "requesting" });
    const mic = await openMicrophone();
    if (!mic.ok) return setState({ kind: "error", reason: mic.reason });
    if (!Ctx) {
      releaseStream(mic.stream);
      return setState({ kind: "error", reason: "unsupported" });
    }
    const ctx = new Ctx();
    const source = ctx.createMediaStreamSource(mic.stream);
    // ScriptProcessor is deprecated but works everywhere and needs no worklet file to serve.
    const node = ctx.createScriptProcessor(4096, 1, 1);
    const chunks: Float32Array[] = [];
    node.onaudioprocess = (e) => chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
    source.connect(node);
    node.connect(ctx.destination);
    const held: Live = { ctx, stream: mic.stream, node, source, meter: createLevelMeter(mic.stream), chunks, elapsed: 0, since: performance.now(), timer: 0 };
    held.timer = window.setInterval(() => {
      const elapsedMs = elapsedOf(held);
      if (elapsedMs >= maxMs) stop();
      else setState((s) => (s.kind === "recording" ? { ...s, elapsedMs } : s));
    }, 200);
    live.current = held;
    setMeter(held.meter);
    setState({ kind: "recording", elapsedMs: 0, paused: false });
  };

  const togglePause = async () => {
    const held = live.current;
    if (!held) return;
    if (held.since) {
      held.elapsed = elapsedOf(held);
      held.since = 0;
      await held.ctx.suspend();
      setState({ kind: "recording", elapsedMs: held.elapsed, paused: true });
    } else {
      await held.ctx.resume();
      held.since = performance.now();
      setState({ kind: "recording", elapsedMs: held.elapsed, paused: false });
    }
  };

  const discard = () => {
    release();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setState({ kind: "idle" });
    changed.current?.(null);
  };

  return (
    <div data-slot="audio-recorder" data-state={state.kind} className={cn("grid w-full max-w-[460px] gap-3 rounded-xl bg-[var(--surface-1,var(--card))] p-3", className)}>
      <style>{AI_CSS}</style>
      <span className="sr-only" aria-live="polite">
        {state.kind === "recording" ? (state.paused ? "Enregistrement en pause" : "Enregistrement en cours") : state.kind === "recorded" ? `Enregistrement prêt, ${formatClock(state.durationMs)}` : ""}
      </span>
      {state.kind === "recording" ? (
        <>
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className={cn("size-2 rounded-full", state.paused ? "bg-muted-foreground" : "dh-ai-pulse bg-primary")} />
            <span className="text-[13px] font-medium">{state.paused ? "En pause" : "Enregistrement"}</span>
            <span className="ml-auto font-mono text-[13px] tabular-nums">
              {formatClock(state.elapsedMs)}
              <span className="text-muted-foreground"> / {formatClock(maxMs)}</span>
            </span>
          </div>
          <LiveWaveform meter={meter} paused={state.paused} className={cn("h-12 transition-colors", state.paused ? "text-muted-foreground/50" : "text-foreground/85")} />
          <div className="flex items-center gap-1.5">
            <button type="button" aria-label="Supprimer l'enregistrement" onClick={discard} className={ICON_BUTTON}>
              <AiIcon name="trash" />
            </button>
            <button
              type="button"
              onClick={() => void togglePause()}
              className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--surface-3,var(--accent))] px-3 text-[13px] font-medium outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_14%,var(--surface-2,var(--muted)))] focus-visible:ring-2 focus-visible:ring-ring"
            >
              <AiIcon name={state.paused ? "record" : "pause"} className={cn("size-3.5", state.paused && "text-primary")} />
              {state.paused ? "Reprendre" : "Pause"}
            </button>
            <button
              type="button"
              onClick={stop}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <AiIcon name="stop" className="size-3.5" />
              Terminer
            </button>
          </div>
        </>
      ) : state.kind === "recorded" ? (
        <Playback url={state.url} durationMs={state.durationMs} peaks={state.peaks} file={state.file} onDelete={discard} />
      ) : (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void start()}
            disabled={state.kind === "requesting"}
            aria-label="Enregistrer"
            className="group inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--surface-3,var(--accent))] outline-none transition-transform duration-150 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:opacity-60 motion-reduce:transition-none"
          >
            <span className="size-4 rounded-full bg-primary transition-[border-radius,transform] duration-200 group-hover:scale-110 motion-reduce:transition-none" />
          </button>
          <div className="grid min-w-0 gap-0.5">
            <span className="text-sm font-medium">{state.kind === "requesting" ? "Accès au micro…" : "Enregistrer un mémo"}</span>
            <span className={cn("text-[12px] text-pretty", state.kind === "error" ? "text-foreground" : "text-muted-foreground")} role={state.kind === "error" ? "alert" : undefined}>
              {state.kind === "error" ? MIC_FAILURE_TEXT[state.reason] : `WAV mono, jusqu'à ${formatClock(maxMs)}. Rien ne quitte la page.`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function Playback({ url, durationMs, peaks, file, onDelete }: { url: string; durationMs: number; peaks: number[]; file: File; onDelete: () => void }) {
  const audio = React.useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const [at, setAt] = React.useState(0);
  React.useEffect(() => {
    const el = audio.current;
    if (!el || !playing) return;
    let raf = 0;
    const tick = () => {
      setAt(el.currentTime * 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const progress = durationMs ? Math.min(1, at / durationMs) : 0;
  const seek = (ratio: number) => {
    const el = audio.current;
    if (!el) return;
    el.currentTime = (ratio * durationMs) / 1000;
    setAt(ratio * durationMs);
  };
  return (
    <div className="grid gap-2.5">
      <div className="flex items-center gap-3">
        {/* The member's own take, played back before it goes anywhere. */}
        <audio ref={audio} src={url} preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => (setPlaying(false), setAt(durationMs))} className="hidden" />
        <button
          type="button"
          aria-label={playing ? "Pause" : "Écouter"}
          onClick={() => {
            const el = audio.current;
            if (!el) return;
            if (el.paused) {
              if (at >= durationMs - 50) el.currentTime = 0;
              void el.play();
            } else el.pause();
          }}
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 motion-reduce:transition-none"
        >
          <AiIcon name={playing ? "pause" : "play"} className={cn("size-4", !playing && "translate-x-px")} />
        </button>
        <StaticWaveform peaks={peaks} progress={progress} onSeek={seek} label="Position de lecture" valueText={`${formatClock(at)} sur ${formatClock(durationMs)}`} className="h-10 min-w-0 flex-1" />
        <span className="shrink-0 font-mono text-[12px] text-muted-foreground tabular-nums">{formatClock(playing || at > 0 ? at : durationMs)}</span>
      </div>
      <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
        <span className="min-w-0 truncate font-mono">{file.name}</span>
        <span className="font-mono">· {Math.max(1, Math.round(file.size / 1024))} Ko</span>
        <a
          href={url}
          download={file.name}
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-foreground outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)] focus-visible:ring-2 focus-visible:ring-ring"
        >
          <AiIcon name="download" />
          Télécharger
        </a>
        <button type="button" onClick={onDelete} className={cn(ICON_BUTTON, "w-auto gap-1.5 px-2.5 text-[13px]")}>
          <AiIcon name="retry" />
          Refaire
        </button>
      </div>
    </div>
  );
}
