"use client";

import { Choropleth } from "@/components/dahomey/maps/choropleth";
import { mapBj } from "@/components/dahomey/maps/data/bj";

/** Example values, made up for the demo: replace them with yours. */
const EXAMPLE: Record<string, number> = {
  "BJ-AL": 18, "BJ-AK": 24, "BJ-AQ": 61, "BJ-BO": 33, "BJ-CO": 29, "BJ-DO": 22,
  "BJ-KO": 37, "BJ-LI": 88, "BJ-MO": 45, "BJ-OU": 72, "BJ-PL": 41, "BJ-ZO": 52,
};

export default function ChoroplethDemo() {
  return (
    <Choropleth
      data={mapBj}
      values={EXAMPLE}
      classes={4}
      aspect={1.45}
      labels
      legendTitle="Indice (exemple)"
      note="Données d'exemple, fictives : remplacez-les par les vôtres."
      className="w-full max-w-xl"
    />
  );
}
