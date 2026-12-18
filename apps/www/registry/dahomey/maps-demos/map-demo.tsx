"use client";

import * as React from "react";
import { Map } from "@/components/dahomey/maps/map";
import { MAP_PROJECTION_LABELS, MAP_PROJECTIONS, type MapProjection } from "@/components/dahomey/maps/map-core";
import { MapTooltip } from "@/components/dahomey/maps/map-tooltip";
import { mapBj } from "@/components/dahomey/maps/data/bj";

export default function MapDemo() {
  const [projection, setProjection] = React.useState<MapProjection>("equal-earth");
  return (
    <div className="grid w-full max-w-xl gap-3">
      <div role="group" aria-label="Projection" className="flex gap-0.5 justify-self-start rounded-md bg-surface-2 p-[3px]">
        {MAP_PROJECTIONS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={projection === p}
            onClick={() => setProjection(p)}
            className="h-7 rounded-[5px] px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-surface-3 aria-pressed:text-foreground"
          >
            {MAP_PROJECTION_LABELS[p]}
          </button>
        ))}
      </div>
      <Map data={mapBj} projection={projection} labels aspect={1.25}>
        <MapTooltip />
      </Map>
    </div>
  );
}
