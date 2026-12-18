"use client";

import { Map } from "@/components/dahomey/maps/map";
import { MapMarkers, type MapMarker } from "@/components/dahomey/maps/map-markers";
import { MapTooltip } from "@/components/dahomey/maps/map-tooltip";
import { mapWestAfrica } from "@/components/dahomey/maps/data/west-africa";

const nf = new Intl.NumberFormat("fr-FR");

// Capitals and cities of more than a million people (Natural Earth populated places).
const markers: MapMarker[] = (mapWestAfrica.places ?? []).map((p) => ({
  id: p.name,
  name: p.name,
  lon: p.lon,
  lat: p.lat,
  major: p.capital,
  weight: p.pop,
  detail: p.pop ? `${nf.format(p.pop)} hab. (agglomération)` : undefined,
}));

export default function MapMarkersDemo() {
  return (
    <Map data={mapWestAfrica} className="w-full max-w-2xl" list={false}>
      <MapMarkers markers={markers} labels label="Capitales et grandes villes" />
      <MapTooltip />
    </Map>
  );
}
