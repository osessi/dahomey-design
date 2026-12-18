"use client";

import * as React from "react";
import { Map, useMap, type MapProps } from "./map";
import { formatNumber, MAP_ACCENT, MAP_BORDER } from "./map-core";
import { MapTooltip } from "./map-tooltip";

/*
 * Flows between places: curved arcs from origin to destination, their width
 * following the value, an arrowhead at the end and a pulse that travels
 * along each arc. With reduced motion the arcs stay still. The list
 * alternative is a table of the flows.
 */

export type FlowPoint = { name: string; lon: number; lat: number };
export type Flow = { id?: string; from: FlowPoint; to: FlowPoint; value?: number };

export type FlowMapProps = Omit<MapProps, "list" | "footer"> & {
  flows: Flow[];
  format?: (value: number) => string;
  /** Title of the value column, e.g. « Voyageurs ». */
  valueTitle?: string;
  /** Seconds for a pulse to travel an arc. */
  duration?: number;
  note?: React.ReactNode;
  tooltip?: boolean;
};

export function FlowMap({ flows, format = formatNumber, valueTitle = "Valeur", duration = 2.4, note, tooltip = true, children, ...props }: FlowMapProps) {
  const table = (
    <table className="w-full text-[13px]">
      <thead>
        <tr className="text-left text-xs text-muted-foreground">
          <th scope="col" className="py-1 font-medium">
            Départ
          </th>
          <th scope="col" className="py-1 font-medium">
            Arrivée
          </th>
          {flows.some((f) => f.value != null) && (
            <th scope="col" className="py-1 text-right font-medium">
              {valueTitle}
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {flows.map((f, i) => (
          <tr key={f.id ?? i}>
            <td className="py-0.5">{f.from.name}</td>
            <td className="py-0.5">{f.to.name}</td>
            {f.value != null && <td className="py-0.5 text-right font-mono tabular-nums">{format(f.value)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <Map {...props} footer={note ? <p className="text-[11px] text-muted-foreground">{note}</p> : undefined} list={table} listTitle={`Voir les flux (${flows.length})`}>
      <Arcs flows={flows} format={format} duration={duration} />
      {children}
      {tooltip && <MapTooltip />}
    </Map>
  );
}

function Arcs({ flows, format, duration }: { flows: Flow[]; format: (v: number) => string; duration: number }) {
  const { project, unit, reducedMotion, setHover, hover } = useMap();
  const max = Math.max(1, ...flows.map((f) => f.value ?? 1));
  const ends = new globalThis.Map<string, { x: number; y: number; name: string }>();
  const arcs = flows
    .map((f, i) => {
      const a = project([f.from.lon, f.from.lat]);
      const b = project([f.to.lon, f.to.lat]);
      if (!a || !b) return null;
      ends.set(`${f.from.lon},${f.from.lat}`, { x: a[0], y: a[1], name: f.from.name });
      ends.set(`${f.to.lon},${f.to.lat}`, { x: b[0], y: b[1], name: f.to.name });
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      // Control point to the left of the chord, a quarter of its length away.
      const c: [number, number] = [(a[0] + b[0]) / 2 + (dy / len) * len * 0.22, (a[1] + b[1]) / 2 - (dx / len) * len * 0.22];
      const width = (1.2 + 2.8 * Math.sqrt((f.value ?? 1) / max)) * unit;
      // Arrowhead along the tangent at the end (from the control point to the end).
      const tx = b[0] - c[0];
      const ty = b[1] - c[1];
      const tl = Math.hypot(tx, ty) || 1;
      const ux = tx / tl;
      const uy = ty / tl;
      const head = 5 * unit + width;
      const tip: [number, number] = [b[0] - ux * 5 * unit, b[1] - uy * 5 * unit];
      const arrow = `M${tip[0] - ux * head - uy * head * 0.55},${tip[1] - uy * head + ux * head * 0.55}L${tip[0]},${tip[1]}L${tip[0] - ux * head + uy * head * 0.55},${tip[1] - uy * head - ux * head * 0.55}`;
      return { key: f.id ?? String(i), f, d: `M${a[0]},${a[1]}Q${c[0]},${c[1]} ${b[0]},${b[1]}`, width, arrow, mid: [(a[0] + 2 * c[0] + b[0]) / 4, (a[1] + 2 * c[1] + b[1]) / 4] as [number, number], i };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <g data-slot="flows" aria-hidden="true" fill="none" strokeLinecap="round">
      {arcs.map(({ key, f, d, width, arrow, mid, i }) => {
        const isHover = hover?.key === `flow:${key}`;
        const show = () => setHover({ key: `flow:${key}`, title: `${f.from.name} → ${f.to.name}`, detail: f.value != null ? format(f.value) : undefined, x: mid[0], y: mid[1], source: "pointer" });
        return (
          <g key={key}>
            <path d={d} stroke={MAP_ACCENT} strokeOpacity={isHover ? 0.9 : 0.38} strokeWidth={width} />
            {!reducedMotion && (
              <path d={d} pathLength={1} stroke={MAP_ACCENT} strokeWidth={width} strokeDasharray="0.14 0.86" strokeDashoffset={1}>
                <animate attributeName="stroke-dashoffset" from="1" to="0" dur={`${duration}s`} begin={`${(i * 0.37) % duration}s`} repeatCount="indefinite" />
              </path>
            )}
            <path d={arrow} stroke={MAP_ACCENT} strokeWidth={Math.max(1.4 * unit, width * 0.8)} strokeLinejoin="round" />
            {/* A wide invisible stroke to point at the arc. */}
            <path d={d} stroke="transparent" strokeWidth={14 * unit} onPointerEnter={show} onPointerLeave={() => setHover(null)} />
          </g>
        );
      })}
      {[...ends.values()].map((e) => (
        <circle key={`${e.x},${e.y}`} cx={e.x} cy={e.y} r={3.5 * unit} fill={MAP_ACCENT} stroke={MAP_BORDER} strokeWidth={1.5 * unit} />
      ))}
    </g>
  );
}
