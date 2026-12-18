"use client";

/**
 * Project Status Tile, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type ProjectHealth = "on-track" | "at-risk" | "off-track" | "done";

export interface ProjectMilestone {
  id: string;
  label: string;
  /** Short date, e.g. "14 Mar". */
  date: string;
  /** Where it sits along the project, from 0 to 100. */
  at: number;
  done?: boolean;
}

export interface ProjectStatusTileProps extends Omit<
  React.ComponentPropsWithoutRef<"article">,
  "title"
> {
  theme?: "dark" | "light";
  name?: string;
  team?: string;
  health?: ProjectHealth;
  tasksDone?: number;
  tasksTotal?: number;
  milestones?: ProjectMilestone[];
  /** Initials of the people on it. */
  people?: string[];
  /** Short date, e.g. "28 Mar". */
  due?: string;
  /** e.g. "2d ago". */
  updated?: string;
  onHealthChange?: (health: ProjectHealth) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const BAR_H = 22;

const HEALTH: Record<ProjectHealth, { label: string; color: string }> = {
  "on-track": { label: "On track", color: "var(--brand-2)" },
  "at-risk": { label: "At risk", color: "var(--primary)" },
  "off-track": { label: "Off track", color: "var(--destructive)" },
  done: { label: "Done", color: "var(--brand-3)" },
};
const ORDER: ProjectHealth[] = ["on-track", "at-risk", "off-track", "done"];

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    menu: "var(--surface-2)",
    tile: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    hover: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    shadow: "var(--foreground) 50%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    menu: "var(--surface-1)",
    tile: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    hover: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    shadow: "var(--foreground) 12%, transparent)",
  },
};

const DEFAULT_MILESTONES: ProjectMilestone[] = [
  { id: "spec", label: "Spec signed off", date: "2 Mar", at: 15, done: true },
  {
    id: "design",
    label: "Designs approved",
    date: "9 Mar",
    at: 38,
    done: true,
  },
  { id: "beta", label: "Beta to 50 customers", date: "20 Mar", at: 70 },
  { id: "launch", label: "Public launch", date: "28 Mar", at: 100 },
];

const DEFAULT_PEOPLE = ["ML", "JR", "PN", "AS"];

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

export function ProjectStatusTile({
  theme: themeProp,
  name = "Pricing page refresh",
  team = "Growth",
  health = "on-track",
  tasksDone = 12,
  tasksTotal = 18,
  milestones = DEFAULT_MILESTONES,
  people = DEFAULT_PEOPLE,
  due = "28 Mar",
  updated = "2d ago",
  onHealthChange,
  className,
  style,
  ...rest
}: ProjectStatusTileProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [state, setState] = React.useState(health);
  const [menu, setMenu] = React.useState(false);
  const [focus, setFocus] = React.useState<string | null>(null);
  const [barRef, width] = useWidth<HTMLDivElement>(280);
  const rootRef = React.useRef<HTMLElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuId = React.useId();

  const look = HEALTH[state];
  const share = tasksTotal ? tasksDone / tasksTotal : 0;
  const percent = state === "done" ? 100 : Math.round(share * 100);
  const nextUp = milestones.find((m) => !m.done);
  const shown = milestones.find((m) => m.id === focus) ?? nextUp;

  React.useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenu(false);
    };
    // On the document: Safari doesn't focus a button when it's clicked, so the key wouldn't reach the card.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const pick = (next: ProjectHealth) => {
    setState(next);
    setMenu(false);
    triggerRef.current?.focus();
    onHealthChange?.(next);
  };

  const x = (at: number) =>
    Math.round(6 + (Math.min(100, Math.max(0, at)) / 100) * (width - 12));
  const mid = BAR_H / 2;

  return (
    <article
      ref={rootRef}
      aria-label={name}
      className={`relative flex w-full flex-col rounded-xl border p-4 ${className ?? ""}`}
      style={{
        background: c.card,
        borderColor: c.border,
        color: c.text,
        fontFamily: FONT,
        ...style,
      }}
      {...rest}
    >
      <header className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex shrink-0 items-center justify-center rounded-lg text-[14px] leading-[20px] font-[590]"
          style={{
            width: 34,
            height: 34,
            background: c.tile,
            color: look.color,
          }}
        >
          {name.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 line-clamp-2 text-[15px] leading-[20px] font-[590] tracking-[-0.012em]">
            {name}
          </h3>
          <p
            className="m-0 truncate text-[12.5px] leading-[16px] tracking-[-0.008em]"
            style={{ color: c.faint }}
          >
            {team}
          </p>
        </div>
        <button
          ref={triggerRef}
          type="button"
          data-status=""
          aria-haspopup="menu"
          aria-expanded={menu}
          aria-controls={menuId}
          onClick={() => setMenu(!menu)}
          className={`flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 pr-2 pl-2.5 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] ${RING}`}
          style={{ background: c.chip, color: c.soft }}
        >
          <Dot size={7} color={look.color} />
          {look.label}
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            width="12"
            height="12"
            fill="none"
            className="block motion-safe:transition-transform motion-safe:duration-150"
            style={{ transform: menu ? "rotate(180deg)" : "none" }}
          >
            <path
              d="m4 6 4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </header>

      {/* The menu floats over the tile, so opening it never changes the tile's height. */}
      <div
        id={menuId}
        role="menu"
        aria-label="Project health"
        aria-hidden={!menu}
        inert={!menu}
        className="absolute z-10 rounded-xl border p-1 motion-safe:transition-[opacity,transform] motion-safe:duration-150"
        style={{
          top: 50,
          right: 16,
          width: 156,
          background: c.menu,
          borderColor: c.border,
          boxShadow: c.shadow,
          opacity: menu ? 1 : 0,
          visibility: menu ? "visible" : "hidden",
          transform: menu ? "none" : "translateY(-4px)",
        }}
      >
        {ORDER.map((h) => (
          <button
            key={h}
            type="button"
            role="menuitemradio"
            aria-checked={h === state}
            data-health={h}
            onClick={() => pick(h)}
            className={`flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 text-left text-[13px] leading-[20px] tracking-[-0.011em] ${RING}`}
            style={{
              color: c.text,
              background: h === state ? c.hover : "transparent",
            }}
          >
            <Dot size={7} color={HEALTH[h].color} />
            <span className="flex-1">{HEALTH[h].label}</span>
            {h === state && (
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                className="block"
              >
                <path
                  d="m3.5 8.5 3 3 6-7"
                  stroke={c.sub}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-3">
        <p
          aria-live="polite"
          className="m-0 text-[28px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums"
        >
          {percent}%
        </p>
        <p
          className="m-0 text-[12.5px] leading-[18px] tracking-[-0.008em] tabular-nums"
          style={{ color: c.sub }}
        >
          {state === "done" ? tasksTotal : tasksDone} of {tasksTotal} tasks
        </p>
      </div>

      <div ref={barRef} className="mt-2 w-full" style={{ height: BAR_H }}>
        <svg
          role="group"
          aria-label="Milestones"
          width={width}
          height={BAR_H}
          className="block overflow-visible"
          onPointerLeave={() => setFocus(null)}
        >
          <rect
            x={6}
            y={mid - 2}
            width={Math.max(0, width - 12)}
            height={4}
            rx={2}
            fill={c.track}
          />
          <rect
            x={6}
            y={mid - 2}
            width={Math.max(0, x(percent) - 6)}
            height={4}
            rx={2}
            fill={look.color}
            className="motion-safe:transition-[width,fill] motion-safe:duration-300"
          />
          {milestones.map((m) => {
            const done = m.done || state === "done";
            const next = m.id === nextUp?.id && state !== "done";
            return (
              <g
                key={m.id}
                data-milestone={m.id}
                tabIndex={0}
                role="button"
                aria-label={`${m.label}, ${m.date}${done ? ", done" : ""}`}
                onPointerEnter={() => setFocus(m.id)}
                onFocus={() => setFocus(m.id)}
                onBlur={() => setFocus(null)}
                onClick={() => setFocus(m.id)}
                className="cursor-pointer outline-none [&:focus-visible>circle:last-child]:[stroke:var(--brand-2)]"
              >
                <circle cx={x(m.at)} cy={mid} r={11} fill="transparent" />
                <circle
                  cx={x(m.at)}
                  cy={mid}
                  r={next ? 5.5 : 4.5}
                  fill={done ? look.color : c.card}
                  stroke={done ? c.card : next ? look.color : c.faint}
                  strokeWidth={done ? 2 : 1.5}
                  className="motion-safe:transition-[fill,stroke] motion-safe:duration-200"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <p
        className="m-0 mt-1.5 flex items-center justify-between gap-3 text-[12.5px] leading-[18px] tracking-[-0.008em]"
        style={{ height: 18 }}
      >
        <span className="min-w-0 truncate" style={{ color: c.soft }}>
          {state === "done"
            ? "Every milestone met"
            : focus
              ? shown?.label
              : `Next: ${shown?.label ?? "Nothing left"}`}
        </span>
        <span className="shrink-0 tabular-nums" style={{ color: c.faint }}>
          {state === "done" ? "" : shown?.date}
        </span>
      </p>

      <footer
        className="mt-4 flex items-center justify-between gap-3 border-t pt-3"
        style={{ borderColor: c.border }}
      >
        <span
          className="flex items-center"
          aria-label={`${people.length} people`}
        >
          {people.slice(0, 4).map((p, i) => (
            <svg
              key={p}
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              className="block"
              style={{ marginLeft: i ? -6 : 0 }}
            >
              <circle
                cx="12"
                cy="12"
                r="11.25"
                fill={c.tile}
                stroke={c.card}
                strokeWidth="1.5"
              />
              <text
                x="12"
                y="15.5"
                textAnchor="middle"
                fontSize="9"
                fontWeight="590"
                fill={c.soft}
              >
                {p}
              </text>
            </svg>
          ))}
          {people.length > 4 && (
            <span
              className="ml-1.5 text-[12px] leading-[16px] tabular-nums"
              style={{ color: c.faint }}
            >
              +{people.length - 4}
            </span>
          )}
        </span>
        <span
          className="text-[12.5px] leading-[18px] tracking-[-0.008em] tabular-nums"
          style={{ color: c.sub }}
        >
          Due {due}
          <span style={{ color: c.faint }}>, updated {updated}</span>
        </span>
      </footer>
    </article>
  );
}
