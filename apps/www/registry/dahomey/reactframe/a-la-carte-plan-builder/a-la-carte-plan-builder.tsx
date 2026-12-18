"use client";

/**
 * À la Carte Plan Builder, from ReactFrame (https://reactframe.com).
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

export type PlanBuilderTheme = "dark" | "light";

export interface PlanModule {
  id: string;
  name: string;
  description: string;
  /** Monthly price. */
  price: number;
  /** Charged per seat instead of per workspace. */
  perSeat?: boolean;
  /** Always in the plan and can't be removed. */
  required?: boolean;
  /** Ids of modules this one needs; they're added with it. */
  requires?: string[];
}

export interface BundleTier {
  /** Optional modules needed to reach this tier. */
  count: number;
  /** Discount on the whole plan (0–1). */
  discount: number;
}

export interface ALaCartePlanBuilderProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "title" | "onChange"
> {
  theme?: PlanBuilderTheme;
  title?: string;
  subtitle?: string;
  modules?: PlanModule[];
  tiers?: BundleTier[];
  /** Discount for paying yearly (0–1), on top of the bundle discount. */
  yearlyDiscount?: number;
  defaultSelected?: string[];
  defaultSeats?: number;
  maxSeats?: number;
  currency?: string;
  onCheckout?: (plan: {
    modules: string[];
    seats: number;
    yearly: boolean;
    monthly: number;
  }) => void;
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
    on: "color-mix(in srgb, var(--primary) 10%, transparent)",
    onBorder: "var(--primary)",
    accent: "var(--primary)",
    accentText: "var(--surface-2)",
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
    on: "color-mix(in srgb, var(--primary) 7%, transparent)",
    onBorder: "var(--primary)",
    accent: "var(--primary)",
    accentText: "var(--surface-1)",
    good: "var(--brand-3)",
    btn: "var(--foreground)",
    btnText: "var(--surface-1)",
  },
};

const DEFAULT_MODULES: PlanModule[] = [
  {
    id: "core",
    name: "Core workspace",
    description: "Projects, tasks and docs",
    price: 8,
    perSeat: true,
    required: true,
  },
  {
    id: "automations",
    name: "Automations",
    description: "Rules that run on any change",
    price: 24,
  },
  {
    id: "analytics",
    name: "Analytics",
    description: "Dashboards and scheduled reports",
    price: 36,
  },
  {
    id: "forms",
    name: "Client forms",
    description: "Branded intake and approvals",
    price: 18,
  },
  {
    id: "guests",
    name: "Guest access",
    description: "Unlimited view-only guests",
    price: 15,
  },
  {
    id: "sso",
    name: "SSO & SCIM",
    description: "your identity provider and provisioning",
    price: 4,
    perSeat: true,
    requires: ["audit"],
  },
  {
    id: "audit",
    name: "Audit log",
    description: "Every change, kept for two years",
    price: 29,
  },
];
const DEFAULT_TIERS: BundleTier[] = [
  { count: 2, discount: 0.1 },
  { count: 4, discount: 0.2 },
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
        : current.current + (target - current.current) * 0.22;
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

export function ALaCartePlanBuilder({
  theme: themeProp,
  title = "Build your plan",
  subtitle = "Pay only for what your team uses. Add more and the whole plan gets cheaper.",
  modules = DEFAULT_MODULES,
  tiers = DEFAULT_TIERS,
  yearlyDiscount = 0.15,
  defaultSelected = ["automations", "analytics"],
  defaultSeats = 8,
  maxSeats = 250,
  currency = "$",
  onCheckout,
  className,
  style,
  ...props
}: ALaCartePlanBuilderProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const reduce = useReducedMotion();
  const [selected, setSelected] = React.useState<Set<string>>(
    () =>
      new Set([
        ...modules.filter((m) => m.required).map((m) => m.id),
        ...defaultSelected,
      ]),
  );
  const [seats, setSeats] = React.useState(defaultSeats);
  const [yearly, setYearly] = React.useState(false);

  const byId = new Map(modules.map((m) => [m.id, m]));
  const dependents = (id: string) =>
    modules.filter((m) => selected.has(m.id) && m.requires?.includes(id));
  const toggle = (m: PlanModule) => {
    if (m.required) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(m.id)) {
        next.delete(m.id);
        // Anything that depended on this module goes with it.
        modules.forEach((d) => d.requires?.includes(m.id) && next.delete(d.id));
      } else {
        next.add(m.id);
        m.requires?.forEach((r) => next.add(r));
      }
      return next;
    });
  };

  const chosen = modules.filter((m) => selected.has(m.id));
  const optional = chosen.filter((m) => !m.required).length;
  const sorted = [...tiers].sort((a, b) => a.count - b.count);
  const tier = [...sorted].reverse().find((t) => optional >= t.count);
  const nextTier = sorted.find((t) => optional < t.count);
  const lineCost = (m: PlanModule) => m.price * (m.perSeat ? seats : 1);
  const subtotal = chosen.reduce((s, m) => s + lineCost(m), 0);
  const bundleOff = subtotal * (tier?.discount ?? 0);
  const yearlyOff = yearly ? (subtotal - bundleOff) * yearlyDiscount : 0;
  const total = subtotal - bundleOff - yearlyOff;
  const shown = useEased(total, reduce);
  const money = (v: number) =>
    `${currency}${Math.round(v).toLocaleString("en-US")}`;
  const topCount = sorted[sorted.length - 1]?.count ?? 1;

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
      <div className="grid grid-cols-[minmax(0,1fr)] @[720px]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="p-5 sm:p-6">
          <p className="m-0 text-[17px] font-semibold tracking-[-0.01em]">
            {title}
          </p>
          <p className="m-0 mt-1 text-[13px]" style={{ color: pal.sub }}>
            {subtitle}
          </p>
          <ul className="m-0 mt-4 flex list-none flex-col gap-1.5 p-0">
            {modules.map((m) => {
              const on = selected.has(m.id);
              const needs = dependents(m.id);
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    aria-disabled={m.required}
                    onClick={() => toggle(m)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                      m.required ? "cursor-default" : "cursor-pointer",
                    )}
                    style={{
                      background: on ? pal.on : "transparent",
                      boxShadow: `inset 0 0 0 1px ${on ? pal.onBorder : pal.border}`,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-[18px] shrink-0 place-items-center rounded-[5px] transition-colors"
                      style={{
                        background: on ? pal.accent : "transparent",
                        boxShadow: on
                          ? "none"
                          : `inset 0 0 0 1.5px ${pal.faint}`,
                        color: pal.accentText,
                      }}
                    >
                      {on && (
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 12 12"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M2.4 6.3 4.9 8.7 9.6 3.4" />
                        </svg>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium">
                        {m.name}
                        {m.required && (
                          <span
                            className="ml-1.5 text-[11px] font-normal"
                            style={{ color: pal.faint }}
                          >
                            Included
                          </span>
                        )}
                      </span>
                      <span
                        className="block truncate text-[12px]"
                        style={{ color: pal.sub }}
                      >
                        {needs.length
                          ? `Needed by ${needs.map((d) => d.name).join(", ")}`
                          : m.requires?.length
                            ? `${m.description}. Adds ${m.requires.map((r) => byId.get(r)?.name).join(", ")}`
                            : m.description}
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-[13px] font-medium tabular-nums">
                      {currency}
                      {m.price}
                      <span
                        className="block text-[10.5px] font-normal"
                        style={{ color: pal.faint }}
                      >
                        {m.perSeat ? "per seat" : "per month"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div
          className="flex flex-col border-t p-5 sm:p-6 @[720px]:border-t-0 @[720px]:border-l"
          style={{ background: pal.panel, borderColor: pal.border }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-medium">Seats</span>
            <span
              className="flex items-center rounded-lg"
              style={{ boxShadow: `inset 0 0 0 1px ${pal.border}` }}
              role="group"
              aria-label="Seats"
            >
              <button
                type="button"
                aria-label="Fewer seats"
                disabled={seats <= 1}
                onClick={() => setSeats((s) => Math.max(1, s - 1))}
                className="size-8 cursor-pointer text-[15px] disabled:cursor-default disabled:opacity-30"
              >
                −
              </button>
              <output className="w-9 text-center text-[13.5px] font-semibold tabular-nums">
                {seats}
              </output>
              <button
                type="button"
                aria-label="More seats"
                disabled={seats >= maxSeats}
                onClick={() => setSeats((s) => Math.min(maxSeats, s + 1))}
                className="size-8 cursor-pointer text-[15px] disabled:cursor-default disabled:opacity-30"
              >
                +
              </button>
            </span>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-[11.5px] font-medium">
              <span style={{ color: tier ? pal.good : pal.sub }}>
                {tier
                  ? `${Math.round(tier.discount * 100)}% bundle discount`
                  : "No bundle discount yet"}
              </span>
              {nextTier && (
                <span style={{ color: pal.sub }}>
                  {nextTier.count - optional} more for{" "}
                  {Math.round(nextTier.discount * 100)}%
                </span>
              )}
            </div>
            <div
              className="relative mt-2 h-1.5 rounded-full"
              style={{ background: pal.chip }}
            >
              <div
                className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300"
                style={{
                  width: `${Math.min(1, optional / topCount) * 100}%`,
                  background: pal.good,
                }}
              />
              {sorted.map((t) => (
                <span
                  key={t.count}
                  aria-hidden="true"
                  className="absolute top-1/2 size-2.5 -translate-1/2 rounded-full"
                  style={{
                    left: `${Math.min(100, (t.count / topCount) * 100)}%`,
                    background: optional >= t.count ? pal.good : pal.panel,
                    boxShadow: `0 0 0 1.5px ${optional >= t.count ? pal.good : pal.faint}`,
                  }}
                />
              ))}
            </div>
          </div>

          <dl className="m-0 mt-5 flex flex-col gap-1.5 text-[12.5px] tabular-nums">
            {chosen.map((m) => (
              <div key={m.id} className="flex justify-between gap-3">
                <dt className="truncate" style={{ color: pal.sub }}>
                  {m.name}
                  {m.perSeat ? ` × ${seats}` : ""}
                </dt>
                <dd className="m-0 shrink-0">{money(lineCost(m))}</dd>
              </div>
            ))}
            {bundleOff > 0 && (
              <div
                className="flex justify-between gap-3"
                style={{ color: pal.good }}
              >
                <dt>Bundle −{Math.round((tier?.discount ?? 0) * 100)}%</dt>
                <dd className="m-0">−{money(bundleOff)}</dd>
              </div>
            )}
            {yearlyOff > 0 && (
              <div
                className="flex justify-between gap-3"
                style={{ color: pal.good }}
              >
                <dt>Yearly −{Math.round(yearlyDiscount * 100)}%</dt>
                <dd className="m-0">−{money(yearlyOff)}</dd>
              </div>
            )}
          </dl>

          <div className="mt-auto pt-4">
            <div
              className="flex items-end justify-between gap-3 border-t pt-3"
              style={{ borderColor: pal.border }}
            >
              <p className="m-0 flex items-baseline gap-1" aria-live="polite">
                <span className="text-[34px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
                  {money(shown)}
                </span>
                <span className="text-[12.5px]" style={{ color: pal.sub }}>
                  / mo
                </span>
              </p>
              <button
                type="button"
                role="switch"
                aria-checked={yearly}
                onClick={() => setYearly((y) => !y)}
                className="flex cursor-pointer items-center gap-1.5 text-[12px] font-medium"
                style={{ color: pal.sub }}
              >
                <span
                  className="relative h-[18px] w-8 rounded-full transition-colors"
                  style={{ background: yearly ? pal.good : pal.chip }}
                >
                  <span
                    className="absolute top-0.5 left-0.5 size-3.5 rounded-full bg-surface-1 shadow transition-transform"
                    style={{ transform: yearly ? "translateX(14px)" : "none" }}
                  />
                </span>
                Pay yearly
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                onCheckout?.({
                  modules: chosen.map((m) => m.id),
                  seats,
                  yearly,
                  monthly: total,
                })
              }
              className="mt-3 w-full cursor-pointer rounded-xl py-2.5 text-[13.5px] font-semibold transition-opacity hover:opacity-90"
              style={{ background: pal.btn, color: pal.btnText }}
            >
              Continue with {chosen.length} modules
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
