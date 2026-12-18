"use client";

/**
 * Batch Job Matrix, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type CellStatus = "done" | "running" | "failed" | "waiting";

export interface BatchCell {
  id: string;
  status: CellStatus;
  /** Why it failed. */
  error?: string;
}

export interface BatchRow {
  id: string;
  label: string;
  cells: BatchCell[];
}

export interface BatchJobMatrixProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  rows?: BatchRow[];
  /** Milliseconds between each retried job finishing. */
  retryMs?: number;
  onRetry?: (ids: string[]) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const CELL_H = 26;
const GAP = 3;

const STATUS: { id: CellStatus; label: string; color: string }[] = [
  { id: "done", label: "Done", color: "var(--brand-2)" },
  { id: "running", label: "Running", color: "var(--primary)" },
  { id: "failed", label: "Failed", color: "var(--destructive)" },
  { id: "waiting", label: "Waiting", color: "var(--muted-foreground)" },
];

const PALETTES = {
  dark: {
    card: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    wait: "color-mix(in srgb, var(--foreground) 8%, transparent)",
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
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    wait: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const ERRORS = ["Timed out", "File was empty", "Rate limited", "Bad encoding"];

/** A fixed sequence, so server and browser draw the same grid. */
function sampleRows(): BatchRow[] {
  let seed = 7;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  return [
    "Invoices",
    "Receipts",
    "Contracts",
    "Emails",
    "Tickets",
    "Reports",
  ].map((label, r) => ({
    id: label.toLowerCase(),
    label,
    cells: Array.from({ length: 24 }, (_, i) => {
      const roll = next();
      const reach = 24 - r * 2.5;
      const status: CellStatus =
        i > reach
          ? "waiting"
          : i > reach - 2
            ? "running"
            : roll < 0.07
              ? "failed"
              : "done";
      return {
        id: `${label.toLowerCase()}-${i + 1}`,
        status,
        error:
          status === "failed"
            ? ERRORS[Math.floor(next() * ERRORS.length)]
            : undefined,
      };
    }),
  }));
}

const DEFAULT_ROWS = sampleRows();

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

export function BatchJobMatrix({
  theme: themeProp,
  title = "Process March documents",
  subtitle = "One square per document.",
  rows = DEFAULT_ROWS,
  retryMs = 180,
  onRetry,
  className,
  style,
  ...rest
}: BatchJobMatrixProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [fixed, setFixed] = React.useState<string[]>([]);
  const [retrying, setRetrying] = React.useState(false);
  const [focus, setFocus] = React.useState<CellStatus | null>(null);
  const [hover, setHover] = React.useState<{
    row: string;
    cell: BatchCell;
  } | null>(null);
  const [wrapRef, width] = useWidth<HTMLDivElement>(780);
  const timer = React.useRef(0);

  const statusOf = (cell: BatchCell): CellStatus =>
    fixed.includes(cell.id) ? "done" : cell.status;
  const all = rows.flatMap((r) => r.cells);
  const count = (id: CellStatus) =>
    all.filter((x) => statusOf(x) === id).length;
  const failed = all.filter((x) => statusOf(x) === "failed");
  const done = count("done");

  const left = width < 520 ? 66 : 78;
  const columns = Math.max(...rows.map((r) => r.cells.length), 1);
  const cellW = Math.max(
    4,
    Math.floor((width - left - GAP * columns) / columns),
  );
  const height = rows.length * (CELL_H + GAP) - GAP;

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const retry = () => {
    if (retrying || !failed.length) return;
    const ids = failed.map((x) => x.id);
    onRetry?.(ids);
    setRetrying(true);
    let i = 0;
    const step = () => {
      const id = ids[i];
      setFixed((prev) => [...prev, id]);
      i += 1;
      if (i < ids.length) timer.current = window.setTimeout(step, retryMs);
      else setRetrying(false);
    };
    timer.current = window.setTimeout(step, retryMs);
  };

  const colorOf = (s: CellStatus) =>
    s === "waiting" ? c.wait : STATUS.find((x) => x.id === s)?.color;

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
      <div className="p-5 @2xl:p-6">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              {subtitle}
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p
              aria-live="polite"
              className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums"
            >
              {done}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px] tabular-nums"
              style={{ color: c.sub }}
            >
              Of {all.length} done
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Highlight"
          className="mt-3 flex flex-wrap gap-1.5"
        >
          {STATUS.map((s) => {
            const on = focus === s.id;
            return (
              <button
                key={s.id}
                type="button"
                data-status={s.id}
                aria-pressed={on}
                onClick={() => setFocus(on ? null : s.id)}
                className={`flex h-7 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-opacity motion-safe:duration-150 ${RING}`}
                style={{
                  background: c.chip,
                  color: c.text,
                  opacity: !focus || on ? 1 : 0.45,
                }}
              >
                <Dot size={8} color={s.color} />
                {s.label}
                <span className="tabular-nums" style={{ color: c.sub }}>
                  {count(s.id)}
                </span>
              </button>
            );
          })}
        </div>

        <p
          className="m-0 mt-3 truncate text-[12.5px] leading-[18px] tracking-[-0.008em]"
          style={{ height: 18, color: c.sub }}
        >
          {hover
            ? `${hover.row} ${hover.cell.id.split("-").pop()}: ${
                STATUS.find((x) => x.id === statusOf(hover.cell))?.label
              }${
                statusOf(hover.cell) === "failed" && hover.cell.error
                  ? `, ${hover.cell.error}`
                  : ""
              }`
            : "Pick a square for details."}
        </p>

        <div ref={wrapRef} className="mt-2 w-full" style={{ height }}>
          <svg
            role="img"
            aria-label={`${title}: ${done} of ${all.length} done, ${failed.length} failed.`}
            width={width}
            height={height}
            className="block"
            onPointerLeave={() => setHover(null)}
          >
            {rows.map((row, r) => {
              const y = r * (CELL_H + GAP);
              return (
                <g key={row.id}>
                  <text x={0} y={y + CELL_H / 2 + 4} fontSize="12" fill={c.sub}>
                    {row.label}
                  </text>
                  {row.cells.map((cell, i) => {
                    const s = statusOf(cell);
                    return (
                      <rect
                        key={cell.id}
                        data-cell={cell.id}
                        x={left + i * (cellW + GAP)}
                        y={y}
                        width={cellW}
                        height={CELL_H}
                        rx="3"
                        fill={colorOf(s)}
                        opacity={!focus || focus === s ? 1 : 0.16}
                        className="motion-safe:transition-[fill,opacity] motion-safe:duration-200"
                        onPointerEnter={() =>
                          setHover({ row: row.label, cell })
                        }
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <footer
        className="flex items-center justify-between gap-3 border-t px-5 py-3.5 @2xl:px-6"
        style={{ borderColor: c.border }}
      >
        <p
          aria-live="polite"
          className="m-0 min-w-0 truncate text-[13px] leading-[20px] tracking-[-0.011em]"
          style={{ color: c.sub }}
        >
          {retrying
            ? "Retrying failed documents"
            : failed.length
              ? `${failed.length} failed`
              : "Nothing has failed"}
        </p>
        <button
          type="button"
          data-retry=""
          disabled={!failed.length || retrying}
          onClick={retry}
          className={`h-9 shrink-0 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] disabled:cursor-default ${RING}`}
          style={{
            width: 124,
            background: failed.length && !retrying ? c.btn : c.chip,
            color: failed.length && !retrying ? c.btnText : c.faint,
          }}
        >
          Retry failed
        </button>
      </footer>
    </section>
  );
}
