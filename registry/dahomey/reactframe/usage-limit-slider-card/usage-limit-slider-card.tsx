"use client";

/**
 * Usage Limit Slider Card, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface UsageLimitValue {
  limit: number;
  alerts: number[];
  atLimit: "pause" | "notify";
}

export interface UsageLimitSliderCardProps {
  spent?: number;
  forecast?: number;
  max?: number;
  day?: number;
  daysInMonth?: number;
  breakdown?: { label: string; amount: number; color: string }[];
  defaultValue?: UsageLimitValue;
  onSave?: (value: UsageLimitValue) => Promise<void> | void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", track: "color-mix(in srgb, var(--foreground) 7%, transparent)", well: "color-mix(in srgb, var(--foreground) 3.5%, transparent)", on: "var(--foreground)", onText: "var(--background)", accent: "var(--primary)", green: "var(--brand-3)", amber: "var(--primary)", red: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 42%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", track: "color-mix(in srgb, var(--foreground) 7%, transparent)", well: "color-mix(in srgb, var(--foreground) 3%, transparent)", on: "var(--foreground)", onText: "var(--background)", accent: "var(--primary)", green: "var(--brand-3)", amber: "var(--primary)", red: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)" },
};
const BREAKDOWN = [
  { label: "Compute", amount: 388, color: "var(--primary)" },
  { label: "Storage", amount: 142, color: "var(--brand-2)" },
  { label: "Bandwidth", amount: 74, color: "var(--brand-3)" },
  { label: "AI credits", amount: 38, color: "var(--primary)" },
];
const PRESETS = [500, 1000, 1500, 2000];
const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export function UsageLimitSliderCard({ spent = 642, forecast = 1180, max = 2500, day = 12, daysInMonth = 30, breakdown = BREAKDOWN, defaultValue = { limit: 1000, alerts: [50, 90], atLimit: "notify" }, onSave, theme: themeProp, className }: UsageLimitSliderCardProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [saved, setSaved] = React.useState(defaultValue);
  const [v, setV] = React.useState(defaultValue);
  const [dragging, setDragging] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "saving" | "saved">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const mv = useMotionValue(defaultValue.limit);
  const shown = useTransform(mv, (x) => money(x));
  React.useEffect(() => {
    const c = animate(mv, v.limit, { duration: dragging || reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [v.limit, mv, dragging, reduce]);
  React.useEffect(() => {
    if (status !== "saved") return;
    const t = setTimeout(() => setStatus("idle"), 1800);
    return () => clearTimeout(t);
  }, [status]);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const dirty = JSON.stringify(v) !== JSON.stringify(saved);
  const pct = (x: number) => `${Math.min(100, (x / max) * 100)}%`;
  const perDay = spent / day;
  const hitDay = v.limit > spent ? Math.ceil(v.limit / perDay) : day;
  const hits = v.limit < forecast;
  const usedOfLimit = v.limit ? spent / v.limit : 1;
  const tone = usedOfLimit >= 0.9 || v.limit <= spent ? p.red : hits ? p.amber : p.green;
  const save = () => {
    if (!dirty || status === "saving") return;
    setStatus("saving");
    const snap = v;
    const done = () => {
      setSaved(snap);
      setStatus("saved");
    };
    const r = onSave?.(snap);
    if (r instanceof Promise) r.then(done, () => setStatus("idle"));
    else timer.current = setTimeout(done, reduce ? 0 : 700);
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-2xl px-4 py-10 @[640px]:px-6">
        <div className="rounded-xl border p-5 @[560px]:p-6" style={{ background: p.card, borderColor: p.border }}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id={`${uid}-t`} className="m-0 text-[17px] font-semibold">
                Monthly spending limit
              </h2>
              <p className="m-0 mt-1 text-[13px]" style={{ color: p.muted }}>
                Day {day} of {daysInMonth} · {money(spent)} spent so far · on track for {money(forecast)}
              </p>
            </div>
            <div className="flex items-baseline gap-1.5 @[480px]:block @[480px]:text-right">
              <motion.p className="m-0 text-[28px] font-semibold tabular-nums tracking-[-0.02em]" aria-hidden="true">
                {shown}
              </motion.p>
              <p className="m-0 text-[12px]" style={{ color: p.faint }}>
                limit
              </p>
            </div>
          </div>

          {/* Slider */}
          <div className="relative mt-8 pt-6 pb-8">
            <div className="relative h-3 rounded-full" style={{ background: p.track }}>
              <div className="absolute inset-y-0 left-0 flex overflow-hidden rounded-full" style={{ width: pct(spent) }}>
                {breakdown.map((b) => (
                  <span key={b.label} className="h-full" style={{ width: `${(b.amount / spent) * 100}%`, background: b.color }} />
                ))}
              </div>
              <motion.div className="absolute inset-y-0 rounded-r-full" style={{ left: pct(spent), background: `repeating-linear-gradient(90deg, ${p.faint} 0 4px, transparent 4px 8px)`, opacity: 0.6 }} initial={false} animate={{ width: `calc(${pct(forecast)} - ${pct(spent)})` }} aria-hidden="true" />
              <motion.div className="absolute inset-y-0 left-0 rounded-full" style={{ boxShadow: `inset 0 0 0 1.5px ${tone}` }} initial={false} animate={{ width: pct(v.limit) }} transition={{ duration: dragging || reduce ? 0 : 0.3 }} aria-hidden="true" />
            </div>
            {/* markers */}
            <span className="absolute top-0 -translate-x-1/2 text-[11px] whitespace-nowrap tabular-nums" style={{ left: pct(spent), color: p.muted }} aria-hidden="true">
              {money(spent)} now
            </span>
            <span className="absolute -translate-x-1/2 text-[11px] whitespace-nowrap tabular-nums" style={{ left: pct(forecast), top: 44, color: p.faint }} aria-hidden="true">
              ↑ {money(forecast)} forecast
            </span>
            <motion.span className="pointer-events-none absolute top-[18px] h-7 w-7 -translate-x-1/2 rounded-full border-[3px] " style={{ background: p.on, borderColor: tone }} initial={false} animate={{ left: pct(v.limit), scale: dragging ? 1.15 : 1 }} transition={{ left: { duration: dragging || reduce ? 0 : 0.3 }, scale: { duration: 0.15 } }} aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={max}
              step={50}
              value={v.limit}
              onChange={(e) => setV((s) => ({ ...s, limit: Number(e.target.value) }))}
              onPointerDown={() => setDragging(true)}
              onPointerUp={() => setDragging(false)}
              onBlur={() => setDragging(false)}
              aria-labelledby={`${uid}-t`}
              aria-valuetext={`${money(v.limit)} a month${hits ? `, below the ${money(forecast)} forecast` : ""}`}
              className={cn("absolute inset-x-0 top-[14px] h-9 w-full cursor-grab appearance-none bg-transparent opacity-0 active:cursor-grabbing", focus)}
              style={ring}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {PRESETS.map((x) => (
              <button key={x} type="button" aria-pressed={v.limit === x} onClick={() => setV((s) => ({ ...s, limit: x }))} className={cn("h-7 cursor-pointer rounded-full border px-3 text-[12px] tabular-nums", focus)} style={{ borderColor: v.limit === x ? p.on : p.border, background: "transparent", color: v.limit === x ? p.text : p.muted, ...ring }}>
                {money(x)}
              </button>
            ))}
            <button type="button" onClick={() => setV((s) => ({ ...s, limit: Math.ceil((forecast * 1.2) / 50) * 50 }))} className={cn("h-7 cursor-pointer rounded-full border-0 px-3 text-[12px] font-medium", focus)} style={{ background: `color-mix(in srgb, ${p.accent} 13.3%, transparent)`, color: p.accent, ...ring }}>
              Forecast + 20%
            </button>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={hits ? (v.limit <= spent ? "over" : "hit") : "ok"} initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="m-0 mt-4 flex items-start gap-2 rounded-xl p-3 text-[13px] leading-[1.5]" style={{ background: `color-mix(in srgb, ${tone} 7.8%, transparent)`, color: tone }} role="status">
              <span aria-hidden="true">{hits ? "⚠" : "✓"}</span>
              <span>
                {v.limit <= spent
                  ? `You've already spent ${money(spent)}. A ${money(v.limit)} limit would ${v.atLimit === "pause" ? "pause services right away" : "trigger an alert right away"}.`
                  : hits
                    ? `At this pace you'll reach ${money(v.limit)} around Nov ${hitDay}, ${daysInMonth - hitDay} days before the month ends.`
                    : `Room to spare: the forecast is ${money(forecast)}, ${Math.round((1 - forecast / v.limit) * 100)}% under your limit.`}
              </span>
            </motion.p>
          </AnimatePresence>

          <div className="mt-6 grid grid-cols-1 gap-5 gap-x-10 border-t pt-5 @[560px]:grid-cols-[auto_minmax(0,1fr)]" style={{ borderColor: p.border }}>
            <fieldset className="m-0 border-0 p-0">
              <legend className="p-0 text-[13px] font-medium">Email me at</legend>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[50, 75, 90].map((a) => {
                  const on = v.alerts.includes(a);
                  return (
                    <label key={a} className="flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12.5px] tabular-nums has-[:focus-visible]:ring-2" style={{ borderColor: on ? p.accent : p.border, background: on ? `color-mix(in srgb, ${p.accent} 7.8%, transparent)` : "transparent", ...ring }}>
                      <input type="checkbox" checked={on} onChange={() => setV((s) => ({ ...s, alerts: on ? s.alerts.filter((x) => x !== a) : [...s.alerts, a].sort((x, y) => x - y) }))} className="h-3.5 w-3.5 cursor-pointer" style={{ accentColor: p.accent }} />
                      {a}%
                      <span style={{ color: p.faint }}>{money((v.limit * a) / 100)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <fieldset className="m-0 border-0 p-0">
              <legend className="p-0 text-[13px] font-medium">When the limit is reached</legend>
              <div className="mt-2.5 flex flex-col gap-1.5">
                {(
                  [
                    ["notify", "Notify me, keep things running"],
                    ["pause", "Pause paid services until next month"],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="flex cursor-pointer items-center gap-2 text-[13px] has-[:focus-visible]:underline" style={{ color: v.atLimit === k ? p.text : p.muted }}>
                    <input type="radio" name={`${uid}-at`} checked={v.atLimit === k} onChange={() => setV((s) => ({ ...s, atLimit: k }))} className="h-4 w-4 cursor-pointer" style={{ accentColor: k === "pause" ? p.red : p.on }} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="mt-5 rounded-xl p-3" style={{ background: p.well }}>
            <p className="m-0 text-[12px]" style={{ color: p.faint }}>
              This month so far
            </p>
            <ul className="m-0 mt-2 grid list-none grid-cols-2 gap-x-4 gap-y-1.5 p-0 @[480px]:grid-cols-4">
              {breakdown.map((b) => (
                <li key={b.label} className="flex items-center gap-2 text-[12.5px]">
                  <span className="h-2 w-2 shrink-0 rounded-sm" style={{ background: b.color }} />
                  <span className="truncate" style={{ color: p.muted }}>
                    {b.label}
                  </span>
                  <span className="ml-auto tabular-nums">{money(b.amount)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 flex items-center justify-end gap-2">
            <AnimatePresence>
              {status === "saved" && !dirty && (
                <motion.span key="ok" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} className="mr-auto text-[12.5px]" style={{ color: p.green }} role="status">
                  ✓ Limit saved
                </motion.span>
              )}
            </AnimatePresence>
            <button type="button" disabled={!dirty} onClick={() => setV(saved)} className={cn("h-9 cursor-pointer rounded-lg border bg-transparent px-3.5 text-[13px] disabled:opacity-40", focus)} style={{ borderColor: p.border, color: p.text, ...ring }}>
              Reset
            </button>
            <button type="button" disabled={!dirty || status === "saving"} onClick={save} className={cn("h-9 min-w-[96px] cursor-pointer rounded-lg border-0 px-3.5 text-[13px] font-medium disabled:opacity-40", focus)} style={{ background: p.on, color: p.onText, ...ring }}>
              {status === "saving" ? "Saving…" : "Save limit"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default UsageLimitSliderCard;
