/*
 * Shared React pieces of the Dahomey charts: the accessible figure (text summary and a
 * visually hidden data table), the measured size, the entrance (once in view, never under
 * reduced motion), the keyboard-and-pointer plot surface, the tooltip and the legend.
 */
"use client";

import { animate } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ hooks */

/** The content width of an element, kept up to date. 0 until measured (on the server too). */
export function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = React.useRef<T | null>(null);
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    setWidth(Math.round(node.getBoundingClientRect().width));
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry?.contentRect.width ?? 0);
      setWidth((prev) => (prev === next ? prev : next));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export type Entrance = {
  /** Draw the marks in their final state now. False until the chart enters the viewport. */
  shown: boolean;
  /** Animate the entrance (false under reduced motion). */
  animate: boolean;
};

const REDUCE = "(prefers-reduced-motion: reduce)";
const canMatch = () => typeof window !== "undefined" && typeof window.matchMedia === "function";

function subscribeReduced(onChange: () => void) {
  if (!canMatch()) return () => {};
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** The reduced-motion preference, live. False on the server and while the page hydrates, so both draw the same. */
export function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribeReduced,
    () => canMatch() && window.matchMedia(REDUCE).matches,
    () => false,
  );
}

/**
 * Plays the entrance once, when a quarter of the chart is in view. Under reduced motion the
 * chart is drawn at once. Without IntersectionObserver (tests, old browsers) it shows at once.
 */
export function useEntrance(ref: React.RefObject<Element | null>): Entrance {
  const reduced = usePrefersReducedMotion();
  const [seen, setSeen] = React.useState(false);
  const [noObserver, setNoObserver] = React.useState(false);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || seen) return;
    if (typeof IntersectionObserver === "undefined") {
      setNoObserver(true); // eslint-disable-line react-hooks/set-state-in-effect -- no observer: show everything, after hydration
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, seen]);
  return { shown: reduced || seen || noObserver, animate: !reduced && !noObserver };
}

/** Standard easing and duration of the chart entrances, in seconds. */
export const ENTER = { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const };

/**
 * Entrance progress from 0 to 1: eased once the chart is in view, 1 at once under reduced
 * motion. Charts draw `value × progress`, so every mark grows from its baseline.
 */
export function useProgress(entrance: Entrance, duration = ENTER.duration): number {
  const [t, setT] = React.useState(0);
  React.useEffect(() => {
    if (!entrance.shown || !entrance.animate) return;
    const controls = animate(0, 1, { duration, ease: ENTER.ease, onUpdate: setT });
    return () => controls.stop();
  }, [entrance.shown, entrance.animate, duration]);
  if (!entrance.shown) return 0;
  return entrance.animate ? t : 1;
}

/* ----------------------------------------------------------------- figure */

export type ChartTable = { head: string[]; rows: string[][] };

export type ChartFrameProps = {
  /** Accessible name of the chart (« Revenus par mois »). */
  label: string;
  /** Text summary read before the data table. */
  summary: string;
  /** The data, as a table read by screen readers (hidden on screen). */
  table?: ChartTable;
  className?: string;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "children">;

/** A `<figure>` named by `label`, with the summary and the data table for screen readers. */
export function ChartFrame({ label, summary, table, className, children, ...props }: ChartFrameProps) {
  const id = React.useId();
  return (
    <figure aria-labelledby={`${id}-l`} data-slot="chart" className={cn("relative m-0 min-w-0", className)} {...props}>
      <span id={`${id}-l`} className="sr-only">
        {label}
      </span>
      {children}
      <figcaption className="sr-only">{summary}</figcaption>
      {table && table.rows.length > 0 && (
        <table className="sr-only">
          <caption>{label}</caption>
          <thead>
            <tr>
              {table.head.map((h, i) => (
                <th key={i} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={i}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </figure>
  );
}

/* ----------------------------------------------------------- plot surface */

export type PlotSurfaceProps = {
  /** Accessible name of the interactive area. */
  label: string;
  /** Number of points the keyboard walks through. */
  count: number;
  active: number | null;
  onActiveChange: (index: number | null) => void;
  /** Text announced for the active point (« Mars : Revenus 12 400 € »). */
  announce?: string;
  /** Arrow keys that move: horizontal (default), vertical or both. */
  keys?: "horizontal" | "vertical" | "both";
  /** Columns of a grid walked with the four arrows (heatmap): up and down move by `columns`. */
  columns?: number;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "children">;

/**
 * The interactive area of a chart: focusable, arrows walk the points (Home and End jump, Escape
 * leaves), the pointer is handled by the chart, and the active point is announced politely.
 */
export const PlotSurface = React.forwardRef<HTMLDivElement, PlotSurfaceProps>(function PlotSurface(
  { label, count, active, onActiveChange, announce, keys = "horizontal", columns, className, style, children, onKeyDown, onBlur, onPointerLeave, ...props },
  ref,
) {
  const [keyboard, setKeyboard] = React.useState(false);
  const handleKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || count <= 0) return;
    const current = active ?? -1;
    const fwd = keys === "vertical" ? ["ArrowDown"] : keys === "both" && !columns ? ["ArrowRight", "ArrowDown"] : ["ArrowRight"];
    const back = keys === "vertical" ? ["ArrowUp"] : keys === "both" && !columns ? ["ArrowLeft", "ArrowUp"] : ["ArrowLeft"];
    let next: number | null | undefined;
    if (fwd.includes(event.key)) next = Math.min(count - 1, current + 1);
    else if (back.includes(event.key)) next = current < 0 ? count - 1 : Math.max(0, current - 1);
    else if (columns && event.key === "ArrowDown") next = Math.min(count - 1, Math.max(0, current) + 1);
    else if (columns && event.key === "ArrowUp") next = Math.max(0, current - 1);
    else if (columns && event.key === "ArrowRight") next = Math.min(count - 1, Math.max(0, current) + columns);
    else if (columns && event.key === "ArrowLeft") next = current < 0 ? count - 1 : Math.max(0, current - columns);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else if (event.key === "Escape") next = null;
    if (next === undefined) return;
    event.preventDefault();
    setKeyboard(true);
    onActiveChange(next);
  };
  return (
    <div
      ref={ref}
      role="group"
      aria-roledescription="graphique"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKey}
      onBlur={(e) => {
        onBlur?.(e);
        setKeyboard(false);
        onActiveChange(null);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        if (e.pointerType !== "touch") onActiveChange(null);
      }}
      onPointerDownCapture={() => setKeyboard(false)}
      className={cn("relative touch-pan-y rounded-md outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--chart-surface,var(--background))]", className)}
      style={style}
      {...props}
    >
      {children}
      <span aria-live="polite" className="sr-only">
        {active !== null && keyboard ? announce : ""}
      </span>
    </div>
  );
});

/* ---------------------------------------------------------------- tooltip */

export type TooltipRow = { label: string; value: string; color?: string; dashed?: boolean; muted?: boolean };

export type ChartTooltipProps = {
  /** Anchor in px from the left of the plot. */
  x: number;
  /** Anchor in px from the top of the plot. */
  y: number;
  /** Plot width, to flip the tooltip before the right edge. */
  width: number;
  title?: string;
  rows: TooltipRow[];
  className?: string;
};

/**
 * The chart tooltip: an inverted card (like the Dahomey tooltip), set beside the crosshair and
 * flipped to the other side past the middle of the plot. Purely visual: the surface announces.
 */
export function ChartTooltip({ x, y, width, title, rows, className }: ChartTooltipProps) {
  const right = x > width * 0.55;
  return (
    <div
      aria-hidden="true"
      data-slot="chart-tooltip"
      className={cn(
        "pointer-events-none absolute z-10 grid min-w-36 gap-1 rounded-lg bg-foreground px-3 py-2 text-[12px] leading-tight text-background",
        "shadow-[0_8px_24px_-12px_rgb(0_0_0/0.45)]",
        className,
      )}
      style={{ left: x, top: y, transform: `translateX(${right ? "calc(-100% - 14px)" : "14px"})` }}
    >
      {title && <p className="mb-0.5 font-medium whitespace-nowrap">{title}</p>}
      {rows.map((row, i) => (
        <p key={i} className={cn("flex items-center gap-2 whitespace-nowrap", row.muted && "opacity-60")}>
          {row.color && <Swatch color={onInverted(row.color)} dashed={row.dashed} />}
          <span className="flex-1 opacity-70">{row.label}</span>
          <span className="pl-3 font-mono text-[11.5px] tabular-nums">{row.value}</span>
        </p>
      ))}
    </div>
  );
}

/** A colour made from the foreground reads on the inverted tooltip once it is made from the background. */
function onInverted(color: string): string {
  return color.replaceAll("var(--foreground)", "var(--background)");
}

/** A series swatch: a rounded square, or a short dashed bar for a dashed series. */
export function Swatch({ color, dashed, className }: { color: string; dashed?: boolean; className?: string }) {
  if (dashed)
    return (
      <svg aria-hidden="true" viewBox="0 0 10 10" className={cn("size-2.5 shrink-0", className)}>
        <path d="M0 5h3M7 5h3" stroke={color} strokeWidth={2} strokeLinecap="round" />
      </svg>
    );
  return <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-[2.5px]", className)} style={{ background: color }} />;
}

/* ----------------------------------------------------------------- legend */

export type LegendItem = { label: string; color: string; dashed?: boolean; value?: string };

/** A quiet row of swatches and names. Pass `onHover` to highlight a series from the legend. */
export function ChartLegend({
  items,
  active,
  onHover,
  className,
}: {
  items: LegendItem[];
  active?: number | null;
  onHover?: (index: number | null) => void;
  className?: string;
}) {
  return (
    <ul aria-hidden="true" className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-muted-foreground", className)}>
      {items.map((item, i) => (
        <li
          key={item.label}
          onPointerEnter={onHover ? () => onHover(i) : undefined}
          onPointerLeave={onHover ? () => onHover(null) : undefined}
          className={cn("flex items-center gap-1.5 transition-opacity duration-200 motion-reduce:transition-none", active != null && active !== i && "opacity-45")}
        >
          <Swatch color={item.color} dashed={item.dashed} />
          {item.label}
          {item.value && <span className="font-mono text-[11.5px] text-foreground tabular-nums">{item.value}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Mono tick label style shared by the axes. */
export const TICK = { fontSize: 11, fill: "var(--muted-foreground)", fontFamily: "var(--font-mono, ui-monospace, monospace)" } as const;
