"use client";

/**
 * Action History Log, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type ActionKind = "read" | "change" | "risky";

export interface ActionChange {
  field: string;
  before: string;
  after: string;
}

export interface LoggedAction {
  id: string;
  /** Short time, e.g. "14:32". The first two digits group it by hour. */
  time: string;
  bot: string;
  /** What it did, in a short sentence. */
  action: string;
  kind: ActionKind;
  /** Why it did it. */
  reason: string;
  changes: ActionChange[];
  /** Whether Undo is offered. */
  reversible?: boolean;
}

export interface ActivityHour {
  /** Two digits, e.g. "09". */
  hour: string;
  count: number;
}

export interface ActionHistoryLogProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  actions?: LoggedAction[];
  activity?: ActivityHour[];
  onUndo?: (action: LoggedAction) => void;
}

type Filter = "all" | "change" | "risky";

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const ORANGE = "var(--primary)";
const GREEN = "var(--brand-3)";
const RED = "var(--destructive)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const ROW = 52;
const CHART_H = 72;
const AXIS = 18;

const PALETTES = {
  dark: {
    card: "var(--background)",
    inset: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    bar: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    row: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    card: "var(--surface-1)",
    inset: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    bar: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    row: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_ACTIONS: LoggedAction[] = [
  {
    id: "merge",
    time: "14:32",
    bot: "Patch",
    action: "Merged pull request 482",
    kind: "risky",
    reason: "All checks passed and you approved it at 14:20.",
    changes: [
      { field: "State", before: "Open", after: "Merged" },
      { field: "Branch", before: "billing-v2", after: "main" },
    ],
  },
  {
    id: "stock",
    time: "14:18",
    bot: "Relay",
    action: "Updated stock on 214 products",
    kind: "change",
    reason: "The nightly warehouse file arrived late.",
    changes: [
      { field: "Source", before: "Manual", after: "Warehouse feed" },
      { field: "Products out of stock", before: "31", after: "18" },
    ],
    reversible: true,
  },
  {
    id: "notes",
    time: "13:51",
    bot: "Aria",
    action: "Published the March release notes",
    kind: "change",
    reason: "You asked for them to go out before 14:00.",
    changes: [
      { field: "Status", before: "Draft", after: "Published" },
      { field: "Visible to", before: "Team", after: "Everyone" },
    ],
    reversible: true,
  },
  {
    id: "refund",
    time: "13:20",
    bot: "Tally",
    action: "Refunded $84 on order 5120",
    kind: "risky",
    reason: "The item arrived damaged and the photo matched the order.",
    changes: [
      { field: "Refund", before: "None", after: "$84.00" },
      { field: "Order status", before: "Delivered", after: "Refunded" },
    ],
  },
  {
    id: "tickets",
    time: "11:47",
    bot: "Scout",
    action: "Read 40 support tickets",
    kind: "read",
    reason: "To find the most common reason for refunds.",
    changes: [{ field: "Tickets read", before: "0", after: "40" }],
  },
  {
    id: "dupes",
    time: "10:05",
    bot: "Sift",
    action: "Closed 12 duplicate tickets",
    kind: "change",
    reason: "Each one matched an open ticket from the same customer.",
    changes: [
      { field: "Status", before: "Open", after: "Closed" },
      { field: "Open tickets", before: "158", after: "146" },
    ],
    reversible: true,
  },
  {
    id: "pool",
    time: "09:12",
    bot: "Patch",
    action: "Changed a setting on staging",
    kind: "risky",
    reason: "To reproduce a timeout before the release.",
    changes: [{ field: "db.pool.max", before: "100", after: "40" }],
    reversible: true,
  },
];

const DEFAULT_ACTIVITY: ActivityHour[] = [
  { hour: "09", count: 18 },
  { hour: "10", count: 34 },
  { hour: "11", count: 52 },
  { hour: "12", count: 21 },
  { hour: "13", count: 46 },
  { hour: "14", count: 61 },
  { hour: "15", count: 12 },
];

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "change", label: "Changes" },
  { id: "risky", label: "Risky" },
];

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

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(fallback);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export function ActionHistoryLog({
  theme: themeProp,
  title = "Action history",
  actions = DEFAULT_ACTIONS,
  activity = DEFAULT_ACTIVITY,
  onUndo,
  className,
  style,
  ...rest
}: ActionHistoryLogProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [filter, setFilter] = React.useState<Filter>("all");
  const [hour, setHour] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState(actions[0]?.id ?? "");
  const [undone, setUndone] = React.useState<string[]>([]);
  const [chartRef, width] = useWidth<HTMLDivElement>(820);

  const total = activity.reduce((sum, a) => sum + a.count, 0);
  const peak = Math.max(...activity.map((a) => a.count), 1);
  const matches = (a: LoggedAction, f: Filter, h: string | null) =>
    (f === "all" || a.kind === f) && (!h || a.time.startsWith(h));
  const shown = actions.filter((a) => matches(a, filter, hour));
  const count = (f: Filter) =>
    actions.filter((a) => matches(a, f, hour)).length;

  const colorOf = (a: LoggedAction) =>
    undone.includes(a.id)
      ? c.faint
      : a.kind === "risky"
        ? ORANGE
        : a.kind === "change"
          ? ACCENT
          : c.faint;

  const refocus = (f: Filter, h: string | null) => {
    const list = actions.filter((a) => matches(a, f, h));
    if (list[0] && !list.some((a) => a.id === selected)) {
      setSelected(list[0].id);
    }
  };

  const pickFilter = (f: Filter) => {
    setFilter(f);
    refocus(f, hour);
  };

  const pickHour = (h: string) => {
    const next = hour === h ? null : h;
    setHour(next);
    refocus(filter, next);
  };

  const undo = (a: LoggedAction) => {
    setUndone((prev) => [...prev, a.id]);
    onUndo?.(a);
  };

  const slot = width / Math.max(activity.length, 1);
  const barW = Math.max(8, Math.min(44, Math.round(slot - 10)));
  const base = CHART_H - AXIS;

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
      <div className="p-5 pb-3 @2xl:p-6 @2xl:pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              The actions that matter, most recent first.
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              {(hour
                ? (activity.find((a) => a.hour === hour)?.count ?? 0)
                : total
              ).toLocaleString("en-US")}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px] tabular-nums"
              style={{ color: c.sub }}
            >
              {hour ? `Actions at ${hour}:00` : "Actions today"}
            </p>
          </div>
        </div>

        <div ref={chartRef} className="mt-2 w-full" style={{ height: CHART_H }}>
          <svg
            role="group"
            aria-label="Actions per hour"
            width={width}
            height={CHART_H}
            className="block"
          >
            <line
              x1={0}
              x2={width}
              y1={base + 0.5}
              y2={base + 0.5}
              stroke={c.grid}
            />
            {activity.map((a, i) => {
              const cx = Math.round(slot * i + slot / 2);
              const h = Math.max(3, Math.round((a.count / peak) * (base - 4)));
              const on = hour === a.hour;
              return (
                <g
                  key={a.hour}
                  data-hour={a.hour}
                  role="button"
                  tabIndex={0}
                  aria-pressed={on}
                  aria-label={`${a.hour}:00, ${a.count} actions`}
                  onClick={() => pickHour(a.hour)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pickHour(a.hour);
                    }
                  }}
                  className="cursor-pointer outline-none [&:focus-visible>rect:nth-child(2)]:[stroke-width:2] [&:focus-visible>rect:nth-child(2)]:[stroke:var(--background)]"
                >
                  <rect
                    x={Math.round(slot * i)}
                    y={0}
                    width={Math.round(slot)}
                    height={CHART_H}
                    fill="transparent"
                  />
                  <rect
                    x={cx - barW / 2}
                    y={base - h}
                    width={barW}
                    height={h}
                    rx="3"
                    fill={on || !hour ? ACCENT : c.bar}
                    opacity={on || !hour ? 1 : 0.9}
                    className="motion-safe:transition-[fill] motion-safe:duration-200"
                  />
                  <text
                    x={cx}
                    y={CHART_H - 3}
                    textAnchor="middle"
                    fontSize="11"
                    fill={on ? c.text : c.faint}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {a.hour}:00
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div role="group" aria-label="Filter" className="mt-3 flex gap-1.5">
          {FILTERS.map((f) => {
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                data-filter={f.id}
                aria-pressed={on}
                onClick={() => pickFilter(f.id)}
                className={`flex h-7 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                style={{
                  background: on ? c.chip : "transparent",
                  color: on ? c.text : c.sub,
                }}
              >
                {f.id !== "all" && (
                  <Dot size={8} color={f.id === "risky" ? ORANGE : ACCENT} />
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
        className="grid border-t @2xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
        style={{ borderColor: c.border }}
      >
        {/* Rows slide into place, so filtering never changes the card's height. */}
        <div className="p-2">
          <ul
            className="relative m-0 list-none overflow-hidden p-0"
            style={{ height: actions.length * ROW }}
          >
            {!shown.length && (
              <li
                className="flex h-full items-center justify-center text-[13px] leading-[20px] tracking-[-0.011em]"
                style={{ color: c.faint }}
              >
                No notable actions here.
              </li>
            )}
            {actions.map((a) => {
              const at = shown.indexOf(a);
              const on = at >= 0;
              const off = undone.includes(a.id);
              return (
                <li
                  key={a.id}
                  aria-hidden={!on}
                  inert={!on}
                  className="motion-safe:transition-[transform,opacity] motion-safe:duration-300"
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: ROW,
                    opacity: on ? 1 : 0,
                    visibility: on ? "visible" : "hidden",
                    transform: `translateY(${(on ? at : actions.indexOf(a)) * ROW}px)`,
                  }}
                >
                  <button
                    type="button"
                    data-action={a.id}
                    aria-current={selected === a.id ? "true" : undefined}
                    onClick={() => setSelected(a.id)}
                    className={`flex size-full cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-3 text-left motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                    style={{
                      background: selected === a.id ? c.row : "transparent",
                    }}
                  >
                    <Dot size={8} color={colorOf(a)} />
                    <span className="min-w-0 flex-1">
                      <span
                        className="block truncate text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]"
                        style={{ color: off ? c.sub : c.text }}
                      >
                        {a.action}
                      </span>
                      <span
                        className="block truncate text-[12px] leading-[16px] tracking-[-0.005em]"
                        style={{ color: c.faint }}
                      >
                        {off ? `${a.bot}, undone` : a.bot}
                      </span>
                    </span>
                    <span
                      className="shrink-0 text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                      style={{ color: c.faint }}
                    >
                      {a.time}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Every action's details share one cell, so picking one never changes the height. */}
        <div
          className="grid border-t p-5 @2xl:border-t-0 @2xl:border-l"
          style={{ borderColor: c.border }}
        >
          {actions.map((a) => {
            const on = a.id === selected && shown.length > 0;
            const off = undone.includes(a.id);
            return (
              <article
                key={a.id}
                aria-hidden={!on}
                inert={!on}
                className={`flex min-w-0 flex-col [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-200 ${on ? "visible opacity-100" : "invisible opacity-0"}`}
              >
                <h4 className="m-0 text-[16px] leading-[22px] font-[590] tracking-[-0.014em]">
                  {a.action}
                </h4>
                <p
                  className="m-0 mt-0.5 text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                  style={{ color: c.faint }}
                >
                  {a.bot} at {a.time}
                </p>
                <p
                  className="m-0 mt-3 text-[13.5px] leading-[20px] tracking-[-0.011em]"
                  style={{ color: c.soft, minHeight: 40 }}
                >
                  {a.reason}
                </p>
                <dl className="m-0 mt-3">
                  {a.changes.map((ch) => (
                    <div
                      key={ch.field}
                      className="border-t py-2"
                      style={{ borderColor: c.border }}
                    >
                      <dt
                        className="text-[12px] leading-[16px] tracking-[-0.005em]"
                        style={{ color: c.faint }}
                      >
                        {ch.field}
                      </dt>
                      <dd className="m-0 mt-0.5 flex min-w-0 items-center gap-2 text-[13px] leading-[20px] tracking-[-0.011em] tabular-nums">
                        <span
                          className="truncate line-through"
                          style={{ color: off ? c.text : RED }}
                        >
                          {ch.before}
                        </span>
                        <span aria-hidden="true" style={{ color: c.faint }}>
                          →
                        </span>
                        <span
                          className="truncate"
                          style={{ color: off ? c.faint : GREEN }}
                        >
                          {ch.after}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto pt-3">
                  <button
                    type="button"
                    data-undo=""
                    tabIndex={on ? 0 : -1}
                    disabled={!a.reversible || off}
                    onClick={() => undo(a)}
                    className={`h-9 w-full cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] disabled:cursor-default ${RING}`}
                    style={{
                      background: a.reversible && !off ? c.btn : c.chip,
                      color: a.reversible && !off ? c.btnText : c.faint,
                    }}
                  >
                    {off
                      ? "Undone"
                      : a.reversible
                        ? "Undo this action"
                        : "Can't be undone"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
