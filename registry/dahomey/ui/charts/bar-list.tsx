/*
 * Bar list: a ranked list (top pages, countries, sources) where each row is its own bar.
 * The flat bar sits behind the name, the value and its share sit on the right. Rows can be
 * links. It is a real list, so screen readers read names and values in order.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { type ValueFormat, formatPercent, formatValue, seriesColor, tint } from "./chart-core";
import { useEntrance } from "./chart-frame";

export type BarListItem = {
  label: string;
  value: number;
  /** Turns the row into a link. */
  href?: string;
  /** A small icon or flag before the name. */
  icon?: React.ReactNode;
};

export type BarListProps = {
  items: BarListItem[];
  /** Accessible name of the list. */
  label: string;
  format?: ValueFormat;
  /** Show each row's share of the total next to the value. */
  share?: boolean;
  /** Sort by value, largest first. Default true. */
  sort?: boolean;
  /** Show at most this many rows. */
  limit?: number;
  /** Bar colour. Default the theme's primary colour. */
  color?: string;
  /** Column headings shown above the rows (« Page », « Visites »). */
  headings?: [string, string];
  locale?: string;
  className?: string;
};

export function BarList({ items, label, format, share = false, sort = true, limit, color, headings, locale = "fr-FR", className }: BarListProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const entrance = useEntrance(ref);
  const rows = (sort ? [...items].sort((a, b) => b.value - a.value) : items).slice(0, limit ?? items.length);
  const max = Math.max(0, ...rows.map((r) => r.value));
  const total = items.reduce((sum, r) => sum + Math.max(0, r.value), 0);
  const base = seriesColor(0, color);

  return (
    <div ref={ref} data-slot="bar-list" className={cn("grid gap-1", className)}>
      {headings && (
        <div aria-hidden="true" className="mb-1 flex justify-between px-2.5 font-mono text-[11px] tracking-[0.04em] text-muted-foreground uppercase">
          <span>{headings[0]}</span>
          <span>{headings[1]}</span>
        </div>
      )}
      <ul aria-label={label} className="grid gap-1">
        {rows.map((row, i) => {
          const pct = max > 0 ? Math.max(0, row.value) / max : 0;
          const inner = (
            <>
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 rounded-md transition-[width,background-color] duration-200 group-hover:[background:var(--bar-hover)] motion-reduce:transition-none"
                style={
                  {
                    width: entrance.shown ? `max(${pct * 100}%, 4px)` : "0%",
                    background: tint(base, 17),
                    "--bar-hover": tint(base, 26),
                    transitionDuration: entrance.animate ? "800ms, 200ms" : undefined,
                    transitionDelay: entrance.animate ? `${Math.min(i * 45, 450)}ms, 0ms` : undefined,
                    transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)",
                  } as React.CSSProperties
                }
              />
              <span className="relative flex min-w-0 flex-1 items-center gap-2">
                {row.icon && <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground">{row.icon}</span>}
                <span className="truncate">{row.label}</span>
              </span>
              <span className="relative flex shrink-0 items-baseline gap-2 pl-4 font-mono text-[12px] tabular-nums">
                <span className="text-foreground">{formatValue(row.value, format)}</span>
                {share && <span className="w-12 text-right text-muted-foreground">{formatPercent(total ? row.value / total : 0, 1, locale)}</span>}
              </span>
            </>
          );
          const cls =
            "group relative flex h-8 items-center gap-2 rounded-md px-2.5 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring/70";
          return (
            <li key={`${row.label}-${i}`}>
              {row.href ? (
                <a href={row.href} className={cn(cls, "hover:text-foreground")}>
                  {inner}
                </a>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
