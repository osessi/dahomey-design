"use client";

/**
 * Liquid Fill Bar Chart, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface LiquidBar {
  label: string;
  value: number;
  /** Full level. Defaults to 100. */
  max?: number;
  /** Word after the value in the readout, e.g. "GB". */
  unit?: string;
}

export interface LiquidView {
  label: string;
  bars: LiquidBar[];
}

export interface LiquidFillBarChartProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  /** Sets of levels to switch between. They should list the same bars in the same order. */
  views?: LiquidView[];
  /** Index of the view shown first. */
  defaultView?: number;
  /** A line across every bar, as a share of full, e.g. 0.85. Pass null to hide it. */
  warnAt?: number | null;
  /** Colour of the liquid. */
  color?: string;
  /** Height of the bars, in px. */
  height?: number;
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

const DEFAULT_VIEWS: LiquidView[] = [
  {
    label: "Today",
    bars: [
      { label: "Storage", value: 68, max: 100, unit: "GB" },
      { label: "Bandwidth", value: 412, max: 800, unit: "GB" },
      { label: "Builds", value: 74, max: 120, unit: "min" },
      { label: "Seats", value: 41, max: 50, unit: "seats" },
      { label: "API calls", value: 38, max: 100, unit: "k" },
      { label: "Emails", value: 22, max: 40, unit: "k" },
    ],
  },
  {
    label: "Peak",
    bars: [
      { label: "Storage", value: 91, max: 100, unit: "GB" },
      { label: "Bandwidth", value: 744, max: 800, unit: "GB" },
      { label: "Builds", value: 96, max: 120, unit: "min" },
      { label: "Seats", value: 47, max: 50, unit: "seats" },
      { label: "API calls", value: 83, max: 100, unit: "k" },
      { label: "Emails", value: 35, max: 40, unit: "k" },
    ],
  },
  {
    label: "Quiet",
    bars: [
      { label: "Storage", value: 61, max: 100, unit: "GB" },
      { label: "Bandwidth", value: 158, max: 800, unit: "GB" },
      { label: "Builds", value: 22, max: 120, unit: "min" },
      { label: "Seats", value: 19, max: 50, unit: "seats" },
      { label: "API calls", value: 12, max: 100, unit: "k" },
      { label: "Emails", value: 6, max: 40, unit: "k" },
    ],
  },
];

const GAP = 10;
const RADIUS = 12;
const STEPS = 10;
/** Both waves repeat every two seconds. */
const CYCLE = 2000;

const fill = (b: LiquidBar) => Math.min(1, b.value / (b.max ?? 100));

interface Surface {
  level: number;
  speed: number;
  slosh: number;
  sloshSpeed: number;
}

export function LiquidFillBarChart({
  theme: themeProp,
  title = "Plan usage",
  subtitle = "How full each limit is. Stir them with the pointer.",
  views = DEFAULT_VIEWS,
  defaultView = 0,
  warnAt = 0.85,
  color,
  height = 230,
  className,
  style,
  ...props
}: LiquidFillBarChartProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const accent = color ?? pal.accent;
  const reduce = useReducedMotion();
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const boxRef = React.useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef);
  const [view, setView] = React.useState(defaultView);
  const [active, setActive] = React.useState<number | null>(null);
  const bars = React.useMemo(
    () => (views[view] ?? views[0])?.bars ?? [],
    [views, view],
  );
  const count = bars.length;
  const frontRefs = React.useRef<(SVGPathElement | null)[]>([]);
  const backRefs = React.useRef<(SVGPathElement | null)[]>([]);
  const surfaces = React.useRef<Surface[]>([]);
  const targets = React.useRef<number[]>([]);
  const lastMove = React.useRef({ x: 0, t: 0 });

  const barWidth = Math.max(
    20,
    Math.min(112, (width - GAP * (count - 1)) / Math.max(1, count)),
  );
  const startX = (width - (barWidth * count + GAP * (count - 1))) / 2;
  const left = (i: number) => startX + i * (barWidth + GAP);

  // Every new set of levels gives the liquid a shove, bigger the further it has to travel.
  React.useEffect(() => {
    const next = bars.map(fill);
    next.forEach((t, i) => {
      const s = (surfaces.current[i] ??= {
        level: reduce ? t : 0,
        speed: 0,
        slosh: 0,
        sloshSpeed: 0,
      });
      s.sloshSpeed += (t - s.level) * (i % 2 ? -46 : 46);
    });
    targets.current = next;
  }, [bars, reduce]);

  // One loop runs the springs and redraws the surfaces, and only while the chart is on screen.
  React.useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let raf = 0;
    let prev = 0;
    const draw = (now: number) => {
      const phase = ((now % CYCLE) / CYCLE) * Math.PI * 2;
      surfaces.current.forEach((s, i) => {
        const front = frontRefs.current[i];
        const back = backRefs.current[i];
        if (!front || !back) return;
        const x0 = left(i);
        const surface = (shift: number, swell: number, lift: number) => {
          let d = `M${x0.toFixed(1)},${height}`;
          for (let k = 0; k <= STEPS; k++) {
            const u = k / STEPS;
            const wave = reduce
              ? 0
              : Math.sin(u * 5 + phase * shift + i) * swell;
            const tilt = (u - 0.5) * s.slosh * 2;
            const top = height - s.level * height - lift + wave + tilt;
            d += `L${(x0 + u * barWidth).toFixed(1)},${top.toFixed(1)}`;
          }
          return `${d}L${(x0 + barWidth).toFixed(1)},${height}Z`;
        };
        front.setAttribute("d", surface(1, 2.2, 0));
        back.setAttribute("d", surface(2, 2.8, 3));
      });
    };
    const frame = (now: number) => {
      const dt = Math.min(0.033, prev ? (now - prev) / 1000 : 1 / 60);
      prev = now;
      surfaces.current.forEach((s, i) => {
        const goal = targets.current[i] ?? 0;
        s.speed += ((goal - s.level) * 26 - s.speed * 7.5) * dt;
        s.level += s.speed * dt;
        s.sloshSpeed += (-s.slosh * 58 - s.sloshSpeed * 3.2) * dt;
        s.slosh += s.sloshSpeed * dt;
      });
      draw(now);
      raf = requestAnimationFrame(frame);
    };
    if (reduce) {
      surfaces.current.forEach((s, i) => {
        s.level = targets.current[i] ?? 0;
      });
      draw(0);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      prev = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(frame);
    });
    io.observe(box);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // left() only depends on the sizes listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, height, barWidth, startX, view]);

  const pick = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect();
    const px = clientX - r.left;
    return bars.findIndex(
      (_, i) => px >= left(i) - GAP / 2 && px <= left(i) + barWidth + GAP / 2,
    );
  };

  const average = bars.reduce((n, b) => n + fill(b), 0) / Math.max(1, count);
  const fullest = bars.reduce(
    (best, b) => (fill(b) > fill(best) ? b : best),
    bars[0] ?? { label: "None", value: 0 },
  );
  const warned =
    warnAt === null ? 0 : bars.filter((b) => fill(b) >= warnAt).length;
  const bar = active === null ? null : bars[active];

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
          <Stat
            value={`${Math.round(average * 100)}%`}
            label="Average fill"
            pal={pal}
          />
          <Stat value={fullest.label} label="Fullest" pal={pal} />
          <Stat value={String(warned)} label="Near the limit" pal={pal} />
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
          aria-label={`${title}. Use left and right arrow keys to read each limit.`}
          onPointerMove={(e) => {
            const i = pick(e.clientX, e.currentTarget);
            setActive(i < 0 ? null : i);
            const now = e.timeStamp;
            const dt = Math.max(8, now - lastMove.current.t);
            const speed = ((e.clientX - lastMove.current.x) / dt) * 16;
            lastMove.current = { x: e.clientX, t: now };
            const s = surfaces.current[i];
            if (s && e.pointerType === "mouse" && !reduce) {
              s.sloshSpeed += Math.max(-12, Math.min(12, speed * 1.5));
            }
          }}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            const dir = e.key === "ArrowRight" ? 1 : -1;
            setActive((a) => Math.max(0, Math.min(count - 1, (a ?? -1) + dir)));
          }}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="block w-full"
            style={{ height }}
            role="img"
            aria-label={bars
              .map((b) => `${b.label} ${Math.round(fill(b) * 100)}%`)
              .join(", ")}
          >
            <defs>
              {bars.map((b, i) => (
                <clipPath key={b.label} id={`${id}-clip-${i}`}>
                  <rect
                    x={left(i)}
                    y="0"
                    width={barWidth}
                    height={height}
                    rx={RADIUS}
                  />
                </clipPath>
              ))}
            </defs>
            {bars.map((b, i) => (
              <g key={b.label}>
                <rect
                  x={left(i)}
                  y="0"
                  width={barWidth}
                  height={height}
                  rx={RADIUS}
                  fill={pal.surface}
                />
                <g clipPath={`url(#${id}-clip-${i})`}>
                  <path
                    ref={(el) => {
                      backRefs.current[i] = el;
                    }}
                    fill={accent}
                    opacity="0.38"
                  />
                  <path
                    ref={(el) => {
                      frontRefs.current[i] = el;
                    }}
                    fill={accent}
                  />
                </g>
                {warnAt !== null && (
                  <line
                    x1={left(i) + 1}
                    x2={left(i) + barWidth - 1}
                    y1={height * (1 - warnAt)}
                    y2={height * (1 - warnAt)}
                    stroke={pal.text}
                    strokeOpacity="0.28"
                    strokeDasharray="3 3"
                  />
                )}
                <rect
                  x={left(i) + 0.5}
                  y="0.5"
                  width={barWidth - 1}
                  height={height - 1}
                  rx={RADIUS - 0.5}
                  fill="none"
                  stroke={active === i ? pal.text : pal.border}
                  strokeOpacity={active === i ? 0.6 : 1}
                />
                <text
                  x={left(i) + barWidth / 2}
                  y={height - 12}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="510"
                  fill={fill(b) > 0.12 ? "var(--surface-1)" : pal.text}
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {Math.round(fill(b) * 100)}%
                </text>
              </g>
            ))}
          </svg>

          <div
            aria-hidden="true"
            className="relative mt-2 h-4 text-[10px] tracking-[-0.011em] sm:text-[12px]"
            style={{ color: pal.sub }}
          >
            {bars.map((b, i) => (
              <span
                key={b.label}
                className="absolute top-0 text-center whitespace-nowrap"
                style={{ left: left(i) - GAP / 2, width: barWidth + GAP }}
              >
                {b.label}
              </span>
            ))}
          </div>

          {bar && active !== null && (
            <Tip
              x={left(active) + barWidth / 2}
              y={height * (1 - fill(bar))}
              width={width}
              pal={pal}
            >
              <span className="font-[510]" style={{ color: pal.text }}>
                {bar.value.toLocaleString("en-US")} of{" "}
                {(bar.max ?? 100).toLocaleString("en-US")} {bar.unit ?? ""}
              </span>{" "}
              {bar.label}
            </Tip>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Pills
          label="View"
          options={views.map((v) => v.label)}
          value={view}
          onChange={setView}
          pal={pal}
        />
        {warnAt !== null && (
          <span
            className="flex items-center gap-2 text-[12px]"
            style={{ color: pal.sub }}
          >
            <span
              className="w-4 border-t border-dashed"
              style={{ borderColor: pal.faint }}
            />
            Warning at {Math.round(warnAt * 100)}%
          </span>
        )}
      </div>
    </section>
  );
}
