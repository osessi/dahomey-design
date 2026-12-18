"use client";

/**
 * Pending Jobs Stack, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface RunningJob {
  id: string;
  title: string;
  bot: string;
  /** From 0 to 100. */
  progress: number;
  /** Minutes left. */
  left: number;
}

export interface PendingJob {
  id: string;
  title: string;
  bot: string;
  /** Expected length, in minutes. */
  minutes: number;
}

export interface PendingJobsStackProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  running?: RunningJob[];
  jobs?: PendingJob[];
  onReorder?: (ids: string[]) => void;
  onCancel?: (job: PendingJob) => void;
  onPauseChange?: (paused: boolean) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const ROW = 52;

const PALETTES = {
  dark: {
    card: "var(--background)",
    lifted: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    shadow: "var(--foreground) 50%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    lifted: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    shadow: "var(--foreground) 14%, transparent)",
  },
};

const DEFAULT_RUNNING: RunningJob[] = [
  {
    id: "sync",
    title: "Sync orders to the warehouse",
    bot: "Relay",
    progress: 72,
    left: 3,
  },
  {
    id: "notes",
    title: "Draft the March release notes",
    bot: "Aria",
    progress: 38,
    left: 9,
  },
];

const DEFAULT_JOBS: PendingJob[] = [
  { id: "index", title: "Re-index help articles", bot: "Scout", minutes: 6 },
  {
    id: "tests",
    title: "Run the nightly test suite",
    bot: "Patch",
    minutes: 14,
  },
  { id: "invoices", title: "Match March invoices", bot: "Tally", minutes: 4 },
  {
    id: "tickets",
    title: "Summarise support tickets",
    bot: "Sift",
    minutes: 5,
  },
  { id: "pricing", title: "Refresh the pricing page", bot: "Aria", minutes: 3 },
];

/** Gives each job to whichever worker frees up first, so the times are real, not an average. */
function schedule(running: RunningJob[], jobs: PendingJob[]) {
  const free = running.length ? running.map((r) => r.left) : [0];
  const starts = new Map<string, number>();
  for (const job of jobs) {
    const worker = free.indexOf(Math.min(...free));
    starts.set(job.id, free[worker]);
    free[worker] += job.minutes;
  }
  return { starts, clear: Math.max(...free) };
}

const move = (list: string[], from: number, to: number) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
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

function Grip({ color }: { color: string }) {
  return (
    <svg
      aria-hidden="true"
      width="10"
      height="14"
      viewBox="0 0 10 14"
      className="block"
    >
      {[2, 7, 12].flatMap((y) =>
        [2, 8].map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.25" fill={color} />
        )),
      )}
    </svg>
  );
}

export function PendingJobsStack({
  theme: themeProp,
  title = "Job queue",
  running = DEFAULT_RUNNING,
  jobs = DEFAULT_JOBS,
  onReorder,
  onCancel,
  onPauseChange,
  className,
  style,
  ...rest
}: PendingJobsStackProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [order, setOrder] = React.useState(() => jobs.map((j) => j.id));
  const [paused, setPaused] = React.useState(false);
  const [cancelled, setCancelled] = React.useState<{
    id: string;
    at: number;
  } | null>(null);
  const [drag, setDrag] = React.useState<{
    id: string;
    from: number;
    dy: number;
  } | null>(null);

  const byId = new Map(jobs.map((j) => [j.id, j]));
  const to = drag
    ? Math.max(
        0,
        Math.min(order.length - 1, drag.from + Math.round(drag.dy / ROW)),
      )
    : 0;
  const shownOrder = drag ? move(order, drag.from, to) : order;
  const queue = shownOrder.flatMap((id) => {
    const job = byId.get(id);
    return job ? [job] : [];
  });
  const { starts, clear } = schedule(running, queue);

  const commit = (next: string[]) => {
    setOrder(next);
    onReorder?.(next);
  };

  const nudge = (id: string, step: number) => {
    const from = order.indexOf(id);
    const target = from + step;
    if (target < 0 || target >= order.length) return;
    commit(move(order, from, target));
  };

  const cancel = (job: PendingJob) => {
    setCancelled({ id: job.id, at: order.indexOf(job.id) });
    setOrder(order.filter((id) => id !== job.id));
    onCancel?.(job);
  };

  const undo = () => {
    if (!cancelled) return;
    const next = [...order];
    next.splice(cancelled.at, 0, cancelled.id);
    setOrder(next);
    setCancelled(null);
  };

  const togglePause = () => {
    setPaused(!paused);
    onPauseChange?.(!paused);
  };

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
      <div className="p-5 pb-4 @2xl:p-6 @2xl:pb-4">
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
              {running.length} running, {order.length} waiting
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              {paused ? "Paused" : `${clear} min`}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px]"
              style={{ color: c.sub }}
            >
              {paused ? "No new jobs start" : "Until the queue is clear"}
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 @2xl:grid-cols-2">
          {running.map((job) => (
            <div key={job.id} className="min-w-0">
              <p className="m-0 flex items-center justify-between gap-3 text-[13px] leading-[20px] tracking-[-0.011em]">
                <span className="flex min-w-0 items-center gap-2 font-[510]">
                  <Dot size={8} color={GREEN} />
                  <span className="truncate">{job.title}</span>
                </span>
                <span
                  className="shrink-0 tabular-nums"
                  style={{ color: c.sub }}
                >
                  {job.left}m left
                </span>
              </p>
              <div
                aria-hidden="true"
                className="mt-1.5 overflow-hidden rounded-full"
                style={{ height: 4, background: c.track }}
              >
                <div
                  className="h-full rounded-full"
                  style={{ width: `${job.progress}%`, background: ACCENT }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rows sit at fixed positions, so reordering and cancelling never change the height. */}
      <ul
        aria-label="Waiting jobs"
        className="relative m-0 list-none border-t p-0"
        style={{ borderColor: c.border, height: jobs.length * ROW }}
      >
        {jobs.map((job) => {
          const at = shownOrder.indexOf(job.id);
          const gone = at < 0;
          const held = drag?.id === job.id;
          const y = held ? drag.from * ROW + drag.dy : Math.max(at, 0) * ROW;
          const start = starts.get(job.id) ?? 0;
          return (
            <li
              key={job.id}
              data-job={job.id}
              aria-hidden={gone}
              inert={gone}
              className={`flex items-center gap-3 border-b px-3 @2xl:px-4 ${held ? "" : "motion-safe:transition-[transform,opacity] motion-safe:duration-200"}`}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: ROW,
                zIndex: held ? 2 : 1,
                borderColor: c.border,
                background: held ? c.lifted : c.card,
                boxShadow: held ? c.shadow : "none",
                opacity: gone ? 0 : 1,
                visibility: gone ? "hidden" : "visible",
                transform: `translateY(${y}px)`,
              }}
            >
              <button
                type="button"
                data-handle={job.id}
                aria-label={`Move ${job.title}. Use the arrow keys.`}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDrag({
                    id: job.id,
                    from: order.indexOf(job.id),
                    dy: 0,
                  });
                  e.currentTarget.dataset.y = String(e.clientY);
                }}
                onPointerMove={(e) => {
                  if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                  const dy = e.clientY - Number(e.currentTarget.dataset.y);
                  setDrag((d) => (d ? { ...d, dy } : d));
                }}
                onPointerUp={() => {
                  if (drag && drag.from !== to) commit(shownOrder);
                  setDrag(null);
                }}
                onPointerCancel={() => setDrag(null)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                    nudge(job.id, e.key === "ArrowUp" ? -1 : 1);
                  }
                }}
                className={`flex shrink-0 cursor-grab touch-none items-center justify-center rounded border-0 bg-transparent active:cursor-grabbing ${RING}`}
                style={{ width: 24, height: 32 }}
              >
                <Grip color={c.faint} />
              </button>
              <span
                className="w-4 shrink-0 text-right text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                style={{ color: c.faint }}
              >
                {at + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]">
                  {job.title}
                </span>
                <span
                  className="block truncate text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                  style={{ color: c.faint }}
                >
                  {job.bot}, {job.minutes} min
                </span>
              </span>
              <span
                className="shrink-0 text-[13px] leading-[20px] tracking-[-0.011em] tabular-nums"
                style={{ color: paused ? c.faint : c.sub }}
              >
                {paused ? "On hold" : `In ${start}m`}
              </span>
              <button
                type="button"
                data-cancel={job.id}
                aria-label={`Cancel ${job.title}`}
                onClick={() => cancel(job)}
                className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full border-0 ${RING}`}
                style={{
                  width: 28,
                  height: 28,
                  background: c.chip,
                  color: c.sub,
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  width="14"
                  height="14"
                  fill="none"
                  className="block"
                >
                  <path
                    d="m4.5 4.5 7 7m0-7-7 7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </li>
          );
        })}
      </ul>

      <footer className="flex h-[52px] items-center justify-between gap-3 px-5 @2xl:px-6">
        <p
          aria-live="polite"
          className="m-0 min-w-0 truncate text-[13px] leading-[20px] tracking-[-0.011em]"
          style={{ color: c.sub }}
        >
          {cancelled
            ? `Cancelled ${byId.get(cancelled.id)?.title}`
            : "Drag to reorder."}
        </p>
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            data-undo=""
            tabIndex={cancelled ? 0 : -1}
            onClick={undo}
            className={`h-8 cursor-pointer rounded-full border-0 px-3.5 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING} ${cancelled ? "" : "invisible"}`}
            style={{ background: c.chip, color: c.soft }}
          >
            Undo
          </button>
          <button
            type="button"
            data-pause=""
            aria-pressed={paused}
            onClick={togglePause}
            className={`h-8 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
            style={{ width: 104, background: c.chip, color: c.soft }}
          >
            {paused ? "Resume queue" : "Pause queue"}
          </button>
        </div>
      </footer>
    </section>
  );
}
