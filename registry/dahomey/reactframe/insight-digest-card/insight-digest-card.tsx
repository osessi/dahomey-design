"use client";

/**
 * Insight Digest Card, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type InsightKind = "win" | "risk" | "watch";

export interface InsightEvidence {
  label: string;
  value: string;
}

export interface DigestInsight {
  id: string;
  kind: InsightKind;
  title: string;
  /** A short figure, e.g. "+$12.4k". */
  impact: string;
  why: string;
  /** Recent values, drawn as a small area chart. */
  series: number[];
  seriesLabel: string;
  evidence: InsightEvidence[];
}

export interface InsightDigestCardProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  /** Who wrote it and from what. */
  byline?: string;
  /** The one sentence to remember. */
  headline?: string;
  insights?: DigestInsight[];
  onCreateTask?: (insight: DigestInsight) => void;
  onDismiss?: (insight: DigestInsight) => void;
}

type Outcome = "task" | "dismissed";

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";

const KINDS: Record<InsightKind, { label: string; color: string }> = {
  win: { label: "Win", color: "var(--brand-3)" },
  risk: { label: "Risk", color: "var(--destructive)" },
  watch: { label: "Watch", color: "var(--primary)" },
};

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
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
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    row: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_INSIGHTS: DigestInsight[] = [
  {
    id: "checkout",
    kind: "risk",
    title: "Checkout is failing on older phones",
    impact: "−$21k",
    why: "The new address field doesn't load on an older system, so those buyers can't finish paying.",
    seriesLabel: "Completed checkouts, older phones",
    series: [62, 60, 63, 61, 58, 44, 31, 28, 27, 29],
    evidence: [
      { label: "Drop since release", value: "−54%" },
      { label: "Orders lost this week", value: "312" },
      { label: "Error reports", value: "87" },
    ],
  },
  {
    id: "search",
    kind: "win",
    title: "Search is bringing in more trials",
    impact: "+$12.4k",
    why: "Three comparison pages now rank on page one, and those visitors start trials twice as often.",
    seriesLabel: "Trials from search",
    series: [31, 33, 32, 36, 38, 41, 44, 43, 47, 52],
    evidence: [
      { label: "Trials this week", value: "+18%" },
      { label: "Top page", value: "/compare" },
      { label: "Trial rate", value: "6.1%" },
    ],
  },
  {
    id: "annual",
    kind: "win",
    title: "Annual pricing is winning",
    impact: "+$7.9k",
    why: "Showing the yearly price first moved more new customers on to annual plans.",
    seriesLabel: "Share of annual plans",
    series: [22, 23, 22, 25, 27, 28, 30, 31, 33, 34],
    evidence: [
      { label: "Annual share", value: "34%" },
      { label: "Change", value: "+12 points" },
      { label: "Refunds", value: "No change" },
    ],
  },
  {
    id: "support",
    kind: "watch",
    title: "Support replies are slowing down",
    impact: "+41 min",
    why: "Tickets rose after Tuesday's release, and the first reply now takes longer in the evenings.",
    seriesLabel: "First reply time, minutes",
    series: [38, 36, 40, 37, 42, 55, 61, 68, 74, 79],
    evidence: [
      { label: "First reply", value: "1h 19m" },
      { label: "Open tickets", value: "146" },
      { label: "Busiest window", value: "18:00 to 21:00" },
    ],
  },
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

function Area({ series, color }: { series: number[]; color: string }) {
  const id = React.useId();
  const max = Math.max(...series);
  const min = Math.min(...series);
  const span = max - min || 1;
  const x = (i: number) => Math.round((i / (series.length - 1)) * 1000) / 10;
  const y = (v: number) => Math.round((90 - ((v - min) / span) * 80) * 10) / 10;
  const line = series.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="block h-14 w-full"
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.2" />
          <stop offset="1" stopColor={color} stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path d={`${line} L100 100 L0 100 Z`} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function InsightDigestCard({
  theme: themeProp,
  title = "This week's digest",
  byline = "Written by Scout from 6 sources, Monday 08:00",
  headline = "Search is working, but older phones are costing you more than it brings in.",
  insights = DEFAULT_INSIGHTS,
  onCreateTask,
  onDismiss,
  className,
  style,
  ...rest
}: InsightDigestCardProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [selected, setSelected] = React.useState(insights[0]?.id ?? "");
  const [outcomes, setOutcomes] = React.useState<Record<string, Outcome>>({});
  const open = insights.filter((i) => !outcomes[i.id]).length;

  const settle = (insight: DigestInsight, outcome: Outcome) => {
    setOutcomes((prev) => ({ ...prev, [insight.id]: outcome }));
    if (outcome === "task") onCreateTask?.(insight);
    else onDismiss?.(insight);
  };

  const undo = (id: string) => {
    setOutcomes((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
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
      <header className="p-5 @2xl:p-6">
        <div
          className="flex items-center justify-between gap-3 text-[12.5px] leading-[18px] tracking-[-0.008em] tabular-nums"
          style={{ color: c.sub }}
        >
          <span className="truncate">{title}</span>
          <span aria-live="polite" className="shrink-0">
            {open} of {insights.length} open
          </span>
        </div>
        <h3 className="m-0 mt-2 max-w-[640px] text-[20px] leading-[28px] font-[590] tracking-[-0.018em] text-balance">
          {headline}
        </h3>
        <p
          className="m-0 mt-1.5 text-[12.5px] leading-[18px] tracking-[-0.008em]"
          style={{ color: c.faint }}
        >
          {byline}
        </p>
      </header>

      <div
        className="grid border-t @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]"
        style={{ borderColor: c.border }}
      >
        <ul className="m-0 flex list-none flex-col gap-0.5 p-3">
          {insights.map((insight) => {
            const kind = KINDS[insight.kind];
            const outcome = outcomes[insight.id];
            return (
              <li key={insight.id}>
                <button
                  type="button"
                  data-finding={insight.id}
                  aria-current={selected === insight.id ? "true" : undefined}
                  onClick={() => setSelected(insight.id)}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-2.5 py-2 text-left motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                  style={{
                    background:
                      selected === insight.id ? c.row : "transparent",
                  }}
                >
                  <Dot size={8} color={outcome ? c.faint : kind.color} />
                  <span className="min-w-0 flex-1">
                    <span
                      className="block truncate text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]"
                      style={{ color: outcome ? c.sub : c.text }}
                    >
                      {insight.title}
                    </span>
                    <span
                      className="block truncate text-[12px] leading-[16px] tracking-[-0.005em]"
                      style={{ color: c.faint }}
                    >
                      {outcome === "task"
                        ? "Task created"
                        : outcome === "dismissed"
                          ? "Dismissed"
                          : kind.label}
                    </span>
                  </span>
                  <span
                    className="shrink-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] tabular-nums"
                    style={{ color: outcome ? c.faint : c.soft }}
                  >
                    {insight.impact}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Every finding shares one cell, so picking one never changes the card's height. */}
        <div
          className="grid border-t p-5 @2xl:border-t-0 @2xl:border-l"
          style={{ borderColor: c.border }}
        >
          {insights.map((insight) => {
            const on = selected === insight.id;
            const outcome = outcomes[insight.id];
            const color = KINDS[insight.kind].color;
            return (
              <article
                key={insight.id}
                aria-hidden={!on}
                inert={!on}
                className={`flex min-w-0 flex-col [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-200 ${on ? "visible opacity-100" : "invisible opacity-0"}`}
              >
                <p
                  className="m-0 min-h-[60px] text-[13.5px] leading-[20px] tracking-[-0.011em]"
                  style={{ color: c.soft }}
                >
                  {insight.why}
                </p>
                <p
                  className="m-0 mt-3 truncate text-[12px] leading-[16px] tracking-[-0.005em]"
                  style={{ color: c.faint }}
                >
                  {insight.seriesLabel}
                </p>
                <div className="mt-1.5">
                  <Area series={insight.series} color={color} />
                </div>
                <dl className="m-0 mt-2">
                  {insight.evidence.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 border-t py-1.5 text-[13px] leading-[20px] tracking-[-0.011em]"
                      style={{ borderColor: c.border }}
                    >
                      <dt className="truncate" style={{ color: c.sub }}>
                        {item.label}
                      </dt>
                      <dd className="m-0 shrink-0 font-[510] tabular-nums">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto grid pt-3">
                  <div
                    className={`flex gap-2 [grid-area:1/1] ${outcome ? "invisible" : ""}`}
                  >
                    <button
                      type="button"
                      data-dismiss=""
                      tabIndex={outcome ? -1 : 0}
                      onClick={() => settle(insight, "dismissed")}
                      className={`h-9 flex-1 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
                      style={{ background: c.chip, color: c.soft }}
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      data-task=""
                      tabIndex={outcome ? -1 : 0}
                      onClick={() => settle(insight, "task")}
                      className={`h-9 flex-1 cursor-pointer rounded-full border-0 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
                      style={{ background: c.btn, color: c.btnText }}
                    >
                      Turn into a task
                    </button>
                  </div>
                  <div
                    className={`flex items-center justify-between gap-3 [grid-area:1/1] ${outcome ? "" : "invisible"}`}
                  >
                    <p className="m-0 flex min-w-0 items-center gap-2 text-[13px] leading-[20px] font-[510] tracking-[-0.011em]">
                      <Dot
                        size={8}
                        color={outcome === "task" ? ACCENT : c.faint}
                      />
                      <span className="truncate">
                        {outcome === "task" ? "Task created" : "Dismissed"}
                      </span>
                    </p>
                    <button
                      type="button"
                      data-undo=""
                      tabIndex={outcome ? 0 : -1}
                      onClick={() => undo(insight.id)}
                      className={`h-9 shrink-0 cursor-pointer rounded-full border-0 px-4 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
                      style={{ background: c.chip, color: c.soft }}
                    >
                      Undo
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
