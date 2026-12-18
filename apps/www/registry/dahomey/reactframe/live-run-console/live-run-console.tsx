"use client";

/**
 * Live Run Console, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type LogLevel = "info" | "tool" | "warn" | "error";

export interface LogLine {
  level: LogLevel;
  text: string;
}

export interface LiveRunConsoleProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  /** Written out one at a time, then repeated. */
  lines?: LogLine[];
  /** Milliseconds between lines. */
  lineMs?: number;
  /** Seconds past midnight for the first line. */
  startAt?: number;
  /** How many lines to keep. */
  maxLines?: number;
}

interface Entry extends LogLine {
  key: number;
  time: string;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO =
  'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const LOG_H = 300;
const FIRST = 7;

const LEVELS: { id: LogLevel; label: string; color: string }[] = [
  { id: "info", label: "Info", color: "var(--muted-foreground)" },
  { id: "tool", label: "Tools", color: "var(--primary)" },
  { id: "warn", label: "Warnings", color: "var(--primary)" },
  { id: "error", label: "Errors", color: "var(--destructive)" },
];

const PALETTES = {
  dark: {
    card: "var(--background)",
    log: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    log: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
  },
};

const DEFAULT_LINES: LogLine[] = [
  { level: "info", text: "Starting run 482" },
  { level: "tool", text: 'search_tickets query="refund" limit=40' },
  { level: "info", text: "Found 40 tickets in 214 ms" },
  { level: "tool", text: "read_order id=5120" },
  { level: "tool", text: "read_order id=5121" },
  { level: "warn", text: "Rate limit at 80%, slowing down" },
  { level: "info", text: "Grouped tickets into 5 reasons" },
  { level: "tool", text: "draft_reply ticket=8841" },
  { level: "error", text: "draft_reply failed: template not found" },
  { level: "info", text: "Retrying with the default template" },
  { level: "tool", text: "draft_reply ticket=8841 template=default" },
  { level: "info", text: "Saved 12 drafts for review" },
];

const stamp = (seconds: number) => {
  const h = Math.floor(seconds / 3600) % 24;
  const m = Math.floor(seconds / 60) % 60;
  const s = seconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
};

function seed(lines: LogLine[], startAt: number): Entry[] {
  return lines.slice(0, FIRST).map((line, i) => ({
    ...line,
    key: i,
    time: stamp(startAt + i * 2),
  }));
}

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
      <circle cx={r} cy={r} r={r} style={{ fill: color }} />
    </svg>
  );
}

export function LiveRunConsole({
  theme: themeProp,
  title = "Run 482",
  subtitle = "Sift, sorting refund tickets",
  lines = DEFAULT_LINES,
  lineMs = 900,
  startAt = 50531,
  maxLines = 200,
  className,
  style,
  ...rest
}: LiveRunConsoleProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const rootRef = React.useRef<HTMLElement>(null);
  const logRef = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);
  const [entries, setEntries] = React.useState(() => seed(lines, startAt));
  const [paused, setPaused] = React.useState(false);
  const [follow, setFollow] = React.useState(true);
  const [hidden, setHidden] = React.useState<LogLevel[]>([]);
  const [query, setQuery] = React.useState("");
  const count = React.useRef(FIRST);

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
    if (!visible || paused || reduce || !lines.length) return;
    const id = window.setInterval(() => {
      const i = count.current;
      count.current += 1;
      const line = lines[i % lines.length];
      setEntries((prev) =>
        [...prev, { ...line, key: i, time: stamp(startAt + i * 2) }].slice(
          -maxLines,
        ),
      );
    }, lineMs);
    return () => window.clearInterval(id);
  }, [lineMs, lines, maxLines, paused, reduce, startAt, visible]);

  const needle = query.trim().toLowerCase();
  const shown = entries.filter(
    (e) =>
      !hidden.includes(e.level) &&
      (!needle || e.text.toLowerCase().includes(needle)),
  );
  const errors = entries.filter((e) => e.level === "error").length;

  // Stays pinned to the newest line unless someone has scrolled up to read.
  React.useEffect(() => {
    const el = logRef.current;
    if (el && follow) el.scrollTop = el.scrollHeight;
  }, [follow, shown.length]);

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
    if (atEnd !== follow) setFollow(atEnd);
  };

  const countOf = (id: LogLevel) =>
    entries.filter((e) => e.level === id).length;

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
      <div className="p-5 pb-3 @2xl:p-6 @2xl:pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              className="m-0 mt-1 flex items-center gap-2 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              <Dot size={8} color={paused ? "var(--primary)" : "var(--brand-3)"} />
              <span className="truncate">{paused ? "Paused" : subtitle}</span>
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              {entries.length}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px] tabular-nums"
              style={{ color: c.sub }}
            >
              Lines, {errors} {errors === 1 ? "error" : "errors"}
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {LEVELS.map((l) => {
            const off = hidden.includes(l.id);
            return (
              <button
                key={l.id}
                type="button"
                data-level={l.id}
                aria-pressed={!off}
                onClick={() =>
                  setHidden((h) =>
                    off ? h.filter((x) => x !== l.id) : [...h, l.id],
                  )
                }
                className={`flex h-7 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-opacity motion-safe:duration-150 ${RING}`}
                style={{
                  background: c.chip,
                  color: c.text,
                  opacity: off ? 0.45 : 1,
                }}
              >
                <Dot size={8} color={l.color} />
                {l.label}
                <span className="tabular-nums" style={{ color: c.sub }}>
                  {countOf(l.id)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-3 @2xl:px-4">
        <div
          ref={logRef}
          role="log"
          aria-label="Run log"
          tabIndex={0}
          onScroll={onScroll}
          className={`overflow-y-auto rounded-xl py-2 ${RING}`}
          style={{
            height: LOG_H,
            background: c.log,
            fontFamily: MONO,
            overscrollBehavior: "contain",
          }}
        >
          {shown.map((e) => {
            const color =
              e.level === "error"
                ? "var(--destructive)"
                : e.level === "warn"
                  ? "var(--primary)"
                  : e.level === "tool"
                    ? "var(--primary)"
                    : c.soft;
            return (
              <p
                key={e.key}
                className="m-0 flex gap-3 px-3.5 text-[12.5px] leading-[22px]"
              >
                <span
                  className="hidden shrink-0 tabular-nums @md:inline"
                  style={{ color: c.faint }}
                >
                  {e.time}
                </span>
                <span className="min-w-0 break-words" style={{ color }}>
                  {e.text}
                </span>
              </p>
            );
          })}
          {!shown.length && (
            <p
              className="m-0 px-3.5 text-[12.5px] leading-[22px]"
              style={{ color: c.faint }}
            >
              No lines match.
            </p>
          )}
        </div>
      </div>

      <footer className="flex items-center gap-2 p-3 @2xl:px-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter the log"
          placeholder="Filter"
          className="h-9 min-w-0 flex-1 rounded-full border bg-transparent px-3.5 text-[16px] tracking-[-0.011em] outline-none focus:border-brand-2 @2xl:text-[13px]"
          style={{ borderColor: c.border, color: c.text }}
        />
        <button
          type="button"
          data-follow=""
          aria-pressed={follow}
          onClick={() => setFollow(!follow)}
          className={`h-9 shrink-0 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
          style={{
            width: 72,
            background: c.chip,
            color: follow ? c.text : c.sub,
          }}
        >
          Follow
        </button>
        <button
          type="button"
          data-pause=""
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
          className={`h-9 shrink-0 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
          style={{ width: 72, background: c.chip, color: c.soft }}
        >
          {paused ? "Resume" : "Pause"}
        </button>
      </footer>
    </section>
  );
}
