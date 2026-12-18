"use client";

/**
 * Live Bot Pointers, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface BotArea {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BotStop {
  /** Where the pointer goes, as a percent of the surface. */
  x: number;
  y: number;
  /** What the bot is doing there, e.g. "Rewriting the intro". */
  action: string;
  /** The region it works on, as percents of the surface. */
  area?: BotArea;
}

export interface LiveBot {
  id: string;
  name: string;
  color?: string;
  /** Milliseconds at each stop. */
  dwell?: number;
  stops: BotStop[];
}

export interface LiveBotPointersProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  bots?: LiveBot[];
  /** Your own surface. Stops are percents of it, so any layout works. */
  children?: React.ReactNode;
  onPauseChange?: (pausedIds: string[]) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const BOT_COLORS = ["var(--brand-2)", "var(--primary)", "var(--brand-3)", "var(--muted-foreground)"];

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    surface: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    block: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    strong: "color-mix(in srgb, var(--foreground) 14%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    idle: "var(--muted-foreground)",
  },
  light: {
    card: "var(--surface-1)",
    surface: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    block: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    strong: "color-mix(in srgb, var(--foreground) 14%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    idle: "var(--muted-foreground)",
  },
};

const LOG_ROWS = 5;
const areaKey = (a: BotArea) => `${a.x}-${a.y}-${a.w}-${a.h}`;

interface LogEntry {
  key: number;
  bot: string;
  action: string;
}

const INTRO: BotArea = { x: 5, y: 17, w: 57, h: 17 };
const CHART: BotArea = { x: 5, y: 39, w: 41, h: 30 };
const TABLE: BotArea = { x: 50, y: 39, w: 45, h: 30 };
const TASKS: BotArea = { x: 67, y: 6, w: 28, h: 28 };
const SUMMARY: BotArea = { x: 5, y: 74, w: 90, h: 20 };

const DEFAULT_BOTS: LiveBot[] = [
  {
    id: "aria",
    name: "Aria",
    dwell: 2000,
    stops: [
      { x: 40, y: 26, action: "Rewriting the intro", area: INTRO },
      { x: 18, y: 84, action: "Tightening the summary", area: SUMMARY },
      { x: 56, y: 82, action: "Fixing the last line", area: SUMMARY },
    ],
  },
  {
    id: "scout",
    name: "Scout",
    dwell: 3000,
    stops: [
      { x: 26, y: 54, action: "Checking the numbers", area: CHART },
      { x: 82, y: 20, action: "Ticking off tasks", area: TASKS },
    ],
  },
  {
    id: "relay",
    name: "Relay",
    dwell: 1500,
    stops: [
      { x: 62, y: 48, action: "Filling in dates", area: TABLE },
      { x: 78, y: 56, action: "Adding owners", area: TABLE },
      { x: 90, y: 62, action: "Linking tickets", area: TABLE },
      { x: 66, y: 62, action: "Checking the table", area: TABLE },
    ],
  },
];

const LINES = [100, 94, 72];
const BARS = [38, 62, 48, 80, 66, 92];
const ROWS = [0, 1, 2, 3];

/** A plain document, placed by percent so the bots line up at any size. */
function DefaultSurface({ c }: { c: (typeof PALETTES)["dark"] }) {
  const place = (a: BotArea): React.CSSProperties => ({
    position: "absolute",
    left: `${a.x}%`,
    top: `${a.y}%`,
    width: `${a.w}%`,
    height: `${a.h}%`,
  });
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <p
        className="m-0 truncate text-[15px] leading-[22px] font-[590] tracking-[-0.014em]"
        style={{ ...place({ x: 6, y: 6, w: 56, h: 8 }), color: c.text }}
      >
        Launch brief
      </p>
      <div
        className="flex flex-col justify-center gap-[9%] px-[2%]"
        style={place(INTRO)}
      >
        {LINES.map((w) => (
          <span
            key={w}
            className="block h-1.5 rounded-full"
            style={{ width: `${w}%`, background: c.block }}
          />
        ))}
      </div>
      <div
        className="flex items-end gap-[5%] px-[3%] py-[3%]"
        style={place(CHART)}
      >
        {BARS.map((h) => (
          <span
            key={h}
            className="block flex-1 rounded-[2px]"
            style={{ height: `${h}%`, background: c.strong }}
          />
        ))}
      </div>
      <div
        className="flex flex-col justify-around px-[3%] py-[2%]"
        style={place(TABLE)}
      >
        {ROWS.map((r) => (
          <span key={r} className="flex gap-[6%]">
            <span
              className="block h-1.5 flex-[3] rounded-full"
              style={{ background: c.strong }}
            />
            <span
              className="block h-1.5 flex-[2] rounded-full"
              style={{ background: c.block }}
            />
            <span
              className="block h-1.5 flex-[2] rounded-full"
              style={{ background: c.block }}
            />
          </span>
        ))}
      </div>
      <div
        className="flex flex-col justify-around px-[5%] py-[3%]"
        style={place(TASKS)}
      >
        {[0, 1, 2].map((r) => (
          <span key={r} className="flex items-center gap-[8%]">
            <span
              className="block size-2.5 shrink-0 rounded-[3px]"
              style={{ background: c.strong }}
            />
            <span
              className="block h-1.5 flex-1 rounded-full"
              style={{ background: c.block }}
            />
          </span>
        ))}
      </div>
      <div
        className="flex flex-col justify-center gap-[10%] px-[1.5%]"
        style={place(SUMMARY)}
      >
        {[98, 88, 54].map((w) => (
          <span
            key={w}
            className="block h-1.5 rounded-full"
            style={{ width: `${w}%`, background: c.block }}
          />
        ))}
      </div>
    </div>
  );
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

export function LiveBotPointers({
  theme: themeProp,
  title = "Three bots on this document",
  bots = DEFAULT_BOTS,
  children,
  onPauseChange,
  className,
  style,
  ...rest
}: LiveBotPointersProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const rootRef = React.useRef<HTMLElement>(null);
  const [visible, setVisible] = React.useState(false);
  const [stops, setStops] = React.useState<number[]>(() => bots.map(() => 0));
  const [paused, setPaused] = React.useState<string[]>([]);
  const [log, setLog] = React.useState<LogEntry[]>(() =>
    bots.map((b, i) => ({
      key: i,
      bot: b.name,
      action: b.stops[0]?.action ?? "",
    })),
  );
  const walked = React.useRef<number[]>(bots.map(() => 0));
  const logKey = React.useRef(bots.length);
  const allPaused = bots.every((b) => paused.includes(b.id));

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

  // Each bot walks its own stops on its own clock, and only while the card can be seen.
  React.useEffect(() => {
    if (!visible || reduce) return;
    const timers: number[] = [];
    bots.forEach((bot, i) => {
      if (paused.includes(bot.id) || bot.stops.length < 2) return;
      timers.push(
        window.setInterval(() => {
          const at = ((walked.current[i] ?? 0) + 1) % bot.stops.length;
          walked.current[i] = at;
          setStops([...walked.current]);
          logKey.current += 1;
          const entry = {
            key: logKey.current,
            bot: bot.name,
            action: bot.stops[at].action,
          };
          setLog((prev) => [entry, ...prev].slice(0, LOG_ROWS));
        }, bot.dwell ?? 2000),
      );
    });
    return () => timers.forEach((t) => window.clearInterval(t));
  }, [bots, paused, reduce, visible]);

  const update = (next: string[]) => {
    setPaused(next);
    onPauseChange?.(next);
  };

  const toggle = (id: string) => {
    update(
      paused.includes(id) ? paused.filter((p) => p !== id) : [...paused, id],
    );
  };

  const working = bots.length - paused.length;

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
      <header className="flex items-start justify-between gap-4 p-5 pb-4 @2xl:px-6">
        <div className="min-w-0">
          <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.018em]">
            {title}
          </h3>
          <p
            aria-live="polite"
            className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em] tabular-nums"
            style={{ color: c.sub }}
          >
            {working === 0 ? "Everyone is paused" : `${working} working now`}
          </p>
        </div>
        <button
          type="button"
          data-all=""
          onClick={() => update(allPaused ? [] : bots.map((b) => b.id))}
          className={`h-8 w-[92px] shrink-0 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
          style={{ background: c.chip, color: c.soft }}
        >
          {allPaused ? "Resume all" : "Pause all"}
        </button>
      </header>

      <div
        className="grid border-t @2xl:grid-cols-[minmax(0,1fr)_248px]"
        style={{ borderColor: c.border }}
      >
        <div className="p-4 @2xl:p-5">
          <div
            role="img"
            aria-label={`${title}. ${bots
              .map(
                (b, i) => `${b.name}: ${b.stops[stops[i] ?? 0]?.action ?? ""}`,
              )
              .join(". ")}.`}
            className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border"
            style={{ background: c.surface, borderColor: c.border }}
          >
            {children ?? <DefaultSurface c={c} />}

            {/* Every area stays mounted and fades, so a highlight never slides across other blocks. */}
            {bots.map((bot, i) => {
              const current = bot.stops[stops[i] ?? 0]?.area;
              const color = bot.color ?? BOT_COLORS[i % BOT_COLORS.length];
              const off = paused.includes(bot.id);
              const areas = new Map(
                bot.stops.flatMap((stop) =>
                  stop.area ? [[areaKey(stop.area), stop.area] as const] : [],
                ),
              );
              return [...areas].map(([key, area]) => (
                <span
                  key={`${bot.id}-${key}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute rounded-md border motion-safe:transition-[opacity,border-color,background-color] motion-safe:duration-300"
                  style={{
                    left: `${area.x}%`,
                    top: `${area.y}%`,
                    width: `${area.w}%`,
                    height: `${area.h}%`,
                    opacity: current && areaKey(current) === key ? 1 : 0,
                    borderColor: off ? c.strong : color,
                    background: off ? "transparent" : `color-mix(in srgb, ${color} 7.8%, transparent)`,
                  }}
                />
              ));
            })}

            {bots.map((bot, i) => {
              const stop = bot.stops[stops[i] ?? 0];
              if (!stop) return null;
              const off = paused.includes(bot.id);
              const color = off
                ? c.idle
                : (bot.color ?? BOT_COLORS[i % BOT_COLORS.length]);
              return (
                // A full-size layer moves by percents of itself, which are percents of the surface.
                <span
                  key={bot.id}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translate(${stop.x}%, ${stop.y}%)` }}
                >
                  <span className="absolute top-0 left-0 size-0">
                    <svg
                      width="16"
                      height="18"
                      viewBox="0 0 16 18"
                      className="absolute top-0 left-0 block"
                    >
                      <path
                        d="M1 1v14l4-3.6 2.6 5.6 2.6-1.2-2.6-5.4H13L1 1Z"
                        fill={color}
                        stroke={c.card}
                        strokeWidth="1"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span
                      className={`absolute top-[16px] rounded-full px-2 py-px text-[11.5px] leading-[16px] font-[510] tracking-[-0.005em] whitespace-nowrap motion-safe:transition-colors motion-safe:duration-200 ${stop.x > 72 ? "right-[-6px]" : "left-[10px]"}`}
                      style={{ background: color, color: "var(--surface-1)" }}
                    >
                      {bot.name}
                    </span>
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <div
          className="flex flex-col border-t p-3 @2xl:border-t-0 @2xl:border-l @2xl:p-4"
          style={{ borderColor: c.border }}
        >
          <ul className="m-0 list-none p-0">
            {bots.map((bot, i) => {
              const off = paused.includes(bot.id);
              const color = bot.color ?? BOT_COLORS[i % BOT_COLORS.length];
              return (
                <li key={bot.id}>
                  <button
                    type="button"
                    data-bot={bot.id}
                    aria-pressed={off}
                    onClick={() => toggle(bot.id)}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-2.5 py-2 text-left ${RING}`}
                  >
                    <Dot size={8} color={off ? c.idle : color} />
                    <span className="min-w-0 flex-1">
                      <span
                        className="block truncate text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]"
                        style={{ color: off ? c.sub : c.text }}
                      >
                        {bot.name}
                      </span>
                      <span
                        className="block truncate text-[12px] leading-[16px] tracking-[-0.005em]"
                        style={{ color: c.faint }}
                      >
                        {off
                          ? "Paused"
                          : (bot.stops[stops[i] ?? 0]?.action ?? "Waiting")}
                      </span>
                    </span>
                    <span
                      className="shrink-0 text-[12px] leading-[16px] tracking-[-0.005em]"
                      style={{ color: c.sub }}
                    >
                      {off ? "Resume" : "Pause"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {/* Wide cards have room for what just happened. */}
          <div
            className="mt-auto hidden border-t px-2.5 pt-3 @2xl:block"
            style={{ borderColor: c.border }}
          >
            <p
              className="m-0 text-[12px] leading-[16px] tracking-[-0.005em]"
              style={{ color: c.faint }}
            >
              Just now
            </p>
            <ol
              className="m-0 mt-1.5 list-none p-0"
              style={{ height: LOG_ROWS * 24 }}
            >
              {log.map((entry) => (
                <li
                  key={entry.key}
                  className="truncate text-[12.5px] leading-[24px] tracking-[-0.008em]"
                  style={{ color: c.sub }}
                >
                  <span style={{ color: c.soft }}>{entry.bot}</span>{" "}
                  {entry.action.toLowerCase()}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
