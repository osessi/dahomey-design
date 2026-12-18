"use client";

import { BubbleMap, type Bubble } from "@/components/dahomey/maps/bubble-map";
import { mapWestAfrica } from "@/components/dahomey/maps/data/west-africa";

// Population of each urban area, as estimated by Natural Earth.
const bubbles: Bubble[] = (mapWestAfrica.places ?? [])
  .filter((p) => p.pop)
  .map((p) => ({ id: p.name, name: p.name, lon: p.lon, lat: p.lat, value: p.pop! }));

export default function BubbleMapDemo() {
  return (
    <BubbleMap
      data={mapWestAfrica}
      bubbles={bubbles}
      legendTitle="Habitants (agglomération)"
      note="Source : Natural Earth, villes peuplées (estimations)."
      className="w-full max-w-2xl"
    />
  );
}
