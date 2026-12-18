"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { createLevelMeter, type LevelMeter } from "@/components/dahomey/ai/audio";

export type LiveWaveformProps = {
  /** What to listen to: a microphone stream or a playing media element. */
  source?: MediaStream | HTMLMediaElement | null;
  /** Or a meter you already hold (shared with an orb, a recorder…). */
  meter?: LevelMeter | null;
  /**
   * `history`: the loudness of the last moments scrolls from right to left (a voice
   * memo). `spectrum`: the voice's frequencies, mirrored from the centre.
   */
  variant?: "history" | "spectrum";
  /** Bar width and gap in CSS pixels. */
  bar?: number;
  gap?: number;
  /** Freeze the drawing (a paused recording keeps its last shape). */
  paused?: boolean;
  className?: string;
};

/**
 * A waveform drawn from real audio: an AnalyserNode read every frame onto a canvas, in
 * `currentColor`. Without a source it rests as a row of dots. Decorative for assistive
 * technologies: the state it shows is said by its container.
 */
export function LiveWaveform({ source, meter: given, variant = "history", bar = 3, gap = 2, paused = false, className }: LiveWaveformProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const pausedRef = React.useRef(paused);
  React.useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  React.useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const own = !given && source ? createLevelMeter(source) : null;
    const meter = given ?? own;
    let raf = 0;
    let width = 0;
    let height = 0;
    let history: number[] = [];
    let last = 0;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const box = el.getBoundingClientRect();
      width = box.width;
      height = box.height;
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(1, Math.floor((width + gap) / (bar + gap)));
      history = Array.from({ length: n }, (_, i) => history[history.length - n + i] ?? 0);
    };
    const draw = (values: number[]) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getComputedStyle(el).color;
      const n = values.length;
      const total = n * bar + (n - 1) * gap;
      const x0 = (width - total) / 2;
      const r = bar / 2;
      for (let i = 0; i < n; i++) {
        const h = Math.max(bar, values[i] * (height - 2));
        const x = x0 + i * (bar + gap);
        const y = (height - h) / 2;
        ctx.beginPath();
        ctx.roundRect(x, y, bar, h, r);
        ctx.fill();
      }
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!meter || pausedRef.current) return;
      if (variant === "spectrum") {
        const half = Math.ceil(history.length / 2);
        const bands = meter.bars(half);
        const mirrored = [...bands.slice().reverse(), ...bands].slice(0, history.length);
        draw(mirrored);
        return;
      }
      // ~25 samples a second scroll by: speech reads as syllables.
      if (now - last < 40) return;
      last = now;
      history.push(meter.level());
      history.shift();
      draw(history);
    };
    fit();
    draw(history);
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => (fit(), draw(history))) : null;
    ro?.observe(el);
    if (meter) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      own?.close();
    };
  }, [source, given, variant, bar, gap]);

  return <canvas ref={canvas} aria-hidden="true" data-slot="live-waveform" className={cn("block h-8 w-full text-foreground", className)} />;
}

export type StaticWaveformProps = {
  /** Bar heights 0..1 (see `peaks` in wav-encoder). */
  peaks: readonly number[];
  /** Played share 0..1: those bars take the theme colour. */
  progress?: number;
  /** Seek by clicking or with the arrow keys; called with 0..1. Without it the waveform is a picture. */
  onSeek?: (ratio: number) => void;
  /** Accessible name of the seek slider. */
  label?: string;
  /** Text of the current position for assistive technologies (« 0:12 sur 0:40 »). */
  valueText?: string;
  className?: string;
};

/** A recording's outline, filled up to the playhead; a slider when it can seek. */
export function StaticWaveform({ peaks, progress = 0, onSeek, label = "Position", valueText, className }: StaticWaveformProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const seekAt = (clientX: number) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || !onSeek) return;
    onSeek(Math.min(1, Math.max(0, (clientX - box.left) / box.width)));
  };
  const played = Math.round(progress * peaks.length);
  const bars = peaks.map((p, i) => (
    <span
      key={i}
      className={cn("w-[3px] min-w-[2px] flex-1 rounded-full transition-colors duration-150 motion-reduce:transition-none", i < played ? "bg-primary" : "bg-[color-mix(in_oklab,var(--foreground)_22%,transparent)]")}
      style={{ height: `${Math.max(10, p * 100)}%` }}
    />
  ));
  if (!onSeek)
    return (
      <div aria-hidden="true" className={cn("flex h-8 items-center gap-[2px]", className)}>
        {bars}
      </div>
    );
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      aria-valuetext={valueText}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        seekAt(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) seekAt(e.clientX);
      }}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 0.1 : 0.05;
        const next = e.key === "ArrowRight" || e.key === "ArrowUp" ? progress + step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? progress - step : e.key === "Home" ? 0 : e.key === "End" ? 1 : null;
        if (next === null) return;
        e.preventDefault();
        onSeek(Math.min(1, Math.max(0, next)));
      }}
      className={cn("flex h-8 cursor-pointer touch-none items-center gap-[2px] rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", className)}
    >
      {bars}
    </div>
  );
}
