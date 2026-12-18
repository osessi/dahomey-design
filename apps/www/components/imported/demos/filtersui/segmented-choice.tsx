"use client";

/**
 * Segmented choice demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { SegmentedChoice } from "@/registry/dahomey/filtersui/filters/segmented-choice";
import { FilterCard } from "@/registry/dahomey/filtersui/ui/filter-card";

type Car = { name: string; seats: number };

const CARS: Car[] = [
  { name: "Ondine Spider", seats: 2 },
  { name: "Marlo Mistral", seats: 2 },
  { name: "Brava Comète", seats: 4 },
  { name: "Kora Récif", seats: 5 },
  { name: "Savane Dune", seats: 5 },
  { name: "Voltis Arc Y", seats: 5 },
  { name: "Brava Atlas", seats: 6 },
  { name: "Velka Tigre", seats: 7 },
  { name: "Pellan Horizon", seats: 7 },
  { name: "Savane Plateau", seats: 8 },
  { name: "Nalu Crête", seats: 8 },
  { name: "Savane Caravane", seats: 8 },
];

const MINIMUMS = [6, 7, 8];

const carCount = (n: number) => (n === 1 ? "1 car" : `${n} cars`);

// "Any" has no count; each "at least" option counts the cars it would show.
const options = [
  { value: null, label: "Any" },
  ...MINIMUMS.map((min) => ({
    value: min,
    label: `${min}+`,
    count: CARS.filter((car) => car.seats >= min).length,
  })),
];

export default function SeatsExample() {
  const [seats, setSeats] = useState<number | null>(7);
  const results = CARS.filter((car) => seats === null || car.seats >= seats);

  return (
    <div className="w-full max-w-[320px]">
      <FilterCard
        title="Seats"
        summary={seats === null ? null : `${seats}+`}
        onClear={() => setSeats(null)}
        defaultOpen
      >
        <SegmentedChoice<number | null> label="Seats" options={options} value={seats} onChange={setSeats} countLabel={carCount} />
      </FilterCard>
      <p aria-live="polite" className="mt-3 px-4 text-[14px] leading-5 tabular-nums">
        <span className="font-medium">{results.length}</span> <span className="text-[var(--muted-foreground)]">of {CARS.length} cars</span>
      </p>
    </div>
  );
}
