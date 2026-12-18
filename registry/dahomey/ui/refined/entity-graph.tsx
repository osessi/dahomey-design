"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type GraphNode = { id: string; label: string; type: string };
export type GraphLink = { source: string; target: string; label?: string };
export type GraphType = { id: string; label: string; tone?: "primary" | "brand-2" | "brand-3" | "neutral" };
type Pos = { x: number; y: number };

/**
 * A force-directed layout, computed once and the same every time: nodes start on a circle,
 * push each other apart, links pull their ends together, a light pull keeps the whole near the
 * centre, and the moves shrink as it cools. Returns a position per node id, inside the box.
 */
export function layoutGraph(nodes: GraphNode[], links: GraphLink[], { width = 640, height = 420, iterations = 320, pad = 48 } = {}): Record<string, Pos> {
  const n = nodes.length;
  const out: Record<string, Pos> = {};
  if (!n) return out;
  const cx = width / 2;
  const cy = height / 2;
  const k = Math.sqrt(((width - 2 * pad) * (height - 2 * pad)) / n) * 0.55;
  const p = nodes.map((node, i) => {
    const a = (2 * Math.PI * i) / n;
    return { id: node.id, x: cx + Math.cos(a) * (width / 3), y: cy + Math.sin(a) * (height / 3) };
  });
  const index = new Map(p.map((q, i) => [q.id, i]));
  const edges = links.map((l) => [index.get(l.source), index.get(l.target)]).filter((e): e is [number, number] => e[0] !== undefined && e[1] !== undefined);
  let t = width / 8;
  for (let it = 0; it < iterations; it++) {
    const d = p.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const dx = p[i].x - p[j].x || 0.01;
        const dy = p[i].y - p[j].y || 0.01;
        const dist = Math.max(0.01, Math.hypot(dx, dy));
        const f = (k * k) / dist;
        d[i].x += (dx / dist) * f;
        d[i].y += (dy / dist) * f;
        d[j].x -= (dx / dist) * f;
        d[j].y -= (dy / dist) * f;
      }
    for (const [a, b] of edges) {
      const dx = p[a].x - p[b].x;
      const dy = p[a].y - p[b].y;
      const dist = Math.max(0.01, Math.hypot(dx, dy));
      const f = (dist * dist) / k;
      d[a].x -= (dx / dist) * f;
      d[a].y -= (dy / dist) * f;
      d[b].x += (dx / dist) * f;
      d[b].y += (dy / dist) * f;
    }
    for (let i = 0; i < n; i++) {
      d[i].x += (cx - p[i].x) * 0.25;
      d[i].y += (cy - p[i].y) * 0.25;
      const len = Math.max(0.01, Math.hypot(d[i].x, d[i].y));
      p[i].x = Math.min(width - pad, Math.max(pad, p[i].x + (d[i].x / len) * Math.min(len, t)));
      p[i].y = Math.min(height - pad, Math.max(pad, p[i].y + (d[i].y / len) * Math.min(len, t)));
    }
    t = Math.max(0.5, t * 0.985);
  }
  for (const q of p) out[q.id] = { x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10 };
  return out;
}

/** The closest node in a direction from another one (for the arrow keys), or the same id. */
export function nearestInDirection(pos: Record<string, Pos>, from: string, dir: "up" | "down" | "left" | "right"): string {
  const o = pos[from];
  if (!o) return from;
  let best = from;
  let score = Infinity;
  for (const [id, q] of Object.entries(pos)) {
    if (id === from) continue;
    const dx = q.x - o.x;
    const dy = q.y - o.y;
    const main = dir === "right" ? dx : dir === "left" ? -dx : dir === "down" ? dy : -dy;
    const side = dir === "left" || dir === "right" ? Math.abs(dy) : Math.abs(dx);
    if (main <= 0) continue;
    const s = main + side * 2;
    if (s < score) {
      score = s;
      best = id;
    }
  }
  return best;
}

const toneVar = (tone?: GraphType["tone"]) => (tone === "neutral" ? "var(--muted-foreground)" : `var(--${tone ?? "primary"})`);

/**
 * A graph of entities (people, companies, places…) laid out by forces: node size follows its
 * links, colour its type. Choosing a node lights it and its neighbours and dims the rest, and
 * the side panel lists what it links to (each neighbour is a button). Nodes can be dragged.
 * Keyboard: one stop in the graph, arrows move to the nearest node that way, Enter or Space
 * chooses, Escape clears. The panel is the text version of the graph.
 */
export function EntityGraph({
  nodes,
  links,
  types,
  label = "Graphe des entités",
  defaultSelected,
  emptyText = "Choisis un nœud pour voir ses liens.",
  linksLabel = (n: number) => `${n} lien${n > 1 ? "s" : ""}`,
  className,
}: {
  nodes: GraphNode[];
  links: GraphLink[];
  types: GraphType[];
  label?: string;
  defaultSelected?: string;
  emptyText?: string;
  linksLabel?: (n: number) => string;
  className?: string;
}) {
  // A wide stage, or a tall one in narrow containers so labels stay readable.
  const root = React.useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = React.useState(false);
  React.useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 520));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const W = narrow ? 380 : 640;
  const H = narrow ? 520 : 420;
  const initial = React.useMemo(() => layoutGraph(nodes, links, { width: W, height: H, pad: narrow ? 44 : 48 }), [nodes, links, W, H, narrow]);
  // Dragged positions, kept until the graph itself changes.
  const [moved, setMoved] = React.useState<{ from: Record<string, Pos>; pos: Record<string, Pos> }>({ from: initial, pos: initial });
  const pos = moved.from === initial ? moved.pos : initial;
  const setPos = (f: (prev: Record<string, Pos>) => Record<string, Pos>) => setMoved((m) => ({ from: initial, pos: f(m.from === initial ? m.pos : initial) }));
  const [selected, setSelected] = React.useState<string | null>(defaultSelected ?? null);
  const [active, setActive] = React.useState<string>(defaultSelected ?? nodes[0]?.id ?? "");
  const [hover, setHover] = React.useState<string | null>(null);
  const svg = React.useRef<SVGSVGElement>(null);
  const refs = React.useRef<Record<string, SVGGElement | null>>({});
  const drag = React.useRef<{ id: string; moved: boolean } | null>(null);

  const degree = React.useMemo(() => {
    const m: Record<string, number> = {};
    for (const l of links) {
      m[l.source] = (m[l.source] ?? 0) + 1;
      m[l.target] = (m[l.target] ?? 0) + 1;
    }
    return m;
  }, [links]);
  const typeOf = (id: string) => types.find((t) => t.id === nodes.find((n) => n.id === id)?.type);
  const focusId = hover ?? selected;
  const neighbours = React.useMemo(() => {
    if (!focusId) return null;
    const s = new Set([focusId]);
    for (const l of links) {
      if (l.source === focusId) s.add(l.target);
      if (l.target === focusId) s.add(l.source);
    }
    return s;
  }, [focusId, links]);

  const toSvg = (e: React.PointerEvent) => {
    const el = svg.current;
    const m = el?.getScreenCTM?.();
    if (!el || !m) return null;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: Math.min(W - 20, Math.max(20, pt.x)), y: Math.min(H - 20, Math.max(20, pt.y)) };
  };

  const choose = (id: string | null) => {
    setSelected(id);
    if (id) {
      setActive(id);
      refs.current[id]?.focus();
    }
  };

  const sel = selected ? nodes.find((n) => n.id === selected) : undefined;
  const selLinks = selected ? links.filter((l) => l.source === selected || l.target === selected) : [];

  return (
    <div ref={root} className={cn("@container w-full", className)}>
      <div className="grid gap-3 @min-[44rem]:grid-cols-[minmax(0,1fr)_240px]">
        <div className="relative overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]">
          <svg
            ref={svg}
            viewBox={`0 0 ${W} ${H}`}
            role="group"
            aria-label={label}
            className="block h-auto w-full touch-none select-none"
            onPointerMove={(e) => {
              if (!drag.current) return;
              const p = toSvg(e);
              if (!p) return;
              drag.current.moved = true;
              setPos((prev) => ({ ...prev, [drag.current!.id]: p }));
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerLeave={() => {
              drag.current = null;
            }}
          >
            {links.map((l, i) => {
              const a = pos[l.source];
              const b = pos[l.target];
              if (!a || !b) return null;
              const lit = !!focusId && (l.source === focusId || l.target === focusId);
              return (
                <line
                  key={i}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={lit ? "var(--primary)" : "color-mix(in srgb, var(--foreground) 18%, transparent)"}
                  strokeWidth={lit ? 1.6 : 1}
                  opacity={focusId && !lit ? 0.35 : 1}
                  className="transition-[opacity,stroke] duration-200 motion-reduce:transition-none"
                />
              );
            })}
            {nodes.map((n) => {
              const p = pos[n.id];
              if (!p) return null;
              const r = 7 + Math.min(9, (degree[n.id] ?? 0) * 1.6);
              const color = toneVar(typeOf(n.id)?.tone);
              const dim = !!neighbours && !neighbours.has(n.id);
              const on = selected === n.id;
              return (
                <g
                  key={n.id}
                  ref={(el) => {
                    refs.current[n.id] = el;
                  }}
                  role="button"
                  tabIndex={n.id === active ? 0 : -1}
                  aria-pressed={on}
                  aria-label={`${n.label}, ${typeOf(n.id)?.label ?? n.type}, ${linksLabel(degree[n.id] ?? 0)}`}
                  transform={`translate(${p.x} ${p.y})`}
                  opacity={dim ? 0.28 : 1}
                  className="cursor-pointer outline-none transition-opacity duration-200 motion-reduce:transition-none [&:focus-visible_.ring]:opacity-100"
                  onPointerDown={(e) => {
                    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
                    drag.current = { id: n.id, moved: false };
                  }}
                  onPointerUp={() => {
                    if (drag.current && !drag.current.moved) choose(on ? null : n.id);
                  }}
                  onPointerEnter={() => setHover(n.id)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setActive(n.id)}
                  onKeyDown={(e) => {
                    const dir = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }[e.key] as "up" | undefined;
                    if (dir) {
                      e.preventDefault();
                      const next = nearestInDirection(pos, n.id, dir);
                      setActive(next);
                      refs.current[next]?.focus();
                    } else if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      choose(on ? null : n.id);
                    } else if (e.key === "Escape") setSelected(null);
                  }}
                >
                  <circle className="ring opacity-0" r={r + 5} fill="none" stroke="var(--ring)" strokeWidth={2} />
                  <circle r={r} fill={on ? color : `color-mix(in oklab, ${color} 22%, var(--surface-1, var(--card)))`} stroke={color} strokeWidth={1.5} />
                  <text y={r + 13} textAnchor="middle" fontSize={11.5} fontWeight={on ? 600 : 500} fill="var(--foreground)" style={{ paintOrder: "stroke", stroke: "var(--surface-1, var(--card))", strokeWidth: 4, strokeLinejoin: "round" }}>
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] px-3 py-2">
            {types.map((t) => (
              <li key={t.id} className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <span aria-hidden="true" className="size-2 rounded-full" style={{ background: toneVar(t.tone) }} />
                {t.label}
              </li>
            ))}
          </ul>
        </div>

        <aside aria-live="polite" className="rounded-xl bg-[var(--surface-1,var(--card))] p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]">
          {sel ? (
            <>
              <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{typeOf(sel.id)?.label ?? sel.type}</p>
              <p className="mt-1 text-[17px] font-semibold tracking-[-0.015em]">{sel.label}</p>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">{linksLabel(selLinks.length)}</p>
              <ul className="mt-3 grid gap-px">
                {selLinks.map((l, i) => {
                  const other = l.source === sel.id ? l.target : l.source;
                  const o = nodes.find((x) => x.id === other);
                  if (!o) return null;
                  return (
                    <li key={i}>
                      <button type="button" onClick={() => choose(other)} className={cn("flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-[var(--surface-2,var(--muted))]", FOCUS)}>
                        <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: toneVar(typeOf(other)?.tone) }} />
                        <span className="min-w-0 flex-1 truncate text-[13px]">{o.label}</span>{" "}
                        {l.label ? <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground">{l.label}</span> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p className="text-[13px] leading-relaxed text-muted-foreground">{emptyText}</p>
          )}
        </aside>
      </div>
    </div>
  );
}
