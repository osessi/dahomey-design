/*
 * Shared pieces of the Dahomey learning family: the controllable-state hook, the class names of
 * buttons, fields and popups, the rosette, a progress meter, a segmented control and the icons.
 * Icons are drawn on a 16 px grid, 1.5 px strokes, round caps.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------- state */

/** A value that is controlled when `value` is given and kept inside otherwise. `onChange` fires either way. */
export function useControllableState<T>(value: T | undefined, defaultValue: T | (() => T), onChange?: (value: T) => void) {
  const [inner, setInner] = React.useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const latest = React.useRef(current);
  React.useLayoutEffect(() => {
    latest.current = current;
  });
  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(latest.current) : next;
      if (Object.is(resolved, latest.current)) return;
      latest.current = resolved;
      if (!controlled) setInner(resolved);
      onChange?.(resolved);
    },
    [controlled, onChange],
  );
  return [current, set] as const;
}

/* -------------------------------------------------------------- classes */

export const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

const BUTTON_BASE =
  "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-[background-color,color,scale] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 motion-reduce:transition-none [&_svg]:shrink-0";

export const PRIMARY = cn(BUTTON_BASE, FOCUS, "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]");
export const SECONDARY = cn(BUTTON_BASE, FOCUS, "bg-surface-2 text-foreground hover:bg-surface-3");
export const GHOST = cn(BUTTON_BASE, FOCUS, "px-2 text-muted-foreground hover:bg-surface-2 hover:text-foreground");

/** The field surface of Dahomey inputs: a translucent tone, no border, crisp focus ring. */
export const FIELD =
  "h-9 w-full min-w-0 rounded-md bg-input/60 px-3 text-[13px] text-foreground outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:bg-input focus-visible:bg-input focus-visible:inset-ring-1 focus-visible:inset-ring-ring aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const LABEL = "text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase";

/** A quiet pill: tinted, no border. */
export const PILL = "inline-flex h-5 items-center gap-1 rounded-full bg-surface-2 px-2 text-[11px] font-medium whitespace-nowrap text-muted-foreground";

/** A tone for a status: the colour at 16 % behind its text. */
export function tone(color: string): React.CSSProperties {
  return { color: `color-mix(in oklab, ${color}, var(--foreground) 38%)`, backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)` };
}

/* ------------------------------------------------------------- feedback */

/** A visually hidden polite live region; set `message` to announce it. */
export function LiveRegion({ message }: { message: string }) {
  return (
    <span role="status" aria-live="polite" className="sr-only">
      {message}
    </span>
  );
}

function rosettePath() {
  const LOBES = 8;
  const r = (n: number) => Math.round(n * 100) / 100;
  const point = (i: number) => {
    const a = ((i + 0.5) * 2 * Math.PI) / LOBES - Math.PI / 2;
    return `${r(12 + 9.6 * Math.cos(a))} ${r(12 + 9.6 * Math.sin(a))}`;
  };
  let d = `M${point(0)}`;
  for (let i = 1; i <= LOBES; i++) d += `A4 4 0 0 1 ${point(i)}`;
  return `${d}Z`;
}
export const ROSETTE_PATH = rosettePath();

/** The Dahomey confirmation mark: an eight-lobe rosette in --primary, its check drawn in. */
export function Rosette({ size = 16, animate = false, className, color = "var(--primary)" }: { size?: number; animate?: boolean; className?: string; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0 overflow-visible", animate && "dh-lms-rosette", className)}>
      {animate && (
        <style>{`.dh-lms-rosette{animation:dh-lms-ros .5s cubic-bezier(.2,1.4,.4,1) both}.dh-lms-rosette path+path{stroke-dasharray:1;stroke-dashoffset:1;animation:dh-lms-chk .35s ease-out .25s forwards}@keyframes dh-lms-ros{from{opacity:0;transform:scale(.4) rotate(-50deg)}}@keyframes dh-lms-chk{to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){.dh-lms-rosette,.dh-lms-rosette path+path{animation:none;stroke-dashoffset:0}}`}</style>
      )}
      <path d={ROSETTE_PATH} fill={color} style={{ transformOrigin: "12px 12px" }} />
      <path d="M7.7 12.4l2.9 2.9 5.7-6.1" pathLength={1} fill="none" stroke="var(--primary-foreground)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A ring that fills with a ratio; the rosette once it is full. Decorative: say the value in text next to it. */
export function ProgressRing({ ratio, size = 16, className }: { ratio: number; size?: number; className?: string }) {
  if (ratio >= 1) return <Rosette size={size} className={className} />;
  const r = 5.4;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 14 14" width={size} height={size} aria-hidden="true" className={cn("shrink-0 -rotate-90", className)}>
      <circle cx="7" cy="7" r={r} fill="none" stroke="color-mix(in oklab, var(--muted-foreground) 30%, transparent)" strokeWidth="1.6" />
      {ratio > 0 && <circle cx="7" cy="7" r={r} fill="none" stroke="var(--brand-2)" strokeWidth="1.6" strokeLinecap="round" strokeDasharray={`${c * ratio} ${c}`} />}
    </svg>
  );
}

/** A thin bar for a ratio, its fill in --primary. */
export function Meter({ ratio, label, className }: { ratio: number; label: string; className?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={`${pct} %`} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-3", className)}>
      <div className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${pct}%` }} />
    </div>
  );
}

/** A small segmented control: one choice among a few, as radio buttons with arrows to move. */
export function Segmented<V extends string>({ value, options, onValueChange, label, className }: { value: V; options: { value: V; label: string; count?: number }[]; onValueChange: (v: V) => void; label: string; className?: string }) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex h-8 max-w-full shrink-0 items-center gap-0.5 overflow-x-auto rounded-md bg-surface-2 p-0.5 [scrollbar-width:none]", className)}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onValueChange(o.value)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (i + step + options.length) % options.length;
              onValueChange(options[next].value);
              refs.current[next]?.focus();
            }}
            className={cn(
              FOCUS,
              "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[5px] px-2.5 text-[12px] font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground motion-reduce:transition-none",
              on && "bg-surface-1 text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12)]",
            )}
          >
            {o.label}
            {o.count !== undefined && <span className="font-mono text-[11px] font-normal text-muted-foreground">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------- icons */

type IconProps = { className?: string };
const svg = (path: React.ReactNode) =>
  function LmsIcon({ className }: IconProps) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-4", className)}>
        {path}
      </svg>
    );
  };

export const Icon = {
  chevronDown: svg(<path d="m4 6 4 4 4-4" />),
  chevronRight: svg(<path d="m6 4 4 4-4 4" />),
  search: svg(
    <>
      <circle cx="7" cy="7" r="4.25" />
      <path d="m10.25 10.25 3 3" />
    </>,
  ),
  download: svg(<path d="M8 2.5v8M5 7.5l3 3 3-3M2.5 10v1.5a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V10" />),
  lock: svg(
    <>
      <rect x="3" y="7" width="10" height="7" rx="1.75" />
      <path d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2" />
    </>,
  ),
  file: svg(<path d="M9 1.75H4.5a1.25 1.25 0 0 0-1.25 1.25v10a1.25 1.25 0 0 0 1.25 1.25h7a1.25 1.25 0 0 0 1.25-1.25V5.5L9 1.75ZM9 1.75V5.5h3.75M5.75 8.75h4.5M5.75 11.25h3" />),
  warning: svg(<path d="M8 6v3M8 11.25h.01M6.9 2.6 1.9 11.4a1.25 1.25 0 0 0 1.1 1.85h10a1.25 1.25 0 0 0 1.1-1.85L9.1 2.6a1.25 1.25 0 0 0-2.2 0Z" />),
  ban: svg(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="m4 4 8 8" />
    </>,
  ),
  shield: svg(<path d="M8 1.75 2.75 3.75v4c0 3.1 2.2 5.4 5.25 6.5 3.05-1.1 5.25-3.4 5.25-6.5v-4L8 1.75Z" />),
  globe: svg(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M2.25 8h11.5M8 2.25c1.6 1.6 2.4 3.5 2.4 5.75S9.6 12.15 8 13.75C6.4 12.15 5.6 10.25 5.6 8S6.4 3.85 8 2.25Z" />
    </>,
  ),
  bell: svg(<path d="M4 11.25V7a4 4 0 0 1 8 0v4.25l1.25 1.25H2.75L4 11.25ZM6.5 14h3" />),
  pen: svg(<path d="M10.5 2.75 13.25 5.5 6 12.75 2.75 13.25 3.25 10 10.5 2.75Z" />),
  server: svg(
    <>
      <rect x="2.25" y="2.5" width="11.5" height="4.5" rx="1.25" />
      <rect x="2.25" y="9" width="11.5" height="4.5" rx="1.25" />
      <path d="M5 4.75h.01M5 11.25h.01" />
    </>,
  ),
  key: svg(
    <>
      <circle cx="5.25" cy="10.75" r="2.75" />
      <path d="m7.25 8.75 5.5-5.5M10.5 5.5l1.75 1.75" />
    </>,
  ),
  eye: svg(
    <>
      <path d="M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8Z" />
      <circle cx="8" cy="8" r="1.75" />
    </>,
  ),
  users: svg(
    <>
      <circle cx="6" cy="5.5" r="2.25" />
      <path d="M1.75 13c.4-2.2 2.1-3.5 4.25-3.5s3.85 1.3 4.25 3.5M10.5 3.5a2.25 2.25 0 0 1 0 4.25M12 9.75c1.2.45 2 1.55 2.25 3.25" />
    </>,
  ),
  arrowRight: svg(<path d="M3 8h10M9 4l4 4-4 4" />),
  close: svg(<path d="m4 4 8 8M12 4l-8 8" />),
  chevronLeft: svg(<path d="m10 4-4 4 4 4" />),
  arrowLeft: svg(<path d="M13 8H3M7 4 3 8l4 4" />),
  play: svg(<path d="M5 3.5v9l7.5-4.5L5 3.5Z" />),
  video: svg(
    <>
      <rect x="1.75" y="3.75" width="9" height="8.5" rx="1.75" />
      <path d="m10.75 7 3.5-2v6l-3.5-2" />
    </>,
  ),
  audio: svg(<path d="M2.75 10V8a5.25 5.25 0 0 1 10.5 0v2M2.75 10v1.5a1.25 1.25 0 0 0 1.25 1.25h1V9.25H4A1.25 1.25 0 0 0 2.75 10.5M13.25 10v1.5A1.25 1.25 0 0 1 12 12.75h-1V9.25h1a1.25 1.25 0 0 1 1.25 1.25" />),
  text: svg(<path d="M3 3.5h10M3 6.5h10M3 9.5h10M3 12.5h6" />),
  quiz: svg(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M6.4 6.3a1.7 1.7 0 0 1 3.25.6c0 1.1-1.65 1.4-1.65 2.4M8 11.2h.01" />
    </>,
  ),
  clock: svg(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M8 4.75V8l2.25 1.5" />
    </>,
  ),
  restart: svg(<path d="M2.75 4.25v3h3M3.2 9.75A5 5 0 1 0 4.1 4.6L2.75 7.25" />),
  fullscreen: svg(<path d="M2.75 6V2.75H6M10 2.75h3.25V6M13.25 10v3.25H10M6 13.25H2.75V10" />),
  exitFullscreen: svg(<path d="M6 2.75V6H2.75M13.25 6H10V2.75M10 13.25V10h3.25M2.75 10H6v3.25" />),
  list: svg(<path d="M5.5 4h7.75M5.5 8h7.75M5.5 12h7.75M2.75 4h.01M2.75 8h.01M2.75 12h.01" />),
  terminal: svg(
    <>
      <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="1.75" />
      <path d="m4.5 6.25 2 1.75-2 1.75M8.25 10h3" />
    </>,
  ),
  bulb: svg(<path d="M6 11.75h4M6.5 14h3M8 1.75a4.25 4.25 0 0 0-2.4 7.75c.4.3.65.75.65 1.25v1h3.5v-1c0-.5.25-.95.65-1.25A4.25 4.25 0 0 0 8 1.75Z" />),
  check: svg(<path d="m3.5 8.5 3 3 6-7" />),
  package: svg(<path d="M8 1.75 2.25 4.75v6.5L8 14.25l5.75-3v-6.5L8 1.75ZM2.25 4.75 8 7.75l5.75-3M8 7.75v6.5" />),
};

export type LmsIconName = keyof typeof Icon;
