"use client";

import { cn } from "@/lib/utils";

/** The thumb's diameter: the fill and the ticks follow its centre. */
const THUMB = 20;

/**
 * A native range input on a tinted track filled with --primary up to the thumb. Native, so the
 * arrows, Page Up/Down, Home/End and screen readers work as everywhere. Under it, the scale's
 * landmarks at their own positions. No gradient: the track and its fill are two flat bars.
 */
export function RangeSlider({
  id,
  min,
  max,
  step = 1,
  value,
  onChange,
  valueText,
  label,
  describedBy,
  ticks = [],
  className,
}: {
  id?: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  /** What a screen reader announces instead of the raw position. */
  valueText: string;
  /** Accessible name, when no <label> points at the input. */
  label?: string;
  describedBy?: string;
  ticks?: { at: number; label: string }[];
  className?: string;
}) {
  const share = max > min ? (Math.min(Math.max(value, min), max) - min) / (max - min) : 0;
  const at = (t: number) => `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${t})`;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="relative h-6">
        <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)]" />
        <span aria-hidden="true" className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-primary" style={{ width: at(share) }} />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-valuetext={valueText}
          aria-label={label}
          aria-describedby={describedBy}
          className="dh-range absolute inset-0 m-0 h-6 w-full cursor-pointer appearance-none bg-transparent"
        />
      </div>
      {ticks.length > 0 ? (
        <div aria-hidden="true" className="relative h-4">
          {ticks.map((tick, i) => {
            const first = i === 0;
            const last = i === ticks.length - 1;
            return (
              <span
                key={tick.label}
                className={cn("absolute top-0 font-mono text-[11px] text-muted-foreground tabular-nums", !first && !last && "-translate-x-1/2")}
                style={first ? { left: 0 } : last ? { right: 0 } : { left: at((tick.at - min) / (max - min)) }}
              >
                {tick.label}
              </span>
            );
          })}
        </div>
      ) : null}
      <style>{`.dh-range:focus{outline:none}.dh-range::-webkit-slider-runnable-track{background:transparent;height:24px}.dh-range::-moz-range-track{background:transparent}.dh-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:${THUMB}px;height:${THUMB}px;margin-top:2px;border-radius:999px;background:var(--foreground);box-shadow:0 0 0 5px var(--surface-1,var(--card)) inset,0 0 0 1px color-mix(in srgb,var(--foreground) 25%,transparent);transition:transform .2s cubic-bezier(.2,.8,.2,1)}.dh-range::-moz-range-thumb{width:${THUMB}px;height:${THUMB}px;border:0;border-radius:999px;background:var(--foreground);box-shadow:0 0 0 5px var(--surface-1,var(--card)) inset,0 0 0 1px color-mix(in srgb,var(--foreground) 25%,transparent)}.dh-range:hover::-webkit-slider-thumb,.dh-range:active::-webkit-slider-thumb{transform:scale(1.12)}.dh-range:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 5px var(--surface-1,var(--card)) inset,0 0 0 3px var(--ring)}.dh-range:focus-visible::-moz-range-thumb{box-shadow:0 0 0 5px var(--surface-1,var(--card)) inset,0 0 0 3px var(--ring)}@media (prefers-reduced-motion:reduce){.dh-range::-webkit-slider-thumb{transition:none}}`}</style>
    </div>
  );
}
