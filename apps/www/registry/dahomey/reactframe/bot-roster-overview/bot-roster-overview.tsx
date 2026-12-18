"use client";

/**
 * Bot Roster Overview, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type BotStatus = "working" | "idle" | "blocked" | "paused";

export interface RosterBot {
  id: string;
  name: string;
  role: string;
  status: BotStatus;
  /** What it's on now, or the last thing it did. */
  task: string;
  /** Share of runs that succeeded, from 0 to 100. */
  success: number;
  /** Spent today, in dollars. */
  spend: number;
  /** Runs per day, oldest first. Drawn as a small line. */
  runs: number[];
}

export interface BotRosterOverviewProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  bots?: RosterBot[];
  onStatusChange?: (bot: RosterBot, status: BotStatus) => void;
}

type Filter = "all" | "working" | "idle" | "blocked";
type Sort = "default" | "success" | "spend";

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const ROW = 60;
const GREEN = "var(--brand-3)";
const ORANGE = "var(--primary)";

const PALETTES = {
  dark: {
    card: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    tile: "var(--surface-2)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    tile: "var(--background)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_BOTS: RosterBot[] = [
  {
    id: "aria",
    name: "Aria",
    role: "Writer",
    status: "working",
    task: "Drafting the March release notes",
    success: 96,
    spend: 8.42,
    runs: [12, 14, 13, 17, 16, 19, 21],
  },
  {
    id: "scout",
    name: "Scout",
    role: "Research",
    status: "working",
    task: "Reading 40 support tickets",
    success: 91,
    spend: 11.08,
    runs: [20, 18, 22, 21, 24, 23, 26],
  },
  {
    id: "patch",
    name: "Patch",
    role: "Code",
    status: "blocked",
    task: "Waiting for a staging password",
    success: 84,
    spend: 14.6,
    runs: [9, 11, 10, 8, 12, 7, 5],
  },
  {
    id: "relay",
    name: "Relay",
    role: "Operations",
    status: "working",
    task: "Syncing orders to the warehouse",
    success: 99,
    spend: 3.17,
    runs: [31, 30, 33, 32, 34, 33, 35],
  },
  {
    id: "sift",
    name: "Sift",
    role: "Support",
    status: "idle",
    task: "Queue is empty",
    success: 93,
    spend: 2.25,
    runs: [16, 15, 18, 14, 13, 12, 11],
  },
  {
    id: "tally",
    name: "Tally",
    role: "Finance",
    status: "working",
    task: "Matching March invoices",
    success: 98,
    spend: 2.66,
    runs: [6, 7, 7, 8, 9, 9, 10],
  },
];

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "working", label: "Working" },
  { id: "idle", label: "Idle" },
  { id: "blocked", label: "Needs help" },
];

const ACTIONS: Record<BotStatus, { label: string; to: BotStatus }> = {
  working: { label: "Pause", to: "paused" },
  paused: { label: "Resume", to: "working" },
  idle: { label: "Start", to: "working" },
  blocked: { label: "Unblock", to: "working" },
};

const STATUS_LABEL: Record<BotStatus, string> = {
  working: "Working",
  idle: "Idle",
  blocked: "Needs help",
  paused: "Paused",
};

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

function Trend({ runs, color }: { runs: number[]; color: string }) {
  const w = 64;
  const h = 20;
  const max = Math.max(...runs);
  const min = Math.min(...runs);
  const span = max - min || 1;
  const points = runs
    .map((v, i) => {
      const x = Math.round((i / (runs.length - 1)) * (w - 2) * 10) / 10 + 1;
      const y = Math.round((h - 3 - ((v - min) / span) * (h - 6)) * 10) / 10;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg
      aria-hidden="true"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="block shrink-0"
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BotRosterOverview({
  theme: themeProp,
  title = "Bot roster",
  bots = DEFAULT_BOTS,
  onStatusChange,
  className,
  style,
  ...rest
}: BotRosterOverviewProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [filter, setFilter] = React.useState<Filter>("all");
  const [sort, setSort] = React.useState<Sort>("default");
  const [changed, setChanged] = React.useState<Record<string, BotStatus>>({});

  const statusOf = (bot: RosterBot) => changed[bot.id] ?? bot.status;
  const colorOf = (status: BotStatus) =>
    status === "working" ? GREEN : status === "blocked" ? ORANGE : c.faint;

  const count = (id: Filter) =>
    id === "all" ? bots.length : bots.filter((b) => statusOf(b) === id).length;
  const spend = bots.reduce((sum, b) => sum + b.spend, 0);

  const ordered =
    sort === "default" ? bots : [...bots].sort((a, b) => b[sort] - a[sort]);
  const shown = ordered.filter(
    (b) => filter === "all" || statusOf(b) === filter,
  );

  const act = (bot: RosterBot) => {
    const next = ACTIONS[statusOf(bot)].to;
    setChanged((prev) => ({ ...prev, [bot.id]: next }));
    onStatusChange?.(bot, next);
  };

  const sortButton = (key: Sort, label: string, align: string) => (
    <button
      type="button"
      data-sort={key}
      aria-pressed={sort === key}
      onClick={() => setSort(sort === key ? "default" : key)}
      className={`cursor-pointer rounded border-0 bg-transparent p-0 text-[12px] leading-[16px] tracking-[-0.005em] whitespace-nowrap ${align} ${RING}`}
      style={{ color: sort === key ? c.text : c.faint }}
    >
      {label}
      {sort === key ? " ↓" : ""}
    </button>
  );

  const columns =
    "grid items-center gap-x-4 grid-cols-[minmax(0,1fr)_auto] @3xl:grid-cols-[150px_minmax(0,1fr)_64px_68px_68px_68px]";

  return (
    <section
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
      <div className="p-5 pb-3 @3xl:p-6 @3xl:pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              aria-live="polite"
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em] tabular-nums"
              style={{ color: c.sub }}
            >
              {count("working")} working, {count("blocked")} need help
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              ${spend.toFixed(2)}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px]"
              style={{ color: c.sub }}
            >
              Spent today
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {FILTERS.map((f) => {
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                data-filter={f.id}
                aria-pressed={on}
                onClick={() => setFilter(f.id)}
                className={`flex h-7 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                style={{
                  background: on ? c.chip : "transparent",
                  color: on ? c.text : c.sub,
                }}
              >
                {f.id !== "all" && (
                  <Dot
                    size={8}
                    color={
                      f.id === "working"
                        ? GREEN
                        : f.id === "blocked"
                          ? ORANGE
                          : c.faint
                    }
                  />
                )}
                {f.label}
                <span className="tabular-nums" style={{ color: c.sub }}>
                  {count(f.id)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`${columns} border-b px-5 pb-2 @3xl:px-6`}
        style={{ borderColor: c.border }}
      >
        <span
          className="text-[12px] leading-[16px] tracking-[-0.005em]"
          style={{ color: c.faint }}
        >
          Bot
        </span>
        <span
          className="hidden text-[12px] leading-[16px] tracking-[-0.005em] @3xl:block"
          style={{ color: c.faint }}
        >
          Now
        </span>
        <span
          className="hidden text-[12px] leading-[16px] tracking-[-0.005em] @3xl:block"
          style={{ color: c.faint }}
        >
          7 days
        </span>
        <span className="hidden text-right @3xl:block">
          {sortButton("success", "Success", "text-right")}
        </span>
        <span className="text-right">
          {sortButton("spend", "Spend", "text-right")}
        </span>
        <span className="hidden @3xl:block" />
      </div>

      {/* Rows slide to their place, so sorting and filtering never change the card's height. */}
      <ul
        className="relative m-0 list-none overflow-hidden p-0"
        style={{ height: bots.length * ROW }}
      >
        {bots.map((bot) => {
          const at = shown.indexOf(bot);
          const on = at >= 0;
          const status = statusOf(bot);
          const action = ACTIONS[status];
          return (
            <li
              key={bot.id}
              data-row={bot.id}
              aria-hidden={!on}
              inert={!on}
              className={`${columns} border-b px-5 motion-safe:transition-[transform,opacity] motion-safe:duration-300 @3xl:px-6`}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: ROW,
                borderColor: c.border,
                opacity: on ? 1 : 0,
                visibility: on ? "visible" : "hidden",
                transform: `translateY(${(on ? at : ordered.indexOf(bot)) * ROW}px)`,
              }}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex shrink-0 items-center justify-center rounded-lg text-[13px] leading-[20px] font-[590]"
                  style={{
                    width: 32,
                    height: 32,
                    background: c.tile,
                    color: c.soft,
                  }}
                >
                  {bot.name.slice(0, 1)}
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]">
                      {bot.name}
                    </span>
                    <Dot size={6} color={colorOf(status)} />
                  </span>
                  <span
                    className="block truncate text-[12px] leading-[16px] tracking-[-0.005em] @3xl:hidden"
                    style={{ color: c.faint }}
                  >
                    {status === "paused" ? "Paused" : bot.task}
                  </span>
                  <span
                    className="hidden truncate text-[12px] leading-[16px] tracking-[-0.005em] @3xl:block"
                    style={{ color: c.faint }}
                  >
                    {bot.role}
                  </span>
                </span>
              </div>
              <span className="hidden min-w-0 @3xl:block">
                <span
                  className="block truncate text-[13px] leading-[20px] tracking-[-0.011em]"
                  style={{ color: status === "working" ? c.soft : c.sub }}
                >
                  {bot.task}
                </span>
                <span
                  className="block text-[12px] leading-[16px] tracking-[-0.005em]"
                  style={{ color: colorOf(status) }}
                >
                  {STATUS_LABEL[status]}
                </span>
              </span>
              <span className="hidden @3xl:block">
                <Trend runs={bot.runs} color={c.sub} />
              </span>
              <span
                className="hidden text-right text-[13px] leading-[20px] font-[510] tracking-[-0.011em] tabular-nums @3xl:block"
                style={{ color: c.soft }}
              >
                {bot.success}%
              </span>
              <span
                className="text-right text-[13px] leading-[20px] font-[510] tracking-[-0.011em] tabular-nums"
                style={{ color: c.soft }}
              >
                ${bot.spend.toFixed(2)}
              </span>
              <button
                type="button"
                data-act={bot.id}
                onClick={() => act(bot)}
                aria-label={`${action.label} ${bot.name}`}
                className={`hidden h-7 cursor-pointer rounded-full border-0 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] @3xl:block ${RING}`}
                style={{
                  background: status === "blocked" ? c.btn : c.chip,
                  color: status === "blocked" ? c.btnText : c.soft,
                }}
              >
                {action.label}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
