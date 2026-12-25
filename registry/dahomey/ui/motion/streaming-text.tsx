"use client";

import { motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { CSS_EASE } from "@/components/dahomey/motion/motion-tokens";
import { usePrefersReducedMotion } from "@/components/dahomey/motion/use-in-view";

export type StreamToken = { kind: "word"; text: string } | { kind: "space"; text: string };

/** Splits text into words and the whitespace between them (line breaks kept). */
export function streamTokens(text: string): StreamToken[] {
  return text
    .split(/(\s+)/)
    .filter((t) => t.length > 0)
    .map((t) => (/^\s+$/.test(t) ? { kind: "space", text: t } : { kind: "word", text: t }));
}

/** Words of `text` shown `elapsed` ms after the stream started, one every `pace` ms. */
export function wordsAt(elapsed: number, pace: number, total: number): number {
  if (elapsed < 0) return 0;
  return Math.min(total, Math.floor(elapsed / Math.max(16, pace)) + 1);
}

const CSS =
  "@keyframes dh-stream-in{from{opacity:0;filter:blur(3px)}}" +
  // The fresh-word tint is mixed with the text colour, so it keeps AA contrast on any surface.
  "@keyframes dh-stream-settle{from{color:color-mix(in oklab,var(--primary) 45%,var(--foreground))}}" +
  `[data-stream-word]{animation:dh-stream-in .4s ${CSS_EASE.return} both,dh-stream-settle .9s ${CSS_EASE.return} .25s both}`;

export type StreamingTextProps = {
  /** The text so far. When it grows (a live stream), only the new words arrive. */
  text: string;
  /** Milliseconds between two words. Default 70. */
  pace?: number;
  /** Delay before the first word, in milliseconds. */
  delay?: number;
  /** Show the dot at the head of the stream. Default true. */
  caret?: boolean;
  /** Called once every word is shown. */
  onComplete?: () => void;
  className?: string;
};

/**
 * Text arriving word by word, as from a model: each word fades in wearing the theme
 * colour for a beat, then settles into the text colour, so the freshest words always
 * stand out; a dot rides the head of the stream. Words are scheduled against the start
 * time, so the pace never drifts. When `text` grows, the stream continues instead of
 * restarting. Screen readers get the text once complete; under reduced motion it is shown
 * at once.
 */
export function StreamingText({ text, pace = 70, delay = 0, caret = true, onComplete, className }: StreamingTextProps) {
  const reduced = usePrefersReducedMotion();
  const tokens = React.useMemo(() => streamTokens(text), [text]);
  const words = tokens.filter((t) => t.kind === "word").length;
  const [shown, setShown] = React.useState(0);
  const [base, setBase] = React.useState(text);
  const done = React.useRef(onComplete);
  React.useLayoutEffect(() => {
    done.current = onComplete;
  });

  // A text that does not continue the previous one restarts the stream.
  if (!text.startsWith(base) || (text.length === 0 && base.length > 0)) {
    setBase(text);
    setShown(0);
  }

  const shownRef = React.useRef(0);
  React.useLayoutEffect(() => {
    shownRef.current = shown;
  });

  // Anchored once per run, so the pace never drifts; a grown text re-anchors from the words already shown.
  React.useEffect(() => {
    if (reduced || shownRef.current >= words) return;
    const from = shownRef.current;
    const now = performance.now();
    const anchor = from === 0 ? now + delay : now + pace - from * pace;
    let raf = 0;
    const tick = (now: number) => {
      const next = Math.max(from, wordsAt(now - anchor, pace, words));
      setShown((s) => Math.max(s, next));
      if (next < words) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, words, pace, delay, base]);

  const complete = reduced || shown >= words;
  React.useEffect(() => {
    if (complete && words > 0) done.current?.();
  }, [complete, words]);

  let seen = 0;
  return (
    <span data-slot="streaming-text" data-state={complete ? "complete" : "streaming"} className={cn("whitespace-pre-wrap", className)}>
      <style>{CSS}</style>
      <span className="sr-only" aria-live="polite">
        {complete ? text : ""}
      </span>
      <span aria-hidden="true">
        {reduced
          ? text
          : tokens.map((token, i) => {
              if (token.kind === "space") return seen < shown ? <React.Fragment key={i}>{token.text}</React.Fragment> : null;
              seen += 1;
              return seen <= shown ? (
                <span key={i} data-stream-word="">
                  {token.text}
                </span>
              ) : null;
            })}
        {caret && !reduced && !complete && (
          <motion.span
            className="ml-1 inline-block size-[0.45em] rounded-full bg-primary align-baseline"
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </span>
    </span>
  );
}
