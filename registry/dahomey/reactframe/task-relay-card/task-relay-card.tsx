"use client";

/**
 * Task Relay Card, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface RelayLeg {
  id: string;
  runner: string;
  /** "Bot" or "Person", or a short role. */
  role: string;
  /** Time spent on this leg, in minutes. */
  minutes: number;
  /** What they did. */
  done: string;
  /** What they're passing on. */
  handover: string;
  /** Things that travel with the task. */
  items?: string[];
}

export interface TaskRelayCardProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  /** In running order. */
  legs?: RelayLeg[];
  /** Which leg holds the task at the start, from 0. */
  defaultHolder?: number;
  onPass?: (from: RelayLeg, to: RelayLeg) => void;
  onTakeBack?: (to: RelayLeg) => void;
  onFinish?: () => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const TRACK_H = 104;
const LINE_Y = 44;
const NODE_R = 15;
const EDGE = 44;

const PALETTES = {
  dark: {
    card: "var(--background)",
    node: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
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
    node: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_LEGS: RelayLeg[] = [
  {
    id: "scout",
    runner: "Scout",
    role: "Bot",
    minutes: 12,
    done: "Read 214 refund tickets and grouped them into five reasons.",
    handover:
      "Damaged items are the biggest group. Start the new policy there.",
    items: ["Ticket summary", "Five reasons"],
  },
  {
    id: "aria",
    runner: "Aria",
    role: "Bot",
    minutes: 26,
    done: "Drafted the new refund policy and a short customer email.",
    handover: "Section 3 changes the time limit, so it needs a legal check.",
    items: ["Policy draft", "Customer email"],
  },
  {
    id: "mira",
    runner: "Mira",
    role: "Legal",
    minutes: 74,
    done: "Approved the policy and rewrote the section on time limits.",
    handover: "Good to publish. The new wording has to go live with the email.",
    items: ["Approved draft"],
  },
  {
    id: "you",
    runner: "You",
    role: "Support lead",
    minutes: 9,
    done: "Published the policy and scheduled the customer email.",
    handover: "Nothing left to pass on.",
    items: ["Live policy"],
  },
];

const clock = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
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
      <circle cx={r} cy={r} r={r} style={{ fill: color }} />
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

export function TaskRelayCard({
  theme: themeProp,
  title = "Update the refund policy",
  legs = DEFAULT_LEGS,
  defaultHolder = 1,
  onPass,
  onTakeBack,
  onFinish,
  className,
  style,
  ...rest
}: TaskRelayCardProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const last = legs.length - 1;
  const [holder, setHolder] = React.useState(defaultHolder);
  const [finished, setFinished] = React.useState(false);
  const [trackRef, width] = useWidth<HTMLDivElement>(620);

  const x = (i: number) =>
    Math.round(EDGE + (last > 0 ? i / last : 0) * (width - EDGE * 2));
  const progress = last > 0 ? holder / last : 0;
  const reached = finished ? legs.length : holder + 1;
  const spent = legs.slice(0, reached).reduce((sum, l) => sum + l.minutes, 0);
  const current = legs[holder];
  const next = legs[holder + 1];

  const pass = () => {
    if (next) {
      setHolder(holder + 1);
      onPass?.(current, next);
    } else {
      setFinished(true);
      onFinish?.();
    }
  };

  const takeBack = () => {
    if (finished) {
      setFinished(false);
      return;
    }
    if (holder > 0) {
      setHolder(holder - 1);
      onTakeBack?.(legs[holder - 1]);
    }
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
      <div className="p-5 pb-2 @xl:p-6 @xl:pb-2">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              aria-live="polite"
              className="m-0 mt-1 flex items-center gap-2 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              <Dot size={8} color={finished ? GREEN : ACCENT} />
              {finished ? "Finished" : `With ${current?.runner} now`}
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              {clock(spent)}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px]"
              style={{ color: c.sub }}
            >
              Time so far
            </p>
          </div>
        </div>

        {/* Everything on the track is SVG with explicit coordinates, so it can't fall out of line. */}
        <div ref={trackRef} className="mt-2 w-full" style={{ height: TRACK_H }}>
          <svg
            role="img"
            aria-label={`Relay: ${legs.map((l) => l.runner).join(", then ")}.`}
            width={width}
            height={TRACK_H}
            className="block"
          >
            <line
              x1={x(0)}
              x2={x(last)}
              y1={LINE_Y}
              y2={LINE_Y}
              stroke={c.track}
              strokeWidth="1.5"
            />
            <line
              x1={x(0)}
              x2={x(last)}
              y1={LINE_Y}
              y2={LINE_Y}
              pathLength={1}
              stroke={ACCENT}
              strokeWidth="1.5"
              strokeDasharray="1 1"
              strokeDashoffset={1 - progress}
              className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-500"
            />
            {legs.slice(0, last).map((l, i) => (
              <text
                key={l.id}
                x={Math.round((x(i) + x(i + 1)) / 2)}
                y={LINE_Y - 10}
                textAnchor="middle"
                fontSize="11"
                fill={i < holder ? c.sub : c.faint}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {clock(l.minutes)}
              </text>
            ))}
            {legs.map((l, i) => {
              const past = i < holder || finished;
              const now = i === holder && !finished;
              return (
                <g key={l.id}>
                  <circle
                    cx={x(i)}
                    cy={LINE_Y}
                    r={NODE_R}
                    fill={past ? ACCENT : c.node}
                    stroke={past ? ACCENT : c.border}
                    className="motion-safe:transition-[fill,stroke] motion-safe:duration-300"
                  />
                  <text
                    x={x(i)}
                    y={LINE_Y + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="590"
                    fill={past ? "var(--surface-1)" : now ? c.text : c.faint}
                  >
                    {l.runner.slice(0, 1)}
                  </text>
                  <text
                    x={x(i)}
                    y={LINE_Y + NODE_R + 18}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="510"
                    fill={now ? c.text : c.sub}
                  >
                    {l.runner}
                  </text>
                  <text
                    x={x(i)}
                    y={LINE_Y + NODE_R + 33}
                    textAnchor="middle"
                    fontSize="11"
                    fill={c.faint}
                  >
                    {l.role}
                  </text>
                </g>
              );
            })}
            {/* The baton: one ring that travels from runner to runner. */}
            <g
              className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translate(${x(holder)}px, ${LINE_Y}px)` }}
            >
              <circle
                r={NODE_R + 4}
                fill="none"
                stroke={finished ? GREEN : ACCENT}
                strokeWidth="1.5"
              />
            </g>
          </svg>
        </div>
      </div>

      {/* Every leg shares one cell, so passing the task never changes the card's height. */}
      <div
        className="grid border-t p-5 @xl:px-6"
        style={{ borderColor: c.border }}
      >
        {legs.map((l, i) => {
          const on = i === holder;
          const after = legs[i + 1];
          return (
            <article
              key={l.id}
              aria-hidden={!on}
              className={`grid min-w-0 gap-x-8 gap-y-3 [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-200 @xl:grid-cols-2 ${on ? "visible opacity-100" : "invisible opacity-0"}`}
            >
              <div className="min-w-0">
                <p
                  className="m-0 text-[12px] leading-[16px] tracking-[-0.005em]"
                  style={{ color: c.faint }}
                >
                  {l.runner} did
                </p>
                <p
                  className="m-0 mt-1 text-[13.5px] leading-[20px] tracking-[-0.011em]"
                  style={{ color: c.soft }}
                >
                  {l.done}
                </p>
              </div>
              <div className="min-w-0">
                <p
                  className="m-0 text-[12px] leading-[16px] tracking-[-0.005em]"
                  style={{ color: c.faint }}
                >
                  {after ? `Note for ${after.runner}` : "Last leg"}
                </p>
                <p
                  className="m-0 mt-1 text-[13.5px] leading-[20px] tracking-[-0.011em]"
                  style={{ color: c.soft }}
                >
                  {l.handover}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 @xl:col-span-2">
                {l.items?.map((item) => (
                  <span
                    key={item}
                    className="flex h-7 items-center rounded-full px-3 text-[12.5px] leading-[18px] tracking-[-0.008em]"
                    style={{ background: c.chip, color: c.sub }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      <footer
        className="flex items-center justify-end gap-2 border-t px-5 py-3.5 @xl:px-6"
        style={{ borderColor: c.border }}
      >
        <button
          type="button"
          data-back=""
          disabled={holder === 0 && !finished}
          onClick={takeBack}
          className={`h-9 flex-1 cursor-pointer rounded-full border-0 px-4 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] disabled:cursor-default @xl:flex-none ${RING}`}
          style={{
            background: c.chip,
            color: holder === 0 && !finished ? c.faint : c.soft,
          }}
        >
          {finished ? "Reopen" : "Take it back"}
        </button>
        <button
          type="button"
          data-pass=""
          disabled={finished}
          onClick={pass}
          className={`h-9 flex-1 cursor-pointer rounded-full border-0 px-4 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] disabled:cursor-default @xl:w-[148px] @xl:flex-none ${RING}`}
          style={{
            background: finished ? c.chip : c.btn,
            color: finished ? c.faint : c.btnText,
          }}
        >
          {finished
            ? "Finished"
            : next
              ? `Pass to ${next.runner}`
              : "Finish task"}
        </button>
      </footer>
    </section>
  );
}
