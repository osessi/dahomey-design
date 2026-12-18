"use client";

/**
 * Sub-task Hierarchy, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface SubTask {
  id: string;
  title: string;
  /** Who it's with. */
  owner?: string;
  /** Leaves only. */
  done?: boolean;
  /** Leaves only: something is stopping it. */
  blocked?: boolean;
  children?: SubTask[];
}

export interface SubTaskHierarchyProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  tasks?: SubTask[];
  /** Ids of the groups that start open. Leave out to open everything. */
  defaultOpen?: string[];
  onToggleTask?: (task: SubTask, done: boolean) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const ORANGE = "var(--primary)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const ROW = 40;
const VISIBLE_ROWS = 12;
const INDENT = 22;

const PALETTES = {
  dark: {
    card: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    guide: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    box: "color-mix(in srgb, var(--foreground) 20%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    guide: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    box: "color-mix(in srgb, var(--foreground) 22%, transparent)",
  },
};

const DEFAULT_TASKS: SubTask[] = [
  {
    id: "research",
    title: "Research",
    children: [
      {
        id: "r1",
        title: "Read 40 support tickets",
        owner: "Scout",
        done: true,
      },
      { id: "r2", title: "Compare rival pricing", owner: "Scout", done: true },
    ],
  },
  {
    id: "copy",
    title: "Write the page",
    children: [
      { id: "c1", title: "Draft the headline", owner: "Aria", done: true },
      { id: "c2", title: "Write the plan table", owner: "Aria" },
      { id: "c3", title: "Legal check", owner: "Mira", blocked: true },
    ],
  },
  {
    id: "build",
    title: "Build it",
    children: [
      {
        id: "b1",
        title: "Checkout",
        children: [
          { id: "b1a", title: "Add the new plans", owner: "Patch", done: true },
          { id: "b1b", title: "Test annual billing", owner: "Patch" },
        ],
      },
      { id: "b2", title: "Update the pricing page", owner: "Patch" },
    ],
  },
];

interface Row {
  task: SubTask;
  depth: number;
}

const leavesOf = (task: SubTask): SubTask[] =>
  task.children?.length ? task.children.flatMap(leavesOf) : [task];

const groupIds = (tasks: SubTask[]): string[] =>
  tasks.flatMap((t) =>
    t.children?.length ? [t.id, ...groupIds(t.children)] : [],
  );

function flatten(tasks: SubTask[], open: string[], depth = 0): Row[] {
  return tasks.flatMap((task) => [
    { task, depth },
    ...(task.children?.length && open.includes(task.id)
      ? flatten(task.children, open, depth + 1)
      : []),
  ]);
}

export function SubTaskHierarchy({
  theme: themeProp,
  title = "Launch the new pricing page",
  subtitle = "Split into smaller jobs by Lead.",
  tasks = DEFAULT_TASKS,
  defaultOpen,
  onToggleTask,
  className,
  style,
  ...rest
}: SubTaskHierarchyProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const allGroups = React.useMemo(() => groupIds(tasks), [tasks]);
  const [open, setOpen] = React.useState(defaultOpen ?? allGroups);
  const [flipped, setFlipped] = React.useState<Record<string, boolean>>({});

  const isDone = (t: SubTask) => flipped[t.id] ?? Boolean(t.done);
  const leaves = tasks.flatMap(leavesOf);
  const finished = leaves.filter(isDone).length;
  const blocked = leaves.filter((t) => t.blocked && !isDone(t)).length;
  const percent = leaves.length
    ? Math.round((finished / leaves.length) * 100)
    : 0;
  const rows = flatten(tasks, open);
  const allOpen = open.length === allGroups.length;

  const toggleOpen = (id: string) =>
    setOpen((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const toggleDone = (t: SubTask) => {
    const next = !isDone(t);
    setFlipped((prev) => ({ ...prev, [t.id]: next }));
    onToggleTask?.(t, next);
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
      <div className="p-5 pb-4 @xl:p-6 @xl:pb-4">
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
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              {percent}%
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px] tabular-nums"
              style={{ color: c.sub }}
            >
              {finished} of {leaves.length} done
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-all=""
            onClick={() => setOpen(allOpen ? [] : allGroups)}
            className={`flex h-7 cursor-pointer items-center justify-center rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
            style={{ width: 92, background: c.chip, color: c.text }}
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
          <span
            aria-live="polite"
            className="flex h-7 items-center gap-2 px-2 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] tabular-nums"
            style={{ color: c.sub }}
          >
            <svg
              aria-hidden="true"
              width="8"
              height="8"
              viewBox="0 0 8 8"
              className="block shrink-0"
            >
              <circle cx="4" cy="4" r="4" fill={blocked ? ORANGE : c.faint} />
            </svg>
            {blocked} blocked
          </span>
        </div>
      </div>

      {/* A fixed window, so opening and closing groups never changes the card's height. */}
      <div
        className="overflow-y-auto rounded-b-xl border-t"
        style={{ height: VISIBLE_ROWS * ROW, borderColor: c.border }}
      >
        <ul
          className="relative m-0 list-none p-0"
          style={{ height: rows.length * ROW }}
        >
          {rows.map(({ task, depth }, i) => {
            const group = Boolean(task.children?.length);
            const own = group ? leavesOf(task) : [];
            const ownDone = own.filter(isDone).length;
            const share = own.length ? ownDone / own.length : 0;
            const opened = open.includes(task.id);
            const done = !group && isDone(task);
            return (
              <li
                key={task.id}
                data-row={task.id}
                className="motion-safe:transition-transform motion-safe:duration-200"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: ROW,
                  transform: `translateY(${i * ROW}px)`,
                }}
              >
                {Array.from({ length: depth }, (_, d) => (
                  <span
                    key={d}
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      width: 1,
                      left: 29 + d * INDENT,
                      background: c.guide,
                    }}
                  />
                ))}
                <div
                  className="flex h-full items-center gap-2.5 pr-5 @xl:pr-6"
                  style={{ paddingLeft: 20 + depth * INDENT }}
                >
                  {group ? (
                    <button
                      type="button"
                      data-toggle={task.id}
                      aria-expanded={opened}
                      aria-label={`${opened ? "Collapse" : "Expand"} ${task.title}`}
                      onClick={() => toggleOpen(task.id)}
                      className={`flex shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 ${RING}`}
                      style={{ width: 18, height: 18, color: c.sub }}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        width="14"
                        height="14"
                        fill="none"
                        className="block motion-safe:transition-transform motion-safe:duration-150"
                        style={{ transform: opened ? "rotate(90deg)" : "none" }}
                      >
                        <path
                          d="m6 3.5 4.5 4.5L6 12.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  ) : (
                    <button
                      type="button"
                      role="checkbox"
                      data-check={task.id}
                      aria-checked={done}
                      aria-label={task.title}
                      onClick={() => toggleDone(task)}
                      className={`flex shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 ${RING}`}
                      style={{ width: 18, height: 18, borderRadius: 5 }}
                    >
                      <svg
                        aria-hidden="true"
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="block"
                      >
                        <rect
                          x="0.75"
                          y="0.75"
                          width="14.5"
                          height="14.5"
                          rx="4"
                          fill={done ? ACCENT : "transparent"}
                          stroke={done ? ACCENT : c.box}
                          strokeWidth="1.5"
                        />
                        {done && (
                          <path
                            d="m4.5 8.3 2.4 2.4 4.6-5.2"
                            stroke="var(--surface-1)"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </svg>
                    </button>
                  )}
                  <span
                    className="min-w-0 flex-1 truncate text-[13.5px] leading-[20px] tracking-[-0.011em]"
                    style={{
                      color: done ? c.faint : group ? c.text : c.soft,
                      fontWeight: group ? 510 : 400,
                    }}
                  >
                    {task.title}
                  </span>
                  {group ? (
                    <span className="flex shrink-0 items-center gap-2.5">
                      <svg
                        aria-hidden="true"
                        width="56"
                        height="4"
                        viewBox="0 0 56 4"
                        className="hidden shrink-0 @xl:block"
                      >
                        <rect width="56" height="4" rx="2" fill={c.track} />
                        <rect
                          width={Math.round(56 * share)}
                          height="4"
                          rx="2"
                          fill={share === 1 ? GREEN : ACCENT}
                        />
                      </svg>
                      <span
                        className="text-[12.5px] leading-[18px] tracking-[-0.008em] tabular-nums"
                        style={{ color: c.sub }}
                      >
                        {ownDone}/{own.length}
                      </span>
                    </span>
                  ) : (
                    <span
                      className="shrink-0 text-[12.5px] leading-[18px] tracking-[-0.008em]"
                      style={{
                        color: task.blocked && !done ? ORANGE : c.faint,
                      }}
                    >
                      {task.blocked && !done ? "Blocked" : task.owner}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
