"use client";

import * as React from "react";
import { Map, type MapProps } from "./map";
import { regionsOf } from "./map-core";
import { MapTooltip } from "./map-tooltip";

/*
 * Pick regions on a map: a click (or Enter, Space) adds or removes one. The
 * regions are the options of a multi-select listbox; the same choice can be
 * made from the checkbox list under the map. Controlled (`value`) or not
 * (`defaultValue`), with an optional maximum.
 */

export type RegionSelectProps = Omit<MapProps, "regionMode" | "selected" | "onRegionClick" | "list" | "footer"> & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Most regions that can be selected; 1 makes it a single choice. */
  max?: number;
  /** Show the tooltip. On by default. */
  tooltip?: boolean;
};

export function RegionSelect({ data, value, defaultValue = [], onValueChange, max, tooltip = true, children, ...props }: RegionSelectProps) {
  const [inner, setInner] = React.useState<string[]>(defaultValue);
  const current = value ?? inner;
  const selected = React.useMemo(() => new Set(current), [current]);
  const regions = React.useMemo(
    () =>
      regionsOf(data)
        .sort((a, b) => a.name.localeCompare(b.name, "fr")),
    [data],
  );
  const nameOf = React.useMemo(() => Object.fromEntries(regions.map((r) => [r.id, r.name])), [regions]);

  const commit = (next: string[]) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  const toggle = (id: string) => {
    if (selected.has(id)) commit(current.filter((x) => x !== id));
    else if (max === 1) commit([id]);
    else if (!max || current.length < max) commit([...current, id]);
  };

  const names = current.map((id) => nameOf[id]).filter(Boolean);
  const full = !!max && max > 1 && current.length >= max;

  return (
    <Map
      {...props}
      data={data}
      regionMode="select"
      selected={selected}
      onRegionClick={(r) => toggle(r.id)}
      regionDetail={(r) => (selected.has(r.id) ? "Sélectionnée" : full ? `Maximum atteint (${max})` : "Cliquer pour sélectionner")}
      footer={
        <div className="flex min-h-8 flex-wrap items-center gap-2 text-[13px]" data-slot="region-select-summary">
          <p aria-live="polite" className="min-w-0 flex-1 text-muted-foreground">
            {names.length === 0 ? (
              "Aucune région sélectionnée"
            ) : (
              <>
                <span className="font-medium text-foreground tabular-nums">{names.length}</span> {names.length > 1 ? "régions" : "région"} : {names.join(", ")}
              </>
            )}
          </p>
          {names.length > 0 && (
            <button
              type="button"
              onClick={() => commit([])}
              className="h-7 rounded-md bg-surface-2 px-2.5 text-xs text-foreground transition-colors outline-none hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
            >
              Tout effacer
            </button>
          )}
        </div>
      }
      listTitle={`Choisir dans la liste (${regions.length})`}
      list={
        <fieldset>
          <legend className="sr-only">Régions de {data.name}</legend>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-x-3 gap-y-0.5">
            {regions.map((r) => (
              <li key={r.id}>
                <label className="flex h-8 cursor-pointer items-center gap-2 rounded-md px-1.5 text-[13px] hover:bg-surface-2">
                  <input
                    type="checkbox"
                    checked={selected.has(r.id)}
                    disabled={!selected.has(r.id) && full}
                    onChange={() => toggle(r.id)}
                    className="size-3.5 accent-[var(--primary)]"
                  />
                  {r.name}
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      }
    >
      {children}
      {tooltip && <MapTooltip />}
    </Map>
  );
}
