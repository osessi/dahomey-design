"use client";

/**
 * Shipping Estimator, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ShipCountry {
  code: string;
  name: string;
  postalLabel: string;
  placeholder: string;
  pattern: RegExp;
  /** Business days: [min, max] per method; null = not offered. */
  standard: [number, number];
  express: [number, number] | null;
  nextDay: boolean;
  expressPrice: number;
  /** Postal codes that start with one of these get a surcharge and no next-day. */
  remote?: string[];
}
export interface ShipOption {
  id: string;
  label: string;
  price: number;
  days: [number, number];
  note?: string;
}
export interface ShippingEstimatorProps {
  countries?: ShipCountry[];
  subtotal?: number;
  freeOver?: number;
  currency?: string;
  store?: { name: string; address: string };
  onSelect?: (option: ShipOption, location: { country: string; postal: string }) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    card: "var(--surface-1)",
    field: "var(--surface-1)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    lineHi: "color-mix(in srgb, var(--foreground) 32%, transparent)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    accentSoft: "color-mix(in srgb, var(--brand-3) 10%, transparent)",
    amber: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    error: "var(--destructive)",
    scheme: "dark" as const,
  },
  light: {
    bg: "var(--surface-1)",
    card: "var(--background)",
    field: "var(--surface-1)",
    title: "var(--foreground)",
    muted: "color-mix(in srgb, var(--foreground) 45%, transparent)",
    body: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    line: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    lineHi: "color-mix(in srgb, var(--foreground) 30%, transparent)",
    accent: "var(--brand-3)",
    accentText: "var(--surface-1)",
    accentSoft: "color-mix(in srgb, var(--brand-3) 8%, transparent)",
    amber: "var(--primary)",
    buttonBg: "var(--foreground)",
    buttonText: "var(--surface-1)",
    ghost: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    error: "var(--destructive)",
    scheme: "light" as const,
  },
};
type Palette = (typeof PALETTES)[keyof typeof PALETTES];

const COUNTRIES: ShipCountry[] = [
  { code: "US", name: "United States", postalLabel: "ZIP code", placeholder: "10001", pattern: /^\d{5}$/, standard: [3, 5], express: [1, 2], nextDay: true, expressPrice: 12, remote: ["995", "996", "997", "998", "999", "967", "968"] },
  { code: "GB", name: "United Kingdom", postalLabel: "Postcode", placeholder: "SW1A 1AA", pattern: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, standard: [2, 4], express: [1, 2], nextDay: true, expressPrice: 14, remote: ["HS", "ZE", "KW"] },
  { code: "DE", name: "Germany", postalLabel: "Postleitzahl", placeholder: "10115", pattern: /^\d{5}$/, standard: [4, 7], express: [2, 3], nextDay: false, expressPrice: 18 },
  { code: "NL", name: "Netherlands", postalLabel: "Postcode", placeholder: "1011 AB", pattern: /^\d{4} ?[A-Z]{2}$/i, standard: [4, 6], express: [2, 3], nextDay: false, expressPrice: 18 },
  { code: "TR", name: "Türkiye", postalLabel: "Posta kodu", placeholder: "34000", pattern: /^\d{5}$/, standard: [6, 10], express: [3, 5], nextDay: false, expressPrice: 22 },
  { code: "CA", name: "Canada", postalLabel: "Postal code", placeholder: "M5V 2T6", pattern: /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i, standard: [5, 8], express: [2, 4], nextDay: false, expressPrice: 16, remote: ["X", "Y"] },
];
const STORE = { name: "Lagune Soho", address: "112 Mercer St, New York" };
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function addBusinessDays(from: Date, n: number) {
  const d = new Date(from);
  let left = n;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) left -= 1;
  }
  return d;
}
const fmt = (d: Date) => `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
const money = (n: number, c: string) => (n === 0 ? "Free" : `${c}${n.toFixed(2)}`);

function Icon({ id }: { id: string }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (id === "pickup")
    return (
      <svg {...common}>
        <path d="M4 10h16l-1.2-5H5.2zM5 10v9h14v-9M10 19v-5h4v5" />
      </svg>
    );
  if (id === "next")
    return (
      <svg {...common}>
        <path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17.5" cy="17.5" r="1.8" />
    </svg>
  );
}

function Timeline({ option, start, p }: { option: ShipOption; start: Date; p: Palette }) {
  const reduce = useReducedMotion();
  const ship = option.id === "pickup" ? start : addBusinessDays(start, option.days[0] > 1 ? 1 : 0);
  const steps =
    option.id === "pickup"
      ? [
          { k: "Order today", d: fmt(start) },
          { k: "Ready for pickup", d: fmt(addBusinessDays(start, 1)) },
        ]
      : [
          { k: "Order today", d: fmt(start) },
          { k: "Ships", d: fmt(ship) },
          { k: "Arrives", d: option.days[0] === option.days[1] ? fmt(addBusinessDays(start, option.days[0])) : `${fmt(addBusinessDays(start, option.days[0]))} – ${fmt(addBusinessDays(start, option.days[1]))}` },
        ];
  return (
    <ol className="relative mt-1">
      <span className="absolute top-2 bottom-2 left-[7px] w-0.5 rounded-full" style={{ background: p.line }} aria-hidden="true" />
      <motion.span
        key={option.id}
        className="absolute top-2 left-[7px] w-0.5 origin-top rounded-full"
        style={{ background: p.accent, height: "calc(100% - 16px)" }}
        initial={reduce ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      />
      {steps.map((s, i) => (
        <motion.li key={option.id + s.k} className="relative flex gap-3 pb-4 last:pb-0" initial={reduce ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: reduce ? 0 : 0.15 + i * 0.22 }}>
          <span className="relative mt-0.5 grid size-4 shrink-0 place-items-center rounded-full" style={{ background: i === steps.length - 1 ? p.accent : p.card, boxShadow: `0 0 0 2px ${p.accent}` }} aria-hidden="true" />
          <span className="min-w-0">
            <span className="block text-[12px]" style={{ color: p.muted }}>
              {s.k}
            </span>
            <span className="block text-[14px] font-medium" style={{ color: p.title }}>
              {s.d}
            </span>
          </span>
        </motion.li>
      ))}
    </ol>
  );
}

export function ShippingEstimator({ countries = COUNTRIES, subtotal = 42, freeOver = 50, currency = "$", store = STORE, onSelect, theme: themeProp, className }: ShippingEstimatorProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [code, setCode] = React.useState(countries[0].code);
  const [postal, setPostal] = React.useState("");
  const [tried, setTried] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<{ country: ShipCountry; postal: string; remote: boolean; start: Date } | null>(null);
  const [choice, setChoice] = React.useState("standard");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const country = countries.find((c) => c.code === code) ?? countries[0];
  const clean = postal.trim().toUpperCase();
  const valid = country.pattern.test(clean);
  const err = tried && !valid ? `Enter a valid ${country.postalLabel}, like ${country.placeholder}.` : "";
  const free = subtotal >= freeOver;
  const toFree = Math.max(0, freeOver - subtotal);

  const options: ShipOption[] = React.useMemo(() => {
    if (!result) return [];
    const c = result.country;
    const surcharge = result.remote ? 15 : 0;
    const list: ShipOption[] = [
      { id: "standard", label: "Standard", price: (free ? 0 : 6.95) + surcharge, days: [c.standard[0] + (result.remote ? 2 : 0), c.standard[1] + (result.remote ? 3 : 0)], note: free ? "Free over " + `${currency}${freeOver}` : undefined },
    ];
    if (c.express) list.push({ id: "express", label: "Express", price: c.expressPrice + surcharge, days: c.express });
    if (c.nextDay && !result.remote) list.push({ id: "next", label: "Next day", price: c.expressPrice * 2, days: [1, 1], note: "Order by 2 pm" });
    if (c.code === "US") list.push({ id: "pickup", label: "Pick up in store", price: 0, days: [1, 1], note: store.name });
    return list;
  }, [result, free, currency, freeOver, store.name]);
  const chosen = options.find((o) => o.id === choice) ?? options[0];

  const estimate = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!valid) {
      inputRef.current?.focus();
      return;
    }
    setLoading(true);
    const remote = !!country.remote?.some((r) => clean.startsWith(r));
    // Dates are only computed after a click, in the browser, so server and client renders never disagree.
    setTimeout(
      () => {
        setResult({ country, postal: clean, remote, start: new Date() });
        setChoice("standard");
        setLoading(false);
      },
      reduce ? 0 : 650,
    );
  };
  const pick = (o: ShipOption) => {
    setChoice(o.id);
    if (result) onSelect?.(o, { country: result.country.code, postal: result.postal });
  };

  return (
    <section className={cn("w-full px-4 py-12 sm:px-8 sm:py-16", className)} style={{ background: p.bg, color: p.body, colorScheme: p.scheme }}>
      <div className="mx-auto w-full max-w-[920px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[26px] font-semibold tracking-tight sm:text-[30px]" style={{ color: p.title }}>
              Shipping & delivery
            </h2>
            <p className="mt-1 text-[14px]">See costs and delivery dates before you check out.</p>
          </div>
        </div>

        {/* Free shipping progress */}
        <div className="mt-6 rounded-xl border px-4 py-3.5" style={{ borderColor: p.line, background: p.card }}>
          <p className="text-[13px]" aria-live="polite">
            {free ? (
              <span style={{ color: p.accent }}>Your order ships free with Standard delivery.</span>
            ) : (
              <>
                Add <span style={{ color: p.title }}>{`${currency}${toFree.toFixed(2)}`}</span> more for free Standard shipping.
              </>
            )}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: p.ghost }} aria-hidden="true">
            <motion.div className="h-full rounded-full" style={{ background: p.accent }} initial={reduce ? false : { width: 0 }} animate={{ width: `${Math.min(100, (subtotal / freeOver) * 100)}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="min-w-0 rounded-xl border p-4 sm:p-5" style={{ borderColor: p.line, background: p.card }}>
            <form noValidate onSubmit={estimate} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
              <div className="min-w-0">
                <label htmlFor={`${uid}-country`} className="mb-1.5 block text-[12px]" style={{ color: p.muted }}>
                  Country
                </label>
                <div className="relative">
                  <select
                    id={`${uid}-country`}
                    value={code}
                    onChange={(e) => (setCode(e.target.value), setTried(false), setResult(null))}
                    className="h-11 w-full appearance-none rounded-xl border pr-9 pl-3.5 text-[14px] outline-none focus:border-current"
                    style={{ background: p.field, color: p.title, borderColor: p.line }}
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <svg className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={p.muted} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
              </div>
              <div className="min-w-0">
                <label htmlFor={`${uid}-postal`} className="mb-1.5 block text-[12px]" style={{ color: p.muted }}>
                  {country.postalLabel}
                </label>
                <input
                  ref={inputRef}
                  id={`${uid}-postal`}
                  value={postal}
                  onChange={(e) => setPostal(e.target.value)}
                  placeholder={country.placeholder}
                  autoComplete="postal-code"
                  aria-invalid={!!err}
                  aria-describedby={err ? `${uid}-err` : undefined}
                  className="h-11 w-full rounded-xl border px-3.5 text-[14px] uppercase outline-none placeholder:normal-case placeholder:opacity-60 focus:border-current"
                  style={{ background: p.field, color: p.title, borderColor: err ? p.error : p.line }}
                />
              </div>
              <button type="submit" disabled={loading} className="inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold disabled:opacity-80" style={{ background: p.buttonBg, color: p.buttonText }}>
                {loading ? <motion.span className="size-4 rounded-full border-2 border-current border-t-transparent" animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} aria-hidden="true" /> : null}
                {loading ? "Checking…" : result ? "Update" : "Estimate"}
              </button>
            </form>
            <AnimatePresence initial={false}>
              {err ? (
                <motion.p id={`${uid}-err`} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden text-[12px]" style={{ color: p.error }}>
                  <span className="block pt-2">{err}</span>
                </motion.p>
              ) : null}
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              {result ? (
                <motion.div key={result.country.code + result.postal} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="mt-4">
                  <p className="mb-2.5 text-[12px]" style={{ color: p.muted }}>
                    Shipping to <span style={{ color: p.title }}>{result.postal}</span>, {result.country.name}
                    {result.remote ? <span style={{ color: p.amber }}> · remote area, +{currency}15 and a little longer</span> : null}
                  </p>
                  <LayoutGroup id={`${uid}-opts`}>
                    <div role="radiogroup" aria-label="Delivery options" className="flex flex-col gap-2">
                      {options.map((o, i) => {
                        const on = chosen?.id === o.id;
                        const days = o.days[0] === o.days[1] ? (o.id === "pickup" ? "Ready tomorrow" : "Tomorrow") : `${o.days[0]}–${o.days[1]} business days`;
                        return (
                          <motion.button
                            key={o.id}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => pick(o)}
                            initial={reduce ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: reduce ? 0 : i * 0.06 }}
                            className="relative flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left"
                            style={{ borderColor: on ? p.accent : p.line }}
                          >
                            {on ? <motion.span layoutId="opt-bg" className="absolute inset-0 rounded-xl" style={{ background: p.accentSoft }} transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
                            <span className="relative grid size-9 shrink-0 place-items-center rounded-full" style={{ background: p.ghost, color: on ? p.accent : p.title }}>
                              <Icon id={o.id} />
                            </span>
                            <span className="relative min-w-0 flex-1">
                              <span className="block text-[14px] font-medium" style={{ color: p.title }}>
                                {o.label}
                              </span>
                              <span className="block truncate text-[12px]" style={{ color: p.muted }}>
                                {days}
                                {o.note ? ` · ${o.note}` : ""}
                              </span>
                            </span>
                            <span className="relative text-[14px] font-semibold tabular-nums" style={{ color: o.price === 0 ? p.accent : p.title }}>
                              {money(o.price, currency)}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </LayoutGroup>
                </motion.div>
              ) : (
                <motion.p key="hint" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 text-[13px]">
                  We ship to {countries.length} countries. Remote areas may take a little longer.
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div className="min-w-0 rounded-xl border p-4 sm:p-5" style={{ borderColor: p.line, background: p.card }} aria-live="polite">
            <p className="text-[12px] font-medium tracking-[0.14em] uppercase" style={{ color: p.muted }}>
              Delivery estimate
            </p>
            <AnimatePresence mode="wait" initial={false}>
              {result && chosen ? (
                <motion.div key={chosen.id + result.postal} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mt-3">
                  <div className="mb-4 flex items-baseline justify-between gap-3">
                    <span className="text-[18px] font-semibold" style={{ color: p.title }}>
                      {chosen.label}
                    </span>
                    <span className="text-[18px] font-semibold tabular-nums" style={{ color: chosen.price === 0 ? p.accent : p.title }}>
                      {money(chosen.price, currency)}
                    </span>
                  </div>
                  <Timeline option={chosen} start={result.start} p={p} />
                  {chosen.id === "pickup" ? (
                    <p className="mt-4 rounded-xl px-3 py-2.5 text-[12px] leading-relaxed" style={{ background: p.ghost }}>
                      {store.name}, {store.address}. Bring your order email and an ID.
                    </p>
                  ) : (
                    <p className="mt-4 text-[12px] leading-relaxed" style={{ color: p.muted }}>
                      Estimates exclude weekends and public holidays. You’ll get tracking as soon as your order ships.
                    </p>
                  )}
                </motion.div>
              ) : (
                <motion.div key="empty" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 flex flex-col items-start gap-3">
                  <span className="grid size-10 place-items-center rounded-full" style={{ background: p.ghost, color: p.title }}>
                    <Icon id="standard" />
                  </span>
                  <p className="text-[14px] leading-relaxed">Enter your {country.postalLabel} to see delivery dates for every option.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ShippingEstimator;
