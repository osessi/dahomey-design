"use client";

import * as React from "react";
import { Map, useMap, type MapProps } from "./map";
import { formatNumber, MAP_ACCENT, radiusScale } from "./map-core";
import { MapTooltip } from "./map-tooltip";

/*
 * Proportional circles: the area of each circle grows with its value. The
 * largest are drawn first so the small ones stay on top; circles keep their
 * size while the map zooms. A size legend shows three reference values; the
 * list alternative is a table sorted by value.
 */

export type Bubble = { id: string; name: string; lon: number; lat: number; value: number };

export type BubbleMapProps = Omit<MapProps, "list" | "footer"> & {
  bubbles: Bubble[];
  /** Radius of the largest circle, in pixels. */
  maxRadius?: number;
  format?: (value: number) => string;
  /** Title of the legend and of the value column. */
  legendTitle?: string;
  note?: React.ReactNode;
  tooltip?: boolean;
};

export function BubbleMap({ bubbles, maxRadius = 28, format = formatNumber, legendTitle = "Valeur", note, tooltip = true, children, ...props }: BubbleMapProps) {
  const max = Math.max(0, ...bubbles.map((b) => b.value));
  const radius = radiusScale(max, maxRadius);
  const sorted = [...bubbles].sort((a, b) => b.value - a.value);
  const refs = niceSteps(max);

  const legend = (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-2" data-slot="bubble-legend">
      <p className="w-full text-xs font-medium text-muted-foreground">{legendTitle}</p>
      <svg aria-hidden="true" width={maxRadius * 2 + 4} height={maxRadius * 2 + 4} className="shrink-0 overflow-visible">
        {refs.map((v) => {
          const r = radius(v);
          return <circle key={v} cx={maxRadius + 2} cy={maxRadius * 2 + 2 - r} r={r} fill="none" stroke="var(--muted-foreground)" strokeWidth={1} />;
        })}
      </svg>
      <ul className="grid gap-0.5 font-mono text-[11px] text-muted-foreground tabular-nums" aria-label={`Légende : ${legendTitle}`}>
        {[...refs].reverse().map((v) => (
          <li key={v}>{format(v)}</li>
        ))}
      </ul>
      {note && <p className="w-full text-[11px] text-muted-foreground">{note}</p>}
    </div>
  );

  const table = (
    <table className="w-full text-[13px]">
      <thead>
        <tr className="text-left text-xs text-muted-foreground">
          <th scope="col" className="py-1 font-medium">
            Lieu
          </th>
          <th scope="col" className="py-1 text-right font-medium">
            {legendTitle}
          </th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((b) => (
          <tr key={b.id}>
            <th scope="row" className="py-0.5 text-left font-normal">
              {b.name}
            </th>
            <td className="py-0.5 text-right font-mono tabular-nums">{format(b.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <Map {...props} footer={legend} list={table} listTitle={`Voir les valeurs (${bubbles.length})`}>
      <Bubbles bubbles={sorted} radius={radius} format={format} />
      {children}
      {tooltip && <MapTooltip />}
    </Map>
  );
}

function Bubbles({ bubbles, radius, format }: { bubbles: Bubble[]; radius: (v: number) => number; format: (v: number) => string }) {
  const { project, unit, setHover, hover } = useMap();
  return (
    <g data-slot="bubbles" aria-hidden="true">
      {bubbles.map((b) => {
        const p = project([b.lon, b.lat]);
        if (!p) return null;
        const r = radius(b.value) * unit;
        const isHover = hover?.key === `bubble:${b.id}`;
        return (
          <circle
            key={b.id}
            cx={p[0]}
            cy={p[1]}
            r={r}
            fill={`color-mix(in oklab, ${MAP_ACCENT} 42%, transparent)`}
            stroke={isHover ? "var(--foreground)" : MAP_ACCENT}
            strokeWidth={(isHover ? 1.75 : 1.1) * unit}
            onPointerEnter={() => setHover({ key: `bubble:${b.id}`, title: b.name, detail: format(b.value), x: p[0], y: p[1] - r, source: "pointer" })}
            onPointerLeave={() => setHover(null)}
          />
        );
      })}
    </g>
  );
}

/** Three round reference values for the size legend: max, about half, about a tenth. */
export function niceSteps(max: number): number[] {
  if (max <= 0) return [];
  const round = (v: number) => {
    const p = 10 ** Math.floor(Math.log10(v));
    const n = v / p;
    return (n >= 5 ? 5 : n >= 2 ? 2 : 1) * p;
  };
  const top = round(max);
  return [...new Set([round(top / 10), round(top / 2.5), top])].filter((v) => v > 0);
}
