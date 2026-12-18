"use client";

import { Map } from "@/components/dahomey/maps/map";
import { MapTooltip } from "@/components/dahomey/maps/map-tooltip";
import { mapWestAfrica } from "@/components/dahomey/maps/data/west-africa";

export default function MapTooltipDemo() {
  return (
    <Map
      data={mapWestAfrica}
      className="w-full max-w-2xl"
      regionFill={(r) => (r.properties.group === "cedeao" ? "color-mix(in oklab, var(--primary) 55%, var(--background))" : undefined)}
      regionDetail={(r) => (r.properties.group === "cedeao" ? "Membre de la CEDEAO" : "Hors CEDEAO depuis janvier 2025")}
      regionLabel={(r) => `${r.properties.name}, ${r.properties.group === "cedeao" ? "membre de la CEDEAO" : "hors CEDEAO"}`}
    >
      <MapTooltip>
        {(hover) => (
          <>
            <span className="block font-medium">{hover.title}</span>
            <span className="block text-[11px] text-muted-foreground">{hover.detail}</span>
          </>
        )}
      </MapTooltip>
    </Map>
  );
}
