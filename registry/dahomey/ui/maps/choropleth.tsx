"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Map, type MapProps } from "./map";
import { classBreaks, classFill, classOf, formatNumber, MAP_LAND, regionsOf, type ClassMethod, type RegionFeature } from "./map-core";
import { MapTooltip } from "./map-tooltip";

/*
 * A choropleth: each region filled by the class of its value, flat steps of
 * the theme's accent from light to full. The legend lists the classes with
 * their ranges; pointing at or pressing a class brings its regions forward.
 * The list alternative is a table of the regions sorted by value.
 */

export type ChoroplethProps = Omit<MapProps, "regionFill" | "regionDetail" | "list" | "emphasis" | "footer"> & {
  /** Values by region id (ISO 3166-2 for subdivisions, ISO 3166-1 alpha-2 for countries). */
  values: Record<string, number | null | undefined>;
  /** Number of classes, 2 to 9. */
  classes?: number;
  method?: ClassMethod;
  format?: (value: number) => string;
  /** Title of the legend and of the value column, e.g. « Habitants ». */
  legendTitle?: string;
  /** A short note under the legend, e.g. the source or « Données d'exemple ». */
  note?: React.ReactNode;
  /** Show the tooltip. On by default. */
  tooltip?: boolean;
};

export function Choropleth({
  data,
  values,
  classes = 5,
  method = "quantile",
  format = formatNumber,
  legendTitle = "Valeur",
  note,
  tooltip = true,
  children,
  ...props
}: ChoroplethProps) {
  const [focusClass, setFocusClass] = React.useState<number | null>(null);
  const [pinned, setPinned] = React.useState<number | null>(null);
  const regions = React.useMemo(() => {
    return regionsOf(data).map((r) => ({ ...r, value: values[r.id] ?? null }));
  }, [data, values]);
  const breaks = React.useMemo(() => classBreaks(regions.map((r) => r.value).filter((v): v is number => v != null), classes, method), [regions, classes, method]);
  const min = Math.min(...regions.map((r) => r.value ?? Infinity));
  const n = breaks.length;
  const classIndex = (id: string) => classOf(values[id], breaks);
  const missing = regions.some((r) => r.value == null);
  const shown = pinned ?? focusClass;
  const emphasis = React.useMemo(() => (shown == null ? null : new Set(regions.filter((r) => classOf(r.value, breaks) === shown).map((r) => r.id))), [shown, regions, breaks]);

  const label = (r: RegionFeature) => {
    const v = values[r.id];
    return v == null ? `${r.properties.name} : sans donnée` : `${r.properties.name} : ${format(v)}`;
  };
  const sorted = [...regions].sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity) || a.name.localeCompare(b.name, "fr"));

  const legend = (
    <div data-slot="choropleth-legend" className="grid gap-1.5">
      <p className="text-xs font-medium text-muted-foreground">{legendTitle}</p>
      <ul className="flex flex-wrap gap-1" aria-label={`Légende : ${legendTitle}`}>
        {breaks.map((b, i) => {
          const from = i === 0 ? min : breaks[i - 1];
          return (
            <li key={i}>
              <button
                type="button"
                aria-pressed={pinned === i}
                onPointerEnter={() => setFocusClass(i)}
                onPointerLeave={() => setFocusClass(null)}
                onFocus={() => setFocusClass(i)}
                onBlur={() => setFocusClass(null)}
                onClick={() => setPinned((p) => (p === i ? null : i))}
                className={cn(
                  "flex h-7 items-center gap-1.5 rounded-md px-1.5 font-mono text-[11px] text-muted-foreground tabular-nums transition-colors outline-none hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-2 aria-pressed:text-foreground motion-reduce:transition-none",
                )}
              >
                <span aria-hidden="true" className="size-3 shrink-0 rounded-[3px]" style={{ background: classFill(i, n) }} />
                {format(from)}–{format(b)}
              </button>
            </li>
          );
        })}
        {missing && (
          <li className="flex h-7 items-center gap-1.5 px-1.5 text-[11px] text-muted-foreground">
            <span aria-hidden="true" className="size-3 shrink-0 rounded-[3px]" style={{ background: MAP_LAND }} />
            Sans donnée
          </li>
        )}
      </ul>
      {note && <p className="text-[11px] text-muted-foreground">{note}</p>}
    </div>
  );

  const table = (
    <table className="w-full text-[13px]">
      <caption className="sr-only">
        {props.label ?? data.name} : {legendTitle}
      </caption>
      <thead>
        <tr className="text-left text-xs text-muted-foreground">
          <th scope="col" className="py-1 font-medium">
            Région
          </th>
          <th scope="col" className="py-1 text-right font-medium">
            {legendTitle}
          </th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((r) => (
          <tr key={r.id}>
            <th scope="row" className="py-0.5 text-left font-normal">
              <span aria-hidden="true" className="mr-2 inline-block size-2.5 rounded-[2px] align-middle" style={{ background: classFill(classOf(r.value, breaks), n) }} />
              {r.name}
            </th>
            <td className="py-0.5 text-right font-mono tabular-nums">{r.value == null ? "—" : format(r.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <Map
      {...props}
      data={data}
      regionFill={(r) => classFill(classIndex(r.id), n)}
      regionLabel={label}
      regionDetail={(r) => (values[r.id] == null ? "Sans donnée" : format(values[r.id] as number))}
      emphasis={emphasis}
      footer={legend}
      list={table}
      listTitle={`Voir les valeurs (${regions.length})`}
    >
      {children}
      {tooltip && <MapTooltip />}
    </Map>
  );
}
