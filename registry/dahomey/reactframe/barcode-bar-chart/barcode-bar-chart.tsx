"use client";

/**
 * Barcode Bar Chart, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface BarcodeSlot {
  /** Read out on hover, e.g. "Tue 14:00". */
  label: string;
  value: number;
}

export type BarcodeMode = "barcode" | "bars";

export interface BarcodeBarChartProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  data?: BarcodeSlot[];
  /** Slots in each group, used for the labels underneath. */
  groupSize?: number;
  /** One label per group. */
  groups?: string[];
  defaultMode?: BarcodeMode;
  /** How much wider the bars get under the pointer. */
  lens?: number;
  /** Colour of the busiest slots. */
  color?: string;
  /** Height of the plot, in px. */
  height?: number;
  /** Words after the value in the readout. */
  unit?: [singular: string, plural: string];
  formatValue?: (value: number) => string;
}

const PALETTES = {
  dark: {
    card: "var(--background)",
    surface: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    tip: "var(--surface-2)",
    tipShadow: "var(--foreground) 40%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    chipOn: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    accent: "var(--brand-2)",
  },
  light: {
    card: "var(--surface-1)",
    surface: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    tip: "var(--surface-1)",
    tipShadow: "var(--foreground) 9%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    chipOn: "var(--surface-1)",
    accent: "var(--brand-2)",
  },
};

type Palette = (typeof PALETTES)["dark"];

const CARD_FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';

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

/** The chart is drawn at its real width, so its text stays the same size on a phone. */
function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = React.useState(700);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.max(240, Math.round(entry.contentRect.width))),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

function Stat({
  value,
  label,
  pal,
}: {
  value: string;
  label: string;
  pal: Palette;
}) {
  return (
    <div className="text-left sm:text-right">
      <p className="m-0 text-[18px] leading-[1.2] font-[510] tracking-[-0.018em] tabular-nums">
        {value}
      </p>
      <p
        className="m-0 mt-0.5 text-[12px] tracking-[-0.011em]"
        style={{ color: pal.sub }}
      >
        {label}
      </p>
    </div>
  );
}

function Pills({
  label,
  options,
  value,
  onChange,
  pal,
}: {
  label: string;
  options: string[];
  value: number;
  onChange: (index: number) => void;
  pal: Palette;
}) {
  return (
    <div
      className="flex rounded-full p-0.5"
      style={{ background: pal.chip }}
      role="radiogroup"
      aria-label={label}
    >
      {options.map((option, i) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={i === value}
          onClick={() => onChange(i)}
          className="h-7 cursor-pointer rounded-full px-3 text-[13px] font-[510] tracking-[-0.011em] transition-colors outline-none focus-visible:ring-2"
          style={{
            background: i === value ? pal.chipOn : "transparent",
            color: i === value ? pal.text : pal.sub,
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function Tip({
  x,
  y,
  width,
  pal,
  children,
}: {
  x: number;
  y: number;
  width: number;
  pal: Palette;
  children: React.ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg px-2.5 py-1.5 text-[12px] tracking-[-0.011em] whitespace-nowrap"
      style={{
        left: Math.max(110, Math.min(width - 110, x)),
        top: Math.max(0, y - 42),
        background: pal.tip,
        color: pal.sub,
        boxShadow: `inset 0 0 0 1px ${pal.border}, ${pal.tipShadow}`,
      }}
    >
      {children}
    </div>
  );
}

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_WEIGHT = [0.92, 1, 0.97, 0.88, 0.64, 0.16, 0.1];

/** A week of hours: busy working days, quiet nights, with integer noise so server and client agree. */
function makeWeek(): BarcodeSlot[] {
  let state = 41;
  return WEEK.flatMap((day, d) =>
    Array.from({ length: 24 }, (_, hour) => {
      state = (state * 9301 + 49297) % 233280;
      const noise = state / 233280;
      const away = Math.abs(hour - 14) / 7;
      const shape = Math.max(0.02, 1 - away * away);
      return {
        label: `${day} ${String(hour).padStart(2, "0")}:00`,
        value: Math.round(46 * DAY_WEIGHT[d] * shape * (0.55 + noise * 0.9)),
      };
    }),
  );
}

const DEFAULT_DATA = makeWeek();
const FORMAT = (n: number) => Math.round(n).toLocaleString("en-US");

export function BarcodeBarChart({
  theme: themeProp,
  title = "Deploys by hour",
  subtitle = "One line per hour. Point at the week to open it up.",
  data = DEFAULT_DATA,
  groupSize = 24,
  groups = WEEK,
  defaultMode = "barcode",
  lens = 3,
  color,
  height = 200,
  unit = ["deploy", "deploys"],
  formatValue = FORMAT,
  className,
  style,
  ...props
}: BarcodeBarChartProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const accent = color ?? pal.accent;
  const reduce = useReducedMotion();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef);
  const barRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const centre = React.useRef<number | null>(null);
  const start = React.useRef<() => void>(() => {});
  const [mode, setMode] = React.useState(defaultMode === "bars" ? 1 : 0);
  const [active, setActive] = React.useState<number | null>(null);

  // On a phone two hours share a line, so the lines stay wide enough to tell apart.
  const size = width < 520 ? 2 : 1;
  const slots = React.useMemo(() => {
    if (size === 1) return data;
    const merged: BarcodeSlot[] = [];
    for (let i = 0; i < data.length; i += size) {
      const part = data.slice(i, i + size);
      merged.push({
        label: part[0].label,
        value: part.reduce((n, s) => n + s.value, 0),
      });
    }
    return merged;
  }, [data, size]);

  const count = slots.length;
  const max = Math.max(1, ...slots.map((s) => s.value));
  const total = data.reduce((n, s) => n + s.value, 0);
  const busiest = data.reduce(
    (best, s) => (s.value > best.value ? s : best),
    data[0] ?? { label: "None", value: 0 },
  );
  const sums = groups.map((_, g) =>
    data
      .slice(g * groupSize, (g + 1) * groupSize)
      .reduce((n, s) => n + s.value, 0),
  );
  const topGroup = sums.indexOf(Math.max(0, ...sums));
  const slot = active === null ? null : slots[active];
  const asBars = mode === 1;

  // Bars ease toward their width from one loop that writes flex-grow directly and stops once it has settled.
  React.useEffect(() => {
    const grow = new Float32Array(count).fill(1);
    let raf = 0;
    const frame = () => {
      let moving = false;
      const c = centre.current;
      for (let i = 0; i < count; i++) {
        const d = c === null ? 9 : (i - c) / (count / 26);
        const goal = 1 + (reduce ? 0 : lens) * Math.exp(-d * d);
        const next = grow[i] + (goal - grow[i]) * 0.22;
        const settled = Math.abs(goal - next) < 0.004;
        grow[i] = settled ? goal : next;
        if (!settled) moving = true;
        const el = barRefs.current[i];
        if (el) el.style.flexGrow = grow[i].toFixed(3);
      }
      raf = moving ? requestAnimationFrame(frame) : 0;
    };
    start.current = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
  }, [count, lens, reduce]);

  const aim = (i: number | null) => {
    centre.current = i;
    setActive(i);
    start.current();
  };

  return (
    <section
      className={`w-full rounded-xl p-5 sm:p-6 ${className ?? ""}`}
      style={{
        background: pal.card,
        boxShadow: `inset 0 0 0 1px ${pal.border}`,
        color: pal.text,
        fontFamily: CARD_FONT,
        ...style,
      }}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div>
          <h3 className="m-0 text-[17px] leading-[1.33] font-[590] tracking-[-0.012em]">
            {title}
          </h3>
          <p
            className="m-0 mt-0.5 text-[13px] tracking-[-0.011em]"
            style={{ color: pal.sub }}
          >
            {subtitle}
          </p>
        </div>
        <div className="flex gap-7">
          <Stat value={formatValue(total)} label="This week" pal={pal} />
          <Stat value={busiest.label} label="Busiest hour" pal={pal} />
          <Stat value={groups[topGroup] ?? "—"} label="Busiest day" pal={pal} />
        </div>
      </div>

      {!count ? (
        <p className="py-16 text-center text-sm" style={{ color: pal.sub }}>
          No data available.
        </p>
      ) : (
        <div
          ref={boxRef}
          className="relative mt-5 rounded-lg outline-none focus-visible:ring-2"
          tabIndex={0}
          role="group"
          aria-label={`${title}. Use left and right arrow keys to read each slot.`}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const i = Math.floor(((e.clientX - r.left) / r.width) * count);
            aim(Math.max(0, Math.min(count - 1, i)));
          }}
          onPointerLeave={() => aim(null)}
          onBlur={() => aim(null)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            const dir = e.key === "ArrowRight" ? 1 : -1;
            aim(
              Math.max(
                0,
                Math.min(count - 1, (active ?? Math.floor(count / 2)) + dir),
              ),
            );
          }}
        >
          <div
            role="img"
            aria-label={`${formatValue(total)} ${unit[1]}. Busiest: ${busiest.label}, ${formatValue(busiest.value)}.`}
            className="flex items-end gap-px"
            style={{ height }}
          >
            {slots.map((s, i) => {
              const t = s.value / max;
              return (
                <span
                  key={s.label}
                  ref={(el) => {
                    barRefs.current[i] = el;
                  }}
                  className="block min-w-0 motion-safe:transition-[height,opacity] motion-safe:duration-500"
                  style={{
                    flex: "1 1 0",
                    height: asBars ? `${Math.max(2, t * 100)}%` : "100%",
                    background: active === i ? pal.soft : accent,
                    opacity:
                      active === i ? 1 : asBars ? 0.85 : 0.1 + t * t * 0.9,
                    transitionDelay: `${Math.round((i / count) * 220)}ms`,
                  }}
                />
              );
            })}
          </div>

          <div
            aria-hidden="true"
            className="mt-2 flex text-[11px]"
            style={{ color: pal.faint }}
          >
            {groups.map((g) => (
              <span key={g} className="min-w-0 flex-1">
                {g}
              </span>
            ))}
          </div>

          {slot && active !== null && (
            <Tip
              x={((active + 0.5) / count) * width}
              y={40}
              width={width}
              pal={pal}
            >
              <span className="font-[510]" style={{ color: pal.text }}>
                {formatValue(slot.value)} {unit[slot.value === 1 ? 0 : 1]}
              </span>{" "}
              on {slot.label}
            </Tip>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Pills
          label="Display"
          options={["Barcode", "Bars"]}
          value={mode}
          onChange={setMode}
          pal={pal}
        />
        <div
          className="flex items-center gap-[3px] text-[12px]"
          style={{ color: pal.sub }}
        >
          <span className="mr-1">Quiet</span>
          {[0.14, 0.3, 0.5, 0.75, 1].map((o) => (
            <span
              key={o}
              className="h-3 w-[3px]"
              style={{ background: accent, opacity: o }}
            />
          ))}
          <span className="ml-1">Busy</span>
        </div>
      </div>
    </section>
  );
}
