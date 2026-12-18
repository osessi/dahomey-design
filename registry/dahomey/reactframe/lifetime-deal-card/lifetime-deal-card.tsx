"use client";

/**
 * Lifetime Deal Card, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type LifetimeDealTheme = "dark" | "light";

export interface LifetimeTier {
  label: string;
  /** What this tier covers, e.g. "3 workspaces". */
  covers: string;
  price: number;
  /** Normal price, shown struck through. */
  was: number;
}

export interface LifetimeDealCardProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title"
> {
  theme?: LifetimeDealTheme;
  eyebrow?: string;
  title?: string;
  tiers?: LifetimeTier[];
  features?: string[];
  /** What the same thing costs monthly, for the pays-for-itself line. */
  monthlyPrice?: number;
  /** When the deal ends (ISO date). Leave it out for a rolling window from page load. */
  endsAt?: string;
  /** Length of the rolling window, in hours. */
  windowHours?: number;
  /** Licences on offer, and how many are left. */
  totalSpots?: number;
  spotsLeft?: number;
  guarantee?: string;
  currency?: string;
  ctaLabel?: string;
  onBuy?: (tier: LifetimeTier) => void;
}

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 58%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 36%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--primary)",
    accentText: "var(--surface-1)",
    glow: "transparent",
    btn: "var(--primary)",
    btnText: "var(--surface-1)",
    tick: "var(--brand-3)",
  },
  light: {
    card: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 9%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 60%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 42%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    tile: "var(--surface-2)",
    accent: "var(--primary)",
    accentText: "var(--surface-1)",
    glow: "transparent",
    btn: "var(--foreground)",
    btnText: "var(--surface-1)",
    tick: "var(--brand-3)",
  },
};

const DEFAULT_TIERS: LifetimeTier[] = [
  { label: "Solo", covers: "1 workspace", price: 59, was: 348 },
  { label: "Team", covers: "5 workspaces", price: 149, was: 1188 },
  { label: "Agency", covers: "25 workspaces", price: 299, was: 3588 },
];
const DEFAULT_FEATURES = [
  "All future updates included",
  "Unlimited projects and exports",
  "Priority email support",
  "No monthly fees, ever",
];

export function LifetimeDealCard({
  theme: themeProp,
  eyebrow = "Lifetime deal",
  title = "Pay once. Keep it forever.",
  tiers = DEFAULT_TIERS,
  features = DEFAULT_FEATURES,
  monthlyPrice = 29,
  endsAt,
  windowHours = 71,
  totalSpots = 500,
  spotsLeft = 83,
  guarantee = "60-day money-back guarantee",
  currency = "$",
  ctaLabel = "Get lifetime access",
  onBuy,
  className,
  style,
  ...props
}: LifetimeDealCardProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const groupRef = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  // Null until mounted, so the server and first client render agree.
  const [left, setLeft] = React.useState<number | null>(null);
  const tier = tiers[index] ?? tiers[0];

  React.useEffect(() => {
    const end = endsAt
      ? Date.parse(endsAt)
      : Date.now() + windowHours * 3600000;
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [endsAt, windowHours]);

  const ended = left === 0;
  const secs = Math.floor((left ?? 0) / 1000);
  const parts: [string, number][] = [
    ["Days", Math.floor(secs / 86400)],
    ["Hours", Math.floor(secs / 3600) % 24],
    ["Mins", Math.floor(secs / 60) % 60],
    ["Secs", secs % 60],
  ];
  const off = Math.round((1 - tier.price / tier.was) * 100);
  const months = monthlyPrice ? Math.ceil(tier.price / monthlyPrice) : 0;
  const claimed = totalSpots
    ? ((totalSpots - spotsLeft) / totalSpots) * 100
    : 0;

  const onKey = (e: React.KeyboardEvent) => {
    const dir =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (index + dir + tiers.length) % tiers.length;
    setIndex(next);
    groupRef.current
      ?.querySelectorAll<HTMLElement>("[role=radio]")
      [next]?.focus();
  };

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl p-6 sm:p-8",
        className,
      )}
      style={{
        background: pal.card,
        border: `1px solid ${pal.border}`,
        color: pal.text,
        fontFamily: "var(--font-sans)",
        ...style,
      }}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[120%] -translate-x-1/2 rounded-[50%] blur-2xl"
        style={{ background: pal.glow }}
      />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.04em] uppercase"
            style={{ background: pal.accent, color: pal.accentText }}
          >
            {eyebrow}
          </span>
          <span
            className="text-[12px] font-medium tabular-nums"
            style={{ color: pal.accent }}
          >
            −{off}%
          </span>
        </div>
        <h3 className="m-0 mt-4 text-[26px] leading-[1.1] font-semibold tracking-[-0.025em]">
          {title}
        </h3>

        <div
          ref={groupRef}
          role="radiogroup"
          aria-label="Licence"
          onKeyDown={onKey}
          className="mt-4 grid rounded-xl p-1"
          style={{
            gridTemplateColumns: `repeat(${tiers.length}, 1fr)`,
            background: pal.chip,
          }}
        >
          {tiers.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="radio"
              aria-checked={i === index}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
              className="cursor-pointer rounded-lg px-2 py-1.5 text-[12.5px] font-medium transition-colors"
              style={{
                background: i === index ? pal.card : "transparent",
                color: i === index ? pal.text : pal.sub,
                boxShadow: i === index ? "0 1px 3px color-mix(in srgb, var(--foreground) 20%, transparent)" : "none",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <p className="m-0 mt-5 flex items-baseline gap-2.5">
          <span
            key={tier.label}
            className="text-[52px] leading-none font-semibold tracking-[-0.04em] tabular-nums"
          >
            {currency}
            {tier.price}
          </span>
          <s className="text-[18px] tabular-nums" style={{ color: pal.faint }}>
            {currency}
            {tier.was.toLocaleString("en-US")}
          </s>
          <span className="text-[12.5px]" style={{ color: pal.sub }}>
            once
          </span>
        </p>
        <p className="m-0 mt-1.5 text-[12.5px]" style={{ color: pal.sub }}>
          {tier.covers}
          {months > 0 &&
            ` · pays for itself in ${months} ${months === 1 ? "month" : "months"} vs ${currency}${monthlyPrice}/mo`}
        </p>

        <div
          className="mt-5"
          role="timer"
          aria-label={ended ? "This deal has ended" : "Time left on this deal"}
        >
          {ended ? (
            <p
              className="m-0 rounded-xl py-3 text-center text-[13px] font-medium"
              style={{ background: pal.tile, color: pal.sub }}
            >
              This deal has ended
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-1.5">
              {parts.map(([label, v]) => (
                <div
                  key={label}
                  className="rounded-xl py-2 text-center"
                  style={{ background: pal.tile }}
                >
                  <span className="block text-[20px] leading-tight font-semibold tabular-nums">
                    {left === null ? "--" : String(v).padStart(2, "0")}
                  </span>
                  <span
                    className="block text-[10px] tracking-[0.06em] uppercase"
                    style={{ color: pal.faint }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {totalSpots > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-[12px] tabular-nums">
              <span className="font-medium">
                {spotsLeft} of {totalSpots} left
              </span>
              <span style={{ color: pal.sub }}>
                {Math.round(claimed)}% claimed
              </span>
            </div>
            <div
              className="mt-1.5 h-1.5 overflow-hidden rounded-full"
              style={{ background: pal.chip }}
            >
              <div
                className="h-full rounded-full"
                style={{ width: `${claimed}%`, background: pal.accent }}
              />
            </div>
          </div>
        )}

        <ul className="m-0 mt-5 grid list-none gap-2 p-0 text-[13px]">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                stroke={pal.tick}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="mt-[2px] shrink-0"
              >
                <path d="M3.2 8.4 6.5 11.6 12.8 4.6" />
              </svg>
              {f}
            </li>
          ))}
        </ul>

        <button
          type="button"
          disabled={ended}
          onClick={() => onBuy?.(tier)}
          className="mt-5 w-full cursor-pointer rounded-xl py-3 text-[14px] font-semibold transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-40"
          style={{ background: pal.btn, color: pal.btnText }}
        >
          {ctaLabel}
        </button>
        {guarantee && (
          <p
            className="m-0 mt-2.5 text-center text-[11.5px]"
            style={{ color: pal.faint }}
          >
            {guarantee}
          </p>
        )}
      </div>
    </div>
  );
}
