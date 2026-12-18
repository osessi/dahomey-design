"use client";

/**
 * Agent Network Map, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type NetworkKind = "agent" | "tool" | "data";

export interface NetworkNode {
  id: string;
  label: string;
  kind: NetworkKind;
  /** Position as a percent of the map. */
  x: number;
  y: number;
  /** One line about what it does. */
  role: string;
}

export interface NetworkEdge {
  from: string;
  to: string;
  /** Messages a minute. */
  rate: number;
}

export interface AgentNetworkMapProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  nodes?: NetworkNode[];
  edges?: NetworkEdge[];
  defaultSelected?: string;
  onSelectNode?: (node: NetworkNode) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const H = 372;
const R = 21;
const PAD_X = 46;
const PAD_TOP = 30;
const PAD_BOTTOM = 46;

const KINDS: Record<NetworkKind, { label: string; color: string }> = {
  agent: { label: "Agents", color: "var(--brand-2)" },
  tool: { label: "Tools", color: "var(--primary)" },
  data: { label: "Data", color: "var(--muted-foreground)" },
};
const KIND_ORDER: NetworkKind[] = ["agent", "tool", "data"];

const PALETTES = {
  dark: {
    card: "var(--background)",
    node: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    wire: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    node: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    wire: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
  },
};

const DEFAULT_NODES: NetworkNode[] = [
  {
    id: "lead",
    label: "Lead",
    kind: "agent",
    x: 50,
    y: 48,
    role: "Splits the work and checks what comes back.",
  },
  {
    id: "research",
    label: "Research",
    kind: "agent",
    x: 20,
    y: 18,
    role: "Finds sources and pulls out the facts.",
  },
  {
    id: "writer",
    label: "Writer",
    kind: "agent",
    x: 80,
    y: 18,
    role: "Turns the findings into a first draft.",
  },
  {
    id: "review",
    label: "Review",
    kind: "agent",
    x: 80,
    y: 80,
    role: "Checks drafts against the style guide.",
  },
  {
    id: "support",
    label: "Support",
    kind: "agent",
    x: 20,
    y: 80,
    role: "Answers customers using the same sources.",
  },
  {
    id: "search",
    label: "Search",
    kind: "tool",
    x: 0,
    y: 48,
    role: "Searches the web and internal wikis.",
  },
  {
    id: "email",
    label: "Email",
    kind: "tool",
    x: 50,
    y: 100,
    role: "Sends replies once they're approved.",
  },
  {
    id: "docs",
    label: "Docs",
    kind: "data",
    x: 50,
    y: 0,
    role: "The shared library everyone reads from.",
  },
  {
    id: "crm",
    label: "CRM",
    kind: "data",
    x: 100,
    y: 48,
    role: "Customer records and history.",
  },
];

const DEFAULT_EDGES: NetworkEdge[] = [
  { from: "lead", to: "research", rate: 184 },
  { from: "lead", to: "writer", rate: 142 },
  { from: "writer", to: "review", rate: 96 },
  { from: "review", to: "lead", rate: 88 },
  { from: "lead", to: "support", rate: 121 },
  { from: "research", to: "search", rate: 236 },
  { from: "research", to: "docs", rate: 118 },
  { from: "writer", to: "docs", rate: 74 },
  { from: "support", to: "email", rate: 63 },
  { from: "review", to: "crm", rate: 41 },
  { from: "support", to: "search", rate: 57 },
];

const round = (n: number) => Math.round(n * 10) / 10;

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

export function AgentNetworkMap({
  theme: themeProp,
  title = "Agent network",
  subtitle = "Who talks to whom, and how much.",
  nodes = DEFAULT_NODES,
  edges = DEFAULT_EDGES,
  defaultSelected = "lead",
  onSelectNode,
  className,
  style,
  ...rest
}: AgentNetworkMapProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const reduce = useReducedMotion();
  const [selected, setSelected] = React.useState(defaultSelected);
  const [hidden, setHidden] = React.useState<NetworkKind[]>([]);
  const [mapRef, width] = useWidth<HTMLDivElement>(560);
  const svgRef = React.useRef<SVGSVGElement>(null);

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const shownNodes = nodes.filter((n) => !hidden.includes(n.kind));
  const shownEdges = edges.filter((e) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    return a && b && !hidden.includes(a.kind) && !hidden.includes(b.kind);
  });
  const linksOf = (id: string) =>
    edges.filter((e) => e.from === id || e.to === id);
  const rateOf = (id: string) =>
    linksOf(id).reduce((sum, e) => sum + e.rate, 0);
  const current = byId.get(selected) ?? nodes[0];

  const px = (n: NetworkNode) =>
    round(PAD_X + (n.x / 100) * (width - PAD_X * 2));
  const py = (n: NetworkNode) =>
    round(PAD_TOP + (n.y / 100) * (H - PAD_TOP - PAD_BOTTOM));

  const pathOf = (e: NetworkEdge) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) return "";
    const [x1, y1, x2, y2] = [px(a), py(a), px(b), py(b)];
    // A slight bow keeps two lines that share a node from reading as one.
    const cx = round((x1 + x2) / 2 - (y2 - y1) * 0.08);
    const cy = round((y1 + y2) / 2 + (x2 - x1) * 0.08);
    return `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`;
  };

  // Each packet is a short dash sliding along its line. Web Animations keep it in step with the page.
  const hiddenKey = hidden.join(",");
  React.useEffect(() => {
    if (reduce) return;
    const svg = svgRef.current;
    if (!svg) return;
    const running = [...svg.querySelectorAll("[data-packet]")].map((el, i) =>
      el.animate([{ strokeDashoffset: 1.06 }, { strokeDashoffset: 0 }], {
        duration: 2000,
        iterations: Infinity,
        iterationStart: (i * 0.37) % 1,
        easing: "linear",
      }),
    );
    return () => running.forEach((a) => a.cancel());
  }, [reduce, hiddenKey]);

  const select = (node: NetworkNode) => {
    setSelected(node.id);
    onSelectNode?.(node);
  };

  const toggleKind = (kind: NetworkKind) => {
    const next = hidden.includes(kind)
      ? hidden.filter((k) => k !== kind)
      : [...hidden, kind];
    setHidden(next);
    if (next.includes(current.kind)) {
      const first = nodes.find((n) => !next.includes(n.kind));
      if (first) setSelected(first.id);
    }
  };

  return (
    <section
      aria-label={title}
      className={`@container w-full rounded-xl border ${className ?? ""}`}
      style={{
        background: c.card,
        borderColor: c.border,
        color: c.text,
        fontFamily: FONT,
        ...style,
      }}
      {...rest}
    >
      <div className="p-5 pb-3 @2xl:p-6 @2xl:pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              {subtitle}
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums">
              {rateOf(current.id).toLocaleString("en-US")}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px]"
              style={{ color: c.sub }}
            >
              {current.label}, messages a minute
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {KIND_ORDER.map((kind) => {
            const off = hidden.includes(kind);
            return (
              <button
                key={kind}
                type="button"
                data-kind={kind}
                aria-pressed={!off}
                onClick={() => toggleKind(kind)}
                className={`flex h-7 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-opacity motion-safe:duration-150 ${RING}`}
                style={{
                  background: c.chip,
                  color: c.text,
                  opacity: off ? 0.45 : 1,
                }}
              >
                <Dot size={8} color={KINDS[kind].color} />
                {KINDS[kind].label}
                <span className="tabular-nums" style={{ color: c.sub }}>
                  {nodes.filter((n) => n.kind === kind).length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="grid @2xl:grid-cols-[minmax(0,1fr)_240px]"
        style={{ borderColor: c.border }}
      >
        <div ref={mapRef} className="min-w-0" style={{ height: H }}>
          <svg
            ref={svgRef}
            role="group"
            aria-label="Network map"
            width={width}
            height={H}
            className="block"
          >
            {shownEdges.map((e) => {
              const on = e.from === current.id || e.to === current.id;
              const d = pathOf(e);
              const color = KINDS[current.kind].color;
              return (
                <g key={`${e.from}-${e.to}`}>
                  <path
                    d={d}
                    fill="none"
                    stroke={on ? color : c.wire}
                    strokeWidth="1.25"
                    className="motion-safe:transition-[stroke] motion-safe:duration-200"
                  />
                  <path
                    data-packet=""
                    d={d}
                    fill="none"
                    pathLength={1}
                    stroke={on ? c.text : c.faint}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray="0.04 1.02"
                    strokeDashoffset="1.06"
                    opacity={reduce ? 0 : on ? 1 : 0.5}
                  />
                </g>
              );
            })}
            {shownNodes.map((n) => {
              const on = n.id === current.id;
              const near =
                on ||
                edges.some(
                  (e) =>
                    (e.from === current.id && e.to === n.id) ||
                    (e.to === current.id && e.from === n.id),
                );
              const color = KINDS[n.kind].color;
              return (
                <g
                  key={n.id}
                  data-node={n.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={on}
                  aria-label={`${n.label}, ${rateOf(n.id)} messages a minute`}
                  onClick={() => select(n)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      select(n);
                    }
                  }}
                  className="cursor-pointer outline-none [&:focus-visible>circle]:[stroke-width:2] [&:focus-visible>circle]:[stroke:var(--brand-2)]"
                  style={{ opacity: near ? 1 : 0.5 }}
                >
                  <circle
                    cx={px(n)}
                    cy={py(n)}
                    r={R}
                    fill={c.node}
                    stroke={on ? color : c.border}
                    strokeWidth={on ? 1.5 : 1}
                    className="motion-safe:transition-[stroke] motion-safe:duration-200"
                  />
                  <text
                    x={px(n)}
                    y={py(n) + 5}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="590"
                    fill={color}
                  >
                    {n.label.slice(0, 1)}
                  </text>
                  <text
                    x={px(n)}
                    y={py(n) + R + 16}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="510"
                    fill={on ? c.text : c.sub}
                    style={{
                      paintOrder: "stroke",
                      stroke: c.card,
                      strokeWidth: 4,
                    }}
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Every node's details share one cell, so picking one never changes the card's height. */}
        <div
          className="grid border-t p-5 @2xl:border-t-0 @2xl:border-l"
          style={{ borderColor: c.border }}
        >
          {nodes.map((n) => {
            const on = n.id === current.id;
            return (
              <div
                key={n.id}
                aria-hidden={!on}
                className={`min-w-0 [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-200 ${on ? "visible opacity-100" : "invisible opacity-0"}`}
              >
                <p className="m-0 flex items-center gap-2 text-[15px] leading-[22px] font-[590] tracking-[-0.012em]">
                  <Dot size={8} color={KINDS[n.kind].color} />
                  {n.label}
                </p>
                <p
                  className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
                  style={{ color: c.sub, minHeight: 40 }}
                >
                  {n.role}
                </p>
                <ul className="m-0 mt-3 list-none p-0">
                  {linksOf(n.id)
                    .sort((a, b) => b.rate - a.rate)
                    .map((e) => {
                      const out = e.from === n.id;
                      const other = byId.get(out ? e.to : e.from);
                      return (
                        <li
                          key={`${e.from}-${e.to}`}
                          className="flex items-center justify-between gap-3 border-t py-1.5 text-[13px] leading-[20px] tracking-[-0.011em]"
                          style={{ borderColor: c.border }}
                        >
                          <span className="truncate" style={{ color: c.soft }}>
                            <span style={{ color: c.faint }}>
                              {out ? "To " : "From "}
                            </span>
                            {other?.label}
                          </span>
                          <span
                            className="shrink-0 tabular-nums"
                            style={{ color: c.sub }}
                          >
                            {e.rate}
                          </span>
                        </li>
                      );
                    })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
