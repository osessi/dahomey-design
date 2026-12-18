"use client";

/**
 * Chips demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { ChipGroup } from "@/registry/dahomey/filtersui/filters/chip-group";
import { FilterCard } from "@/registry/dahomey/filtersui/ui/filter-card";

type Fuel = "Gas" | "Hybrid" | "Plug-in hybrid" | "Electric" | "Diesel";

type Car = { name: string; fuel: Fuel };

const CARS: Car[] = [
  { name: "Kora Récif", fuel: "Gas" },
  { name: "Ondine Falaise", fuel: "Gas" },
  { name: "Tamari Brousse", fuel: "Gas" },
  { name: "Brava Comète", fuel: "Gas" },
  { name: "Savane Dune", fuel: "Hybrid" },
  { name: "Savane Lagon", fuel: "Hybrid" },
  { name: "Kora Colline", fuel: "Hybrid" },
  { name: "Brava Évasion", fuel: "Plug-in hybrid" },
  { name: "Orsa Trident", fuel: "Plug-in hybrid" },
  { name: "Voltis Arc Y", fuel: "Electric" },
  { name: "Nalu E6", fuel: "Electric" },
  { name: "Sahel Ion 5", fuel: "Electric" },
];

const FUELS: Fuel[] = ["Gas", "Hybrid", "Plug-in hybrid", "Electric", "Diesel"];

const carCount = (n: number) => (n === 1 ? "1 car" : `${n} cars`);

// Diesel has no cars here: its chip stays, dimmed, so the rows do not shift.
const options = FUELS.map((fuel) => ({
  value: fuel,
  label: fuel,
  count: CARS.filter((car) => car.fuel === fuel).length,
}));

const summaryOf = (picked: Fuel[]) =>
  picked.length === 0 ? null : picked.length <= 2 ? picked.join(", ") : `${picked.slice(0, 2).join(", ")} +${picked.length - 2}`;

export default function FuelExample() {
  const [fuels, setFuels] = useState<Fuel[]>(["Hybrid", "Electric"]);
  const results = CARS.filter((car) => fuels.length === 0 || fuels.includes(car.fuel));

  return (
    <div className="w-full max-w-[320px]">
      <FilterCard
        title="Fuel"
        summary={summaryOf(fuels)}
        onClear={() => setFuels([])}
        defaultOpen
      >
        <ChipGroup label="Fuel" options={options} value={fuels} onChange={setFuels} countLabel={carCount} />
      </FilterCard>
      <p aria-live="polite" className="mt-3 px-4 text-[14px] leading-5 tabular-nums">
        <span className="font-medium">{results.length}</span> <span className="text-[var(--muted-foreground)]">of {CARS.length} cars</span>
      </p>
    </div>
  );
}
