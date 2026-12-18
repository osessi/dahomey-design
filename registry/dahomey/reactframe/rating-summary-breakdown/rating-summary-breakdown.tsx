"use client";

/**
 * Rating Summary Breakdown, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Period = "all" | "recent";
export interface RatingPeriodData {
  /** Number of ratings for 5, 4, 3, 2 and 1 stars, in that order. */
  counts: [number, number, number, number, number];
  recommend: number;
  verified: number;
  attributes: { label: string; score: number }[];
  /** Monthly average rating, oldest first. */
  trend: number[];
}
export interface RatingSnippet {
  id: string;
  rating: number;
  author: string;
  text: string;
  topics: string[];
  recent: boolean;
}
export interface RatingSummaryBreakdownProps {
  product?: string;
  data?: Record<Period, RatingPeriodData>;
  /** Where the product sits on a two-ended scale, 0 to 1. */
  scale?: { label: string; low: string; high: string; value: number };
  topics?: { label: string; positive: number; negative: number }[];
  snippets?: RatingSnippet[];
  onFilter?: (filter: { stars: number | null; topic: string | null; period: Period }) => void;
  onWriteReview?: () => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    card: "var(--surface-1)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    danger: "var(--destructive)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    ring: "color-mix(in srgb, var(--foreground) 55%, transparent)",
  },
  light: {
    bg: "var(--surface-1)",
    card: "var(--background)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    danger: "var(--destructive)",
    star: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    ring: "color-mix(in srgb, var(--foreground) 45%, transparent)",
  },
};

const DATA: Record<Period, RatingPeriodData> = {
  all: {
    counts: [612, 198, 61, 24, 17],
    recommend: 92,
    verified: 87,
    attributes: [
      { label: "Sound", score: 4.7 },
      { label: "Battery", score: 4.4 },
      { label: "Comfort", score: 4.5 },
      { label: "Value", score: 4.3 },
    ],
    trend: [4.3, 4.35, 4.4, 4.38, 4.42, 4.45, 4.5, 4.48, 4.52, 4.55, 4.6, 4.62],
  },
  recent: {
    counts: [140, 31, 9, 3, 2],
    recommend: 95,
    verified: 91,
    attributes: [
      { label: "Sound", score: 4.8 },
      { label: "Battery", score: 4.6 },
      { label: "Comfort", score: 4.5 },
      { label: "Value", score: 4.4 },
    ],
    trend: [4.52, 4.55, 4.6, 4.62, 4.6, 4.64, 4.66, 4.63, 4.65, 4.68, 4.66, 4.7],
  },
};
const TOPICS = [
  { label: "Sound quality", positive: 184, negative: 6 },
  { label: "Battery life", positive: 121, negative: 22 },
  { label: "Fit", positive: 96, negative: 31 },
  { label: "Case", positive: 58, negative: 14 },
  { label: "App", positive: 22, negative: 19 },
];
const SNIPPETS: RatingSnippet[] = [
  { id: "s1", rating: 5, author: "Rokia C.", text: "The sound quality is honestly better than my old over-ears. Bass is tight, not boomy.", topics: ["Sound quality"], recent: true },
  { id: "s2", rating: 5, author: "Moussa K.", text: "Battery life easily gets me through two days of commuting, and the case tops it up fast.", topics: ["Battery life", "Case"], recent: true },
  { id: "s3", rating: 4, author: "Léa H.", text: "Great sound, but the fit took a while to get right. The smallest tips fixed it.", topics: ["Sound quality", "Fit"], recent: false },
  { id: "s4", rating: 3, author: "Brice T.", text: "Fine for the price. The app keeps asking me to update and forgets my EQ settings.", topics: ["App"], recent: true },
  { id: "s5", rating: 2, author: "Inès L.", text: "Left bud falls out when I run. Sound is good when it stays in.", topics: ["Fit", "Sound quality"], recent: false },
  { id: "s6", rating: 1, author: "Pascal F.", text: "Case hinge broke after a month. Support replaced it, but annoying.", topics: ["Case"], recent: false },
  { id: "s7", rating: 4, author: "Bintou C.", text: "Battery life is good, noise cancelling on the train is the real win.", topics: ["Battery life"], recent: true },
  { id: "s8", rating: 5, author: "Serge K.", text: "Comfortable for hours and the case slips into any pocket.", topics: ["Fit", "Case"], recent: true },
];

function Stars({ value, size = 16, color, empty }: { value: number; size?: number; color: string; empty: string }) {
  const id = React.useId();
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24">
            <defs>
              <linearGradient id={`${id}-${i}`}>
                <stop offset={`${fill * 100}%`} stopColor={color} />
                <stop offset={`${fill * 100}%`} stopColor={color} />
              </linearGradient>
            </defs>
            <path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill={`url(#${id}-${i})`} />
          </svg>
        );
      })}
    </span>
  );
}

export function RatingSummaryBreakdown({
  product = "Wireless Headphones",
  data = DATA,
  scale = { label: "Noise cancelling", low: "Light", high: "Strong", value: 0.78 },
  topics = TOPICS,
  snippets = SNIPPETS,
  onFilter,
  onWriteReview,
  theme: themeProp,
  className,
}: RatingSummaryBreakdownProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [period, setPeriod] = React.useState<Period>("all");
  const [stars, setStars] = React.useState<number | null>(null);
  const [topic, setTopic] = React.useState<string | null>(null);
  const d = data[period];
  const total = d.counts.reduce((a, b) => a + b, 0);
  const avg = d.counts.reduce((a, c, i) => a + c * (5 - i), 0) / total;
  const maxCount = Math.max(...d.counts);

  React.useEffect(() => {
    onFilter?.({ stars, topic, period });
  }, [stars, topic, period, onFilter]);

  const list = snippets.filter((s) => (period === "all" || s.recent) && (stars === null || s.rating === stars) && (topic === null || s.topics.includes(topic))).slice(0, 3);
  // Trend sparkline geometry (pure arithmetic, same on server and client).
  const W = 220;
  const H = 56;
  const lo = Math.min(...d.trend) - 0.05;
  const hi = Math.max(...d.trend) + 0.05;
  const pts = d.trend.map((v, i) => [(i / (d.trend.length - 1)) * W, H - ((v - lo) / (hi - lo)) * H] as const);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const ringC = 2 * 3.14159265 * 26;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const card = "rounded-xl border p-5";

  return (
    <section aria-labelledby={`${uid}-h`} className={cn("relative w-full px-4 py-12 sm:px-8", className)} style={{ background: p.bg, color: p.title, "--tw-ring-color": p.ring, "--tw-ring-offset-color": p.bg } as React.CSSProperties}>
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="m-0 text-[13px]" style={{ color: p.muted }}>
              {product}
            </p>
            <h2 id={`${uid}-h`} className="m-0 mt-1 text-[26px] font-semibold tracking-[-0.02em]">
              Ratings & reviews
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <div role="radiogroup" aria-label="Period" className="flex rounded-full border p-0.5" style={{ borderColor: p.line }}>
              {(
                [
                  ["all", "All time"],
                  ["recent", "Last 90 days"],
                ] as const
              ).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={period === k}
                  onClick={() => setPeriod(k)}
                  className={cn("h-8 cursor-pointer rounded-full border-0 px-3.5 text-[12.5px] font-medium", focus)}
                  style={period === k ? { background: p.buttonBg, color: p.buttonText } : { background: "transparent", color: p.body }}
                >
                  {l}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => onWriteReview?.()} className={cn("hidden h-9 cursor-pointer rounded-full border px-4 text-[13px] font-semibold sm:block", focus)} style={{ borderColor: p.line, background: "transparent", color: p.title }}>
              Write a review
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* Score + bars */}
          <div className={card} style={{ background: p.card, borderColor: p.line }}>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="shrink-0 text-center sm:w-[150px]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={avg.toFixed(1)}
                    initial={reduce ? false : { y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reduce ? undefined : { y: -12, opacity: 0 }}
                    className="m-0 text-[56px] leading-none font-semibold tracking-[-0.04em] tabular-nums"
                  >
                    {avg.toFixed(1)}
                  </motion.p>
                </AnimatePresence>
                <div className="mt-2 flex justify-center">
                  <Stars value={avg} color={p.star} empty={p.track} />
                </div>
                <p className="m-0 mt-1.5 text-[12.5px]" style={{ color: p.muted }} aria-live="polite">
                  {String(total).replace(/\B(?=(\d{3})+(?!\d))/g, ",")} ratings
                </p>
                <span className="sr-only">
                  {avg.toFixed(1)} out of 5 stars from {total} ratings
                </span>
              </div>
              <ul className="m-0 flex flex-1 list-none flex-col gap-1.5 p-0" aria-label="Filter by stars">
                {d.counts.map((c, i) => {
                  const s = 5 - i;
                  const on = stars === s;
                  const pct = Math.round((c / total) * 100);
                  return (
                    <li key={s}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setStars(on ? null : s)}
                        aria-label={`${s} stars, ${c} ratings, ${pct}%`}
                        className={cn("flex w-full cursor-pointer items-center gap-3 rounded-lg border-0 px-2 py-1.5 transition-colors", focus)}
                        style={{ background: on ? p.ghost : "transparent", color: p.title, opacity: stars === null || on ? 1 : 0.45 }}
                      >
                        <span className="w-6 text-[12.5px] tabular-nums" style={{ color: p.body }}>
                          {s}★
                        </span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: p.track }}>
                          <motion.span
                            className="block h-full rounded-full"
                            style={{ background: s >= 4 ? p.star : s === 3 ? p.body : p.danger }}
                            initial={reduce ? false : { width: 0 }}
                            animate={{ width: `${(c / maxCount) * 100}%` }}
                            transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </span>
                        <span className="w-9 text-right text-[12.5px] tabular-nums" style={{ color: p.muted }}>
                          {pct}%
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Recommend + verified + trend */}
          <div className={cn(card, "flex flex-col gap-5")} style={{ background: p.card, borderColor: p.line }}>
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0" role="img" aria-label={`${d.recommend}% would recommend`}>
                <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90" aria-hidden="true">
                  <circle cx="32" cy="32" r="26" fill="none" stroke={p.track} strokeWidth="6" />
                  <motion.circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke={p.accent}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringC}
                    initial={reduce ? false : { strokeDashoffset: ringC }}
                    animate={{ strokeDashoffset: ringC * (1 - d.recommend / 100) }}
                    transition={{ duration: reduce ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[14px] font-semibold tabular-nums">{d.recommend}%</span>
              </div>
              <div>
                <p className="m-0 text-[14.5px] font-semibold">Would recommend</p>
                <p className="m-0 mt-0.5 text-[12.5px]" style={{ color: p.muted }}>
                  {d.verified}% from verified purchases
                </p>
              </div>
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <p className="m-0 text-[13px] font-medium">Rating over 12 months</p>
                <p className="m-0 text-[12.5px] tabular-nums" style={{ color: d.trend[d.trend.length - 1] >= d.trend[0] ? p.accent : p.danger }}>
                  {d.trend[d.trend.length - 1] >= d.trend[0] ? "▲" : "▼"} {Math.abs(d.trend[d.trend.length - 1] - d.trend[0]).toFixed(2)}
                </p>
              </div>
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-2 block h-14 w-full" role="img" aria-label={`Monthly average went from ${d.trend[0]} to ${d.trend[d.trend.length - 1]}`}>
                <motion.path key={period} d={`${path} L${W},${H} L0,${H} Z`} fill={p.accent} fillOpacity="0.12" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} />
                <motion.path
                  key={`${period}-l`}
                  d={path}
                  fill="none"
                  stroke={p.accent}
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
              </svg>
            </div>
          </div>

          {/* Attributes */}
          <div className={card} style={{ background: p.card, borderColor: p.line }}>
            <p className="m-0 text-[13px] font-medium">What owners rate</p>
            <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-3.5 p-0 sm:grid-cols-2">
              {d.attributes.map((a) => (
                <li key={a.label}>
                  <div className="flex justify-between text-[13px]">
                    <span style={{ color: p.body }}>{a.label}</span>
                    <span className="font-semibold tabular-nums">{a.score.toFixed(1)}</span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-5 gap-1" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span key={i} className="h-1.5 overflow-hidden rounded-full" style={{ background: p.track }}>
                        <motion.span
                          className="block h-full rounded-full"
                          style={{ background: p.title }}
                          initial={reduce ? false : { width: 0 }}
                          animate={{ width: `${Math.max(0, Math.min(1, a.score - i)) * 100}%` }}
                          transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : i * 0.05 }}
                        />
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t pt-4" style={{ borderColor: p.line }}>
              <p className="m-0 text-[13px]" style={{ color: p.body }}>
                {scale.label}
              </p>
              <div className="relative mt-3 h-1.5 rounded-full" style={{ background: p.track }} role="img" aria-label={`${scale.label}: ${Math.round(scale.value * 100)}% toward ${scale.high}`}>
                <motion.span
                  className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                  style={{ background: p.card, borderColor: p.title }}
                  initial={reduce ? false : { left: "50%" }}
                  animate={{ left: `${scale.value * 100}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 14 }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[11.5px]" style={{ color: p.muted }}>
                <span>{scale.low}</span>
                <span>{scale.high}</span>
              </div>
            </div>
          </div>

          {/* Topics + snippets */}
          <div className={card} style={{ background: p.card, borderColor: p.line }}>
            <p className="m-0 text-[13px] font-medium">People mention</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {topics.map((t) => {
                const on = topic === t.label;
                return (
                  <button
                    key={t.label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setTopic(on ? null : t.label)}
                    className={cn("flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12.5px]", focus)}
                    style={on ? { background: p.buttonBg, color: p.buttonText, borderColor: p.buttonBg } : { background: "transparent", color: p.title, borderColor: p.line }}
                  >
                    {t.label}
                    <span className="text-[11px] tabular-nums" style={{ color: on ? undefined : p.accent }}>
                      +{t.positive}
                    </span>
                    <span className="text-[11px] tabular-nums" style={{ color: on ? undefined : p.danger }}>
                      −{t.negative}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="m-0 text-[12.5px]" style={{ color: p.muted }} aria-live="polite">
                {stars || topic ? `Showing ${[stars ? `${stars}★` : "", topic ?? ""].filter(Boolean).join(" · ")}` : "Most helpful"}
              </p>
              {(stars || topic) && (
                <button
                  type="button"
                  onClick={() => {
                    setStars(null);
                    setTopic(null);
                  }}
                  className={cn("cursor-pointer rounded border-0 bg-transparent p-0 text-[12.5px] underline underline-offset-4", focus)}
                  style={{ color: p.body }}
                >
                  Clear
                </button>
              )}
            </div>
            <ul className="m-0 mt-3 flex list-none flex-col gap-3 p-0">
              <AnimatePresence mode="popLayout" initial={false}>
                {list.map((s) => (
                  <motion.li key={s.id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="rounded-xl p-3" style={{ background: p.ghost }}>
                    <div className="flex items-center justify-between gap-2">
                      <Stars value={s.rating} size={12} color={p.star} empty={p.track} />
                      <span className="text-[11.5px]" style={{ color: p.muted }}>
                        {s.author}
                      </span>
                    </div>
                    <p className="m-0 mt-1.5 text-[13px] leading-[1.5]" style={{ color: p.body }}>
                      {s.text}
                    </p>
                  </motion.li>
                ))}
              </AnimatePresence>
              {!list.length && (
                <li className="py-4 text-center text-[13px]" style={{ color: p.muted }}>
                  No reviews match that yet.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
