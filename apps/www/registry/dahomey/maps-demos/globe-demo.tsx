"use client";

import { Globe } from "@/components/dahomey/maps/globe";
import { mapWorld } from "@/components/dahomey/maps/data/world";

export default function GlobeDemo() {
  return (
    <Globe
      data={mapWorld}
      highlight={["BJ"]}
      markers={[{ name: "Cotonou", lon: 2.42, lat: 6.37 }]}
      center={[2.3, 9.3]}
      label="Globe : le Bénin en évidence, Cotonou marqué"
      className="w-full max-w-sm"
    />
  );
}
