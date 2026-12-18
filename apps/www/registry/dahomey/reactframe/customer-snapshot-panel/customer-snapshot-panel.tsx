"use client";

/**
 * Customer Snapshot Panel, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface SnapshotMetric {
  id: string;
  label: string;
  /** Word after the number, e.g. "active users". */
  unit: string;
  /** One value per week, oldest first. */
  values: number[];
}

export interface SnapshotContact {
  id: string;
  name: string;
  role: string;
  /** e.g. "2h ago". */
  lastSeen: string;
  champion?: boolean;
}

export interface SnapshotEvent {
  id: string;
  text: string;
  who: string;
  /** e.g. "Yesterday". */
  when: string;
}

export interface SnapshotCustomer {
  name: string;
  industry: string;
  /** e.g. "Mar 2024". */
  since: string;
  owner: string;
  /** Monthly revenue, in whole currency units. */
  mrr: number;
  /** Change against last quarter, in percent. */
  mrrChange: number;
  /** From 0 to 100. */
  health: number;
  seatsUsed: number;
  seats: number;
  openTickets: number;
  /** Renewal date as YYYY-MM-DD. */
  renewal: string;
  tags: string[];
}

export interface CustomerSnapshotPanelProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  customer?: SnapshotCustomer;
  metrics?: SnapshotMetric[];
  contacts?: SnapshotContact[];
  activity?: SnapshotEvent[];
  /** The last week in the chart, as YYYY-MM-DD. */
  weekEnd?: string;
  /** Used to count the days to renewal. YYYY-MM-DD. */
  today?: string;
  currency?: string;
  onOpenProfile?: () => void;
  onLogCall?: () => void;
  onFlag?: (flagged: boolean) => void;
  onAddNote?: (note: string) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const ORANGE = "var(--primary)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const H = 168;
const TOP = 12;
const BASE = H - 22;
const LEFT = 34;
const RIGHT = 10;
const ROW = 44;
const ROWS = 5;
const DAY = 864e5;

const PALETTES = {
  dark: {
    bg: "var(--background)",
    cell: "var(--background)",
    picked: "var(--surface-1)",
    field: "var(--surface-1)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    fill: 0.22,
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
  light: {
    bg: "var(--surface-1)",
    cell: "var(--surface-1)",
    picked: "var(--background)",
    field: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    grid: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    fill: 0.14,
    btn: "var(--foreground)",
    btnText: "var(--background)",
  },
};

const DEFAULT_CUSTOMER: SnapshotCustomer = {
  name: "Halden Freight",
  industry: "Logistics",
  since: "Mar 2024",
  owner: "Grâce Adjaho",
  mrr: 4820,
  mrrChange: 12,
  health: 82,
  seatsUsed: 46,
  seats: 50,
  openTickets: 2,
  renewal: "2026-12-15",
  tags: ["Enterprise", "EU region", "Expansion"],
};

const DEFAULT_METRICS: SnapshotMetric[] = [
  {
    id: "users",
    label: "Active users",
    unit: "active users",
    values: [28, 30, 29, 33, 35, 34, 38, 40, 39, 42, 44, 46],
  },
  {
    id: "calls",
    label: "API calls",
    unit: "API calls",
    values: [
      9200, 10400, 9800, 11800, 12600, 12100, 14300, 15900, 15200, 17400, 18100,
      19600,
    ],
  },
  {
    id: "tickets",
    label: "Tickets",
    unit: "tickets",
    values: [9, 7, 8, 6, 7, 5, 6, 4, 5, 3, 4, 2],
  },
];

const DEFAULT_CONTACTS: SnapshotContact[] = [
  {
    id: "jt",
    name: "Rachida Fanou",
    role: "Head of Operations",
    lastSeen: "2h ago",
    champion: true,
  },
  {
    id: "ar",
    name: "Rosine Hounsa",
    role: "Finance lead",
    lastSeen: "Yesterday",
  },
  { id: "kv", name: "Têtê Akpo", role: "IT admin", lastSeen: "3d ago" },
  { id: "lp", name: "Thierry Codjia", role: "Dispatcher", lastSeen: "Today" },
];

const DEFAULT_ACTIVITY: SnapshotEvent[] = [
  { id: "e1", text: "Added 4 seats", who: "Rachida Fanou", when: "Today" },
  {
    id: "e2",
    text: "Ticket closed: export timeout",
    who: "Support",
    when: "Yesterday",
  },
  { id: "e3", text: "Invoice paid, $4,820", who: "Billing", when: "3 Nov" },
  {
    id: "e4",
    text: "Quarterly review held",
    who: "Grâce Adjaho",
    when: "28 Oct",
  },
  {
    id: "e5",
    text: "Turned on route planning",
    who: "Têtê Akpo",
    when: "21 Oct",
  },
];

const round = (v: number) => Math.round(v * 10) / 10;

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(fallback);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Drawn as SVG, because a tiny border-radius circle turns lumpy on 1x screens. */
function Dot({ size, color }: { size: number; color: string }) {
  const r = size / 2;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="block shrink-0"
    >
      <circle cx={r} cy={r} r={r} style={{ fill: color }} />
    </svg>
  );
}

function Initials({
  name,
  size,
  color,
  bg,
}: {
  name: string;
  size: number;
  color: string;
  bg: string;
}) {
  const text = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="block shrink-0"
    >
      <rect width={size} height={size} rx={size * 0.28} fill={bg} />
      <text
        x={size / 2}
        y={size / 2}
        dy="0.35em"
        textAnchor="middle"
        fontSize={size * 0.38}
        fontWeight="590"
        fill={color}
      >
        {text}
      </text>
    </svg>
  );
}

const compact = (v: number) =>
  v >= 10000
    ? `${Math.round(v / 1000)}k`
    : v >= 1000
      ? `${(v / 1000).toFixed(1).replace(/\.0$/, "")}k`
      : String(v);

const niceMax = (v: number) => {
  const p = 10 ** Math.floor(Math.log10(Math.max(v, 1)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
};

const weekLabel = (end: string, back: number) =>
  new Date(Date.parse(end) - back * 7 * DAY).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  });

/** A smooth line through the points that never swings above or below them. */
const smooth = (pts: [number, number][]) =>
  pts.reduce((d, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = pts[i - 1];
    const mx = round((px + x) / 2);
    return `${d} C${mx} ${py} ${mx} ${y} ${x} ${y}`;
  }, "");

const TABS = ["Contacts", "Activity", "Notes"] as const;
type Tab = (typeof TABS)[number];

export function CustomerSnapshotPanel({
  theme: themeProp,
  customer = DEFAULT_CUSTOMER,
  metrics = DEFAULT_METRICS,
  contacts = DEFAULT_CONTACTS,
  activity = DEFAULT_ACTIVITY,
  weekEnd = "2026-11-02",
  today = "2026-11-07",
  currency = "$",
  onOpenProfile,
  onLogCall,
  onFlag,
  onAddNote,
  className,
  style,
  ...rest
}: CustomerSnapshotPanelProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const uid = React.useId();
  const [metricId, setMetricId] = React.useState(metrics[0]?.id);
  const [hover, setHover] = React.useState<number | null>(null);
  const [tab, setTab] = React.useState<Tab>("Contacts");
  const [events, setEvents] = React.useState(activity);
  const [notes, setNotes] = React.useState<{ id: string; text: string }[]>([]);
  const [draft, setDraft] = React.useState("");
  const [flagged, setFlagged] = React.useState(false);
  const [wrapRef, width] = useWidth<HTMLDivElement>(460);
  const count = React.useRef(0);

  const metric = metrics.find((m) => m.id === metricId) ?? metrics[0];
  const values = metric?.values ?? [];
  const last = values.length - 1;
  const at = hover ?? last;
  const prev = values[at - 1];
  const delta =
    prev !== undefined && prev !== 0
      ? Math.round(((values[at] - prev) / prev) * 100)
      : 0;
  const goodWhenDown = metric?.id === "tickets";
  const deltaGood = goodWhenDown ? delta <= 0 : delta >= 0;

  const max = niceMax(Math.max(...values, 1) * 1.08);
  const span = Math.max(width - LEFT - RIGHT, 10);
  const x = (i: number) => round(LEFT + (last ? (i / last) * span : 0));
  const y = (v: number) => round(BASE - (v / max) * (BASE - TOP));
  const pts = values.map((v, i) => [x(i), y(v)] as [number, number]);
  const line = smooth(pts);
  const area = pts.length
    ? `${line} L${x(last)} ${BASE} L${x(0)} ${BASE} Z`
    : "";

  const renewalDays = Math.max(
    0,
    Math.round((Date.parse(customer.renewal) - Date.parse(today)) / DAY),
  );
  const renewalDate = new Date(Date.parse(customer.renewal)).toLocaleDateString(
    "en-US",
    { timeZone: "UTC", month: "short", day: "numeric" },
  );
  const healthColor = flagged
    ? ORANGE
    : customer.health >= 70
      ? GREEN
      : customer.health >= 45
        ? ACCENT
        : ORANGE;

  const add = (text: string, who: string) => {
    count.current += 1;
    setEvents((list) => [
      { id: `new-${count.current}`, text, who, when: "Just now" },
      ...list,
    ]);
  };

  const pointAt = (clientX: number, rect: DOMRect) => {
    const rel = ((clientX - rect.left) / rect.width) * width;
    return Math.max(
      0,
      Math.min(last, Math.round(((rel - LEFT) / span) * last)),
    );
  };

  const saveNote = () => {
    const text = draft.trim();
    if (!text) return;
    count.current += 1;
    setNotes((list) => [{ id: `n-${count.current}`, text }, ...list]);
    add(`Note: ${text}`, customer.owner);
    setDraft("");
    onAddNote?.(text);
  };

  const stats = [
    {
      id: "health",
      label: "Health",
      value: flagged ? "At risk" : `${customer.health}`,
      note: flagged ? "Flagged" : "out of 100",
      bar: flagged ? 100 : customer.health,
      color: healthColor,
    },
    {
      id: "seats",
      label: "Seats",
      value: `${customer.seatsUsed}`,
      note: `of ${customer.seats} in use`,
      bar: (customer.seatsUsed / Math.max(customer.seats, 1)) * 100,
      color: ACCENT,
    },
    {
      id: "tickets",
      label: "Open tickets",
      value: `${customer.openTickets}`,
      note: customer.openTickets ? "Being handled" : "All clear",
      bar: null,
      color: c.faint,
    },
    {
      id: "renewal",
      label: "Renewal",
      value: `${renewalDays} days`,
      note: renewalDate,
      bar: null,
      color: c.faint,
    },
  ];

  const tipX = hover === null ? 0 : x(hover);
  const tipText =
    hover === null ? "" : `${values[hover].toLocaleString("en-US")}`;
  const tipW = tipText.length * 7 + 16;

  return (
    <section
      aria-label={`${customer.name} snapshot`}
      className={`@container w-full ${className ?? ""}`}
      style={{ background: c.bg, color: c.text, fontFamily: FONT, ...style }}
      {...rest}
    >
      <div className="flex items-start justify-between gap-4 p-5 pb-4 @3xl:px-8 @3xl:pt-7">
        <header className="flex min-w-0 items-center gap-3">
          <Initials
            name={customer.name}
            size={44}
            color="var(--surface-1)"
            bg={ACCENT}
          />
          <div className="min-w-0">
            <h2 className="m-0 truncate text-[22px] leading-[28px] font-[590] tracking-[-0.018em] @3xl:text-[24px] @3xl:leading-[30px]">
              {customer.name}
            </h2>
            <p
              className="m-0 truncate text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              {customer.industry}
              <span className="hidden @md:inline">
                , customer since {customer.since}
              </span>
              <span className="hidden @2xl:inline">
                . Owner {customer.owner}
              </span>
            </p>
          </div>
        </header>
        <div className="shrink-0 text-right">
          <p className="m-0 text-[28px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums @3xl:text-[32px]">
            {currency}
            {customer.mrr.toLocaleString("en-US")}
          </p>
          <p
            className="m-0 mt-1 text-[13px] leading-[20px] whitespace-nowrap tabular-nums"
            style={{ color: c.sub }}
          >
            a month,{" "}
            <span style={{ color: customer.mrrChange >= 0 ? GREEN : ORANGE }}>
              {customer.mrrChange >= 0 ? "+" : ""}
              {customer.mrrChange}%
            </span>
          </p>
        </div>
      </div>

      <dl
        className="m-0 grid grid-cols-2 gap-px border-y @2xl:grid-cols-4"
        style={{ background: c.border, borderColor: c.border }}
      >
        {stats.map((s) => (
          <div
            key={s.id}
            data-stat={s.id}
            className="min-w-0 px-5 py-3 @3xl:px-8"
            style={{ background: c.cell }}
          >
            <dt
              className="text-[12px] leading-[16px] tracking-[-0.005em]"
              style={{ color: c.faint }}
            >
              {s.label}
            </dt>
            <dd className="m-0 mt-1 flex min-w-0 items-baseline gap-1.5">
              <span
                className="shrink-0 text-[17px] whitespace-nowrap leading-[22px] font-[590] tracking-[-0.014em] tabular-nums"
                style={{
                  color: s.id === "health" && flagged ? ORANGE : c.text,
                }}
              >
                {s.value}
              </span>
              <span
                className="min-w-0 truncate text-[12px] leading-[16px]"
                style={{ color: c.sub }}
              >
                {s.note}
              </span>
            </dd>
            <svg
              aria-hidden="true"
              width="100%"
              height="3"
              className="mt-2 block"
              style={{ opacity: s.bar === null ? 0 : 1 }}
            >
              <rect width="100%" height="3" rx="1.5" fill={c.chip} />
              <rect
                width={`${s.bar ?? 0}%`}
                height="3"
                rx="1.5"
                fill={s.color}
                className="motion-safe:transition-[width,fill] motion-safe:duration-300"
              />
            </svg>
          </div>
        ))}
      </dl>

      <div className="grid @3xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div
          className="min-w-0 p-5 pb-3 @3xl:border-r @3xl:px-8"
          style={{ borderColor: c.border }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Metric"
              className="flex gap-1 rounded-full p-0.5"
              style={{ background: c.chip }}
            >
              {metrics.map((m) => {
                const on = m.id === metric?.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-metric={m.id}
                    aria-pressed={on}
                    onClick={() => {
                      setMetricId(m.id);
                      setHover(null);
                    }}
                    className={`h-7 cursor-pointer rounded-full border-0 px-2.5 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] whitespace-nowrap motion-safe:transition-colors ${RING}`}
                    style={{
                      background: on ? c.picked : "transparent",
                      color: on ? c.text : c.sub,
                      boxShadow: on ? `inset 0 0 0 1px ${c.border}` : "none",
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
            <p
              aria-live="polite"
              className="m-0 text-[13px] leading-[20px] whitespace-nowrap tabular-nums"
              style={{ color: c.sub }}
            >
              <span style={{ color: c.text }} className="font-[510]">
                {values[at]?.toLocaleString("en-US")}
              </span>{" "}
              {metric?.unit},{" "}
              <span style={{ color: deltaGood ? GREEN : ORANGE }}>
                {delta >= 0 ? "+" : ""}
                {delta}%
              </span>
            </p>
          </div>

          <div ref={wrapRef} className="mt-3 w-full" style={{ height: H }}>
            <svg
              data-chart=""
              role="img"
              tabIndex={0}
              aria-label={`${metric?.label}, weekly. ${values.map((v, i) => `${weekLabel(weekEnd, last - i)}: ${v}`).join(", ")}. Use the arrow keys to read each week.`}
              width={width}
              height={H}
              className={`block touch-pan-y ${RING} rounded-md`}
              onPointerMove={(e) =>
                setHover(
                  pointAt(e.clientX, e.currentTarget.getBoundingClientRect()),
                )
              }
              onPointerLeave={() => setHover(null)}
              onBlur={() => setHover(null)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                e.preventDefault();
                const step = e.key === "ArrowLeft" ? -1 : 1;
                setHover((h) =>
                  Math.max(0, Math.min(last, (h ?? last) + step)),
                );
              }}
            >
              <defs>
                <linearGradient id={uid} x1="0" x2="0" y1="0" y2="1">
                  <stop stopColor={ACCENT} stopOpacity={c.fill} />
                  <stop offset="1" stopColor={ACCENT} stopOpacity={c.fill} />
                </linearGradient>
              </defs>
              {[0, max / 2, max].map((t) => (
                <g key={t}>
                  <line
                    x1={LEFT}
                    x2={width - RIGHT}
                    y1={y(t)}
                    y2={y(t)}
                    stroke={c.grid}
                  />
                  <text x={0} y={y(t) + 4} fontSize="11" fill={c.faint}>
                    {compact(t)}
                  </text>
                </g>
              ))}
              <path d={area} fill={`url(#${uid})`} />
              <path
                d={line}
                fill="none"
                stroke={ACCENT}
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              {[0, Math.round(last / 2), last]
                .filter((i) => hover === null || Math.abs(x(i) - tipX) > 48)
                .map((i) => (
                  <text
                    key={i}
                    x={x(i)}
                    y={H - 5}
                    textAnchor={
                      i === 0 ? "start" : i === last ? "end" : "middle"
                    }
                    fontSize="11"
                    fill={c.faint}
                  >
                    {weekLabel(weekEnd, last - i)}
                  </text>
                ))}
              {hover === null ? (
                <circle
                  cx={x(last)}
                  cy={y(values[last] ?? 0)}
                  r="3.5"
                  fill={ACCENT}
                  stroke={c.bg}
                  strokeWidth="2"
                />
              ) : (
                <g>
                  <line
                    x1={tipX}
                    x2={tipX}
                    y1={TOP}
                    y2={BASE}
                    stroke={c.faint}
                    strokeDasharray="2 3"
                  />
                  <circle
                    cx={tipX}
                    cy={y(values[hover])}
                    r="4"
                    fill={ACCENT}
                    stroke={c.bg}
                    strokeWidth="2"
                  />
                  <g
                    transform={`translate(${round(Math.max(LEFT, Math.min(width - RIGHT - tipW, tipX - tipW / 2)))} 0)`}
                  >
                    <rect
                      width={tipW}
                      height="20"
                      rx="6"
                      fill={c.picked}
                      stroke={c.border}
                    />
                    <text
                      x={tipW / 2}
                      y="14"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="510"
                      fill={c.text}
                    >
                      {tipText}
                    </text>
                  </g>
                  <text
                    x={tipX}
                    y={H - 5}
                    textAnchor="middle"
                    fontSize="11"
                    fill={c.text}
                    stroke={c.bg}
                    strokeWidth="6"
                    paintOrder="stroke"
                  >
                    {weekLabel(weekEnd, last - hover)}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        <div
          className="min-w-0 border-t @3xl:border-t-0"
          style={{ borderColor: c.border }}
        >
          <div
            role="tablist"
            aria-label="Details"
            className="flex border-b px-5 @3xl:px-6"
            style={{ borderColor: c.border }}
          >
            {TABS.map((t) => {
              const on = t === tab;
              return (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${t}`}
                  aria-selected={on}
                  aria-controls={`${uid}-panel-${t}`}
                  data-tab={t}
                  onClick={() => setTab(t)}
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                    const i = TABS.indexOf(t);
                    const next =
                      TABS[
                        (i + (e.key === "ArrowLeft" ? -1 : 1) + TABS.length) %
                          TABS.length
                      ];
                    setTab(next);
                    document.getElementById(`${uid}-tab-${next}`)?.focus();
                  }}
                  tabIndex={on ? 0 : -1}
                  className="relative -mb-px h-11 cursor-pointer border-0 bg-transparent px-2.5 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] outline-none focus-visible:ring-2 focus-visible:ring-brand-2 focus-visible:ring-inset"
                  style={{
                    color: on ? c.text : c.sub,
                    boxShadow: on ? `inset 0 -1.5px 0 ${c.text}` : "none",
                  }}
                >
                  {t}
                  {t === "Notes" && notes.length > 0 && (
                    <span
                      className="ml-1.5 tabular-nums"
                      style={{ color: c.faint }}
                    >
                      {notes.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* The three panels share one cell, so switching tabs never changes the height. */}
          <div
            className="grid px-5 py-1 @3xl:px-6"
            style={{
              gridTemplateColumns: "minmax(0, 1fr)",
              minHeight: ROW * ROWS + 8,
            }}
          >
            <ul
              role="tabpanel"
              id={`${uid}-panel-Contacts`}
              aria-labelledby={`${uid}-tab-Contacts`}
              aria-hidden={tab !== "Contacts"}
              className={`m-0 min-w-0 list-none p-0 [grid-area:1/1] ${tab === "Contacts" ? "visible" : "invisible"}`}
            >
              {contacts.slice(0, ROWS).map((p, i) => (
                <li
                  key={p.id}
                  className="flex items-center gap-3"
                  style={{
                    height: ROW,
                    borderTop: i ? `1px solid ${c.border}` : "none",
                  }}
                >
                  <Initials
                    name={p.name}
                    size={28}
                    color={c.soft}
                    bg={c.chip}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[13px] leading-[18px] font-[510] tracking-[-0.011em]">
                        {p.name}
                      </span>
                      {p.champion && (
                        <span
                          className="shrink-0 rounded-full px-1.5 text-[11px] leading-[16px] font-[510]"
                          style={{
                            background: "color-mix(in srgb, var(--brand-2) 16%, transparent)",
                            color: theme === "dark" ? "var(--brand-2)" : ACCENT,
                          }}
                        >
                          Champion
                        </span>
                      )}
                    </span>
                    <span
                      className="block truncate text-[12px] leading-[16px]"
                      style={{ color: c.sub }}
                    >
                      {p.role}
                    </span>
                  </span>
                  <span
                    className="shrink-0 text-[12px] leading-[16px] tabular-nums"
                    style={{ color: c.faint }}
                  >
                    {p.lastSeen}
                  </span>
                </li>
              ))}
            </ul>

            <ul
              role="tabpanel"
              id={`${uid}-panel-Activity`}
              aria-labelledby={`${uid}-tab-Activity`}
              aria-hidden={tab !== "Activity"}
              className={`m-0 min-w-0 list-none p-0 [grid-area:1/1] ${tab === "Activity" ? "visible" : "invisible"}`}
            >
              {events.slice(0, ROWS).map((ev, i) => (
                <li
                  key={ev.id}
                  data-event={ev.id}
                  className="flex items-center gap-3"
                  style={{
                    height: ROW,
                    borderTop: i ? `1px solid ${c.border}` : "none",
                  }}
                >
                  <Dot
                    size={6}
                    color={ev.when === "Just now" ? ACCENT : c.faint}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] leading-[18px] tracking-[-0.011em]">
                      {ev.text}
                    </span>
                    <span
                      className="block truncate text-[12px] leading-[16px]"
                      style={{ color: c.sub }}
                    >
                      {ev.who}
                    </span>
                  </span>
                  <span
                    className="shrink-0 text-[12px] leading-[16px]"
                    style={{ color: ev.when === "Just now" ? c.text : c.faint }}
                  >
                    {ev.when}
                  </span>
                </li>
              ))}
            </ul>

            <div
              role="tabpanel"
              id={`${uid}-panel-Notes`}
              aria-labelledby={`${uid}-tab-Notes`}
              aria-hidden={tab !== "Notes"}
              inert={tab !== "Notes"}
              className={`min-w-0 pt-3 [grid-area:1/1] ${tab === "Notes" ? "visible" : "invisible"}`}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveNote();
                }}
              >
                <label htmlFor={`${uid}-note`} className="sr-only">
                  Note about {customer.name}
                </label>
                <textarea
                  id={`${uid}-note`}
                  data-note=""
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      saveNote();
                    }
                  }}
                  rows={3}
                  placeholder="What should the team know?"
                  className="block w-full resize-none rounded-lg border px-3 py-2 text-[16px] leading-[22px] outline-none focus:border-brand-2 @3xl:text-[13px] @3xl:leading-[20px]"
                  style={{
                    background: c.field,
                    borderColor: c.border,
                    color: c.text,
                    fontFamily: "inherit",
                    height: 76,
                  }}
                />
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span
                    className="text-[12px] leading-[16px]"
                    style={{ color: c.faint }}
                  >
                    Shared with your team
                  </span>
                  <button
                    type="submit"
                    data-save-note=""
                    disabled={!draft.trim()}
                    className={`h-8 cursor-pointer rounded-full border-0 px-3.5 text-[13px] leading-[20px] font-[510] disabled:cursor-default ${RING}`}
                    style={{
                      background: draft.trim() ? c.btn : c.chip,
                      color: draft.trim() ? c.btnText : c.faint,
                    }}
                  >
                    Save note
                  </button>
                </div>
              </form>
              <ul className="m-0 mt-2 list-none p-0">
                {notes.length === 0 ? (
                  <li
                    className="text-[12.5px] leading-[18px]"
                    style={{ color: c.faint }}
                  >
                    No notes yet.
                  </li>
                ) : (
                  notes.slice(0, 2).map((n) => (
                    <li
                      key={n.id}
                      className="truncate border-t py-2 text-[12.5px] leading-[18px]"
                      style={{ borderColor: c.border, color: c.soft }}
                    >
                      {n.text}
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <footer
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t px-5 py-3.5 @3xl:px-8"
        style={{ borderColor: c.border }}
      >
        <ul className="m-0 flex min-w-0 list-none flex-wrap gap-1.5 p-0">
          {customer.tags.map((t) => (
            <li
              key={t}
              className="rounded-full px-2.5 text-[12px] leading-[24px] font-[510] whitespace-nowrap"
              style={{ background: c.chip, color: c.soft }}
            >
              {t}
            </li>
          ))}
        </ul>
        <div className="flex w-full justify-end gap-2 @2xl:w-auto">
          <button
            type="button"
            data-flag=""
            aria-pressed={flagged}
            onClick={() => {
              const next = !flagged;
              setFlagged(next);
              add(
                next ? "Flagged as at risk" : "Risk flag removed",
                customer.owner,
              );
              onFlag?.(next);
            }}
            className={`h-9 flex-1 cursor-pointer rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] whitespace-nowrap @2xl:w-[112px] @2xl:flex-none ${RING}`}
            style={{
              background: flagged ? "color-mix(in srgb, var(--primary) 14%, transparent)" : c.chip,
              color: flagged ? ORANGE : c.soft,
            }}
          >
            {flagged ? "Unflag" : "Flag at risk"}
          </button>
          <button
            type="button"
            data-call=""
            onClick={() => {
              add("Call logged", customer.owner);
              setTab("Activity");
              onLogCall?.();
            }}
            className={`h-9 flex-1 cursor-pointer rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] whitespace-nowrap @2xl:flex-none ${RING}`}
            style={{ background: c.chip, color: c.soft }}
          >
            Log call
          </button>
          <button
            type="button"
            data-open=""
            onClick={() => onOpenProfile?.()}
            className={`h-9 flex-1 cursor-pointer rounded-full border-0 px-3.5 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] whitespace-nowrap @2xl:flex-none ${RING}`}
            style={{ background: c.btn, color: c.btnText }}
          >
            Open profile
          </button>
        </div>
      </footer>
    </section>
  );
}
