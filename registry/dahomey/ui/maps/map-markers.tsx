"use client";

import * as React from "react";
import { useMap } from "./map";
import { clusterPoints, MAP_ACCENT, MAP_BORDER } from "./map-core";

/*
 * Points on a map: cities, offices, events. Markers closer than `radius`
 * pixels gather into a cluster that shows their number; pressing a cluster
 * zooms onto its members. Markers keep their size while the map zooms.
 * Labels are placed beside the markers that have room, biggest first.
 * The arrows move between markers; Enter opens one (or zooms into a cluster).
 */

export type MapMarker = {
  id: string;
  name: string;
  lon: number;
  lat: number;
  /** Line under the name in the tooltip. */
  detail?: string;
  /** Drawn as a ring around a dot, e.g. a capital. */
  major?: boolean;
  /** Order of importance for clustering and labels (higher first). */
  weight?: number;
};

export type MapMarkersProps = {
  markers: MapMarker[];
  /** Gather nearby markers. On by default. */
  cluster?: boolean;
  /** Cluster radius in pixels. */
  radius?: number;
  /** Names beside the markers, where they fit. */
  labels?: boolean;
  onSelect?: (marker: MapMarker) => void;
  /** Accessible name of the group. */
  label?: string;
};

type Item = { key: string; x: number; y: number; members: MapMarker[] };
type Box = [number, number, number, number];

const overlaps = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

export function MapMarkers({ markers, cluster = true, radius = 26, labels = false, onSelect, label = "Lieux" }: MapMarkersProps) {
  const { project, projection, unit, setHover, hover, zoomToBox, width, height, labelBoxes } = useMap();
  const [active, setActive] = React.useState(0);
  const refs = React.useRef<(SVGGElement | null)[]>([]);

  const items = React.useMemo<Item[]>(() => {
    const points = markers
      .map((m) => {
        const p = project([m.lon, m.lat]);
        return p ? { x: p[0], y: p[1], item: m, weight: m.weight ?? (m.major ? 1e12 : 0) } : null;
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);
    const groups = cluster ? clusterPoints(points, radius * unit) : points.map((p) => ({ x: p.x, y: p.y, items: [p.item] }));
    return groups
      .map((g) => ({ key: g.items.map((m) => m.id).join("+"), x: g.x, y: g.y, members: g.items }))
      .sort((a, b) => a.x - b.x || a.y - b.y);
  }, [markers, project, cluster, radius, unit]);

  // Labels: biggest first, kept when they overlap no other marker, no region name and no label.
  const placed = React.useMemo(() => {
    const out = new globalThis.Map<string, { side: string; box: Box }>();
    if (!labels) return out;
    const font = 11 * unit;
    const dot = (i: Item): Box => [i.x - 5 * unit, i.y - 5 * unit, i.x + 5 * unit, i.y + 5 * unit];
    const taken: [number, number, number, number][] = [...labelBoxes];
    const hits = (box: [number, number, number, number], self: Item) =>
      items.some((o) => o !== self && overlaps(dot(o), box)) || taken.some((b) => overlaps(b, box));
    const order = items.filter((i) => i.members.length === 1).sort((a, b) => Number(!!b.members[0].major) - Number(!!a.members[0].major) || (b.members[0].weight ?? 0) - (a.members[0].weight ?? 0));
    for (const i of order) {
      const w = i.members[0].name.length * font * 0.58;
      // Right of the marker, else left of it.
      const right: [number, number, number, number] = [i.x + 8 * unit, i.y - font * 0.7, i.x + 8 * unit + w, i.y + font * 0.7];
      const left: [number, number, number, number] = [i.x - 8 * unit - w, i.y - font * 0.7, i.x - 8 * unit, i.y + font * 0.7];
      const h = font * 1.3;
      const below: Box = [i.x - w / 2, i.y + 7 * unit, i.x + w / 2, i.y + 7 * unit + h];
      const above: Box = [i.x - w / 2, i.y - 7 * unit - h, i.x + w / 2, i.y - 7 * unit];
      const aboveLeft: Box = [i.x - 3 * unit - w, i.y - 5 * unit - h, i.x - 3 * unit, i.y - 5 * unit];
      const aboveRight: Box = [i.x + 3 * unit, i.y - 5 * unit - h, i.x + 3 * unit + w, i.y - 5 * unit];
      const sides = [["R", right], ["L", left], ["B", below], ["T", above], ["TL", aboveLeft], ["TR", aboveRight]] as const;
      const hit = sides.find(([, b]) => b[0] >= 0 && b[2] <= width && b[1] >= 0 && b[3] <= height && !hits(b, i));
      if (!hit) continue;
      taken.push(hit[1]);
      out.set(i.key, { side: hit[0], box: hit[1] });
    }
    return out;
  }, [items, labels, unit, width, height, labelBoxes]);

  const at = Math.min(active, Math.max(0, items.length - 1));

  const open = (item: Item) => {
    if (item.members.length > 1) {
      const pts = item.members.map((m) => projection([m.lon, m.lat])).filter((p): p is [number, number] => !!p);
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const pad = 30;
      zoomToBox([
        [Math.min(...xs) - pad, Math.min(...ys) - pad],
        [Math.max(...xs) + pad, Math.max(...ys) + pad],
      ]);
    } else onSelect?.(item.members[0]);
  };

  const describe = (item: Item) =>
    item.members.length > 1 ? `${item.members.length} lieux : ${item.members.map((m) => m.name).join(", ")}` : `${item.members[0].name}${item.members[0].detail ? `, ${item.members[0].detail}` : ""}`;

  const show = (item: Item, source: "pointer" | "focus") =>
    setHover({
      key: `marker:${item.key}`,
      title: item.members.length > 1 ? `${item.members.length} lieux` : item.members[0].name,
      detail: item.members.length > 1 ? item.members.map((m) => m.name).slice(0, 4).join(", ") + (item.members.length > 4 ? "…" : "") : item.members[0].detail,
      x: item.x,
      y: item.y - 8 * unit,
      source,
    });

  const onKey = (e: React.KeyboardEvent, index: number) => {
    let next = index;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % items.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open(items[index]);
      return;
    } else return;
    e.preventDefault();
    e.stopPropagation();
    setActive(next);
    refs.current[next]?.focus();
  };

  const interactive = !!onSelect;
  return (
    <g role="group" aria-label={`${label} (${markers.length})`} data-slot="map-markers">
      {items.map((item, index) => {
        const isCluster = item.members.length > 1;
        const m = item.members[0];
        const isHover = hover?.key === `marker:${item.key}`;
        const r = isCluster ? (10 + Math.min(8, Math.log2(item.members.length) * 3)) * unit : (m.major ? 6 : 4.5) * unit;
        if (item.x < -r || item.x > width + r || item.y < -r || item.y > height + r) return null;
        return (
          <g
            key={item.key}
            ref={(el) => {
              refs.current[index] = el;
            }}
            role={isCluster || interactive ? "button" : "img"}
            tabIndex={index === at ? 0 : -1}
            aria-label={isCluster ? `${describe(item)}. Zoomer sur ce groupe` : describe(item)}
            data-marker={isCluster ? "cluster" : m.id}
            className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-[var(--foreground)]"
            onPointerEnter={() => show(item, "pointer")}
            onPointerLeave={() => setHover(null)}
            onFocus={() => {
              setActive(index);
              show(item, "focus");
            }}
            onBlur={() => setHover(null)}
            onClick={(e) => {
              e.stopPropagation();
              open(item);
            }}
            onKeyDown={(e) => onKey(e, index)}
          >
            {isCluster ? (
              <>
                <circle cx={item.x} cy={item.y} r={r} fill={MAP_ACCENT} stroke={isHover ? "var(--foreground)" : MAP_BORDER} strokeWidth={2 * unit} />
                <text
                  x={item.x}
                  y={item.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={11 * unit}
                  fontWeight={600}
                  fill="var(--primary-foreground, var(--background))"
                  className="font-sans tabular-nums"
                  pointerEvents="none"
                >
                  {item.members.length}
                </text>
              </>
            ) : m.major ? (
              <>
                <circle cx={item.x} cy={item.y} r={r} fill={MAP_BORDER} stroke={isHover ? "var(--foreground)" : MAP_ACCENT} strokeWidth={2 * unit} />
                <circle cx={item.x} cy={item.y} r={2.5 * unit} fill={MAP_ACCENT} />
              </>
            ) : (
              <circle cx={item.x} cy={item.y} r={r} fill={MAP_ACCENT} stroke={isHover ? "var(--foreground)" : MAP_BORDER} strokeWidth={1.5 * unit} />
            )}
            {/* A larger, invisible target for touch. */}
            <circle cx={item.x} cy={item.y} r={Math.max(r, 14 * unit)} fill="transparent" />
            {placed.has(item.key) && (
              <text
                x={placed.get(item.key)!.side === "L" || placed.get(item.key)!.side === "TL" ? placed.get(item.key)!.box[2] : placed.get(item.key)!.side === "R" || placed.get(item.key)!.side === "TR" ? placed.get(item.key)!.box[0] : item.x}
                y={(placed.get(item.key)!.box[1] + placed.get(item.key)!.box[3]) / 2}
                textAnchor={placed.get(item.key)!.side.endsWith("L") ? "end" : placed.get(item.key)!.side.endsWith("R") ? "start" : "middle"}
                dominantBaseline="central"
                fontSize={11 * unit}
                fontWeight={m.major ? 600 : 500}
                fill="var(--foreground)"
                className="font-sans"
                pointerEvents="none"
                aria-hidden="true"
              >
                {m.name}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
