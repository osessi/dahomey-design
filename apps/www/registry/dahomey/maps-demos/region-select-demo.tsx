"use client";

import * as React from "react";
import { RegionSelect } from "@/components/dahomey/maps/region-select";
import { mapBj } from "@/components/dahomey/maps/data/bj";

export default function RegionSelectDemo() {
  const [value, setValue] = React.useState<string[]>(["BJ-LI", "BJ-OU"]);
  return <RegionSelect data={mapBj} value={value} onValueChange={setValue} labels aspect={1.25} label="Départements du Bénin" className="w-full max-w-xl" />;
}
