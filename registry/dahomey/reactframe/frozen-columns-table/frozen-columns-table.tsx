"use client";

/**
 * Frozen Columns Table, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type TableTheme = "dark" | "light";

export interface FrozenColumn {
  key: string;
  label: string;
  width: number;
  align?: "left" | "right";
  /** Where the column starts out pinned. The first column is always pinned left. */
  pin?: "left" | "right";
  /** Let people pin or unpin it from its header. */
  pinnable?: boolean;
  /** Sum this column in the footer. */
  total?: boolean;
  format?: (value: unknown, row: Record<string, unknown>) => React.ReactNode;
}

export interface FrozenColumnsTableProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title"
> {
  theme?: TableTheme;
  title?: string;
  subtitle?: string;
  columns?: FrozenColumn[];
  rows?: Record<string, unknown>[];
  /** Height of the scroll area, in px. */
  height?: number;
  formatTotal?: (value: number) => string;
}

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 38%, transparent)",
    cell: "var(--surface-1)",
    head: "var(--surface-1)",
    hover: "var(--surface-2)",
    foot: "var(--surface-1)",
    chip: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    pin: "var(--primary)",
    shadow: "color-mix(in srgb, var(--foreground) 55%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 40%, transparent)",
    cell: "var(--surface-1)",
    head: "var(--background)",
    hover: "var(--background)",
    foot: "var(--background)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    pin: "var(--primary)",
    shadow: "color-mix(in srgb, var(--foreground) 14%, transparent)",
  },
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const money = (v: number) =>
  v >= 1e6
    ? `$${(v / 1e6).toFixed(2)}M`
    : v >= 1000
      ? `$${(v / 1000).toFixed(v >= 100000 ? 0 : 1)}K`
      : `$${Math.round(v)}`;

// Deterministic sample: monthly revenue for 14 accounts (same on server and client).
function sampleRows() {
  let seed = 3;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const accounts: [string, string, string][] = [
    ["Atlantique Fret", "EMEA", "Enterprise"],
    ["Santé Lagune", "NA", "Enterprise"],
    ["Kanat Air", "EMEA", "Growth"],
    ["Copperwick", "NA", "Growth"],
    ["Waymeet", "APAC", "Starter"],
    ["Graphline", "NA", "Enterprise"],
    ["Golfe Fret", "LATAM", "Growth"],
    ["Atölye Studio", "EMEA", "Starter"],
    ["Sora Robotics", "APAC", "Enterprise"],
    ["Lumen Grid", "NA", "Growth"],
    ["Paloma Foods", "LATAM", "Starter"],
    ["Fjord Analytics", "EMEA", "Growth"],
    ["Banque du Golfe", "NA", "Enterprise"],
    ["Mesa Mobility", "APAC", "Growth"],
  ];
  return accounts.map(([account, region, plan]) => {
    const base =
      plan === "Enterprise" ? 38000 : plan === "Growth" ? 14000 : 4200;
    const row: Record<string, unknown> = { account, region, plan };
    let v = base * (0.7 + rnd() * 0.6);
    let total = 0;
    MONTHS.forEach((m) => {
      v = Math.max(800, v * (0.94 + rnd() * 0.16));
      row[m] = Math.round(v / 10) * 10;
      total += row[m] as number;
    });
    row.total = total;
    return row;
  });
}

const DEFAULT_ROWS = sampleRows();

function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

function PinIcon({ on }: { on: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill={on ? "currentColor" : "none"}
      aria-hidden="true"
    >
      <path
        d="M4.5 1.5h3l-.4 3 1.9 1.6v.9H3v-.9l1.9-1.6-.4-3zM6 7v3.5"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FrozenColumnsTable({
  theme: themeProp,
  title = "Revenue by account",
  subtitle = "Scroll sideways: the account and total columns stay put. Pin any column from its header.",
  columns,
  rows = DEFAULT_ROWS,
  height = 420,
  formatTotal = money,
  className,
  style,
  ...props
}: FrozenColumnsTableProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const PLAN_TINT: Record<string, string> =
    theme === "dark"
      ? { Enterprise: "var(--brand-2)", Growth: "var(--primary)", Starter: "var(--brand-3)" }
      : { Enterprise: "var(--brand-2)", Growth: "var(--primary)", Starter: "var(--brand-3)" };
  const defaultColumns = React.useMemo<FrozenColumn[]>(
    () => [
      {
        key: "account",
        label: "Account",
        width: 210,
        pin: "left",
        format: (v, row) => (
          <span className="flex min-w-0 items-center gap-2.5">
            <span
              className="grid size-7 shrink-0 place-items-center rounded-lg text-[10.5px] font-semibold"
              style={{ background: pal.chip }}
            >
              {String(v)
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-medium">{String(v)}</span>
              <span
                className="block text-[11px]"
                style={{ color: PLAN_TINT[String(row.plan)] }}
              >
                {String(row.plan)}
              </span>
            </span>
          </span>
        ),
      },
      {
        key: "region",
        label: "Region",
        width: 96,
        pinnable: true,
        format: (v) => (
          <span
            className="rounded-md px-1.5 py-0.5 text-[11.5px]"
            style={{ background: pal.chip, color: pal.sub }}
          >
            {String(v)}
          </span>
        ),
      },
      ...MONTHS.map((m) => ({
        key: m,
        label: m,
        width: 92,
        align: "right" as const,
        pinnable: true,
        total: true,
        format: (v: unknown) => money(Number(v)),
      })),
      {
        key: "total",
        label: "Total",
        width: 112,
        align: "right",
        pin: "right",
        pinnable: true,
        total: true,
        format: (v) => (
          <span className="font-semibold">{money(Number(v))}</span>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme],
  );
  const cols = columns ?? defaultColumns;
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(scrollRef);
  const [pins, setPins] = React.useState<
    Record<string, "left" | "right" | undefined>
  >(() =>
    Object.fromEntries(cols.map((c, i) => [c.key, i === 0 ? "left" : c.pin])),
  );
  const [edges, setEdges] = React.useState({ left: false, right: true });
  const [hoverRow, setHoverRow] = React.useState<number | null>(null);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setEdges({
      left: el.scrollLeft > 2,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
    });
  };
  React.useEffect(() => {
    // Re-measure the edge shadows after a resize or a pin change.
    const raf = requestAnimationFrame(onScroll);
    return () => cancelAnimationFrame(raf);
  }, [width, pins]);

  // Order: left-pinned (first column first, then in pin order), free columns, right-pinned.
  const left = cols.filter((c) => pins[c.key] === "left");
  const right = cols.filter((c) => pins[c.key] === "right");
  const free = cols.filter((c) => !pins[c.key]);
  // On narrow screens only the first column stays frozen, so there's room to scroll.
  const narrow = width > 0 && width < 560;
  const ordered = narrow
    ? [cols[0], ...cols.slice(1).filter((c) => c !== cols[0])]
    : [...left, ...free, ...right];
  const leftKeys = narrow ? [cols[0].key] : left.map((c) => c.key);
  const rightKeys = narrow ? [] : right.map((c) => c.key);
  const offsets: Record<
    string,
    { side: "left" | "right"; at: number; last: boolean }
  > = {};
  let acc = 0;
  ordered
    .filter((c) => leftKeys.includes(c.key))
    .forEach((c, i, arr) => {
      offsets[c.key] = { side: "left", at: acc, last: i === arr.length - 1 };
      acc += c.width;
    });
  acc = 0;
  [...ordered.filter((c) => rightKeys.includes(c.key))]
    .reverse()
    .forEach((c, i, arr) => {
      offsets[c.key] = { side: "right", at: acc, last: i === arr.length - 1 };
      acc += c.width;
    });

  const totals = Object.fromEntries(
    cols
      .filter((c) => c.total)
      .map((c) => [c.key, rows.reduce((s, r) => s + Number(r[c.key] ?? 0), 0)]),
  );
  const stick = (
    c: FrozenColumn,
    bg: string,
    z: number,
  ): React.CSSProperties => {
    const o = offsets[c.key];
    if (!o) return { background: bg };
    const showShadow = o.last && (o.side === "left" ? edges.left : edges.right);
    return {
      position: "sticky",
      [o.side]: o.at,
      zIndex: z,
      background: bg,
      boxShadow: showShadow
        ? `${o.side === "left" ? 8 : -8}px 0 12px -8px ${pal.shadow}`
        : undefined,
      borderRight:
        o.side === "left" && o.last ? `1px solid ${pal.border}` : undefined,
      borderLeft:
        o.side === "right" && o.last ? `1px solid ${pal.border}` : undefined,
      transition: "box-shadow 200ms",
    };
  };
  const togglePin = (c: FrozenColumn) =>
    setPins((p) => ({
      ...p,
      [c.key]: p[c.key] ? undefined : c.key === "total" ? "right" : "left",
    }));
  const tableW = ordered.reduce((s, c) => s + c.width, 0);

  return (
    <div
      className={cn("w-full overflow-hidden rounded-xl", className)}
      style={{
        background: pal.card,
        border: `1px solid ${pal.border}`,
        color: pal.text,
        fontFamily: "var(--font-sans)",
        ...style,
      }}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-6">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold tracking-[-0.01em]">
            {title}
          </p>
          {subtitle && (
            <p
              className="mt-1 max-w-[520px] text-[12.5px]"
              style={{ color: pal.sub }}
            >
              {subtitle}
            </p>
          )}
        </div>
        <p
          className="text-right text-[11.5px] tabular-nums"
          style={{ color: pal.sub }}
        >
          {rows.length} accounts · {formatTotal(Number(totals.total ?? 0))}{" "}
          total
        </p>
      </div>
      <div
        ref={scrollRef}
        onScroll={onScroll}
        tabIndex={0}
        role="region"
        aria-label={`${title}, scrollable`}
        className="relative overflow-auto overscroll-x-contain border-t outline-none focus-visible:ring-2 focus-visible:ring-inset"
        style={{ maxHeight: height, borderColor: pal.border }}
      >
        <table
          className="border-separate border-spacing-0 text-[12.5px]"
          style={{ width: Math.max(tableW, width), tableLayout: "fixed" }}
        >
          <colgroup>
            {ordered.map((c) => (
              <col key={c.key} style={{ width: c.width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {ordered.map((c) => {
                const pinned = !!offsets[c.key];
                const canPin = c.pinnable && !narrow && c !== cols[0];
                return (
                  <th
                    key={c.key}
                    scope="col"
                    className={cn(
                      "sticky top-0 h-10 border-b px-3 text-[11px] font-medium tracking-[0.04em] uppercase",
                      c.align === "right" ? "text-right" : "text-left",
                    )}
                    style={{
                      ...stick(c, pal.head, pinned ? 30 : 20),
                      top: 0,
                      borderBottomColor: pal.border,
                      color: pinned ? pal.text : pal.faint,
                    }}
                  >
                    <span
                      className={cn(
                        "group inline-flex items-center gap-1.5",
                        c.align === "right" && "flex-row-reverse",
                      )}
                    >
                      {c.label}
                      {canPin && (
                        <button
                          type="button"
                          aria-label={`${pins[c.key] ? "Unpin" : "Pin"} ${c.label}`}
                          aria-pressed={!!pins[c.key]}
                          onClick={() => togglePin(c)}
                          className={cn(
                            "grid size-5 cursor-pointer place-items-center rounded transition-opacity",
                            pins[c.key]
                              ? "opacity-100"
                              : "opacity-0 group-hover:opacity-70 focus-visible:opacity-100",
                          )}
                          style={{ color: pins[c.key] ? pal.pin : pal.sub }}
                        >
                          <PinIcon on={!!pins[c.key]} />
                        </button>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={i}
                onMouseEnter={() => setHoverRow(i)}
                onMouseLeave={() => setHoverRow(null)}
              >
                {ordered.map((c) => (
                  <td
                    key={c.key}
                    className={cn(
                      "h-12 truncate border-b px-3 tabular-nums",
                      c.align === "right" ? "text-right" : "text-left",
                    )}
                    style={{
                      ...stick(c, hoverRow === i ? pal.hover : pal.cell, 10),
                      borderBottomColor: pal.border,
                      color:
                        c.align === "right" && c.key !== "total"
                          ? pal.sub
                          : undefined,
                    }}
                  >
                    {c.format ? c.format(r[c.key], r) : String(r[c.key] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              {ordered.map((c, k) => (
                <td
                  key={c.key}
                  className={cn(
                    "sticky bottom-0 h-11 px-3 font-semibold tabular-nums",
                    c.align === "right" ? "text-right" : "text-left",
                  )}
                  style={{
                    ...stick(c, pal.foot, offsets[c.key] ? 30 : 20),
                    bottom: 0,
                    borderTop: `1px solid ${pal.border}`,
                  }}
                >
                  {k === 0
                    ? "Total"
                    : c.total
                      ? formatTotal(Number(totals[c.key] ?? 0))
                      : ""}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
