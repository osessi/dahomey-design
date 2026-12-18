"use client";

import { FlowMap, type Flow } from "@/components/dahomey/maps/flow-map";
import { mapWestAfrica } from "@/components/dahomey/maps/data/west-africa";

const at = (name: string) => {
  const p = mapWestAfrica.places?.find((x) => x.name === name);
  if (!p) throw new Error(name);
  return { name: p.name, lon: p.lon, lat: p.lat };
};

/** Example flows from Cotonou, with made-up values: replace them with yours. */
const flows: Flow[] = [
  { from: at("Cotonou"), to: at("Lagos"), value: 120 },
  { from: at("Cotonou"), to: at("Lomé"), value: 90 },
  { from: at("Cotonou"), to: at("Accra"), value: 70 },
  { from: at("Cotonou"), to: at("Abidjan"), value: 55 },
  { from: at("Cotonou"), to: at("Niamey"), value: 30 },
  { from: at("Cotonou"), to: at("Ouagadougou"), value: 25 },
  { from: at("Cotonou"), to: at("Dakar"), value: 40 },
];

export default function FlowMapDemo() {
  return <FlowMap data={mapWestAfrica} flows={flows} valueTitle="Trajets (exemple)" note="Valeurs d'exemple, fictives." className="w-full max-w-2xl" />;
}
