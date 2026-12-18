/*
 * Sankey diagram: flows between stages (sources → channels → outcomes). Flat links tinted by
 * the colour of their origin, nodes as thin bars, names and totals beside them. The pointer or
 * the arrow keys pick a flow and the others step back. Layout by d3-sankey.
 */
"use client";

import { sankey as d3sankey, sankeyLinkHorizontal, type SankeyLink, type SankeyNode } from "d3-sankey";
import * as React from "react";
import { type ValueFormat, formatPercent, formatValue, ink, seriesColor } from "./chart-core";
import { ChartFrame, ChartTooltip, PlotSurface, useEntrance, useWidth } from "./chart-frame";

export type SankeyNodeInput = { id: string; label: string; color?: string };
export type SankeyLinkInput = { source: string; target: string; value: number };

export type SankeyProps = {
  nodes: SankeyNodeInput[];
  links: SankeyLinkInput[];
  label: string;
  summary?: string;
  format?: ValueFormat;
  /** Height in px. Default 320. */
  height?: number;
  /** Below this width the diagram scrolls sideways. Default 560. */
  minWidth?: number;
  /** Node bar width in px. Default 8. */
  nodeWidth?: number;
  /** Space between nodes of a column in px. Default 18. */
  nodePadding?: number;
  locale?: string;
  className?: string;
};

type N = SankeyNodeInput & { color: string };
type L = { value: number };

export function Sankey({ nodes, links, label, summary, format, height = 320, minWidth = 560, nodeWidth = 8, nodePadding = 18, locale = "fr-FR", className }: SankeyProps) {
  const fr = locale.startsWith("fr");
  const [box, width] = useWidth<HTMLDivElement>();
  const entrance = useEntrance(box);
  const [active, setActive] = React.useState<number | null>(null);
  const w = Math.max(width, minWidth);

  const graph = React.useMemo(() => {
    if (!width) return null;
    const layout = d3sankey<N, L>()
      .nodeId((d) => d.id)
      .nodeWidth(nodeWidth)
      .nodePadding(nodePadding)
      .nodeSort(null)
      .extent([
        [1, 8],
        [w - 1, height - 8],
      ]);
    const g = layout({ nodes: nodes.map((n) => ({ ...n, color: "" })), links: links.map((l) => ({ ...l })) });
    // Colours: sources take the theme colours in order; every other node takes the colour of its largest inflow.
    const sources = g.nodes.filter((n) => !n.targetLinks?.length);
    sources.forEach((n, i) => (n.color = n.color || nodes.find((x) => x.id === n.id)?.color || seriesColor(i)));
    for (const n of [...g.nodes].sort((a, b) => (a.depth ?? 0) - (b.depth ?? 0))) {
      if (n.color) continue;
      const own = nodes.find((x) => x.id === n.id)?.color;
      const biggest = [...(n.targetLinks ?? [])].sort((a, b) => b.value - a.value)[0];
      n.color = own ?? (biggest?.source as SankeyNode<N, L>)?.color ?? ink(50);
    }
    return g;
  }, [width, w, height, nodes, links, nodeWidth, nodePadding]);

  const node = (x: SankeyNode<N, L> | string | number) => x as SankeyNode<N, L>;
  const linkPath = sankeyLinkHorizontal();
  const linkList = (graph?.links ?? []) as SankeyLink<N, L>[];
  const outOf = (n: SankeyNode<N, L>) => (n.sourceLinks ?? []).reduce((s, l) => s + l.value, 0);

  const describe = (l: SankeyLink<N, L>) => {
    const s = node(l.source);
    const share = outOf(s) ? l.value / outOf(s) : 0;
    return { from: s.label, to: node(l.target).label, value: formatValue(l.value, format), share: formatPercent(share, 0, locale) };
  };
  const sourceTotals = nodes
    .filter((n) => !links.some((l) => l.target === n.id))
    .map((n) => `${n.label} ${formatValue(links.filter((l) => l.source === n.id).reduce((s, l) => s + l.value, 0), format)}`);
  const biggest = [...links].sort((a, b) => b.value - a.value)[0];
  const nameOf = (id: string) => nodes.find((n) => n.id === id)?.label ?? id;
  const autoSummary =
    summary ??
    (fr
      ? `${links.length} flux. Départs : ${sourceTotals.join(", ")}.${biggest ? ` Le plus gros : ${nameOf(biggest.source)} vers ${nameOf(biggest.target)}, ${formatValue(biggest.value, format)}.` : ""}`
      : `${links.length} flows. Sources: ${sourceTotals.join(", ")}.${biggest ? ` Largest: ${nameOf(biggest.source)} to ${nameOf(biggest.target)}, ${formatValue(biggest.value, format)}.` : ""}`);
  const table = { head: fr ? ["Depuis", "Vers", "Valeur"] : ["From", "To", "Value"], rows: links.map((l) => [nameOf(l.source), nameOf(l.target), formatValue(l.value, format)]) };

  const act = active !== null ? linkList[active] : null;
  const tip = act ? { x: (node(act.source).x1! + node(act.target).x0!) / 2, y: ((act.y0 ?? 0) + (act.y1 ?? 0)) / 2 - 30 } : null;
  const touches = (n: SankeyNode<N, L>) => act && (node(act.source) === n || node(act.target) === n);

  return (
    <ChartFrame label={label} summary={autoSummary} table={table} className={className}>
      <div ref={box} className="w-full overflow-x-auto overflow-y-hidden [scrollbar-width:thin]">
        {graph && (
          <PlotSurface
            label={label}
            count={linkList.length}
            active={active}
            onActiveChange={setActive}
            keys="both"
            announce={act ? (({ from, to, value, share }) => `${from} vers ${to} : ${value}, ${share} de ${from}`)(describe(act)) : ""}
            style={{ width: w, height }}
          >
            <svg aria-hidden="true" width={w} height={height} className="block overflow-visible">
              <g fill="none">
                {linkList.map((l, i) => {
                  const on = active === i;
                  return (
                    <path
                      key={i}
                      d={linkPath(l) ?? ""}
                      stroke={node(l.source).color}
                      strokeWidth={Math.max(1, l.width ?? 1)}
                      strokeOpacity={active === null ? 0.26 : on ? 0.55 : 0.08}
                      onPointerEnter={() => setActive(i)}
                      style={{
                        opacity: entrance.shown ? 1 : 0,
                        transition: entrance.animate ? `stroke-opacity 200ms, opacity 600ms ease-out ${200 + (node(l.source).depth ?? 0) * 160}ms` : "stroke-opacity 200ms",
                      }}
                    />
                  );
                })}
              </g>
              {graph.nodes.map((n) => {
                const left = (n.x0 ?? 0) < w / 2;
                const dim = act && !touches(n);
                const total = Math.max(n.value ?? 0, 0);
                return (
                  <g key={n.id} opacity={dim ? 0.4 : 1} className="transition-opacity duration-200 motion-reduce:transition-none">
                    <rect
                      x={n.x0}
                      y={n.y0}
                      width={(n.x1 ?? 0) - (n.x0 ?? 0)}
                      height={Math.max(1, (n.y1 ?? 0) - (n.y0 ?? 0))}
                      rx={2}
                      fill={n.color}
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                        transform: entrance.shown ? "scaleY(1)" : "scaleY(0)",
                        transition: entrance.animate ? `transform 600ms cubic-bezier(0.22,1,0.36,1) ${(n.depth ?? 0) * 160}ms` : undefined,
                      }}
                    />
                    <text
                      x={left ? (n.x1 ?? 0) + 8 : (n.x0 ?? 0) - 8}
                      y={((n.y0 ?? 0) + (n.y1 ?? 0)) / 2}
                      textAnchor={left ? "start" : "end"}
                      fontSize={12.5}
                      fill="var(--foreground)"
                    >
                      <tspan dy="-0.15em">{n.label}</tspan>
                      <tspan x={left ? (n.x1 ?? 0) + 8 : (n.x0 ?? 0) - 8} dy="1.25em" fontSize={11} fill="var(--muted-foreground)" fontFamily="var(--font-mono, ui-monospace, monospace)">
                        {formatValue(total, format)}
                      </tspan>
                    </text>
                  </g>
                );
              })}
            </svg>
            {act && tip && (
              <ChartTooltip
                x={tip.x}
                y={Math.max(0, tip.y)}
                width={w}
                title={`${describe(act).from} → ${describe(act).to}`}
                rows={[
                  { label: fr ? "Valeur" : "Value", value: describe(act).value, color: node(act.source).color },
                  { label: fr ? `Part de ${describe(act).from}` : `Share of ${describe(act).from}`, value: describe(act).share },
                ]}
              />
            )}
          </PlotSurface>
        )}
      </div>
    </ChartFrame>
  );
}
