/*
 * KPI tile: a key figure with its change over the previous period and its recent trend.
 * The value counts up once in view (still under reduced motion); the change is computed from
 * `previous` or given; `invert` is for figures where lower is better (churn, response time).
 */
"use client";

import { animate } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { type ValueFormat, delta as computeDelta, formatPercent, formatValue } from "./chart-core";
import { useEntrance, usePrefersReducedMotion } from "./chart-frame";
import { Sparkline } from "./sparkline";

export type KpiTileProps = {
  /** Name of the figure (« Revenus »). */
  label: string;
  value: number;
  /** Value of the previous period: the change is computed from it. */
  previous?: number;
  /** The change as a ratio (0.12 = +12 %), when you already have it. Wins over `previous`. */
  change?: number;
  /** Lower is better: a fall reads as good news. */
  invert?: boolean;
  /** Recent values, oldest first, drawn as a sparkline. */
  trend?: number[];
  format?: ValueFormat;
  /** Text after the change. Default « vs période précédente ». */
  hint?: string;
  /** An icon in the top right corner. */
  icon?: React.ReactNode;
  /** Count up from zero when the tile enters the view. Default true. */
  countUp?: boolean;
  locale?: string;
  className?: string;
};

export function KpiTile({
  label,
  value,
  previous,
  change,
  invert = false,
  trend,
  format,
  hint,
  icon,
  countUp = true,
  locale = "fr-FR",
  className,
}: KpiTileProps) {
  const fr = locale.startsWith("fr");
  const ref = React.useRef<HTMLDivElement>(null);
  const entrance = useEntrance(ref);
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = React.useState<number | null>(null);
  const run = countUp && entrance.animate && !reduced;

  // Start from zero before the first paint, so the tile does not show the value then drop to 0.
  React.useLayoutEffect(() => {
    if (run) setShown(0); // eslint-disable-line react-hooks/set-state-in-effect -- after hydration, before paint
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, at mount
  }, []);

  React.useEffect(() => {
    if (!run || !entrance.shown) return;
    const controls = animate(0, value, { duration: 1.1, ease: [0.22, 1, 0.36, 1], onUpdate: setShown, onComplete: () => setShown(null) });
    return () => controls.stop();
  }, [run, entrance.shown, value]);

  const d = change !== undefined ? { ratio: change, direction: Math.abs(change) < 0.0005 ? "flat" : change > 0 ? "up" : "down" } : computeDelta(value, previous);
  const good = d && d.direction !== "flat" ? (d.direction === "up") !== invert : null;
  const final = formatValue(value, format);
  const decimals = typeof format === "object" && format.decimals !== undefined ? format.decimals : Number.isInteger(value) ? 0 : undefined;
  const display = shown === null ? final : formatValue(Number.isInteger(value) ? Math.round(shown) : shown, typeof format === "function" ? format : { ...format, decimals });
  const changeText = d ? `${d.ratio > 0 ? "+" : d.ratio < 0 ? "−" : ""}${formatPercent(Math.abs(d.ratio), 1, locale)}` : null;
  const hintText = hint ?? (fr ? "vs période précédente" : "vs previous period");
  const srChange = d
    ? fr
      ? `${d.direction === "up" ? "en hausse" : d.direction === "down" ? "en baisse" : "stable"} de ${formatPercent(Math.abs(d.ratio), 1, locale)} ${hintText}`
      : `${d.direction === "up" ? "up" : d.direction === "down" ? "down" : "flat"} ${formatPercent(Math.abs(d.ratio), 1, locale)} ${hintText}`
    : "";

  return (
    <div ref={ref} data-slot="kpi-tile" className={cn("flex min-w-0 flex-col rounded-xl bg-card p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] text-muted-foreground">{label}</p>
        {icon && <span className="flex size-4 items-center justify-center text-muted-foreground [&_svg]:size-4">{icon}</span>}
      </div>
      <p className="mt-1.5 text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
        <span aria-hidden="true">{display}</span>
        <span className="sr-only">
          {final}
          {srChange && `, ${srChange}`}
        </span>
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]" aria-hidden="true">
        {changeText && d && (
          <span
            className="inline-flex h-5 items-center gap-1 rounded-[5px] px-1.5 font-mono text-[11.5px] font-medium tabular-nums"
            style={
              good === true
                ? { color: "color-mix(in srgb, var(--primary) 78%, var(--foreground))", background: "color-mix(in srgb, var(--primary) 15%, transparent)" }
                : { color: "var(--muted-foreground)", background: "color-mix(in srgb, var(--foreground) 7%, transparent)" }
            }
          >
            <Arrow direction={d.direction as "up" | "down" | "flat"} />
            {changeText}
          </span>
        )}
        {changeText && <span className="text-muted-foreground">{hintText}</span>}
      </div>
      {trend && trend.length > 1 && <Sparkline values={trend} className="mt-4 h-10 w-full" />}
    </div>
  );
}

function Arrow({ direction }: { direction: "up" | "down" | "flat" }) {
  if (direction === "flat")
    return (
      <svg viewBox="0 0 10 10" className="size-2.5" aria-hidden="true">
        <path d="M2 5h6" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
      </svg>
    );
  return (
    <svg viewBox="0 0 10 10" className={cn("size-2.5", direction === "down" && "rotate-180")} aria-hidden="true">
      <path d="M5 8.5V1.8M2 4.6 5 1.6l3 3" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
