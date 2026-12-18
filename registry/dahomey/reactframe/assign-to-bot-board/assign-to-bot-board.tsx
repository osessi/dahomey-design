"use client";

/**
 * Assign to Bot Board, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface BoardTask {
  id: string;
  title: string;
  /** What it needs, matched against a bot's skills. */
  skill: string;
  /** Work points. */
  size: number;
}

export interface BoardBot {
  id: string;
  name: string;
  skills: string[];
  /** Work points it can hold. */
  capacity: number;
}

export interface AssignToBotBoardProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  tasks?: BoardTask[];
  bots?: BoardBot[];
  onAssign?: (task: BoardTask, bot: BoardBot | null) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const ORANGE = "var(--primary)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const QUEUE = "queue";
const CARD = 54;
const SLOTS = 4;

const PALETTES = {
  dark: {
    card: "var(--background)",
    column: "var(--surface-1)",
    item: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    shadow: "var(--foreground) 55%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    column: "var(--background)",
    item: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    shadow: "var(--foreground) 16%, transparent)",
  },
};

const DEFAULT_TASKS: BoardTask[] = [
  { id: "t1", title: "Fix the login redirect", skill: "Code", size: 3 },
  { id: "t2", title: "Write the March newsletter", skill: "Writing", size: 2 },
  { id: "t3", title: "Summarise churn interviews", skill: "Research", size: 2 },
  { id: "t4", title: "Update API examples", skill: "Code", size: 1 },
];

const DEFAULT_BOTS: BoardBot[] = [
  { id: "patch", name: "Patch", skills: ["Code"], capacity: 4 },
  { id: "aria", name: "Aria", skills: ["Writing"], capacity: 3 },
  { id: "scout", name: "Scout", skills: ["Research", "Writing"], capacity: 3 },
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
      <circle cx={r} cy={r} r={r} style={{ fill: color }} />
    </svg>
  );
}

export function AssignToBotBoard({
  theme: themeProp,
  title = "Assign this week's work",
  tasks = DEFAULT_TASKS,
  bots = DEFAULT_BOTS,
  onAssign,
  className,
  style,
  ...rest
}: AssignToBotBoardProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [place, setPlace] = React.useState<Record<string, string>>({});
  const [picked, setPicked] = React.useState<string | null>(null);
  const [drag, setDrag] = React.useState<{
    id: string;
    dx: number;
    dy: number;
  } | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const start = React.useRef({ x: 0, y: 0 });
  const columns = React.useRef(new Map<string, HTMLDivElement>());

  const where = (t: BoardTask) => place[t.id] ?? QUEUE;
  const inColumn = (id: string) => tasks.filter((t) => where(t) === id);
  const load = (bot: BoardBot) =>
    inColumn(bot.id).reduce((sum, t) => sum + t.size, 0);
  const waiting = inColumn(QUEUE).length;
  const active = tasks.find((t) => t.id === (drag?.id ?? picked));

  const verdict = (bot: BoardBot, task: BoardTask) => {
    if (where(task) === bot.id) return "Assigned";
    if (load(bot) + task.size > bot.capacity) return "Full";
    return bot.skills.includes(task.skill) ? "Good fit" : "Wrong skills";
  };
  const allowed = (bot: BoardBot, task: BoardTask) =>
    verdict(bot, task) === "Good fit";

  const assign = (task: BoardTask, target: string) => {
    const bot = bots.find((b) => b.id === target);
    if (bot && !allowed(bot, task)) return;
    setPlace((prev) => ({ ...prev, [task.id]: target }));
    setPicked(null);
    onAssign?.(task, bot ?? null);
  };

  const columnAt = (x: number, y: number) => {
    for (const [id, el] of columns.current) {
      const box = el.getBoundingClientRect();
      if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) {
        return id;
      }
    }
    return null;
  };

  const autoAssign = () => {
    const next = { ...place };
    const used = new Map(bots.map((b) => [b.id, load(b)]));
    for (const task of inColumn(QUEUE)) {
      const bot = bots.find(
        (b) =>
          b.skills.includes(task.skill) &&
          (used.get(b.id) ?? 0) + task.size <= b.capacity,
      );
      if (!bot) continue;
      next[task.id] = bot.id;
      used.set(bot.id, (used.get(bot.id) ?? 0) + task.size);
      onAssign?.(task, bot);
    }
    setPlace(next);
    setPicked(null);
  };

  const card = (task: BoardTask) => {
    const held = drag?.id === task.id;
    const on = picked === task.id;
    return (
      <button
        key={task.id}
        type="button"
        data-task={task.id}
        aria-pressed={on}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          if (e.pointerType !== "mouse") return;
          const dx = e.clientX - start.current.x;
          const dy = e.clientY - start.current.y;
          if (!drag && Math.hypot(dx, dy) < 6) return;
          setDrag({ id: task.id, dx, dy });
          setOver(columnAt(e.clientX, e.clientY));
        }}
        onPointerUp={(e) => {
          if (drag) {
            const target = columnAt(e.clientX, e.clientY);
            if (target && target !== where(task)) assign(task, target);
            setDrag(null);
            setOver(null);
          } else {
            setPicked(on ? null : task.id);
          }
        }}
        onPointerCancel={() => {
          setDrag(null);
          setOver(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setPicked(on ? null : task.id);
          }
        }}
        className={`block w-full cursor-grab rounded-lg border p-2.5 text-left select-none active:cursor-grabbing ${RING}`}
        style={{
          height: CARD - 6,
          position: "relative",
          zIndex: held ? 5 : 1,
          background: c.item,
          borderColor: on || held ? ACCENT : c.border,
          boxShadow: held ? c.shadow : "none",
          transform: held
            ? `translate(${drag.dx}px, ${drag.dy}px) rotate(1.5deg)`
            : "none",
        }}
      >
        <span
          className="block truncate text-[12.5px] leading-[16px] font-[510] tracking-[-0.008em]"
          style={{ color: c.text }}
        >
          {task.title}
        </span>
        <span
          className="mt-0.5 block truncate text-[11.5px] leading-[14px] tracking-[-0.005em] tabular-nums"
          style={{ color: c.faint }}
        >
          {task.skill}, {task.size} {task.size === 1 ? "pt" : "pts"}
        </span>
      </button>
    );
  };

  const column = (id: string, head: React.ReactNode, hint?: string) => {
    const bot = bots.find((b) => b.id === id);
    const can = Boolean(active && bot && allowed(bot, active));
    return (
      <div
        key={id}
        data-column={id}
        ref={(el) => {
          if (el) columns.current.set(id, el);
          else columns.current.delete(id);
        }}
        onClick={() => {
          if (picked && active && where(active) !== id) assign(active, id);
        }}
        className="min-w-0 rounded-xl border p-2 motion-safe:transition-colors motion-safe:duration-150"
        style={{
          background: c.column,
          borderColor: over === id && can ? ACCENT : c.border,
          cursor: picked && can ? "pointer" : undefined,
        }}
      >
        <div style={{ height: 46 }}>{head}</div>
        <div className="flex flex-col gap-1.5" style={{ height: SLOTS * CARD }}>
          {inColumn(id).map(card)}
        </div>
        <p
          className="m-0 flex items-center gap-1.5 text-[12px] leading-[16px] tracking-[-0.005em]"
          style={{
            height: 18,
            color: hint === "Good fit" ? GREEN : hint ? ORANGE : c.faint,
          }}
        >
          {hint && (
            <Dot size={6} color={hint === "Good fit" ? GREEN : ORANGE} />
          )}
          {hint}
        </p>
      </div>
    );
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
      <div className="p-5 pb-3 @2xl:p-6 @2xl:pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              aria-live="polite"
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              {picked
                ? "Now pick a bot."
                : "Drag a task to a bot, or tap one and then a bot."}
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              {waiting}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px]"
              style={{ color: c.sub }}
            >
              Unassigned
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 px-3 @2xl:grid-cols-4 @2xl:px-4">
        {column(
          QUEUE,
          <p className="m-0 p-1 text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]">
            To assign
          </p>,
        )}
        {bots.map((bot) => {
          const used = load(bot);
          return column(
            bot.id,
            <div className="p-1">
              <p className="m-0 flex items-baseline justify-between gap-2 text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]">
                <span className="truncate">{bot.name}</span>
                <span
                  className="shrink-0 text-[12px] leading-[16px] font-normal tabular-nums"
                  style={{ color: c.faint }}
                >
                  {used}/{bot.capacity}
                </span>
              </p>
              <svg
                aria-hidden="true"
                width="100%"
                height="4"
                className="mt-1.5 block"
              >
                <rect width="100%" height="4" rx="2" fill={c.track} />
                <rect
                  width={`${Math.min(100, (used / bot.capacity) * 100)}%`}
                  height="4"
                  rx="2"
                  fill={used >= bot.capacity ? ORANGE : ACCENT}
                />
              </svg>
            </div>,
            active ? verdict(bot, active) : undefined,
          );
        })}
      </div>

      <footer className="flex items-center justify-end gap-2 px-5 py-3.5 @2xl:px-6">
        <button
          type="button"
          data-reset=""
          disabled={!Object.keys(place).length}
          onClick={() => {
            setPlace({});
            setPicked(null);
          }}
          className={`h-9 cursor-pointer rounded-full border-0 px-4 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] disabled:cursor-default ${RING}`}
          style={{
            background: c.chip,
            color: Object.keys(place).length ? c.soft : c.faint,
          }}
        >
          Start over
        </button>
        <button
          type="button"
          data-auto=""
          disabled={!waiting}
          onClick={autoAssign}
          className={`h-9 cursor-pointer rounded-full border-0 px-4 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] disabled:cursor-default ${RING}`}
          style={{
            background: waiting ? c.btn : c.chip,
            color: waiting ? c.btnText : c.faint,
          }}
        >
          Assign the rest
        </button>
      </footer>
    </section>
  );
}
