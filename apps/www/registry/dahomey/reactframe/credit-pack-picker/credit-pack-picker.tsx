"use client";

/**
 * Credit Pack Picker, from ReactFrame (https://reactframe.com).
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

export type CreditPackTheme = "dark" | "light";

export interface CreditPack {
  credits: number;
  price: number;
  /** Short label on the pack, e.g. "Most popular". */
  badge?: string;
}

export interface CreditUse {
  /** What one unit is called, plural, e.g. "images". */
  label: string;
  /** Credits one unit costs. */
  cost: number;
}

export interface CreditPackPickerProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title"
> {
  theme?: CreditPackTheme;
  title?: string;
  subtitle?: string;
  packs?: CreditPack[];
  /** Translates credits into things people can do with them. */
  uses?: CreditUse[];
  /** Credits already on the account. */
  balance?: number;
  /** Index of the pack selected first. */
  defaultPack?: number;
  unit?: string;
  currency?: string;
  onBuy?: (pack: CreditPack, autoTopUp: boolean) => void;
}

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    panel: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 9%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 55%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 36%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    accent: "var(--brand-2)",
    accentSoft: "color-mix(in srgb, var(--brand-2) 12%, transparent)",
    accentText: "var(--brand-2)",
    good: "var(--brand-3)",
    btn: "var(--foreground)",
    btnText: "var(--surface-1)",
  },
  light: {
    card: "var(--surface-1)",
    panel: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 9%, transparent)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 58%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 40%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    accent: "var(--brand-2)",
    accentSoft: "color-mix(in srgb, var(--brand-2) 8%, transparent)",
    accentText: "var(--surface-1)",
    good: "var(--brand-3)",
    btn: "var(--foreground)",
    btnText: "var(--surface-1)",
  },
};

const DEFAULT_PACKS: CreditPack[] = [
  { credits: 500, price: 9 },
  { credits: 2000, price: 29, badge: "Most popular" },
  { credits: 5000, price: 59 },
  { credits: 20000, price: 179, badge: "Best value" },
];
const DEFAULT_USES: CreditUse[] = [
  { label: "images", cost: 4 },
  { label: "minutes of voice", cost: 10 },
  { label: "video clips", cost: 80 },
];

function useReducedMotion() {
  return React.useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function useEased(target: number, reduce: boolean) {
  const [value, setValue] = React.useState(target);
  const current = React.useRef(target);
  React.useEffect(() => {
    let raf = 0;
    const tick = () => {
      const next = reduce
        ? target
        : current.current + (target - current.current) * 0.2;
      const done = Math.abs(next - target) < 0.5;
      current.current = done ? target : next;
      setValue(current.current);
      if (!done) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduce]);
  return value;
}

const n = (v: number) => Math.round(v).toLocaleString("en-US");

export function CreditPackPicker({
  theme: themeProp,
  title = "Top up credits",
  subtitle = "Credits never expire. Bigger packs cost less per credit.",
  packs = DEFAULT_PACKS,
  uses = DEFAULT_USES,
  balance = 340,
  defaultPack = 1,
  unit = "credits",
  currency = "$",
  onBuy,
  className,
  style,
  ...props
}: CreditPackPickerProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const reduce = useReducedMotion();
  const groupRef = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(defaultPack);
  const [auto, setAuto] = React.useState(false);
  const pack = packs[index] ?? packs[0];
  const baseRate = packs[0].price / packs[0].credits;
  const rate = (p: CreditPack) => p.price / p.credits;
  const after = balance + pack.credits;
  const shown = useEased(after, reduce);
  const savedPct = Math.round((1 - rate(pack) / baseRate) * 100);
  const biggest = Math.max(...packs.map((p) => p.credits)) + balance;

  const onKey = (e: React.KeyboardEvent) => {
    const dir =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (index + dir + packs.length) % packs.length;
    setIndex(next);
    groupRef.current
      ?.querySelectorAll<HTMLElement>("[role=radio]")
      [next]?.focus();
  };

  return (
    <div
      className={cn(
        "@container w-full overflow-hidden rounded-xl",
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
      <div className="grid @[680px]:grid-cols-[1.3fr_1fr]">
        <div className="p-5 sm:p-7">
          <p className="m-0 text-[17px] font-semibold tracking-[-0.01em]">
            {title}
          </p>
          <p className="m-0 mt-1 text-[13px]" style={{ color: pal.sub }}>
            {subtitle}
          </p>
          <div
            ref={groupRef}
            role="radiogroup"
            aria-label="Credit pack"
            onKeyDown={onKey}
            className="mt-5 grid grid-cols-2 gap-2.5"
          >
            {packs.map((p, i) => {
              const on = i === index;
              const save = Math.round((1 - rate(p) / baseRate) * 100);
              return (
                <button
                  key={p.credits}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setIndex(i)}
                  className="relative cursor-pointer rounded-xl p-4 pt-9 text-left transition-[background,box-shadow,transform] duration-200 motion-safe:active:scale-[0.98]"
                  style={{
                    background: on ? pal.accentSoft : "transparent",
                    boxShadow: `inset 0 0 0 ${on ? 1.5 : 1}px ${on ? pal.accent : pal.border}`,
                  }}
                >
                  {p.badge && (
                    <span
                      className="absolute top-3 left-4 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                      style={{
                        background: on ? pal.accent : pal.chip,
                        color: on ? pal.accentText : pal.sub,
                      }}
                    >
                      {p.badge}
                    </span>
                  )}
                  <span className="block text-[24px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
                    {n(p.credits)}
                  </span>
                  <span
                    className="mt-1 block text-[11.5px]"
                    style={{ color: pal.sub }}
                  >
                    {unit}
                  </span>
                  <span className="mt-3.5 flex items-baseline justify-between gap-2">
                    <span className="text-[15px] font-semibold tabular-nums">
                      {currency}
                      {n(p.price)}
                    </span>
                    <span
                      className="text-[11.5px] tabular-nums"
                      style={{ color: save > 0 ? pal.good : pal.faint }}
                    >
                      {currency}
                      {(rate(p) * 100).toFixed(1)} / 100
                      {save > 0 ? ` · −${save}%` : ""}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="flex flex-col border-t p-5 sm:p-7 @[680px]:border-t-0 @[680px]:border-l"
          style={{ background: pal.panel, borderColor: pal.border }}
        >
          <p className="m-0 text-[12px] font-medium" style={{ color: pal.sub }}>
            Balance after top-up
          </p>
          <p
            className="m-0 mt-1.5 text-[38px] leading-none font-semibold tracking-[-0.035em] tabular-nums"
            aria-live="polite"
          >
            {n(shown)}
          </p>
          <div
            className="mt-3 flex h-1.5 overflow-hidden rounded-full"
            style={{ background: pal.chip }}
            aria-hidden="true"
          >
            <span
              className="h-full"
              style={{
                width: `${(balance / biggest) * 100}%`,
                background: pal.sub,
              }}
            />
            <span
              className="h-full motion-safe:transition-[width] motion-safe:duration-300"
              style={{
                width: `${(pack.credits / biggest) * 100}%`,
                background: pal.accent,
              }}
            />
          </div>
          <p
            className="m-0 mt-1.5 text-[11.5px] tabular-nums"
            style={{ color: pal.faint }}
          >
            {n(balance)} now + {n(pack.credits)} new
            {savedPct > 0 ? `, ${savedPct}% cheaper per credit` : ""}
          </p>

          {uses.length > 0 && (
            <ul
              className="m-0 mt-5 flex list-none flex-col gap-2 border-t p-0 pt-4 text-[13px]"
              style={{ borderColor: pal.border }}
            >
              <li className="text-[11.5px]" style={{ color: pal.faint }}>
                This pack gets you about
              </li>
              {uses.map((u) => (
                <li
                  key={u.label}
                  className="flex items-baseline justify-between gap-3"
                >
                  <span style={{ color: pal.sub }}>{u.label}</span>
                  <b className="font-semibold tabular-nums">
                    {n(pack.credits / u.cost)}
                  </b>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={auto}
            onClick={() => setAuto((a) => !a)}
            className="mt-5 flex cursor-pointer items-center justify-between gap-3 text-left text-[12.5px]"
            style={{ color: pal.sub }}
          >
            Top up again when I drop below 100
            <span
              className="relative h-[18px] w-8 shrink-0 rounded-full transition-colors"
              style={{ background: auto ? pal.accent : pal.chip }}
            >
              <span
                className="absolute top-0.5 left-0.5 size-3.5 rounded-full bg-surface-1 shadow transition-transform"
                style={{ transform: auto ? "translateX(14px)" : "none" }}
              />
            </span>
          </button>
          <button
            type="button"
            onClick={() => onBuy?.(pack, auto)}
            className="mt-4 w-full cursor-pointer rounded-xl py-2.5 text-[13.5px] font-semibold transition-opacity hover:opacity-90"
            style={{ background: pal.btn, color: pal.btnText }}
          >
            Buy {n(pack.credits)} {unit} for {currency}
            {n(pack.price)}
          </button>
        </div>
      </div>
    </div>
  );
}
