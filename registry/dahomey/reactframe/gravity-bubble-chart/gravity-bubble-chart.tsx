"use client";

/**
 * Gravity Bubble Chart, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface GravityItem {
  label: string;
  value: number;
  /** Index into groups. */
  group: number;
}

export interface GravityBubbleChartProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  items?: GravityItem[];
  groups?: string[];
  /** How strongly the pointer pulls on the bubbles. 0 turns it off. */
  pull?: number;
  /** Height of the plot, in px. */
  height?: number;
  /** Word after the value in the readout. */
  unit?: string;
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
    blue: "var(--primary)",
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
    blue: "var(--primary)",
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
          tabIndex={i === value ? 0 : -1}
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
              return;
            event.preventDefault();
            const next =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? options.length - 1
                  : (i +
                      (event.key === "ArrowRight" ? 1 : -1) +
                      options.length) %
                    options.length;
            onChange(next);
            event.currentTarget.parentElement
              ?.querySelectorAll<HTMLButtonElement>("button")
              [next]?.focus();
          }}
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

const GROUPS = ["Engineering", "Design", "Support"];

const ITEMS: GravityItem[] = [
  { label: "Search", value: 420, group: 0 },
  { label: "Billing", value: 310, group: 0 },
  { label: "Sync", value: 268, group: 0 },
  { label: "API", value: 232, group: 0 },
  { label: "Auth", value: 174, group: 0 },
  { label: "Exports", value: 118, group: 0 },
  { label: "Alerts", value: 92, group: 0 },
  { label: "Cache", value: 64, group: 0 },
  { label: "Brand", value: 286, group: 1 },
  { label: "Mobile", value: 244, group: 1 },
  { label: "Icons", value: 136, group: 1 },
  { label: "Motion", value: 108, group: 1 },
  { label: "Research", value: 196, group: 1 },
  { label: "Forms", value: 72, group: 1 },
  { label: "Tickets", value: 348, group: 2 },
  { label: "Docs", value: 212, group: 2 },
  { label: "Calls", value: 158, group: 2 },
  { label: "Macros", value: 84, group: 2 },
  { label: "Forum", value: 66, group: 2 },
];

const FORMAT = (n: number) => Math.round(n).toLocaleString("en-US");
const MODES = ["Together", "By team"];
const PAD = 3;

interface Spot {
  x: number;
  y: number;
}

/** Bubble sizes that fill a fixed share of the plot, so they scale with the space they get. */
function sizes(items: GravityItem[], width: number, height: number) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const area = items.reduce((n, i) => n + i.value / max, 0) * Math.PI;
  const scale = Math.min(
    height * 0.21,
    Math.sqrt((width * height * 0.36) / Math.max(1, area)),
  );
  return items.map((i) => Math.max(7, scale * Math.sqrt(i.value / max)));
}

/**
 * Where each bubble comes to rest. Only arithmetic and square roots, which every engine
 * computes the same, so the server and the browser start from identical positions.
 */
function settle(
  radii: number[],
  targets: Spot[],
  width: number,
  height: number,
) {
  let state = 17;
  const jitter = () => {
    state = (state * 9301 + 49297) % 233280;
    return (state / 233280 - 0.5) * 90;
  };
  const spots = targets.map((t) => ({ x: t.x + jitter(), y: t.y + jitter() }));
  for (let step = 0; step < 400; step++) {
    spots.forEach((s, i) => {
      if (step < 320) {
        s.x += (targets[i].x - s.x) * 0.05;
        s.y += (targets[i].y - s.y) * 0.05;
      }
    });
    for (let i = 0; i < spots.length; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        const dx = spots[j].x - spots[i].x;
        const dy = spots[j].y - spots[i].y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        const gap = radii[i] + radii[j] + PAD;
        if (distance < gap) {
          const push = (gap - distance) / distance / 2;
          spots[i].x -= dx * push;
          spots[i].y -= dy * push;
          spots[j].x += dx * push;
          spots[j].y += dy * push;
        }
      }
    }
    spots.forEach((s, i) => {
      const r = radii[i] + 1;
      s.x = Math.min(width - r, Math.max(r, s.x));
      s.y = Math.min(height - r, Math.max(r, s.y));
    });
  }
  return spots.map((s) => ({
    x: Math.round(s.x * 100) / 100,
    y: Math.round(s.y * 100) / 100,
  }));
}

export function GravityBubbleChart({
  theme: themeProp,
  title = "Where the hours went",
  subtitle = "Every bubble is a project. Move the pointer to pull them around.",
  items: suppliedItems = ITEMS,
  groups = GROUPS,
  pull = 1,
  height: requestedHeight = 300,
  unit = "hours",
  formatValue = FORMAT,
  className,
  style,
  ...props
}: GravityBubbleChartProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const height = Number.isFinite(requestedHeight)
    ? Math.max(180, Math.min(600, requestedHeight))
    : 300;
  const items = React.useMemo(
    () =>
      suppliedItems.filter(
        (item, index) =>
          Number.isFinite(item.value) &&
          item.value > 0 &&
          Number.isInteger(item.group) &&
          item.group >= 0 &&
          item.group < groups.length &&
          suppliedItems.findIndex((other) => other.label === item.label) ===
            index,
      ),
    [suppliedItems, groups.length],
  );

  const reduce = useReducedMotion();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef);
  const nodeRefs = React.useRef<(SVGGElement | null)[]>([]);
  const start = React.useRef<() => void>(() => {});
  const pointer = React.useRef<Spot | null>(null);
  const [mode, setMode] = React.useState(0);
  const [active, setActive] = React.useState<number | null>(null);

  const radii = React.useMemo(
    () => sizes(items, width, height),
    [items, width, height],
  );
  const homes = React.useMemo(() => {
    const together = items.map(() => ({ x: width / 2, y: height / 2 }));
    const apart = items.map((item) => ({
      x: ((item.group + 0.5) / Math.max(1, groups.length)) * width,
      y: height / 2 + 8,
    }));
    return [
      settle(radii, together, width, height),
      settle(radii, apart, width, height),
    ];
  }, [items, groups.length, radii, width, height]);
  const home = homes[mode];

  const motion = React.useRef(
    home.map((h) => ({ x: h.x, y: h.y, vx: 0, vy: 0 })),
  );

  // Bubbles spring to their resting spots, shoulder each other out of the way, and lean toward the pointer.
  React.useEffect(() => {
    let raf = 0;
    let prev = 0;
    const place = () =>
      motion.current.forEach((m, i) => {
        nodeRefs.current[i]?.setAttribute(
          "transform",
          `translate(${m.x.toFixed(2)} ${m.y.toFixed(2)})`,
        );
      });
    const frame = (now: number) => {
      const dt = Math.min(0.033, prev ? (now - prev) / 1000 : 1 / 60);
      prev = now;
      const list = motion.current;
      const target = pointer.current;
      let busy = target !== null;
      list.forEach((m, i) => {
        const h = home[i];
        let ax = (h.x - m.x) * 26 - m.vx * 8;
        let ay = (h.y - m.y) * 26 - m.vy * 8;
        if (target) {
          const dx = target.x - m.x;
          const dy = target.y - m.y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;
          if (distance < 240) {
            const force = (1 - distance / 240) * 1500 * pull;
            ax += (dx / distance) * force;
            ay += (dy / distance) * force;
          }
        }
        m.vx += ax * dt;
        m.vy += ay * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
      });
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const dx = list[j].x - list[i].x;
            const dy = list[j].y - list[i].y;
            const distance = Math.sqrt(dx * dx + dy * dy) || 1;
            const gap = radii[i] + radii[j] + PAD;
            if (distance < gap) {
              const push = ((gap - distance) / distance) * 0.5;
              list[i].x -= dx * push;
              list[i].y -= dy * push;
              list[j].x += dx * push;
              list[j].y += dy * push;
            }
          }
        }
      }
      list.forEach((m, i) => {
        const h = home[i];
        const r = radii[i] + 1;
        m.x = Math.min(width - r, Math.max(r, m.x));
        m.y = Math.min(height - r, Math.max(r, m.y));
        const still =
          Math.abs(h.x - m.x) < 0.25 &&
          Math.abs(h.y - m.y) < 0.25 &&
          Math.abs(m.vx) < 2 &&
          Math.abs(m.vy) < 2;
        if (!still) busy = true;
      });
      if (!busy) {
        // Every bubble is home, so land it exactly and let the loop rest.
        list.forEach((m, i) => {
          m.x = home[i].x;
          m.y = home[i].y;
          m.vx = 0;
          m.vy = 0;
        });
      }
      place();
      if (busy && !document.hidden) raf = requestAnimationFrame(frame);
      else {
        raf = 0;
        prev = 0;
      }
    };
    start.current = () => {
      if (reduce) {
        motion.current = home.map((h) => ({ ...h, vx: 0, vy: 0 }));
        place();
      } else if (!raf) raf = requestAnimationFrame(frame);
    };
    if (motion.current.length !== home.length) {
      motion.current = home.map((h) => ({ ...h, vx: 0, vy: 0 }));
    }
    const resume = () => {
      if (!document.hidden) start.current();
    };
    document.addEventListener("visibilitychange", resume);
    start.current();
    return () => {
      document.removeEventListener("visibilitychange", resume);
      cancelAnimationFrame(raf);
      raf = 0;
    };
  }, [home, radii, width, height, pull, reduce]);

  const fills = [pal.accent, pal.blue, pal.sub];
  const total = items.reduce((n, i) => n + i.value, 0);
  const largest = items.reduce(
    (best, i) => (i.value > best.value ? i : best),
    items[0] ?? { label: "—", value: 0, group: 0 },
  );
  const sums = groups.map((_, g) =>
    items.filter((i) => i.group === g).reduce((n, i) => n + i.value, 0),
  );
  const topGroup = sums.indexOf(Math.max(0, ...sums));
  const item = active === null ? null : items[active];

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
        <div className="flex flex-wrap gap-x-7 gap-y-3">
          <Stat value={formatValue(total)} label={`Total ${unit}`} pal={pal} />
          <Stat value={largest.label} label="Biggest project" pal={pal} />
          <Stat
            value={total > 0 ? (groups[topGroup] ?? "—") : "—"}
            label="Busiest team"
            pal={pal}
          />
        </div>
      </div>

      {!items.length ? (
        <p className="py-16 text-center text-sm" style={{ color: pal.sub }}>
          No data available.
        </p>
      ) : (
        <div
          ref={boxRef}
          className="relative mt-4 touch-pan-y"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse" || !pull) return;
            const r = e.currentTarget.getBoundingClientRect();
            pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top };
            start.current();
          }}
          onPointerLeave={() => {
            pointer.current = null;
            setActive(null);
            start.current();
          }}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="block w-full"
            style={{ height }}
            role="group"
            aria-label={`${formatValue(total)} ${unit}. Largest: ${largest.label}, ${formatValue(largest.value)}.`}
          >
            {groups.map((g, i) => (
              <text
                key={g}
                x={((i + 0.5) / groups.length) * width}
                y="11"
                textAnchor="middle"
                fontSize="12"
                fontWeight="510"
                fill={pal.sub}
                className="motion-safe:transition-opacity motion-safe:duration-300"
                style={{ opacity: mode === 1 ? 1 : 0 }}
              >
                {g}
              </text>
            ))}
            {items.map((b, i) => {
              const r = radii[i];
              const on = active === i;
              return (
                <g
                  key={b.label}
                  role="button"
                  tabIndex={0}
                  aria-label={`${b.label}, ${groups[b.group]}, ${formatValue(b.value)} ${unit}`}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(i)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setActive(null);
                      return;
                    }
                    if (["Enter", " "].includes(event.key)) {
                      event.preventDefault();
                      setActive(i);
                      return;
                    }
                    if (
                      !["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                        event.key,
                      )
                    )
                      return;
                    event.preventDefault();
                    const next =
                      event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? items.length - 1
                          : (i +
                              (event.key === "ArrowRight" ? 1 : -1) +
                              items.length) %
                            items.length;
                    nodeRefs.current[next]?.focus();
                  }}
                  ref={(el) => {
                    nodeRefs.current[i] = el;
                  }}
                  transform={`translate(${home[i].x} ${home[i].y})`}
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                >
                  <circle
                    r={r}
                    fill={fills[b.group % fills.length]}
                    fillOpacity={active !== null && !on ? 0.45 : 0.9}
                    stroke={on ? pal.text : "none"}
                    className="motion-safe:transition-[fill-opacity] motion-safe:duration-150"
                  />
                  {r > b.label.length * 3.3 + 3 && (
                    <text
                      y="4"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="510"
                      fill="var(--surface-1)"
                      pointerEvents="none"
                    >
                      {b.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {item && active !== null && (
            <Tip x={width / 2} y={42} width={width} pal={pal}>
              <span className="font-[510]" style={{ color: pal.text }}>
                {formatValue(item.value)} {unit}
              </span>{" "}
              on {item.label}, {groups[item.group]}
            </Tip>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Pills
          label="Layout"
          options={MODES}
          value={mode}
          onChange={setMode}
          pal={pal}
        />
        <div
          className="flex items-center gap-3 text-[12px]"
          style={{ color: pal.sub }}
        >
          {groups.map((g, i) => (
            <span key={g} className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ background: fills[i % fills.length] }}
              />
              {g}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
