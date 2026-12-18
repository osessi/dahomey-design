"use client";

/**
 * Mid-run Nudge Bar, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface NudgeSuggestion {
  label: string;
  /** What the bot answers. */
  reply: string;
}

export interface MidRunNudgeBarProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  bot?: string;
  /** The steps the bot works through, in order. */
  steps?: string[];
  suggestions?: NudgeSuggestion[];
  /** Milliseconds per step. */
  stepMs?: number;
  /** Starts again at the end. Handy for demos. */
  loop?: boolean;
  onNudge?: (text: string) => void;
  onPauseChange?: (paused: boolean) => void;
  onStop?: () => void;
}

type FeedKind = "step" | "you" | "bot";

interface FeedItem {
  key: number;
  kind: FeedKind;
  text: string;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const ORANGE = "var(--primary)";
const RED = "var(--destructive)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const ROW = 36;
const ROWS = 6;
const START = 5;

const PALETTES = {
  dark: {
    card: "var(--background)",
    bar: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    card: "var(--surface-1)",
    bar: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_STEPS = [
  "Read the old billing code",
  "Listed every call to the invoice API",
  "Updated the database schema",
  "Moved invoice creation to the new API",
  "Copied the old invoice records",
  "Rewrote the refund totals",
  "Ran the billing tests",
  "Fixed two failing tests",
  "Opened the pull request",
];

const DEFAULT_SUGGESTIONS: NudgeSuggestion[] = [
  {
    label: "Use the test database",
    reply: "Okay, switching to the test database.",
  },
  { label: "Skip the docs", reply: "Got it, leaving the docs alone." },
  { label: "Keep the old tables", reply: "Will do, the old tables stay." },
];

function useReducedMotion() {
  return React.useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** Drawn as SVG, because a tiny border-radius circle turns lumpy on 1x screens. */
function Dot({ size, color }: { size: number; color: string }) {
  const r = size / 2;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="block shrink-0"
    >
      <circle
        cx={r}
        cy={r}
        r={r}
        className="motion-safe:transition-[fill] motion-safe:duration-200"
        style={{ fill: color }}
      />
    </svg>
  );
}

/** Fades itself in when it arrives, without touching the row's own transform. */
function Appear({
  still,
  children,
}: {
  still: boolean;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    if (still) return;
    ref.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 240,
      easing: "ease-out",
    });
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <span ref={ref} className="flex min-w-0 flex-1 items-center gap-2.5">
      {children}
    </span>
  );
}

export function MidRunNudgeBar({
  theme: themeProp,
  title = "Move invoices to the new billing API",
  bot = "Patch",
  steps = DEFAULT_STEPS,
  suggestions = DEFAULT_SUGGESTIONS,
  stepMs = 1400,
  loop = false,
  onNudge,
  onPauseChange,
  onStop,
  className,
  style,
  ...rest
}: MidRunNudgeBarProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const rootRef = React.useRef<HTMLElement>(null);
  const [visible, setVisible] = React.useState(false);
  const [done, setDone] = React.useState(START);
  const [feed, setFeed] = React.useState<FeedItem[]>(() =>
    steps.slice(0, START).map((text, i) => ({ key: i, kind: "step", text })),
  );
  const [paused, setPaused] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const [sent, setSent] = React.useState<string[]>([]);
  const nextKey = React.useRef(steps.length);
  const timers = React.useRef<number[]>([]);

  const finished = done >= steps.length;
  const running = !paused && !stopped && !finished;

  const push = React.useCallback((kind: FeedKind, text: string) => {
    nextKey.current += 1;
    const key = nextKey.current;
    setFeed((prev) => [...prev, { key, kind, text }].slice(-(ROWS + 1)));
  }, []);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  // The bot takes one step at a time, and only while the card can be seen.
  React.useEffect(() => {
    if (!visible || reduce || stopped || paused) return;
    if (finished && !loop) return;
    const id = window.setTimeout(
      () => {
        if (finished) {
          setDone(START);
          setSent([]);
          setFeed(
            steps.slice(0, START).map((text) => {
              nextKey.current += 1;
              return { key: nextKey.current, kind: "step", text } as FeedItem;
            }),
          );
          return;
        }
        push("step", steps[done]);
        setDone(done + 1);
      },
      finished ? stepMs * 2 : stepMs,
    );
    return () => window.clearTimeout(id);
  }, [
    done,
    finished,
    loop,
    paused,
    push,
    reduce,
    stepMs,
    steps,
    stopped,
    visible,
  ]);

  const nudge = (text: string, reply?: string) => {
    const body = text.trim();
    if (!body || stopped) return;
    push("you", body);
    setSent((prev) => [...prev, body]);
    setDraft("");
    onNudge?.(body);
    timers.current.push(
      window.setTimeout(
        () => push("bot", reply ?? "Got it, changing the plan."),
        600,
      ),
    );
  };

  const togglePause = () => {
    setPaused(!paused);
    onPauseChange?.(!paused);
  };

  const stop = () => {
    setStopped(true);
    push("bot", "Stopped. Everything so far is saved.");
    onStop?.();
  };

  const resume = () => {
    setStopped(false);
    setPaused(false);
  };

  const status = stopped
    ? { label: "Stopped", color: RED }
    : finished
      ? { label: "Finished", color: GREEN }
      : paused
        ? { label: "Paused", color: ORANGE }
        : { label: `${bot} is working`, color: GREEN };

  const live = feed.slice(-ROWS);
  const offset = ROWS - live.length;
  const open = suggestions.filter((s) => !sent.includes(s.label));

  return (
    <section
      ref={rootRef}
      aria-label={title}
      className={`@container w-full rounded-xl border ${className ?? ""}`}
      style={{
        background: c.card,
        borderColor: c.border,
        color: c.text,
        fontFamily: FONT,
        ...style,
      }}
      {...rest}
    >
      <div className="p-5 pb-3 @xl:p-6 @xl:pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              aria-live="polite"
              className="m-0 mt-1 flex items-center gap-2 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              <Dot size={8} color={status.color} />
              {status.label}
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              {done} of {steps.length}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px]"
              style={{ color: c.sub }}
            >
              Steps done
            </p>
          </div>
        </div>
      </div>

      <ol
        aria-label="Run log"
        className="relative m-0 list-none overflow-hidden p-0"
        style={{ height: ROWS * ROW }}
      >
        {live.map((item, i) => {
          const y = (i + offset) * ROW;
          const color =
            item.kind === "step"
              ? c.sub
              : item.kind === "you"
                ? c.text
                : c.soft;
          return (
            <li
              key={item.key}
              className="flex items-center px-5 motion-safe:transition-transform motion-safe:duration-300 @xl:px-6"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: ROW,
                transform: `translateY(${y}px)`,
              }}
            >
              <Appear still={reduce}>
                <Dot
                  size={6}
                  color={
                    item.kind === "you"
                      ? ACCENT
                      : item.kind === "bot"
                        ? c.soft
                        : c.faint
                  }
                />
                <span
                  className="min-w-0 truncate text-[13.5px] leading-[20px] tracking-[-0.011em]"
                  style={{
                    color,
                    fontWeight: item.kind === "you" ? 510 : 400,
                  }}
                >
                  {item.kind === "you" ? `You: ${item.text}` : item.text}
                </span>
              </Appear>
            </li>
          );
        })}
      </ol>

      <div className="p-3 @xl:p-4">
        <div
          className="overflow-hidden rounded-xl border"
          style={{ background: c.bar, borderColor: c.border }}
        >
          <div aria-hidden="true" style={{ height: 2, background: c.track }}>
            <div
              className="h-full origin-left motion-safe:transition-transform motion-safe:duration-300"
              style={{
                background: ACCENT,
                transform: `scaleX(${steps.length ? done / steps.length : 0})`,
              }}
            />
          </div>
          <div className="p-3">
            <div
              className="flex items-center gap-1.5 overflow-x-auto"
              style={{ height: 28, scrollbarWidth: "none" }}
            >
              {open.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  data-suggest={i}
                  disabled={stopped}
                  onClick={() => nudge(s.label, s.reply)}
                  className={`h-7 shrink-0 cursor-pointer rounded-full border-0 px-3 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] whitespace-nowrap disabled:cursor-default ${RING}`}
                  style={{
                    background: c.chip,
                    color: stopped ? c.faint : c.soft,
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <form
              className="mt-2 flex items-center gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                nudge(draft);
              }}
            >
              <input
                value={draft}
                disabled={stopped}
                onChange={(e) => setDraft(e.target.value)}
                aria-label={`Tell ${bot} what to change`}
                placeholder="Send a note"
                className="h-9 min-w-0 flex-1 rounded-full border bg-transparent px-3.5 text-[16px] tracking-[-0.011em] outline-none focus:border-brand-2 @xl:text-[13px]"
                style={{ borderColor: c.border, color: c.text }}
              />
              {stopped ? (
                <button
                  type="button"
                  data-resume=""
                  onClick={resume}
                  className={`h-9 shrink-0 cursor-pointer rounded-full border-0 px-4 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
                  style={{ background: c.btn, color: c.btnText }}
                >
                  Carry on
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    data-pause=""
                    aria-pressed={paused}
                    onClick={togglePause}
                    disabled={finished}
                    className={`h-9 shrink-0 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] disabled:cursor-default ${RING}`}
                    style={{
                      width: 72,
                      background: c.chip,
                      color: finished ? c.faint : c.soft,
                    }}
                  >
                    {paused ? "Resume" : "Pause"}
                  </button>
                  <button
                    type="button"
                    data-stop=""
                    onClick={stop}
                    disabled={finished}
                    className={`h-9 shrink-0 cursor-pointer rounded-full border-0 px-3.5 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] disabled:cursor-default ${RING}`}
                    style={{
                      background: c.chip,
                      color: finished ? c.faint : RED,
                    }}
                  >
                    Stop
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
        <span className="sr-only" aria-live="polite">
          {running ? "" : status.label}
        </span>
      </div>
    </section>
  );
}
