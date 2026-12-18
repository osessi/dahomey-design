"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useInView, usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

const NOISE = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=/<>";

/** A cheap deterministic hash of two integers, 0 to 1. */
function noise(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * The text at progress `p` (0 to 1) of its decoding: characters settle from left to
 * right, the rest show noise that changes with `tick`. Spaces and punctuation stay put,
 * so the shape of the line never jumps. At p ≥ 1 it is the text itself.
 */
export function scramble(text: string, p: number, tick: number, charset = NOISE): string {
  if (!(p < 1)) return text;
  const chars = [...text];
  const settled = Math.max(0, p * 1.25 - 0.25) * chars.length;
  return chars.map((ch, i) => (i < settled || /[\s.,:;!?'’«»()-]/.test(ch) ? ch : charset[Math.floor(noise(i, tick) * charset.length)])).join("");
}

export type DecodeTextProps = {
  /** The final text. */
  text: string;
  /** Duration of the decoding, in milliseconds. Default 1100. */
  duration?: number;
  /** Milliseconds between two noise frames. Default 45. */
  frame?: number;
  /** Characters used for the noise. */
  charset?: string;
  /** Element to render. Default "span". */
  as?: "span" | "p" | "h1" | "h2" | "h3" | "div";
  /** Decode again on hover. Default false. */
  replayOnHover?: boolean;
  className?: string;
};

/**
 * Text that decodes itself, terminal style: noise settles into the real characters from
 * left to right as it enters the viewport. Monospaced so the line never moves. Screen
 * readers get the text; under reduced motion it is shown as is.
 */
export function DecodeText({ text, duration = 1100, frame: frame_ = 45, charset = NOISE, as: Tag = "span", replayOnHover = false, className }: DecodeTextProps) {
  const ref = React.useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const { seen } = useInView(ref, { threshold: 0.5 });
  const [frame, setFrame] = React.useState({ p: 0, tick: 0 });
  const [run, setRun] = React.useState(0);

  React.useEffect(() => {
    if (reduced || !seen) return;
    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now;
      const p = (now - start) / duration;
      setFrame({ p, tick: Math.floor((now - start) / frame_) });
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text, reduced, seen, duration, frame_, run]);

  const shown = reduced ? text : scramble(text, seen ? frame.p : 0, frame.tick, charset);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      data-slot="decode-text"
      className={cn("font-mono", className)}
      onPointerEnter={replayOnHover ? () => setRun((r) => r + 1) : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="whitespace-pre-wrap">
        {shown}
      </span>
    </Tag>
  );
}
